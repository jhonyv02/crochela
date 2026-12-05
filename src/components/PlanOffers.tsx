import { PurchaseGuarantee } from './PurchaseGuarantee';
import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { BASIC_RECIPE_COUNT, planPrice, planTitle, type CrochelaPlan } from '../plans';
export function PlanOffers({hrefFor,onChoose}:{hrefFor:(plan:CrochelaPlan)=>string;onChoose?:(plan:CrochelaPlan)=>void}) {
  const offers: {plan:CrochelaPlan; features:string[]; note:string}[] = [
    {plan:'complete',features:['Biblioteca completa de receitas e coleções de moda praia, bolsas e sapatinhos','Receitas narradas por voz neural (quando disponível)','Assistente de crochê com inteligência artificial','Contador de carreiras, calculadoras e ferramentas','Os 3 presentes do quiz incluídos'],note:'Para aproveitar todos os recursos da Crochela.'},
    {plan:'basic',features:[BASIC_RECIPE_COUNT+' receitas iniciais com materiais e passo a passo','Leitura em áudio pela voz do aparelho','Contador de carreiras e calculadoras','Os 3 presentes do quiz incluídos'],note:'Não inclui as coleções adicionais, voz neural nem assistente de IA.'}
  ];
  return <section aria-label="Escolha seu plano" className="mt-5 space-y-3 text-left">
    <h2 className="font-display text-xl font-bold text-center text-[#1F2421]">Escolha seu acesso à Crochela</h2>
    {offers.map(({plan,features,note})=><article key={plan} className={`rounded-2xl border-2 p-4 space-y-3 ${plan==='complete'?'border-[#b91d59] bg-[#fff5f8] shadow-md':'border-[#d8d4cc] bg-white'}`}>
      {plan==='complete'&&<span className="inline-block rounded-full bg-[#b91d59] px-3 py-1 text-xs font-bold text-white">Recomendado · Acesso completo</span>}
      <div className="flex flex-wrap justify-between items-baseline gap-2"><h3 className="font-bold text-lg">{planTitle(plan)}</h3><strong className="font-display text-3xl text-[#8e194b]">{(planPrice(plan)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</strong></div>
      <p className="text-xs text-[#575D59]">Pagamento único · sem mensalidade</p>
      <ul className="space-y-2 text-sm">{features.map(item=><li key={item} className="flex gap-2"><Check className="size-4 shrink-0 text-[#1B5E4A]"/>{item}</li>)}</ul>
      <p className="text-xs text-[#575D59]">{note}</p>
      <a href={hrefFor(plan)} onClick={()=>onChoose?.(plan)} className={`relative flex min-h-[52px] items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-3 font-bold ${plan==='complete'?'bg-[#b91d59] text-white shadow-lg hover:bg-[#a2174c]':'border border-[#b91d59] text-[#8e194b] hover:bg-[#fff5f8]'}`}>
        {plan==='complete'&&<span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:animate-pulse"/>}
        <span className="relative">{plan==='complete'?'Quero acesso completo':'Quero o básico'}</span><ArrowRight className="relative size-5"/>
      </a>
      <PurchaseGuarantee compact />
    </article>)}
    <PurchaseGuarantee />
  </section>;
}
