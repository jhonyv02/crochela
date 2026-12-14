import { language, tr } from '../i18n';
import { paymentMarket, marketCheckoutHref, INTERNATIONAL_PRICE_LABEL } from '../paymentMarket';
import { PurchaseGuarantee } from './PurchaseGuarantee';
import { PlanOffers } from './PlanOffers';
import { isCrochelaPlan } from '../plans';
import React, { useEffect, useState, useCallback } from 'react';
import { ArrowLeft, Check, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { MercadoPagoBrick, type PublicCheckoutConfig } from './MercadoPagoBrick';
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
    fetch('/api/cakto/checkout',{cache:'no-store',signal:controller.signal}).then(async res=>{if(!res.ok)throw Error('Unavailable');return res.json();}).then(data=>{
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
    <p className="text-3xl font-bold">{INTERNATIONAL_PRICE_LABEL}</p>
    <p>{tr("Pagamento único, sem mensalidades. Consulte o preço e os meios de pagamento na Cakto.","Pago único, sin mensualidades. Consulta el precio y los medios de pago disponibles en Cakto.")}</p>
    <p className="text-sm text-[#575D59]">{tr("A tradução das receitas, do áudio e do aplicativo ainda está em andamento.","La traducción de los patrones, el audio y la aplicación todavía está en curso.")}</p>
    {loading?<p role="status">{tr("Carregando pagamento seguro…","Cargando el pago seguro…")}</p>:url?<a href={url} className="block rounded-xl bg-[#1B5E4A] p-4 font-bold text-white">{tr("Continuar para pagamento na Cakto","Continuar al pago en Cakto")}</a>:<p role="status">{tr("O pagamento internacional ainda está indisponível.","El pago internacional aún no está disponible.")}</p>}
    {!loading&&!url&&<button type="button" onClick={()=>setRetry(n=>n+1)} className="underline font-semibold">{tr('Tentar novamente','Intentar de nuevo')}</button>}
    <p className="text-sm">{tr("Após pagar, use o e-mail da compra e o código do pedido para recuperar seu acesso.","Después de pagar, usa el correo de compra y el código del pedido para recuperar tu acceso.")}</p>
    <button type="button" onClick={()=>onNavigate('/app')} className="block w-full underline font-semibold">{tr("Já comprei. Acessar minha conta","Ya compré. Acceder a mi cuenta")}</button>
    <button type="button" onClick={onOpenPrivacy} className="text-xs underline">{tr("Preferências de privacidade","Preferencias de privacidad")}</button>
  </section></main>;
}
export const CheckoutView: React.FC<CheckoutViewProps> = ({onNavigate,onOpenPrivacy,...auth})=>{
 const requestedPlan=new URLSearchParams(window.location.search).get('plan');
 const plan=isCrochelaPlan(requestedPlan)?requestedPlan:null;
 const [config,setConfig]=useState<PublicCheckoutConfig|null>(null),[loadingConfig,setLoadingConfig]=useState(true),[configError,setConfigError]=useState<string|null>(null);
 const loadConfig=useCallback(async()=>{setLoadingConfig(true);setConfigError(null);try{const res=await fetch('/api/checkout/config?plan='+encodeURIComponent(plan??'complete'),{cache:'no-store'});if(!res.ok)throw Error(tr("Falha ao carregar configuração do pagamento.", "No se pudo cargar la configuración de pago."));setConfig(await res.json());}catch(e){setConfigError(e instanceof Error?e.message:tr("Erro de conexão.", "Error de conexión."));}finally{setLoadingConfig(false);}},[plan]);
 useEffect(()=>{if(plan&&paymentMarket==='br')void loadConfig();},[loadConfig,plan]);
  if(paymentMarket==='international')return <InternationalCheckout onNavigate={onNavigate} onOpenPrivacy={onOpenPrivacy}/>;
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#1F2421]">
      <header className="bg-white border-b border-[#E5E2DC]">
        <div className="max-w-[740px] mx-auto px-4 sm:px-6 min-h-14 flex items-center justify-between gap-3">
          <button type="button" onClick={()=>onNavigate('/')} className="min-h-11 inline-flex items-center gap-1.5 text-sm font-medium text-[#575D59] hover:text-[#1B5E4A]"><ArrowLeft className="w-4 h-4" aria-hidden="true"/> {tr("Voltar", "Volver")}</button>
          <span className="font-display text-lg font-bold text-[#1B5E4A]">Crochela</span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E4A]"><Lock className="w-3.5 h-3.5" aria-hidden="true"/> Compra segura</span>
        </div>
      </header>
      <main className="max-w-[700px] mx-auto px-3 sm:px-5 py-5 sm:py-8 space-y-5">
        <PaymentCountryLinks/>
        {language === 'es' && <p className="rounded-xl bg-white p-3 text-sm">El pago se procesa en reales brasileños (BRL); el formulario y el contenido de la aplicación aún están en portugués.</p>}
        {!plan ? <PlanOffers hrefFor={chosen=>{const url=new URL(window.location.href);url.searchParams.set('plan',chosen);return url.pathname+url.search;}}/> : <MercadoPagoBrick config={config} configLoading={loadingConfig} configError={configError} onRetryConfig={loadConfig} onBackToApp={()=>onNavigate('/app')} {...auth} enableExtras totalRecipesCount={RECIPES.length}/>}
        {plan && <PurchaseGuarantee />}
        <section aria-label={tr("Informações sobre sua compra", "Información sobre tu compra")} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {icon:Lock,title:tr("Privacidade", "Privacidad"),body:tr("Os dados do cartão são processados pelo Mercado Pago.", "Los datos de la tarjeta son procesados por Mercado Pago.")},
            {icon:ShieldCheck,title:tr("Pagamento protegido", "Pago protegido"),body:tr("A liberação depende da confirmação do pagamento.", "El acceso depende de la confirmación del pago.")},
            {icon:Smartphone,title:tr("Acesso digital", "Acceso digital"),body:tr("Use no navegador do celular, tablet ou computador.", "Úsalo en el navegador del celular, tableta o computadora.")},
            {icon:Check,title:tr("Pagamento único", "Pago único"),body:tr("Sem mensalidade e sem renovação automática.", "Sin mensualidad ni renovación automática.")},
          ].map(({icon:Icon,title,body})=><article key={title} className="rounded-xl border border-[#DDE5DD] bg-white p-4 flex items-start gap-3"><Icon className="w-6 h-6 shrink-0 text-[#1B5E4A]" aria-hidden="true"/><div><h2 className="font-semibold text-sm">{title}</h2><p className="text-xs text-[#575D59] leading-relaxed mt-1">{body}</p></div></article>)}
        </section>
        <div className="text-center text-sm text-[#575D59]">
          <button type="button" onClick={()=>onNavigate('/app')} className="min-h-11 text-[#1B5E4A] font-semibold underline underline-offset-2">{tr("Já comprei. Acessar minha conta", "Ya compré. Acceder a mi cuenta")}</button>
        </div>
      </main>
      <footer className="bg-[#1F2421] text-white px-4 py-6 text-center">
        <p className="font-bold">Crochela</p>
        <p className="mt-2 text-xs text-white/80">{tr("Produto digital · Pagamento processado pelo Mercado Pago", "Producto digital · Pago procesado por Mercado Pago")}</p>
        <p className="mt-2 text-xs text-white/80">{tr("Confira o e-mail informado antes de concluir seu pedido.", "Revisa el correo electrónico antes de finalizar tu pedido.")}</p>
        <button type="button" onClick={onOpenPrivacy} className="mt-3 cursor-pointer text-sm text-white underline underline-offset-2">
          {tr("Preferências de privacidade", "Preferencias de privacidad")}
        </button>
      </footer>
    </div>
  );
};
