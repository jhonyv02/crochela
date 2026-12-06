import { COMPLETE_PRICE_CENTS } from '../plans';
import { PurchaseGuarantee } from './PurchaseGuarantee';
import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Images,
  Lock,
  Plus,
  Volume2,
} from 'lucide-react';
import { HERO_IMAGE, RECIPES } from '../data/recipes';
import { SalesBenefitBand } from './SalesBenefitBand';
import { SalesAppGallery } from './SalesAppGallery';
import { SalesRecipeDemo } from './SalesRecipeDemo';
import { SalesCatalogMarquee } from './SalesCatalogMarquee';
import { SalesFashionMarquee } from './SalesFashionMarquee';
import { RealCrochetGallery } from './RealCrochetGallery';
import { SalesBonuses } from './SalesBonuses';
import {
  formatBRLFromCents,
  MercadoPagoBrick,
  type PublicCheckoutConfig,
} from './MercadoPagoBrick';

interface SalesPageViewProps {
  onBackToApp: () => void;
  onNavigateToCheckout: () => void;
  onOpenPrivacy: () => void;
  isAuthenticated?: boolean;
  hasPaidAccess?: boolean;
}

const INITIAL_PREVIEW_CENTS = COMPLETE_PRICE_CENTS;

const FASHION_SETS = RECIPES.filter(recipe => recipe.category === 'Conjuntos');
const BEACH_PIECES = RECIPES.filter(recipe => recipe.category === 'Saias de praia');

export const SalesPageView: React.FC<SalesPageViewProps> = ({
  onBackToApp,
  onNavigateToCheckout,
  onOpenPrivacy,
  isAuthenticated = false,
  hasPaidAccess = false,
}) => {
  const [config, setConfig] = useState<PublicCheckoutConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    setConfigLoading(true);
    setConfigError(null);
    try {
      const res = await fetch('/api/checkout/config?plan=complete', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Falha ao obter configuração do checkout.');
      }
      const json = (await res.json()) as PublicCheckoutConfig;
      setConfig(json);
    } catch (err) {
      setConfigError(
        err instanceof Error ? err.message : 'Erro ao conectar ao servidor de checkout.'
      );
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const totalRecipes = RECIPES.length;
  const showcaseThumbs = RECIPES.slice(1, 4);

  // Quando o servidor configurar preço real (amountCents), ele sempre prevalece sobre o preview do plano completo
  const effectiveDisplayCents =
    config === null
      ? INITIAL_PREVIEW_CENTS
      : config.priceSource === 'invalid'
      ? null
      : config.amountCents ?? config.displayAmountCents ?? INITIAL_PREVIEW_CENTS;

  const priceDisplay =
    effectiveDisplayCents !== null
      ? formatBRLFromCents(effectiveDisplayCents)
      : 'Configuração de preço inválida';

  const displayPriceOrFallback = configLoading
    ? formatBRLFromCents(INITIAL_PREVIEW_CENTS)
    : priceDisplay;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1F2421]">
      {/* Cabeçalho enxuto focado em conversão e confiança */}
      <header className="sticky top-0 z-30 bg-[#fff7fa]/95 backdrop-blur-sm border-b border-[#edd0dc]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
          <span className="font-display text-lg sm:text-xl font-bold text-[#a71951] whitespace-nowrap shrink-0">
            🧶 Crochela
          </span>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToApp}
              className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-[#575D59] hover:text-[#1F2421] hover:bg-[#F1EFEA] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{hasPaidAccess ? 'Abrir app' : 'Entrar'}</span>
              <span className="hidden sm:inline">{hasPaidAccess ? 'Abrir app' : 'Já comprei / Entrar'}</span>
            </button>

            <button
              type="button"
              onClick={onNavigateToCheckout}
              className="min-h-[40px] px-3 sm:px-4 py-2 rounded-xl bg-[#b91d59] text-white text-xs sm:text-sm font-semibold hover:bg-[#a2174c] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Pagar {displayPriceOrFallback}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Primeira dobra: mockup responsivo com recursos reais do aplicativo */}
        <section id="inicio" className="overflow-hidden bg-gradient-to-br from-[#fff1f6] via-[#fff9f8] to-[#f3dce8]">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-7 text-center sm:gap-5 sm:px-6 sm:py-10 lg:py-12">
            <h1 className="max-w-[850px] font-display text-[32px] sm:text-[44px] lg:text-[49px] font-bold leading-[1.1] tracking-tight text-[#35152e]">
              Chega de procurar receitas espalhadas. <span className="text-[#c52262]">Seu crochê em um só aplicativo.</span>
            </h1>
            <div className="relative w-full max-w-[470px] aspect-[5/4] rounded-[28px] overflow-hidden shadow-xl shadow-pink-950/10" role="img" aria-label="Ilustração de dois celulares mostrando a biblioteca de receitas e as ferramentas da Crochela">
              <img src={HERO_IMAGE} alt="" className="absolute inset-0 w-full h-full object-cover" fetchPriority="high"/>
              <div className="absolute inset-0 bg-gradient-to-br from-[#fce5ed]/90 via-[#f9dce7]/65 to-[#6f324d]/15"/>
              <div className="absolute left-[42%] top-[14%] w-[42%] h-[76%] rotate-[9deg] rounded-[1.65rem] sm:rounded-[2rem] bg-[#2c2530] p-[5px] shadow-2xl border border-[#9e919a]">
                <div className="h-full rounded-[1.35rem] sm:rounded-[1.65rem] bg-[#fff7fa] overflow-hidden px-[7%] pt-[7%] flex flex-col gap-[3%]">
                  <div className="w-[33%] mx-auto h-[3%] rounded-full bg-[#302530] shrink-0"/>
                  <p className="text-[clamp(9px,2.4vw,16px)] font-bold text-[#35152e] text-center">Receitas de crochê</p>
                  {showcaseThumbs.map((item) => (
                    <div key={item.id} className="flex items-center gap-1.5 rounded-lg bg-white shadow-sm p-1.5 min-h-0 flex-1 max-h-[23%]">
                      <img src={item.imageUrl} alt="" className="h-full aspect-square rounded-md object-cover"/>
                      <div className="min-w-0"><p className="text-[clamp(7px,1.55vw,11px)] font-bold text-[#35152e] line-clamp-2">{item.title}</p><p className="text-[clamp(6px,1.3vw,9px)] text-[#a71951]">{item.category}</p></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute left-[12%] top-[5%] w-[45%] h-[86%] -rotate-[7deg] rounded-[1.65rem] sm:rounded-[2rem] bg-[#29252c] p-[6px] border border-[#9e919a] shadow-2xl">
                <div className="h-full rounded-[1.3rem] sm:rounded-[1.6rem] bg-gradient-to-b from-[#fce0eb] to-[#fff9fc] px-[7%] pt-[6%] overflow-hidden flex flex-col gap-[3%]">
                  <div className="w-[35%] h-[3%] bg-[#302530] mx-auto rounded-full shrink-0"/>
                  <div className="text-center leading-tight"><span className="block text-[clamp(13px,3.5vw,23px)]">🧶</span><p className="font-display text-[clamp(13px,3.5vw,24px)] font-bold text-[#a71951]">Crochela</p></div>
                  <div><p className="text-[clamp(10px,2.4vw,16px)] font-bold text-[#35152e]">Olá, crocheteira!</p><p className="text-[clamp(7px,1.5vw,10px)] text-[#604858]">Pronta para criar hoje?</p></div>
                  <div className="grid grid-cols-2 gap-1.5 flex-1 min-h-0 pb-[6%]">
                    {[
                      {label:'Receitas',detail:String(totalRecipes)+' modelos',Icon:BookOpen},
                      {label:'Projetos',detail:'Organize',Icon:Clock},
                      {label:'Calculadoras',detail:'Fios e preços',Icon:Calculator},
                      {label:'Áudio',detail:'Passo a passo',Icon:Volume2},
                      {label:'Contador',detail:'Carreiras',Icon:Plus},
                      {label:'Assistente',detail:'Ajuda com IA',Icon:Sparkles},
                    ].map(({label,detail,Icon}) => <div key={label} className="rounded-lg bg-white/95 shadow-sm p-1 sm:p-2 flex flex-col justify-center min-w-0"><Icon className="w-4 h-4 sm:w-6 sm:h-6 text-[#c52262] shrink-0" aria-hidden="true"/><p className="font-bold text-[#35152e] text-[clamp(7px,1.6vw,11px)] leading-tight">{label}</p><p className="text-[#735464] text-[clamp(6px,1.3vw,9px)] leading-tight">{detail}</p></div>)}
                  </div>
                </div>
              </div>
              <span className="absolute bottom-[3%] right-[3%] rounded-full bg-white/90 px-2 py-1 text-[9px] text-[#604858] font-semibold">Prévia ilustrativa do app</span>
            </div>
            <div className="flex w-full max-w-2xl flex-col items-center gap-3">
              <p className="text-base sm:text-lg leading-relaxed text-[#604858]">Escolha entre {totalRecipes} receitas, siga o passo a passo, conte suas carreiras e calcule quanto cobrar pelas suas peças. Tudo no celular, sem mensalidade.</p>
              <div className="flex flex-col gap-2 w-full max-w-md">
                <button type="button" onClick={onNavigateToCheckout} className="min-h-[54px] px-4 py-3 rounded-xl bg-[#b91d59] hover:bg-[#a2174c] shadow-lg shadow-pink-900/10 text-white font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer">
                  <span>Quero liberar agora por {displayPriceOrFallback}</span><ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true"/>
                </button>
                <a href="#experimentar" onClick={(event) => { event.preventDefault(); scrollToSection('experimentar'); }} className="min-h-[44px] px-4 py-2 rounded-xl border border-[#d9a9be] bg-white/70 text-[#8e194b] text-sm font-bold inline-flex items-center justify-center gap-2">
                  <Images className="w-4 h-4" aria-hidden="true" />
                  Experimentar grátis antes de pagar
                </a>
                <p className="text-xs text-[#604858] font-medium flex flex-wrap items-center justify-center gap-x-3 gap-y-1"><span className="inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5" aria-hidden="true"/>Compra segura</span><span>✓ Pagamento único</span><span>✓ Sem mensalidade</span><span>✓ 7 dias de garantia</span></p>
              </div>
            </div>
            <div className="hidden flex-wrap justify-center gap-x-6 gap-y-2 sm:flex">
              {['Acompanhe suas receitas passo a passo','Conte carreiras e organize seus projetos','Calcule materiais e preços de venda'].map(label => (
                <div key={label} className="flex gap-2 items-center text-sm font-semibold text-[#51354a]"><Check className="w-5 h-5 shrink-0 text-[#1B5E4A]" aria-hidden="true"/>{label}</div>
              ))}
            </div>
            <div className="grid w-full grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
              {[[String(totalRecipes),'Receitas'],['Áudio','Passo a passo'],['+1','Contador de carreiras'],[displayPriceOrFallback,'Pagamento único']].map(([value,label])=><div key={label} className="rounded-xl bg-white/80 border border-[#edd0dc] p-3 text-center"><p className="font-bold text-[#a71951] text-lg" data-testid={label==='Pagamento único'?'sales-hero-price':undefined}>{value}</p><p className="text-xs text-[#604858]">{label}</p></div>)}
            </div>
          </div>
        </section>

        <div id="experimentar" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-8 sm:px-6">
          <SalesRecipeDemo recipe={RECIPES[0]} />
          <button type="button" onClick={onNavigateToCheckout} className="mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 font-bold text-white hover:bg-[#a2174c]">Quero acesso completo por {displayPriceOrFallback}<ArrowRight className="size-5" aria-hidden="true" /></button>
          <p className="mt-2 text-center text-sm text-[#604858]">Pagamento único pelo Mercado Pago · Sem mensalidade</p>
        </div>
        <SalesAppGallery />
        <SalesBenefitBand />
        <SalesCatalogMarquee />
        <SalesFashionMarquee id="conjuntos-croche" label="Conjuntos de verão" title={`${FASHION_SETS.length} conjuntos de crochê para criar`} description="Combine croppeds, blusas, saias, shorts e pantalonas. Explore os modelos e aprenda a confeccionar as duas peças com as receitas do aplicativo." recipes={FASHION_SETS} reverse />
        <SalesFashionMarquee id="moda-praia-croche" label="Moda praia" title={`${BEACH_PIECES.length} saias de praia para o verão`} description="Pareôs, saias longas, modelos curtos, franjas e pontos rendados. Escolha seu próximo projeto de verão." recipes={BEACH_PIECES} />

        <section id="conteudo" aria-labelledby="conteudo-title" className="bg-[#F5F3EE] py-10 sm:py-14">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E4A]">Conteúdo do aplicativo</p>
              <h2 id="conteudo-title" className="mt-2 font-display text-2xl sm:text-4xl font-bold">O que você vai encontrar na Crochela</h2>
              <p className="mt-2 text-sm sm:text-base text-[#575D59]">Tudo organizado em um só lugar para acompanhar suas peças.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {title:totalRecipes+' receitas em passo a passo',description:'Fotos de referência, materiais, agulhas e instruções para cada projeto.',icon:BookOpen,illustration:'Receita • Materiais • Etapas'},
                {title:'Ouça enquanto crocheta',description:'Leitura em português, quando a voz estiver disponível no aparelho.',icon:Volume2,illustration:'▶ Ouvir instruções'},
                {title:'Contador de carreiras',description:'Marque seu progresso com um toque e acompanhe a contagem.',icon:Plus,illustration:'Carreira 12  ·  +1'},
                {title:'Organize seus projetos',description:'Retome as etapas e acompanhe o tempo dedicado às peças.',icon:Clock,illustration:'Meu projeto • Progresso'},
                {title:'Calculadora de preço e novelos',description:'Calcule o custo dos materiais e estime o preço da peça.',icon:Calculator,illustration:'Materiais + tempo + margem'},
                {title:'Dicionário de pontos e ajuda por IA',description:'Consulte os pontos e peça explicações sobre a receita selecionada.',icon:Sparkles,illustration:'Como faço este ponto?'},
              ].map(({title,description,icon:Icon,illustration})=>(
                <article key={title} className="overflow-hidden rounded-2xl bg-white border border-[#E5E2DC] shadow-sm">
                  <div aria-hidden="true" className="aspect-[16/8] bg-gradient-to-br from-[#E6F0E8] to-[#D3E6DA] flex flex-col items-center justify-center gap-3 p-4">
                    <div className="rounded-2xl bg-white shadow-sm p-4 text-[#1B5E4A]"><Icon className="w-8 h-8"/></div>
                    <span className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#1B5E4A]">{illustration}</span>
                  </div>
                  <div className="p-4"><h3 className="font-bold text-base">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#575D59]">{description}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <SalesBonuses phase="bonuses" accessPriceCents={effectiveDisplayCents} onCheckout={onNavigateToCheckout} />
        <SalesBonuses phase="offer" accessPriceCents={effectiveDisplayCents} onCheckout={onNavigateToCheckout} />
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6"><PurchaseGuarantee /></div>
        <RealCrochetGallery />
        <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6" aria-label="Perguntas frequentes">
          <h2 className="font-display text-2xl font-bold text-[#35152e]">Antes de comprar, tire suas dúvidas</h2>
          {[
            ['O que vou receber?', 'Acesso ao aplicativo web Crochela, com receitas e ferramentas para aprender, organizar e precificar suas peças. Não é uma compra de peças prontas ou materiais físicos.'],
            ['Preciso pagar todo mês?', 'Não. O acesso anunciado é de pagamento único, sem cobrança recorrente.'],
            ['Tenho garantia de 7 dias?', 'Sim. Nos dois planos, você pode solicitar o cancelamento e o reembolso integral em até 7 dias após a compra, sem precisar justificar sua decisão.'],
            ['Posso usar no celular?', 'Sim. Você pode abrir o aplicativo pelo navegador do celular, tablet ou computador.'],
            ['Como recebo o acesso?', 'Após a confirmação do pagamento, siga as instruções de acesso e entre com os dados da sua compra.'],
            ['Posso experimentar antes de comprar?', 'Sim. A demonstração desta página mostra uma receita do catálogo e um contador de teste, sem cadastro.'],
          ].map(([question, answer]) => <details key={question} className="mt-3 rounded-xl border border-[#edd0dc] bg-white p-4"><summary className="cursor-pointer font-semibold text-[#35152e]">{question}</summary><p className="mt-2 text-sm leading-relaxed text-[#604858]">{answer}</p></details>)}
        </section>
      </main>

      <footer className="border-t border-[#E5E2DC] bg-white py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#575D59]">
          <span>
            <strong className="font-display text-[#1B5E4A]">Crochela</strong>
          </span>
          <button type="button" onClick={onOpenPrivacy} className="cursor-pointer underline underline-offset-2">
            Preferências de privacidade
          </button>
          <button
            type="button"
            onClick={onBackToApp}
            className="font-semibold text-[#1B5E4A] hover:underline cursor-pointer"
          >
            {hasPaidAccess ? 'Entrar no aplicativo' : 'Já comprei · Entrar no app'}
          </button>
        </div>
      </footer>
    </div>
  );
};

