import { tr } from '../i18n';
import { paymentMarket, marketCheckoutHref, INTERNATIONAL_PRICE_LABEL, caktoCheckoutHref } from '../paymentMarket';
import { COMPLETE_PRICE_CENTS } from '../plans';
import React, { useEffect, useState } from 'react';
interface CheckoutViewProps {
 onNavigate: (path:string)=>void;
 onOpenPrivacy: () => void;
 isAuthenticated?: boolean;
 hasPaidAccess?: boolean;
 onClaimApprovedOrder?: (orderId:string, orderToken?:string|null)=>Promise<void>;
 onRegisterWithOrder?: (payload:{name:string;email:string;password:string;orderId:string;orderToken?:string})=>Promise<void>;
 onLoginWithOrder?: (payload:{email:string;password:string;orderId:string;orderToken?:string})=>Promise<void>;
}
function PaymentCountryLinks(){
  return <nav aria-label={tr('País de pagamento','País de pago')} className="rounded-xl border bg-white p-3 text-center text-sm">
    <p className="mb-2 font-semibold">{tr('País de pagamento','País de pago')}</p>
    <div className="flex justify-center gap-4"><a aria-current={paymentMarket==='br'?'true':undefined} href={marketCheckoutHref('br')} className={paymentMarket==='br'?'font-bold underline':'underline'}>{tr('Brasil (R$)','Brasil (R$)')}</a><a aria-current={paymentMarket==='international'?'true':undefined} href={marketCheckoutHref('international')} className={paymentMarket==='international'?'font-bold underline':'underline'}>{tr('Outros países','Otros países')}</a></div>
  </nav>;
}
function InternationalCheckout({onNavigate,onOpenPrivacy}:Pick<CheckoutViewProps,'onNavigate'|'onOpenPrivacy'>){
  const [url,setUrl]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    setLoading(true); setUrl(null);
    const controller=new AbortController();
    const timer=window.setTimeout(()=>controller.abort(),8000);
    fetch('/api/cakto/checkout?market='+paymentMarket,{cache:'no-store',signal:controller.signal}).then(async res=>{if(!res.ok)throw Error('Unavailable');return res.json();}).then(data=>{
      if(!active)return;
      try{const target=new URL(data.url);if(target.protocol==='https:'&&target.hostname==='pay.cakto.com.br'&&!target.username&&!target.password)setUrl(target.href);}catch{}
    }).catch(()=>{}).finally(()=>{clearTimeout(timer);if(active)setLoading(false);});
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[retry]);
  return <main className="min-h-screen bg-[#F7F7F5] p-5"><section className="mx-auto max-w-lg rounded-3xl border bg-white p-6 space-y-5 text-center">
    <button type="button" onClick={()=>onNavigate('/')} className="underline text-sm">{tr("Voltar","Volver")}</button>
    <h1 className="font-display text-3xl font-bold text-[#1B5E4A]">Crochela</h1>
    <h2 className="text-xl font-bold">{tr("Acesso completo","Acceso completo")}</h2>
    <PaymentCountryLinks/>
    <p className="text-3xl font-bold">{paymentMarket==='international'?INTERNATIONAL_PRICE_LABEL:new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(COMPLETE_PRICE_CENTS/100)}</p>
    <p>{tr("Pagamento único, sem mensalidades. Consulte o preço e os meios de pagamento na Cakto.","Pago único, sin mensualidades. Consulta el precio y los medios de pago disponibles en Cakto.")}</p>
    <p className="text-sm text-[#575D59]">{tr("A tradução das receitas, do áudio e do aplicativo ainda está em andamento.","La traducción de los patrones, el audio y la aplicación todavía está en curso.")}</p>
    {loading?<p role="status">{tr("Carregando pagamento seguro…","Cargando el pago seguro…")}</p>:url?<a href={caktoCheckoutHref()} className="block rounded-xl bg-[#1B5E4A] p-4 font-bold text-white">{tr("Continuar para pagamento na Cakto","Continuar al pago en Cakto")}</a>:<p role="status">{tr("O pagamento pela Cakto ainda está indisponível nesta região.","El pago por Cakto aún no está disponible en esta región.")}</p>}
    {!loading&&!url&&<button type="button" onClick={()=>setRetry(n=>n+1)} className="underline font-semibold">{tr('Tentar novamente','Intentar de nuevo')}</button>}
    <p className="text-sm">{tr("Após pagar, use o e-mail da compra e o código do pedido para recuperar seu acesso.","Después de pagar, usa el correo de compra y el código del pedido para recuperar tu acceso.")}</p>
    <button type="button" onClick={()=>onNavigate('/app')} className="block w-full underline font-semibold">{tr("Já comprei. Acessar minha conta","Ya compré. Acceder a mi cuenta")}</button>
    <button type="button" onClick={onOpenPrivacy} className="text-xs underline">{tr("Preferências de privacidade","Preferencias de privacidad")}</button>
  </section></main>;
}
export const CheckoutView: React.FC<CheckoutViewProps> = ({onNavigate,onOpenPrivacy}) => <InternationalCheckout onNavigate={onNavigate} onOpenPrivacy={onOpenPrivacy}/>;
