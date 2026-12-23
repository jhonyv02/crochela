import test from 'node:test';
import assert from 'node:assert/strict';

function browser(path = '/quiz-latam', existing = false) {
  Object.defineProperty(globalThis, 'fetch', { value: async () => ({ok:true,json:async()=>({country:'MX'})}), configurable:true });
  const scripts = [];
  const events = [];
  const initializations = [];
  const flushes = [];
  let prefs = {analytics:false, marketing:false};
  const api = {
    init: opts => initializations.push(opts),
    hasConsent: () => prefs.analytics,
    getConsentPreferences: () => ({...prefs}),
    setConsent: value => { prefs = typeof value === 'boolean' ? {analytics:value,marketing:value} : {...value}; },
    track: (name, properties) => { events.push({name, properties}); return name + '-' + events.length; },
    decorateUrl: url => { const out = new URL(url); out.searchParams.set('sck', 'vxt_mock'); out.searchParams.set('xcod', 'vxt_mock'); return out.href; },
    flush: async () => { flushes.push(events.map(e => e.name)); },
    navigateToCheckout: (url, props) => { events.push({name: 'CheckoutClick', properties: props}); return api.decorateUrl(url); },
  };
  const fakeWindow = { location: { pathname: path, href: 'https://crochela.appvexa.online' + path } };
  if (existing) fakeWindow.VexaTrack = api;
  Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
  Object.defineProperty(globalThis, 'document', { value: {
    scripts, createElement: () => ({ remove() { scripts.splice(scripts.indexOf(this), 1); } }),
    head: { appendChild: script => scripts.push(script) },
  }, configurable: true });
  return { scripts, events, initializations, flushes, api, fakeWindow };
}
let testId = 0;
const moduleFresh = () => import('../src/tracking/vexaLatam.ts?test=' + (++testId));
const tick = () => new Promise(resolve => setImmediate(resolve));

test('LATAM — opt-out analytics & marketing by default, quiz, offer interactions, checkout, and revocation', async () => {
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
  assert.equal(env.scripts[0].src, 'https://crochela.appvexa.online/vexa-latam-v3.js');
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  await tick();
  assert.equal(env.initializations.length, 1);
  assert.equal(env.initializations[0].projectKey, 'vx_pk_8516a799ef3749bc9b1e18c5405fc9db');
  assert.equal(env.initializations[0].consentMode, 'opt_in');
  assert.equal(env.initializations[0].pixelMode, 'capi_only');
  assert.equal(env.initializations[0].autoPageView, false);
  assert.equal(env.initializations[0].country, 'MX');
  assert.deepEqual(env.events.map(e => e.name), ['PageView','QuizStart']);
  assert.deepEqual(env.api.getConsentPreferences(), {analytics:true,marketing:true});
  assert.deepEqual(env.events[1].properties, {quiz_id:'quiz_latam_v2'});
  tracker.trackVexaLatam('Purchase', {value:7.9});
  tracker.trackVexaLatam('QuizStep', {step:1, answer:'secret'});
  tracker.trackVexaLatam('QuizComplete');
  tracker.trackVexaLatam('ScrollDepth', {scroll_depth: 50});
  tracker.trackVexaLatam('ButtonClick', {button_id: 'cta_oferta_topo'});
  tracker.trackVexaLatam('GiftDownload', {gift_id: 'precios'});
  await tick();
  assert.deepEqual(env.events.map(e => e.name), ['PageView','QuizStart','QuizStep','QuizComplete','ScrollDepth','ButtonClick','GiftDownload']);
  assert.deepEqual(env.events[2].properties, {step_number:1});
  assert.deepEqual(env.events[4].properties, {scroll_depth:50});
  assert.deepEqual(env.events[5].properties, {button_id:'cta_oferta_topo'});
  assert.deepEqual(env.events[6].properties, {gift_id:'precios'});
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
  assert.equal(env.events.length, 9);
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
test('early checkout waits briefly for SDK, preserves fbclid in opt-out mode, and sends a click once', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(null);
  const pending = tracker.prepareVexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X?campaign_id=123&fbclid=id');
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  const url = new URL(await pending);
  assert.equal(url.searchParams.get('campaign_id'), '123');
  assert.equal(url.searchParams.get('fbclid'), 'id');
  assert.equal(url.searchParams.get('sck'), 'vxt_mock');
  assert.deepEqual(env.events.map(e => e.name), ['PageView', 'CheckoutClick']);
  assert.ok(env.flushes.length >= 1);
  assert.ok(env.flushes[0].includes('CheckoutClick'));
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

test('checkout awaits delivery before decorating and never tracks twice', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(null);
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  await tick();
  let release;
  const blocked = new Promise(resolve => { release = resolve; });
  let calls = 0;
  env.api.flush = async () => { if (++calls === 1) await blocked; };
  let done = false;
  const pending = tracker.prepareVexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X?off=abc').then(url => { done = true; return url; });
  await tick();
  assert.equal(done, false);
  assert.equal(env.events.filter(e => e.name === 'CheckoutClick').length, 1);
  release();
  const url = new URL(await pending);
  assert.equal(url.searchParams.get('off'), 'abc');
  assert.equal(url.searchParams.get('sck'), 'vxt_mock');
  assert.equal(env.events.filter(e => e.name === 'CheckoutClick').length, 1);
  assert.equal(calls, 2);
});
