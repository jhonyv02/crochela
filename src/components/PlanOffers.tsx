import { tr } from '../i18n';
import { paymentMarket, INTERNATIONAL_PRICE_LABEL, internationalCheckoutHref } from '../paymentMarket';
import { PurchaseGuarantee } from './PurchaseGuarantee';
import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { BASIC_RECIPE_COUNT, planPrice, planTitle, type CrochelaPlan } from '../plans';
export function PlanOffers({hrefFor,onChoose}:{hrefFor:(plan:CrochelaPlan)=>string;onChoose?:(plan:CrochelaPlan)=>void}) {
  if(paymentMarket==='international')return <section className="mt-5 space-y-3 rounded-2xl border bg-white p-4 text-center"><h2 className="font-bold text-lg">{tr('Crochela Completo','Crochela completo')}</h2><p className="text-3xl font-bold">{INTERNATIONAL_PRICE_LABEL}</p><p>{tr('Pagamento único, sem mensalidades.','Pago único, sin mensualidades.')}</p><a href={internationalCheckoutHref()} onClick={()=>onChoose?.('complete')} className="block rounded-xl bg-[#AD526F] p-4 font-bold text-white">{tr('Comprar agora','Comprar ahora')}</a><PurchaseGuarantee /></section>;
  const offers: {plan:CrochelaPlan; features:string[]; note:string}[] = [
    {plan:'complete',features:[tr("Biblioteca completa de receitas e coleções de moda praia, bolsas e sapatinhos", "Biblioteca completa de patrones y colecciones de moda de playa, bolsos y zapatitos"),tr("Receitas narradas por voz neural (quando disponível)", "Patrones narrados con voz neuronal (cuando esté disponible)"),tr("Assistente de crochê com inteligência artificial", "Asistente de crochet con inteligencia artificial"),tr("Contador de carreiras, calculadoras e ferramentas", "Contador de vueltas, calculadoras y herramientas"),tr("Os 3 presentes do quiz incluídos", "Los 3 regalos del cuestionario incluidos")],note:tr("Para aproveitar todos os recursos da Crochela.", "Para aprovechar todas las funciones de Crochela.")},
    {plan:'basic',features:[BASIC_RECIPE_COUNT+tr(' receitas iniciais com materiais e passo a passo',' patrones iniciales con materiales e instrucciones paso a paso'),tr("Leitura em áudio pela voz do aparelho", "Lectura en audio con la voz del dispositivo"),tr("Contador de carreiras e calculadoras", "Contador de vueltas y calculadoras"),tr("Os 3 presentes do quiz incluídos", "Los 3 regalos del cuestionario incluidos")],note:tr("Não inclui as coleções adicionais, voz neural nem assistente de IA.", "No incluye las colecciones adicionales, voz neuronal ni asistente de IA.")}
  ];
  return <section aria-label={tr("Escolha seu plano", "Elige tu plan")} className="mt-5 space-y-3 text-left">
    <h2 className="font-display text-xl font-bold text-center text-[#352A30]">{tr("Escolha seu acesso à Crochela", "Elige tu acceso a Crochela")}</h2>
    {offers.map(({plan,features,note})=><article key={plan} className={`rounded-2xl border-2 p-4 space-y-3 ${plan==='complete'?'border-[#AD526F] bg-[#F7E4E9] shadow-md':'border-[#EBDDE2] bg-white'}`}>
      {plan==='complete'&&<span className="inline-block rounded-full bg-[#AD526F] px-3 py-1 text-xs font-bold text-white">{tr("Recomendado · Acesso completo", "Recomendado · Acceso completo")}</span>}
      <div className="flex flex-wrap justify-between items-baseline gap-2"><h3 className="font-bold text-lg">{tr(planTitle(plan),plan==='complete'?'Crochela completo':'Crochela básico')}</h3><strong className="font-display text-3xl text-[#78374F]">{(planPrice(plan)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong></div>
      <p className="text-xs text-[#786B72]">{tr("Pagamento único · sem mensalidade", "Pago único · sin mensualidad")}</p>
      <ul className="space-y-2 text-sm">{features.map(item=><li key={item} className="flex gap-2"><Check className="size-4 shrink-0 text-[#78374F]"/>{item}</li>)}</ul>
      <p className="text-xs text-[#786B72]">{note}</p>
      <a href={hrefFor(plan)} onClick={()=>onChoose?.(plan)} className={`relative flex min-h-[52px] items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-3 font-bold ${plan==='complete'?'bg-[#AD526F] text-white shadow-lg hover:bg-[#78374F]':'border border-[#AD526F] text-[#78374F] hover:bg-[#F7E4E9]'}`}>
        {plan==='complete'&&<span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:animate-pulse"/>}
        <span className="relative">{plan==='complete'?tr("Quero acesso completo", "Quiero acceso completo"):tr("Quero o básico", "Quiero el básico")}</span><ArrowRight className="relative size-5"/>
      </a>
    </article>)}
    <PurchaseGuarantee />
  </section>;
}
