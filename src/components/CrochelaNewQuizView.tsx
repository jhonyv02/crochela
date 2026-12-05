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
import type { PublicCheckoutConfig } from './MercadoPagoBrick';

const photos = {
  atelier: { src: atelier, alt: 'Fios e peças de crochê em um ateliê' },
  booties: { src: booties, alt: 'Par de sapatinhos de crochê' },
  bag: { src: bag, alt: 'Bolsa feita em crochê' },
  blanket: { src: blanket, alt: 'Manta de crochê' },
  basket: { src: basket, alt: 'Cesto de crochê para vaso' },
  coasters: { src: coasters, alt: 'Conjunto de porta-copos de crochê' },
  beanie: { src: beanie, alt: 'Gorro infantil de crochê' },
  bunny: { src: bunny, alt: 'Coelho feito em crochê' },
};

const questions = [
  {
    title: 'Você já sabe fazer crochê?',
    photo: photos.atelier,
    replyPhoto: photos.booties,
    choices: [
      { label: 'Já faço há bastante tempo', reply: 'Então você já pode explorar modelos diferentes e usar o contador de carreiras para acompanhar as receitas mais longas.' },
      { label: 'Sei o básico', reply: 'Comece por uma receita do seu nível, com a lista de materiais e o passo a passo juntos. Assim você pratica os pontos que já conhece.' },
      { label: 'Nunca peguei na agulha', reply: 'Comece com um projeto iniciante. Escolha uma peça pequena e confira o fio e a agulha indicados antes de fazer os primeiros pontos.' },
    ],
  },
  {
    title: 'O que você mais quer fazer com o crochê?',
    photo: photos.bunny,
    replyPhoto: photos.bag,
    choices: [
      { label: 'Fazer peças para vender', reply: 'Escolha um modelo que você consegue repetir e anote material e tempo. A calculadora da Crochela ajuda a incluir os dois no preço da peça.' },
      { label: 'Organizar as encomendas que já faço', reply: 'Salve as receitas que você usa com frequência e acompanhe o tempo de cada peça. Esses dados ajudam a planejar a próxima encomenda.' },
      { label: 'Fazer peças bonitas para usar ou presentear', reply: 'Escolha o tipo de peça primeiro. Na biblioteca da Crochela você pode buscar receitas por categoria e salvar suas favoritas.' },
      { label: 'Ter um hobby para relaxar', reply: 'Vale escolher uma peça pequena e ir no seu ritmo. Você pode marcar o progresso e retomar quando tiver vontade.' },
    ],
  },
  {
    title: 'Qual é o seu maior desafio com o crochê hoje?',
    photo: photos.blanket,
    replyPhoto: photos.basket,
    choices: [
      { label: 'Minhas peças não ficam como eu quero', reply: 'Antes de começar, confira os materiais e as medidas da receita. Ter essas informações junto do passo a passo facilita seguir a peça.' },
      { label: 'Eu até faço, mas tenho dúvida de quanto cobrar', reply: 'Some o material e a mão de obra antes de passar o orçamento. A calculadora do app ajuda a colocar esses valores na mesma conta.' },
      { label: 'Salvo várias receitas e não sei por onde começar', reply: 'Filtre por nível e escolha uma única receita para começar. Salve as outras nos favoritos para revisar depois.' },
      { label: 'Sempre esqueço em qual carreira parei', reply: 'Use o contador a cada carreira concluída. Na próxima vez, você consegue consultar onde parou pelo celular.' },
    ],
  },
  {
    title: 'Quanto tempo você consegue separar para fazer crochê?',
    photo: photos.coasters,
    replyPhoto: photos.beanie,
    choices: [
      { label: 'Tenho um tempo livre durante a semana', reply: 'Dá para escolher uma receita, separar os materiais e avançar por etapas ao longo da semana.' },
      { label: 'Só um pouquinho por dia', reply: 'Faça algumas carreiras de cada vez. O contador ajuda a retomar o projeto no dia seguinte.' },
      { label: 'Minha rotina é corrida', reply: 'Reserve as peças maiores para depois. Uma receita pequena, com o progresso marcado, cabe melhor nos intervalos.' },
    ],
  },
];

const recommendations = [
  'Comece por uma peça que você pode repetir e calcule quanto ela custa antes de colocar à venda.',
  'Escolha uma receita que já funciona para suas encomendas e registre o tempo que leva para terminar cada peça.',
  'Escolha uma receita adequada ao seu nível e confira os materiais antes de começar sua peça.',
  'Escolha uma peça pequena para fazer no seu ritmo e marque as carreiras para retomar quando quiser.',
];

const formatBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const actionClass = 'flex min-h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#4b6c17] px-4 py-3 text-center font-bold text-white hover:bg-[#3b5711] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4b6c17]';

function funnelHref(path: string) {
  const source = new URLSearchParams(window.location.search);
  const target = new URL(path, window.location.origin);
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
  const [price, setPrice] = useState<number | null>(null);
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
    if (!hasStarted) return;
    const request = new AbortController();
    void fetch('/api/checkout/config', { cache: 'no-store', signal: request.signal }).then(async response => {
      if (!response.ok) return;
      const config: PublicCheckoutConfig = await response.json();
      const amount = config.amountCents ?? config.displayAmountCents;
      if (config.priceSource !== 'invalid' && typeof amount === 'number' && amount > 0) setPrice(amount);
    }).catch(() => {});
    return () => request.abort();
  }, [hasStarted]);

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
        trackMeta('QuizComplete', {}, undefined, true);
      }
      setStep(resultStep);
    }, 75);
    return () => window.clearInterval(timer);
  }, [loading, resultStep]);

  function advance() {
    if (intro && !started.current) {
      started.current = true;
      trackMeta('QuizStart', {}, undefined, true);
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
    <div className="min-h-screen bg-white text-[#20241a]">
      <main className="mx-auto w-full max-w-[480px] px-4 pb-6 pt-5 sm:pt-8">
        <div className="relative mb-5 flex items-center gap-3 sm:mb-6">
          {!intro && (
            <button type="button" aria-label="Voltar" onClick={() => setStep(result ? loadingStep - 1 : step - 1)} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[#4b6c17] hover:bg-[#eef2e6]">
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
          )}
          <progress aria-label="Progresso do quiz" max={resultStep + 1} value={step + 1} className="h-2 w-full appearance-none overflow-hidden rounded-full bg-[#eaf0e2] [&::-moz-progress-bar]:bg-[#4b6c17] [&::-webkit-progress-bar]:bg-[#eaf0e2] [&::-webkit-progress-value]:bg-[#4b6c17]" />
        </div>
        {!loading && <img src={photo.src} alt={photo.alt} width={448} height={336} decoding="async" fetchPriority={intro ? 'high' : 'auto'} className="aspect-[4/3] w-full rounded-2xl bg-[#f5f0e8] object-cover max-sm:max-h-[280px]" />}

        {intro ? (
          <section className="mt-5 text-center">
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-[28px]">Qual é o seu próximo passo no crochê?</h1>
            <p className="my-5 leading-relaxed text-[#43483c]">Responda quatro perguntas e descubra como a Crochela pode ajudar você a fazer sua próxima peça.</p>
            <button type="button" onClick={advance} className={actionClass}>Quero descobrir meu caminho</button>
          </section>
        ) : loading ? (
          <section className="flex min-h-[48svh] flex-col justify-center" aria-labelledby="quiz-loading">
            <div className="mb-2 flex items-center justify-between text-sm font-bold">
              <h1 ref={node => { focusTarget.current = node; }} tabIndex={-1} id="quiz-loading" className="focus:outline-none">Carregando...</h1>
              <span aria-hidden="true">{loadingProgress}%</span>
            </div>
            <progress aria-label="Preparando sua recomendação" max={100} value={loadingProgress} className="h-3 w-full appearance-none overflow-hidden rounded-full bg-[#ececec] [&::-moz-progress-bar]:bg-[#4b6c17] [&::-webkit-progress-bar]:bg-[#ececec] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#4b6c17]" />
            <p className="mt-3 text-center text-[#43483c]">Aguarde um instante enquanto preparamos sua recomendação.</p>
          </section>
        ) : result ? (
          <section className="mt-5 text-center">
            <h1 ref={node => { focusTarget.current = node; }} tabIndex={-1} className="font-display text-2xl font-bold leading-tight focus:outline-none sm:text-[28px]">Sua recomendação está pronta</h1>
            <p className="mt-4 leading-relaxed">{recommendations[answers[1]]}</p>
            <p className="mb-5 mt-3 leading-relaxed">A Crochela é o aplicativo para encontrar receitas, acompanhar suas carreiras e calcular o preço das suas peças pelo celular.</p>
            <PlanOffers hrefFor={plan=>funnelHref('/checkout?plan='+plan)} onChoose={plan=>trackMeta('QuizCheckoutClick',{content_ids:['crochela'],value:planPrice(plan)/100,currency:'BRL',plan},undefined,true)} />
            <p className="mt-3 text-sm text-[#555c4a]">Pagamento único pelo Mercado Pago</p>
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
                  <button key={choice.label} type="button" aria-pressed={selected} onClick={() => select(index)} className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#d9ddd3] bg-white px-3 py-3 text-left shadow-sm hover:border-[#4b6c17] hover:bg-[#f5f7f0] aria-pressed:border-[#4b6c17] aria-pressed:bg-[#eef2e6]">
                    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-[#cdd3c5] text-[#4b6c17]">{selected && <Check className="size-4" />}</span>
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <footer className="pb-4 text-center">
        <button type="button" onClick={onOpenPrivacy} className="min-h-11 cursor-pointer text-xs text-[#555c4a] underline underline-offset-2">Preferências de privacidade</button>
      </footer>
    </div>
  );
}
