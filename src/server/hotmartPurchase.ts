import { createHash, timingSafeEqual } from 'node:crypto';
import { mexicoFixedOffer } from './hotmartLatamPrice.ts';

export type HotmartOrder = { id: string; status: 'paid'; email: string }
  | { id: string; status: 'refunded' | 'chargedback' };
type Config = { token: string; productId: string; priceCents: number; currency: string; mexicoOffer?: { code: string; priceCents: number } };
const fields = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

export function hotmartConfig(env: NodeJS.ProcessEnv): Config | null {
  const token = env.HOTMART_WEBHOOK_HOTTOK?.trim();
  const productId = env.HOTMART_PRODUCT_ID?.trim();
  const cents = env.HOTMART_PRICE_CENTS?.trim();
  const currency = env.HOTMART_CURRENCY?.trim();
  if (env.HOTMART_WEBHOOK_ENABLED !== 'true' || !token || !productId || !/^[1-9]\d*$/.test(productId) ||
      !cents || !/^[1-9]\d*$/.test(cents) || !Number.isSafeInteger(Number(cents)) ||
      !currency || !/^[A-Z]{3}$/.test(currency)) return null;
  const mx = mexicoFixedOffer(env);
  return { token, productId, priceCents: Number(cents), currency, ...(mx ? {mexicoOffer:{code:mx.code,priceCents:mx.quote.baseCents}} : {}) };
}

export function hotmartTokenMatches(token: string | undefined, expected: string): boolean {
  if (!token) return false;
  const digest = (x: string) => createHash('sha256').update(x).digest();
  return timingSafeEqual(digest(token), digest(expected));
}

export function parseHotmartPurchase(payload: unknown, config: Config):
  {kind:'ignore'|'invalid'} | {kind:'order';order:HotmartOrder} {
  const body = fields(payload);
  if (body.version !== '2.0.0' || typeof body.event !== 'string') return {kind:'invalid'};
  const event = body.event;
  if (!['PURCHASE_APPROVED','PURCHASE_COMPLETE','PURCHASE_REFUNDED','PURCHASE_CHARGEBACK'].includes(event)) {
    return {kind:'ignore'};
  }
  const data = fields(body.data);
  const product = fields(data.product);
  const id = product.id;
  // The signed Hotmart dashboard test has a non-sellable product id of zero.
  // Acknowledge delivery without reading buyer details or creating access.
  if ((id === 0 || id === '0') && (product.sku === 'HTM_SANDBOX' || product.external_id === 'sandbox-product-external-id')) return {kind:'ignore'};
  if (!((typeof id === 'number' && Number.isSafeInteger(id) && id > 0) ||
    (typeof id === 'string' && /^[1-9]\d*$/.test(id)))) return {kind:'invalid'};
  if (String(id) !== config.productId) return {kind:'ignore'};

  const purchase = fields(data.purchase);
  const transaction = purchase.transaction;
  if (typeof transaction !== 'string' || !/^HP[A-Z0-9]{1,78}$/.test(transaction)) return {kind:'invalid'};
  if (event === 'PURCHASE_REFUNDED' || event === 'PURCHASE_CHARGEBACK') {
    return {kind:'order',order:{id:transaction,status:event === 'PURCHASE_REFUNDED' ? 'refunded' : 'chargedback'}};
  }

  const subscription = fields(data.subscription);
  if (subscription.subscriber != null || subscription.plan != null ||
      Number(purchase.recurrence_number ?? 0) > 1) return {kind:'ignore'};
  const price = fields(purchase.original_offer_price ?? purchase.price);
  const matches = (p: Record<string, unknown>, currency: string, cents: number) =>
    typeof p.value === 'number' && Number.isFinite(p.value) && p.currency_value === currency &&
    Math.abs(p.value * 100 - cents) <= 1e-6;
  const mx = config.mexicoOffer;
  const isMexicoOffer = !!mx && fields(purchase.offer).code === mx.code;
  const valid = isMexicoOffer
    ? matches(fields(purchase.original_offer_price), 'MXN', mx.priceCents) || matches(fields(purchase.price), 'MXN', mx.priceCents)
    : matches(price,config.currency,config.priceCents);
  if (!valid) return {kind:'ignore'};
  const email = fields(data.buyer).email;
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return {kind:'invalid'};
  }
  return {kind:'order',order:{id:transaction,status:'paid',email:email.trim()}};
}
