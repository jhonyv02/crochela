import crypto from 'node:crypto';
import express from 'express';
import type { SqliteAppStore } from './appStore.ts';

const same = (a: string,b: string) => {
  const x=Buffer.from(a),y=Buffer.from(b);
  return x.length===y.length && crypto.timingSafeEqual(x,y);
};
const obj = (v: unknown): Record<string,unknown> => v && typeof v==='object' && !Array.isArray(v) ? v as Record<string,unknown> : {};
const str = (v: unknown) => typeof v==='string' ? v : '';
const cents = (v: unknown): number|null => {
  if(typeof v!=='number' && !(typeof v==='string' && /^\d+(\.\d{1,2})?$/.test(v)))return null;
  const n=Number(v);return Number.isFinite(n)&&n>=0&&n<1e9?Math.round(n*100):null;
};
const statuses = {purchase_approved:'paid',refund:'refunded',chargeback:'chargedback',purchase_refused:'refused',pix_gerado:'waiting_payment',boleto_gerado:'waiting_payment',picpay_gerado:'waiting_payment',oxxo_gerado:'waiting_payment',spei_gerado:'waiting_payment',pse_gerado:'waiting_payment',nequi_gerado:'waiting_payment'} as const;

export function createCaktoRouter(appStore: SqliteAppStore) {
  const router=express.Router();
  router.get('/api/webhooks/cakto',(_req,res)=>{res.setHeader('Cache-Control','no-store');res.json({ok:true,endpoint:'cakto',configured:Boolean(process.env.CAKTO_WEBHOOK_SECRET?.trim()&&process.env.CAKTO_PRODUCT_ID?.trim()&&Number(process.env.CAKTO_PRICE_CENTS??'790')===790&&(process.env.CAKTO_CURRENCY??'USD')==='USD')});});
  // The JSON endpoint and direct redirect use the same validated configuration.
  function configuredCheckout(): URL | null {
    let url: URL;
    try {url=new URL(process.env.CAKTO_CHECKOUT_URL?.trim() || 'https://pay.cakto.com.br/3dbdkos_1461820');}catch{return null;}
    return process.env.CAKTO_WEBHOOK_SECRET?.trim() && process.env.CAKTO_PRODUCT_ID?.trim() &&
      Number(process.env.CAKTO_PRICE_CENTS ?? '790')===790 &&
      (process.env.CAKTO_CURRENCY ?? 'USD')==='USD' &&
      url.protocol==='https:' && url.hostname==='pay.cakto.com.br' && !url.username && !url.password ? url : null;
  }
  router.get('/api/cakto/checkout',(_req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.json({url:configuredCheckout()?.href ?? null});
  });
  router.get('/api/cakto/redirect',(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    const url=configuredCheckout();
    if(!url){res.redirect(302,'/checkout?market=international');return;}
    for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid']){
      const value=req.query[key];
      if(typeof value==='string'&&value.length<=500)url.searchParams.set(key,value);
    }
    res.redirect(302,url.href);
  });
  router.post('/api/webhooks/cakto',express.raw({type:'application/json',limit:'256kb'}),(req,res)=>{
    const secret=process.env.CAKTO_WEBHOOK_SECRET?.trim();
    const productId=process.env.CAKTO_PRODUCT_ID?.trim();
    const price=Number(process.env.CAKTO_PRICE_CENTS ?? '790');
    const currency=process.env.CAKTO_CURRENCY ?? 'USD';
    if(!secret || !productId || price!==790 || currency!=='USD'){res.status(503).json({error:'Cakto not configured'});return;}
    if(!Buffer.isBuffer(req.body)){res.sendStatus(400);return;}
    let payload: Record<string,unknown>;
    try{payload=obj(JSON.parse(req.body.toString('utf8')));}catch{res.sendStatus(400);return;}
    const timestamp=req.get('X-Cakto-Timestamp'),signature=req.get('X-Cakto-Signature');
    if(timestamp||signature){
      if(!timestamp||!signature||!/^\d{10}$/.test(timestamp)||Math.abs(Date.now()/1000-Number(timestamp))>300){res.sendStatus(401);return;}
      const expected='v1='+crypto.createHmac('sha256',secret).update(timestamp+'.').update(req.body).digest('hex');
      if(!signature.split(',').some(s=>same(s.trim(),expected))){res.sendStatus(401);return;}
    } else if(!same(str(payload.secret),secret)){res.sendStatus(401);return;}
    const event=str(payload.event);
    if(!Object.hasOwn(statuses,event)){res.status(200).json({ok:true,ignored:true});return;}
    const status=statuses[event as keyof typeof statuses];
    const items=Array.isArray(payload.data)?payload.data:[payload.data];
    if(items.length>100){res.sendStatus(400);return;}
    let matched=0;
    const orders: Parameters<SqliteAppStore['applyCaktoOrder']>[0][]=[];
    for(const raw of items){
      const d=obj(raw),product=obj(d.product),offer=obj(d.offer),customer=obj(d.customer);
      if(product.id!==productId || d.offer_type!=='main')continue;
      matched++;
      const id=str(d.id),reference=str(d.refId)||id,email=str(customer.email).trim().toLowerCase();
      const grossCents=cents(d.amount);
      if(!/^[A-Za-z0-9_-]{1,128}$/.test(id)||!reference||reference.length>128||d.currency!==currency||offer.currency!==currency||cents(offer.price)!==price){res.sendStatus(422);return;}
      if(status==='paid'&&(d.status!=='paid'||grossCents===null||grossCents<price||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||d.smart_installment||d.subscription)){res.sendStatus(422);return;}
      if(status==='refunded'&&d.status!=='refunded'){res.sendStatus(422);return;}
      if(status==='chargedback'&&!['chargedback','MED'].includes(str(d.status))){res.sendStatus(422);return;}
      const producers=Array.isArray(d.commissions)?d.commissions.map(obj).filter(c=>c.type==='producer'):[];
      orders.push({id,reference,email,status,grossCents,feeCents:cents(d.fees),producerCents:producers.length===1?cents(producers[0].totalAmount):null,currency,method:str(d.paymentMethod)||null,country:str(obj(d.address).country)||null});
    }
    try{for(const order of orders)appStore.applyCaktoOrder(order);}
    catch{res.status(500).json({error:'Cakto order processing failed'});return;}
    res.status(200).json({ok:true,matched});
  });
  return router;
}
