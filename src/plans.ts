export type CrochelaPlan = 'basic' | 'complete';
export const BASIC_PRICE_CENTS = 1490;
export const COMPLETE_PRICE_CENTS = 4790;
export const BASIC_RECIPE_COUNT = 32;
export const BASIC_ORDER_PREFIX = 'crocheteca_basic_';
export function isCrochelaPlan(value: unknown): value is CrochelaPlan {
  return value === 'basic' || value === 'complete';
}
export function planPrice(plan: CrochelaPlan): number {
  return plan === 'basic' ? BASIC_PRICE_CENTS : COMPLETE_PRICE_CENTS;
}
export function isBasicReference(reference: string | null | undefined): boolean {
  return typeof reference === 'string' && reference.startsWith(BASIC_ORDER_PREFIX);
}
export function planTitle(plan: CrochelaPlan): string {
  return plan === 'basic' ? 'Crochela Básico' : 'Crochela Completo';
}
