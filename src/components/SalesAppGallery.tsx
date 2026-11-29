const screens = [
  {
    image: 'biblioteca',
    title: 'Encontre sua próxima peça',
    description: 'Explore a biblioteca, busque por receita ou fio e salve suas favoritas.',
    alt: 'Biblioteca da Crochela no celular, com busca e cartões de receitas.',
  },
  {
    image: 'passo-a-passo',
    title: 'Acompanhe o passo a passo',
    description: 'Leia a receita ou ouça a etapa enquanto trabalha na peça.',
    alt: 'Etapa de preparação da receita de uma bolsa, com instruções e opção de áudio.',
  },
  {
    image: 'contador',
    title: 'Conte suas carreiras',
    description: 'Marque cada carreira concluída e acompanhe o tempo de trabalho na peça.',
    alt: 'Contador da receita com três carreiras marcadas e cronômetro logo abaixo.',
  },
  {
    image: 'calculadora',
    title: 'Calcule quanto cobrar',
    description: 'Estime o preço de venda a partir dos gastos e do seu tempo de trabalho.',
    alt: 'Resultado de exemplo da calculadora de preço, com materiais e mão de obra discriminados.',
  },
];

export function SalesAppGallery() {
  return (
    <section id="por-dentro" aria-labelledby="app-gallery-title" className="scroll-mt-14 bg-[#fff8fa] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-5 max-w-2xl sm:mx-auto sm:mb-8 sm:text-center">
          <h2 id="app-gallery-title" className="font-display text-3xl font-bold leading-tight text-[#35152e] sm:text-4xl">
            Veja a Crochela por dentro
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#604858] sm:text-base">
            Telas reais do aplicativo, da escolha da receita ao cálculo do preço da peça.
          </p>
          <p className="mt-3 text-xs font-semibold text-[#8e194b] sm:hidden">Deslize para ver mais telas →</p>
        </div>
        <ul
          aria-label="Telas do aplicativo Crochela"
          tabIndex={0}
          className="mx-auto flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 focus-visible:outline-[#a71951] sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4"
        >
          {screens.map(({ image, title, description, alt }) => (
            <li key={image} className="w-[78%] max-w-[300px] shrink-0 snap-start rounded-2xl border border-[#edd0dc] bg-white p-3 sm:w-auto sm:max-w-none">
              <figure>
                <img
                  src={`/telas-app/${image}.webp`}
                  width={480}
                  height={888}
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
