import assert from 'node:assert/strict';
import { hotmartConfig, hotmartTokenMatches, parseHotmartPurchase } from './hotmartPurchase.ts';
import { SqliteAppStore } from './appStore.ts';

const env = {HOTMART_WEBHOOK_ENABLED:'true',HOTMART_WEBHOOK_HOTTOK:'example-not-a-real-token',
  HOTMART_PRODUCT_ID:'456',HOTMART_PRICE_CENTS:'790',HOTMART_CURRENCY:'USD'};
const cfg = hotmartConfig(env)!;
assert.equal(hotmartConfig({}),null);
assert.equal(hotmartConfig({...env,HOTMART_PRODUCT_ID:''}),null);
assert.equal(hotmartTokenMatches(undefined,cfg.token),false);
assert.equal(hotmartTokenMatches('wrong',cfg.token),false);
assert.equal(hotmartTokenMatches(cfg.token,cfg.token),true);
const fakeEmail = 'buyer@example.com';
const order = (event: string, transaction = 'HPTEST123', email = fakeEmail, productId = 456, currency = 'USD', value = 7.90) =>
  ({version:'2.0.0',event,data:{product:{id:productId},buyer:{email},purchase:{
    transaction,original_offer_price:{value,currency_value:currency},full_price:{value:231.47,currency_value:'MXN'}
  }}});
const store = new SqliteAppStore(':memory:');
const apply = (event: ReturnType<typeof order>) => {
  const out = parseHotmartPurchase(event,cfg);
  if (out.kind === 'order') store.applyHotmartOrder(out.order);
  return out.kind;
};
assert.equal(apply(order('PURCHASE_BILLET_PRINTED')),'ignore');
for (const sandboxEvent of ['PURCHASE_APPROVED','PURCHASE_COMPLETE','PURCHASE_REFUNDED','PURCHASE_CHARGEBACK']) {
  const sample = order(sandboxEvent,'HPSANDBOX0',fakeEmail,0,'BRL',1500);
  assert.equal(apply({...sample,data:{...sample.data,product:{id:0,sku:'HTM_SANDBOX'}}} as typeof sample),'ignore');
}
assert.equal(apply(order('PURCHASE_APPROVED','HPSANDBOX0',fakeEmail,0)),'invalid');
assert.equal(store.findApprovedEntitlementForRecovery(fakeEmail,'HPSANDBOX0'),null);
assert.equal(apply(order('PURCHASE_APPROVED','HPTEST123',fakeEmail,457)),'ignore');
assert.equal(apply(order('PURCHASE_APPROVED','HPTEST123',fakeEmail,456,'MXN')),'ignore');
assert.equal(apply(order('PURCHASE_APPROVED','HPTEST123',fakeEmail,456,'USD',1)),'ignore');
assert.equal(apply(order('PURCHASE_APPROVED','HPTEST123','invalid')),'invalid');
assert.equal(store.findApprovedEntitlementForRecovery(fakeEmail,'HPTEST123'),null);
assert.equal(apply(order('PURCHASE_APPROVED')),'order');
const buyer = store.createUser({email:fakeEmail,name:'Test',password:'mock-unrelated-password'});
assert.equal(store.getActiveEntitlementForUser(buyer.id),null);
assert.equal(store.findApprovedEntitlementForRecovery('other@example.com','HPTEST123'),null);
const ent = store.findApprovedEntitlementForRecovery(fakeEmail,'hptest123');
assert.equal(ent?.userId,null);
assert.ok(store.claimOrderForUser(ent!.orderId,buyer.id));
assert.equal(store.getActiveEntitlementForUser(buyer.id)?.orderId,'hotmart:HPTEST123');
assert.equal(apply(order('PURCHASE_COMPLETE','HPTEST123','other@example.com')),'order');
assert.equal(store.findApprovedEntitlementForRecovery('other@example.com','HPTEST123'),null);
assert.equal(apply(order('PURCHASE_REFUNDED')),'order');
assert.equal(store.getActiveEntitlementForUser(buyer.id),null);
assert.equal(apply(order('PURCHASE_APPROVED')),'order');
assert.equal(store.findApprovedEntitlementForRecovery(fakeEmail,'HPTEST123'),null);
assert.equal(apply(order('PURCHASE_CHARGEBACK','HPTEST456')),'order');
assert.equal(apply(order('PURCHASE_APPROVED','HPTEST456')),'order');
assert.equal(store.findApprovedEntitlementForRecovery(fakeEmail,'HPTEST456'),null);
store.applyCaktoOrder({id:'HPTEST123',reference:'HPTEST123',email:fakeEmail,status:'paid',
  grossCents:790,feeCents:null,producerCents:null,currency:'USD',method:null,country:null});
assert.equal(store.findApprovedEntitlementForRecovery(fakeEmail,'HPTEST123')?.orderId,'cakto:HPTEST123');
console.log('Hotmart: 27 assertions passed (synthetic events, in-memory database).');
