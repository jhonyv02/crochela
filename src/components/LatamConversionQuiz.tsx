import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Calculator, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Clock3, Coffee, Compass, Download, FolderOpen, Heart, Layers, LockKeyhole, MessageCircle, NotebookText,
  RotateCcw, ShieldCheck, Smartphone, Sparkles, Sprout, Wallet, Zap,
} from 'lucide-react';
import { latamQuizGifts } from './LatamQuizGift';
import { quizInternationalCheckoutHref } from '../paymentMarket';
import { LATAM_COUNTRIES, getLatamOfferPrice, latamCountryFromLocales, latamCountrySelection, type LatamCountrySelection, type LocalOfferPrice } from '../latamPricing';
import { labelLatamPrice, readLatamPriceQuote, type LatamCheckoutOffer } from '../latamPrice';
import { trackMeta } from '../tracking/browser';
import { prepareVexaLatamCheckoutUrl, vexaLatamCheckoutUrl } from '../tracking/vexaLatam';
import { SalesRecipeDemo } from './SalesRecipeDemo';
import type { Recipe } from '../types/crochet';
import './LatamConversionQuiz.css';

const questions = [
  { title: '¿Qué es lo que más disfrutas del crochet?', hint: 'Elige la opción que mejor te represente.', options: [
    { label: 'Tejer para mi familia y regalar', icon: Heart },
    { label: 'Relajarme y desconectar', icon: Coffee },
    { label: 'Ganar un ingreso extra', icon: Wallet },
    { label: '¡Un poco de todo!', icon: Sparkles },
  ] },
  { title: '¿Desde hace cuánto tiempo tejes a crochet?', options: [
    { label: 'Estoy empezando', icon: Sprout },
    { label: 'Entre 1 y 3 años', icon: BookOpen },
    { label: 'Entre 3 y 5 años', icon: Layers },
    { label: 'Más de 5 años', icon: Sparkles },
  ] },
  { title: '¿Dónde guardas tus patrones de crochet?', hint: 'No hay respuestas correctas o incorrectas.', options: [
    { label: 'En grupos de WhatsApp', icon: MessageCircle },
    { label: 'Guardados en Instagram', icon: Smartphone },
    { label: 'En cuadernos o impresos', icon: NotebookText },
    { label: 'Los tengo por todos lados', icon: FolderOpen },
  ] },
  { title: '¿Alguna vez has perdido la cuenta de las vueltas en medio de un proyecto?', list: true, options: [
    { label: 'Sí, me pasa seguido', icon: Clock3 },
    { label: 'De vez en cuando', icon: Clock3 },
    { label: 'Casi nunca', icon: CheckCircle2 },
  ] },
  { title: '¿Sabes cuánto cobrar por cada pieza que tejes?', list: true, options: [
    { label: 'Sí, calculo bien mis precios', icon: CheckCircle2 },
    { label: 'Pongo un precio aproximado', icon: Wallet },
    { label: 'No sé por dónde empezar', icon: Compass },
  ] },
  { title: '¿Qué te gustaría mejorar en tu crochet?', hint: 'Elige lo que más necesitas en este momento.', options: [
    { label: 'Encontrar nuevos patrones', icon: NotebookText },
    { label: 'Organizar mejor mis proyectos', icon: FolderOpen },
    { label: 'Aprovechar mejor mi tiempo', icon: Clock3 },
    { label: 'Saber qué aprender después', icon: Compass },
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

export function getLatamRecommendation(answers: number[]) {
  const [goal, experience, storage, counting, pricing, obstacle] = answers;
  const selling = goal === 2 || pricing === 2;
  const starting = experience === 0;
  const profile = selling ? 'Tejedora emprendedora' : starting ? 'Tejedora que empieza a crear' : obstacle === 0 ? 'Tejedora creativa' : 'Tejedora que quiere avanzar';
  const storageText = ['en grupos de WhatsApp', 'en Instagram', 'en cuadernos o impresos', 'en diferentes lugares'][storage];
  const countingText = counting === 0 ? 'A veces tienes que volver a contar las vueltas.' : counting === 1 ? 'En ocasiones pierdes la cuenta de las vueltas.' : 'Ya tienes una buena rutina para contar las vueltas.';
  const priceText = pricing === 0 ? 'Ya sabes calcular tus precios.' : pricing === 1 ? 'Aún te basas en un precio aproximado.' : 'Todavía no sabes cómo ponerle precio a una pieza.';
  const priorities = [
    'Encuentra ideas nuevas con patrones adecuados a tu nivel.',
    'Guarda tus patrones y retoma cada proyecto donde lo dejaste.',
    'Aprovecha tus ratos libres con proyectos que puedas continuar a tu ritmo.',
    'Elige un patrón adecuado a tu nivel y sigue sus instrucciones paso a paso.',
  ];
  const giftKey: keyof typeof latamQuizGifts = selling || pricing === 1 ? 'precios' : obstacle === 1 ? 'patrones' : counting !== 2 ? 'vueltas' : 'hilo';
  return { profile, storageText, countingText, priceText, priority: priorities[obstacle], giftKey, selling };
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
    <section className="lc-section">
      <h2>Prueba antes de decidir</h2>
      <p className="lc-muted">Explora un patrón y prueba el contador de vueltas, gratis y sin registro.</p>
      {recipe ? <SalesRecipeDemo recipe={recipe} /> : <button type="button" className="lc-outline" onClick={load} disabled={loading}>{loading ? 'Cargando el patrón…' : failed ? 'Volver a cargar el patrón' : 'Probar un patrón gratis'} <ArrowRight size={18} /></button>}
      {failed && <p role="status" className="lc-muted">No se pudo cargar el patrón. Inténtalo de nuevo.</p>}
    </section>
  );
}

export function LatamConversionQuiz({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [step, setStep] = useState(0);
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
  const result = step > questions.length;
  const firstName = name.trim().split(/\s+/)[0] || '';
  const recommendation = getLatamRecommendation(answers);
  const gift = latamQuizGifts[recommendation.giftKey];

  useEffect(() => {
    if (started.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      heading.current?.focus({ preventScroll: true });
    }
    selecting.current = false;
  }, [step]);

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
    setName('');
    setAnswers([]);
    setStep(0);
    started.current = completed.current = resultViewed.current = false;
    scrollMilestones.current.clear();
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

  return (
    <div className={'lc-page' + (result ? ' lc-result-page' : '')} lang="es">
      <main className="lc-main">
        <header className="lc-brand"><img src="/icon.svg" width="30" height="30" alt="" /><span>Crochela<span className="lc-brand-dot">.</span></span></header>
        {question ? <>
          <div className="lc-progress">
            {step > 0 && <button type="button" className="lc-back" onClick={() => setStep(step - 1)}><ChevronLeft size={16} /> Volver</button>}
            <div className="lc-progress-body">
              <div className="lc-progress-label"><span>Pregunta {step + 1} de {questions.length}</span><strong>{step === questions.length - 1 ? '¡Última!' : 'Faltan ' + (questions.length - step - 1)}</strong></div>
              <div className="lc-progress-track" role="progressbar" aria-label="Progreso del cuestionario" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step + 1}>
                {questions.map((_, i) => <span key={i} className={i <= step ? 'lc-progress-filled' : ''} />)}
              </div>
            </div>
          </div>
          <section className="lc-question" key={step} aria-labelledby="lc-heading">
            <div className="lc-question-title">
              <p>Pregunta {step + 1}</p>
              <h1 ref={heading} id="lc-heading" tabIndex={-1}>{question.title}</h1>
              {'hint' in question && <span>{question.hint}</span>}
            </div>
            <div className={'lc-options' + ('list' in question ? ' lc-options-list' : '')}>
              {question.options.map(({ label, icon: Icon }, i) => <button key={label} type="button" aria-pressed={answers[step] === i} onClick={() => select(i)}>
                <Icon size={23} strokeWidth={1.65} aria-hidden="true" /><span>{label}</span>{'list' in question && <ArrowRight className="lc-option-arrow" size={15} aria-hidden="true" />}
              </button>)}
            </div>
          </section>
        </> : personalizing ? (
          <section className="lc-personal" aria-labelledby="lc-personal-heading">
            <div className="lc-complete"><CheckCircle2 size={17} /> ¡Cuestionario completo!</div>
            <h1 ref={heading} tabIndex={-1} id="lc-personal-heading">¡Ya casi está!</h1>
            <p>Tu recomendación está lista. ¿Cómo te gustaría que te llamemos?</p>
            <form onSubmit={showResult}>
              <label htmlFor="lc-name">Tu nombre (opcional)</label>
              <input id="lc-name" autoComplete="given-name" value={name} onChange={event => setName(event.target.value)} maxLength={60} placeholder="Escribe tu nombre" />
              <p className="lc-small">Solo lo usamos para personalizar el resultado en esta pantalla.</p>
              <button type="submit" className="lc-cta">Ver mi resultado <ArrowRight size={18} /></button>
            </form>
            <button type="button" className="lc-text-btn" onClick={() => {setName(''); showResult();}}>Prefiero continuar sin escribir mi nombre</button>
            <button type="button" className="lc-back" onClick={() => setStep(questions.length - 1)}><ArrowLeft size={15} /> Volver</button>
          </section>
        ) : <>
          <div className="lc-result-label"><CheckCircle2 size={16} /> Tu resultado está listo</div>
          <section className="lc-profile">
            <div className="lc-profile-icon"><Sparkles size={33} strokeWidth={1.6} /></div>
            <div>
              <p className="lc-eyebrow">Tu perfil de crochet</p>
              <h1 ref={heading} tabIndex={-1}>{recommendation.profile}</h1>
              <p>{firstName ? firstName + ', nos' : 'Nos'} contaste que guardas tus patrones {recommendation.storageText}. {recommendation.countingText} {recommendation.priceText}</p>
            </div>
            <div className="lc-profile-tip">{recommendation.priority}</div>
          </section>
          <section className="lc-solutions" aria-labelledby="lc-solutions-title">
            <h2 id="lc-solutions-title">Así puede ayudarte Crochela</h2>
            <article><FolderOpen size={20} /><div><strong>Todos tus patrones a mano.</strong> Encuentra ideas y guarda tus favoritos en un solo lugar.</div></article>
            <article><Layers size={20} /><div><strong>Retoma sin volver a contar.</strong> Registra las vueltas y continúa tu proyecto donde lo dejaste.</div></article>
            <article><Calculator size={20} /><div><strong>Valora cada hora de trabajo.</strong> Calcula materiales, mano de obra y el precio de tus piezas.</div></article>
          </section>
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
          <ScreenshotGallery />
          <section className="lc-gift" aria-labelledby="lc-gift-heading">
            <img src={'/quiz-regalos/' + gift.file + '.webp'} width="88" height="88" loading="lazy" alt="" />
            <div>
              <p>Tu regalo por completar el cuestionario</p>
              <h2 id="lc-gift-heading">{gift.title}</h2>
              <a
                href={'/quiz-regalos/' + gift.file + '.pdf'}
                download
                onClick={() => {
                  trackMeta('GiftDownload', { gift_id: gift.file }, undefined, true);
                  trackMeta('ButtonClick', { button_id: 'descargar_regalo' }, undefined, true);
                }}
              >
                <Download size={17} /> Descargar gratis
              </a>
            </div>
          </section>
          <DemoPattern />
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
          <a
            className="lc-support"
            href={'https://wa.me/5522981383963?text=' + encodeURIComponent('¡Hola! Vengo del cuestionario de Crochela y tengo una duda antes de comprar.')}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMeta('ButtonClick', { button_id: 'whatsapp_dudas' }, undefined, true)}
          >
            <MessageCircle size={17} /> ¿Tienes dudas? Escríbenos por WhatsApp
          </a>
          <button type="button" className="lc-text-btn" onClick={restart}><RotateCcw size={14} /> Repetir el cuestionario</button>
        </>}
        <footer className="lc-footer"><button type="button" onClick={onOpenPrivacy}>Preferencias de privacidad</button>{result && countryFromDbip && <a className="lc-geo-credit" href="https://db-ip.com" target="_blank" rel="noopener noreferrer">Geolocalización IP por DB-IP</a>}</footer>
      </main>
    </div>
  );
}
