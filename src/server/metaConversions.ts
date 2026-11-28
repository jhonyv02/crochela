import crypto from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import type {Request} from 'express';
import type {OrderRecord} from './orderStore.ts';
import {META_PIXEL_ID,commerceData,purchaseEventId,paymentInfoEventId,UTM_KEYS} from '../tracking/shared.ts';
export type Attribution = {user_data:Record<string,unknown>; source:string; utm:Record<string,string>; consentId?:string};
export function makeAttribution(raw:unknown, email:string, req:Pick<Request,'ip'|'get'>, appUrl:string):Attribution|null {
  if(!raw||typeof raw!=='object')return null;
  const data=raw as Record<string,unknown>;
  if(data.consent!==true)return null;
  let source:string;
  try {const u=new URL(appUrl);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;source=new URL('/checkout',u.origin).href;} catch{return null;}
  const user_data:Record<string,unknown>={em:[crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex')]};
  const ua=req.get('user-agent');if(!ua)return null;user_data.client_user_agent=ua.slice(0,1000);
  if(req.ip)user_data.client_ip_address=req.ip;
  for(const k of ['fbp','fbc']){const v=data[k];if(typeof v==='string'&&/^fb\.\d\.\d{10,16}\.[A-Za-z0-9_-]{1,500}$/.test(v))user_data[k]=v;}
  const utm:Record<string,string>={};const rawUtm=data.utm;
  if(rawUtm&&typeof rawUtm==='object')for(const k of UTM_KEYS){const v=(rawUtm as Record<string,unknown>)[k];if(typeof v==='string')utm[k]=v.slice(0,200);}
  return {user_data,source,utm,consentId:validConsentId(data.consentId)?data.consentId:undefined};
}
export function buildEvent(order:OrderRecord, attribution:Attribution, kind:'Purchase'|'AddPaymentInfo', now=Date.now()){
  if(order.environment!=='production')return null;
  if(kind==='Purchase'&&(!order.accessGranted||order.status!=='aprovado'||!order.mpPaymentId||!order.accessGrantedAt))return null;
  const time=kind==='Purchase'?Date.parse(order.accessGrantedAt!):Date.parse(order.createdAt);
  if(!Number.isFinite(time)||time>now+60000||now-time>48*3600000)return null;
  return {event_name:kind,event_time:Math.floor(time/1000),event_id:kind==='Purchase'?purchaseEventId(order.id):paymentInfoEventId(order.attemptKey),action_source:'website',event_source_url:attribution.source,user_data:attribution.user_data,custom_data:{...commerceData(order.amountCents,order.extras),payment_method:order.paymentMethod,order_id:order.id}};
}
function validConsentId(value:unknown):value is string {return typeof value==='string'&&/^[a-f0-9-]{36}$/i.test(value);}
export class MetaConversions {
  private db:DatabaseSync; private running=false; private timer?:ReturnType<typeof setInterval>;
  private env:NodeJS.ProcessEnv; private request:typeof fetch;
  constructor(dbPath:string,env:NodeJS.ProcessEnv=process.env,request:typeof fetch=fetch){
    this.env=env;this.request=request;
    this.db=new DatabaseSync(dbPath);this.db.exec(`PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS meta_attribution (order_id TEXT PRIMARY KEY, payload TEXT NOT NULL, created_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS meta_revoked (consent_id TEXT PRIMARY KEY, revoked_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS meta_outbox (event_id TEXT PRIMARY KEY, payload TEXT NOT NULL, created_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL, sent_at INTEGER);
    `);
  }
  capture(order:OrderRecord, attribution:Attribution|null){
    if(order.environment!=='production'||!attribution)return;
    if(attribution.consentId&&this.db.prepare('SELECT 1 FROM meta_revoked WHERE consent_id=?').get(attribution.consentId))return;
    this.db.prepare('INSERT OR IGNORE INTO meta_attribution VALUES(?,?,?)').run(order.id,JSON.stringify(attribution),Date.now());
    this.enqueue(order,'AddPaymentInfo');
  }
  revoke(id:unknown){
    if(!validConsentId(id))return;
    this.db.exec('BEGIN IMMEDIATE');
    try{
      this.db.prepare('INSERT OR REPLACE INTO meta_revoked VALUES(?,?)').run(id,Date.now());
      this.db.prepare(`DELETE FROM meta_outbox WHERE sent_at IS NULL AND json_extract(payload,'$.custom_data.order_id') IN (SELECT order_id FROM meta_attribution WHERE json_extract(payload,'$.consentId')=?)`).run(id);
      this.db.prepare(`DELETE FROM meta_attribution WHERE json_extract(payload,'$.consentId')=?`).run(id);
      this.db.exec('COMMIT');
    }catch(e){this.db.exec('ROLLBACK');throw e;}
  }
  approved(order:OrderRecord){this.enqueue(order,'Purchase');}
  private enqueue(order:OrderRecord,kind:'Purchase'|'AddPaymentInfo'){
    const row=this.db.prepare('SELECT payload FROM meta_attribution WHERE order_id=?').get(order.id) as {payload:string}|undefined;
    if(!row)return;
    const event=buildEvent(order,JSON.parse(row.payload),kind);if(!event)return;
    const now=Date.now();this.db.prepare('INSERT OR IGNORE INTO meta_outbox(event_id,payload,created_at,next_at) VALUES(?,?,?,?)').run(event.event_id,JSON.stringify(event),now,now);
  }
  start(){this.timer=setInterval(()=>{void this.flush().catch(()=>console.warn('[Meta CAPI] Falha interna na fila.'));},15000);this.timer.unref();void this.flush().catch(()=>{});}
  async flush(){
    if(this.running)return;
    this.running=true;
    try{
      const now=Date.now();
      // Expire matching data; keep sent IDs for deduplication within the retry window.
      this.db.prepare('DELETE FROM meta_attribution WHERE created_at<?').run(now-7*86400000);
      this.db.prepare('DELETE FROM meta_outbox WHERE created_at<?').run(now-7*86400000);
      this.db.prepare('DELETE FROM meta_revoked WHERE revoked_at<?').run(now-7*86400000);
      const token=this.env.META_CAPI_ACCESS_TOKEN?.trim();if(!token)return;
      const version=this.env.META_GRAPH_API_VERSION?.trim()||'v25.0';if(!/^v\d+\.\d+$/.test(version))return;
      const rows=this.db.prepare('SELECT event_id,payload,attempts FROM meta_outbox WHERE sent_at IS NULL AND next_at<=? AND created_at>? ORDER BY created_at LIMIT 20').all(now,now-47*3600000) as {event_id:string;payload:string;attempts:number}[];
      for(const row of rows){
        if(!this.db.prepare('SELECT 1 FROM meta_outbox WHERE event_id=? AND sent_at IS NULL').get(row.event_id))continue;
        const event=JSON.parse(row.payload);
        if(now-event.event_time*1000>47*3600000)continue;
        try{
          const body={data:[event],...(this.env.META_TEST_EVENT_CODE?.trim()?{test_event_code:this.env.META_TEST_EVENT_CODE.trim()}:{})};
          const response=await this.request(`https://graph.facebook.com/${version}/${META_PIXEL_ID}/events`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
          const result=await response.json() as {events_received?:number};
          if(!response.ok||!result.events_received)throw Error('Meta did not confirm receipt');
          this.db.prepare("UPDATE meta_outbox SET sent_at=?,payload='{}' WHERE event_id=?").run(Date.now(),row.event_id);
        }catch{
          const delay=Math.min(3600000,30000*2**Math.min(row.attempts,7));
          this.db.prepare('UPDATE meta_outbox SET attempts=attempts+1,next_at=? WHERE event_id=?').run(Date.now()+delay,row.event_id);
          console.warn('[Meta CAPI] Evento não confirmado; nova tentativa programada.');
        }
      }
    }finally{this.running=false;}
  }
  close(){if(this.timer)clearInterval(this.timer);this.db.close();}
}
