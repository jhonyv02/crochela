import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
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
import { SOCIAL_PROOF_SLOTS } from '../data/socialProofSlots';
import { PIECE_SHOWCASE_SLOTS } from '../data/pieceShowcaseSlots';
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

  const deliverables = [
    `${totalRecipes} receitas completas em passo a passo com fotos, lista de fios e medida da agulha`,
    'Botão Ouvir em português para seguir as etapas com as mãos livres (quando o aparelho tiver voz)',
    'Contador de carreiras gigante (+1) na receita e em tela cheia para não errar a contagem',
    'Retomada automática do último passo e do cronômetro exatamente onde você parou',
    'Calculadoras de preço e de novelos para parar de cobrar barato ou faltar fio no meio da peça',
    'Dicionário de pontos com explicação em áudio e tabela de medidas sempre no navegador',
  ];

  const painPoints = [
    'Pausar e voltar vídeo dezenas de vezes com a mão ocupada na agulha.',
    'Levar um susto ou atender alguém e esquecer em qual carreira estava.',
    'Desmanchar metade do tapete por pular ponto ou errar aumento.',
    'Chutar o preço da peça ou comprar novelo a menos e perder o lote da cor.',
  ];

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
                Pare de pausar vídeo com a mão cheia de fio e{' '}
                <mark className="bg-[#FDE68A] text-[#144838] px-2 py-0.5 rounded-md box-decoration-clone">
                  perder a carreira no meio da peça.
                </mark>
              </h1>
            </div>

            {/* Imagens do catálogo entre o título principal e o subtítulo */}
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

            {/* Subtítulo logo abaixo das imagens */}
            <p className="max-w-2xl mx-auto text-sm sm:text-lg text-[#3F4843] leading-relaxed">
              Todo mundo conhece essa dor: você tenta fazer crochê vendo vídeo corrido, volta vinte
              vezes porque o celular apagou, perde a conta quando alguém te chama e acaba
              desmanchando horas de trabalho. Chega de improvisar no papelzinho.
            </p>

            {/* Urgência real baseada em custo e tempo (sem mentiras) */}
            <div className="max-w-2xl mx-auto rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] p-4 space-y-1 text-left">
              <p className="text-sm font-bold text-[#6B420B]">
                Um único novelo custa mais que {displayPriceOrFallback}.
              </p>
              <p className="text-xs sm:text-sm text-[#6B420B]/90 leading-relaxed">
                Cada peça que você desmancha por erro de carreira — ou vende no prejuízo por chutar
                o preço — sai muito mais cara do que organizar tudo agora por{' '}
                <strong className="tabular-nums" data-testid="sales-hero-price">
                  {displayPriceOrFallback}
                </strong>{' '}
                em pagamento único.
              </p>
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
          </div>
        </section>

        {/* 2. Dor real vs. O que você destrava imediatamente */}
        <section className="border-y border-[#E5E2DC] bg-white py-10 sm:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-5 rounded-2xl bg-[#FAFAF8] border border-[#E5E2DC] p-5 sm:p-6 space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
                Por que quem tenta só com vídeo solto trava no meio?
              </h2>
              <ul className="space-y-2.5 text-sm text-[#575D59]">
                {painPoints.map((pain) => (
                  <li key={pain} className="flex items-start gap-2">
                    <X className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pain}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#FAFAF8] border border-[#E5E2DC] p-5 sm:p-6 space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
                O que você destrava imediatamente no navegador:
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#3F4843]">
                {deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1B5E4A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3A. Rolo automático com 20 peças que podem ser criadas usando o sistema */}
        <section
          id="pecas-criadas"
          className="py-10 sm:py-14 bg-[#FAFAF8] overflow-hidden border-b border-[#E5E2DC]"
          aria-label="Galeria de modelos ilustrativos do catálogo"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-6">
            <div className="space-y-1.5">
              <span className="text-xs font-bold tracking-wide text-[#1B5E4A]">
                🧶 CATÁLOGO DE INSPIRAÇÃO
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">
                O que você pode criar usando o nosso sistema
              </h2>
              <p className="text-sm sm:text-base text-[#575D59] max-w-2xl">
                Confira modelos ilustrativos da biblioteca, com passo a passo, gráficos e contadores de carreiras para acompanhar seus projetos.
              </p>
            </div>
          </div>

          <div className="w-full overflow-hidden" data-testid="piece-showcase-marquee">
            <div className="social-proof-marquee-track gap-4 px-4">
              {[...PIECE_SHOWCASE_SLOTS, ...PIECE_SHOWCASE_SLOTS].map((slot, idx) => {
                const isClone = idx >= PIECE_SHOWCASE_SLOTS.length;
                return (
                  <div
                    key={`${slot.id}-${idx}`}
                    aria-hidden={isClone ? 'true' : undefined}
                    data-testid={isClone ? undefined : 'piece-showcase-slot'}
                    className="w-[190px] sm:w-[220px] aspect-[9/14] shrink-0 rounded-2xl border border-[#D8D4CC] bg-white overflow-hidden shadow-xs flex flex-col relative group"
                  >
                    <img
                      src={slot.imageUrl}
                      alt={isClone ? '' : slot.alt}
                      loading="eager"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-10 text-white flex flex-col justify-end">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        {slot.label}
                      </span>
                      <p className="text-xs sm:text-sm font-bold leading-snug truncate">
                        {slot.pieceName}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <RealCrochetGallery />

        {/* 3B. Rolo automático e infinito com 20 provas sociais (depoimentos de clientes) */}
        <section
          id="prova-social"
          className="py-10 sm:py-14 bg-[#F5F3EE] overflow-hidden border-b border-[#E5E2DC]"
          aria-label="Galeria automática de depoimentos de clientes"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-6">
            <div className="space-y-1.5">
              <span className="text-xs font-bold tracking-wide text-[#1B5E4A]">
                ❤️ QUEM USA, RECOMENDA!
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">
                Veja o que nossos clientes estão falando
              </h2>
              <p className="text-sm sm:text-base text-[#575D59] max-w-2xl">
                Pessoas reais, experiências reais. Confira as mensagens de quem já utiliza nosso sistema no dia a dia.
              </p>
            </div>
          </div>

          <div className="w-full overflow-hidden" data-testid="social-proof-marquee">
            <div className="social-proof-marquee-track gap-4 px-4">
              {[...SOCIAL_PROOF_SLOTS, ...SOCIAL_PROOF_SLOTS].map((slot, idx) => {
                const isClone = idx >= SOCIAL_PROOF_SLOTS.length;
                return (
                  <div
                    key={`${slot.id}-${idx}`}
                    aria-hidden={isClone ? 'true' : undefined}
                    data-testid={isClone ? undefined : 'social-proof-slot'}
                    data-slot-number={isClone ? undefined : slot.index}
                    className="w-[220px] sm:w-[250px] aspect-[9/13] shrink-0 rounded-2xl border border-[#D8D4CC] bg-white p-4.5 shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: slot.rating }).map((_, sIdx) => (
                            <span key={sIdx} className="text-xs">★</span>
                          ))}
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#1B5E4A]/10 text-[#1B5E4A] text-[10px] font-bold tabular-nums">
                          Verificado
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#1F2421] leading-relaxed italic line-clamp-5">
                        &ldquo;{slot.message}&rdquo;
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EFECE6] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1F2421] truncate">
                          {slot.clientName}
                        </p>
                        <p className="text-[10px] text-[#575D59] truncate">
                          {slot.clientCity}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-[#1B5E4A] font-semibold shrink-0">
                        #{String(slot.index).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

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

        <SalesBonuses accessPriceCents={effectiveDisplayCents} onCheckout={onNavigateToCheckout} />

        {/* 5. FAQ direto ao ponto */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">
            Perguntas diretas antes de fechar o pedido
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

