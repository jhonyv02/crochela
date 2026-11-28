export const META_PIXEL_ID = '1616720839729643';
export const MAIN_PRODUCT_ID = 'crochela';
export type Item = { id: string; priceCents: number };
export function commerceData(amountCents: number, extras: Item[] = []) {
  const items = [{ id: MAIN_PRODUCT_ID, priceCents: amountCents - extras.reduce((s,x)=>s+x.priceCents,0) }, ...extras];
  return { value: amountCents / 100, currency: 'BRL', content_type: 'product', content_ids: items.map(x=>x.id), contents: items.map(x=>({id:x.id,quantity:1,item_price:x.priceCents/100})), num_items: items.length };
}
export const purchaseEventId = (orderId:string) => `crochela-purchase-${orderId}`;
export const paymentInfoEventId = (attemptKey:string) => `crochela-payment-${attemptKey}`;
export const UTM_KEYS = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id'] as const;
