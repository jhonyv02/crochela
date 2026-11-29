import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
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
  const [paused, setPaused] = useState(false);
  if (!recipes.length) return null;
  return (
    <section id={id} aria-labelledby={id + '-title'} className="bg-[#FAFAF8] border-b border-[#E5E2DC] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-5 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E4A]">{label}</p>
          <h2 id={id + '-title'} className="font-display text-2xl sm:text-4xl font-bold text-[#1F2421]">{title}</h2>
          <p className="text-sm sm:text-base text-[#575D59]">{description}</p>
        </div>
        <div className="crochela-catalog" data-paused={paused} data-testid={id + '-marquee'}>
          <div className="crochela-catalog-window" tabIndex={0} aria-label={label + '. Pause a rolagem para explorar manualmente.'}>
            <div className={`crochela-catalog-track crochela-fashion-track ${reverse ? 'crochela-catalog-reverse' : ''}`} style={{animationDuration: `${Math.max(45, recipes.length * 4)}s`}}>
              {[0, 1].map(copy => (
                <div key={copy} className="crochela-catalog-set" data-copy={copy} aria-hidden={copy === 1 ? true : undefined}>
                  {recipes.map(recipe => (
                    <figure key={recipe.id} className="crochela-fashion-card bg-white rounded-xl border border-[#E5E2DC] overflow-hidden shadow-sm">
                      <div className="aspect-[2/3] bg-[#F1EFEA]">
                        <img src={recipe.imageUrl} alt={copy === 0 ? recipe.title : ''} loading="lazy" decoding="async" width={200} height={300} className="w-full h-full object-contain" />
                      </div>
                      <figcaption className="px-2.5 py-2 text-center text-xs font-semibold text-[#1F2421] min-h-12 flex items-center justify-center">{recipe.title}</figcaption>
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <p className="text-xs text-[#575D59] text-center">Imagens ilustrativas geradas por IA; receitas autorais de referência ainda sem teste físico.</p>
          <button type="button" onClick={() => setPaused(v => !v)} aria-pressed={paused} aria-label={(paused ? 'Retomar rolagem: ' : 'Pausar rolagem: ') + label} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#1B5E4A] border border-[#D8D4CC] bg-white">
            {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
            {paused ? 'Retomar rolagem' : 'Pausar rolagem'}
          </button>
        </div>
      </div>
    </section>
  );
}
