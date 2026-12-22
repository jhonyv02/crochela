import { localizeRecipe, localizeDifficulty } from '../data/localizeRecipe';
import { isSpanishLatamQuiz, latamQuizGifts, playConfettiPop } from './LatamQuizGift';
import { language, tr } from '../i18n';
import { paymentMarket, quizInternationalCheckoutHref } from '../paymentMarket';
import { labelLatamPrice, readLatamPriceQuote, resolvePriceCountry, type LatamCheckoutOffer } from '../latamPrice';
import { isVexaLatamRoute, vexaLatamCheckoutUrl } from '../tracking/vexaLatam';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, LockKeyhole, RotateCcw, MessageCircle, Download } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import HERO_IMAGE from '../assets/images/quiz-hero-640.webp';
import { trackMeta } from '../tracking/browser';
import { SalesRecipeDemo } from './SalesRecipeDemo';
import { UTM_KEYS } from '../tracking/shared';
import type { Recipe, RecipeCategory } from '../types/crochet';
import { PlanOffers } from './PlanOffers';
import { PurchaseGuarantee } from './PurchaseGuarantee';
import { BASIC_PRICE_CENTS, planPrice } from '../plans';

// Keep checkout implementation and recipe catalogue out of the initial quiz bundle.
const formatBRLFromCents = (amount: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount / 100);

function QuizWhatsAppSupport() {
  const message = tr("Olá! Vim pelo quiz da Crochela e gostaria de tirar uma dúvida antes de comprar.", "¡Hola! Vengo del cuestionario de Crochela y tengo una duda antes de comprar.");
  const href = 'https://wa.me/5522981383963?text=' + encodeURIComponent(message);
  return (
    <section aria-label={tr("Atendimento Crochela", "Atención de Crochela")} className="mt-5 rounded-2xl border border-[#EBDDE2] bg-[#F7E4E9] px-4 py-4 text-center">
      <h2 className="font-display text-lg font-bold text-[#78374F]">{tr("Ainda tem dúvidas?", "¿Todavía tienes dudas?")}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[#786B72]">{tr("Fale com nossa equipe antes de comprar.", "Habla con nuestro equipo antes de comprar.")}</p>
      <a href={href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#71967C] bg-white px-3 py-2.5 text-sm font-bold text-[#78374F] hover:bg-[#F7E4E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78374F]">
        <MessageCircle aria-hidden="true" className="size-5 shrink-0" />
        {tr("Falar pelo WhatsApp", "Hablar por WhatsApp")}
      </a>
    </section>
  );
}

function QuizResultGift({ gift, pricingGuide = false }: { gift: (typeof latamQuizGifts)[keyof typeof latamQuizGifts]; pricingGuide?: boolean }) {
  const asset = '/quiz-regalos/' + gift.file;
  return (
    <section aria-labelledby="quiz-result-gift-title" className="mt-4 flex items-start gap-3 rounded-2xl border border-[#EBDDE2] bg-[#F7E4E9] px-3 py-3">
      <img src={asset + '.webp'} alt="" width={64} height={64} loading="lazy" decoding="async" className="size-16 shrink-0 rounded-lg object-cover" />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#78374F]">Tu regalo gratis · Sin necesidad de comprar</p>
        <h2 id="quiz-result-gift-title" className="mt-0.5 text-sm font-bold text-[#352A30]">{gift.title}</h2>
        {pricingGuide && <p className="mt-1 text-xs leading-relaxed text-[#786B72]">Una guía gratis para hacer tu primer cálculo.</p>}
        <a href={asset + '.pdf'} download className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-bold text-[#78374F] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2">
          <Download size={16} aria-hidden="true" /> {pricingGuide ? 'Descargar mi guía gratis' : 'Descargar mi regalo gratis'}
        </a>
      </div>
    </section>
  );
}

type Profile = 'aprender' | 'organizar' | 'vender';
type Choice = {
  label: string;
  points?: Partial<Record<Profile, number>>;
  categories?: RecipeCategory[];
  gift?: keyof typeof latamQuizGifts;
};

const questions: { title: string; choices: Choice[] }[] = [
  {
    title: tr("Em que fase você está no crochê?", "¿En qué etapa estás con el crochet?"),
    choices: [
      { label: tr("Quero fazer minha primeira peça", "Quiero tejer mi primera pieza"), points: { aprender: 3 } },
      { label: tr("Já sei alguns pontos e quero praticar mais", "Ya conozco algunos puntos y quiero practicar más"), points: { aprender: 2, organizar: 1 } },
      { label: tr("Já faço peças e quero render mais", "Ya tejo piezas y quiero aprovechar mejor mi tiempo"), points: { organizar: 2 } },
      { label: tr("Já faço ou aceito encomendas", "Ya tejo o acepto pedidos"), points: { vender: 2 } },
    ],
  },
  {
    title: tr("Qual peça você faria agora?", "¿Qué pieza tejerías ahora?"),
    choices: [
      { label: tr("Uma bolsa", "Un bolso"), categories: ['Bolsas'] },
      { label: tr("Um tapete ou peça para a casa", "Una alfombra o pieza para el hogar"), categories: ['Tapetes', 'Decoração', 'Cama, Mesa e Banho'] },
      { label: tr("Uma roupa de crochê", "Una prenda de crochet"), categories: ['Vestuário', 'Vestidos', 'Croppeds', 'Blusas e regatas', 'Conjuntos'] },
      { label: tr("Um amigurumi", "Un amigurumi"), categories: ['Amigurumis'] },
    ],
  },
  {
    title: tr("O que mais atrasa suas peças?", "¿Qué retrasa más tus proyectos?"),
    choices: [
      { label: tr("Escolher o fio e entender a receita", "Elegir el hilo y entender el patrón"), gift: 'hilo', points: { aprender: 3 } },
      { label: tr("Perder a carreira ou esquecer onde parei", "Perder la cuenta de las vueltas u olvidar dónde me quedé"), gift: 'vueltas', points: { organizar: 3 } },
      { label: tr("Ficar procurando as receitas que salvei", "Buscar los patrones que guardé"), gift: 'patrones', points: { organizar: 2 } },
      { label: tr("Fazer as contas para cobrar pela peça", "Calcular cuánto cobrar por la pieza"), gift: 'precios', points: { vender: 3 } },
    ],
  },
  {
    title: tr("O que mais ajudaria na sua próxima peça?", "¿Qué te ayudaría más con tu próxima pieza?"),
    choices: [
      { label: tr("Uma lista de materiais e o passo a passo por escrito", "Una lista de materiales y las instrucciones escritas paso a paso"), points: { aprender: 2 } },
      { label: tr("Ouvir a etapa enquanto minhas mãos trabalham", "Escuchar las instrucciones mientras tejo"), points: { organizar: 2 } },
      { label: tr("Um contador para retomar do ponto em que parei", "Un contador para continuar donde me quedé"), points: { organizar: 2 } },
      { label: tr("Uma conta que considere material e mão de obra", "Un cálculo que incluya materiales y mano de obra"), points: { vender: 2 } },
    ],
  },
  {
    title: tr("Qual é sua prioridade agora?", "¿Cuál es tu prioridad ahora?"),
    choices: [
      { label: tr("Começar uma peça que eu consiga terminar", "Empezar una pieza que pueda terminar"), points: { aprender: 5 } },
      { label: tr("Manter minhas receitas e meu progresso em ordem", "Mantener mis patrones y mi progreso en orden"), points: { organizar: 5 } },
      { label: tr("Definir um preço para minhas peças com mais segurança", "Fijar un precio para mis piezas con mayor confianza"), points: { vender: 5 } },
    ],
  },
];

const profiles = {
  aprender: {
    title: tr("Faça sua próxima peça com um passo a passo", "Teje tu próxima pieza paso a paso"),
    tip: tr("Comece por um modelo iniciante. Separe os materiais e leia a primeira etapa antes de pegar a agulha.", "Empieza con un modelo para principiantes. Prepara los materiales y lee el primer paso antes de tomar la aguja."),
    image: 'passo-a-passo',
    features: [tr("Receitas por nível e tipo de peça", "Patrones por nivel y tipo de pieza"), tr("Lista de materiais e orientação por etapas", "Lista de materiales e instrucciones paso a paso"), tr("Leitura em áudio, conforme a voz disponível no aparelho", "Lectura en audio según la voz disponible en el dispositivo")],
  },
  organizar: {
    title: tr("Retome suas peças de onde parou", "Retoma tus piezas donde las dejaste"),
    tip: tr("Escolha uma receita para seguir nesta semana. Ao fazer uma pausa, registre a última carreira que concluiu.", "Elige un patrón para esta semana. Cuando hagas una pausa, registra la última vuelta que terminaste."),
    image: 'contador',
    features: [tr("Contador de carreiras na receita", "Contador de vueltas en el patrón"), tr("Progresso e cronômetro da peça", "Progreso y cronómetro de la pieza"), tr("Biblioteca com busca e receitas favoritas", "Biblioteca con búsqueda y patrones favoritos")],
  },
  vender: {
    title: tr("Calcule o valor da sua próxima peça", "Calcula el precio de tu próxima pieza"),
    tip: tr("Antes de passar um orçamento, some fio, ferragens e embalagem. Registre as horas trabalhadas para incluir sua mão de obra.", "Antes de dar un presupuesto, suma hilo, accesorios y empaque. Registra las horas trabajadas para incluir la mano de obra."),
    image: 'calculadora',
    features: [tr("Calculadora com custos e horas trabalhadas", "Calculadora de costos y horas trabajadas"), tr("Estimativa de materiais antes de começar", "Estimación de materiales antes de empezar"), tr("Cronômetro para acompanhar o tempo da peça", "Cronómetro para registrar el tiempo de la pieza")],
  },
} as const;


const compactProfiles = {
  aprender: {
    label: 'Aprender',
    title: 'Tu próxima pieza empieza con una sola vuelta',
    summary: 'Te recomendamos empezar con un patrón guiado. Elige lo que te gustaría tejer y sigue cada vuelta, sin tener que adivinar qué viene después.',
    screen: '01-biblioteca-varias-pecas',
    screenAlt: 'Biblioteca de patrones de Crochela en español',
    screenHeight: 959,
  },
  organizar: {
    label: 'Organizar',
    title: 'Vuelve a tejer justo donde te quedaste',
    summary: 'Te recomendamos guardar tu avance en Crochela. Así puedes hacer una pausa y retomar tu pieza sin volver a contar ni buscar el patrón.',
    screen: '03-mis-piezas',
    screenAlt: 'Proyectos guardados en Crochela, en español',
    screenHeight: 770,
  },
  vender: {
    label: 'Vender',
    title: 'No pongas precio a tu crochet a ojo',
    summary: 'Antes de dar tu próximo presupuesto, suma lo que gastaste en hilo, el tiempo que te tomó tejer y los demás costos de la pieza.',
    screen: '04-calculadora',
    screenAlt: 'Calculadora de precios de Crochela en español',
    screenHeight: 850,
  },
} as const;

const resultIntroCopy: Record<Profile, { nickname: string; recommendation: string }> = {
  aprender: { nickname: 'Tejedora curiosa', recommendation: 'Patrón guiado paso a paso' },
  organizar: { nickname: 'Guardiana de las vueltas', recommendation: 'Contador de vueltas' },
  vender: { nickname: 'Tejedora emprendedora', recommendation: 'Calculadora de precios' },
};
const RESULT_INTRO_MS = 2050;

const compactRecipes: Partial<Record<RecipeCategory, string>> = {
  Bolsas: 'bolsa-tote-alca-madeira',
  Tapetes: 'tapete-mandala-folha',
  Vestuário: 'blusa-leve-ponto-grade',
  Amigurumis: 'baleia-fofa-amigurumi',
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
  if (language === 'es' || source.has('lang')) target.searchParams.set('lang', language);
  target.searchParams.set('market', paymentMarket);
  for (const key of [...UTM_KEYS, 'fbclid']) {
    const value = source.get(key);
    if (value && value.length <= (key === 'fbclid' ? 500 : 200)) target.searchParams.set(key, value);
  }
  return target.pathname + target.search + target.hash;
}

type QuizCatalogGallery = {
  title: string;
  label: string;
  portrait?: boolean;
  models: readonly (readonly [id: string, title: string])[];
};

const quizCatalogGalleries: Partial<Record<RecipeCategory, QuizCatalogGallery>> = {
  Bolsas: {
    title: 'Bolsos del catálogo de Crochela',
    label: 'Galería de bolsos de crochet',
    models: [
      ['bolsa-tote-alca-madeira', 'Bolso tote con asa de madera'],
      ['bolsa-02', 'Bolso verde oliva con tapa crema'],
      ['bolsa-03', 'Bolso de mano color terracota'],
      ['bolsa-06', 'Bolso negro con flores'],
      ['bolsa-16', 'Bolso rosa con cadena'],
      ['bolsa-19', 'Bolso azul y crema con motivo floral'],
    ],
  },
  Tapetes: {
    title: 'Alfombras y decoración del catálogo de Crochela',
    label: 'Galería de alfombras y decoración de crochet',
    models: [
      ['tapete-mandala-folha', 'Alfombra mandala de hojas'],
      ['tapete-oval-bicolor-terracota', 'Alfombra ovalada en dos tonos'],
      ['tapete-retangular-simples-porta', 'Tapete rectangular para la entrada'],
      ['capa-almofada-ponto-bolha', 'Funda de cojín con punto burbuja'],
      ['cachepo-suspenso-plantas', 'Macetero colgante'],
      ['cesto-organizador-fio-malha', 'Cesta organizadora de trapillo'],
    ],
  },
  Vestuário: {
    title: 'Prendas del catálogo de Crochela',
    label: 'Galería de prendas de crochet',
    portrait: true,
    models: [
      ['blusa-leve-ponto-grade', 'Blusa ligera de punto calado'],
      ['vestido-035', 'Vestido largo azul con abertura'],
      ['cardiga-quadradinhos-botanico', 'Cárdigan de cuadros botánicos'],
      ['cropped-004', 'Top turquesa de escote cuadrado'],
      ['colete-boho-ponto-abacaxi', 'Chaleco boho en punto piña'],
      ['sueter-listrado-ponto-relevo', 'Suéter a rayas con relieve'],
    ],
  },
  Amigurumis: {
    title: 'Amigurumis del catálogo de Crochela',
    label: 'Galería de amigurumis de crochet',
    models: [
      ['baleia-fofa-amigurumi', 'Ballena de amigurumi'],
      ['ursinho-mel-classico', 'Osito clásico'],
      ['coelhinho-orelhas-longas', 'Conejito de orejas largas'],
      ['polvo-mini-amigurumi-chaves', 'Mini pulpo para llavero'],
    ],
  },
};

function QuizCatalogCarousel({ recipes, gallery }: { recipes: Recipe[]; gallery: QuizCatalogGallery }) {
  const reel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLUListElement>(null);
  const middle = useRef<HTMLUListElement>(null);
  const holdUntil = useRef(0);
  const touching = useRef(false);
  const hovered = useRef(false);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const models = gallery.models.flatMap(([id, title]) => {
    const recipe = recipes.find(item => item.id === id);
    return recipe?.imageUrl ? [{ id, title, image: recipe.imageUrl }] : [];
  });
  const looping = models.length > 1 && !reduceMotion;

  useEffect(() => {
    const track = reel.current;
    const start = first.current;
    const center = middle.current;
    if (!looping || !track || !start || !center) return;
    const width = () => center.offsetLeft - start.offsetLeft;
    if (track.scrollLeft === 0) track.scrollLeft = width();
    let frame = 0;
    let previous = 0;
    let carry = 0;
    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      const elapsed = previous ? Math.min(now - previous, 64) : 0;
      previous = now;
      if (paused || touching.current || hovered.current || now < holdUntil.current || track.matches(':focus-within')) return;
      const cycle = width();
      if (cycle <= 0) return;
      carry += elapsed * 0.034;
      const advance = Math.floor(carry);
      if (advance < 1) return;
      carry -= advance;
      const next = track.scrollLeft + advance;
      track.scrollLeft = cycle + ((next % cycle) + cycle) % cycle;
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (entry.isIntersecting && !paused) frame = requestAnimationFrame(animate);
    });
    observer.observe(track);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [looping, paused]);

  useEffect(() => {
    const release = () => {
      if (!touching.current) return;
      touching.current = false;
      holdUntil.current = performance.now() + 1800;
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);

  if (!models.length) return null;
  const groups = looping ? [0, 1, 2] : [0];
  return (
    <section aria-labelledby="quiz-category-catalog" className="mt-4 min-w-0 rounded-2xl border border-[#EBDDE2] bg-white px-3 py-3">
      <h2 id="quiz-category-catalog" className="font-display text-xl font-bold text-[#78374F]">{gallery.title}</h2>
      <p className="mt-1 text-xs text-[#786B72]">Ideas para tu próxima pieza. Desliza para ver más modelos.</p>
      <div ref={reel} role="region" aria-label={gallery.label} tabIndex={0}
        onPointerEnter={event => { if (event.pointerType === 'mouse') hovered.current = true; }}
        onPointerLeave={() => { hovered.current = false; }}
        onPointerDown={() => { touching.current = true; holdUntil.current = performance.now() + 1800; }}
        onPointerUp={() => { touching.current = false; holdUntil.current = performance.now() + 1800; }}
        onPointerCancel={() => { touching.current = false; holdUntil.current = performance.now() + 1800; }}
        onWheel={() => { holdUntil.current = performance.now() + 1800; }}
        className="relative mt-3 flex min-w-0 overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78374F]">
        {groups.map(group => (
          <ul key={group} ref={group === 0 ? first : group === 1 ? middle : undefined}
            aria-hidden={looping && group !== 1 ? true : undefined} className="flex w-max shrink-0 gap-2.5 pr-2.5">
            {models.map(model => (
              <li key={model.id} className="w-[152px] shrink-0 overflow-hidden rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] sm:w-[176px]">
                <img src={model.image} alt="" width={176} height={176} loading="lazy" decoding="async" draggable={false} className={gallery.portrait ? "aspect-[4/5] w-full bg-[#FFF9F3] object-contain" : "aspect-square w-full object-cover"} />
                <p className="p-2 text-xs font-semibold text-[#352A30]">{model.title}</p>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-xs text-[#786B72]">
        <p>Imágenes de referencia del catálogo.</p>
        {looping && <button type="button" onClick={() => setPaused(value => !value)} className="min-h-9 text-[#78374F] underline underline-offset-2">{paused ? 'Reanudar movimiento' : 'Pausar movimiento'}</button>}
      </div>
    </section>
  );
}

function SpanishScreenGallery() {
  return (
    <ul aria-label="Capturas reales de Crochela en español" tabIndex={0} className="mt-3 flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-3 focus-visible:outline-2 focus-visible:outline-[#78374F]">
      {[
        { image: '01-biblioteca-varias-pecas', label: 'Biblioteca de patrones', height: 959 },
        { image: '02-contador', label: 'Contador de vueltas', height: 820 },
        { image: '03-mis-piezas', label: 'Organiza tus proyectos', height: 770 },
        { image: '04-calculadora', label: 'Calculadora de precios', height: 850 },
      ].map(({ image, label, height }) => (
        <li key={image} className="w-[88%] max-w-[420px] shrink-0 snap-start rounded-2xl border border-[#EBDDE2] bg-[#FFF9F3] p-2">
          <figure>
            <a href={`/telas-app/es/${image}.webp`} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar captura: ${label}`} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-[#78374F]">
              <img src={`/telas-app/es/${image}.webp`} alt={`Captura real de Crochela: ${label}`} width={image === '01-biblioteca-varias-pecas' ? 1067 : 1090} height={height} loading="lazy" decoding="async" className="h-auto w-full rounded-xl border border-[#EBDDE2]" />
            </a>
            <figcaption className="px-1 py-2 text-sm font-bold text-[#352A30]">{label}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function CrochelaQuizView({ onOpenPrivacy, initialSound = true }: { onOpenPrivacy: () => void; initialSound?: boolean }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Choice[]>([]);
  const [showPlans, setShowPlans] = useState(false);
  const [showResultIntro, setShowResultIntro] = useState(false);
  const plansHeading = useRef<HTMLDivElement>(null);
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [checkoutOffer, setCheckoutOffer] = useState<LatamCheckoutOffer | null>(null);
  const [priceCountry, setPriceCountry] = useState<string | null>(() => resolvePriceCountry(typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('country'), null, isVexaLatamRoute()));
  const [geoSource, setGeoSource] = useState<string | null>(null);
  const checkoutProvider = checkoutOffer?.provider;
  const priceQuote = checkoutOffer?.quote ?? null;
  const priceLabel = labelLatamPrice(priceQuote);
  const checkoutHref = typeof window === 'undefined' ? '/api/latam/redirect' : quizInternationalCheckoutHref(checkoutOffer, priceCountry);
  function onInternationalCheckout(event: MouseEvent<HTMLAnchorElement>) {
    if (isVexaLatamRoute()) {
      const quote = priceQuote ? {value: priceQuote.totalCents/100, currency:priceQuote.currency} : undefined;
      event.currentTarget.href = vexaLatamCheckoutUrl(checkoutHref, quote);
    } else { trackMeta('QuizCheckoutClick',{plan:'complete'},undefined,true); }
  }
  const [recipeLoadFailed, setRecipeLoadFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const started = useRef(false);
  const completed = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[step];
  const profile = getProfile(answers);
  const result = profiles[profile];
  const compactResult = compactProfiles[profile];
  const resultIntro = resultIntroCopy[profile];
  const useCompactResult = !question && paymentMarket === 'international' && isSpanishLatamQuiz();
  const categories = answers[1]?.categories;
  const catalogGallery = categories?.[0] ? quizCatalogGalleries[categories[0]] : undefined;
  const matchingRecipes = !question && categories && recipes ? recipes.filter(recipe =>
    categories.includes(recipe.category) ||
    (categories.includes('Bolsas') && recipe.title.startsWith('Bolsa '))
  ) : [];
  const featuredRecipe = matchingRecipes.find(recipe => recipe.difficulty === 'Iniciante') ?? matchingRecipes[0];
  const localizedFeaturedRecipe = featuredRecipe && localizeRecipe(featuredRecipe);
  const compactRecipeId = categories?.[0] && compactRecipes[categories[0]];
  const compactRecipe = useCompactResult ? recipes?.find(recipe => recipe.id === compactRecipeId) : undefined;
  const demoRecipe = compactRecipe ?? featuredRecipe ?? recipes?.[0];
  const localizedDemoRecipe = useCompactResult && demoRecipe ? localizeRecipe(demoRecipe) : undefined;
  const shouldLoadRecipes = step >= 2;
  const shouldPrepareCheckout = step >= 1 && paymentMarket === 'international';
  const showResult = !question;
  const showPricingOffer = useCompactResult && profile === 'vender';
  const giftKey = showPricingOffer ? 'precios' : showResult && isSpanishLatamQuiz() ? answers.find(answer => answer?.gift)?.gift : undefined;
  const resultGift = giftKey ? <QuizResultGift gift={latamQuizGifts[giftKey]} pricingGuide={showPricingOffer} /> : null;

  // Detect country while the visitor answers. This only selects the offer and
  // price shown; it does not change language, consent, or access entitlements.
  useEffect(() => {
    if (!shouldPrepareCheckout) return;
    const controller = new AbortController();
    const explicit = new URLSearchParams(window.location.search).get('country');
    const isMexicoCampaign = isVexaLatamRoute();
    const deadline = window.setTimeout(() => controller.abort(), 4000);
    async function prepare() {
      let detected: unknown = null;
      if (!explicit) {
        try {
          const response = await fetch('/api/latam/country',{cache:'no-store',signal:controller.signal});
          if (response.ok) {
            const data = await response.json();
            detected = data?.country;
            if (!controller.signal.aborted) setGeoSource(data?.source === 'dbip' ? 'dbip' : null);
          }
        } catch { /* Campaign fallback stays available. */ }
      }
      const country = resolvePriceCountry(explicit,detected,isMexicoCampaign);
      if (controller.signal.aborted) return;
      setPriceCountry(country);
      try {
        const params = new URLSearchParams();
        if (country) params.set('country',country);
        const response = await fetch('/api/latam/checkout?' + params, {cache:'no-store',signal:controller.signal});
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted && (data?.provider === 'hotmart' || data?.provider === 'cakto')) {
          setCheckoutOffer({
            provider:data.provider,
            url:typeof data.url === 'string' ? data.url : null,
            quote:data.provider === 'hotmart' ? readLatamPriceQuote(data.quote,country) : null,
          });
        }
      } catch { /* No unverified total is displayed. The server redirect remains available. */ }
    }
    void prepare().finally(() => clearTimeout(deadline));
    return () => { clearTimeout(deadline); controller.abort(); };
  }, [shouldPrepareCheckout]);

  // Load result-only content after the visitor has started answering, never on arrival.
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
    if (showPlans) plansHeading.current?.focus();
  }, [showPlans]);

  useEffect(() => {
    if (!showResultIntro) return;
    const timer = window.setTimeout(() => setShowResultIntro(false), RESULT_INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [showResultIntro]);

  useEffect(() => {
    if (started.current) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [step, showResultIntro]);

  function select(choice: Choice) {
    if (!started.current) {
      started.current = true;
      try { trackMeta('QuizStart', {}, undefined, true); } catch {}
    }
    setAnswers(previous => {
      const updated = [...previous];
      updated[step] = choice;
      return updated;
    });
    if (step === questions.length - 1 && !completed.current) {
      completed.current = true;
      try { trackMeta('QuizComplete', {}, undefined, true); } catch {}
    }
    if (step === questions.length - 1 && initialSound && answers.some(answer => answer?.gift) && isSpanishLatamQuiz()) {
      playConfettiPop();
    }
    if (step === questions.length - 1 && paymentMarket === 'international' && isSpanishLatamQuiz() &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShowResultIntro(true);
    }
    setStep(step + 1);
  }

  function restart() {
    setAnswers([]);
    setShowPlans(false);
    setShowResultIntro(false);
    setStep(0);
  }

  return (
    <div className={useCompactResult ? "min-h-screen bg-[#FFF9F3] text-[#352A30]" : "min-h-screen bg-[#FFF9F3] text-[#352A30]"}>
      <header className={useCompactResult ? "border-b border-[#EBDDE2] bg-[#FFF9F3]" : "border-b border-[#EBDDE2] bg-white"}>
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4 sm:px-8">
          <a href={funnelHref('/')} className={useCompactResult ? "font-display text-xl font-bold text-[#78374F]" : "font-display text-xl font-bold text-[#78374F]"}>Crochela</a>
          {useCompactResult && <span className="ml-auto rounded-full bg-[#F7E4E9] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#78374F]">Tu resultado</span>}
        </div>
      </header>

      {question ? (
        <main className="mx-auto grid max-w-5xl gap-6 px-4 py-7 sm:px-8 sm:py-11 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="min-w-0 rounded-3xl border border-[#EBDDE2] bg-white px-5 py-6 shadow-sm sm:p-8" aria-labelledby="quiz-intro">
            <h1 id="quiz-intro" className="font-display text-[28px] font-bold leading-tight sm:text-4xl">{tr("Seu próximo passo no crochê", "Tu próximo paso en el crochet")}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#786B72] sm:text-base">{tr("Responda 5 perguntas rápidas e descubra como a Crochela pode ajudar na sua próxima peça. Sem cadastro.", "Responde 5 preguntas rápidas y descubre cómo Crochela puede ayudarte con tu próxima pieza. Sin registro.")}</p>
            <div className="mb-5 mt-6">
              <p className="mb-2 text-sm font-semibold text-[#78374F]">{tr('Pergunta','Pregunta')} {step + 1} de {questions.length}</p>
              <progress
                aria-label={tr("Progresso do quiz", "Progreso del cuestionario")}
                value={step + 1}
                max={questions.length}
                className="block h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#AD526F] [&::-webkit-progress-bar]:bg-[#F7E4E9] [&::-webkit-progress-value]:bg-[#AD526F]"
              />
            </div>
            <h2 ref={heading} tabIndex={-1} id="quiz-question" className="font-display text-xl font-bold leading-snug focus:outline-none sm:text-2xl">{question.title}</h2>
            <div className="mt-4 grid gap-2.5" role="group" aria-labelledby="quiz-question">
              {question.choices.map(choice => (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => select(choice)}
                  className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] px-4 py-3 text-left text-sm font-semibold text-[#78374F] hover:border-[#AD526F] hover:bg-[#F7E4E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AD526F] sm:text-base"
                >
                  {choice.label}<ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#78374F]" />
                </button>
              ))}
            </div>
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-[#78374F]">
                <ArrowLeft aria-hidden="true" className="size-4" />{tr("Voltar", "Volver")}
              </button>
            )}
          </section>
          <picture className="hidden h-full max-h-[620px] min-h-0 w-full lg:block">
            <source media="(min-width: 1024px)" srcSet={HERO_IMAGE} />
            <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt={tr("Fios, agulhas e peças de crochê em um ateliê", "Hilos, agujas y piezas de crochet en un taller")} loading="lazy" decoding="async" className="h-full max-h-[620px] min-h-0 w-full rounded-3xl object-cover" />
          </picture>
        </main>
      ) : useCompactResult && showResultIntro ? (
        <main className="mx-auto max-w-[500px] px-4 py-6 sm:py-8">
          <section aria-labelledby="quiz-intro-result" className="rounded-3xl border border-[#EBDDE2] bg-[#FFF9F3] px-4 py-5 shadow-sm sm:px-6">
            <p className="text-xs font-bold uppercase tracking-wide text-[#78374F]">Tus respuestas, tu recomendación</p>
            <h1 ref={heading} id="quiz-intro-result" tabIndex={-1} className="mt-2 font-display text-2xl font-bold leading-tight focus:outline-none">Preparando tu resultado…</h1>
            <ul className="mt-4 space-y-2">
              {[
                ['Tu meta', compactResult.label],
                ['Tu pieza', answers[1]?.label],
                ['Te recomendamos', resultIntro.recommendation],
              ].filter(([, value]) => Boolean(value)).map(([label, value], index) => (
                <motion.li key={label} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16, delay: 0.12 + index * 0.26 }}
                  className="flex items-center gap-2.5 rounded-xl border border-[#EBDDE2] bg-white px-3 py-2 text-sm">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-[#78374F]" />
                  <span><span className="font-bold text-[#78374F]">{label}:</span> {value}</span>
                </motion.li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.22, delay: 0.96 }}
              className="mt-4 rounded-2xl bg-[#F7E4E9] px-3 py-3 text-center text-[#78374F]">
              <p className="text-[11px] font-bold uppercase tracking-wide">Tu perfil de crochet</p>
              <p className="mt-1 font-display text-xl font-bold">{resultIntro.nickname}</p>
            </motion.div>
            <button type="button" onClick={() => setShowResultIntro(false)} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#78374F] underline">Ver mi resultado<ArrowRight aria-hidden="true" className="size-4" /></button>
          </section>
        </main>
      ) : useCompactResult ? (
        <main className="mx-auto max-w-[500px] px-4 pb-7 pt-4 sm:py-7">
          <section aria-labelledby="quiz-result" className="min-w-0 rounded-3xl border border-[#EBDDE2] bg-[#FFF9F3] px-4 py-5 shadow-sm sm:px-6">
            <p className="text-xs font-bold uppercase tracking-wide text-[#78374F]">¡Felicidades! Terminaste el cuestionario</p>
            <p className="mt-3 inline-flex rounded-full bg-[#F7E4E9] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#78374F]">{resultIntro.nickname}</p>
            <h1 ref={heading} tabIndex={-1} id="quiz-result" className="mt-2 font-display text-[clamp(1.68rem,7.5vw,2.25rem)] font-bold leading-[1.09] focus:outline-none">{compactResult.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#786B72]">{compactResult.summary}</p>

            {showPricingOffer && resultGift}

            <section aria-labelledby="quiz-crochela-offer" className="mt-4 rounded-2xl border border-[#EBDDE2] bg-[#F7E4E9] p-3">
              <h2 id="quiz-crochela-offer" className="font-display text-xl font-bold text-[#78374F]">{showPricingOffer ? 'Haz el cálculo de cada pieza con Crochela' : 'Tu crochet, en un solo lugar'}</h2>
              <p className="mt-1 text-sm text-[#786B72]">{showPricingOffer ? 'Usa la calculadora de precios para sumar materiales, horas de trabajo y otros gastos. Después, elige tu próxima pieza y guarda tu avance vuelta por vuelta.' : 'Elige tu próxima pieza, guárdala y vuelve a tejer a tu ritmo.'}</p>
              <figure className="mt-3 rounded-xl bg-white px-3 py-2 text-center">
                <img src={'/telas-app/es/' + compactResult.screen + '.webp'} alt={compactResult.screenAlt} width={compactResult.screen === '01-biblioteca-varias-pecas' ? 1067 : 1090} height={compactResult.screenHeight} decoding="async" className="mx-auto block h-[150px] w-full object-contain sm:h-[178px]" />
                <figcaption className="mt-1 text-xs font-semibold text-[#786B72]">
                  {showPricingOffer ? <a href="/telas-app/es/04-calculadora.webp" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center text-[#78374F] underline underline-offset-2">Ampliar la calculadora en español</a> : 'Así se ve Crochela en español'}
                </figcaption>
              </figure>
              <ul className="mt-3 space-y-1.5 text-sm text-[#786B72]">
                <li className="flex gap-2"><Check aria-hidden="true" className="size-4 shrink-0 text-[#78374F]" /><strong>{recipes?.length ?? 288} patrones de crochet</strong></li>
                {['Instrucciones paso a paso y listas de materiales', 'Contador de vueltas para retomar tu tejido', 'Calculadoras para estimar materiales y fijar precios', 'Tus proyectos y patrones favoritos en un solo lugar'].map(feature => <li key={feature} className="flex gap-2"><Check aria-hidden="true" className="size-4 shrink-0 text-[#78374F]" />{feature}</li>)}
              </ul>
              <p className="mt-2 text-xs text-[#786B72]">Incluye contenido en español. Algunos patrones conservan el portugués original.</p>
            </section>

            {recipes && catalogGallery && <QuizCatalogCarousel recipes={recipes} gallery={catalogGallery} />}

            <section aria-labelledby="quiz-price-title" className="mt-4 text-center">
              <h2 id="quiz-price-title" className="text-sm font-semibold text-[#786B72]">Acceso completo a Crochela</h2>
              <p className="mt-1 font-display text-3xl font-bold text-[#78374F]">{priceLabel ?? 'Consulta tu precio'}</p>
              <p className="mt-1 text-xs font-semibold text-[#786B72]">Pago único · Sin mensualidad</p>
              {priceQuote && <p className="mt-1 text-xs font-semibold text-[#786B72]">IVA incluido · Pago en pesos mexicanos{priceQuote.kind === 'verified' ? ' (precio verificado; sujeto al tipo de cambio)' : ''}</p>}
              <a href={checkoutHref} onClick={onInternationalCheckout} className="mt-2 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#78374F] px-3 py-3 text-sm font-bold text-white hover:bg-[#78374F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78374F] sm:text-base">{showPricingOffer ? 'Quiero mi acceso a Crochela' : '¡Quiero desbloquear mi acceso!'}<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></a>
              <div className="mt-2"><PurchaseGuarantee compact /></div>
              <p className="mt-1 text-xs text-[#786B72]">{checkoutProvider === 'hotmart' ? 'Pago por Hotmart. El total se confirma antes de pagar.' : 'Verás los métodos disponibles y el total antes de pagar.'}</p>
              {geoSource === 'dbip' && <p className="mt-1 text-[10px] text-[#786B72]">País aproximado: <a className="underline" href="https://db-ip.com/" target="_blank" rel="noreferrer">DB-IP</a></p>}
            </section>

            {!showPricingOffer && resultGift}

            <section aria-labelledby="quiz-demo-title" className="mt-4 border-t border-[#EBDDE2] pt-3">
              <h2 id="quiz-demo-title" className="font-display text-xl font-bold text-[#78374F]">Prueba un patrón antes de comprar</h2>
              {localizedDemoRecipe && demoRecipe ? (
                <details className="mt-1">
                  <summary className="cursor-pointer py-2 text-sm font-bold text-[#78374F]">Probar gratis: {localizedDemoRecipe.title}</summary>
                  <div className="pb-2"><SalesRecipeDemo key={demoRecipe.id} recipe={demoRecipe} /></div>
                </details>
              ) : recipeLoadFailed ? (
                <button type="button" onClick={() => setRetryCount(n => n + 1)} className="mt-2 py-2 text-sm font-semibold text-[#78374F] underline">Volver a cargar la demostración</button>
              ) : <p className="mt-2 text-sm text-[#786B72]" role="status">Preparando el patrón de demostración…</p>}
            </section>

            <details id="por-dentro" className="mt-3 min-w-0 scroll-mt-4 border-t border-[#EBDDE2] pt-1">
              <summary className="cursor-pointer py-2 text-sm font-bold text-[#78374F]">Conoce Crochela por dentro</summary>
              <p className="text-xs text-[#786B72]">Capturas reales en español. Desliza para ver más y toca para ampliar.</p>
              <SpanishScreenGallery />
            </details>

            <section aria-labelledby="quiz-guarantee-title" className="mt-4 rounded-2xl border border-[#EBDDE2] bg-[#F7E4E9] p-3 text-center">
              <h2 id="quiz-guarantee-title" className="font-display text-xl font-bold text-[#78374F]">Tienes 7 días de garantía</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#786B72]">Si Crochela no es para ti, puedes solicitar el reembolso hasta 7 días después de la compra.</p>
              <a href={checkoutHref} onClick={onInternationalCheckout} className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#78374F] px-3 py-3 text-sm font-bold text-white hover:bg-[#78374F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78374F]">{priceLabel ? 'Quiero acceder por ' + priceLabel : 'Quiero mi acceso'}<ArrowRight aria-hidden="true" className="size-4 shrink-0" /></a>
              {checkoutProvider === 'hotmart' && <details className="mt-2 text-left text-xs text-[#786B72]">
                <summary className="cursor-pointer py-2 font-semibold">¿Cómo recibo mi acceso?</summary>
                <p>Cuando se apruebe tu pago, usa el correo de compra y el código de transacción de Hotmart para activar tu acceso a Crochela.</p>
              </details>}
            </section>
            <QuizWhatsAppSupport />
            <button type="button" onClick={restart} className="mt-1 inline-flex min-h-9 cursor-pointer items-center gap-1 text-xs font-semibold text-[#78374F]"><RotateCcw aria-hidden="true" className="size-3.5" />Repetir el cuestionario</button>
          </section>
        </main>
      ) : (
        <main className="mx-auto max-w-5xl px-4 py-7 sm:px-8 sm:py-11">
          <div className={`grid min-w-0 items-start gap-6 rounded-3xl border border-[#EBDDE2] bg-white p-5 shadow-sm sm:p-8 ${language === 'es' ? 'grid-cols-1' : 'lg:grid-cols-[1fr_300px]'}`}>
            <section aria-labelledby="quiz-result" className="min-w-0">
              <h1 ref={heading} tabIndex={-1} id="quiz-result" className="font-display text-[30px] font-bold leading-tight focus:outline-none sm:text-4xl">{result.title}</h1>
              <p className="mt-3 text-base leading-relaxed text-[#786B72]">{result.tip}</p>


              {localizedFeaturedRecipe && (
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#EBDDE2] bg-[#FFF9F3] p-3">
                  <img src={localizedFeaturedRecipe.imageUrl} alt="" width={64} height={64} decoding="async" className="size-16 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#78374F]">{tr("Receita sugerida no app", "Patrón sugerido en la aplicación")}</p>
                    <p className="mt-1 text-sm font-bold leading-snug">{localizedFeaturedRecipe.title}</p>
                    <p className="mt-1 text-xs text-[#786B72]">{localizeDifficulty(localizedFeaturedRecipe.difficulty)}</p>
                  </div>
                </div>
              )}

              <h2 className="mt-6 font-display text-xl font-bold">{tr("O que ajuda nesse caminho", "Lo que te ayudará en este camino")}</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#786B72] sm:text-base">
                {result.features.map(feature => (
                  <li key={feature} className="flex gap-2">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#48634E]" />{feature}
                  </li>
                ))}
              </ul>

              {language !== 'es' && (
                <div className="mt-5 lg:hidden">
                  <img src={`/telas-app/${result.image}.webp`} alt={tr("Tela da Crochela mostrando o recurso recomendado", "Pantalla de Crochela con la función recomendada")} width={480} height={888} loading="lazy" decoding="async" className="mx-auto w-full max-w-[200px] rounded-2xl border border-[#EBDDE2]" />
                </div>
              )}
              <div className="mt-5">
                {demoRecipe ? <SalesRecipeDemo key={demoRecipe.id} recipe={demoRecipe} /> : recipeLoadFailed ? (
                  <button type="button" onClick={() => setRetryCount(n => n + 1)} className="text-sm font-semibold text-[#78374F] underline">{tr("Tentar carregar a demonstração novamente", "Volver a cargar la demostración")}</button>
                ) : <p className="text-sm text-[#786B72]" role="status">{tr("Preparando a receita de demonstração…", "Preparando el patrón de demostración…")}</p>}
              </div>
              {language === 'es' && (
                <section id="por-dentro" aria-labelledby="quiz-real-screens-title" className="mt-6 min-w-0 scroll-mt-4">
                  <h2 id="quiz-real-screens-title" className="font-display text-xl font-bold">Conoce Crochela por dentro</h2>
                  <p className="mt-2 text-sm text-[#786B72]">Capturas reales de Crochela en español.</p>
                  <p className="mt-2 text-xs font-semibold text-[#78374F]">Desliza para ver más pantallas. Toca una imagen para ampliarla.</p>
                  <SpanishScreenGallery />
                </section>
              )}
              {/* Keep the Portuguese video out of international offers until the Spanish version is ready. */}
              {language !== 'es' && paymentMarket !== 'international' && (
                <details className="mt-4 rounded-xl border border-[#EBDDE2] p-3">
                  <summary className="cursor-pointer font-semibold text-[#78374F]">{tr("Ver o aplicativo funcionando em vídeo", "Ver la aplicación en funcionamiento")}</summary>
                  <video controls playsInline preload="none" poster="/demonstracao/crochela.webp" className="mx-auto mt-3 w-full max-w-[260px] rounded-xl bg-[#352A30]" aria-label={tr("Demonstração da Crochela", "Demostración de Crochela")}>
                    <source src="/demonstracao/crochela.mp4" type="video/mp4" />
                    <a href="/demonstracao/crochela.mp4">{tr("Abrir demonstração", "Abrir demostración")}</a>
                  </video>
                </details>
              )}
              <div className="mt-5 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] p-4">
                <h2 className="font-bold">{tr("O que você recebe ao comprar", "Qué recibes al comprar")}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#786B72]">{tr(`Acesso à Crochela com ${recipes ? recipes.length + ' receitas' : 'receitas'} e ferramentas de crochê no celular, tablet ou computador. É um aplicativo digital, não uma peça pronta.`, `Acceso a Crochela con ${recipes ? recipes.length + ' patrones' : 'patrones'} y herramientas de crochet desde el celular, tableta o computadora. Es una aplicación digital, no una pieza terminada.`)}</p>
                <p className="mt-2 text-sm font-semibold text-[#78374F]">{tr("Pagamento único · Sem mensalidade", "Pago único · Sin mensualidad")}</p>
              </div>
              {paymentMarket === 'international' ? <a href={checkoutHref} onClick={onInternationalCheckout} className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#AD526F] px-4 py-3 text-center font-bold text-white hover:bg-[#78374F] sm:w-auto">{priceLabel ? tr('Quero acesso completo por','Quiero acceso completo por') + ' ' + priceLabel : tr('Quero acesso completo','Quiero acceso completo')} <ArrowRight aria-hidden="true" className="size-5 shrink-0" /></a> : <button
                type="button"
                aria-expanded={showPlans}
                onClick={() => {
                  if (showPlans) plansHeading.current?.focus();
                  else setShowPlans(true);
                }}
                className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#AD526F] px-4 py-3 text-center font-bold text-white hover:bg-[#78374F] sm:w-auto"
              >
                {tr('Quero o Básico por','Quiero el básico por')} {formatBRLFromCents(BASIC_PRICE_CENTS)}
                <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
              </button>}
              {language === 'es' && <p className="mt-3 text-sm">La traducción de la aplicación y los patrones está en curso. Consulta el precio en la página de pago.</p>}
              {showPlans && (
                <div ref={plansHeading} tabIndex={-1} aria-label={tr("Planos da Crochela", "Planes de Crochela")}>
                  <PlanOffers
                    hrefFor={plan => funnelHref('/checkout?plan=' + plan)}
                    onChoose={plan => trackMeta('QuizCheckoutClick', { plan, ...(paymentMarket==='international'?{}:{value:planPrice(plan)/100,currency:'BRL'}) }, undefined, true)}
                  />
                </div>
              )}
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[#786B72]">
                <LockKeyhole aria-hidden="true" className="size-4" />{paymentMarket==='international'?checkoutProvider === 'hotmart' ? tr('Pagamento único pela Hotmart','Pago único por Hotmart') : checkoutProvider === 'cakto' ? tr('Pagamento único pela Cakto','Pago único por Cakto') : tr('Pagamento único','Pago único'):tr('Pagamento único pelo Mercado Pago','Pago único por Mercado Pago')}
              </p>
              {resultGift}
              <QuizWhatsAppSupport />
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-[#78374F]">
                <a href={language === 'es' ? '#por-dentro' : funnelHref('/#por-dentro')} className="py-2 underline">{tr("Ver o aplicativo por dentro", "Conocer la aplicación por dentro")}</a>
                <button type="button" onClick={restart} className="inline-flex cursor-pointer items-center gap-1 py-2">
                  <RotateCcw aria-hidden="true" className="size-4" />{tr("Refazer o quiz", "Repetir el cuestionario")}
                </button>
              </div>
            </section>
            {language !== 'es' && (
            <img
              src={`/telas-app/${result.image}.webp`}
              alt={tr("Tela da Crochela no celular mostrando o recurso recomendado", "Pantalla de Crochela en el celular con la función recomendada")}
              width={480}
              height={888}
              loading="lazy"
              decoding="async"
              className="mx-auto hidden w-full max-w-[270px] rounded-2xl border border-[#EBDDE2] lg:block"
            />
            )}
          </div>
        </main>
      )}

      <footer className="mx-auto max-w-5xl px-4 pb-6 text-center sm:px-8">
        <button type="button" onClick={onOpenPrivacy} className="min-h-11 cursor-pointer text-xs text-[#786B72] underline underline-offset-2">
          {tr("Preferências de privacidade", "Preferencias de privacidad")}
        </button>
      </footer>
    </div>
  );
}
