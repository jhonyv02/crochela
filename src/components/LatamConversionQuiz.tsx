import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, Calculator, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Clock3, Coffee, Compass, Download, FolderOpen, Gift, Heart, Home, Layers, LockKeyhole, MessageCircle, NotebookText,
  RotateCcw, ShieldCheck, ShoppingBag, Smartphone, Sparkles, Sprout, Wallet, Zap,
} from 'lucide-react';
import { latamQuizGifts } from './LatamQuizGift';
import { quizInternationalCheckoutHref } from '../paymentMarket';
import { LATAM_COUNTRIES, getLatamOfferPrice, latamCountryFromLocales, latamCountrySelection, type LatamCountrySelection, type LocalOfferPrice } from '../latamPricing';
import { labelLatamPrice, readLatamPriceQuote, type LatamCheckoutOffer } from '../latamPrice';
import { trackMeta } from '../tracking/browser';
import { prepareVexaLatamCheckoutUrl, vexaLatamCheckoutUrl } from '../tracking/vexaLatam';
import { SalesRecipeDemo } from './SalesRecipeDemo';
import { LATAM_TESTIMONIALS } from '../data/latamTestimonials';
import type { Recipe } from '../types/crochet';
import './LatamConversionQuiz.css';

const questions = [
  { title: '¿Dónde guardas hoy tus patrones de crochet?', hint: 'Toca la opción que más se parezca a ti:', options: [
    { label: 'Capturas de pantalla en el celular', icon: Smartphone },
    { label: 'Pinterest, YouTube o Instagram', icon: Bookmark },
    { label: 'WhatsApp, PDFs o cuadernos', icon: NotebookText },
    { label: '¡Un poco en todos lados!', icon: FolderOpen },
  ] },
  { title: '¿Qué es lo que más disfrutas del crochet?', hint: 'Elige la opción que mejor te represente.', options: [
    { label: 'Tejer para mi familia y regalar', icon: Heart },
    { label: 'Relajarme y desconectar', icon: Coffee },
    { label: 'Ganar un ingreso extra', icon: Wallet },
    { label: '¡Un poco de todo!', icon: Sparkles },
  ] },
  { title: '¿Te ha pasado perder la cuenta de las vueltas a mitad de un proyecto?', list: true, options: [
    { label: 'Sí, seguido y termino deshaciendo vueltas', icon: Clock3 },
    { label: 'A veces, sobre todo cuando me interrumpen', icon: Clock3 },
    { label: 'Casi nunca, pero pierdo tiempo anotando', icon: CheckCircle2 },
  ] },
  { title: '¿Qué tipos de piezas te gustaría tejer próximamente?', hint: 'Así adaptamos tu recomendación entre los 288 patrones.', options: [
    { label: 'Amigurumis y muñecos', icon: Heart },
    { label: 'Bolsos, carteras y accesorios', icon: ShoppingBag },
    { label: 'Prendas y decoración del hogar', icon: Home },
    { label: '¡Un poco de todo!', icon: Sparkles },
  ] },
  { title: '¿Cuál es tu nivel actual en el crochet?', list: true, options: [
    { label: 'Estoy empezando y busco guías paso a paso', icon: Sprout },
    { label: 'Ya tejo varias piezas pero quiero más orden', icon: BookOpen },
    { label: 'Tejo hace años y quiero ideas nuevas y practicidad', icon: Layers },
  ] },
  { title: '¿Qué te gustaría resolver primero con Crochela?', list: true, options: [
    { label: 'Tener 288 patrones organizados sin buscar en 5 apps', icon: FolderOpen },
    { label: 'No volver a perder la cuenta de las vueltas', icon: Clock3 },
    { label: 'Saber cuánto cobrar y ganar con mis piezas', icon: Wallet },
    { label: 'Aprovechar mejor mis ratos libres tejiendo', icon: Compass },
  ] },
] as const;

const screens = [
  { file: '01-biblioteca-varias-pecas', title: 'Encuentra tu próxima pieza', description: 'Explora el catálogo de patrones de crochet.', width: 1067, height: 959 },
  { file: '02-contador', title: 'No pierdas la cuenta de las vueltas', description: 'Registra tu avance y retoma tu tejido.', width: 1090, height: 820 },
  { file: '03-mis-piezas', title: 'Organiza tus proyectos', description: 'Ten tus piezas en un solo lugar.', width: 1090, height: 770 },
  { file: '04-calculadora', title: 'Ponle precio a tu trabajo', description: 'Calcula los materiales y el tiempo de trabajo.', width: 1090, height: 850 },
] as const;

const features = [
  '288 patrones de crochet para explorar',
  'Instrucciones paso a paso y listas de materiales',
  'Contador de vueltas y organización de proyectos',
  'Calculadoras de materiales y precios',
  'Tus patrones favoritos en un solo lugar',
];

const storageDescriptions = [
  'en capturas de pantalla en tu celular',
  'en Pinterest, YouTube o Instagram',
  'en WhatsApp, PDFs o cuadernos',
  'repartidos en varios lugares',
] as const;

export function getLatamRecommendation(answers: number[]) {
  const [storage = 3, goal = 3, counting = 1, pieceType = 3, experience = 1, priorityChoice = 0] = answers;
  const selling = goal === 2 || priorityChoice === 2;
  const starting = experience === 0;
  const profile = selling
    ? 'Tejedora emprendedora'
    : starting
      ? 'Tejedora que empieza a crear'
      : priorityChoice === 0
        ? 'Tejedora creativa'
        : 'Tejedora que busca practicidad';
  const storageText = storageDescriptions[storage] ?? storageDescriptions[3];
  const countingText = counting === 0
    ? 'Además, perder la cuenta de las vueltas te hace deshacer trabajo.'
    : counting === 1
      ? 'A veces una interrupción basta para perder la cuenta de las vueltas.'
      : 'Prefieres no perder tiempo anotando cada vuelta a mano.';
  const pieceText = ['amigurumis y muñecos', 'bolsos, carteras y accesorios', 'prendas y decoración del hogar', 'todo tipo de piezas'][pieceType] ?? 'todo tipo de piezas';
  const goalChip = ['Familia y regalos', 'Relajarme', 'Ingreso extra', 'Un poco de todo'][goal] ?? 'Un poco de todo';
  const levelChip = ['Principiante', 'Intermedio', 'Avanzado'][experience] ?? 'Intermedio';
  const pieceChip = ['Amigurumis', 'Bolsos y accesorios', 'Prendas y hogar', 'Variedad de piezas'][pieceType] ?? 'Variedad de piezas';
  const goalBenefit = selling
    ? 'Con tus patrones, vueltas y calculadora en un solo lugar, terminas pedidos más rápido y cobras lo justo.'
    : goal === 1
      ? 'Así vuelves a disfrutar cada puntada sin perder tiempo buscando archivos ni volviendo a contar.'
      : 'Tendrás siempre a mano proyectos claros y organizados para tejer a tu ritmo.';
  const priorities = [
    'Centraliza tus 288 patrones y favoritos para empezar tu próxima pieza en segundos.',
    'Usa el contador de vueltas integrado para pausar y retomar tu tejido sin errores.',
    'Calcula materiales, horas y precio justo para valorar cada pieza que tejes.',
    'Aprovecha tus ratos libres con proyectos ordenados paso a paso en tu celular.',
  ];
  const giftKey: keyof typeof latamQuizGifts = selling
    ? 'precios'
    : priorityChoice === 0
      ? 'patrones'
      : priorityChoice === 1 || counting === 0
        ? 'vueltas'
        : 'hilo';
  return {
    profile,
    storageText,
    countingText,
    pieceText,
    goalChip,
    levelChip,
    pieceChip,
    goalBenefit,
    priority: priorities[priorityChoice] ?? priorities[0],
    giftKey,
    selling,
  };
}

type CheckoutOffer = LatamCheckoutOffer & { country: LatamCountrySelection };

function ScreenshotGallery() {
  const [index, setIndex] = useState(0);
  const screen = screens[index];
  return (
    <section className="lc-section" aria-labelledby="lc-demo">
      <h2 id="lc-demo">Así se ve Crochela por dentro</h2>
      <p className="lc-muted">Capturas de la aplicación en español. Toca la imagen para ampliarla.</p>
      <div className="lc-gallery">
        <a href={'/telas-app/es/' + screen.file + '.webp'} target="_blank" rel="noopener noreferrer">
          <img src={'/telas-app/es/' + screen.file + '.webp'} alt={screen.title} width={screen.width} height={screen.height} loading="eager" decoding="async" />
        </a>
        <div className="lc-gallery-caption">
          <strong>{screen.title}</strong><p>{screen.description}</p>
        </div>
        <div className="lc-gallery-controls">
          <button type="button" aria-label="Captura anterior" onClick={() => setIndex((index + screens.length - 1) % screens.length)}><ChevronLeft size={19} /></button>
          <span aria-live="polite">{index + 1} de {screens.length}</span>
          <button type="button" aria-label="Siguiente captura" onClick={() => setIndex((index + 1) % screens.length)}><ChevronRight size={19} /></button>
        </div>
      </div>
    </section>
  );
}

function DemoPattern() {
  const [recipe, setRecipe] = useState<Recipe>();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  function load() {
    trackMeta('ButtonClick', { button_id: 'probar_patron_gratis' }, undefined, true);
    setFailed(false);
    setLoading(true);
    void import('../data/recipes').then(({ RECIPES }) => {
      const demo = RECIPES.find(item => item.id === 'baleia-fofa-amigurumi');
      if (demo) setRecipe(demo);
      else setFailed(true);
    }).catch(() => setFailed(true)).finally(() => setLoading(false));
  }
  return (
    <section id="lc-demo-pattern" className="lc-section" aria-labelledby="lc-demo-pattern-title">
      <h2 id="lc-demo-pattern-title">Prueba antes de decidir</h2>
      <p className="lc-muted">Explora un patrón y prueba el contador de vueltas, gratis y sin registro.</p>
      {recipe ? <SalesRecipeDemo recipe={recipe} /> : <button type="button" className="lc-outline" onClick={load} disabled={loading}>{loading ? 'Cargando el patrón…' : failed ? 'Volver a cargar el patrón' : 'Probar un patrón gratis'} <ArrowRight size={18} /></button>}
      {failed && <p role="status" className="lc-muted">No se pudo cargar el patrón. Inténtalo de nuevo.</p>}
    </section>
  );
}

function SocialProofSection() {
  if (LATAM_TESTIMONIALS.length > 0) {
    return (
      <section className="lc-section lc-proof-section" aria-labelledby="lc-testimonials-title">
        <h2 id="lc-testimonials-title">Lo que dicen otras tejedoras</h2>
        <div className="lc-proof-cards">
          {LATAM_TESTIMONIALS.map(item => (
            <article key={item.id} className="lc-testimonial-card">
              {item.screenshotUrl && (
                <img src={item.screenshotUrl} alt={'Captura de opinión de ' + item.name} loading="lazy" decoding="async" />
              )}
              <blockquote>“{item.quote}”</blockquote>
              <div className="lc-testimonial-meta">
                <span><strong>{item.name}</strong> · {item.location}</span>
                {(item.sourceLabel || item.translatedFromPortuguese) && (
                  <div className="lc-testimonial-badges">
                    {item.sourceLabel && <span className="lc-testimonial-badge">{item.sourceLabel}</span>}
                    {item.translatedFromPortuguese && <span className="lc-testimonial-badge">Reseña traducida del portugués</span>}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="lc-section lc-proof-section" aria-labelledby="lc-proof-title">
      <h2 id="lc-proof-title">Pruebas concretas antes de comprar</h2>
      <div className="lc-proof-cards">
        <article className="lc-proof-card">
          <Smartphone size={20} aria-hidden="true" />
          <div><strong>App real en español.</strong> Arriba puedes ver capturas reales de la biblioteca, el contador de vueltas y la calculadora.</div>
        </article>
        <article className="lc-proof-card">
          <CheckCircle2 size={20} aria-hidden="true" />
          <div><strong>Pruébala gratis sin registro.</strong> <a href="#lc-demo-pattern">Abre el patrón de prueba arriba</a> y prueba el contador de vueltas antes de pagar.</div>
        </article>
        <article className="lc-proof-card">
          <ShieldCheck size={20} aria-hidden="true" />
          <div><strong>Compra protegida y soporte directo.</strong> Pago único con 7 días de garantía y atención directa por WhatsApp si tienes cualquier duda.</div>
        </article>
      </div>
    </section>
  );
}

export function LatamConversionQuiz({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [step, setStep] = useState(0);
  const [showValidation, setShowValidation] = useState(false);
  const [analyzingStep, setAnalyzingStep] = useState(3);
  const [answers, setAnswers] = useState<number[]>([]);
  const [name, setName] = useState('');
  const [offer, setOffer] = useState<CheckoutOffer | null>(null);
  const [campaignCountry] = useState(() => latamCountrySelection(new URLSearchParams(window.location.search).get('country')));
  const [country, setCountry] = useState<LatamCountrySelection>(() => campaignCountry || latamCountryFromLocales(navigator.languages?.length ? navigator.languages : [navigator.language]) || 'MX');
  const [countryFromDbip, setCountryFromDbip] = useState(false);
  const countryChanged = useRef(false);
  const selectedOffer = offer?.country === country ? offer : null;
  const quote = selectedOffer?.quote ?? null;
  const verifiedPriceLabel = labelLatamPrice(quote);
  const mxFallbackPrice = getLatamOfferPrice('MX', 'hotmart');
  const price: LocalOfferPrice & { localized: boolean } = country === 'MX'
    ? quote
      ? {
          label: verifiedPriceLabel ?? mxFallbackPrice.label,
          currency: 'MXN',
          localized: true,
          taxNote:
            'IVA incluido (' +
            new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', currencyDisplay: 'narrowSymbol' }).format(quote.taxCents / 100) +
            ' MXN)',
        }
      : mxFallbackPrice
    : getLatamOfferPrice(country, selectedOffer?.provider);
  const trackingPrice = quote
    ? { value: quote.totalCents / 100, currency: quote.currency }
    : country === 'MX'
      ? { value: 193.72, currency: 'MXN' }
      : { value: 7.9, currency: 'USD' };
  const showPriceInCta = true;
  const priceNote = quote?.kind === 'fixed' ? 'Precio en pesos mexicanos'
    : quote?.kind === 'verified' ? 'Precio verificado en México · sujeto al tipo de cambio'
    : country === 'MX' ? 'Precio de referencia en pesos mexicanos · sujeto al tipo de cambio'
    : price.localized ? 'Precio de referencia en tu moneda' : 'Precio base internacional';

  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const completed = useRef(false);
  const resultViewed = useRef(false);
  const selecting = useRef(false);
  const scrollMilestones = useRef(new Set<number>());
  const question = questions[step];
  const personalizing = step === questions.length;
  const analyzing = personalizing && analyzingStep < 3;
  const result = step > questions.length;
  const firstName = name.trim().split(/\s+/)[0] || '';
  const recommendation = getLatamRecommendation(answers);
  const gift = latamQuizGifts[recommendation.giftKey];
  const validationScreen = answers[2] === 2 ? screens[0] : screens[1];

  useEffect(() => {
    if (started.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    }
    selecting.current = false;
  }, [step, showValidation, analyzing]);

  useEffect(() => {
    if (!personalizing) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setAnalyzingStep(3);
      return;
    }
    setAnalyzingStep(0);
    const t1 = window.setTimeout(() => setAnalyzingStep(1), 500);
    const t2 = window.setTimeout(() => setAnalyzingStep(2), 1050);
    const t3 = window.setTimeout(() => setAnalyzingStep(3), 1650);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [personalizing]);

  useEffect(() => {
    if (!result) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      for (const milestone of [25, 50, 75, 100]) {
        if (pct >= milestone && !scrollMilestones.current.has(milestone)) {
          scrollMilestones.current.add(milestone);
          trackMeta('ScrollDepth', { scroll_depth: milestone }, undefined, true);
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [result]);

  useEffect(() => {
    if (step < 1) return;
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (country && country !== 'OTHER') params.set('country',country);
    void fetch('/api/latam/checkout?' + params, { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!controller.signal.aborted && (data?.provider === 'hotmart' || data?.provider === 'cakto')) {
          setOffer({ country, provider:data.provider, url:typeof data.url === 'string' ? data.url : null,
            quote:data.provider === 'hotmart' ? readLatamPriceQuote(data.quote,country) : null });
        }
      }).catch(() => {});
    return () => controller.abort();
  }, [step >= 1, country]);

  useEffect(() => {
    if (step < 1 || campaignCountry) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    void fetch('/api/latam/country', { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (controller.signal.aborted || countryChanged.current) return;
        const detected = latamCountrySelection(data?.country);
        if (detected) {
          setCountry(detected);
          setCountryFromDbip(data?.source === 'dbip');
        }
      }).catch(() => {}).finally(() => window.clearTimeout(timer));
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [step >= 1, campaignCountry]);

  function select(choice: number) {
    if (selecting.current) return;
    selecting.current = true;
    if (!started.current) {
      started.current = true;
      trackMeta('QuizStart', { quiz_id: 'quiz_latam_v2' }, undefined, true);
    }
    setAnswers(previous => {
      const next = [...previous];
      next[step] = choice;
      return next;
    });
    trackMeta('QuizStep', { step: step + 1, quiz_id: 'quiz_latam_v2' }, undefined, true);
    if (step === questions.length - 1 && !completed.current) {
      completed.current = true;
      trackMeta('QuizComplete', { quiz_id: 'quiz_latam_v2' }, undefined, true);
    }
    if (step === questions.length - 1) setAnalyzingStep(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 3 : 0);
    setShowValidation(step === 2);
    setStep(step + 1);
  }

  function showResult(event?: FormEvent) {
    event?.preventDefault();
    if (!resultViewed.current) {
      resultViewed.current = true;
      trackMeta('ViewContent', { content_ids: ['crochela'], content_type: 'product', ...trackingPrice });
    }
    setStep(questions.length + 1);
  }

  function restart() {
    trackMeta('ButtonClick', { button_id: 'repetir_quiz' }, undefined, true);
    scrollMilestones.current.clear();
    setName('');
    setAnswers([]);
    setShowValidation(false);
    setAnalyzingStep(3);
    setStep(0);
    started.current = completed.current = resultViewed.current = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function handleCheckoutClick(buttonId: string) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      trackMeta('ButtonClick', { button_id: buttonId }, undefined, true);
      const href = event.currentTarget.href;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        event.currentTarget.href = vexaLatamCheckoutUrl(href, trackingPrice);
        return;
      }
      event.preventDefault();
      void prepareVexaLatamCheckoutUrl(href, trackingPrice)
        .then(destination => window.location.assign(destination))
        .catch(() => window.location.assign(href));
    };
  }

  const checkoutHref = quizInternationalCheckoutHref(selectedOffer,country === 'OTHER' ? null : country);
  const topCta = <a className="lc-cta" href={checkoutHref} onClick={handleCheckoutClick('cta_oferta_topo')}>{showPriceInCta ? 'Quiero mi acceso por ' + price.label : 'Quiero mi acceso'}<ArrowRight size={18} aria-hidden="true" /></a>;
  const bottomCta = <a className="lc-cta" href={checkoutHref} onClick={handleCheckoutClick('cta_oferta_final')}>{showPriceInCta ? 'Quiero mi acceso por ' + price.label : 'Quiero mi acceso'}<ArrowRight size={18} aria-hidden="true" /></a>;
  const faqs = [
    ['¿El pago es mensual?', 'No. Es una compra única, sin mensualidades. ' + (showPriceInCta ? 'El precio mostrado es ' + price.label + '. ' : '') + 'El checkout confirma el total y las opciones de pago.'],
    ['¿Qué incluye mi acceso?', 'El catálogo de patrones, instrucciones paso a paso, listas de materiales, contador de vueltas, organización de proyectos y calculadoras.'],
    ['¿Es un curso de crochet?', 'Crochela es una aplicación de patrones y herramientas. Puedes consultar instrucciones escritas y listas de materiales para avanzar a tu ritmo.'],
    ['¿Está en español?', 'La interfaz y parte del contenido están disponibles en español. Algunos patrones conservan el portugués original.'],
    ['¿Funciona en mi celular?', 'Sí. Puedes abrir Crochela desde el navegador de tu celular o computadora con conexión a internet.'],
    ['¿Cómo recibo mi acceso?', selectedOffer?.provider === 'hotmart' ? 'Una vez confirmado tu pago, abre Crochela y elige Recuperar acceso. Usa el correo de compra y el código de transacción de Hotmart que comienza con HP.' : 'Una vez confirmado tu pago, sigue las instrucciones de acceso de la plataforma de pago y entra a Crochela con el correo de tu compra.'],
    ['¿Y si Crochela no es para mí?', 'Puedes solicitar el reembolso durante los 7 días posteriores a la compra, según las instrucciones de la plataforma de pago.'],
  ];
  const analyzingChecks = [
    'Analizando cómo guardas tus patrones…',
    'Seleccionando ideas de ' + recommendation.pieceText + ' entre los 288 patrones…',
    'Preparando tu guía gratuita de regalo…',
  ];

  return (
    <div className={'lc-page' + (result ? ' lc-result-page' : '')} lang="es">
      <main className="lc-main">
        <header className="lc-brand"><img src="/icon.svg" width="30" height="30" alt="" /><span>Crochela<span className="lc-brand-dot">.</span></span></header>
        {showValidation && question ? (
          <section className="lc-validation" aria-labelledby="lc-validation-heading">
            <div className="lc-complete"><Sparkles size={16} aria-hidden="true" /> ¡No estás sola!</div>
            <h1 ref={heading} tabIndex={-1} id="lc-validation-heading">Tener tus patrones dispersos le quita lo relajante al crochet</h1>
            <p>Guardar patrones {recommendation.storageText} hace que pierdas tiempo buscando en vez de tejer. Por eso creamos <strong>Crochela</strong>: 288 patrones, contador de vueltas y todas tus herramientas en un solo lugar.</p>
            <div className="lc-validation-preview">
              <img src={'/telas-app/es/' + validationScreen.file + '.webp'} alt={validationScreen.title} width={validationScreen.width} height={validationScreen.height} decoding="async" />
              <span>{validationScreen.title} · {validationScreen.description}</span>
            </div>
            <div className="lc-proof-pills" aria-label="Lo que incluye Crochela">
              <span>288 patrones</span>
              <span>En tu celular</span>
              <span>7 días de garantía</span>
            </div>
            <button type="button" className="lc-cta" onClick={() => { trackMeta('ButtonClick', { button_id: 'seguir_perfil' }, undefined, true); setShowValidation(false); }}>Seguir con mi perfil <ArrowRight size={18} aria-hidden="true" /></button>
            <button type="button" className="lc-back" onClick={() => { setShowValidation(false); setStep(2); }}><ArrowLeft size={15} /> Volver</button>
          </section>
        ) : question ? <>
          {step === 0 && (
            <div className="lc-entry-hook">
              <span className="lc-entry-pill"><Gift size={14} aria-hidden="true" /> Test rápido · 1 minuto · Regalo gratis al final</span>
              <p>Descubre cómo reunir <strong>288 patrones</strong> y tu <strong>contador de vueltas</strong> en un solo lugar.</p>
            </div>
          )}
          <div className="lc-progress">
            {step > 0 && <button type="button" className="lc-back" onClick={() => setStep(step - 1)}><ChevronLeft size={16} /> Volver</button>}
            <div className="lc-progress-body">
              <div className="lc-progress-label"><span>Pregunta {step + 1} de {questions.length}</span><strong>{step === 0 ? 'Menos de 1 min' : step === questions.length - 1 ? '¡Última!' : 'Faltan ' + (questions.length - step - 1)}</strong></div>
              <div className="lc-progress-track" role="progressbar" aria-label="Progreso del cuestionario" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step + 1}>
                {questions.map((_, i) => <span key={i} className={i <= step ? 'lc-progress-filled' : ''} />)}
              </div>
            </div>
          </div>
          <section className="lc-question" key={step} aria-labelledby="lc-heading">
            <div className="lc-question-title">
              <p>Paso {step + 1} de {questions.length}</p>
              <h1 ref={heading} id="lc-heading" tabIndex={-1}>{question.title}</h1>
              {'hint' in question && <span>{question.hint}</span>}
            </div>
            <div className={'lc-options' + ('list' in question ? ' lc-options-list' : '')}>
              {question.options.map(({ label, icon: Icon }, i) => <button key={label} type="button" aria-pressed={answers[step] === i} onClick={() => select(i)}>
                <Icon size={23} strokeWidth={1.65} aria-hidden="true" /><span>{label}</span>{'list' in question && <ArrowRight className="lc-option-arrow" size={15} aria-hidden="true" />}
              </button>)}
            </div>
          </section>
          {step === 0 && (
            <div className="lc-step0-proof" aria-label="Lo que incluye Crochela">
              <span>288 patrones</span><i aria-hidden="true">·</i><span>Contador de vueltas</span><i aria-hidden="true">·</i><span>Compra única</span>
            </div>
          )}
        </> : analyzing ? (
          <section className="lc-personal lc-analyzing" aria-labelledby="lc-analyzing-heading" aria-live="polite">
            <div className="lc-complete"><Sparkles size={16} aria-hidden="true" /> Preparando tu espacio</div>
            <h1 ref={heading} tabIndex={-1} id="lc-analyzing-heading">Armando tu recomendación…</h1>
            <ul className="lc-analyzing-list">
              {analyzingChecks.map((label, idx) => (
                <li key={label} className={idx <= analyzingStep ? 'lc-check-done' : ''}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : personalizing ? (
          <section className="lc-personal" aria-labelledby="lc-personal-heading">
            <div className="lc-complete"><Gift size={16} aria-hidden="true" /> ¡Perfil y regalo listos!</div>
            <h1 ref={heading} tabIndex={-1} id="lc-personal-heading">¡Ya casi está!</h1>
            <p>Tu perfil y tu guía gratis <strong>“{gift.title}”</strong> están listos. ¿Cómo te gustaría que te llamemos?</p>
            <form onSubmit={showResult}>
              <label htmlFor="lc-name">Tu nombre (opcional)</label>
              <input id="lc-name" autoComplete="given-name" value={name} onChange={event => setName(event.target.value)} maxLength={60} placeholder="Escribe tu nombre" />
              <p className="lc-small">Solo lo usamos para personalizar el resultado en esta pantalla.</p>
              <button type="submit" className="lc-cta">Ver mi resultado y regalo <ArrowRight size={18} /></button>
            </form>
            <button type="button" className="lc-text-btn" onClick={() => {setName(''); showResult();}}>Continuar sin escribir mi nombre</button>
            <button type="button" className="lc-back" onClick={() => setStep(questions.length - 1)}><ArrowLeft size={15} /> Volver</button>
          </section>
        ) : <>
          <div className="lc-result-label"><CheckCircle2 size={16} /> Tu resultado está listo</div>
          <section className="lc-profile">
            <div className="lc-profile-icon"><Sparkles size={33} strokeWidth={1.6} /></div>
            <div>
              <p className="lc-eyebrow">Tu perfil de crochet</p>
              <h1 ref={heading} tabIndex={-1}>{recommendation.profile}</h1>
              <p>{firstName ? firstName + ', nos' : 'Nos'} contaste que guardas tus patrones {recommendation.storageText} y te interesa tejer {recommendation.pieceText}. {recommendation.countingText} {recommendation.goalBenefit}</p>
            </div>
            <div className="lc-profile-chips" aria-label="Resumen de tus respuestas">
              <span>{recommendation.goalChip}</span>
              <span>Nivel: {recommendation.levelChip}</span>
              <span>{recommendation.pieceChip}</span>
            </div>
            <div className="lc-profile-tip">{recommendation.priority}</div>
          </section>
          <section className="lc-solutions" aria-labelledby="lc-solutions-title">
            <h2 id="lc-solutions-title">Así puede ayudarte Crochela</h2>
            <article><FolderOpen size={20} /><div><strong>Todos tus patrones en un solo lugar.</strong> Explora 288 patrones y guarda tus favoritos sin depender de capturas sueltas.</div></article>
            <article><Layers size={20} /><div><strong>Retoma sin volver a contar.</strong> Registra cada vuelta y continúa tu proyecto exactamente donde lo dejaste.</div></article>
            <article><Calculator size={20} /><div><strong>Valora cada hora de trabajo.</strong> Calcula materiales, mano de obra y el precio justo de tus piezas.</div></article>
          </section>
          <ScreenshotGallery />
          <DemoPattern />
          <section className="lc-offer" aria-labelledby="lc-offer-title">
            <h2 id="lc-offer-title">{firstName ? firstName + ', ' : ''}{recommendation.selling ? 'ponle precio a tu talento' : 'disfruta más cada puntada'}</h2>
            <p>Con todo lo que necesitas para tejer, organizarte y avanzar a tu ritmo.</p>
            <div className="lc-offer-note"><BookOpen size={19} /><p><strong>Que no te quede ninguna duda:</strong> Crochela es una aplicación de patrones y herramientas, no un curso. Incluye contenido en español; algunos patrones conservan el portugués original.</p></div>
            <div className="lc-country-picker">
              <label htmlFor="lc-country">País de compra</label>
              <select id="lc-country" value={country} onChange={event => {
                countryChanged.current = true;
                setCountryFromDbip(false);
                setCountry(latamCountrySelection(event.target.value));
              }}>
                <option value="">Selecciona tu país</option>
                {LATAM_COUNTRIES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                <option value="OTHER">Otro país</option>
              </select>
            </div>
            <div className="lc-plan">
              <div className="lc-plan-title"><span><CheckCircle2 size={21} /> Acceso completo a Crochela</span><strong aria-live="polite">{price.label}</strong></div>
              <p className="lc-local-price-note">{priceNote}</p>
              {price.taxNote && <p className="lc-local-price-note">{price.taxNote} {price.feesUrl && <a href={price.feesUrl} target="_blank" rel="noopener noreferrer">Más información</a>}</p>}
              {price.installments && <p className="lc-local-price-note">{price.installments}</p>}
              <ul>{features.map(feature => <li key={feature}><Check size={16} />{feature}</li>)}</ul>
            </div>
            <p className="lc-payment">Compra única · Sin mensualidades</p>
            {topCta}
            <p className="lc-small">{offer?.provider === 'hotmart' ? 'Pago mediante Hotmart. ' : ''}El importe final, los impuestos y las cuotas se confirman en la página de pago y pueden variar.</p>
            <div className="lc-trust">
              <div><LockKeyhole size={19} /> Pago seguro</div><div><ShieldCheck size={19} /> 7 días de garantía</div><div><CheckCircle2 size={19} /> Sin mensualidades</div><div><Zap size={19} /> Acceso tras confirmar el pago</div>
            </div>
          </section>
          <SocialProofSection />
          <section className="lc-gift" aria-labelledby="lc-gift-heading">
            <img src={'/quiz-regalos/' + gift.file + '.webp'} width="88" height="88" loading="lazy" alt="" />
            <div><p>Tu regalo por completar el cuestionario</p><h2 id="lc-gift-heading">{gift.title}</h2><a href={'/quiz-regalos/' + gift.file + '.pdf'} download onClick={() => { trackMeta('GiftDownload', { gift_id: gift.file }, undefined, true); trackMeta('ButtonClick', { button_id: 'descargar_regalo' }, undefined, true); }}><Download size={17} /> Descargar gratis</a></div>
          </section>
          <section className="lc-section lc-faq">
            <h2>Preguntas frecuentes</h2>
            {faqs.map(([title, answer]) => <details key={title}><summary>{title}<ChevronDown size={17} aria-hidden="true" /></summary><p>{answer}</p></details>)}
          </section>
          <section className="lc-closing">
            <h2>{showPriceInCta ? price.label + ', una sola compra.' : 'Una sola compra, sin mensualidades.'}</h2>
            <p>Patrones, contador de vueltas y calculadoras para tener tu crochet al alcance de tu mano. Sin cuotas mensuales.</p>
            {bottomCta}
            <p className="lc-final-note">{quote?.kind === 'fixed' ? 'Confirma el total y método de pago en Hotmart.' : 'Confirma el total antes de pagar.'}</p>
          </section>
          <a className="lc-support" href={'https://wa.me/5522981383963?text=' + encodeURIComponent('¡Hola! Vengo del cuestionario de Crochela y tengo una duda antes de comprar.')} target="_blank" rel="noopener noreferrer" onClick={() => trackMeta('ButtonClick', { button_id: 'whatsapp_dudas' }, undefined, true)}><MessageCircle size={17} /> ¿Tienes dudas? Escríbenos por WhatsApp</a>
          <button type="button" className="lc-text-btn" onClick={restart}><RotateCcw size={14} /> Repetir el cuestionario</button>
        </>}
        <footer className="lc-footer"><button type="button" onClick={onOpenPrivacy}>Preferencias de privacidad</button>{result && countryFromDbip && <a className="lc-geo-credit" href="https://db-ip.com" target="_blank" rel="noopener noreferrer">Geolocalización IP por DB-IP</a>}</footer>
      </main>
    </div>
  );
}
