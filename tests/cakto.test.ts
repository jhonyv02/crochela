import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import { parseCaktoOrders, validCaktoSignature } from '../src/server/caktoRouter.ts';
import { SqliteAppStore } from '../src/server/appStore.ts';

const secret='test-only-secret';
const productId='test-product';
const order={id:'order-1',refId:'REF001',status:'paid',offer_type:'main',product:{id:productId,type:'unique'},customer:{email:'Buyer@example.com'},currency:'USD',amount:7.90,paidAt:'2026-12-13T18:00:00Z'};
const payload={secret,event:'purchase_approved',data:order};
test('valid signature, tampered body and expired timestamp',()=>{
  const raw=Buffer.from(JSON.stringify(payload)), ts='1797184800', now=Number(ts)*1000;
  const sig='v1='+crypto.createHmac('sha256',secret).update(ts+'.').update(raw).digest('hex');
  assert.equal(validCaktoSignature(raw,ts,sig,secret,now),true);
  assert.equal(validCaktoSignature(Buffer.from('{}'),ts,sig,secret,now),false);
  assert.equal(validCaktoSignature(raw,ts,sig,secret,now+301000),false);
  assert.equal(validCaktoSignature(raw,ts,sig,'wrong-secret',now),false);
});
test('only the configured main product can unlock access; handles V1 and V2',()=>{
  assert.deepEqual(parseCaktoOrders(payload,productId),[{id:'order-1',refId:'REF001',email:'buyer@example.com',revoked:false}]);
  assert.equal(parseCaktoOrders({...payload,data:[order,{...order,offer_type:'orderbump'}]},productId).length,1);
  assert.equal(parseCaktoOrders(payload,'different-product').length,0);
  assert.equal(parseCaktoOrders({...payload,event:'pix_gerado'},productId).length,0);
  assert.equal(parseCaktoOrders({...payload,data:{...order,status:'waiting_payment'}},productId).length,0);
  assert.throws(()=>parseCaktoOrders({...payload,data:{...order,currency:'BRL'}},productId));
  assert.equal(parseCaktoOrders({...payload,event:'refund',data:{...order,status:'refunded'}},productId)[0].revoked,true);
  assert.equal(parseCaktoOrders({...payload,event:'chargeback',data:{...order,status:'chargedback'}},productId)[0].revoked,true);
});
test('duplicate grants and delayed approvals do not undo a revocation',()=>{
  const store=new SqliteAppStore(':memory:');
  try {
    const grant=parseCaktoOrders(payload,productId)[0];
    store.applyCaktoOrder(grant);
    store.applyCaktoOrder(grant);
    assert.equal(store.findApprovedEntitlementForRecovery('buyer@example.com','REF001')?.orderId,'cakto:order-1');
    assert.equal(store.findApprovedEntitlementForRecovery('other@example.com','REF001'),null);
    store.applyCaktoOrder({...grant,revoked:true});
    store.applyCaktoOrder(grant);
    assert.equal(store.findApprovedEntitlementForRecovery('buyer@example.com','REF001'),null);
    const early={...grant,id:'order-2',refId:'REF002'};
    store.applyCaktoOrder({...early,revoked:true});
    store.applyCaktoOrder(early);
    assert.equal(store.findApprovedEntitlementForRecovery('buyer@example.com','REF002'),null);
  } finally {store.close();}
});
