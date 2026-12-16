import type { Recipe } from '../types/crochet';

interface Props {
  id: string;
  label: string;
  title: string;
  description: string;
  recipes: Recipe[];
  reverse?: boolean;
}

export function SalesFashionMarquee({ id, label, title, description, recipes, reverse = false }: Props) {
  if (!recipes.length) return null;
  return (
    <section id={id} aria-labelledby={id + '-title'} className="bg-[#FFF9F3] border-b border-[#EBDDE2] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-5 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#78374F]">{label}</p>
          <h2 id={id + '-title'} className="font-display text-2xl sm:text-4xl font-bold text-[#352A30]">{title}</h2>
          <p className="text-sm sm:text-base text-[#786B72]">{description}</p>
        </div>
        <div className="crochela-catalog" data-testid={id + '-marquee'}>
          <div className="crochela-catalog-window" tabIndex={0} aria-label={label + '. Catálogo de modelos.'}>
            <div className={`crochela-catalog-track crochela-fashion-track ${reverse ? 'crochela-catalog-reverse' : ''}`} style={{animationDuration: `${Math.max(45, recipes.length * 4)}s`}}>
              {[0, 1].map(copy => (
                <div key={copy} className="crochela-catalog-set" data-copy={copy} aria-hidden={copy === 1 ? true : undefined}>
                  {recipes.map(recipe => (
                    <figure key={recipe.id} className="crochela-fashion-card bg-white rounded-xl border border-[#EBDDE2] overflow-hidden shadow-sm">
                      <div className="aspect-[2/3] bg-[#F7E4E9]">
                        <img src={recipe.imageUrl} alt={copy === 0 ? recipe.title : ''} loading="lazy" decoding="async" width={200} height={300} className="w-full h-full object-contain" />
                      </div>
                      <figcaption className="px-2.5 py-2 text-center text-xs font-semibold text-[#352A30] min-h-12 flex items-center justify-center">{recipe.title}</figcaption>
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
