import crypto from 'node:crypto';
import express, { type Router } from 'express';
import type { SqliteAppStore } from './appStore.ts';

const equal = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
export function validCaktoSignature(raw: Buffer, timestamp: string, signature: string, secret: string, now = Date.now()): boolean {
  if (!secret || !/^\d{1,12}$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const expected = 'v1=' + crypto.createHmac('sha256', secret).update(timestamp + '.').update(raw).digest('hex');
  return signature.split(',').some(part => equal(part.trim(), expected));
}
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => x && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const str = (x: unknown): string => typeof x === 'string' ? x.trim() : '';
const safeId = (x: string) => /^[A-Za-z0-9_-]{1,128}$/.test(x);
export function parseCaktoOrders(payload: Obj, productId: string) {
  const event = str(payload.event);
  if (!['purchase_approved','refund','chargeback'].includes(event)) return [];
  const data = Array.isArray(payload.data) ? payload.data : [payload.data];
  if (data.length > 100) throw new Error('Too many orders');
  const result: {id:string;refId:string;email?:string;revoked:boolean}[] = [];
  for (const raw of data) {
    const order = obj(raw), product = obj(order.product);
    if (str(product.id) !== productId && str(product.short_id) !== productId) continue;
    if (order.offer_type !== 'main' || product.type !== 'unique') continue;
    const revoked = event !== 'purchase_approved';
    if (order.status !== (event === 'refund' ? 'refunded' : event === 'chargeback' ? 'chargedback' : 'paid')) continue;
    const id = str(order.id), refId = str(order.refId), email = str(obj(order.customer).email).toLowerCase();
    if (!safeId(id) || !safeId(refId)) throw new Error('Invalid order ID');
    if (!revoked && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
        order.currency !== 'USD' || typeof order.amount !== 'number' || !Number.isFinite(order.amount) || order.amount <= 0 ||
        !str(order.paidAt) || !Number.isFinite(Date.parse(str(order.paidAt))) || order.smart_installment != null)) throw new Error('Invalid approved order');
    result.push({id,refId,email:email || undefined,revoked});
  }
  return result;
}

export function createCaktoRouter(appStore: SqliteAppStore): Router {
  const router = express.Router();
  router.post('/api/webhooks/cakto', express.raw({type:'application/json',limit:'512kb'}), (req,res) => {
    res.setHeader('Cache-Control','no-store');
    const secret = process.env.CAKTO_WEBHOOK_SECRET?.trim();
    const productId = process.env.CAKTO_PRODUCT_ID?.trim();
    if (!secret || !productId) {res.status(503).json({error:'cakto_not_configured'});return;}
    if (!Buffer.isBuffer(req.body)) {res.status(400).json({error:'invalid_body'});return;}
    if (!validCaktoSignature(req.body, req.get('X-Cakto-Timestamp') || '', req.get('X-Cakto-Signature') || '', secret)) {
      res.status(401).json({error:'invalid_signature'});return;
    }
    let orders: ReturnType<typeof parseCaktoOrders>;
    try {
      const payload = obj(JSON.parse(req.body.toString('utf8')));
      if (!equal(str(payload.secret),secret)) {res.status(401).json({error:'invalid_secret'});return;}
      orders = parseCaktoOrders(payload,productId);
    } catch {res.status(400).json({error:'invalid_payload'});return;}
    try {
      for (const order of orders) appStore.applyCaktoOrder(order);
      res.json({ok:true,processed:orders.length});
    } catch {
      console.error('[Cakto] Failed to persist order event');
      res.status(503).json({error:'retry_delivery'});
    }
  });
  // Public checkout URL only; no payment credentials leave the server.
  router.get('/api/cakto/checkout', (_req,res) => {
    res.setHeader('Cache-Control','no-store');
    let url: URL | undefined;
    try {url = new URL(process.env.CAKTO_CHECKOUT_URL || '');} catch {}
    const ready = Boolean(process.env.CAKTO_WEBHOOK_SECRET?.trim() && process.env.CAKTO_PRODUCT_ID?.trim() &&
      url && url.protocol === 'https:' && url.hostname === 'pay.cakto.com.br' && !url.username && !url.password);
    res.json({url:ready ? url!.href : null});
  });
  return router;
}
