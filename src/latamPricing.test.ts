import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LATAM_COUNTRIES, getLatamOfferPrice, latamCountryFromLocales, latamCountrySelection } from './latamPricing.ts';

test('the eight merchant-confirmed Hotmart amounts are preserved', () => {
  const prices = {
    MX: 'MXN $193.72', CO: 'COP $28.712', AR: 'ARS $15.227,00', PE: 'S/ 29.00',
    CL: 'CLP $9.963', EC: 'US$ 7,90', BO: 'Bs 99,00', PY: 'Gs. 52.182',
  };
  for (const [country, label] of Object.entries(prices)) {
    const price = getLatamOfferPrice(latamCountrySelection(country), 'hotmart');
    assert.equal(price.label, label);
    assert.equal(price.localized, true);
  }
  assert.equal(getLatamOfferPrice('MX', 'hotmart').taxNote, 'IVA incluido (MXN $26.72)');
  assert.match(getLatamOfferPrice('CO', 'hotmart').installments ?? '', /12 cuotas de \$2.392/);
  assert.match(getLatamOfferPrice('PE', 'hotmart').installments ?? '', /9 cuotas de S\/ 3.22/);
  assert.match(getLatamOfferPrice('CL', 'hotmart').taxNote ?? '', /1.591/);
  assert.ok(getLatamOfferPrice('AR', 'hotmart').feesUrl);
});

test('unconfigured or other payment provider uses international base price, never an invented local amount', () => {
  for (const [code] of LATAM_COUNTRIES) {
    assert.equal(getLatamOfferPrice(code, 'cakto').label, 'US$ 7,90');
    assert.equal(getLatamOfferPrice(code).localized, false);
  }
  for (const code of ['CR', 'CU', 'DO', 'SV', 'GT', 'HN', 'NI', 'PA', 'PR', 'UY', 'VE']) {
    assert.equal(getLatamOfferPrice(latamCountrySelection(code), 'hotmart').localized, false);
  }
  assert.equal(getLatamOfferPrice('OTHER', 'hotmart').label, 'US$ 7,90');
});

test('only explicit countries or locale regions are used for price hints', () => {
  assert.equal(latamCountrySelection(' mx '), 'MX');
  assert.equal(latamCountrySelection('US'), 'OTHER');
  assert.equal(latamCountrySelection('invalid'), '');
  assert.equal(latamCountryFromLocales(['es-419', 'es', 'es-ES']), '');
  assert.equal(latamCountryFromLocales(['en-US', 'es-MX']), 'MX');
  assert.equal(latamCountryFromLocales(['es-AR']), 'AR');
});
