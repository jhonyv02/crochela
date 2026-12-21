import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectLatamCountry } from './latamCountry.ts';

test('uses a valid hosting country header before IP fallback', async () => {
  assert.deepEqual(await detectLatamCountry(' mx ', '8.8.8.8'), { country: 'MX', source: 'header' });
  assert.deepEqual(await detectLatamCountry('PE', undefined), { country: 'PE', source: 'header' });
});

test('looks up country locally and does not return an IP address', async () => {
  assert.deepEqual(await detectLatamCountry('XX', '8.8.8.8'), { country: 'US', source: 'dbip' });
  assert.deepEqual(await detectLatamCountry(undefined, '127.0.0.1'), { country: null, source: null });
  assert.deepEqual(await detectLatamCountry(undefined, 'invalid'), { country: null, source: null });
});
