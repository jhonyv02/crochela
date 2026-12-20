import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isHotmartCheckout, safeVexaCheckoutUrl } from './vexaCheckout.ts';

const before = 'https://pay.hotmart.com/F123X?utm_campaign=latam&src=partner&sck=affiliate';
const token = 'vxt_0123456789abcdef01234567';
test('adds only the valid token and preserves affiliate and UTM parameters', () => {
  assert.equal(safeVexaCheckoutUrl(before, before + '&xcod=' + token), before + '&xcod=' + token);
});
test('rejects replaced affiliate, extra query, or modified campaign', () => {
  for (const candidate of [
    before.replace('affiliate', token),
    before + '&extra=1',
    before.replace('latam', 'other') + '&xcod=' + token,
    before + '&xcod=not-a-token',
    before + '&xcod=' + token + '&xcod=' + token,
  ]) assert.equal(safeVexaCheckoutUrl(before, candidate), before);
});
test('rejects altered destination, credentials, non-Hotmart, Cakto or fallback', () => {
  for (const candidate of ['https://evil.example/F123X', 'https://pay.hotmart.com/F456Y', 'https://x@pay.hotmart.com/F123X', 'https://pay.hotmart.com/F123X#foo', 'https://pay.cakto.com.br/123', '/api/latam/redirect']) {
    assert.equal(safeVexaCheckoutUrl(before, candidate), before);
  }
  assert.equal(safeVexaCheckoutUrl('/api/latam/redirect', before), '/api/latam/redirect');
  assert.equal(isHotmartCheckout(before), true);
});
test('preserves both existing tokens and repeated parameters', () => {
  const source = before + '&xcod=partner&x=1&x=2';
  assert.equal(safeVexaCheckoutUrl(source, source), source);
  assert.equal(safeVexaCheckoutUrl(source, source.replace('&x=1&x=2', '&x=2&x=1')), source);
});
