import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import BAGS from '../data/bagCatalog.json';

const midpoint = Math.ceil(BAGS.length / 2);
const rows = [BAGS.slice(0, midpoint), BAGS.slice(midpoint)];

export function SalesCatalogMarquee() {
  const [paused, setPaused] = useState(false);
  return (
    <section id="pecas-criadas" aria-labelledby="catalog-title" className="bg-[#FAFAF8] border-b border-[#E5E2DC] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-6 space-y-2">
          <p className="text-xs font-bold tracking-widest uppercase text-[#1B5E4A]">Catálogo</p>
          <h2 id="catalog-title" className="font-display text-2xl sm:text-4xl font-bold text-[#1F2421]">
            Inspiração para criar bolsas de crochê cheias de estilo
          </h2>
          <p className="text-sm sm:text-base text-[#575D59]">Explore cores, texturas e formatos de bolsas artesanais para inspirar seus próximos projetos.</p>
        </div>
        <div data-testid="piece-showcase-marquee" className="crochela-catalog space-y-3" data-paused={paused}>
          {rows.filter(row => row.length > 0).map((row, rowIndex) => {
            const groups = Array.from({ length: 6 }, () => row);
            return (
              <div key={rowIndex} className="crochela-catalog-window" tabIndex={0} aria-label={`Fileira ${rowIndex + 1} do catálogo. Pause para explorar manualmente.`}>
                <div className={`crochela-catalog-track ${rowIndex === 1 ? 'crochela-catalog-reverse' : ''}`}>
                  {[0, 1].map(copy => (
                    <div className="crochela-catalog-set" key={copy} aria-hidden={copy === 1 ? true : undefined} data-copy={copy}>
                      {groups.map((group, groupIndex) => (
                        <div key={groupIndex} className="crochela-catalog-group bg-white border border-[#E5E2DC] rounded-2xl p-2 shadow-sm">
                          {group.map(recipe => (
                            <figure key={recipe.id} data-testid={copy === 0 && groupIndex === 0 ? 'piece-showcase-slot' : undefined} className="min-w-0 aspect-square relative rounded-lg overflow-hidden bg-[#F1EFEA] flex items-center justify-center">
                              <img src={recipe.imageUrl} alt={copy === 0 && groupIndex === 0 ? recipe.title : ''} onError={e=>{if(e.currentTarget.dataset.fallback!=='1'){e.currentTarget.dataset.fallback='1';e.currentTarget.src=recipe.remote;}else{e.currentTarget.style.display='none';}}} referrerPolicy="no-referrer" loading={copy === 0 && groupIndex < 4 ? "eager" : "lazy"} decoding="async" width={160} height={160} className="w-full h-full object-cover"/>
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
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <p className="text-xs text-[#575D59] text-center">Fotografias de referência: não representam necessariamente receitas disponíveis no aplicativo.</p>
          <button type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#1B5E4A] border border-[#D8D4CC] bg-white">
            {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true"/> : <Pause className="w-3.5 h-3.5" aria-hidden="true"/>}
            {paused ? 'Retomar rolagem' : 'Pausar rolagem'}
          </button>
        </div>
        <details className="mx-auto mt-3 max-w-3xl text-xs text-[#575D59]">
          <summary className="text-center cursor-pointer underline">Créditos e licenças das fotografias</summary>
          <ul className="mt-2 space-y-1">{BAGS.map(bag=><li key={bag.id}><a href={bag.source} target="_blank" rel="noreferrer" className="underline">{bag.title} — {bag.author}</a> · <a href={bag.licenseUrl} target="_blank" rel="noreferrer" className="underline">{bag.license}</a> · tamanho adaptado / recorte de exibição.</li>)}</ul>
        </details>
      </div>
    </section>
  );
}
