import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import express from 'express';
import type { AddressInfo } from 'node:net';
import { createCheckoutRouter } from './checkoutApp.ts';
import {
  formatOperatorCheckoutDiagnosticLine,
  getOperatorCheckoutDiagnostic,
  getPublicCheckoutConfig,
  INITIAL_PREVIEW_PRICE_CENTS,
  parseCheckoutConfig,
  parsePriceCents,
} from './config.ts';
import {
  verifyMercadoPagoWebhookSignature,
  type MercadoPagoClient,
  type MercadoPagoPaymentResponse,
} from './mercadoPago.ts';
import { SqliteOrderStore } from './orderStore.ts';

function signWebhookHeader(params: {
  secret: string;
  ts: string;
  requestId: string;
  dataId: string;
}): string {
  const manifest = `id:${params.dataId.toLowerCase()};request-id:${params.requestId};ts:${params.ts};`;
  const v1 = crypto.createHmac('sha256', params.secret).update(manifest).digest('hex');
  return `ts=${params.ts},v1=${v1}`;
}

function makeSandboxEnv(overrides: Record<string, string | undefined> = {}): NodeJS.ProcessEnv {
  return {
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'sandbox',
    MERCADO_PAGO_SANDBOX_PUBLIC_KEY: 'TEST-pub-key-123',
    MERCADO_PAGO_SANDBOX_ACCESS_TOKEN: 'TEST-access-token-secret',
    MERCADO_PAGO_SANDBOX_WEBHOOK_SECRET: 'sandbox-webhook-secret-xyz',
    ...overrides,
  };
}

async function withServer(
  options: Parameters<typeof createCheckoutRouter>[0],
  fn: (baseUrl: string) => Promise<void>
) {
  const app = express();
  app.use(createCheckoutRouter(options));
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('parsePriceCents rejeita valores ausentes, zero, negativos, decimais ou inválidos', () => {
  assert.equal(parsePriceCents(undefined), null);
  assert.equal(parsePriceCents(''), null);
  assert.equal(parsePriceCents('0'), null);
  assert.equal(parsePriceCents('-1990'), null);
  assert.equal(parsePriceCents('14.90'), null);
  assert.equal(parsePriceCents('abc'), null);
  assert.equal(parsePriceCents('99'), null);
  assert.equal(parsePriceCents('1490'), 1490);
});

test('config exibe R$ 14,90 no preview quando CROCHETECA_PRICE_CENTS não está definido, prevalece o valor real do servidor quando configurado e bloqueia produção', () => {
  assert.equal(INITIAL_PREVIEW_PRICE_CENTS, 1490);

  // Sem CROCHETECA_PRICE_CENTS: exibe 1490 no preview, porém checkout continua bloqueado
  const previewOnly = parseCheckoutConfig(makeSandboxEnv({ CROCHETECA_PRICE_CENTS: '' }));
  assert.equal(previewOnly.checkoutEnabled, false);
  const publicPreview = getPublicCheckoutConfig(previewOnly);
  assert.equal(publicPreview.configured, false);
  assert.equal(publicPreview.priceConfigured, false);
  assert.equal(publicPreview.priceSource, 'preview_default');
  assert.equal(publicPreview.previewAmountCents, 1490);
  assert.equal(publicPreview.displayAmountCents, 1490);
  assert.equal(publicPreview.amountCents, null);
  assert.equal(publicPreview.publicKey, null);
  assert.equal(JSON.stringify(publicPreview).includes('TEST-access-token-secret'), false);

  // CROCHETECA_PRICE_CENTS explícito inválido ("0"): bloqueado e sem mascarar com preço de preview
  const invalidPrice = parseCheckoutConfig(makeSandboxEnv({ CROCHETECA_PRICE_CENTS: '0' }));
  assert.equal(invalidPrice.checkoutEnabled, false);
  const publicInvalid = getPublicCheckoutConfig(invalidPrice);
  assert.equal(publicInvalid.priceSource, 'invalid');
  assert.equal(publicInvalid.displayAmountCents, null);
  assert.equal(publicInvalid.amountCents, null);

  // Quando o servidor define outro preço real (ex.: 2490), ele prevalece sobre 1490
  const customServerPrice = parseCheckoutConfig(makeSandboxEnv({ CROCHETECA_PRICE_CENTS: '2490' }));
  assert.equal(customServerPrice.checkoutEnabled, true);
  const publicCustom = getPublicCheckoutConfig(customServerPrice);
  assert.equal(publicCustom.priceSource, 'server_env');
  assert.equal(publicCustom.amountCents, 2490);
  assert.equal(publicCustom.displayAmountCents, 2490);
  assert.equal(publicCustom.previewAmountCents, 1490);

  // Produção continua bloqueada sem ambas as flags explícitas
  const prodWithoutAuth = parseCheckoutConfig({
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'production',
    MERCADO_PAGO_ALLOW_PRODUCTION: 'true',
    CROCHETECA_BUYER_AUTH_READY: 'false',
    MERCADO_PAGO_PRODUCTION_PUBLIC_KEY: 'APP_USR-pub',
    MERCADO_PAGO_PRODUCTION_ACCESS_TOKEN: 'APP_USR-secret',
    MERCADO_PAGO_PRODUCTION_WEBHOOK_SECRET: 'prod-wh-secret',
  });
  assert.equal(prodWithoutAuth.productionBlocked, true);
  assert.equal(prodWithoutAuth.checkoutEnabled, false);

  const prodWithoutAllow = parseCheckoutConfig({
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'production',
    MERCADO_PAGO_ALLOW_PRODUCTION: 'false',
    CROCHETECA_BUYER_AUTH_READY: 'true',
    MERCADO_PAGO_PRODUCTION_PUBLIC_KEY: 'APP_USR-pub',
    MERCADO_PAGO_PRODUCTION_ACCESS_TOKEN: 'APP_USR-secret',
    MERCADO_PAGO_PRODUCTION_WEBHOOK_SECRET: 'prod-wh-secret',
  });
  assert.equal(prodWithoutAllow.productionBlocked, true);
  assert.equal(prodWithoutAllow.checkoutEnabled, false);
});

test('verifyMercadoPagoWebhookSignature valida manifest oficial com ID em minúsculas', () => {
  const secret = 'my-secret-123';
  const ts = '1730000000';
  const requestId = 'req-abc-999';
  const sig = signWebhookHeader({
    secret,
    ts,
    requestId,
    dataId: 'PAY123ABC',
  });

  assert.equal(
    verifyMercadoPagoWebhookSignature({
      xSignature: sig,
      xRequestId: requestId,
      dataId: 'PAY123ABC',
      secret,
    }),
    true
  );

  assert.equal(
    verifyMercadoPagoWebhookSignature({
      xSignature: sig,
      xRequestId: requestId,
      dataId: 'PAY999ZZZ',
      secret,
    }),
    false
  );
});

test('POST /api/checkout/orders bloqueia sem preço, rejeita cartão bruto e valida preço do servidor', async () => {
  const store = new SqliteOrderStore(':memory:');
  let currentEnv = makeSandboxEnv({ CROCHETECA_PRICE_CENTS: '' });

  const mpClient: MercadoPagoClient = {
    async createPayment() {
      throw new Error('Não deve chamar Mercado Pago quando bloqueado');
    },
    async getPayment() {
      throw new Error('Não deve consultar');
    },
  };

  try {
    await withServer(
      {
        store,
        mpClient,
        getConfig: () => parseCheckoutConfig(currentEnv),
        sessionSecret: 'test-session-secret-0123456789abcdef',
      },
      async (baseUrl) => {
        const cfgRes = await fetch(`${baseUrl}/api/checkout/config`);
        const cfg = (await cfgRes.json()) as { configured: boolean; publicKey: string | null };
        assert.equal(cfg.configured, false);
        assert.equal(cfg.publicKey, null);

        const blockedRes = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_blocked_001',
            paymentType: 'bank_transfer',
            formData: {
              payment_method_id: 'pix',
              payer: { email: 'compradora@exemplo.com' },
            },
          }),
        });
        assert.equal(blockedRes.status, 503);

        // Agora habilita sandbox com preço válido
        currentEnv = makeSandboxEnv({ CROCHETECA_PRICE_CENTS: '3490' });

        // Dados brutos de cartão devem ser rejeitados
        const rawCardRes = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_raw_card_001',
            paymentType: 'credit_card',
            formData: {
              payment_method_id: 'visa',
              token: 'tok_visa_abc123456',
              cardNumber: '4111111111111111',
              payer: { email: 'compradora@exemplo.com' },
            },
          }),
        });
        assert.equal(rawCardRes.status, 400);

        // Adulteração de preço no cliente deve ser rejeitada
        const tamperedRes = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_tamper_001',
            expectedAmountCents: 100,
            paymentType: 'bank_transfer',
            formData: {
              payment_method_id: 'pix',
              transaction_amount: 1.0,
              payer: { email: 'compradora@exemplo.com' },
            },
          }),
        });
        assert.equal(tamperedRes.status, 400);
      }
    );
  } finally {
    store.close();
  }
});

test('Fluxo Pix: idempotência persistida em SQLite, bloqueio de acesso alheio, webhook assinado e aprovação', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crocheteca-mp-'));
  const dbPath = path.join(tempDir, 'orders.db');
  const store1 = new SqliteOrderStore(dbPath);
  const webhookSecret = 'whsec_pix_test_999';
  const sessionSecret = 'session_secret_test_0123456789';

  let createCalls = 0;
  let mpStatus: MercadoPagoPaymentResponse = {
    id: '987654321',
    status: 'pending',
    status_detail: 'pending_waiting_transfer',
    transaction_amount: 29.9,
    currency_id: 'BRL',
    external_reference: '',
    payment_method_id: 'pix',
    date_of_expiration: new Date(Date.now() + 30 * 60_000).toISOString(),
    point_of_interaction: {
      transaction_data: {
        qr_code: '00020101021226820014br.gov.bcb.pix2560pix.example/qr/123',
        qr_code_base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
      },
    },
  };

  const mpClient: MercadoPagoClient = {
    async createPayment({ payload }) {
      createCalls += 1;
      assert.equal(payload.transaction_amount, 29.9);
      mpStatus = {
        ...mpStatus,
        external_reference: payload.external_reference,
      };
      return mpStatus;
    },
    async getPayment() {
      return mpStatus;
    },
  };

  const env = makeSandboxEnv({
    CROCHETECA_PRICE_CENTS: '2990',
    MERCADO_PAGO_SANDBOX_WEBHOOK_SECRET: webhookSecret,
  });

  try {
    let createdOrderId = '';
    let createdOrderToken = '';
    let buyerCookie = '';

    await withServer(
      {
        store: store1,
        mpClient,
        getConfig: () => parseCheckoutConfig(env),
        sessionSecret,
      },
      async (baseUrl) => {
        const res1 = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_pix_idem_001',
            expectedAmountCents: 2990,
            paymentType: 'bank_transfer',
            formData: {
              payment_method_id: 'pix',
              payer: { email: 'maria@exemplo.com' },
            },
          }),
        });
        assert.equal(res1.status, 201);
        buyerCookie = res1.headers.get('set-cookie')?.split(';')[0] ?? '';
        const body1 = (await res1.json()) as {
          order: {
            orderId: string;
            externalReference: string;
            status: string;
            accessGranted: boolean;
            pix: { qrCode: string; qrCodeBase64: string | null } | null;
          };
          orderToken: string;
        };
        createdOrderId = body1.order.orderId;
        createdOrderToken = body1.orderToken;

        assert.equal(body1.order.status, 'aguardando');
        assert.equal(body1.order.accessGranted, false);
        assert.ok(body1.order.pix?.qrCode.includes('br.gov.bcb.pix'));
        assert.equal(createCalls, 1);

        // Repetir com mesmo attemptKey e mesmo cookie não chama MP novamente
        const res2 = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: buyerCookie,
          },
          body: JSON.stringify({
            attemptKey: 'attempt_pix_idem_001',
            expectedAmountCents: 2990,
            paymentType: 'bank_transfer',
            formData: {
              payment_method_id: 'pix',
              payer: { email: 'maria@exemplo.com' },
            },
          }),
        });
        assert.equal(res2.status, 200);
        const body2 = (await res2.json()) as { order: { orderId: string } };
        assert.equal(body2.order.orderId, createdOrderId);
        assert.equal(createCalls, 1);

        // Terceiro sem cookie nem token não lê pedido
        const unauthGet = await fetch(`${baseUrl}/api/checkout/orders/${createdOrderId}`);
        assert.equal(unauthGet.status, 401);

        // Webhook com assinatura inválida retorna 401
        const badWh = await fetch(
          `${baseUrl}/api/webhooks/mercadopago?data.id=987654321`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-request-id': 'req-1',
              'x-signature': 'ts=1730000000,v1=' + '0'.repeat(64),
            },
            body: JSON.stringify({ type: 'payment', action: 'payment.updated', data: { id: '987654321' } }),
          }
        );
        assert.equal(badWh.status, 401);

        // Webhook válido mas valor divergente do pedido NÃO libera acesso
        mpStatus = { ...mpStatus, status: 'approved', transaction_amount: 1.0 };
        const mismatchSig = signWebhookHeader({
          secret: webhookSecret,
          ts: '1730000010',
          requestId: 'req-mismatch',
          dataId: '987654321',
        });
        const mismatchWh = await fetch(
          `${baseUrl}/api/webhooks/mercadopago?data.id=987654321`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-request-id': 'req-mismatch',
              'x-signature': mismatchSig,
            },
            body: JSON.stringify({ type: 'payment', action: 'payment.updated', data: { id: '987654321' } }),
          }
        );
        assert.equal(mismatchWh.status, 200);
        const mismatchJson = (await mismatchWh.json()) as { reason?: string };
        assert.equal(mismatchJson.reason, 'amount_or_currency_mismatch');

        // Webhook válido com valor e moeda confirmados libera pedido
        mpStatus = { ...mpStatus, status: 'approved', status_detail: 'accredited', transaction_amount: 29.9 };
        const goodSig = signWebhookHeader({
          secret: webhookSecret,
          ts: '1730000020',
          requestId: 'req-ok-1',
          dataId: '987654321',
        });
        const goodWh = await fetch(
          `${baseUrl}/api/webhooks/mercadopago?data.id=987654321`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-request-id': 'req-ok-1',
              'x-signature': goodSig,
            },
            body: JSON.stringify({ type: 'payment', action: 'payment.updated', data: { id: '987654321' } }),
          }
        );
        assert.equal(goodWh.status, 200);
        const goodJson = (await goodWh.json()) as { status: string; accessGranted: boolean; duplicate: boolean };
        assert.equal(goodJson.status, 'aprovado');
        assert.equal(goodJson.accessGranted, true);
        assert.equal(goodJson.duplicate, false);

        // Entrega duplicada do webhook é idempotente
        const dupWh = await fetch(
          `${baseUrl}/api/webhooks/mercadopago?data.id=987654321`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-request-id': 'req-ok-1',
              'x-signature': goodSig,
            },
            body: JSON.stringify({ type: 'payment', action: 'payment.updated', data: { id: '987654321' } }),
          }
        );
        const dupJson = (await dupWh.json()) as { duplicate: boolean; status: string };
        assert.equal(dupJson.duplicate, true);
        assert.equal(dupJson.status, 'aprovado');
      }
    );

    store1.close();

    // Reabre SQLite em disco com nova instância e valida persistência + token do pedido
    const store2 = new SqliteOrderStore(dbPath);
    try {
      await withServer(
        {
          store: store2,
          mpClient,
          getConfig: () => parseCheckoutConfig(env),
          sessionSecret,
        },
        async (baseUrl) => {
          const authGet = await fetch(`${baseUrl}/api/checkout/orders/${createdOrderId}`, {
            headers: { Authorization: `Bearer ${createdOrderToken}` },
          });
          assert.equal(authGet.status, 200);
          const json = (await authGet.json()) as {
            order: { status: string; accessGranted: boolean };
          };
          assert.equal(json.order.status, 'aprovado');
          assert.equal(json.order.accessGranted, true);
          // Zero PII exposto no retorno
          assert.equal(JSON.stringify(json).includes('maria@exemplo.com'), false);
        }
      );
    } finally {
      store2.close();
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('Transição de pagamento recusado com cartão tokenizado', async () => {
  const store = new SqliteOrderStore(':memory:');
  const mpClient: MercadoPagoClient = {
    async createPayment({ payload }) {
      assert.equal(payload.token, 'tok_card_abc12345');
      assert.equal(payload.installments, 1);
      return {
        id: '5550001',
        status: 'rejected',
        status_detail: 'cc_rejected_insufficient_amount',
        transaction_amount: 14.9,
        currency_id: 'BRL',
        external_reference: payload.external_reference,
        payment_method_id: 'visa',
      };
    },
    async getPayment() {
      throw new Error('unexpected');
    },
  };

  try {
    await withServer(
      {
        store,
        mpClient,
        getConfig: () => parseCheckoutConfig(makeSandboxEnv()),
        sessionSecret: 'test-session-card-0123456789',
      },
      async (baseUrl) => {
        const res = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_card_rej_001',
            expectedAmountCents: 1490,
            paymentType: 'credit_card',
            formData: {
              payment_method_id: 'visa',
              token: 'tok_card_abc12345',
              installments: 1,
              issuer_id: '123',
              payer: { email: 'cliente@exemplo.com' },
            },
          }),
        });
        assert.equal(res.status, 201);
        const data = (await res.json()) as {
          order: { status: string; accessGranted: boolean; mpStatusDetail: string };
        };
        assert.equal(data.order.status, 'recusado');
        assert.equal(data.order.accessGranted, false);
        assert.equal(data.order.mpStatusDetail, 'cc_rejected_insufficient_amount');
      }
    );
  } finally {
    store.close();
  }
});

test('Diagnóstico privado classifica ambiente/prefixos sem nunca expor valores ou fragmentos de segredos', () => {
  const secretToken = 'TEST-998877665544-secret-token-value';
  const secretPub = 'TEST-11223344-public-key-value';
  const secretWh = 'whsec_super_secret_987654';

  const diag = getOperatorCheckoutDiagnostic({
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'sandbox',
    MERCADO_PAGO_SANDBOX_PUBLIC_KEY: secretPub,
    MERCADO_PAGO_SANDBOX_ACCESS_TOKEN: secretToken,
    MERCADO_PAGO_SANDBOX_WEBHOOK_SECRET: secretWh,
  });

  assert.equal(diag.mode, 'sandbox');
  assert.equal(diag.checkoutEnabled, true);
  assert.equal(diag.priceStatus, 'present');
  assert.equal(diag.publicKey, 'present(TEST)');
  assert.equal(diag.accessToken, 'present(TEST)');
  assert.equal(diag.webhookSecret, 'present');

  const logLine = formatOperatorCheckoutDiagnosticLine(diag);
  const combined = `${JSON.stringify(diag)} ${logLine}`;
  assert.equal(combined.includes(secretToken), false);
  assert.equal(combined.includes(secretPub), false);
  assert.equal(combined.includes(secretWh), false);
  assert.equal(combined.includes('998877665544'), false);
  assert.equal(combined.includes('987654'), false);
});

test('Payment Brick aceita payer.identification.number (CPF) mantendo rejeição a card.number bruto', async () => {
  const store = new SqliteOrderStore(':memory:');
  const mpClient: MercadoPagoClient = {
    async createPayment({ payload }) {
      assert.equal(payload.payer.identification?.type, 'CPF');
      assert.equal(payload.payer.identification?.number, '12345678909');
      assert.equal(payload.transaction_amount, 14.9);
      return {
        id: '7778889',
        status: 'approved',
        status_detail: 'accredited',
        transaction_amount: 14.9,
        currency_id: 'BRL',
        external_reference: payload.external_reference,
        payment_method_id: 'master',
      };
    },
    async getPayment() {
      throw new Error('unexpected');
    },
  };

  try {
    await withServer(
      {
        store,
        mpClient,
        getConfig: () => parseCheckoutConfig(makeSandboxEnv()),
        sessionSecret: 'test-session-cpf-0123456789',
      },
      async (baseUrl) => {
        const okRes = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_brick_cpf_001',
            expectedAmountCents: 1490,
            paymentType: 'credit_card',
            formData: {
              payment_method_id: 'master',
              token: 'tok_master_abc12345',
              installments: 1,
              transaction_amount: 14.9,
              payer: {
                email: 'test_user@testuser.com',
                identification: { type: 'CPF', number: '123.456.789-09' },
              },
            },
          }),
        });
        assert.equal(okRes.status, 201);
        const okData = (await okRes.json()) as {
          order: { status: string; accessGranted: boolean };
        };
        assert.equal(okData.order.status, 'aprovado');
        assert.equal(okData.order.accessGranted, true);

        const rawCardNested = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_raw_nested_002',
            expectedAmountCents: 1490,
            paymentType: 'credit_card',
            formData: {
              payment_method_id: 'master',
              token: 'tok_master_abc12345',
              installments: 1,
              card: { number: '5200000000000000' },
              payer: { email: 'test_user@testuser.com' },
            },
          }),
        });
        assert.equal(rawCardNested.status, 400);
      }
    );
  } finally {
    store.close();
  }
});

test('Sandbox sem webhook secret/URL permite criar pagamento omitindo notification_url enquanto webhook segue recusado e produção segue bloqueada', async () => {
  const store = new SqliteOrderStore(':memory:');
  let sentNotificationUrl: string | undefined = 'should-be-omitted';

  const mpClient: MercadoPagoClient = {
    async createPayment({ payload }) {
      sentNotificationUrl = payload.notification_url;
      return {
        id: '33445566',
        status: 'approved',
        status_detail: 'accredited',
        transaction_amount: 14.9,
        currency_id: 'BRL',
        external_reference: payload.external_reference,
        payment_method_id: 'master',
      };
    },
    async getPayment() {
      throw new Error('unexpected');
    },
  };

  // Produção sem webhook secret ou sem URL HTTPS permanece estritamente bloqueada
  const prodNoWebhook = parseCheckoutConfig({
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'production',
    MERCADO_PAGO_ALLOW_PRODUCTION: 'true',
    CROCHETECA_BUYER_AUTH_READY: 'true',
    MERCADO_PAGO_PRODUCTION_PUBLIC_KEY: 'APP_USR-pub',
    MERCADO_PAGO_PRODUCTION_ACCESS_TOKEN: 'APP_USR-secret',
    MERCADO_PAGO_PRODUCTION_WEBHOOK_SECRET: '',
    CROCHETECA_WEBHOOK_BASE_URL: 'https://crocheteca.exemplo.com',
  });
  assert.equal(prodNoWebhook.checkoutEnabled, false);

  const prodNoHttps = parseCheckoutConfig({
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'production',
    MERCADO_PAGO_ALLOW_PRODUCTION: 'true',
    CROCHETECA_BUYER_AUTH_READY: 'true',
    MERCADO_PAGO_PRODUCTION_PUBLIC_KEY: 'APP_USR-pub',
    MERCADO_PAGO_PRODUCTION_ACCESS_TOKEN: 'APP_USR-secret',
    MERCADO_PAGO_PRODUCTION_WEBHOOK_SECRET: 'prod-wh-secret',
    CROCHETECA_WEBHOOK_BASE_URL: 'http://localhost:3000',
  });
  assert.equal(prodNoHttps.checkoutEnabled, false);

  const sandboxNoWebhookEnv: NodeJS.ProcessEnv = {
    CROCHETECA_PRICE_CENTS: '1490',
    MERCADO_PAGO_ENV: 'sandbox',
    MERCADO_PAGO_SANDBOX_PUBLIC_KEY: 'APP_USR-pub-sandbox',
    MERCADO_PAGO_SANDBOX_ACCESS_TOKEN: 'APP_USR-token-sandbox',
    MERCADO_PAGO_SANDBOX_WEBHOOK_SECRET: '',
    APP_URL: 'https://preview.privado.exemplo',
  };

  try {
    await withServer(
      {
        store,
        mpClient,
        getConfig: () => parseCheckoutConfig(sandboxNoWebhookEnv),
        sessionSecret: 'test-session-sandbox-nowh-0123456789',
      },
      async (baseUrl) => {
        const cfgRes = await fetch(`${baseUrl}/api/checkout/config`);
        const cfg = (await cfgRes.json()) as {
          configured: boolean;
          mode: string;
          webhookActive: boolean;
        };
        assert.equal(cfg.configured, true);
        assert.equal(cfg.mode, 'sandbox');
        assert.equal(cfg.webhookActive, false);

        const orderRes = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_sandbox_nowh_001',
            expectedAmountCents: 1490,
            paymentType: 'credit_card',
            formData: {
              payment_method_id: 'master',
              token: 'tok_master_sandbox_12345',
              installments: 1,
              transaction_amount: 14.9,
              payer: {
                email: 'compradora.teste@example.com',
                identification: { type: 'CPF', number: '12345678909' },
              },
            },
          }),
        });
        assert.equal(orderRes.status, 201);
        assert.equal(sentNotificationUrl, undefined);

        const whRes = await fetch(`${baseUrl}/api/webhooks/mercadopago?data.id=33445566`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'payment', data: { id: '33445566' } }),
        });
        assert.equal(whRes.status, 503);
      }
    );
  } finally {
    store.close();
  }
});

test('Erro "Unauthorized use of live credentials" do Mercado Pago retorna orientação em português sem vazar segredos', async () => {
  const { MercadoPagoApiError } = await import('./mercadoPago.ts');
  const store = new SqliteOrderStore(':memory:');
  const mpClient: MercadoPagoClient = {
    async createPayment() {
      throw new MercadoPagoApiError('Unauthorized use of live credentials', 400, 'unauthorized');
    },
    async getPayment() {
      throw new Error('unexpected');
    },
  };

  try {
    await withServer(
      {
        store,
        mpClient,
        getConfig: () =>
          parseCheckoutConfig({
            CROCHETECA_PRICE_CENTS: '1490',
            MERCADO_PAGO_ENV: 'sandbox',
            MERCADO_PAGO_SANDBOX_PUBLIC_KEY: 'APP_USR-fake-pub-001',
            MERCADO_PAGO_SANDBOX_ACCESS_TOKEN: 'APP_USR-fake-secret-999',
          }),
        sessionSecret: 'test-session-live-err-0123456789',
      },
      async (baseUrl) => {
        const res = await fetch(`${baseUrl}/api/checkout/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attemptKey: 'attempt_live_creds_err_001',
            expectedAmountCents: 1490,
            paymentType: 'credit_card',
            formData: {
              payment_method_id: 'master',
              token: 'tok_master_test_12345',
              installments: 1,
              transaction_amount: 14.9,
              payer: {
                email: 'compradora.teste@example.com',
                identification: { type: 'CPF', number: '12345678909' },
              },
            },
          }),
        });
        assert.equal(res.status, 400);
        const raw = await res.text();
        assert.equal(raw.includes('APP_USR-fake-secret-999'), false);
        assert.equal(raw.includes('APP_USR-fake-pub-001'), false);
        const body = JSON.parse(raw) as {
          error: string;
          order: { status: string; mpStatusDetail: string; accessGranted: boolean };
        };
        assert.equal(body.order.status, 'erro');
        assert.equal(body.order.accessGranted, false);
        assert.equal(body.order.mpStatusDetail, 'unauthorized_live_credentials');
        assert.match(body.error, /Credenciais de teste/i);
      }
    );
  } finally {
    store.close();
  }
});

test('produção aceita par legado APP_USR completo sem misturar namespaces nem ignorar bloqueios', () => {
  const env = {
    MERCADO_PAGO_ENV: 'production',
    MERCADO_PAGO_ALLOW_PRODUCTION: 'true',
    CROCHETECA_BUYER_AUTH_READY: 'true',
    CROCHETECA_PRICE_CENTS: '1490',
    APP_URL: 'https://example.com',
    MERCADO_PAGO_PUBLIC_KEY: 'APP_USR-legacy-pub',
    MERCADO_PAGO_ACCESS_TOKEN: 'APP_USR-legacy-token',
    MERCADO_PAGO_WEBHOOK_SECRET: 'legacy-signature',
  };
  const cfg = parseCheckoutConfig(env);
  assert.equal(cfg.checkoutEnabled, true);
  assert.equal(cfg.publicKey, env.MERCADO_PAGO_PUBLIC_KEY);
  assert.equal(cfg.accessToken, env.MERCADO_PAGO_ACCESS_TOKEN);
  assert.equal(cfg.webhookSecret, env.MERCADO_PAGO_WEBHOOK_SECRET);
  assert.equal(JSON.stringify(getPublicCheckoutConfig(cfg)).includes(env.MERCADO_PAGO_ACCESS_TOKEN), false);
  assert.equal(parseCheckoutConfig({...env, MERCADO_PAGO_ALLOW_PRODUCTION:'false'}).checkoutEnabled, false);
  assert.equal(parseCheckoutConfig({...env, CROCHETECA_BUYER_AUTH_READY:'false'}).checkoutEnabled, false);
  assert.equal(parseCheckoutConfig({...env, MERCADO_PAGO_ACCESS_TOKEN:'TEST-token'}).checkoutEnabled, false);
  assert.equal(parseCheckoutConfig({...env, MERCADO_PAGO_PRODUCTION_PUBLIC_KEY:'APP_USR-other-pub'}).checkoutEnabled, false);
  assert.equal(parseCheckoutConfig({...env, MERCADO_PAGO_WEBHOOK_SECRET:''}).checkoutEnabled, false);
  assert.equal(parseCheckoutConfig({...env, MP_PUBLIC_KEY:'APP_USR-other-pub', MP_ACCESS_TOKEN:'APP_USR-other-token'}).checkoutEnabled, false);
  assert.equal(parseCheckoutConfig({...env, MERCADO_PAGO_ENV:'sandbox'}).checkoutEnabled, false);
});
