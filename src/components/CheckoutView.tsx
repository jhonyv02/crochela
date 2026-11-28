import React, { useEffect, useState, useCallback } from 'react';
import { ArrowLeft, Check, Lock, ShieldCheck } from 'lucide-react';
import { HERO_IMAGE } from '../data/recipes';
import { MercadoPagoBrick, formatBRLFromCents, type PublicCheckoutConfig } from './MercadoPagoBrick';
interface CheckoutViewProps {
 onNavigate: (path:string)=>void;
 isAuthenticated?: boolean;
 hasPaidAccess?: boolean;
 onClaimApprovedOrder?: (orderId:string, orderToken?:string|null)=>Promise<void>;
 onRegisterWithOrder?: (payload:{name:string;email:string;password:string;orderId:string;orderToken?:string})=>Promise<void>;
 onLoginWithOrder?: (payload:{email:string;password:string;orderId:string;orderToken?:string})=>Promise<void>;
}
export const CheckoutView: React.FC<CheckoutViewProps> = ({onNavigate,...auth})=>{
 const [config,setConfig]=useState<PublicCheckoutConfig|null>(null),[loadingConfig,setLoadingConfig]=useState(true),[configError,setConfigError]=useState<string|null>(null);
 const loadConfig=useCallback(async()=>{setLoadingConfig(true);setConfigError(null);try{const res=await fetch('/api/checkout/config',{cache:'no-store'});if(!res.ok)throw Error('Falha ao carregar configuração do pagamento.');setConfig(await res.json());}catch(e){setConfigError(e instanceof Error?e.message:'Erro de conexão.');}finally{setLoadingConfig(false);}},[]);
 useEffect(()=>{void loadConfig();},[loadConfig]);
 const amountDisplay=formatBRLFromCents(config?.amountCents??config?.previewAmountCents??1490);
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDF8FA] via-white to-[#F7F5F0] text-[#1F2421]">
      {/* Header exclusivo de pagamento seguro */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-[#F3E5F5] sticky top-0 z-30 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-[40px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#575D59] hover:text-[#1F2421] hover:bg-[#FCE4EC]/50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar para apresentação</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold text-[#1B5E4A]">Crochela</span>
            <span className="px-2 py-0.5 rounded-md bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold inline-flex items-center gap-1">
              <Lock className="w-3 h-3" aria-hidden="true" />
              Checkout Seguro
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUNA ESQUERDA: Resumo do Produto + Imagem Obrigatória */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-[#F3E5F5] p-6 shadow-sm space-y-5">
              <div className="relative rounded-2xl overflow-hidden bg-[#F5F3EE] aspect-[16/10] border border-[#E5E2DC]">
                <img
                  src={HERO_IMAGE}
                  alt="Painel Crochela em dispositivos e novelos"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                  <span className="text-white text-xs font-semibold">
                    Acesso Vitalício · 32 Receitas + Ferramentas + IA
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1B5E4A]">
                  Produto Digital Oficial
                </span>
                <h1 className="font-display text-2xl font-bold text-[#1F2421]">
                  Crochela
                </h1>
                <p className="text-sm text-[#575D59] leading-relaxed">
                  Sua assistente diária de crochê com contador de carreiras inteligente, leitor em voz alta, calculadoras e assistente de IA.
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#F3E5F5]">
                <p className="text-xs font-bold uppercase tracking-wide text-[#1F2421]">
                  O que está incluído no seu acesso:
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-[#575D59]">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>32 receitas completas em passo a passo com fotos e gráficos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Modo Estou Crochetando com contador gigante e voz alta</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Calculadoras de preço com margem real e controle de encomendas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Assistente de crochê com inteligência artificial ilimitada</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-[#F3E5F5] flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#575D59] block">Valor do acesso principal</span>
                  <span className="font-display text-2xl font-bold text-[#1B5E4A]">
                    {amountDisplay}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-xs font-bold">
                  Sem mensalidade
                </span>
              </div>
            </div>

            {/* Selos de Garantia e Segurança */}
            <div className="bg-[#FDF8FA] rounded-2xl border border-[#F3E5F5] p-4 space-y-3 text-xs text-[#575D59]">
              <div className="flex items-center gap-2 font-bold text-[#1F2421]">
                <ShieldCheck className="w-5 h-5 text-[#1B5E4A]" aria-hidden="true" />
                <span>Garantia de Satisfação de 7 Dias</span>
              </div>
              <p>
                Se você não amar a facilidade de contar carreiras e organizar suas peças, devolvemos 100% do seu dinheiro sem burocracia.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <MercadoPagoBrick config={config} configLoading={loadingConfig} configError={configError} onRetryConfig={loadConfig} onBackToApp={()=>onNavigate('/app')} {...auth} enableExtras />
          </div>
        </div>
      </main>
    </div>
  );
};
