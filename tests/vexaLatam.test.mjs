import test from 'node:test';
import assert from 'node:assert/strict';

function browser(path = '/quiz-latam', existing = false) {
  const scripts = [];
  const events = [];
  const initializations = [];
  let prefs = {analytics:false, marketing:false};
  const api = {
    init: opts => initializations.push(opts),
    hasConsent: () => prefs.analytics,
    getConsentPreferences: () => ({...prefs}),
    setConsent: value => { prefs = typeof value === 'boolean' ? {analytics:value,marketing:value} : {...value}; },
    track: (name, properties) => { events.push({name, properties}); return name + '-' + events.length; },
    navigateToCheckout: (url, props) => { events.push({name: 'CheckoutClick', properties: props}); const out = new URL(url); out.searchParams.set('sck', 'vxt_mock'); out.searchParams.set('xcod', 'vxt_mock'); return out.href; },
  };
  const fakeWindow = { location: { pathname: path, href: 'https://crochela.appvexa.online' + path } };
  if (existing) fakeWindow.VexaTrack = api;
  Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
  Object.defineProperty(globalThis, 'document', { value: {
    scripts, createElement: () => ({ remove() { scripts.splice(scripts.indexOf(this), 1); } }),
    head: { appendChild: script => scripts.push(script) },
  }, configurable: true });
  return { scripts, events, initializations, api, fakeWindow };
}
let testId = 0;
const moduleFresh = () => import('../src/tracking/vexaLatam.ts?test=' + (++testId));
const tick = () => new Promise(resolve => setImmediate(resolve));

test('LATAM — default analytics, no marketing until authorized, quiz and checkout, revocation', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent('no');
  tracker.trackVexaLatam('PageView');
  assert.equal(env.scripts.length, 0);
  tracker.syncVexaLatamConsent(null);
  tracker.syncVexaLatamConsent(null);
  tracker.trackVexaLatam('PageView');
  tracker.trackVexaLatam('QuizStart', {quiz_id:'quiz_latam_v2', name:'must-not-send'});
  assert.equal(env.scripts.length, 1);
  assert.equal(env.scripts[0].src, 'https://track.appvexa.online/vexa.js');
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  await tick();
  assert.equal(env.initializations.length, 1);
  assert.equal(env.initializations[0].projectKey, 'vx_pk_8516a799ef3749bc9b1e18c5405fc9db');
  assert.equal(env.initializations[0].consentMode, 'opt_in');
  assert.equal(env.initializations[0].pixelMode, 'capi_only');
  assert.equal(env.initializations[0].autoPageView, false);
  assert.deepEqual(env.events.map(e => e.name), ['PageView','QuizStart']);
  assert.deepEqual(env.api.getConsentPreferences(), {analytics:true,marketing:false});
  assert.deepEqual(env.events[1].properties, {quiz_id:'quiz_latam_v2'});
  tracker.trackVexaLatam('Purchase', {value:7.9});
  tracker.trackVexaLatam('QuizStep', {step:1, answer:'secret'});
  tracker.trackVexaLatam('QuizComplete');
  await tick();
  assert.deepEqual(env.events.map(e => e.name), ['PageView','QuizStart','QuizStep','QuizComplete']);
  assert.deepEqual(env.events[2].properties, {step_number:1});
  tracker.trackVexaLatam('QuizStep', {step:2});
  await tick();
  assert.deepEqual(env.events.at(-1).properties, {step_number:2});
  const href = tracker.vexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X?utm_source=meta');
  assert.equal(new URL(href).searchParams.get('sck'),'vxt_mock');
  assert.equal(new URL(href).searchParams.get('utm_source'),'meta');
  assert.equal(env.events.at(-1).name, 'CheckoutClick');
  tracker.syncVexaLatamConsent('no');
  tracker.trackVexaLatam('QuizComplete');
  assert.equal(tracker.vexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X'), 'https://pay.hotmart.com/F109002305X');
  await tick();
  assert.equal(env.events.length, 6);
  tracker.syncVexaLatamConsent('yes');
  await tick();
  assert.equal(env.events.filter(e => e.name === 'PageView').length, 1);
  assert.deepEqual(env.api.getConsentPreferences(), {analytics:true,marketing:true});
});

test('Brazil route never loads the LATAM SDK', async () => {
  const env = browser('/quiz');
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent('yes');
  tracker.trackVexaLatam('PageView');
  await tick();
  assert.equal(env.scripts.length, 0);
  assert.equal(env.events.length, 0);
});

test('an existing SDK is not loaded again or initialized with another key', async () => {
  const env = browser('/quiz-latam', true);
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent('yes');
  await tick();
  assert.equal(env.scripts.length, 0);
  assert.equal(env.initializations.length, 0);
});

test('revoking consent during script loading prevents initialization and events', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent('yes');
  tracker.syncVexaLatamConsent('no');
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  await tick();
  assert.equal(env.initializations.length, 0);
  assert.equal(env.events.length, 0);
});


test('explicit opt-out never loads the SDK, even if interaction events are attempted', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent('no');
  tracker.trackVexaLatam('PageView');
  tracker.trackVexaLatam('QuizStart');
  await tick();
  assert.equal(env.scripts.length, 0);
  assert.equal(env.events.length, 0);
});

test('checkout stays available with explicit refusal and strips tracking tags', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent('no');
  const url = new URL(await tracker.prepareVexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X?off=abc&fbclid=secret&campaign_id=123&sck=vxt_0123456789abcdef01234567'));
  assert.equal(url.searchParams.get('off'), 'abc');
  assert.equal(url.searchParams.has('fbclid'), false);
  assert.equal(url.searchParams.has('campaign_id'), false);
  assert.equal(url.searchParams.has('sck'), false);
  assert.equal(env.events.length, 0);
});
test('early checkout waits briefly for SDK and sends a click once', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(null);
  const pending = tracker.prepareVexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X?campaign_id=123&fbclid=id');
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  const url = new URL(await pending);
  assert.equal(url.searchParams.get('campaign_id'), '123');
  assert.equal(url.searchParams.has('fbclid'), false);
  assert.equal(url.searchParams.get('sck'), 'vxt_mock');
  assert.deepEqual(env.events.map(e => e.name), ['PageView', 'CheckoutClick']);
});
test('SDK network failure never prevents checkout', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(null);
  const pending = tracker.prepareVexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X');
  env.scripts[0].onerror();
  assert.equal(await pending, 'https://pay.hotmart.com/F109002305X');
  assert.equal(env.events.length, 0);
});
