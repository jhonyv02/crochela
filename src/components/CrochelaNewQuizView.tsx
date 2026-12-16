import { language, tr } from '../i18n';
import { paymentMarket } from '../paymentMarket';
import { PlanOffers } from './PlanOffers';
import { planPrice } from '../plans';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import atelier from '../assets/images/hero_crochela_atelier_1795482932587.webp';
import booties from '../assets/images/crochet_baby_booties_1795484518430.webp';
import bag from '../assets/images/crochet_bag_tote_1795482934827.webp';
import blanket from '../assets/images/crochet_baby_blanket_1795482935238.webp';
import basket from '../assets/images/crochet_plant_basket_1795484519795.webp';
import coasters from '../assets/images/crochet_coaster_set_1795484518546.webp';
import beanie from '../assets/images/crochet_baby_beanie_1795559474678.webp';
import bunny from '../assets/images/crochet_amigurumi_bunny_1795559473646.webp';
import { trackMeta } from '../tracking/browser';
import { UTM_KEYS } from '../tracking/shared';

const photos = {
  atelier: { src: atelier, alt: tr("Fios e peças de crochê em um ateliê", "Hilos y piezas de crochet en un taller") },
  booties: { src: booties, alt: tr("Par de sapatinhos de crochê", "Par de zapatitos de crochet") },
  bag: { src: bag, alt: tr("Bolsa feita em crochê", "Bolso de crochet") },
  blanket: { src: blanket, alt: tr("Manta de crochê", "Manta de crochet") },
  basket: { src: basket, alt: tr("Cesto de crochê para vaso", "Cesta de crochet para maceta") },
  coasters: { src: coasters, alt: tr("Conjunto de porta-copos de crochê", "Juego de posavasos de crochet") },
  beanie: { src: beanie, alt: tr("Gorro infantil de crochê", "Gorro infantil de crochet") },
  bunny: { src: bunny, alt: tr("Coelho feito em crochê", "Conejo de crochet") },
};

const questions = [
  {
    title: tr("Você já sabe fazer crochê?", "¿Ya sabes tejer a crochet?"),
    photo: photos.atelier,
    replyPhoto: photos.booties,
    choices: [
      { label: tr("Já faço há bastante tempo", "Llevo bastante tiempo tejiendo"), reply: tr("Então você já pode explorar modelos diferentes e usar o contador de carreiras para acompanhar as receitas mais longas.", "Entonces puedes explorar diferentes modelos y usar el contador de vueltas para seguir los patrones más largos.") },
      { label: tr("Sei o básico", "Sé lo básico"), reply: tr("Comece por uma receita do seu nível, com a lista de materiais e o passo a passo juntos. Assim você pratica os pontos que já conhece.", "Empieza con un patrón de tu nivel, con la lista de materiales y las instrucciones paso a paso. Así practicas los puntos que ya conoces.") },
      { label: tr("Nunca peguei na agulha", "Nunca he usado una aguja de crochet"), reply: tr("Comece com um projeto iniciante. Escolha uma peça pequena e confira o fio e a agulha indicados antes de fazer os primeiros pontos.", "Empieza con un proyecto para principiantes. Elige una pieza pequeña y revisa el hilo y la aguja indicados antes de hacer los primeros puntos.") },
    ],
  },
  {
    title: tr("O que você mais quer fazer com o crochê?", "¿Qué te gustaría hacer con el crochet?"),
    photo: photos.bunny,
    replyPhoto: photos.bag,
    choices: [
      { label: tr("Fazer peças para vender", "Tejer piezas para vender"), reply: tr("Escolha um modelo que você consegue repetir e anote material e tempo. A calculadora da Crochela ajuda a incluir os dois no preço da peça.", "Elige un modelo que puedas repetir y registra el material y el tiempo. La calculadora de Crochela te ayuda a incluir ambos en el precio.") },
      { label: tr("Organizar as encomendas que já faço", "Organizar los pedidos que ya tengo"), reply: tr("Salve as receitas que você usa com frequência e acompanhe o tempo de cada peça. Esses dados ajudam a planejar a próxima encomenda.", "Guarda los patrones que usas con frecuencia y registra el tiempo de cada pieza. Estos datos te ayudan a planificar tu próximo pedido.") },
      { label: tr("Fazer peças bonitas para usar ou presentear", "Tejer piezas bonitas para usar o regalar"), reply: tr("Escolha o tipo de peça primeiro. Na biblioteca da Crochela você pode buscar receitas por categoria e salvar suas favoritas.", "Elige primero el tipo de pieza. En la biblioteca de Crochela puedes buscar patrones por categoría y guardar tus favoritos.") },
      { label: tr("Ter um hobby para relaxar", "Tener un pasatiempo para relajarme"), reply: tr("Vale escolher uma peça pequena e ir no seu ritmo. Você pode marcar o progresso e retomar quando tiver vontade.", "Elige una pieza pequeña y avanza a tu ritmo. Puedes registrar tu progreso y continuar cuando quieras.") },
    ],
  },
  {
    title: tr("Qual é o seu maior desafio com o crochê hoje?", "¿Cuál es tu mayor reto con el crochet hoy?"),
    photo: photos.blanket,
    replyPhoto: photos.basket,
    choices: [
      { label: tr("Minhas peças não ficam como eu quero", "Mis piezas no quedan como quiero"), reply: tr("Antes de começar, confira os materiais e as medidas da receita. Ter essas informações junto do passo a passo facilita seguir a peça.", "Antes de empezar, revisa los materiales y las medidas del patrón. Tener esa información junto a las instrucciones facilita el trabajo.") },
      { label: tr("Eu até faço, mas tenho dúvida de quanto cobrar", "Sé tejer, pero no sé cuánto cobrar"), reply: tr("Some o material e a mão de obra antes de passar o orçamento. A calculadora do app ajuda a colocar esses valores na mesma conta.", "Suma los materiales y la mano de obra antes de dar un presupuesto. La calculadora te ayuda a incluir ambos valores.") },
      { label: tr("Salvo várias receitas e não sei por onde começar", "Guardo muchos patrones y no sé por dónde empezar"), reply: tr("Filtre por nível e escolha uma única receita para começar. Salve as outras nos favoritos para revisar depois.", "Filtra por nivel y elige un solo patrón para empezar. Guarda los demás en favoritos.") },
      { label: tr("Sempre esqueço em qual carreira parei", "Siempre olvido en qué vuelta me quedé"), reply: tr("Use o contador a cada carreira concluída. Na próxima vez, você consegue consultar onde parou pelo celular.", "Usa el contador cada vez que termines una vuelta. La próxima vez podrás consultar dónde te quedaste desde tu celular.") },
    ],
  },
  {
    title: tr("Quanto tempo você consegue separar para fazer crochê?", "¿Cuánto tiempo puedes dedicar al crochet?"),
    photo: photos.coasters,
    replyPhoto: photos.beanie,
    choices: [
      { label: tr("Tenho um tempo livre durante a semana", "Tengo tiempo libre durante la semana"), reply: tr("Dá para escolher uma receita, separar os materiais e avançar por etapas ao longo da semana.", "Puedes elegir un patrón, preparar los materiales y avanzar paso a paso durante la semana.") },
      { label: tr("Só um pouquinho por dia", "Solo un ratito al día"), reply: tr("Faça algumas carreiras de cada vez. O contador ajuda a retomar o projeto no dia seguinte.", "Teje unas vueltas cada vez. El contador te ayuda a retomar el proyecto al día siguiente.") },
      { label: tr("Minha rotina é corrida", "Tengo una rutina muy ocupada"), reply: tr("Reserve as peças maiores para depois. Uma receita pequena, com o progresso marcado, cabe melhor nos intervalos.", "Deja las piezas grandes para después. Un patrón pequeño, con el progreso registrado, se adapta mejor a tus ratos libres.") },
    ],
  },
];

const recommendations = [
  tr("Comece por uma peça que você pode repetir e calcule quanto ela custa antes de colocar à venda.", "Empieza con una pieza que puedas repetir y calcula su costo antes de ponerla a la venta."),
  tr("Escolha uma receita que já funciona para suas encomendas e registre o tempo que leva para terminar cada peça.", "Elige un patrón que ya te funcione para tus pedidos y registra cuánto tardas en terminar cada pieza."),
  tr("Escolha uma receita adequada ao seu nível e confira os materiais antes de começar sua peça.", "Elige un patrón adecuado a tu nivel y revisa los materiales antes de empezar."),
  tr("Escolha uma peça pequena para fazer no seu ritmo e marque as carreiras para retomar quando quiser.", "Elige una pieza pequeña para tejer a tu ritmo y registra las vueltas para continuar cuando quieras."),
];

const actionClass = 'flex min-h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#AD526F] px-4 py-3 text-center font-bold text-white hover:bg-[#78374F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AD526F]';

function funnelHref(path: string) {
  const source = new URLSearchParams(window.location.search);
  const target = new URL(path, window.location.origin);
  if (language === 'es' || source.has('lang')) target.searchParams.set('lang', language);
  target.searchParams.set('market', paymentMarket);
  for (const key of [...UTM_KEYS, 'fbclid']) {
    const value = source.get(key);
    if (value && value.length <= (key === 'fbclid' ? 500 : 200)) target.searchParams.set(key, value);
  }
  return target.pathname + target.search;
}

export function CrochelaQuizView({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const started = useRef(false);
  const completed = useRef(false);
  const focusTarget = useRef<HTMLElement>(null);
  const intro = step === 0;
  const loadingStep = questions.length * 2 + 1;
  const resultStep = loadingStep + 1;
  const loading = step === loadingStep;
  const result = step === resultStep;
  const questionIndex = Math.floor((step - 1) / 2);
  const question = questions[questionIndex];
  const showingReply = step % 2 === 0 && !!question;
  const answer = question?.choices[answers[questionIndex]];
  const photo = intro || result || loading ? photos.atelier : showingReply ? question.replyPhoto : question.photo;
  const nextPhoto = question && (showingReply ? questions[questionIndex + 1]?.photo ?? photos.atelier : question.replyPhoto);
  const hasStarted = !intro;

  useEffect(() => {
    if (started.current) {
      window.scrollTo(0, 0);
      focusTarget.current?.focus({ preventScroll: true });
    }
  }, [step]);

  useEffect(() => {
    if (!hasStarted || !nextPhoto) return;
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = nextPhoto.src;
  }, [hasStarted, nextPhoto]);



  useEffect(() => {
    if (!loading) return;
    const duration = 1100;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const progress = Math.min(100, Math.round((performance.now() - start) / duration * 100));
      setLoadingProgress(progress);
      if (progress < 100) return;
      window.clearInterval(timer);
      if (!completed.current) {
        completed.current = true;
        try { trackMeta('QuizComplete', {}, undefined, true); } catch {}
      }
      setStep(resultStep);
    }, 75);
    return () => window.clearInterval(timer);
  }, [loading, resultStep]);

  function advance() {
    if (intro && !started.current) {
      started.current = true;
      try { trackMeta('QuizStart', {}, undefined, true); } catch {}
    }
    if (step === loadingStep - 1) setLoadingProgress(0);
    setStep(step + 1);
  }

  function select(index: number) {
    setAnswers(previous => {
      const updated = [...previous];
      updated[questionIndex] = index;
      return updated;
    });
    advance();
  }

  return (
    <div className="min-h-screen bg-white text-[#352A30]">
      <main className="mx-auto w-full max-w-[480px] px-4 pb-6 pt-5 sm:pt-8">
        <div className="relative mb-5 flex items-center gap-3 sm:mb-6">
          {!intro && (
            <button type="button" aria-label={tr("Voltar", "Volver")} onClick={() => setStep(result ? loadingStep - 1 : step - 1)} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[#78374F] hover:bg-[#F7E4E9]">
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
          )}
          <progress aria-label={tr("Progresso do quiz", "Progreso del cuestionario")} max={resultStep + 1} value={step + 1} className="h-2 w-full appearance-none overflow-hidden rounded-full bg-[#F7E4E9] [&::-moz-progress-bar]:bg-[#AD526F] [&::-webkit-progress-bar]:bg-[#F7E4E9] [&::-webkit-progress-value]:bg-[#AD526F]" />
        </div>
        {!loading && <img src={photo.src} alt={photo.alt} width={448} height={336} decoding="async" fetchPriority={intro ? 'high' : 'auto'} className="aspect-[4/3] w-full rounded-2xl bg-[#FFF9F3] object-cover max-sm:max-h-[280px]" />}

        {intro ? (
          <section className="mt-5 text-center">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-[28px]">{tr("Qual é o seu próximo passo no crochê?", "¿Cuál es tu próximo paso en el crochet?")}</h1>
            <p className="my-5 leading-relaxed text-[#786B72]">{tr("Responda quatro perguntas e descubra como a Crochela pode ajudar você a fazer sua próxima peça.", "Responde cuatro preguntas y descubre cómo Crochela puede ayudarte a tejer tu próxima pieza.")}</p>
            <button type="button" onClick={advance} className={actionClass}>{tr("Quero descobrir meu caminho", "Quiero descubrir mi camino")}</button>
          </section>
        ) : loading ? (
          <section className="flex min-h-[48svh] flex-col justify-center" aria-labelledby="quiz-loading">
            <div className="mb-2 flex items-center justify-between text-sm font-bold">
              <h1 ref={node => { focusTarget.current = node; }} tabIndex={-1} id="quiz-loading" className="focus:outline-none">{tr("Carregando...", "Cargando...")}</h1>
              <span aria-hidden="true">{loadingProgress}%</span>
            </div>
            <progress aria-label={tr("Preparando sua recomendação", "Preparando tu recomendación")} max={100} value={loadingProgress} className="h-3 w-full appearance-none overflow-hidden rounded-full bg-[#F7E4E9] [&::-moz-progress-bar]:bg-[#AD526F] [&::-webkit-progress-bar]:bg-[#F7E4E9] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#AD526F]" />
            <p className="mt-3 text-center text-[#786B72]">{tr("Aguarde um instante enquanto preparamos sua recomendação.", "Estamos preparando tu recomendación.")}</p>
          </section>
        ) : result ? (
          <section className="mt-5 text-center">
            <h1 ref={node => { focusTarget.current = node; }} tabIndex={-1} className="font-display text-2xl font-bold leading-tight focus:outline-none sm:text-[28px]">{tr("Sua recomendação está pronta", "Tu recomendación está lista")}</h1>
            <p className="mt-4 leading-relaxed">{recommendations[answers[1]]}</p>
            <p className="mb-5 mt-3 leading-relaxed">{tr("A Crochela é o aplicativo para encontrar receitas, acompanhar suas carreiras e calcular o preço das suas peças pelo celular.", "Crochela es la aplicación para encontrar patrones, contar tus vueltas y calcular el precio de tus piezas desde tu celular.")}</p>
            {language === 'es' && <p className="mb-3 text-sm">La traducción de la aplicación y los patrones está en curso. Consulta el precio en la página de pago.</p>}
            <PlanOffers hrefFor={plan=>funnelHref('/checkout?plan='+plan)} onChoose={plan=>trackMeta('QuizCheckoutClick',{content_ids:['crochela'],...(paymentMarket==='international'?{}:{value:planPrice(plan)/100,currency:'BRL'}),plan},undefined,true)} />
            <p className="mt-3 text-sm text-[#786B72]">{paymentMarket==='international'?tr('Pagamento único pela Cakto','Pago único por Cakto'):tr('Pagamento único pelo Mercado Pago','Pago único por Mercado Pago')}</p>
          </section>
        ) : showingReply ? (
          <section className="mt-5 text-center">
            <p ref={node => { focusTarget.current = node; }} tabIndex={-1} className="mb-5 leading-relaxed focus:outline-none">{answer?.reply}</p>
            <button type="button" onClick={advance} className={actionClass}>Continuar</button>
          </section>
        ) : (
          <section className="mt-5" aria-labelledby="quiz-question">
            <h1 ref={node => { focusTarget.current = node; }} tabIndex={-1} id="quiz-question" className="text-center font-display text-2xl font-bold leading-tight focus:outline-none sm:text-[28px]">{question.title}</h1>
            <div className="mt-5 grid gap-2.5">
              {question.choices.map((choice, index) => {
                const selected = answers[questionIndex] === index;
                return (
                  <button key={choice.label} type="button" aria-pressed={selected} onClick={() => select(index)} className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#EBDDE2] bg-white px-3 py-3 text-left shadow-sm hover:border-[#AD526F] hover:bg-[#F7E4E9] aria-pressed:border-[#AD526F] aria-pressed:bg-[#F7E4E9]">
                    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-[#EBDDE2] text-[#78374F]">{selected && <Check className="size-4" />}</span>
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <footer className="pb-4 text-center">
        <button type="button" onClick={onOpenPrivacy} className="min-h-11 cursor-pointer text-xs text-[#786B72] underline underline-offset-2">{tr("Preferências de privacidade", "Preferencias de privacidad")}</button>
      </footer>
    </div>
  );
}
