import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MessageSquareHeart,
  Play,
  Plus,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { HERO_IMAGE, RECIPES } from '../data/recipes';
import { SalesBenefitBand } from './SalesBenefitBand';
import { SalesCatalogMarquee } from './SalesCatalogMarquee';
import { SalesFashionMarquee } from './SalesFashionMarquee';
import { RealCrochetGallery } from './RealCrochetGallery';
import { SalesBonuses } from './SalesBonuses';
import { useSpeechReader } from '../hooks/useSpeechReader';
import { formatTimeMinutes } from '../utils/crochetLogic';
import {
  formatBRLFromCents,
  MercadoPagoBrick,
  type PublicCheckoutConfig,
} from './MercadoPagoBrick';

interface SalesPageViewProps {
  onBackToApp: () => void;
  onNavigateToCheckout: () => void;
  isAuthenticated?: boolean;
  hasPaidAccess?: boolean;
}

const INITIAL_PREVIEW_CENTS = 1490;

const FASHION_SETS = RECIPES.filter(recipe => recipe.category === 'Conjuntos');
const BEACH_PIECES = RECIPES.filter(recipe => recipe.category === 'Saias de praia');

export const SalesPageView: React.FC<SalesPageViewProps> = ({
  onBackToApp,
  onNavigateToCheckout,
  isAuthenticated = false,
  hasPaidAccess = false,
}) => {
  const [config, setConfig] = useState<PublicCheckoutConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Estado 100% isolado da demonstração interativa na página de vendas (não altera localStorage do app)
  const [demoStepIndex, setDemoStepIndex] = useState<number>(0);
  const [demoRows, setDemoRows] = useState<number>(0);
  const {
    speakingId,
    voiceUnavailableNotice,
    clearVoiceNotice,
    speak,
    stop: stopSpeech,
  } = useSpeechReader();

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const loadConfig = useCallback(async () => {
    setConfigLoading(true);
    setConfigError(null);
    try {
      const res = await fetch('/api/checkout/config', { cache: 'no-store' });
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
  const sampleRecipe = RECIPES[0];
  const demoSteps = sampleRecipe ? sampleRecipe.steps.slice(0, 2) : [];
  const activeDemoStep = demoSteps[demoStepIndex] ?? demoSteps[0];
  const isSpeakingDemo = Boolean(
    activeDemoStep && speakingId === `demo-step-${activeDemoStep.number}`
  );
  const showcaseThumbs = RECIPES.slice(1, 4);

  // Quando o servidor configurar preço real (amountCents), ele sempre prevalece sobre o preview inicial (R$ 14,90)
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

  const handleDemoStepChange = (nextIndex: number) => {
    const safeIndex = Math.max(0, Math.min(nextIndex, Math.max(0, demoSteps.length - 1)));
    if (speakingId) {
      stopSpeech();
    }
    clearVoiceNotice();
    setDemoStepIndex(safeIndex);
  };

  const handleToggleDemoAudio = () => {
    if (!activeDemoStep) return;
    const audioId = `demo-step-${activeDemoStep.number}`;
    if (speakingId === audioId) {
      stopSpeech();
      return;
    }
    const text = `Passo ${activeDemoStep.number}: ${activeDemoStep.title}. ${activeDemoStep.instruction}`;
    speak(audioId, text);
  };

  const handleResetDemo = () => {
    stopSpeech();
    clearVoiceNotice();
    setDemoStepIndex(0);
    setDemoRows(0);
  };

  const faqs = [
    {
      question: 'Tem mensalidade escondida depois que eu pagar?',
      answer:
        'Não. É pagamento único em reais (BRL), sem renovação automática e sem cobrança surpresa no cartão.',
    },
    {
      question: 'Quais formas de pagamento estão abertas no formulário?',
      answer:
        'Você escolhe direto no formulário oficial do Mercado Pago nesta página: Pix (QR Code e Copia e Cola), cartão de crédito ou cartão de débito virtual CAIXA.',
    },
    {
      question: 'Meus dados do cartão ficam guardados neste site?',
      answer:
        'Não. Os campos do cartão rodam direto nos cofres do Mercado Pago (tokenização oficial). Nenhum número de cartão ou código de segurança passa ou fica salvo neste servidor.',
    },
    {
      question: 'Preciso baixar aplicativo pesado ou esperar entrega?',
      answer:
        'Não. Tudo roda direto no navegador do celular, tablet ou computador — sem instalar nada da loja e sem frete.',
    },
    {
      question: 'A leitura em voz alta funciona em qualquer celular?',
      answer:
        'Ela usa a voz em português instalada no próprio navegador/aparelho. Se o seu aparelho não tiver voz configurada, o sistema avisa na hora e todo o passo a passo segue normal na tela.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1F2421]">
      {/* Cabeçalho enxuto focado em conversão e confiança */}
      <header className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E5E2DC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3">
          <span className="font-display text-lg sm:text-xl font-bold text-[#1B5E4A] whitespace-nowrap shrink-0">
            Crochela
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
              className="min-h-[40px] px-3 sm:px-4 py-2 rounded-xl bg-[#1B5E4A] text-white text-xs sm:text-sm font-semibold hover:bg-[#144838] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Pagar {displayPriceOrFallback}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. Topo organizado: Título principal -> Imagens -> Subtítulo -> Urgência e Ações */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-10 sm:pt-10 sm:pb-14">
          <div className="space-y-6 text-center">
            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-semibold text-[#1B5E4A] tabular-nums">
                {totalRecipes} receitas cadastradas · Pagamento único · Sem mensalidade
              </p>

              <h1 className="font-display text-[28px] sm:text-[42px] font-bold text-[#1F2421] leading-[1.15] tracking-tight text-balance">
                Aprenda crochê no seu ritmo com{' '}
                <mark className="bg-[#FDE68A] text-[#144838] px-2 py-0.5 rounded-md box-decoration-clone">
                  receitas, áudios e contador de carreiras.
                </mark>
              </h1>
            </div>

            <p className="max-w-2xl mx-auto text-sm sm:text-lg text-[#3F4843] leading-relaxed">Acompanhe seus projetos passo a passo, sem depender de pausar vídeos o tempo todo. Tudo no seu celular, tablet ou computador.</p>
            {/* Apresentação visual do produto */}
            <div className="max-w-3xl mx-auto rounded-3xl overflow-hidden border border-[#E5E2DC] bg-white shadow-sm text-left">
              <img
                src={HERO_IMAGE}
                alt="Peças de crochê artesanais e novelos naturais da Crochela"
                className="w-full aspect-[16/9] max-h-[400px] object-cover"
              />
              <div className="p-3.5 sm:p-4 grid grid-cols-3 gap-2.5 sm:gap-3 bg-white border-t border-[#EFECE6]">
                {showcaseThumbs.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full aspect-square object-cover rounded-xl border border-[#E5E2DC]"
                    />
                    <p className="text-xs font-medium text-[#575D59] line-clamp-1">
                      {item.category}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
              {[[String(totalRecipes),'Receitas'],['Áudio','Passo a passo'],['+1','Contador'],[displayPriceOrFallback,'Pagamento único']].map(([value,label])=><div key={label} className="rounded-xl bg-white border border-[#E5E2DC] p-3 shadow-sm"><p className="font-bold text-[#1B5E4A] text-lg" data-testid={label==='Pagamento único'?'sales-hero-price':undefined}>{value}</p><p className="text-xs text-[#575D59]">{label}</p></div>)}
            </div>
            <div className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={onNavigateToCheckout}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm sm:text-base font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 flex-1 cursor-pointer shadow-sm"
              >
                <span>Quero liberar agora por {displayPriceOrFallback}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('demo-receita')}
                className="min-h-[48px] px-4 py-3 rounded-xl border border-[#1B5E4A]/35 bg-white text-[#1B5E4A] text-sm font-semibold hover:bg-[#F1EFEA] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Testar uma receita</span>
              </button>
            </div>
            <button type="button" onClick={()=>scrollToSection('pecas-criadas')} className="mx-auto flex flex-col items-center gap-1 text-[#1B5E4A] font-bold uppercase tracking-widest text-xs sm:text-sm">Role a tela e veja mais<ChevronDown className="w-7 h-7 motion-safe:animate-bounce" aria-hidden="true"/></button>
          </div>
        </section>

        <SalesBenefitBand />
        <SalesCatalogMarquee />
        <SalesFashionMarquee id="conjuntos-croche" label="Conjuntos de verão" title={`${FASHION_SETS.length} conjuntos de crochê para criar`} description="Combine croppeds, blusas, saias, shorts e pantalonas. Explore os modelos e aprenda a confeccionar as duas peças com as receitas do aplicativo." recipes={FASHION_SETS} reverse />
        <SalesFashionMarquee id="moda-praia-croche" label="Moda praia" title={`${BEACH_PIECES.length} saias de praia para o verão`} description="Pareôs, saias longas, modelos curtos, franjas e pontos rendados. Escolha seu próximo projeto de verão." recipes={BEACH_PIECES} />
        <SalesBenefitBand />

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
        <SalesBenefitBand />
        {/* 4. Demonstração interativa isolada de uma receita real */}
        {sampleRecipe && activeDemoStep && (
          <section
            id="demo-receita"
            className="py-10 sm:py-14 bg-white border-b border-[#E5E2DC]"
            aria-label="Demonstração interativa de receita"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-[#1B5E4A]">
                    Não acredite só no texto — teste na prática
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">
                    Experimente o passo a passo antes de pagar
                  </h2>
                </div>
                <p className="text-xs text-[#575D59]">
                  Demonstração isolada nesta página · Não altera seu progresso salvo no app
                </p>
              </div>

              <div
                className="bg-white rounded-3xl border border-[#E5E2DC] overflow-hidden grid grid-cols-1 md:grid-cols-12"
                data-testid="interactive-recipe-demo"
              >
                <div className="md:col-span-5 bg-[#F1EFEA] flex flex-col">
                  <img
                    src={sampleRecipe.imageUrl}
                    alt={sampleRecipe.title}
                    loading="lazy"
                    className="w-full h-56 md:h-64 object-cover"
                  />
                  <div className="p-4 sm:p-5 space-y-2 border-t border-[#E5E2DC] bg-white/80 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#575D59]">
                      <span className="font-semibold text-[#1F2421]">{sampleRecipe.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sampleRecipe.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {formatTimeMinutes(sampleRecipe.estimatedMinutes)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#1F2421]">
                        {sampleRecipe.title}
                      </h3>
                      <p className="text-xs text-[#575D59] mt-1">
                        {sampleRecipe.yarn} · Agulha {sampleRecipe.hookSize}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5 bg-white">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className="font-bold text-[#1B5E4A] tabular-nums"
                        data-testid="demo-step-badge"
                      >
                        Passo {demoStepIndex + 1} de {demoSteps.length}
                      </span>
                      <span className="font-semibold text-[#575D59]">
                        {activeDemoStep.rowsRange}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[#E5E2DC] bg-[#FAFAF8] p-4 sm:p-5 space-y-2">
                      <h4 className="text-base sm:text-lg font-bold text-[#1F2421]">
                        {activeDemoStep.title}
                      </h4>
                      <p className="text-sm sm:text-base text-[#1F2421] leading-relaxed">
                        {activeDemoStep.instruction}
                      </p>
                    </div>

                    {voiceUnavailableNotice && (
                      <div
                        className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E] flex items-start gap-2"
                        role="status"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{voiceUnavailableNotice}</span>
                      </div>
                    )}
                  </div>

                  {/* Controles grandes pensados para uso com uma mão */}
                  <div className="space-y-3 pt-2 border-t border-[#EFECE6]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleToggleDemoAudio}
                        data-testid="demo-listen-button"
                        className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                          isSpeakingDemo
                            ? 'border-[#1B5E4A] bg-[#1B5E4A] text-white'
                            : 'border-[#E5E2DC] bg-[#FAFAF8] text-[#1F2421] hover:bg-[#F1EFEA]'
                        }`}
                      >
                        {isSpeakingDemo ? (
                          <>
                            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                            <span>Parar leitura</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4 text-[#1B5E4A]" aria-hidden="true" />
                            <span>Ouvir passo</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDemoRows((prev) => prev + 1)}
                        data-testid="demo-increment-row"
                        className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>+1 carreira</span>
                        <span
                          className="ml-1 px-2 py-0.5 rounded-md bg-white/20 font-mono text-xs tabular-nums"
                          data-testid="demo-row-count"
                        >
                          {demoRows}
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <button
                          type="button"
                          onClick={() => handleDemoStepChange(demoStepIndex - 1)}
                          disabled={demoStepIndex === 0}
                          data-testid="demo-prev-step"
                          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white text-sm font-semibold text-[#1F2421] hover:bg-[#F1EFEA] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                          <span>Anterior</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDemoStepChange(demoStepIndex + 1)}
                          disabled={demoStepIndex >= demoSteps.length - 1}
                          data-testid="demo-next-step"
                          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white text-sm font-semibold text-[#1F2421] hover:bg-[#F1EFEA] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Próximo passo</span>
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      {(demoRows > 0 || demoStepIndex > 0) && (
                        <button
                          type="button"
                          onClick={handleResetDemo}
                          className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#575D59] hover:text-[#1F2421] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reiniciar</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <SalesBonuses phase="offer" accessPriceCents={effectiveDisplayCents} onCheckout={onNavigateToCheckout} />
        <SalesBenefitBand />
        <RealCrochetGallery />
        <SalesBenefitBand />
        <section id="compra-segura" className="bg-[#F5F3EE] py-10 sm:py-14 px-4">
          <div className="mx-auto max-w-2xl text-center rounded-3xl bg-white border border-[#E5E2DC] p-6 sm:p-9 shadow-sm">
            <Lock className="w-12 h-12 text-[#1B5E4A] mx-auto mb-3" aria-hidden="true"/>
            <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E4A]">Compra e acesso</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">Pagamento único, sem mensalidade</h2>
            <p className="mt-3 text-sm sm:text-base text-[#575D59]">O pagamento é processado pelo Mercado Pago. Após a confirmação, você pode acessar o aplicativo pelo navegador do celular, tablet ou computador.</p>
          </div>
        </section>
        <SalesBenefitBand />
        <section id="sobre-crochela" className="bg-white py-10 sm:py-14 px-4">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E4A]">Conheça a Crochela</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">Seu espaço para criar, aprender e organizar o crochê</h2>
            <p className="mt-3 text-sm sm:text-base text-[#575D59] leading-relaxed">A Crochela nasceu para reunir receitas e ferramentas de apoio à confecção de peças em uma experiência prática. Não é preciso alternar entre vários aplicativos para consultar materiais, contar carreiras ou calcular custos.</p>
          </div>
        </section>
        <SalesBenefitBand />
        {/* 5. FAQ direto ao ponto */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">
            Perguntas frequentes
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={faq.question}
                  className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#1F2421]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#575D59] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#575D59] leading-relaxed border-t border-[#EFECE6] pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={onNavigateToCheckout}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Ir para o checkout seguro ({displayPriceOrFallback})</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
        <section className="bg-[#1B5E4A] text-white py-12 sm:py-16 px-4 text-center">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D8E7DE]">Agora é a sua vez</p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold">Seu próximo projeto começa aqui</h2>
            <p className="mt-3 text-sm sm:text-base text-white/90">Tenha as receitas e ferramentas da Crochela sempre à mão.</p>
            <button type="button" onClick={onNavigateToCheckout} disabled={effectiveDisplayCents === null} className="mt-6 mx-auto w-full sm:w-auto min-h-12 rounded-xl bg-white text-[#1B5E4A] font-bold px-7 py-3 inline-flex justify-center items-center gap-2 disabled:opacity-50">Quero acessar por {displayPriceOrFallback}<ArrowRight className="w-5 h-5" aria-hidden="true"/></button>
            <p className="mt-3 text-xs text-white/80">Pagamento único · Sem renovação automática</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E2DC] bg-white py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#575D59]">
          <span>
            <strong className="font-display text-[#1B5E4A]">Crochela</strong> · {totalRecipes}{' '}
            receitas em passo a passo no navegador
          </span>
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

