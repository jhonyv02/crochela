// Country selection affects display and the selected checkout offer, not entitlement.
export type LatamPriceQuote = { country: 'MX'; currency: 'MXN'; totalCents: number; baseCents: number; taxCents: number; kind: 'fixed' | 'verified'; verifiedAt: string };
export type LatamCheckoutOffer = { provider: 'hotmart' | 'cakto'; url: string | null; quote: LatamPriceQuote | null };
export function normalizePriceCountry(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && !['XX','ZZ','EU','AP','AA','OO','T1'].includes(code) ? code : null;
}
export function resolvePriceCountry(explicit: unknown, detected: unknown, mexicoCampaign: boolean): string | null {
  return normalizePriceCountry(explicit) ?? normalizePriceCountry(detected) ?? (mexicoCampaign ? 'MX' : null);
}
export function readLatamPriceQuote(value: unknown, country: string | null): LatamPriceQuote | null {
  if (!value || typeof value !== 'object' || country !== 'MX') return null;
  const q = value as Partial<LatamPriceQuote>;
  if (q.country !== country || q.currency !== 'MXN' || !['fixed','verified'].includes(q.kind ?? '') ||
    ![q.totalCents, q.baseCents, q.taxCents].every(v => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0) ||
    !q.totalCents || !q.baseCents || q.totalCents !== q.baseCents + q.taxCents! ||
    typeof q.verifiedAt !== 'string' || !Number.isFinite(Date.parse(q.verifiedAt))) return null;
  return q as LatamPriceQuote;
}
export function labelLatamPrice(quote: LatamPriceQuote | null): string | null {
  if (!quote) return null;
  return new Intl.NumberFormat('es-MX',{style:'currency',currency:quote.currency,currencyDisplay:'narrowSymbol'}).format(quote.totalCents / 100) + ' MXN';
}
