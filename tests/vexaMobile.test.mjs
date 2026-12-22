import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
const script = readFileSync(new URL('../public/vexa-latam-v3.js', import.meta.url), 'utf8');
const profiles = [
  ['Android Chrome', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/123.0 Mobile Safari/537.36', 'Linux armv8l', 5, 393, 851, true, 'mobile'],
  ['Instagram Android', 'Mozilla/5.0 (Linux; Android 12; SM-A217M) AppleWebKit/537.36 Mobile Safari/537.36 Instagram 300.0', 'Linux armv8l', 5, 360, 800, true, 'mobile'],
  ['iPhone Safari', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile/15E148 Safari/604.1', 'iPhone', 5, 390, 844, true, 'mobile'],
  ['iPad desktop UA', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Safari/605.1.15', 'MacIntel', 5, 820, 1180, true, 'tablet'],
  ['Android tablet', 'Mozilla/5.0 (Linux; Android 14; Tablet) AppleWebKit/537.36 Chrome/123.0 Safari/537.36', 'Linux armv8l', 5, 800, 1200, true, 'tablet'],
  ['Desktop-mode phone', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/123.0 Safari/537.36', 'Linux armv8l', 5, 393, 851, true, 'mobile'],
  ['Desktop', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/123.0 Safari/537.36', 'Win32', 0, 1920, 1080, false, 'desktop'],
  ['Touch desktop', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/123.0 Safari/537.36', 'Win32', 10, 1920, 1080, true, 'desktop'],
];
for (const [label, userAgent, platform, maxTouchPoints, width, height, coarse, expected] of profiles) {
  test(label + ' sends PageView and QuizStart as ' + expected, async () => {
    const sent = [];
    const data = new Map();
    const ctx = {
      URL, URLSearchParams, Blob, crypto: webcrypto, console,
      navigator: {userAgent, platform, maxTouchPoints},
      screen: {width,height}, matchMedia: () => ({matches:coarse}),
      location: new URL('https://crochela.appvexa.online/quiz-latam?utm_source=ig&campaign_id=12000001&adset_id=12000002&ad_id=12000003&fbclid=private_click'),
      document: {cookie:'',referrer:'',currentScript:null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},
      history: {pushState(){},replaceState(){}},
      localStorage: label === 'Instagram Android' ? {getItem(){throw Error('blocked')},setItem(){throw Error('blocked')},removeItem(){throw Error('blocked')}} : {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
      addEventListener(){}, setTimeout:()=>1, clearTimeout(){},
      fetch: async (url, options) => {
        const body=JSON.parse(options.body); sent.push({body,headers:options.headers});
        const events=body.events??[body];
        return {ok:true,headers:{get:()=> 'application/json'},json:async()=>({ok:true,results:events.map(e=>({event_id:e.event_id,status:'accepted'}))})};
      },
    };
    ctx.window=ctx;
    vm.runInNewContext(script,ctx);
    const api=ctx.VexaTrack;
    api.init({projectKey:'vx_pk_test',endpoint:'https://demo.supabase.co/functions/v1/api-events',consentMode:'opt_in',pixelMode:'capi_only',autoPageView:false,country:'MX'});
    assert.equal(api.track('PageView'),null);
    api.setConsent({analytics:true,marketing:false});
    api.track('PageView');
    api.track('QuizStart');
    await api.flush();
    const events=sent.flatMap(r=>r.body.events??[r.body]).filter(e=>e.event_name!=='__consent_update__');
    assert.deepEqual(events.map(e=>e.event_name),['PageView','QuizStart']);
    assert.ok(events.every(e=>e.device_type===expected && e.marketing_consent_granted===false));
    assert.ok(events.every(e=>e.country==='MX' && e.utms.campaign_id==='12000001' && e.utms.adset_id==='12000002' && e.utms.ad_id==='12000003' && !e.utms.fbclid && !e.event_source_url.includes('fbclid')));
    assert.equal(events[0].session_key,events[1].session_key);
    assert.ok(sent.every(r=>r.headers['Content-Type']==='text/plain;charset=UTF-8'));
    api.revokeConsent();
    assert.equal(api.track('QuizStep',{step_number:1}),null);
  });
}
