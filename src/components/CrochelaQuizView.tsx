import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Gift, LockKeyhole, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import HERO_IMAGE from '../assets/images/hero_crochela_atelier_1795482932587.webp';
import bagImage from '../assets/images/crochet_bag_tote_1795482934827.webp';
import yarnImage from '../assets/images/crochet_baby_blanket_1795482935238.webp';
import basketImage from '../assets/images/crochet_plant_basket_1795484519795.webp';
import coastersImage from '../assets/images/crochet_coaster_set_1795484518546.webp';
import { trackMeta } from '../tracking/browser';
const SalesRecipeDemo = lazy(() => import('./SalesRecipeDemo').then(m => ({ default: m.SalesRecipeDemo })));
import { UTM_KEYS } from '../tracking/shared';
import type { Recipe, RecipeCategory } from '../types/crochet';
import type { PublicCheckoutConfig } from './MercadoPagoBrick';

// Keep checkout implementation and recipe catalogue out of the initial quiz bundle.
const formatBRLFromCents = (amount: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount / 100);

type Profile = 'aprender' | 'organizar' | 'vender';
type Choice = {
  label: string;
  points?: Partial<Record<Profile, number>>;
  categories?: RecipeCategory[];
};

const quizGifts = [
  {
    title: 'Paletas para sua próxima peça',
    cover: '/quiz-presentes/paletas.webp',
    tips: [
      'Bolsa natural: use cru na base, caramelo na alça e verde-oliva nos detalhes.',
      'Peça de verão: use areia na base, coral em uma faixa e off-white no acabamento.',
      'Decoração neutra: combine bege, terracota e creme. Coloque os fios lado a lado sob luz natural antes de começar.',
    ],
  },
  {
    title: 'Guia rápido de fios e agulhas',
    cover: '/quiz-presentes/fios-e-agulhas.webp',
    tips: [
      'Confira na receita o fio e a numeração da agulha. Ao trocar de marca, compare a espessura e a metragem por peso na etiqueta.',
      'Para uma bolsa mais firme, experimente um fio de algodão encorpado. Para uma roupa com caimento, teste um fio mais leve e flexível.',
      'Faça uma amostra com o ponto da receita. Se ela ficar menor que a medida indicada, teste uma agulha maior. Se ficar maior, teste uma menor.',
    ],
  },
  {
    title: 'SOS Crochê',
    cover: '/quiz-presentes/sos-croche.webp',
    tips: [
      'A peça está afinando? Conte os pontos no fim de cada carreira e use marcadores no primeiro e no último ponto para conferir as bordas.',
      'A primeira carreira ficou apertada? Faça a correntinha inicial com uma agulha um pouco maior e volte para a agulha da receita na carreira seguinte.',
      'Um círculo plano está formando ondas ou virando uma cuia? Confira a distribuição dos aumentos na receita. Ondas podem indicar pontos demais e uma cuia pode indicar aumentos insuficientes.',
    ],
  },
];

const giftSteps = [0, 2, 4];
const confettiColors = ['#b91d59', '#eab308', '#338757', '#7b56bd', '#ec749f'];
const confettiPieces = Array.from({ length: 28 }, (_, index) => {
  const angle = index * 2.4;
  const distance = 66 + (index % 6) * 19;
  return {
    backgroundColor: confettiColors[index % confettiColors.length],
    '--confetti-x': `${Math.round(Math.cos(angle) * distance)}px`,
    '--confetti-y': `${Math.round(Math.sin(angle) * distance)}px`,
    '--confetti-spin': `${180 + index * 31}deg`,
  } as CSSProperties;
});

const questionImages = [
  { src: HERO_IMAGE, alt: 'Fios e agulhas em um ateliê de crochê' },
  { src: bagImage, alt: 'Bolsa confeccionada em crochê' },
  { src: yarnImage, alt: 'Manta confeccionada em crochê' },
  { src: basketImage, alt: 'Cesto feito em crochê' },
  { src: coastersImage, alt: 'Porta-copos feitos em crochê' },
];

const questions: { title: string; choices: Choice[] }[] = [
  {
    title: 'Em que fase você está no crochê?',
    choices: [
      { label: 'Quero fazer minha primeira peça', points: { aprender: 3 } },
      { label: 'Já sei alguns pontos e quero praticar mais', points: { aprender: 2, organizar: 1 } },
      { label: 'Já faço peças e quero render mais', points: { organizar: 2 } },
      { label: 'Já faço ou aceito encomendas', points: { vender: 2 } },
    ],
  },
  {
    title: 'Qual peça você faria agora?',
    choices: [
      { label: 'Uma bolsa', categories: ['Bolsas'] },
      { label: 'Um tapete ou peça para a casa', categories: ['Tapetes', 'Decoração', 'Cama, Mesa e Banho'] },
      { label: 'Uma roupa de crochê', categories: ['Vestuário', 'Vestidos', 'Croppeds', 'Blusas e regatas', 'Conjuntos'] },
      { label: 'Um amigurumi', categories: ['Amigurumis'] },
    ],
  },
  {
    title: 'O que mais atrasa suas peças?',
    choices: [
      { label: 'Escolher o fio e entender a receita', points: { aprender: 3 } },
      { label: 'Perder a carreira ou esquecer onde parei', points: { organizar: 3 } },
      { label: 'Ficar procurando as receitas que salvei', points: { organizar: 2 } },
      { label: 'Fazer as contas para cobrar pela peça', points: { vender: 3 } },
    ],
  },
  {
    title: 'O que mais ajudaria na sua próxima peça?',
    choices: [
      { label: 'Uma lista de materiais e o passo a passo por escrito', points: { aprender: 2 } },
      { label: 'Ouvir a etapa enquanto minhas mãos trabalham', points: { organizar: 2 } },
      { label: 'Um contador para retomar do ponto em que parei', points: { organizar: 2 } },
      { label: 'Uma conta que considere material e mão de obra', points: { vender: 2 } },
    ],
  },
  {
    title: 'Qual é sua prioridade agora?',
    choices: [
      { label: 'Começar uma peça que eu consiga terminar', points: { aprender: 5 } },
      { label: 'Manter minhas receitas e meu progresso em ordem', points: { organizar: 5 } },
      { label: 'Definir um preço para minhas peças com mais segurança', points: { vender: 5 } },
    ],
  },
];

const profiles = {
  aprender: {
    title: 'Faça sua próxima peça com um passo a passo',
    tip: 'Comece por um modelo iniciante. Separe os materiais e leia a primeira etapa antes de pegar a agulha.',
    image: 'passo-a-passo',
    features: ['Receitas por nível e tipo de peça', 'Lista de materiais e orientação por etapas', 'Leitura em áudio, conforme a voz disponível no aparelho'],
  },
  organizar: {
    title: 'Retome suas peças de onde parou',
    tip: 'Escolha uma receita para seguir nesta semana. Ao fazer uma pausa, registre a última carreira que concluiu.',
    image: 'contador',
    features: ['Contador de carreiras na receita', 'Progresso e cronômetro da peça', 'Biblioteca com busca e receitas favoritas'],
  },
  vender: {
    title: 'Calcule o valor da sua próxima peça',
    tip: 'Antes de passar um orçamento, some fio, ferragens e embalagem. Registre as horas trabalhadas para incluir sua mão de obra.',
    image: 'calculadora',
    features: ['Calculadora com custos e horas trabalhadas', 'Estimativa de materiais antes de começar', 'Cronômetro para acompanhar o tempo da peça'],
  },
};

function getProfile(answers: Choice[]): Profile {
  const scores = { aprender: 0, organizar: 0, vender: 0 };
  for (const answer of answers) {
    scores.aprender += answer.points?.aprender ?? 0;
    scores.organizar += answer.points?.organizar ?? 0;
    scores.vender += answer.points?.vender ?? 0;
  }
  const priority = answers.at(-1)?.points;
  const options: Profile[] = ['aprender', 'organizar', 'vender'];
  return options.reduce((best, current) =>
    scores[current] > scores[best] ||
    (scores[current] === scores[best] && (priority?.[current] ?? 0) > (priority?.[best] ?? 0))
      ? current
      : best
  );
}

function funnelHref(path: string) {
  const source = new URLSearchParams(window.location.search);
  const target = new URL(path, window.location.origin);
  for (const key of [...UTM_KEYS, 'fbclid']) {
    const value = source.get(key);
    if (value && value.length <= (key === 'fbclid' ? 500 : 200)) target.searchParams.set(key, value);
  }
  return target.pathname + target.search + target.hash;
}

function ButtonShine({ lightSurface = false, delay = 0 }: { lightSurface?: boolean; delay?: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden rounded-xl motion-safe:block">
      <span
        style={{ animationDelay: `${delay}ms` }}
        className={`absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] bg-linear-to-r from-transparent to-transparent animate-[crochela-checkout-shine_2.8s_ease-in-out_infinite] ${lightSurface ? 'via-[#eaa3c0]/45' : 'via-white/40'}`}
      />
    </span>
  );
}

export function CrochelaQuizView({ onOpenPrivacy, initialStarted = false, initialSound = true }: { onOpenPrivacy: () => void; initialStarted?: boolean; initialSound?: boolean }) {
  const [step, setStep] = useState(initialStarted ? 0 : -1);
  const [progress, setProgress] = useState(0);
  const [giftIndex, setGiftIndex] = useState<number | null>(null);
  const openedGifts = useRef(new Set<number>());
  const [sound, setSound] = useState(initialSound);
  const audio = useRef<AudioContext | null>(null);
  const [answers, setAnswers] = useState<Choice[]>([]);
  const [price, setPrice] = useState<number | null>(null);
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [recipeLoadFailed, setRecipeLoadFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);
  const started = useRef(initialStarted);
  const completed = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const intro = step === -1;
  const loading = step === questions.length;
  const showResult = step > questions.length;
  const question = questions[step];
  const photo = questionImages[step];
  const activeGift = giftIndex === null ? null : quizGifts[giftIndex];
  const result = profiles[getProfile(answers)];
  const categories = answers[1]?.categories;
  const matchingRecipes = showResult && categories && recipes ? recipes.filter(recipe =>
    categories.includes(recipe.category) ||
    (categories.includes('Bolsas') && recipe.title.startsWith('Bolsa '))
  ) : [];
  const featuredRecipe = matchingRecipes.find(recipe => recipe.difficulty === 'Iniciante') ?? matchingRecipes[0];
  const demoRecipe = featuredRecipe ?? recipes?.[0];
  const shouldLoadRecipes = loading || showResult;
  const shouldLoadPrice = step >= 0;

  // Fetch the large catalogue only when the result is imminent, never during early questions.
  useEffect(() => {
    if (!shouldLoadRecipes || recipes) return;
    let active = true;
    setRecipeLoadFailed(false);
    void import('../data/recipes').then(module => {
      if (active) setRecipes(module.RECIPES);
    }).catch(() => { if (active) setRecipeLoadFailed(true); });
    return () => { active = false; };
  }, [shouldLoadRecipes, showResult, recipes, retryCount]);

  useEffect(() => {
    if (!shouldLoadPrice || price !== null) return;
    const request = new AbortController();
    void fetch('/api/checkout/config', { cache: 'no-store', signal: request.signal }).then(async response => {
      if (!response.ok) return;
      const config: PublicCheckoutConfig = await response.json();
      const amount = config.amountCents ?? config.displayAmountCents;
      if (config.priceSource !== 'invalid' && typeof amount === 'number' && amount > 0) setPrice(amount);
    }).catch(() => {});
    return () => request.abort();
  }, [shouldLoadPrice, showResult, price]);

  useEffect(() => {
    if (started.current) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [step, giftIndex]);

  useEffect(() => {
    const upcomingGift = quizGifts[giftSteps.indexOf(step)];
    if (!upcomingGift) return;
    const cover = new Image();
    cover.fetchPriority = 'low';
    cover.src = upcomingGift.cover;
  }, [step]);

  useEffect(() => {
    if (step < 0 || step >= questions.length - 1) return;
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
    if (connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType ?? '')) return;
    const next = questionImages[step + 1];
    if (!next) return;
    const timer = window.setTimeout(() => {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = next.src;
    }, 350);
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => () => { void audio.current?.close().catch(() => {}); }, []);

  useEffect(() => {
    if (!loading) return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const value = Math.min(100, Math.round((performance.now() - start) / 1100 * 100));
      setProgress(value);
      if (value < 100) return;
      window.clearInterval(timer);
      if (!completed.current) {
        completed.current = true;
        trackMeta('QuizComplete', {}, undefined, true);
      }
      setStep(questions.length + 1);
    }, 75);
    return () => window.clearInterval(timer);
  }, [loading]);

  function playStepSound(pop = false) {
    if (!sound || !window.AudioContext) return;
    try {
      const context = audio.current ??= new AudioContext();
      void context.resume().then(() => {
        if (pop) {
          const buffer = context.createBuffer(1, Math.round(context.sampleRate * 0.18), context.sampleRate);
          const samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++) {
            samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (samples.length * 0.14));
          }
          const burst = context.createBufferSource();
          const gain = context.createGain();
          burst.buffer = buffer;
          gain.gain.value = 0.23;
          burst.connect(gain).connect(context.destination);
          burst.start();
          return;
        }
        const tone = context.createOscillator();
        const volume = context.createGain();
        const now = context.currentTime;
        tone.frequency.setValueAtTime(550, now);
        tone.frequency.exponentialRampToValueAtTime(760, now + 0.09);
        volume.gain.setValueAtTime(0.0001, now);
        volume.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
        volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        tone.connect(volume).connect(context.destination);
        tone.start(now);
        tone.stop(now + 0.15);
      }).catch(() => {});
    } catch {
      // The quiz also works on browsers without audio playback.
    }
  }

  function start() {
    playStepSound();
    if (!started.current) {
      started.current = true;
      trackMeta('QuizStart', {}, undefined, true);
    }
    setStep(0);
  }

  function select(choice: Choice) {
    const unlocked = giftSteps.indexOf(step);
    const revealGift = unlocked !== -1 && !openedGifts.current.has(unlocked);
    playStepSound(revealGift);
    setAnswers(previous => {
      const updated = [...previous];
      updated[step] = choice;
      return updated;
    });
    if (revealGift) {
      openedGifts.current.add(unlocked);
      setGiftIndex(unlocked);
      return;
    }
    nextQuestion();
  }

  function nextQuestion() {
    setGiftIndex(null);
    if (step === questions.length - 1) setProgress(0);
    setStep(step + 1);
  }

  function restart() {
    openedGifts.current.clear();
    setAnswers([]);
    setVideoOpen(false);
    setStep(-1);
  }

  return (
    <div className="min-h-screen bg-[#fff8fa] text-[#35152e]">
      <style>{`
        @keyframes crochela-checkout-shine {
          0%, 12% { transform: translateX(-150%) skewX(-20deg); }
          62%, 100% { transform: translateX(460%) skewX(-20deg); }
        }
      `}</style>
      <header className="border-b border-[#edd0dc] bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-8">
          <a href={funnelHref('/')} className="font-display text-xl font-bold text-[#a71951]">Crochela</a>
          <button type="button" aria-pressed={sound} onClick={() => setSound(value => !value)} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-[#8e194b] hover:bg-[#fff0f5]">
            {sound ? <Volume2 aria-hidden="true" className="size-4" /> : <VolumeX aria-hidden="true" className="size-4" />}
            Som do quiz
          </button>
        </div>
      </header>

      {intro ? (
        <main className="mx-auto max-w-lg px-4 py-7 sm:py-11">
          <section className="rounded-3xl border border-[#edd0dc] bg-white p-5 text-center shadow-sm sm:p-7">
            <img src={HERO_IMAGE} alt="Fios e peças de crochê em um ateliê" width={448} height={240} fetchPriority="high" decoding="async" className="aspect-[2/1] w-full rounded-2xl object-cover" />
            <h1 ref={heading} tabIndex={-1} className="mt-5 font-display text-3xl font-bold leading-tight focus:outline-none">Descubra seu próximo passo no crochê</h1>
            <p className="mt-3 leading-relaxed text-[#604858]">Responda 5 perguntas rápidas e veja como a Crochela pode ajudar você na sua próxima peça.</p>
            <button type="button" onClick={start} className="relative mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 font-bold text-white hover:bg-[#a2174c]">
              <ButtonShine />
              <span className="relative">Começar o quiz</span><ArrowRight aria-hidden="true" className="relative size-5" />
            </button>
          </section>
        </main>
      ) : activeGift ? (
        <main className="mx-auto max-w-lg px-4 py-7 sm:py-11">
          <style>{`
            @keyframes crochela-gift-pop {
              0% { transform: scale(.55) rotate(-13deg); opacity: .4; }
              55% { transform: scale(1.23) rotate(7deg); opacity: 1; }
              100% { transform: scale(1) rotate(0); }
            }
            @keyframes crochela-gift-float {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-6px); }
            }
            @keyframes crochela-confetti-burst {
              0% { transform: translate(0, 0) scale(.4); opacity: 0; }
              12% { opacity: 1; }
              78% { opacity: .85; }
              100% { transform: translate(var(--confetti-x), var(--confetti-y)) rotate(var(--confetti-spin)); opacity: 0; }
            }
          `}</style>
          <section aria-labelledby="unlocked-gift-title" className="relative isolate overflow-hidden rounded-3xl border border-[#edc8d8] bg-white px-5 py-7 text-center shadow-sm sm:p-8">
            <div className="relative mx-auto mb-5 aspect-square w-[min(68vw,16rem)]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 motion-reduce:hidden">
                {confettiPieces.map((style, index) => (
                  <span key={index} style={style} className="absolute left-1/2 top-1/2 h-2.5 w-1.5 rounded-[2px] opacity-0 animate-[crochela-confetti-burst_950ms_ease-out_both]" />
                ))}
              </div>
              <div className="relative h-full motion-safe:animate-[crochela-gift-pop_520ms_ease-out_both]">
                <img
                  src={activeGift.cover}
                  alt=""
                  width={560}
                  height={560}
                  decoding="async"
                  className="h-full w-full object-contain motion-safe:animate-[crochela-gift-float_2s_ease-in-out_520ms_2]"
                />
              </div>
            </div>
            <p className="text-sm font-bold text-[#8e194b]">Conquista desbloqueada · Presente {(giftIndex ?? 0) + 1} de {quizGifts.length}</p>
            <h1 ref={heading} tabIndex={-1} id="unlocked-gift-title" className="mt-2 font-display text-2xl font-bold focus:outline-none">{activeGift.title}</h1>
            <p className="mt-3 text-sm text-[#604858]">Este presente fica disponível no seu resultado.</p>
            <button type="button" onClick={nextQuestion} className="relative mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 font-bold text-white hover:bg-[#a2174c]">
              <ButtonShine />
              <span className="relative">Pegar meu presente e continuar o quiz</span>
              <ArrowRight aria-hidden="true" className="relative size-5" />
            </button>
          </section>
        </main>
      ) : loading ? (
        <main className="mx-auto flex min-h-[60svh] max-w-lg flex-col justify-center px-4 py-7">
          <div className="mb-2 flex items-center justify-between text-sm font-bold text-[#8e194b]">
            <h1 ref={heading} tabIndex={-1} className="focus:outline-none">Carregando...</h1>
            <span aria-hidden="true">{progress}%</span>
          </div>
          <progress aria-label="Preparando sua indicação" max={100} value={progress} className="h-3 w-full overflow-hidden rounded-full bg-[#f8e4ed] [&::-moz-progress-bar]:bg-[#b91d59] [&::-webkit-progress-bar]:bg-[#f8e4ed] [&::-webkit-progress-value]:bg-[#b91d59]" />
          <p className="mt-3 text-center text-[#604858]">Estamos preparando sua indicação.</p>
        </main>
      ) : question ? (
        <main className="mx-auto grid max-w-5xl gap-6 px-4 py-7 sm:px-8 sm:py-11 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="min-w-0 rounded-3xl border border-[#edd0dc] bg-white px-5 py-6 shadow-sm sm:p-8" aria-labelledby="quiz-intro">
            <h1 id="quiz-intro" className="font-display text-[28px] font-bold leading-tight sm:text-4xl">Seu próximo passo no crochê</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#604858] sm:text-base">Responda 5 perguntas rápidas e descubra como a Crochela pode ajudar na sua próxima peça. Sem cadastro.</p>
            <div className="mb-5 mt-6">
              <p className="mb-2 text-sm font-semibold text-[#8e194b]">Pergunta {step + 1} de {questions.length}</p>
              <progress
                aria-label="Progresso do quiz"
                value={step + 1}
                max={questions.length}
                className="block h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#b91d59] [&::-webkit-progress-bar]:bg-[#f8e4ed] [&::-webkit-progress-value]:bg-[#b91d59]"
              />
            </div>
            <h2 ref={heading} tabIndex={-1} id="quiz-question" className="font-display text-xl font-bold leading-snug focus:outline-none sm:text-2xl">{question.title}</h2>
            <div className="mt-4 grid gap-2.5" role="group" aria-labelledby="quiz-question">
              {question.choices.map((choice, index) => (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => select(choice)}
                  className="relative flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#e8ccd9] bg-[#fffafd] px-4 py-3 text-left text-sm font-semibold text-[#51354a] hover:border-[#b91d59] hover:bg-[#fce9f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b91d59] sm:text-base"
                >
                  <ButtonShine lightSurface delay={index * 180} />
                  <span className="relative">{choice.label}</span><ArrowRight aria-hidden="true" className="relative size-4 shrink-0 text-[#a71951]" />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setStep(step - 1)} className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-[#8e194b]">
              <ArrowLeft aria-hidden="true" className="size-4" />Voltar
            </button>
          </section>
          <img src={photo.src} alt={photo.alt} width={448} height={540} decoding="async" fetchPriority="auto" className="order-first h-40 w-full rounded-3xl object-cover lg:order-last lg:h-full lg:max-h-[620px]" />
        </main>
      ) : (
        <main className="mx-auto max-w-5xl px-4 py-7 sm:px-8 sm:py-11">
          <div className="grid items-start gap-6 rounded-3xl border border-[#edd0dc] bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-[1fr_300px]">
            <section aria-labelledby="quiz-result">
              <p className="mb-2 text-sm font-bold text-[#8e194b]">Nossa indicação para você é o aplicativo Crochela</p>
              <h1 ref={heading} tabIndex={-1} id="quiz-result" className="font-display text-[30px] font-bold leading-tight focus:outline-none sm:text-4xl">{result.title}</h1>
              <p className="mt-3 text-base leading-relaxed text-[#604858]">{result.tip}</p>

              <section aria-labelledby="quiz-gifts" className="mt-5 rounded-2xl border border-[#edc8d8] bg-[#fff3f8] p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f6dae7] text-[#8e194b]">
                    <Gift aria-hidden="true" className="size-6" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#8e194b]">Conquista desbloqueada</p>
                    <h2 id="quiz-gifts" className="font-display text-xl font-bold">Você ganhou 3 presentes!</h2>
                  </div>
                </div>
                <div className="mt-4 grid gap-2">
                  {quizGifts.map(({ title, cover, tips }) => (
                    <details key={title} className="group rounded-xl border border-[#edd0dc] bg-white px-3 py-2">
                      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-[#b91d59] [&::-webkit-details-marker]:hidden">
                        <img src={cover} alt="" width={84} height={84} loading="lazy" decoding="async" className="size-[68px] shrink-0 object-contain sm:size-[84px]" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold leading-snug">{title}</span>
                          <span className="mt-1 block text-xs font-semibold text-[#8e194b]">
                            <span className="group-open:hidden">Abrir presente</span>
                            <span className="hidden group-open:inline">Fechar presente</span>
                          </span>
                        </span>
                        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-[#8e194b] group-open:rotate-180" />
                      </summary>
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#604858]">
                        {tips.map(tip => <li key={tip}>{tip}</li>)}
                      </ul>
                    </details>
                  ))}
                </div>
              </section>

              <a
                href={funnelHref('/checkout')}
                onClick={() => trackMeta('QuizCheckoutClick', {}, undefined, true)}
                className="relative mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 text-center font-bold text-white hover:bg-[#a2174c] sm:w-auto"
              >
                <span aria-hidden="true" className="pointer-events-none absolute -inset-1 rounded-[14px] shadow-[0_0_16px_rgba(185,29,89,0.55)] motion-safe:animate-pulse" />
                <ButtonShine />
                <span className="relative">{price === null ? 'Comprar acesso à Crochela' : `Quero acesso por ${formatBRLFromCents(price)}`}</span>
                <ArrowRight aria-hidden="true" className="relative size-5 shrink-0" />
              </a>

              <p className="mt-2 flex items-center gap-1.5 text-sm text-[#604858]">
                <LockKeyhole aria-hidden="true" className="size-4" />Pagamento único pelo Mercado Pago
              </p>

              {featuredRecipe && (
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#edd0dc] bg-[#fff8fa] p-3">
                  <img src={featuredRecipe.imageUrl} alt="" width={64} height={64} decoding="async" className="size-16 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#8e194b]">Receita sugerida no app</p>
                    <p className="mt-1 text-sm font-bold leading-snug">{featuredRecipe.title}</p>
                    <p className="mt-1 text-xs text-[#604858]">{featuredRecipe.difficulty}</p>
                  </div>
                </div>
              )}

              <h2 className="mt-6 font-display text-xl font-bold">O que ajuda nesse caminho</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#604858] sm:text-base">
                {result.features.map(feature => (
                  <li key={feature} className="flex gap-2">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#48634E]" />{feature}
                  </li>
                ))}
              </ul>

              <div className="mt-5 lg:hidden">
                <img src={`/telas-app/${result.image}.webp`} alt="Tela da Crochela mostrando o recurso recomendado" width={480} height={888} loading="lazy" decoding="async" className="mx-auto w-full max-w-[200px] rounded-2xl border border-[#edd0dc]" />
              </div>
              <div className="mt-5">
                {demoRecipe ? <Suspense fallback={<p className="text-sm text-[#604858]" role="status">Preparando a demonstração…</p>}><SalesRecipeDemo key={demoRecipe.id} recipe={demoRecipe} /></Suspense> : recipeLoadFailed ? (
                  <button type="button" onClick={() => setRetryCount(n => n + 1)} className="text-sm font-semibold text-[#8e194b] underline">Tentar carregar a demonstração novamente</button>
                ) : <p className="text-sm text-[#604858]" role="status">Preparando a receita de demonstração…</p>}
              </div>
              <details onToggle={e => setVideoOpen(e.currentTarget.open)} className="mt-4 rounded-xl border border-[#edd0dc] p-3">
                <summary className="cursor-pointer font-semibold text-[#8e194b]">Ver o aplicativo funcionando em vídeo</summary>
                {videoOpen && <video controls playsInline preload="none" poster="/demonstracao/crochela.webp" className="mx-auto mt-3 w-full max-w-[260px] rounded-xl bg-[#35152e]" aria-label="Demonstração da Crochela">
                  <source src="/demonstracao/crochela.mp4" type="video/mp4" />
                  <a href="/demonstracao/crochela.mp4">Abrir demonstração</a>
                </video>}
              </details>
              <div className="mt-5 rounded-xl border border-[#edd0dc] bg-[#fff8fa] p-4">
                <h2 className="font-bold">O que você recebe ao comprar</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#604858]">Acesso à Crochela com {recipes ? `${recipes.length} receitas` : 'receitas'} e ferramentas de crochê no celular, tablet ou computador. É um aplicativo digital, não uma peça pronta.</p>
                <p className="mt-2 text-sm font-semibold text-[#8e194b]">Pagamento único · Sem mensalidade</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-[#8e194b]">
                <a href={funnelHref('/#por-dentro')} className="py-2 underline">Ver o aplicativo por dentro</a>
                <button type="button" onClick={restart} className="inline-flex cursor-pointer items-center gap-1 py-2">
                  <RotateCcw aria-hidden="true" className="size-4" />Refazer o quiz
                </button>
              </div>
            </section>
            <img
              src={`/telas-app/${result.image}.webp`}
              alt="Tela da Crochela no celular mostrando o recurso recomendado"
              width={480}
              height={888}
              loading="lazy"
              decoding="async"
              className="mx-auto hidden w-full max-w-[270px] rounded-2xl border border-[#edd0dc] lg:block"
            />
          </div>
        </main>
      )}

      <footer className="mx-auto max-w-5xl px-4 pb-6 text-center sm:px-8">
        <button type="button" onClick={onOpenPrivacy} className="min-h-11 cursor-pointer text-xs text-[#604858] underline underline-offset-2">
          Preferências de privacidade
        </button>
      </footer>
    </div>
  );
}
