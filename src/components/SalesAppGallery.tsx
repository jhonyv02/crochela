import { language, tr } from '../i18n';
import { paymentMarket } from '../paymentMarket';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const screens = [
  {
    image: 'receitas-moda',
    title: tr("Escolha sua próxima peça", "Elige tu próxima pieza"),
    description: tr("Passeie pelas receitas de bolsas, vestidos e peças de verão até encontrar a que você quer fazer.", "Explora los patrones de bolsos, vestidos y prendas de verano hasta encontrar la que quieres tejer."),
    alt: 'Categorias da biblioteca da Crochela, incluindo vestidos, croppeds, saias de praia e bolsas.',
  },
  {
    image: 'contador',
    title: tr("Terminou uma carreira? Toque no +1", "¿Terminaste una vuelta? Pulsa +1"),
    description: tr("O contador acompanha o progresso da receita para você retomar a peça sem ter que recontar.", "El contador registra el progreso del patrón para que retomes la pieza sin volver a contar."),
    alt: 'Contador de carreiras sincronizado com a receita, com um botão grande para avançar.',
  },
  {
    image: 'aprenda-croche',
    title: tr("Aprenda os pontos no seu ritmo", "Aprende los puntos a tu ritmo"),
    description: tr("Comece com guias para iniciantes e consulte videoaulas, abreviações, agulhas e medidas quando precisar.", "Comienza con guías para principiantes y consulta clases en video, abreviaturas, agujas y medidas cuando lo necesites."),
    alt: 'Área Aprenda Crochê com guias por nível, pontos, abreviações, agulhas, medidas e videoaulas.',
  },
  {
    image: 'retomar-projeto',
    title: tr("Volte de onde você parou", "Continúa donde lo dejaste"),
    description: tr("Abra o aplicativo e veja qual peça estava fazendo, em que etapa parou e quanto já avançou.", "Abre la aplicación y revisa qué pieza estabas tejiendo, en qué paso te quedaste y cuánto avanzaste."),
    alt: 'Tela inicial do aplicativo com uma receita em andamento e o botão Continuar de onde parei.',
  },
  {
    image: 'receitas-casa',
    title: tr("Encontre ideias para cada projeto", "Encuentra ideas para cada proyecto"),
    description: tr("Explore decoração, peças infantis e amigurumis, além das receitas para vestir.", "Explora decoración, prendas infantiles y amigurumis, además de patrones de ropa."),
    alt: 'Categorias da biblioteca de acessórios, decoração, cama, mesa e banho, infantil, moda praia e amigurumis.',
  },
  {
    image: 'atalhos',
    title: tr("Tenha tudo à mão", "Tenlo todo a mano"),
    description: tr("Vá direto às receitas, ao contador, à calculadora ou aos guias de pontos pela tela inicial.", "Accede a los patrones, al contador, a la calculadora o a las guías de puntos desde la pantalla de inicio."),
    alt: 'Atalhos rápidos para encontrar receitas, calcular preço, contar carreiras e aprender pontos.',
  },
  {
    image: 'ferramentas',
    title: tr("Planeje a peça antes de começar", "Planifica la pieza antes de comenzar"),
    description: tr("Estime a quantidade de novelos, calcule o preço e acompanhe a execução no mesmo lugar.", "Estima la cantidad de ovillos, calcula el precio y sigue el trabajo en un solo lugar."),
    alt: 'Área de ferramentas com contador de carreiras, calculadora de preço e calculadora de materiais.',
  },
  {
    image: 'contadores-avulsos',
    title: tr("Conte as carreiras da sua própria criação", "Cuenta las vueltas de tu propia creación"),
    description: tr("Crie um contador com o nome da peça, inclusive para projetos que você começou fora da Crochela.", "Crea un contador con el nombre de la pieza, incluso para proyectos que comenzaste fuera de Crochela."),
    alt: 'Controle de carreiras e campo para dar um nome a um contador avulso.',
  },
  {
    image: 'minhas-pecas',
    title: tr("Guarde o fio, a cor e suas anotações", "Guarda el hilo, el color y tus notas"),
    description: tr("Cadastre suas peças com foto e acompanhe o que está em andamento, pausado ou concluído.", "Registra tus piezas con fotos y revisa cuáles están en curso, en pausa o terminadas."),
    alt: 'Tela Minhas peças com botão para criar um projeto e abas de andamento, conclusão, pausa e favoritos.',
  },
  {
    image: 'meu-negocio',
    title: tr("Saiba quanto cobrar por uma peça", "Descubre cuánto cobrar por una pieza"),
    description: tr("Some material, tempo e extras, defina a margem e acompanhe encomendas e estoque de fios.", "Suma materiales, tiempo y extras, define el margen y controla pedidos e inventario de hilos."),
    alt: 'Área Meu Negócio com calculadora de preço, encomendas, clientes, estoque de fios e catálogo.',
  },
  {
    image: 'orcamento-whatsapp',
    title: tr("Mande o orçamento pelo WhatsApp", "Envía el presupuesto por WhatsApp"),
    description: tr("Use o preço sugerido pela calculadora para preparar um orçamento com o nome da peça e o prazo de entrega.", "Usa el precio sugerido por la calculadora para preparar un presupuesto con el nombre de la pieza y el plazo de entrega."),
    alt: 'Calculadora com exemplo de preço sugerido e opção de abrir o orçamento no WhatsApp.',
  },
];

export function SalesAppGallery() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateEdges = () => {
      const start = track.scrollLeft <= 1;
      const end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };

    updateEdges();
    track.addEventListener('scroll', updateEdges, { passive: true });
    const resizeObserver = new ResizeObserver(updateEdges);
    resizeObserver.observe(track);

    return () => {
      track.removeEventListener('scroll', updateEdges);
      resizeObserver.disconnect();
    };
  }, []);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const [first, second] = Array.from(track.children);
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const position = track.scrollLeft / step;
    const next = direction === 1 ? Math.floor(position + 0.01) + 1 : Math.ceil(position - 0.01) - 1;
    const left = Math.max(0, Math.min(next * step, track.scrollWidth - track.clientWidth));

    track.scrollTo({ left });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  return (
    <section id="por-dentro" aria-labelledby="app-gallery-title" className="scroll-mt-14 bg-[#fff8fa] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="max-w-2xl">
            <h2 id="app-gallery-title" className="font-display text-3xl font-bold leading-tight text-[#35152e] sm:text-4xl">
              {tr("Veja a Crochela por dentro", "Conoce Crochela por dentro")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#604858] sm:text-base">
              {tr("Da escolha da receita ao preço da peça pronta, veja nas telas reais como você pode usar a Crochela pelo celular.", "Desde la elección del patrón hasta el precio de la pieza terminada, mira en las pantallas reales cómo puedes usar Crochela desde tu celular.")}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[#8e194b]">
            <p id="app-gallery-hint" className="mr-1 text-sm font-semibold">
              <span className="sm:hidden">{tr("Deslize para o lado", "Desliza hacia un lado")}</span>
              <span className="hidden sm:inline">{tr("Use as setas para ver mais telas", "Usa las flechas para ver más pantallas")}</span>
            </p>
            <button
              type="button"
              aria-label={tr("Voltar uma tela", "Retroceder una pantalla")}
              aria-controls="app-gallery-track"
              disabled={edges.start}
              onClick={() => move(-1)}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#d9a9be] bg-white hover:bg-[#fce0eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a71951] disabled:cursor-default disabled:opacity-40"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={tr("Avançar uma tela", "Avanzar una pantalla")}
              aria-controls="app-gallery-track"
              disabled={edges.end}
              onClick={() => move(1)}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#d9a9be] bg-white hover:bg-[#fce0eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a71951] disabled:cursor-default disabled:opacity-40"
            >
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        {language !== 'es' && paymentMarket !== 'international' && (
          <figure className="mx-auto mb-8 w-full max-w-[320px]">
            <figcaption className="mb-2 text-center text-sm font-semibold text-[#604858]">
              Demonstração do aplicativo · 1 min e 34 s
            </figcaption>
            <video
              aria-label="Demonstração em vídeo da Crochela"
              className="aspect-[9/16] w-full rounded-2xl bg-[#35152e]"
              controls
              playsInline
              preload="none"
              poster="/demonstracao/crochela.webp"
              width={540}
              height={960}
            >
              <source src="/demonstracao/crochela.mp4" type="video/mp4" />
              <a href="/demonstracao/crochela.mp4">Abra o vídeo da Crochela</a>
            </video>
          </figure>
        )}
        <ul
          id="app-gallery-track"
          ref={trackRef}
          aria-label={tr("Telas do aplicativo Crochela", "Capturas reales de Crochela")}
          aria-describedby="app-gallery-hint"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 motion-safe:scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a71951]"
        >
          {screens.map(({ image, title, description, alt }) => (
            <li key={image} className="w-[78%] max-w-[292px] shrink-0 snap-start rounded-2xl border border-[#edd0dc] bg-white p-3 sm:w-[42%] lg:w-[calc((100%-3rem)/4)]">
              <figure>
                <img
                  src={`/telas-app/visita/${image}.webp`}
                  width={385}
                  height={835}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded-xl border border-[#ede7e1]"
                />
                <figcaption className="px-1 pb-1 pt-3">
                  <h3 className="text-base font-bold text-[#35152e]">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#604858]">{description}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
