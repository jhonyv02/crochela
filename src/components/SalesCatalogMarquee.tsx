import { tr } from '../i18n';
import BAGS from '../data/bagCatalog.json';

const midpoint = Math.ceil(BAGS.length / 2);
const rows = [BAGS.slice(0, midpoint), BAGS.slice(midpoint)];

export function SalesCatalogMarquee() {
  return (
    <section id="pecas-criadas" aria-labelledby="catalog-title" className="bg-[#FFF9F3] border-b border-[#EBDDE2] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-6 space-y-2">
          <p className="text-xs font-bold tracking-widest uppercase text-[#78374F]">Catálogo</p>
          <h2 id="catalog-title" className="font-display text-2xl sm:text-4xl font-bold text-[#352A30]">
            {tr("27 modelos de bolsas com receitas no aplicativo", "27 modelos de bolsos con patrones en la aplicación")}
          </h2>
          <p className="text-sm sm:text-base text-[#786B72]">{tr("Cada modelo tem uma receita autoral de referência com materiais, pontos, montagem e acabamento.", "Cada modelo tiene un patrón original de referencia con materiales, puntos, montaje y acabado.")}</p>
        </div>
        <div data-testid="piece-showcase-marquee" className="crochela-catalog space-y-3">
          {rows.filter(row => row.length > 0).map((row, rowIndex) => {
            const groups = Array.from({ length: Math.max(4, Math.ceil(row.length / 4)) }, (_, groupIndex) => Array.from({length:4}, (_, index) => row[(groupIndex*4+index)%row.length]));
            return (
              <div key={rowIndex} className="crochela-catalog-window" tabIndex={0} aria-label={`Fileira ${rowIndex + 1} do catálogo.`}>
                <div className={`crochela-catalog-track ${rowIndex === 1 ? 'crochela-catalog-reverse' : ''}`}>
                  {[0, 1].map(copy => (
                    <div className="crochela-catalog-set" key={copy} aria-hidden={copy === 1 ? true : undefined} data-copy={copy}>
                      {groups.map((group, groupIndex) => (
                        <div key={groupIndex} className="crochela-catalog-group bg-white border border-[#EBDDE2] rounded-2xl p-2 shadow-sm">
                          {group.map((recipe, itemIndex) => (
                            <figure key={recipe.id} aria-hidden={copy !== 0 || groupIndex*4+itemIndex >= row.length ? true : undefined} data-testid={copy === 0 && groupIndex*4+itemIndex < row.length ? 'piece-showcase-slot' : undefined} className="min-w-0 aspect-square relative rounded-lg overflow-hidden bg-[#F7E4E9] flex items-center justify-center">
                              <img src={recipe.imageUrl} alt={copy === 0 && groupIndex*4+itemIndex < row.length ? recipe.title : ''} loading={copy === 0 && groupIndex < 4 ? "eager" : "lazy"} decoding="async" width={160} height={160} className="w-full h-full object-cover"/>
                            </figure>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
