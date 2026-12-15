import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import express from 'express';
import {SqliteAppStore} from '../src/server/appStore.ts';
import {createCaktoRouter} from '../src/server/caktoRouter.ts';

test('Cakto grouped webhook authenticates, deduplicates, captures fees and revokes only its own access', async () => {
  const store = new SqliteAppStore(':memory:');
  const productId='11111111-1111-4111-8111-111111111111';
  const secret='test-only-secret-never-used-in-production';
  process.env.CAKTO_PRODUCT_ID=productId;
  process.env.CAKTO_WEBHOOK_SECRET=secret;
  process.env.CAKTO_PRICE_CENTS='790';
  process.env.CAKTO_CURRENCY='USD';
  const app=express();
  app.use(createCaktoRouter(store));
  const server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/api/webhooks/cakto';
  const data={id:'test-order-1',refId:'TESTREF',offer_type:'main',status:'paid',amount:7.9,currency:'USD',fees:1.2,
    product:{id:productId},offer:{price:7.9,currency:'USD'},customer:{email:'buyer@example.test'},
    commissions:[{type:'producer',totalAmount:6.7}],subscription:null,smart_installment:null};
  const post=async(event,orders,valid=true)=>{
    const raw=JSON.stringify({event,data:orders,secret});
    const timestamp=String(Math.floor(Date.now()/1000));
    const signature='v1='+crypto.createHmac('sha256',valid?secret:'invalid').update(timestamp+'.').update(raw).digest('hex');
    return fetch(url,{method:'POST',headers:{'content-type':'application/json','X-Cakto-Timestamp':timestamp,'X-Cakto-Signature':signature},body:raw});
  };
  try{
    assert.equal((await fetch(url)).status,200);
    const checkoutUrl=url.replace('/api/webhooks/cakto','/api/cakto/checkout');
    delete process.env.CAKTO_CHECKOUT_URL;
    assert.deepEqual(await (await fetch(checkoutUrl)).json(),{url:'https://pay.cakto.com.br/3dbdkos_1461820'});
    const redirectUrl=checkoutUrl.replace('/checkout','/redirect');
    const brProductId='22222222-2222-4222-8222-222222222222';
    delete process.env.CAKTO_BR_PRODUCT_ID;
    delete process.env.CAKTO_BR_CHECKOUT_URL;
    assert.deepEqual(await (await fetch(checkoutUrl+'?market=br')).json(),{url:null});
    assert.equal((await fetch(redirectUrl+'?market=br',{redirect:'manual'})).headers.get('location'),'/checkout?market=br');
    process.env.CAKTO_BR_PRODUCT_ID=brProductId;
    process.env.CAKTO_BR_CHECKOUT_URL='https://pay.cakto.com.br/test-br';
    assert.deepEqual(await (await fetch(checkoutUrl+'?market=br')).json(),{url:'https://pay.cakto.com.br/test-br'});
    assert.equal((await fetch(redirectUrl+'?market=br&utm_source=meta',{redirect:'manual'})).headers.get('location'),'https://pay.cakto.com.br/test-br?utm_source=meta');
    const brData={...data,id:'test-br-order',refId:'BRTESTREF',currency:'BRL',amount:27.9,product:{id:brProductId},offer:{price:27.9},customer:{email:'brbuyer@example.test'}};
    assert.equal((await post('purchase_approved',[{...brData,amount:7.9}])).status,422);
    assert.equal((await post('purchase_approved',[{...brData,currency:'USD'}])).status,422);
    assert.equal((await post('purchase_approved',[{...brData,offer:{price:27.9,currency:'USD'}}])).status,422);
    assert.equal((await post('purchase_approved',[brData])).status,200);
    assert.ok(store.findApprovedEntitlementForRecovery('brbuyer@example.test','BRTESTREF'));
    assert.equal((await post('refund',[{...brData,status:'refunded'}])).status,200);
    assert.equal(store.findApprovedEntitlementForRecovery('brbuyer@example.test','BRTESTREF'),null);
    let redirected=await fetch(redirectUrl+'?utm_source=meta&utm_campaign=mexico',{redirect:'manual'});
    assert.equal(redirected.status,302);
    assert.equal(redirected.headers.get('location'),'https://pay.cakto.com.br/3dbdkos_1461820?utm_source=meta&utm_campaign=mexico');
    process.env.CAKTO_CHECKOUT_URL='https://example.test/';
    assert.deepEqual(await (await fetch(checkoutUrl)).json(),{url:null});
    redirected=await fetch(redirectUrl,{redirect:'manual'});
    assert.equal(redirected.headers.get('location'),'/checkout?market=international');
    process.env.CAKTO_CHECKOUT_URL='https://pay.cakto.com.br/test-checkout';
    assert.deepEqual(await (await fetch(checkoutUrl)).json(),{url:'https://pay.cakto.com.br/test-checkout'});
    delete process.env.CAKTO_CHECKOUT_URL;
    assert.equal((await post('purchase_approved',[data],false)).status,401);
    assert.equal(store.findApprovedEntitlementForRecovery('buyer@example.test','TESTREF'),null);
    assert.equal((await post('purchase_approved',[{...data,product:{id:'another-product'}}])).status,200);
    assert.equal((await post('purchase_approved',[{...data,amount:1}])).status,422);
    assert.equal((await post('purchase_approved',[data])).status,200);
    const user=store.createUser({email:'buyer@example.test',name:'Test Buyer',password:'test-password-123'});
    assert.equal(store.getActiveEntitlementForUser(user.id),null,'email alone must not redeem an external receipt');
    const ent=store.findApprovedEntitlementForRecovery('buyer@example.test','TESTREF');
    assert.ok(ent);
    assert.equal(store.findApprovedEntitlementForRecovery('other@example.test','TESTREF'),null);
    assert.ok(store.claimOrderForUser(ent.orderId,user.id));
    assert.equal((await post('purchase_approved',[data])).status,200);
    assert.equal(store.getActiveEntitlementForUser(user.id)?.orderId,ent.orderId);
    store.recordApprovedEntitlement({orderId:'other-order',externalReference:'crocheteca_other',mpPaymentId:'other-payment',payerEmail:'buyer@example.test',environment:'production'});
    assert.equal((await post('refund',[{...data,status:'refunded'}])).status,200);
    assert.equal(store.findApprovedEntitlementForRecovery('buyer@example.test','TESTREF'),null);
    assert.equal((await post('purchase_approved',[data])).status,200);
    assert.equal(store.getActiveEntitlementForUser(user.id)?.orderId,'other-order');
  }finally{
    delete process.env.CAKTO_BR_PRODUCT_ID;
    delete process.env.CAKTO_BR_CHECKOUT_URL;
    await new Promise(resolve=>server.close(resolve));store.close();
  }
});

import {countryMarket,resolvePaymentMarket,INTERNATIONAL_PRICE_CENTS,INTERNATIONAL_PRICE_LABEL} from '../src/paymentMarket.ts';
test('Payment market is independent of language and works without geolocation',()=>{
  assert.equal(resolvePaymentMarket('MX',null,null,'BR'),'international');
  assert.equal(resolvePaymentMarket('BR',null,null,'MX'),'br');
  assert.equal(resolvePaymentMarket(null,'international',null,'BR'),'international');
  assert.equal(resolvePaymentMarket(null,'br','international','MX'),'br');
  assert.equal(resolvePaymentMarket(null,null,null,'CO'),'international');
  assert.equal(resolvePaymentMarket(null,null,null,'BR'),'br');
  assert.equal(resolvePaymentMarket(null,null,null,null),'br');
  assert.equal(resolvePaymentMarket('es',null,null,'BR'),'international');
  assert.equal(resolvePaymentMarket('pt',null,null,'BR'),'international');
  assert.equal(resolvePaymentMarket(null,null,null,null,'es'),'international');
  assert.equal(resolvePaymentMarket(null,null,null,'BR','es'),'br');
  assert.equal(resolvePaymentMarket('MX',null,null,'BR','pt'),'international');
  assert.equal(resolvePaymentMarket('BR',null,null,null,'es'),'br');
  assert.equal(INTERNATIONAL_PRICE_CENTS,790);
  assert.equal(INTERNATIONAL_PRICE_LABEL,'US$ 7,90');
  assert.equal(countryMarket('XX'),null);
  assert.equal(countryMarket('es-MX'),null);
});
