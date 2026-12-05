import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { availableExtras, resolveExtras } from './extras.ts';
import { extraContent } from './extraContent.ts';
import { SqliteOrderStore } from './orderStore.ts';
import { SqliteAppStore } from './appStore.ts';

test('three optional extras calculate R$ 39,60, with no implicit selections',()=>{
 const items=resolveExtras(['receitas-50','croche-que-vende','biblia-pontos'],'sandbox');
 assert.equal(1490+items.reduce((s,x)=>s+x.priceCents,0),3960);
 assert.deepEqual(resolveExtras(undefined,'sandbox'),[]);
 assert.throws(()=>resolveExtras(['receitas-50','receitas-50'],'sandbox'));
 assert.throws(()=>resolveExtras(['fake'],'sandbox'));
 assert.throws(()=>resolveExtras([{id:'receitas-50',priceCents:1}],'sandbox'));
 assert.deepEqual(availableExtras('production',{}),[]);
 assert.equal(availableExtras('production',{CROCHETECA_ENABLED_EXTRAS:'croche-que-vende'}).length,1);
});
test('content contains the disclosed 50 projects, 8 templates and 100 samples',()=>{
 for(const [id,count] of [['receitas-50',50],['croche-que-vende',8],['biblia-pontos',100]] as const){
  const content=extraContent(id);assert.equal(content.length,count);assert.equal(new Set(content.map(x=>x.title)).size,count);assert.ok(content.every(x=>x.steps.length));
 }
});
test('persist selected extras, grant only approved order and survive database reopen',()=>{
 const dir=mkdtempSync(join(tmpdir(),'crocheteca-extras-')), db=join(dir,'orders.sqlite');
 try{
  let store=new SqliteOrderStore(db); const app=new SqliteAppStore(db);
  const buyer=app.createUser({name:'Teste',email:'buyer@example.com',password:'testPassword123'});
  const other=app.createUser({name:'Outra',email:'other@example.com',password:'testPassword123'});
  const extras=resolveExtras(['croche-que-vende'],'sandbox').map(({id,title,priceCents})=>({id,title,priceCents}));
  const order=store.createPendingAttempt({id:'test-order',externalReference:'ref-test',attemptKey:'attempt-test',buyerSessionHash:'hash',environment:'sandbox',amountCents:2280,paymentMethod:'pix',extras});
  assert.equal(order.accessGranted,false);assert.deepEqual(order.extras,extras);assert.deepEqual(app.getActiveOrderIdsForUser(buyer.id),[]);
  const updated=store.updateFromPaymentResult(order.id,{mpPaymentId:'mp1',status:'aprovado',mpStatus:'approved',mpStatusDetail:null,pixQrCode:null,pixQrCodeBase64:null,pixExpiresAt:null,accessGranted:true});
  app.recordApprovedEntitlement({orderId:order.id,externalReference:order.externalReference,mpPaymentId:'mp1',payerEmail:buyer.email,environment:'sandbox'});
  assert.equal(updated.accessGranted,true);assert.deepEqual(app.getActiveOrderIdsForUser(buyer.id),[order.id]);assert.deepEqual(app.getActiveOrderIdsForUser(other.id),[]);
  store.close();store=new SqliteOrderStore(db);assert.deepEqual(store.getById(order.id)?.extras,extras);store.close();app.close();
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('old sqlite database migrates without deleting existing orders',()=>{
 const dir=mkdtempSync(join(tmpdir(),'crocheteca-legacy-')),db=join(dir,'orders.sqlite');
 try{let s=new SqliteOrderStore(db);s.createPendingAttempt({id:'old',externalReference:'old-ref',attemptKey:'old-attempt',buyerSessionHash:'hash',environment:'sandbox',amountCents:1490,paymentMethod:'pix'});s.close();const raw=new DatabaseSync(db);raw.exec('ALTER TABLE orders DROP COLUMN extras_json');raw.close();s=new SqliteOrderStore(db);assert.equal(s.getById('old')?.amountCents,1490);assert.deepEqual(s.getById('old')?.extras,[]);s.close();}finally{rmSync(dir,{recursive:true,force:true})}
});

test('new paid extras require all three private files and explicit production opt-in',()=>{
 const dir=mkdtempSync(join(tmpdir(),'crochela-paid-extras-'));
 const id='primeira-peca-7-dias';
 const env={CROCHETECA_PAID_EXTRAS_DIR:dir,CROCHETECA_ENABLED_EXTRAS:'receitas-50,'+id};
 try {
  assert.deepEqual(availableExtras('production',env).map(x=>x.id),['receitas-50']);
  mkdirSync(join(dir,id));
  writeFileSync(join(dir,id,'material.pdf'),'test fixture');
  writeFileSync(join(dir,id,'entries.json'),'[]');
  assert.throws(()=>resolveExtras([id],'production',env));
  writeFileSync(join(dir,id,'cover.webp'),'test fixture');
  assert.equal(resolveExtras([id],'production',env)[0].priceCents,990);
  assert.deepEqual(availableExtras('production',{CROCHETECA_PAID_EXTRAS_DIR:dir}),[]);
 } finally { rmSync(dir,{recursive:true,force:true}); }
});
