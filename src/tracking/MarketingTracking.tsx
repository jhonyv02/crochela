import {useEffect,useRef,useState} from 'react';
import {captureAttribution,getConsent,setConsent,trackMeta,retryRevocation} from './browser';
import {commerceData} from './shared';
export function MarketingTracking({route}:{route:string}){
 const [consent,setChoice]=useState(getConsent),[editing,setEditing]=useState(false);
 const last=useRef('');
 const publicPage=route==='/'||route==='/checkout';
 useEffect(()=>{
   retryRevocation();
   if(consent!=='yes'||!publicPage){last.current='';return;}
   if(last.current===route)return;last.current=route;
   captureAttribution();trackMeta('PageView');
   let active=true;
   void fetch('/api/checkout/config',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(cfg=>{
     if(!active)return;
     const data=typeof cfg?.amountCents==='number'?commerceData(cfg.amountCents):{content_ids:['crochela'],content_type:'product'};
     trackMeta(route==='/'?'ViewContent':'InitiateCheckout',data);
   }).catch(()=>{});
   return()=>{active=false;};
 },[route,consent,publicPage]);
 function choose(v:'yes'|'no'){setConsent(v);setChoice(v);setEditing(false);}
 if(!publicPage)return null;
 return <>{editing?<aside aria-label="Preferências de privacidade" className="fixed bottom-0 inset-x-0 z-[100] bg-white border-t border-[#ded8dc] shadow-lg p-4 text-sm text-[#1F2421]"><div className="max-w-5xl mx-auto flex flex-wrap items-center gap-3"><p className="flex-1 min-w-[220px]">Usamos cookies opcionais da Meta para medir anúncios e compras. Se aceitar, dados de atribuição e e-mail protegido por hash poderão ser enviados à Meta. Você pode recusar sem prejudicar sua compra.</p><button type="button" className="border rounded-xl px-4 py-3" onClick={()=>choose('no')}>Recusar</button><button type="button" className="bg-[#1B5E4A] text-white rounded-xl px-4 py-3" onClick={()=>choose('yes')}>Aceitar opcionais</button><button type="button" onClick={()=>setEditing(false)} className="px-3 py-3 underline text-[#575D59]">Fechar</button></div></aside>:<button type="button" onClick={()=>setEditing(true)} aria-label="Gerenciar preferências de privacidade" className="fixed bottom-2 left-2 z-40 bg-white border rounded-full px-3 py-2 text-xs text-[#575D59] shadow-sm">Privacidade</button>}</>;
}
