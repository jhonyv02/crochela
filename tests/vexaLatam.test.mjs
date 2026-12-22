import test from 'node:test';
import assert from 'node:assert/strict';

function browser(path = '/quiz-latam', existing = false) {
  const scripts = [];
  const events = [];
  const initializations = [];
  let granted = false;
  const api = {
    init: opts => initializations.push(opts),
    hasConsent: () => granted,
    getConsentPreferences: () => ({ analytics: granted, marketing: granted }),
    setConsent: value => { granted = value; },
    track: (name, properties) => { events.push({name, properties}); return name + '-' + events.length; },
    navigateToCheckout: (url, props) => { events.push({name: 'CheckoutClick', properties: props}); const out = new URL(url); out.searchParams.set('sck', 'vxt_mock'); out.searchParams.set('xcod', 'vxt_mock'); return out.href; },
  };
  const fakeWindow = { location: { pathname: path } };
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

test('LATAM — opt-in, SDK loads once, PageView, quiz and checkout, revocation', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(false);
  tracker.trackVexaLatam('PageView');
  assert.equal(env.scripts.length, 0);
  tracker.syncVexaLatamConsent(true);
  tracker.syncVexaLatamConsent(true);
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
  assert.deepEqual(env.events[1].properties, {quiz_id:'quiz_latam_v2'});
  tracker.trackVexaLatam('Purchase', {value:7.9});
  tracker.trackVexaLatam('QuizStep', {step:1, answer:'secret'});
  tracker.trackVexaLatam('QuizComplete');
  await tick();
  assert.deepEqual(env.events.map(e => e.name), ['PageView','QuizStart','QuizStep','QuizComplete']);
  assert.deepEqual(env.events[2].properties, {step:1});
  const href = tracker.vexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X?utm_source=meta');
  assert.equal(new URL(href).searchParams.get('sck'),'vxt_mock');
  assert.equal(new URL(href).searchParams.get('utm_source'),'meta');
  assert.equal(env.events.at(-1).name, 'CheckoutClick');
  tracker.syncVexaLatamConsent(false);
  tracker.trackVexaLatam('QuizComplete');
  assert.equal(tracker.vexaLatamCheckoutUrl('https://pay.hotmart.com/F109002305X'), 'https://pay.hotmart.com/F109002305X');
  await tick();
  assert.equal(env.events.length, 5);
  tracker.syncVexaLatamConsent(true);
  await tick();
  assert.equal(env.events.filter(e => e.name === 'PageView').length, 1);
});

test('Brazil route never loads the LATAM SDK', async () => {
  const env = browser('/quiz');
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(true);
  tracker.trackVexaLatam('PageView');
  await tick();
  assert.equal(env.scripts.length, 0);
  assert.equal(env.events.length, 0);
});

test('an existing SDK is not loaded again or initialized with another key', async () => {
  const env = browser('/quiz-latam', true);
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(true);
  await tick();
  assert.equal(env.scripts.length, 0);
  assert.equal(env.initializations.length, 0);
});

test('revoking consent during script loading prevents initialization and events', async () => {
  const env = browser();
  const tracker = await moduleFresh();
  tracker.syncVexaLatamConsent(true);
  tracker.syncVexaLatamConsent(false);
  env.fakeWindow.VexaTrack = env.api;
  env.scripts[0].onload();
  await tick();
  assert.equal(env.initializations.length, 0);
  assert.equal(env.events.length, 0);
});
