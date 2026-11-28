import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {SqliteOrderStore} from './orderStore.ts';
import {MetaConversions,makeAttribution,buildEvent} from './metaConversions.ts';
import {commerceData,purchaseEventId,paymentInfoEventId} from '../tracking/shared.ts';
const request={ip:'192.0.2.1',get:()=> 'Test browser'};
const attribution=makeAttribution({consent:true,fbp:'fb.1.1760000000000.123',fbc:'fb.1.1760000000000.click',utm:{utm_source:'facebook'},cpf:'123'},' Buyer@Example.com ',request,'https://example.com');
test('consent, normalized email hash and allowlisted data',()=>{
 assert.equal(makeAttribution({consent:false},'a@b.co',request,'https://example.com'),null);
 assert.ok(attribution);assert.match(String((attribution.user_data.em as string[])[0]),/^[a-f0-9]{64}$/);
 assert.equal(attribution.user_data.fbp,'fb.1.1760000000000.123');assert.equal(attribution.utm.utm_source,'facebook');assert.ok(!JSON.stringify(attribution).includes('Buyer@'));assert.ok(!('cpf' in attribution.user_data));
});
test('commerce amount and all extras',()=>{
 const data=commerceData(3960,[{id:'receitas-50',priceCents:990},{id:'croche-que-vende',priceCents:790},{id:'biblia-pontos',priceCents:690}]);
 assert.equal(data.value,39.6);assert.equal(data.contents[0].item_price,14.9);assert.equal(data.num_items,4);assert.equal(data.currency,'BRL');
});
test('confirmed production Purchase only, persistent queue deduplicates and retries',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'crochela-meta-'));const db=join(dir,'db.sqlite');const store=new SqliteOrderStore(db);
 let meta:MetaConversions|undefined;
 try{
  const order=store.createPendingAttempt({id:'order1',externalReference:'ref1',attemptKey:'attempt1',buyerSessionHash:'hash',environment:'production',amountCents:2480,paymentMethod:'pix',extras:[{id:'receitas-50',title:'Receitas',priceCents:990}]});
  assert.equal(buildEvent(order,attribution!,'Purchase'),null);
  assert.equal(buildEvent({...order,environment:'sandbox'},attribution!,'AddPaymentInfo'),null);
  const calls:any[]=[];const send:typeof fetch=async(_url,init)=>{calls.push(JSON.parse(String(init?.body)));return new Response(JSON.stringify({events_received:1}),{status:200});};
  meta=new MetaConversions(db,{META_CAPI_ACCESS_TOKEN:'fake'},send);meta.capture(order,attribution);meta.approved(order);await meta.flush();assert.equal(calls.length,1);assert.equal(calls[0].data[0].event_id,paymentInfoEventId(order.attemptKey));
  const approved=store.updateFromPaymentResult(order.id,{mpPaymentId:'mp1',status:'aprovado',mpStatus:'approved',mpStatusDetail:null,pixQrCode:null,pixQrCodeBase64:null,pixExpiresAt:null,accessGranted:true});
  assert.equal(buildEvent({...approved,environment:'sandbox'},attribution!,'Purchase'),null);
  meta.approved(approved);meta.approved(approved);meta.close();meta=new MetaConversions(db,{META_CAPI_ACCESS_TOKEN:'fake'},send);await meta.flush();meta.approved(approved);await meta.flush();assert.equal(calls.length,2);const ev=calls[1].data[0];assert.equal(ev.event_id,purchaseEventId(order.id));assert.equal(ev.custom_data.value,24.8);assert.deepEqual(ev.custom_data.content_ids,['crochela','receitas-50']);
 }finally{meta?.close();store.close();rmSync(dir,{recursive:true,force:true});}
});
test('failed HTTP request is retried with original ID and never blocks a payment',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'crochela-retry-'));const db=join(dir,'db.sqlite');const store=new SqliteOrderStore(db);let meta:MetaConversions|undefined;
 try{
  const order=store.createPendingAttempt({id:'order2',externalReference:'ref2',attemptKey:'attempt2',buyerSessionHash:'hash',environment:'production',amountCents:1490,paymentMethod:'card'});
  const calls:any[]=[];const send:typeof fetch=async(_url,init)=>{calls.push(JSON.parse(String(init?.body)));return calls.length===1?new Response('{}',{status:503}):new Response('{"events_received":1}',{status:200});};
  meta=new MetaConversions(db,{META_CAPI_ACCESS_TOKEN:'fake'},send);meta.capture(order,attribution);await meta.flush();assert.equal(calls.length,1);
  const {DatabaseSync}=await import('node:sqlite');const raw=new DatabaseSync(db);raw.exec('UPDATE meta_outbox SET next_at=0');raw.close();await meta.flush();assert.equal(calls.length,2);assert.equal(calls[0].data[0].event_id,calls[1].data[0].event_id);
 }finally{meta?.close();store.close();rmSync(dir,{recursive:true,force:true});}
});
test('revocation removes pending events and prevents future approved purchase from that receipt',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'crochela-revoke-'));const db=join(dir,'db.sqlite');const store=new SqliteOrderStore(db);let meta:MetaConversions|undefined;
 try{
  const order=store.createPendingAttempt({id:'order3',externalReference:'ref3',attemptKey:'attempt3',buyerSessionHash:'hash',environment:'production',amountCents:1490,paymentMethod:'pix'});
  const consentId='12345678-1234-1234-1234-123456789abc';let calls=0;const send:typeof fetch=async()=>{calls++;return new Response('{"events_received":1}',{status:200});};
  meta=new MetaConversions(db,{META_CAPI_ACCESS_TOKEN:'fake'},send);meta.capture(order,{...attribution!,consentId});meta.revoke(consentId);meta.capture(order,{...attribution!,consentId});
  const approved=store.updateFromPaymentResult(order.id,{mpPaymentId:'mp3',status:'aprovado',mpStatus:'approved',mpStatusDetail:null,pixQrCode:null,pixQrCodeBase64:null,pixExpiresAt:null,accessGranted:true});meta.approved(approved);await meta.flush();assert.equal(calls,0);
 }finally{meta?.close();store.close();rmSync(dir,{recursive:true,force:true});}
});
