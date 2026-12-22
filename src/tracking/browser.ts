import { META_PIXEL_ID, UTM_KEYS } from './shared';
import { isVexaLatamRoute, syncVexaLatamConsent, trackVexaLatam } from './vexaLatam';
const browserPixelIds = [META_PIXEL_ID, '2220594798669315'];
const CONSENT = 'crochela_marketing_consent_v1';
const ATTRIBUTION = 'crochela_attribution_v1';
const CONSENT_ID = 'crochela_marketing_receipt_v1';
const REVOKE_PENDING = 'crochela_revoke_pending_v1';
function receipt(){try{let id=localStorage.getItem(CONSENT_ID);if(!id){id=crypto.randomUUID();localStorage.setItem(CONSENT_ID,id);}return id;}catch{return undefined;}}
export function retryRevocation(){try{const id=localStorage.getItem(REVOKE_PENDING);if(!id)return;void fetch('/api/marketing/revoke',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consentId:id}),keepalive:true}).then(r=>{if(r.ok&&localStorage.getItem(REVOKE_PENDING)===id)localStorage.removeItem(REVOKE_PENDING);}).catch(()=>{});}catch{}}
const sent = new Set<string>();
// Meta tracks pushState/replaceState navigation itself. Send only the initial manual PageView per document.
let initialPageViewSent = false;
type Fbq = ((...args: unknown[])=>void) & {callMethod?: (...args:unknown[])=>void; queue?: unknown[][]; push?: Fbq; loaded?:boolean; version?:string};
const win = () => window as Window & {fbq?:Fbq; _fbq?:Fbq};
export function getConsent(): 'yes'|'no'|null {try {const v=localStorage.getItem(CONSENT);return v==='yes'||v==='no'?v:null;}catch{return null;}}
let memoryConsent: 'yes'|'no'|null = null;
export const marketingAllowed = () => (memoryConsent ?? getConsent()) === 'yes';
// Browser-only measurement; never treat silence as consent for attribution or CAPI.
// Public-page browser Pixel starts automatically unless the visitor explicitly opts out.
// No hosting environment variable or affirmative click is required.
export const automaticPixel = true;
const browserPixelAllowed = () => {
  const choice = memoryConsent ?? getConsent();
  return choice === 'yes' || (choice === null && automaticPixel);
};
export function setConsent(value:'yes'|'no') {
  memoryConsent=value;
  try{localStorage.setItem(CONSENT,value);}catch{}
  syncVexaLatamConsent(value);
  if(value==='no'){
    win().fbq?.('consent','revoke');
    try{localStorage.removeItem(ATTRIBUTION);const id=localStorage.getItem(CONSENT_ID);if(id)localStorage.setItem(REVOKE_PENDING,id);localStorage.removeItem(CONSENT_ID);}catch{}
    retryRevocation();
    for(const key of ['_fbp','_fbc']) document.cookie=`${key}=; Max-Age=0; Path=/; SameSite=Lax`;
  } else { receipt();captureAttribution(); if(win().fbq)win().fbq?.('consent','grant'); }
}
let initialized=false;
function initPixel(){
  if(!browserPixelAllowed())return false;
  const w=win();
  if(!w.fbq){
    const n: Fbq = (...args:unknown[])=>{ if(n.callMethod)n.callMethod(...args);else n.queue!.push(args); };
    n.queue=[];n.push=n;n.loaded=true;n.version='2.0';w.fbq=n;w._fbq=n;
    const script=document.createElement('script');script.async=true;script.src='https://connect.facebook.net/pt_BR/fbevents.js';document.head.appendChild(script);
  }
  if (!initialized) {
    w.fbq('consent', 'grant');
    for (const pixelId of browserPixelIds) {
      w.fbq('set', 'autoConfig', false, pixelId);
      w.fbq('init', pixelId);
    }
    initialized = true;
  }
  return true;
}
function cookie(name:string){const raw=document.cookie.split('; ').find(s=>s.startsWith(`${name}=`))?.slice(name.length+1);try{return raw?decodeURIComponent(raw):undefined;}catch{return undefined;}}
export function captureAttribution(){
  if(!marketingAllowed())return;
  try{
    const params=new URLSearchParams(location.search), previous=JSON.parse(localStorage.getItem(ATTRIBUTION)||'{}');
    const data=Date.now()-Number(previous.savedAt||0)<90*86400000?previous:{};
    const utm=Object.fromEntries(UTM_KEYS.flatMap(k=>{const v=params.get(k);return v?[[k,v.slice(0,200)]]:[];}));
    const click=params.get('fbclid');
    if(Object.keys(utm).length)data.utm=utm;
    if(click&&/^[A-Za-z0-9_-]{1,500}$/.test(click))data.fbc=`fb.1.${Date.now()}.${click}`;
    data.savedAt=Date.now();localStorage.setItem(ATTRIBUTION,JSON.stringify(data));
  }catch{}
}
export function checkoutAttribution(){
  if(!marketingAllowed())return undefined;
  captureAttribution();
  let data: {fbc?:string;utm?:Record<string,string>}={};try{data=JSON.parse(localStorage.getItem(ATTRIBUTION)||'{}');}catch{}
  return {consent:true, consentId:receipt(), fbp:cookie('_fbp'),fbc:cookie('_fbc')||data.fbc,utm:data.utm};
}
export function trackMeta(name:string, data:Record<string,unknown>={}, id?:string, custom=false){
  // LATAM uses VexaTrack CAPI only. Do not fire either legacy browser pixel here.
  // Other routes (including Brazil) retain their existing Pixel behavior.
  if (isVexaLatamRoute()) {
    syncVexaLatamConsent(memoryConsent ?? getConsent());
    trackVexaLatam(name, data);
    return;
  }
  try {
    if(!browserPixelAllowed() || (id&&sent.has(id)))return;
    if(name==='PageView' && initialPageViewSent)return;
    if(!initPixel())return;
    for (const pixelId of browserPixelIds) {
      win().fbq?.(custom ? 'trackSingleCustom' : 'trackSingle', pixelId, name, data, ...(id ? [{eventID: id}] : []));
    }
    if(name==='PageView')initialPageViewSent=true;
    if(id)sent.add(id);
  }catch{/* analytics never blocks checkout */}
}
export function trackPurchase(data:Record<string,unknown>, id:string){
  if(!browserPixelAllowed())return;
  try{if(localStorage.getItem(id))return;}catch{}
  trackMeta('Purchase',data,id);
  if(sent.has(id))try{localStorage.setItem(id,'1');}catch{}
}
