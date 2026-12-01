import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, RotateCcw } from 'lucide-react';
import type { Recipe } from '../types/crochet';

export function SalesRecipeDemo({ recipe }: { recipe: Recipe }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rows, setRows] = useState(0);
  const step = recipe.steps[stepIndex];
  if (!step) return null;
  return (
    <section className="rounded-2xl border border-[#edd0dc] bg-white p-4 text-left text-[#35152e] sm:p-5" aria-label="Experimente uma receita da Crochela">
      <p className="text-xs font-bold uppercase tracking-wide text-[#a71951]">Teste grátis aqui · sem cadastro</p>
      <h3 className="mt-2 font-display text-xl font-bold">Experimente uma receita antes de comprar</h3>
      <p className="mt-1 text-sm leading-relaxed text-[#604858]">Veja as instruções do catálogo e teste o contador de carreiras. Esta demonstração não altera seus projetos.</p>
      <div className="mt-4 flex items-center gap-3">
        <img src={recipe.imageUrl} alt={`Referência visual: ${recipe.title}`} width={88} height={88} loading="lazy" className="size-[88px] shrink-0 rounded-xl object-cover" />
        <div className="min-w-0"><p className="font-bold">{recipe.title}</p><p className="mt-1 text-sm text-[#604858]">{recipe.difficulty} · Agulha {recipe.hookSize}</p><p className="text-sm text-[#604858]">{recipe.yarn}</p></div>
      </div>
      <details className="mt-4 rounded-xl border border-[#edd0dc] p-3">
        <summary className="cursor-pointer font-semibold text-[#8e194b]">Ver lista de materiais</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">{recipe.materials.map((material, i) => <li key={i}>{material}</li>)}</ul>
      </details>
      <div className="mt-4 rounded-xl bg-[#fff8fa] p-4">
        <p className="text-xs font-semibold text-[#8e194b]">Etapa {stepIndex + 1} de {recipe.steps.length}{step.rowsRange ? ' · ' + step.rowsRange : ''}</p>
        <h4 className="mt-1 font-bold">{step.title}</h4>
        <p className="mt-2 text-sm leading-relaxed">{step.instruction}</p>
        {step.stitchCount && <p className="mt-2 text-sm font-semibold">Conferência: {step.stitchCount}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={stepIndex === 0} onClick={() => setStepIndex(i => i - 1)} className="flex min-h-11 items-center justify-center gap-1 rounded-lg border border-[#d9a9be] bg-white px-2 text-sm font-bold disabled:opacity-40"><ArrowLeft className="size-4" aria-hidden="true" />Anterior</button>
          <button type="button" disabled={stepIndex === recipe.steps.length - 1} onClick={() => setStepIndex(i => i + 1)} className="flex min-h-11 items-center justify-center gap-1 rounded-lg bg-[#b91d59] px-2 text-sm font-bold text-white disabled:opacity-40">{stepIndex === recipe.steps.length - 1 ? <><Check className="size-4" aria-hidden="true" />Última etapa</> : <>Próxima<ArrowRight className="size-4" aria-hidden="true" /></>}</button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#edd0dc] p-3">
        <div><p className="text-xs text-[#604858]">Carreiras concluídas no teste</p><p className="text-2xl font-bold tabular-nums" aria-live="polite">{rows}</p></div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setRows(0)} aria-label="Zerar contador" className="grid size-11 place-items-center rounded-lg border border-[#d9a9be]"><RotateCcw className="size-4" aria-hidden="true" /></button>
          <button type="button" onClick={() => setRows(n => n + 1)} className="flex min-h-11 items-center gap-1 rounded-lg bg-[#b91d59] px-4 font-bold text-white"><Plus className="size-5" aria-hidden="true" />1 carreira</button>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[#604858]">Foto de referência; tamanho e acabamento podem variar conforme fio, tensão e execução. {recipe.needsTechnicalReview ? 'Esta receita está em revisão técnica. ' + (recipe.reviewNote ?? '') : ''}</p>
    </section>
  );
}
