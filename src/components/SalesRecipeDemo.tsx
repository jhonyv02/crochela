import { localizeRecipe, localizeDifficulty } from '../data/localizeRecipe';
import { language, tr } from '../i18n';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, RotateCcw } from 'lucide-react';
import type { Recipe } from '../types/crochet';

export function SalesRecipeDemo({ recipe: sourceRecipe }: { recipe: Recipe }) {
  const recipe = localizeRecipe(sourceRecipe);
  const [stepIndex, setStepIndex] = useState(0);
  const [rows, setRows] = useState(0);
  const step = recipe.steps[stepIndex];
  const showBagPreview = language === 'es' && recipe.id === 'bolsa-tote-alca-madeira';
  if (!step) return null;
  return (
    <section className="rounded-2xl border border-[#EBDDE2] bg-white p-4 text-left text-[#352A30] sm:p-5" aria-label={tr("Experimente uma receita da Crochela", "Prueba un patrón de Crochela")}>
      <p className="text-xs font-bold uppercase tracking-wide text-[#78374F]">{tr("Teste grátis aqui · sem cadastro", "Prueba gratis aquí · sin registro")}</p>
      <h3 className="mt-2 font-display text-xl font-bold">{tr("Experimente uma receita antes de comprar", "Prueba un patrón antes de comprar")}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[#786B72]">{tr("Veja as instruções do catálogo e teste o contador de carreiras. Esta demonstração não altera seus projetos.", "Consulta las instrucciones del catálogo y prueba el contador de vueltas. Esta demostración no modifica tus proyectos.")}</p>
      <div className={showBagPreview ? "mt-4 flex flex-wrap items-center gap-3" : "mt-4 flex items-center gap-3"}>
        <img src={recipe.imageUrl} alt={tr(`Referência visual: ${recipe.title}`, `Referencia visual: ${recipe.title}`)} width={showBagPreview ? 144 : 88} height={showBagPreview ? 144 : 88} loading="lazy" className={showBagPreview ? "size-36 shrink-0 rounded-xl object-cover" : "size-[88px] shrink-0 rounded-xl object-cover"} />
        <div className="min-w-0"><p className="font-bold">{recipe.title}</p><p className="mt-1 text-sm text-[#786B72]">{localizeDifficulty(recipe.difficulty)} · {tr('Agulha','Aguja')} {recipe.hookSize}</p><p className="text-sm text-[#786B72]">{recipe.yarn}</p></div>
      </div>
      <details className="mt-4 rounded-xl border border-[#EBDDE2] p-3">
        <summary className="cursor-pointer font-semibold text-[#78374F]">{tr("Ver lista de materiais", "Ver lista de materiales")}</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">{recipe.materials.map((material, i) => <li key={i}>{material}</li>)}</ul>
      </details>
      <div className="mt-4 rounded-xl bg-[#FFF9F3] p-4">
        <p className="text-xs font-semibold text-[#78374F]">{tr('Etapa','Paso')} {stepIndex + 1} de {recipe.steps.length}{step.rowsRange ? ' · ' + step.rowsRange : ''}</p>
        <h4 className="mt-1 font-bold">{step.title}</h4>
        <p className="mt-2 text-sm leading-relaxed">{step.instruction}</p>
        {step.stitchCount && <p className="mt-2 text-sm font-semibold">{tr('Conferência:','Comprobación:')} {step.stitchCount}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={stepIndex === 0} onClick={() => setStepIndex(i => i - 1)} className="flex min-h-11 items-center justify-center gap-1 rounded-lg border border-[#D6AA68] bg-white px-2 text-sm font-bold disabled:opacity-40"><ArrowLeft className="size-4" aria-hidden="true" />Anterior</button>
          <button type="button" disabled={stepIndex === recipe.steps.length - 1} onClick={() => setStepIndex(i => i + 1)} className="flex min-h-11 items-center justify-center gap-1 rounded-lg bg-[#AD526F] px-2 text-sm font-bold text-white disabled:opacity-40">{stepIndex === recipe.steps.length - 1 ? <><Check className="size-4" aria-hidden="true" />{tr("Última etapa", "Último paso")}</> : <>{tr("Próxima", "Siguiente")}<ArrowRight className="size-4" aria-hidden="true" /></>}</button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EBDDE2] p-3">
        <div><p className="text-xs text-[#786B72]">{tr("Carreiras concluídas no teste", "Vueltas completadas en la prueba")}</p><p className="text-2xl font-bold tabular-nums" aria-live="polite">{rows}</p></div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setRows(0)} aria-label={tr("Zerar contador", "Reiniciar contador")} className="grid size-11 place-items-center rounded-lg border border-[#D6AA68]"><RotateCcw className="size-4" aria-hidden="true" /></button>
          <button type="button" onClick={() => setRows(n => n + 1)} className="flex min-h-11 items-center gap-1 rounded-lg bg-[#AD526F] px-4 font-bold text-white"><Plus className="size-5" aria-hidden="true" />{tr("1 carreira", "1 vuelta")}</button>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[#786B72]">{tr("Foto de referência; tamanho e acabamento podem variar conforme fio, tensão e execução. ", "Foto de referencia. El tamaño y el acabado pueden variar según el hilo, la tensión y la técnica. ")}{recipe.needsTechnicalReview ? tr("Esta receita está em revisão técnica. ", "Este patrón está en revisión técnica. ") + (recipe.reviewNote ?? '') : ''}</p>
    </section>
  );
}
