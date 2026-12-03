import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LockKeyhole, RotateCcw } from 'lucide-react';
import HERO_IMAGE from '../assets/images/hero_crochela_atelier_1795482932587.webp';
import { trackMeta } from '../tracking/browser';
import { SalesRecipeDemo } from './SalesRecipeDemo';
import { UTM_KEYS } from '../tracking/shared';
import type { Recipe, RecipeCategory } from '../types/crochet';
import type { PublicCheckoutConfig } from './MercadoPagoBrick';

// Keep checkout implementation and recipe catalogue out of the initial quiz bundle.
const formatBRLFromCents = (amount: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount / 100);

type Profile = 'aprender' | 'organizar' | 'vender';
type Choice = {
  label: string;
  feedback: string;
  points?: Partial<Record<Profile, number>>;
  categories?: RecipeCategory[];
};

const questions: { title: string; choices: Choice[] }[] = [
  {
    title: 'Em que fase você está no crochê?',
    choices: [
      { label: 'Quero fazer minha primeira peça', feedback: 'Uma peça para iniciantes ajuda você a praticar os pontos básicos e ver o resultado logo nas primeiras carreiras.', points: { aprender: 3 } },
      { label: 'Já sei alguns pontos e quero praticar mais', feedback: 'Repita os pontos que você já conhece em uma peça pequena antes de avançar para uma receita mais longa.', points: { aprender: 2, organizar: 1 } },
      { label: 'Já faço peças e quero render mais', feedback: 'Com a prática que você já tem, vale escolher uma receita que ajude a planejar materiais e acompanhar o progresso.', points: { organizar: 2 } },
      { label: 'Já faço ou aceito encomendas', feedback: 'Registre quanto tempo você leva em cada peça. Esse tempo entra na conta quando for montar um orçamento.', points: { vender: 2 } },
    ],
  },
  {
    title: 'Qual peça você faria agora?',
    choices: [
      { label: 'Uma bolsa', feedback: 'Procure uma bolsa do seu nível e confira se a receita lista a alça e as ferragens.', categories: ['Bolsas'] },
      { label: 'Um tapete ou peça para a casa', feedback: 'Escolha onde a peça vai ficar e confira as medidas da receita antes de começar.', categories: ['Tapetes', 'Decoração', 'Cama, Mesa e Banho'] },
      { label: 'Uma roupa de crochê', feedback: 'Confira as medidas, o fio e o caimento antes de escolher o modelo.', categories: ['Vestuário', 'Vestidos', 'Croppeds', 'Blusas e regatas', 'Conjuntos'] },
      { label: 'Um amigurumi', feedback: 'Para o primeiro amigurumi, escolha um modelo com poucas partes para costurar.', categories: ['Amigurumis'] },
    ],
  },
  {
    title: 'O que mais atrasa suas peças?',
    choices: [
      { label: 'Escolher o fio e entender a receita', feedback: 'Uma receita com lista de materiais ajuda a conferir o que você precisa antes da primeira carreira.', points: { aprender: 3 } },
      { label: 'Perder a carreira ou esquecer onde parei', feedback: 'Anote a última carreira concluída sempre que fizer uma pausa. Assim fica fácil retomar sem recontar tudo.', points: { organizar: 3 } },
      { label: 'Ficar procurando as receitas que salvei', feedback: 'Salve as receitas que quer fazer em uma lista curta de favoritas para achar a próxima peça em segundos.', points: { organizar: 2 } },
      { label: 'Fazer as contas para cobrar pela peça', feedback: 'Some os materiais e o tempo de trabalho antes de passar o valor da peça.', points: { vender: 3 } },
    ],
  },
  {
    title: 'O que mais ajudaria na sua próxima peça?',
    choices: [
      { label: 'Uma lista de materiais e o passo a passo por escrito', feedback: 'Leia a lista de materiais e a primeira etapa antes de pegar a agulha. Isso evita parar no meio por falta de fio ou acessório.', points: { aprender: 2 } },
      { label: 'Ouvir a etapa enquanto minhas mãos trabalham', feedback: 'A leitura em áudio da receita pode ajudar você a seguir a etapa com as mãos ocupadas.', points: { organizar: 2 } },
      { label: 'Um contador para retomar do ponto em que parei', feedback: 'Use o contador de carreiras durante o trabalho para saber exatamente de onde retomar.', points: { organizar: 2 } },
      { label: 'Uma conta que considere material e mão de obra', feedback: 'Anote os gastos e as horas da peça. A calculadora usa esses dados para ajudar a montar o preço.', points: { vender: 2 } },
    ],
  },
  {
    title: 'Qual é sua prioridade agora?',
    choices: [
      { label: 'Começar uma peça que eu consiga terminar', feedback: 'Uma receita do seu nível, com etapas claras e materiais fáceis de separar, é um bom ponto de partida.', points: { aprender: 5 } },
      { label: 'Manter minhas receitas e meu progresso em ordem', feedback: 'Uma biblioteca de favoritas e o contador de carreiras ajudam você a achar a receita e retomar a peça.', points: { organizar: 5 } },
      { label: 'Definir um preço para minhas peças com mais segurança', feedback: 'Uma conta com material e mão de obra dá uma base para decidir quanto cobrar.', points: { vender: 5 } },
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

export function CrochelaQuizView({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Choice[]>([]);
  const [price, setPrice] = useState<number | null>(null);
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [recipeLoadFailed, setRecipeLoadFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const started = useRef(false);
  const completed = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const questionIndex = Math.floor(step / 2);
  const question = questions[questionIndex];
  const isIntro = step === -1;
  const feedback = step % 2 === 1 && question ? answers[questionIndex]?.feedback : undefined;
  const showResult = step === questions.length * 2;
  const result = profiles[getProfile(answers)];
  const categories = answers[1]?.categories;
  const matchingRecipes = showResult && categories && recipes ? recipes.filter(recipe =>
    categories.includes(recipe.category) ||
    (categories.includes('Bolsas') && recipe.title.startsWith('Bolsa '))
  ) : [];
  const featuredRecipe = matchingRecipes.find(recipe => recipe.difficulty === 'Iniciante') ?? matchingRecipes[0];
  const demoRecipe = featuredRecipe ?? recipes?.[0];
  const shouldLoadRecipes = step >= 2;
  const shouldLoadPrice = step >= 0;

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
    if (started.current || isIntro) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [step, isIntro]);

  function start() {
    if (!started.current) {
      started.current = true;
      trackMeta('QuizStart', {}, undefined, true);
    }
    setStep(0);
  }

  function select(choice: Choice) {
    setAnswers(previous => {
      const updated = [...previous];
      updated[questionIndex] = choice;
      return updated;
    });
    setStep(step + 1);
  }

  function continueFromFeedback() {
    if (questionIndex === questions.length - 1 && !completed.current) {
      completed.current = true;
      trackMeta('QuizComplete', {}, undefined, true);
    }
    setStep(step + 1);
  }

  function restart() {
    setAnswers([]);
    setStep(-1);
  }

  return (
    <div className="min-h-screen bg-[#fff8fa] text-[#35152e]">
      <header className="border-b border-[#edd0dc] bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4 sm:px-8">
          <a href={funnelHref('/')} className="font-display text-xl font-bold text-[#a71951]">Crochela</a>
        </div>
      </header>

      {isIntro ? (
        <main className="mx-auto max-w-xl px-4 py-7 sm:px-8 sm:py-11">
          <section aria-labelledby="quiz-intro" className="rounded-3xl border border-[#edd0dc] bg-white p-5 shadow-sm sm:p-8">
            <img src={HERO_IMAGE} alt="Fios e peças de crochê em um ateliê" width={768} height={288} fetchPriority="high" className="aspect-[8/3] w-full rounded-2xl object-cover" />
            <h1 ref={heading} tabIndex={-1} id="quiz-intro" className="mt-5 font-display text-[28px] font-bold leading-tight focus:outline-none sm:text-4xl">
              Que peça de crochê combina com seu momento?
            </h1>
            <p className="mt-3 text-[#604858]">Responda 5 perguntas e receba uma sugestão de receita e um próximo passo para o seu nível. Sem cadastro.</p>
            <button type="button" onClick={start} className="mt-5 inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 font-bold text-white hover:bg-[#a2174c]">
              Descobrir minha próxima peça <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </section>
        </main>
      ) : question ? (
        <main className="mx-auto max-w-xl px-4 py-7 sm:px-8 sm:py-11">
          <section className="min-w-0 rounded-3xl border border-[#edd0dc] bg-white px-5 py-6 shadow-sm sm:p-8" aria-labelledby="quiz-question">
            <div className="mb-5">
              <p className="mb-2 text-sm font-semibold text-[#8e194b]">Pergunta {questionIndex + 1} de {questions.length}</p>
              <progress
                aria-label="Progresso do quiz"
                value={questionIndex + 1}
                max={questions.length}
                className="block h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-[#b91d59] [&::-webkit-progress-bar]:bg-[#f8e4ed] [&::-webkit-progress-value]:bg-[#b91d59]"
              />
            </div>
            {feedback ? (
              <>
                <h1 ref={heading} tabIndex={-1} id="quiz-question" className="font-display text-xl font-bold focus:outline-none sm:text-2xl">
                  {answers[questionIndex].label}
                </h1>
                <p className="mt-3 leading-relaxed text-[#604858]">{feedback}</p>
                <button type="button" onClick={continueFromFeedback} className="mt-5 inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 font-bold text-white hover:bg-[#a2174c]">
                  {questionIndex === questions.length - 1 ? 'Ver meu resultado' : 'Continuar'}
                  <ArrowRight aria-hidden="true" className="size-5" />
                </button>
              </>
            ) : (
              <>
                <h1 ref={heading} tabIndex={-1} id="quiz-question" className="font-display text-xl font-bold leading-snug focus:outline-none sm:text-2xl">{question.title}</h1>
                <div className="mt-4 grid gap-2.5" role="group" aria-labelledby="quiz-question">
                  {question.choices.map(choice => (
                    <button
                      key={choice.label}
                      type="button"
                      onClick={() => select(choice)}
                      className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#e8ccd9] bg-[#fffafd] px-4 py-3 text-left text-sm font-semibold text-[#51354a] hover:border-[#b91d59] hover:bg-[#fce9f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b91d59] sm:text-base"
                    >
                      {choice.label}<ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#a71951]" />
                    </button>
                  ))}
                </div>
              </>
            )}
            <button type="button" onClick={() => setStep(step - 1)} className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-[#8e194b]">
              <ArrowLeft aria-hidden="true" className="size-4" />Voltar
            </button>
          </section>
        </main>
      ) : (
        <main className="mx-auto max-w-5xl px-4 py-7 sm:px-8 sm:py-11">
          <div className="grid items-start gap-6 rounded-3xl border border-[#edd0dc] bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-[1fr_300px]">
            <section aria-labelledby="quiz-result">
              <p className="mb-2 text-sm font-semibold text-[#8e194b]">Sua recomendação Crochela</p>
              <h1 ref={heading} tabIndex={-1} id="quiz-result" className="font-display text-[30px] font-bold leading-tight focus:outline-none sm:text-4xl">{result.title}</h1>
              <p className="mt-3 text-base leading-relaxed text-[#604858]">{result.tip}</p>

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

              <div className="mt-5 rounded-xl border border-[#edd0dc] bg-[#fff8fa] p-4">
                <h2 className="font-bold">O que você recebe ao comprar</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#604858]">Acesso à Crochela com {recipes ? `${recipes.length} receitas` : 'receitas'} e ferramentas de crochê no celular, tablet ou computador. Você recebe acesso digital ao aplicativo.</p>
              </div>
              <a
                href={funnelHref('/checkout')}
                onClick={() => trackMeta('QuizCheckoutClick', {}, undefined, true)}
                className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#b91d59] px-4 py-3 text-center font-bold text-white hover:bg-[#a2174c] sm:w-auto"
              >
                {price === null ? 'Comprar acesso à Crochela' : `Quero acesso por ${formatBRLFromCents(price)}`}
                <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
              </a>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[#604858]">
                <LockKeyhole aria-hidden="true" className="size-4" />Pagamento único pelo Mercado Pago
              </p>
              <div className="mt-5 lg:hidden">
                <img src={`/telas-app/${result.image}.webp`} alt="Tela da Crochela mostrando o recurso recomendado" width={480} height={888} loading="lazy" decoding="async" className="mx-auto w-full max-w-[200px] rounded-2xl border border-[#edd0dc]" />
              </div>
              <div className="mt-5">
                {demoRecipe ? <SalesRecipeDemo key={demoRecipe.id} recipe={demoRecipe} /> : recipeLoadFailed ? (
                  <button type="button" onClick={() => setRetryCount(n => n + 1)} className="text-sm font-semibold text-[#8e194b] underline">Tentar carregar a demonstração novamente</button>
                ) : <p className="text-sm text-[#604858]" role="status">Preparando a receita de demonstração…</p>}
              </div>
              <details className="mt-4 rounded-xl border border-[#edd0dc] p-3">
                <summary className="cursor-pointer font-semibold text-[#8e194b]">Ver o aplicativo funcionando em vídeo</summary>
                <video controls playsInline preload="none" poster="/demonstracao/crochela.webp" className="mx-auto mt-3 w-full max-w-[260px] rounded-xl bg-[#35152e]" aria-label="Demonstração da Crochela">
                  <source src="/demonstracao/crochela.mp4" type="video/mp4" />
                  <a href="/demonstracao/crochela.mp4">Abrir demonstração</a>
                </video>
              </details>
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
