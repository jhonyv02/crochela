import crypto from 'node:crypto';
import type { OrderStatus } from './orderStore.ts';

export interface MercadoPagoPaymentCreatePayload {
  transaction_amount: number;
  description: string;
  payment_method_id: string;
  external_reference: string;
  installments?: number;
  token?: string;
  issuer_id?: string | number;
  notification_url?: string;
  payer: {
    email: string;
    identification?: {
      type: string;
      number: string;
    };
  };
  metadata?: Record<string, string>;
}

export interface MercadoPagoPaymentResponse {
  id: number | string;
  status: string;
  status_detail?: string | null;
  transaction_amount: number;
  currency_id: string;
  external_reference?: string | null;
  payment_method_id?: string | null;
  date_of_expiration?: string | null;
  point_of_interaction?: {
    transaction_data?: {
      qr_code?: string | null;
      qr_code_base64?: string | null;
      ticket_url?: string | null;
    } | null;
  } | null;
}

export interface MercadoPagoClient {
  createPayment(params: {
    accessToken: string;
    idempotencyKey: string;
    payload: MercadoPagoPaymentCreatePayload;
  }): Promise<MercadoPagoPaymentResponse>;
  getPayment(params: {
    accessToken: string;
    paymentId: string;
  }): Promise<MercadoPagoPaymentResponse>;
}

export class MercadoPagoApiError extends Error {
  readonly statusCode: number;
  readonly code: string | null;

  constructor(message: string, statusCode: number, code: string | null = null) {
    super(message);
    this.name = 'MercadoPagoApiError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function createMercadoPagoClient(
  fetchImpl: typeof fetch = fetch
): MercadoPagoClient {
  const baseUrl = 'https://api.mercadopago.com';

  return {
    async createPayment({ accessToken, idempotencyKey, payload }) {
      const response = await fetchImpl(`${baseUrl}/v1/payments`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => null)) as
        | (MercadoPagoPaymentResponse & { message?: string; error?: string })
        | null;

      if (!response.ok || !body || body.id === undefined) {
        const message =
          body?.message ||
          body?.error ||
          'Não foi possível processar o pagamento junto ao Mercado Pago.';
        throw new MercadoPagoApiError(message, response.status, body?.error ?? null);
      }

      return body;
    },

    async getPayment({ accessToken, paymentId }) {
      const response = await fetchImpl(
        `${baseUrl}/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const body = (await response.json().catch(() => null)) as
        | (MercadoPagoPaymentResponse & { message?: string; error?: string })
        | null;

      if (!response.ok || !body || body.id === undefined) {
        const message =
          body?.message ||
          body?.error ||
          'Não foi possível consultar o pagamento no Mercado Pago.';
        throw new MercadoPagoApiError(message, response.status, body?.error ?? null);
      }

      return body;
    },
  };
}

export function parseMercadoPagoAmountToCents(amount: unknown): number | null {
  const numeric =
    typeof amount === 'number'
      ? amount
      : typeof amount === 'string' && /^\d+(\.\d{1,2})?$/.test(amount.trim())
      ? Number(amount.trim())
      : Number.NaN;
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return null;
  }
  return Math.round(numeric * 100);
}

export function mapMercadoPagoPaymentToOrderStatus(
  payment: Pick<MercadoPagoPaymentResponse, 'status' | 'status_detail' | 'date_of_expiration'>,
  nowMs = Date.now()
): OrderStatus {
  const status = String(payment.status || '').toLowerCase();
  const detail = String(payment.status_detail || '').toLowerCase();
  const expirationMs = payment.date_of_expiration
    ? Date.parse(payment.date_of_expiration)
    : Number.NaN;
  const isExpired = Number.isFinite(expirationMs) && expirationMs <= nowMs;

  if (status === 'approved') {
    return 'aprovado';
  }
  if (status === 'pending' || status === 'in_process' || status === 'authorized') {
    return isExpired ? 'expirado' : 'aguardando';
  }
  if (status === 'cancelled') {
    return detail === 'expired' || isExpired ? 'expirado' : 'recusado';
  }
  if (status === 'rejected' || status === 'refunded' || status === 'charged_back') {
    return 'recusado';
  }
  return 'erro';
}

export interface WebhookSignatureCheckInput {
  xSignature: string | undefined;
  xRequestId: string | undefined;
  dataId: string | undefined;
  secret: string | undefined;
}

/**
 * Valida assinatura oficial do Webhook do Mercado Pago (`x-signature` + `x-request-id` + `data.id`).
 * Conforme documentação oficial, IDs alfanuméricos são convertidos para minúsculas no manifest:
 * `id:[data.id_url];request-id:[x-request-id_header];ts:[ts_header];`
 */
export function verifyMercadoPagoWebhookSignature(
  input: WebhookSignatureCheckInput
): boolean {
  const secret = input.secret?.trim();
  const signatureHeader = input.xSignature?.trim();
  if (!secret || !signatureHeader) {
    return false;
  }

  let ts: string | null = null;
  let v1: string | null = null;

  for (const part of signatureHeader.split(',')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim().toLowerCase();
    const val = part.slice(eqIndex + 1).trim();
    if (key === 'ts' && val) ts = val;
    if (key === 'v1' && val) v1 = val.toLowerCase();
  }

  if (!ts || !v1 || !/^\d+$/.test(ts) || !/^[a-f0-9]{64}$/.test(v1)) {
    return false;
  }

  const normalizedDataId = input.dataId?.trim().toLowerCase() || '';
  const normalizedRequestId = input.xRequestId?.trim() || '';

  let manifest = '';
  if (normalizedDataId) {
    manifest += `id:${normalizedDataId};`;
  }
  if (normalizedRequestId) {
    manifest += `request-id:${normalizedRequestId};`;
  }
  manifest += `ts:${ts};`;

  const computedHex = crypto
    .createHmac('sha256', secret)
    .update(manifest)
    .digest('hex');

  const expectedBuf = Buffer.from(computedHex, 'hex');
  const receivedBuf = Buffer.from(v1, 'hex');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
