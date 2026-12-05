import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import express from 'express';
import { createAiRouter, parseAiDailyLimit } from './aiRouter.ts';
import { SqliteAppStore } from './appStore.ts';
import { createAuthAndSyncRouter } from './authRouter.ts';
import { createCheckoutRouter } from './checkoutApp.ts';
import { parseCheckoutConfig } from './config.ts';
import type { MercadoPagoClient } from './mercadoPago.ts';
import { SqliteOrderStore } from './orderStore.ts';

async function withFullServer(
  options: {
    dailyLimit?: number;
    geminiKey?: string | null;
    generateAnswer?: (input: {
      apiKey: string;
      question: string;
      imageBase64?: string;
      imageMimeType?: string;
    }) => Promise<string>;
  },
  fn: (ctx: { baseUrl: string; appStore: SqliteAppStore; orderStore: SqliteOrderStore }) => Promise<void>
) {
  const appStore = new SqliteAppStore(':memory:');
  const orderStore = new SqliteOrderStore(':memory:');
  const sessionSecret = 'test-auth-ai-secret-0123456789abcdef';

  const mpClient: MercadoPagoClient = {
    async createPayment({ payload }) {
      return {
        id: String(Date.now()) + String(Math.floor(Math.random()*100000)),
        status: 'approved',
        status_detail: 'accredited',
        transaction_amount: payload.transaction_amount,
        currency_id: 'BRL',
        external_reference: payload.external_reference,
        payment_method_id: 'master',
      };
    },
    async getPayment() {
      throw new Error('unexpected');
    },
  };

  const app = express();
  app.use(
    createCheckoutRouter({
      store: orderStore,
      mpClient,
      getConfig: () =>
        parseCheckoutConfig({
          CROCHETECA_PRICE_CENTS: '1490',
          MERCADO_PAGO_ENV: 'sandbox',
          MERCADO_PAGO_SANDBOX_PUBLIC_KEY: 'TEST-pub',
          MERCADO_PAGO_SANDBOX_ACCESS_TOKEN: 'TEST-token',
          MERCADO_PAGO_SANDBOX_WEBHOOK_SECRET: 'wh-secret',
        }),
      sessionSecret,
      onOrderCreated: ({ order, payerEmail }) => {
        appStore.recordPendingOrderEmail(order.id, payerEmail);
      },
      onOrderApproved: ({ order, payerEmail }) => {
        appStore.recordApprovedEntitlement({
          orderId: order.id,
          externalReference: order.externalReference,
          mpPaymentId: order.mpPaymentId,
          payerEmail,
          environment: order.environment,
        });
      },
    })
  );
  app.use(
    createAuthAndSyncRouter({
      appStore,
      orderStore,
      checkoutSessionSecret: sessionSecret,
    })
  );
  app.use(
    createAiRouter({
      appStore,
      getApiKey: () => (options.geminiKey === undefined ? 'fake-server-gemini-key' : options.geminiKey),
      getDailyLimit: () => options.dailyLimit ?? 3,
      generateAnswer: options.generateAnswer,
    })
  );

  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;

  try {
    await fn({ baseUrl: `http://127.0.0.1:${port}`, appStore, orderStore });
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
    appStore.close();
    orderStore.close();
  }
}

test('Auth & Sync bloqueia não autenticados (401) e usuários sem pagamento aprovado (403)', async () => {
  await withFullServer({}, async ({ baseUrl }) => {
    const unauthSync = await fetch(`${baseUrl}/api/app/sync`);
    assert.equal(unauthSync.status, 401);
    const unauthBonus = await fetch(`${baseUrl}/api/extras/bonus/bonus-sos-croche.pdf`);
    assert.equal(unauthBonus.status, 401);

    const unauthAi = await fetch(`${baseUrl}/api/ai/crochet-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Como faço anel mágico?' }),
    });
    assert.equal(unauthAi.status, 401);

    // Usuário sem compra aprovada registra conta
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Clara Crochê',
        email: 'clara@exemplo.com',
        password: 'Password123!',
      }),
    });
    assert.equal(regRes.status, 201);
    const cookie = regRes.headers.get('set-cookie')?.split(';')[0] ?? '';
    const regJson = (await regRes.json()) as { authenticated: boolean; hasPaidAccess: boolean };
    assert.equal(regJson.authenticated, true);
    assert.equal(regJson.hasPaidAccess, false);

    // Sem pagamento aprovado, /api/app/sync e /api/ai/* devem responder 403
    const unpaidSync = await fetch(`${baseUrl}/api/app/sync`, {
      headers: { Cookie: cookie },
    });
    assert.equal(unpaidSync.status, 403);
    const unpaidBonus = await fetch(`${baseUrl}/api/extras/bonus/bonus-sos-croche.pdf`, { headers: { Cookie: cookie } });
    assert.equal(unpaidBonus.status, 403);

    const unpaidAi = await fetch(`${baseUrl}/api/ai/crochet-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ question: 'Como faço anel mágico?' }),
    });
    assert.equal(unpaidAi.status, 403);
  });
});

test('Compra aprovada libera cadastro, vínculo de pedido, recuperação por email+código e sync na nuvem', async () => {
  await withFullServer({}, async ({ baseUrl }) => {
    // 1. Cria pedido aprovado via checkout sandbox
    const orderRes = await fetch(`${baseUrl}/api/checkout/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attemptKey: 'attempt_paid_buyer_001',
        expectedAmountCents: 1490,
        paymentType: 'credit_card',
        formData: {
          payment_method_id: 'master',
          token: 'tok_master_paid_12345',
          installments: 1,
          transaction_amount: 14.9,
          payer: {
            email: 'helena@exemplo.com',
            identification: { type: 'CPF', number: '12345678909' },
          },
        },
      }),
    });
    assert.equal(orderRes.status, 201);
    const orderData = (await orderRes.json()) as {
      order: { orderId: string; externalReference: string; accessGranted: boolean };
      orderToken: string;
    };
    assert.equal(orderData.order.accessGranted, true);

    // 2. Compradora cria conta vinculando orderId + orderToken
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Helena Silva',
        email: 'helena@exemplo.com',
        password: 'SenhaSegura123',
        orderId: orderData.order.orderId,
        orderToken: orderData.orderToken,
      }),
    });
    assert.equal(regRes.status, 201);
    const cookie = regRes.headers.get('set-cookie')?.split(';')[0] ?? '';
    const regJson = (await regRes.json()) as { hasPaidAccess: boolean; entitlement: { externalReference: string } | null };
    assert.equal(regJson.hasPaidAccess, true);
    assert.equal(regJson.entitlement?.externalReference, orderData.order.externalReference);

    const extras = await fetch(`${baseUrl}/api/extras`, { headers: { Cookie: cookie } });
    assert.equal(extras.status, 200);
    const { bonuses } = await extras.json() as { bonuses: { downloadUrl: string }[] };
    assert.equal(bonuses.length, 3);
    for (const { downloadUrl } of bonuses) {
      const pdf = await fetch(baseUrl + downloadUrl, { headers: { Cookie: cookie } });
      assert.equal(pdf.status, 200);
      assert.equal(pdf.headers.get('content-type'), 'application/pdf');
      assert.match(pdf.headers.get('content-disposition') ?? '', /^attachment;/);
      assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), '%PDF-');
    }
    const missingBonus = await fetch(`${baseUrl}/api/extras/bonus/nao-existe.pdf`, { headers: { Cookie: cookie } });
    assert.equal(missingBonus.status, 404);

    // 3. Round-trip em /api/app/sync
    const putRes = await fetch(`${baseUrl}/api/app/sync`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        data: {
          favorites: ['tapete-mandala-folha'],
          recipeRows: { 'tapete-mandala-folha': 9 },
        },
      }),
    });
    assert.equal(putRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/app/sync`, {
      headers: { Cookie: cookie },
    });
    assert.equal(getRes.status, 200);
    const synced = (await getRes.json()) as {
      data: { favorites: string[]; recipeRows: Record<string, number> };
      updatedAt: string;
    };
    assert.deepEqual(synced.data.favorites, ['tapete-mandala-folha']);
    assert.equal(synced.data.recipeRows['tapete-mandala-folha'], 9);

    // 4. Recuperação falha com e-mail de outra pessoa
    const badRecover = await fetch(`${baseUrl}/api/auth/recover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'invasor@exemplo.com',
        referenceOrPaymentId: orderData.order.externalReference,
        newPassword: 'NovaSenha999',
      }),
    });
    assert.equal(badRecover.status, 403);

    // 5. Recuperação funciona com e-mail real + externalReference e permite novo login
    const okRecover = await fetch(`${baseUrl}/api/auth/recover`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'helena@exemplo.com',
        referenceOrPaymentId: orderData.order.externalReference,
        newPassword: 'NovaSenha999',
      }),
    });
    assert.equal(okRecover.status, 200);
    const recJson = (await okRecover.json()) as { hasPaidAccess: boolean };
    assert.equal(recJson.hasPaidAccess, true);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'helena@exemplo.com',
        password: 'NovaSenha999',
      }),
    });
    assert.equal(loginRes.status, 200);
  });
});

test('Assistente Gemini retorna 503 sem chave, responde quando configurada e aplica cota diária (429)', async () => {
  assert.equal(parseAiDailyLimit(undefined), 30);
  assert.equal(parseAiDailyLimit('15'), 15);
  assert.equal(parseAiDailyLimit('0'), 30);

  // Sem chave configurada -> 503
  await withFullServer({ geminiKey: null }, async ({ baseUrl, appStore }) => {
    const user = appStore.createUser({
      email: 'aluna@exemplo.com',
      name: 'Aluna',
      password: 'Password123!',
    });
    appStore.recordApprovedEntitlement({
      orderId: crypto.randomUUID(),
      externalReference: 'crocheteca_test_nokey',
      mpPaymentId: '11223344',
      payerEmail: 'aluna@exemplo.com',
      environment: 'sandbox',
    });
    const token = appStore.createSession(user.id);

    const statusRes = await fetch(`${baseUrl}/api/ai/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as { configured: boolean };
    assert.equal(statusJson.configured, false);

    const res503 = await fetch(`${baseUrl}/api/ai/crochet-assistant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ question: 'Por que meu tapete está ondulando?' }),
    });
    assert.equal(res503.status, 503);
  });

  // Com chave + limite diário de 2 perguntas -> 200, 200 e depois 429
  await withFullServer(
    {
      geminiKey: 'server-gemini-secret',
      dailyLimit: 2,
      generateAnswer: async ({ question }) => `Dica verificada para: ${question}`,
    },
    async ({ baseUrl, appStore }) => {
      const user = appStore.createUser({
        email: 'artesa@exemplo.com',
        name: 'Artesã',
        password: 'Password123!',
      });
      appStore.recordApprovedEntitlement({
        orderId: crypto.randomUUID(),
        externalReference: 'crocheteca_test_quota',
        mpPaymentId: '55667788',
        payerEmail: 'artesa@exemplo.com',
        environment: 'sandbox',
      });
      const token = appStore.createSession(user.id);

      const q1 = await fetch(`${baseUrl}/api/ai/crochet-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: 'Por que meu tapete está ondulando?' }),
      });
      assert.equal(q1.status, 200);
      const j1 = (await q1.json()) as { answer: string; remainingToday: number };
      assert.match(j1.answer, /tapete está ondulando/);
      assert.equal(j1.remainingToday, 1);

      const q2 = await fetch(`${baseUrl}/api/ai/crochet-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: 'Como faço um anel mágico?' }),
      });
      assert.equal(q2.status, 200);
      const j2 = (await q2.json()) as { remainingToday: number };
      assert.equal(j2.remainingToday, 0);

      const q3 = await fetch(`${baseUrl}/api/ai/crochet-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: 'Qual agulha usar no barbante 6?' }),
      });
      assert.equal(q3.status, 429);
    }
  );
});


test('planos: preço oficial e referência preservam clientes antigos', async () => {
 const {planPrice,isBasicReference,BASIC_ORDER_PREFIX}=await import('../plans.ts');
 assert.equal(planPrice('basic'),1490);
 assert.equal(planPrice('complete'),4790);
 assert.equal(isBasicReference(BASIC_ORDER_PREFIX+'123'),true);
 assert.equal(isBasicReference('crocheteca_legacy123'),false);
});


test('checkout cobra o plano escolhido, bloqueia preço adulterado, preserva bônus e limita IA no Básico', async () => {
 await withFullServer({}, async ({baseUrl}) => {
  const basicConfig=await (await fetch(baseUrl+'/api/checkout/config?plan=basic')).json() as {amountCents:number};
  const completeConfig=await (await fetch(baseUrl+'/api/checkout/config?plan=complete')).json() as {amountCents:number};
  assert.equal(basicConfig.amountCents,1490);
  assert.equal(completeConfig.amountCents,4790);
  const buy=async(plan:string,amount:number,attempt:string,email:string)=>fetch(baseUrl+'/api/checkout/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plan,attemptKey:attempt,expectedAmountCents:amount,paymentType:'credit_card',formData:{payment_method_id:'master',token:'tok_master_test_12345',installments:1,transaction_amount:amount/100,payer:{email,identification:{type:'CPF',number:'12345678909'}}}})});
  assert.equal((await buy('complete',1490,'attempt_wrong_price_001','basic@example.com')).status,400);
  const basic=await buy('basic',1490,'attempt_new_basic_001','basic@example.com');
  assert.equal(basic.status,201);
  const data=await basic.json() as {order:{orderId:string;externalReference:string;accessGranted:boolean;amountCents:number};orderToken:string};
  assert.equal(data.order.amountCents,1490);
  assert.equal(data.order.accessGranted,true);
  assert.match(data.order.externalReference,/^crocheteca_basic_/);
  const register=await fetch(baseUrl+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Cliente Básico',email:'basic@example.com',password:'SenhaSegura123',orderId:data.order.orderId,orderToken:data.orderToken})});
  assert.equal(register.status,201);
  const cookie=register.headers.get('set-cookie')?.split(';')[0]??'';
  assert.equal((await fetch(baseUrl+'/api/ai/status',{headers:{Cookie:cookie}})).status,403);
  const extras=await (await fetch(baseUrl+'/api/extras',{headers:{Cookie:cookie}})).json() as {bonuses:unknown[]};
  assert.equal(extras.bonuses.length,3);
  const complete=await buy('complete',4790,'attempt_new_complete_001','basic@example.com');
  assert.equal(complete.status,201);
  const upgraded=await complete.json() as {order:{orderId:string;amountCents:number;accessGranted:boolean};orderToken:string};
  assert.equal(upgraded.order.amountCents,4790);
  assert.equal(upgraded.order.accessGranted,true);
  const claim=await fetch(baseUrl+'/api/auth/claim-order',{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({orderId:upgraded.order.orderId,orderToken:upgraded.orderToken})});
  assert.equal(claim.status,200);
  assert.equal((await fetch(baseUrl+'/api/ai/status',{headers:{Cookie:cookie}})).status,200);
 });
});


test('jornada e materiais são sanitizados e pesquisa fica restrita ao administrador',async()=>{
 const {cleanJourney,cleanMaterialChecks}=await import('../wellbeing.ts');
 assert.deepEqual(cleanJourney({recipeId:'r1',done:[0,1,1,9,-1]}),{recipeId:'r1',done:[0,1]});
 assert.deepEqual(cleanMaterialChecks({r1:['fio','fio',123]}),{r1:['fio']});
 await withFullServer({},async({baseUrl,appStore})=>{
  assert.equal((await fetch(baseUrl+'/api/app/feedback')).status,401);
  appStore.saveFeedback('example','recipes','Teste');
  appStore.saveFeedback('example','count','Atualizado');
  assert.equal(appStore.listFeedback().length,1);
  assert.equal(appStore.getFeedback('example')?.reason,'count');
  const reg=await fetch(baseUrl+'/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Teste Cliente',email:'feedback@example.com',password:'SenhaSegura123'})});
  const cookie=reg.headers.get('set-cookie')?.split(';')[0]??'';
  assert.equal((await fetch(baseUrl+'/api/admin/feedback',{headers:{Cookie:cookie}})).status,403);
 });
});
