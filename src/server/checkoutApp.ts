import { BASIC_ORDER_PREFIX, isCrochelaPlan, isBasicReference, planPrice, planTitle, type CrochelaPlan } from '../plans.ts';
import { availableExtras, resolveExtras, type OrderExtra } from './extras.ts';
import crypto from 'node:crypto';
import express, { type Request, type Response, type Router } from 'express';
import {
  getPublicCheckoutConfig,
  parseCheckoutConfig,
  type CheckoutConfig,
} from './config.ts';
import {
  createMercadoPagoClient,
  mapMercadoPagoPaymentToOrderStatus,
  MercadoPagoApiError,
  parseMercadoPagoAmountToCents,
  verifyMercadoPagoWebhookSignature,
  type MercadoPagoClient,
  type MercadoPagoPaymentCreatePayload,
  type MercadoPagoPaymentResponse,
} from './mercadoPago.ts';
import type { OrderRecord, OrderStore, PaymentMethodCategory } from './orderStore.ts';

export interface PublicOrderView {
  orderId: string;
  externalReference: string;
  status: OrderRecord['status'];
  mpStatusDetail: string | null;
  amountCents: number;
  extras: OrderExtra[];
  currency: 'BRL';
  paymentMethod: PaymentMethodCategory;
  pix: {
    qrCode: string;
    qrCodeBase64: string | null;
    expiresAt: string | null;
  } | null;
  accessGranted: boolean;
  environment: OrderRecord['environment'];
  updatedAt: string;
}

export interface CheckoutRouterOptions {
  store: OrderStore;
  disableNewMercadoPagoOrders?: boolean;
  mpClient?: MercadoPagoClient;
  getConfig?: () => CheckoutConfig;
  sessionSecret?: string;
  onOrderCreated?: (info: { order: OrderRecord; payerEmail?: string; marketing?: unknown; request?: Request }) => void;
  onOrderApproved?: (info: { order: OrderRecord; payerEmail?: string }) => void;
}

const BUYER_COOKIE_NAME = 'crocheteca_buyer_sid';

const FORBIDDEN_RAW_CARD_KEYS = new Set([
  'cardnumber',
  'card_number',
  'cvv',
  'cvc',
  'securitycode',
  'security_code',
  'expirationmonth',
  'expiration_month',
  'expirationyear',
  'expiration_year',
  'cardholdername',
  'card_holder_name',
]);

function containsForbiddenRawCardField(payload: unknown, parentKey = ''): boolean {
  if (!payload || typeof payload !== 'object') {
    return false;
  }
  if (Array.isArray(payload)) {
    return payload.some((item) => containsForbiddenRawCardField(item, parentKey));
  }
  for (const [key, value] of Object.entries(payload)) {
    const normalized = key.trim().toLowerCase();
    if (FORBIDDEN_RAW_CARD_KEYS.has(normalized)) {
      return true;
    }
    if (normalized === 'number' && parentKey === 'card') {
      return true;
    }
    if (value && typeof value === 'object' && containsForbiddenRawCardField(value, normalized)) {
      return true;
    }
  }
  return false;
}

function hashSessionId(sessionId: string): string {
  return crypto.createHash('sha256').update(sessionId).digest('hex');
}

function signValue(value: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}

function constantTimeHexMatch(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length || !/^[a-f0-9]+$/i.test(aHex) || !/^[a-f0-9]+$/i.test(bHex)) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(aHex, 'hex'), Buffer.from(bHex, 'hex'));
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const name = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (name) {
      try {
        result[name] = decodeURIComponent(val);
      } catch {
        result[name] = val;
      }
    }
  }
  return result;
}

function verifySignedBuyerCookie(
  cookieHeader: string | undefined,
  secret: string
): string | null {
  const cookies = parseCookies(cookieHeader);
  const raw = cookies[BUYER_COOKIE_NAME];
  if (!raw) return null;
  const dotIndex = raw.lastIndexOf('.');
  if (dotIndex <= 0) return null;
  const sessionId = raw.slice(0, dotIndex);
  const sig = raw.slice(dotIndex + 1);
  if (!/^[a-f0-9-]{16,64}$/i.test(sessionId)) return null;
  const expected = signValue(`sid:${sessionId}`, secret);
  return constantTimeHexMatch(sig, expected) ? sessionId : null;
}

function createBuyerCookieHeader(sessionId: string, secret: string): string {
  const signed = `${sessionId}.${signValue(`sid:${sessionId}`, secret)}`;
  return `${BUYER_COOKIE_NAME}=${encodeURIComponent(
    signed
  )}; Path=/; HttpOnly; SameSite=None; Secure; Partitioned; Max-Age=86400`;
}

function createOrderAccessToken(
  orderId: string,
  buyerSessionHash: string,
  secret: string
): string {
  const sig = signValue(`order:${orderId}:${buyerSessionHash}`, secret);
  return `${orderId}.${sig}`;
}

function verifyOrderAccessToken(
  token: string,
  order: OrderRecord,
  secret: string
): boolean {
  const dotIndex = token.lastIndexOf('.');
  if (dotIndex <= 0) return false;
  const tokenOrderId = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  if (tokenOrderId !== order.id) return false;
  const expected = signValue(`order:${order.id}:${order.buyerSessionHash}`, secret);
  return constantTimeHexMatch(sig, expected);
}

function sanitizeBase64(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.replace(/\s+/g, '');
  return /^[A-Za-z0-9+/=]+$/.test(trimmed) ? trimmed : null;
}

function toPublicOrderView(order: OrderRecord): PublicOrderView {
  return {
    orderId: order.id,
    externalReference: order.externalReference,
    status: order.status,
    mpStatusDetail: order.mpStatusDetail,
    amountCents: order.amountCents,
    extras: order.extras,
    currency: order.currency,
    paymentMethod: order.paymentMethod,
    pix:
      order.paymentMethod === 'pix' && order.pixQrCode
        ? {
            qrCode: order.pixQrCode,
            qrCodeBase64: sanitizeBase64(order.pixQrCodeBase64),
            expiresAt: order.pixExpiresAt,
          }
        : null,
    accessGranted: order.accessGranted,
    environment: order.environment,
    updatedAt: order.updatedAt,
  };
}

function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function sanitizeIdentification(
  raw: unknown
): { type: string; number: string } | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const candidate = raw as { type?: unknown; number?: unknown };
  const type = typeof candidate.type === 'string' ? candidate.type.trim().toUpperCase() : '';
  const digits =
    typeof candidate.number === 'string' ? candidate.number.replace(/\D/g, '') : '';
  if ((type === 'CPF' || type === 'CNPJ') && (digits.length === 11 || digits.length === 14)) {
    return { type, number: digits };
  }
  return undefined;
}

function canGrantAccessFromPayment(
  mpPayment: MercadoPagoPaymentResponse,
  expectedAmountCents: number,
  expectedOrder: OrderRecord
): boolean {
  const status = mapMercadoPagoPaymentToOrderStatus(mpPayment);
  if (status !== 'aprovado') {
    return false;
  }
  const confirmedAmountCents = parseMercadoPagoAmountToCents(mpPayment.transaction_amount);
  const currencyMatches = String(mpPayment.currency_id || '').toUpperCase() === 'BRL';
  const refMatches =
    !mpPayment.external_reference ||
    mpPayment.external_reference === expectedOrder.externalReference;

  return confirmedAmountCents === expectedAmountCents && currencyMatches && refMatches;
}

export function createCheckoutRouter(options: CheckoutRouterOptions): Router {
  const router = express.Router();
  const mpClient = options.mpClient ?? createMercadoPagoClient();
  const getConfig = options.getConfig ?? (() => parseCheckoutConfig(process.env));
  const sessionSecret =
    options.sessionSecret ||
    process.env.CROCHETECA_SESSION_SECRET?.trim() ||
    crypto.randomBytes(32).toString('hex');

  router.use(express.json({ limit: '64kb' }));

  router.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  router.get('/api/checkout/config', (req: Request, res: Response) => {
    if(options.disableNewMercadoPagoOrders){res.setHeader('Cache-Control','no-store');res.status(410).json({error:'Novas compras somente pela Cakto.',checkout:'/checkout'});return;}
    const config = getConfig();
    res.setHeader('Cache-Control', 'no-store');
    const requested = req.query.plan;
    if (requested !== undefined && !isCrochelaPlan(requested)) { res.status(400).json({error:'Plano inválido.'}); return; }
    const plan: CrochelaPlan | undefined = isCrochelaPlan(requested) ? requested : config.mode === 'production' ? 'complete' : undefined;
    const publicConfig = getPublicCheckoutConfig(config);
    res.json({ ...publicConfig, ...(plan ? {plan, amountCents:config.priceConfigured?planPrice(plan):null, displayAmountCents:config.priceSource==='invalid'?null:planPrice(plan), offer:{...publicConfig.offer,title:planTitle(plan)}} : {}), extras: availableExtras(config.mode) });
  });

  router.post('/api/checkout/orders', async (req: Request, res: Response) => {
    if(options.disableNewMercadoPagoOrders){res.setHeader('Cache-Control','no-store');res.status(410).json({error:'Novas compras somente pela Cakto.',checkout:'/checkout'});return;}
    const config = getConfig();
    res.setHeader('Cache-Control', 'no-store');

    if (!config.checkoutEnabled || !config.accessToken || config.priceCents === null) {
      res.status(503).json({
        error: config.unavailableReason || 'Checkout indisponível no momento.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    if (containsForbiddenRawCardField(body)) {
      res.status(400).json({
        error: 'Dados brutos de cartão não são aceitos. Utilize a tokenização oficial.',
      });
      return;
    }

    const attemptKey = typeof body.attemptKey === 'string' ? body.attemptKey.trim() : '';
    if (!/^[a-zA-Z0-9_-]{12,128}$/.test(attemptKey)) {
      res.status(400).json({
        error: 'Identificador de tentativa de pagamento inválido.',
      });
      return;
    }

    let extras: OrderExtra[];
    try { extras = resolveExtras(body.extraIds, config.mode).map(({id,title,priceCents})=>({id,title,priceCents})); }
    catch (err) { res.status(400).json({error: (err as Error).message}); return; }
    if (body.plan !== undefined && !isCrochelaPlan(body.plan)) { res.status(400).json({error:'Plano inválido.'}); return; }
    const plan: CrochelaPlan = isCrochelaPlan(body.plan) ? body.plan : 'complete';
    const basePrice = body.plan !== undefined || config.mode === 'production' ? planPrice(plan) : config.priceCents;
    const totalCents = basePrice + extras.reduce((sum,x)=>sum+x.priceCents,0);
    if (
      body.expectedAmountCents !== undefined &&
      Number(body.expectedAmountCents) !== totalCents
    ) {
      res.status(400).json({
        error: 'O valor exibido não confere com o preço oficial configurado no servidor.',
      });
      return;
    }

    const paymentType = body.paymentType;
    const brickData =
      body.formData && typeof body.formData === 'object'
        ? (body.formData as Record<string, unknown>)
        : null;

    if (!brickData) {
      res.status(400).json({ error: 'Dados tokenizados do pagamento ausentes.' });
      return;
    }

    if (
      brickData.transaction_amount !== undefined &&
      parseMercadoPagoAmountToCents(brickData.transaction_amount) !== totalCents
    ) {
      res.status(400).json({
        error: 'O valor informado não corresponde ao valor oficial da oferta.',
      });
      return;
    }

    const paymentMethodId =
      typeof brickData.payment_method_id === 'string'
        ? brickData.payment_method_id.trim().toLowerCase()
        : '';

    const methodCategory: PaymentMethodCategory | null =
      paymentMethodId === 'pix' || paymentType === 'bank_transfer'
        ? 'pix'
        : paymentType === 'credit_card' || paymentType === 'debit_card' || Boolean(brickData.token)
        ? 'card'
        : null;

    if (!methodCategory || !paymentMethodId) {
      res.status(400).json({ error: 'Meio de pagamento inválido ou não suportado.' });
      return;
    }

    const payerRaw =
      brickData.payer && typeof brickData.payer === 'object'
        ? (brickData.payer as Record<string, unknown>)
        : {};
    if (!isValidEmail(payerRaw.email)) {
      res.status(400).json({ error: 'Informe um e-mail válido no formulário de pagamento.' });
      return;
    }

    const token = typeof brickData.token === 'string' ? brickData.token.trim() : '';
    const installments =
      brickData.installments === undefined ? 1 : Number(brickData.installments);

    if (methodCategory === 'card') {
      if (!token || token.length < 8) {
        res.status(400).json({ error: 'Token de cartão inválido.' });
        return;
      }
      if (!Number.isInteger(installments) || installments < 1 || installments > 12) {
        res.status(400).json({ error: 'Número de parcelas inválido.' });
        return;
      }
    }

    // Identifica ou cria sessão do comprador em cookie HttpOnly (não enumera pedidos de outros)
    const existingSessionId = verifySignedBuyerCookie(req.headers.cookie, sessionSecret);
    const buyerSessionId = existingSessionId ?? crypto.randomUUID();
    const buyerSessionHash = hashSessionId(buyerSessionId);
    res.setHeader('Set-Cookie', createBuyerCookieHeader(buyerSessionId, sessionSecret));

    // Idempotência persistida por tentativa
    const existingOrder = options.store.getByAttemptKey(attemptKey);
    if (existingOrder) {
      if (existingOrder.buyerSessionHash !== buyerSessionHash) {
        res.status(403).json({
          error: 'Esta tentativa pertence a outra sessão de compra.',
        });
        return;
      }
      if (isBasicReference(existingOrder.externalReference) !== (plan === 'basic') || existingOrder.amountCents !== totalCents || JSON.stringify(existingOrder.extras) !== JSON.stringify(extras) || existingOrder.paymentMethod !== methodCategory) { res.status(409).json({error:'A tentativa já pertence a outro pedido. Inicie uma nova tentativa.'}); return; }
      if (existingOrder.status !== 'erro' || existingOrder.mpPaymentId) {
        res.status(200).json({
          order: toPublicOrderView(existingOrder),
          orderToken: createOrderAccessToken(
            existingOrder.id,
            existingOrder.buyerSessionHash,
            sessionSecret
          ),
        });
        return;
      }
    }

    const order =
      existingOrder ??
      options.store.createPendingAttempt({
        id: crypto.randomUUID(),
        externalReference: `${plan === 'basic' ? BASIC_ORDER_PREFIX : 'crocheteca_'}${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
        attemptKey,
        buyerSessionHash,
        environment: config.mode,
        amountCents: totalCents,
        extras,
        paymentMethod: methodCategory,
      });

    const issuerIdRaw = brickData.issuer_id;
    const issuerId =
      typeof issuerIdRaw === 'number' || typeof issuerIdRaw === 'string'
        ? issuerIdRaw
        : undefined;

    const mpPayload: MercadoPagoPaymentCreatePayload = {
      transaction_amount: Number((order.amountCents / 100).toFixed(2)),
      description: [planTitle(plan), ...order.extras.map(x=>x.title)].join(' + '),
      payment_method_id: paymentMethodId,
      external_reference: order.externalReference,
      payer: {
        email: payerRaw.email.trim(),
        ...(sanitizeIdentification(payerRaw.identification)
          ? { identification: sanitizeIdentification(payerRaw.identification) }
          : {}),
      },
      metadata: {
        order_id: order.id,
        environment: config.mode,
        extra_ids: order.extras.map(x=>x.id).join(','),
        plan,
      },
    };

    if (config.webhookNotificationEnabled && config.webhookBaseUrl) {
      mpPayload.notification_url = `${config.webhookBaseUrl}/api/webhooks/mercadopago`;
    }
    if (methodCategory === 'card') {
      mpPayload.token = token;
      mpPayload.installments = installments;
      if (issuerId !== undefined && String(issuerId).trim() !== '') {
        mpPayload.issuer_id = issuerId;
      }
    }

    options.onOrderCreated?.({ order, payerEmail: payerRaw.email.trim(), marketing: body.marketing, request: req });
    try {
      const mpPayment = await mpClient.createPayment({
        accessToken: config.accessToken,
        idempotencyKey: attemptKey,
        payload: mpPayload,
      });

      const mappedStatus = mapMercadoPagoPaymentToOrderStatus(mpPayment);
      const accessGranted = canGrantAccessFromPayment(
        mpPayment,
        order.amountCents,
        order
      );
      const txData = mpPayment.point_of_interaction?.transaction_data ?? null;

      const updated = options.store.updateFromPaymentResult(order.id, {
        mpPaymentId: String(mpPayment.id),
        status: mappedStatus === 'aprovado' && !accessGranted ? 'erro' : mappedStatus,
        mpStatus: mpPayment.status,
        mpStatusDetail: mpPayment.status_detail ?? null,
        pixQrCode: txData?.qr_code ?? null,
        pixQrCodeBase64: sanitizeBase64(txData?.qr_code_base64 ?? null),
        pixExpiresAt: mpPayment.date_of_expiration ?? null,
        accessGranted,
      });

      if (updated.accessGranted) {
        options.onOrderApproved?.({ order: updated, payerEmail: payerRaw.email.trim() });
      }

      res.status(201).json({
        order: toPublicOrderView(updated),
        orderToken: createOrderAccessToken(updated.id, updated.buyerSessionHash, sessionSecret),
      });
    } catch (error) {
      const rawMessage =
        error instanceof Error
          ? error.message
          : 'Erro ao iniciar pagamento no Mercado Pago.';
      const isLiveCredsWithTestCard = /unauthorized use of live credentials/i.test(rawMessage);
      const detail =
        isLiveCredsWithTestCard
          ? 'unauthorized_live_credentials'
          : error instanceof MercadoPagoApiError
          ? error.code || 'mp_api_error'
          : 'unexpected_payment_error';

      const userFacingError = isLiveCredsWithTestCard
        ? 'O Mercado Pago recusou o cartão de teste porque as credenciais aplicadas no servidor são de conta real (produção), e não Credenciais de teste (Sandbox).'
        : rawMessage;

      const failedOrder = options.store.updateFromPaymentResult(order.id, {
        mpPaymentId: null,
        status: 'erro',
        mpStatus: 'error',
        mpStatusDetail: detail,
        pixQrCode: null,
        pixQrCodeBase64: null,
        pixExpiresAt: null,
        accessGranted: false,
      });

      res.status(error instanceof MercadoPagoApiError && error.statusCode >= 400 && error.statusCode < 500 ? 400 : 502).json({
        error: userFacingError,
        order: toPublicOrderView(failedOrder),
        orderToken: createOrderAccessToken(
          failedOrder.id,
          failedOrder.buyerSessionHash,
          sessionSecret
        ),
      });
    }
  });

  router.get('/api/checkout/orders/:orderId', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const orderId = req.params.orderId;
    if (!orderId || typeof orderId !== 'string') {
      res.status(400).json({ error: 'ID de pedido inválido.' });
      return;
    }

    const authHeader = req.headers.authorization;
    const bearerToken =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : '';
    const sessionId = verifySignedBuyerCookie(req.headers.cookie, sessionSecret);

    if (!bearerToken && !sessionId) {
      res.status(401).json({ error: 'Sessão de comprador necessária para consultar pedido.' });
      return;
    }

    const order = options.store.getById(orderId);
    if (!order) {
      res.status(403).json({ error: 'Acesso não autorizado a este pedido.' });
      return;
    }

    const sessionMatches =
      sessionId !== null && hashSessionId(sessionId) === order.buyerSessionHash;
    const tokenMatches =
      bearerToken !== '' && verifyOrderAccessToken(bearerToken, order, sessionSecret);

    if (!sessionMatches && !tokenMatches) {
      res.status(403).json({ error: 'Acesso não autorizado a este pedido.' });
      return;
    }

    let currentOrder = order;
    const config = getConfig();
    if (
      currentOrder.status === 'aguardando' &&
      currentOrder.mpPaymentId &&
      config.checkoutEnabled &&
      config.accessToken
    ) {
      try {
        const mpPayment = await mpClient.getPayment({
          accessToken: config.accessToken,
          paymentId: currentOrder.mpPaymentId,
        });
        const mappedStatus = mapMercadoPagoPaymentToOrderStatus(mpPayment);
        const accessGranted = canGrantAccessFromPayment(
          mpPayment,
          currentOrder.amountCents,
          currentOrder
        );
        currentOrder = options.store.updateFromPaymentResult(currentOrder.id, {
          mpPaymentId: String(mpPayment.id),
          status: mappedStatus === 'aprovado' && !accessGranted ? 'erro' : mappedStatus,
          mpStatus: mpPayment.status,
          mpStatusDetail: mpPayment.status_detail ?? null,
          pixQrCode: null,
          pixQrCodeBase64: null,
          pixExpiresAt: mpPayment.date_of_expiration ?? null,
          accessGranted,
        });
        if (currentOrder.accessGranted) {
          options.onOrderApproved?.({ order: currentOrder });
        }
      } catch {
        // Mantém último estado persistido caso consulta transitória falhe
      }
    }

    res.json({ order: toPublicOrderView(currentOrder) });
  });

  router.post('/api/webhooks/mercadopago', async (req: Request, res: Response) => {
    const config = getConfig();
    if (!config.webhookSecret || !config.accessToken || config.productionBlocked) {
      res.status(503).json({ error: 'Webhook indisponível para a configuração atual.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const bodyData =
      body.data && typeof body.data === 'object'
        ? (body.data as Record<string, unknown>)
        : null;

    const queryDataId =
      typeof req.query['data.id'] === 'string' ? req.query['data.id'] : undefined;
    const bodyDataId =
      bodyData && (typeof bodyData.id === 'string' || typeof bodyData.id === 'number')
        ? String(bodyData.id)
        : undefined;
    const dataId = queryDataId ?? bodyDataId;

    const xSignature =
      typeof req.headers['x-signature'] === 'string'
        ? req.headers['x-signature']
        : undefined;
    const xRequestId =
      typeof req.headers['x-request-id'] === 'string'
        ? req.headers['x-request-id']
        : undefined;

    const validSignature = verifyMercadoPagoWebhookSignature({
      xSignature,
      xRequestId,
      dataId,
      secret: config.webhookSecret,
    });

    if (!validSignature) {
      res.status(401).json({ error: 'Assinatura de webhook inválida.' });
      return;
    }

    const topicOrType = String(body.type ?? req.query.topic ?? req.query.type ?? 'payment').toLowerCase();
    if (topicOrType !== 'payment' || !dataId) {
      res.status(200).json({ received: true, ignored: true });
      return;
    }

    try {
      const mpPayment = await mpClient.getPayment({
        accessToken: config.accessToken,
        paymentId: dataId,
      });

      const order =
        (mpPayment.external_reference
          ? options.store.getByExternalReference(mpPayment.external_reference)
          : null) ?? options.store.getByMpPaymentId(String(mpPayment.id));

      if (!order || order.environment !== config.mode) {
        res.status(200).json({ received: true, ignored: true });
        return;
      }

      const confirmedAmountCents = parseMercadoPagoAmountToCents(mpPayment.transaction_amount);
      const currencyMatches = String(mpPayment.currency_id || '').toUpperCase() === 'BRL';
      if (confirmedAmountCents !== order.amountCents || !currencyMatches) {
        res.status(200).json({
          received: true,
          ignored: true,
          reason: 'amount_or_currency_mismatch',
        });
        return;
      }

      const mappedStatus = mapMercadoPagoPaymentToOrderStatus(mpPayment);
      const accessGranted = canGrantAccessFromPayment(
        mpPayment,
        order.amountCents,
        order
      );
      const action = typeof body.action === 'string' ? body.action : mpPayment.status;
      const eventKey = `${xRequestId || 'no-req'}:${String(mpPayment.id)}:${action}`;

      const result = options.store.recordWebhookEventAndApplyPayment({
        eventKey,
        mpPaymentId: String(mpPayment.id),
        orderId: order.id,
        status: mappedStatus === 'aprovado' && !accessGranted ? 'erro' : mappedStatus,
        mpStatus: mpPayment.status,
        mpStatusDetail: mpPayment.status_detail ?? null,
        accessGranted,
      });

      if (result.order.accessGranted) {
        options.onOrderApproved?.({ order: result.order });
      }

      res.status(200).json({
        received: true,
        duplicate: result.duplicate,
        orderId: result.order.id,
        status: result.order.status,
        accessGranted: result.order.accessGranted,
      });
    } catch (error) {
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : 'Erro ao confirmar pagamento via API do Mercado Pago.',
      });
    }
  });

  return router;
}
