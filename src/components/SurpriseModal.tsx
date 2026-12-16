import { tr } from '../i18n';
import { localizeRecipeCategory, recipeDisplayCopy } from './RecipeCard';
import { localizeDifficulty } from '../data/localizeRecipe';
import React from 'react';
import { Clock, RefreshCw, Sparkles, X, ArrowRight } from 'lucide-react';
import type { Recipe } from '../types/crochet';
import { formatTimeMinutes } from '../utils/crochetLogic';
import { RecipeImage } from './RecipeImage';

interface SurpriseModalProps {
  recipe: Recipe | null;
  onClose: () => void;
  onRedraw: () => void;
  onAccept: (recipeId: string) => void;
}

export const SurpriseModal: React.FC<SurpriseModalProps> = ({
  recipe,
  onClose,
  onRedraw,
  onAccept,
}) => {
  if (!recipe) return null;
  const displayRecipe = recipeDisplayCopy(recipe);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="surprise-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-3xl border border-[#EBDDE2] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBDDE2]">
          <div className="flex items-center gap-2 text-[#78374F]">
            <span className="inline-flex rounded-lg bg-[#D6AA68] p-1.5 text-[#352A30]"><Sparkles className="w-5 h-5" aria-hidden="true" /></span>
            <h2 id="surprise-modal-title" className="font-display text-xl font-bold text-[#78374F]">{tr("Receita surpresa", "Patrón sorpresa")}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr("Fechar receita surpresa", "Cerrar patrón sorpresa")}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#786B72] hover:bg-[#F7E4E9] hover:text-[#352A30] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F7E4E9]">
            <RecipeImage
              src={recipe.imageUrl}
              alt={`Foto de ${displayRecipe.title}`}
              title={displayRecipe.title}
              className="w-full h-full"
            />
          </div>

          <div>
            <p className="text-sm font-medium text-[#786B72]">
              {localizeRecipeCategory(recipe.category)}{tr(" · Fio: ", " · Hilo: ")}{displayRecipe.yarn}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-[#78374F]">{displayRecipe.title}</h3>
            <p className="mt-2 text-sm text-[#786B72] leading-relaxed">{recipe.summary}</p>
          </div>

          {/* Highlighted Level and Estimated Time BEFORE choosing */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#FFF9F3] border border-[#EBDDE2]">
            <div>
              <span className="block text-xs font-medium text-[#786B72]">{tr("Nível de dificuldade", "Nivel de dificultad")}</span>
              <span className="mt-0.5 block text-base font-bold text-[#78374F]">
                {localizeDifficulty(recipe.difficulty)}
              </span>
            </div>
            <div>
              <span className="block text-xs font-medium text-[#786B72]">{tr("Tempo estimado", "Tiempo estimado")}</span>
              <span className="mt-0.5 inline-flex items-center gap-1.5 text-base font-bold text-[#352A30] tabular-nums">
                <Clock className="w-4 h-4 text-[#78374F]" aria-hidden="true" />
                {formatTimeMinutes(recipe.estimatedMinutes)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onRedraw}
              className="flex-1 min-h-[48px] px-4 py-3 rounded-xl border border-[#EBDDE2] bg-white text-[#352A30] text-sm font-semibold hover:bg-[#FFF9F3] flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{tr("Sortear outra", "Elegir otro al azar")}</span>
            </button>
            <button
              type="button"
              onClick={() => onAccept(recipe.id)}
              className="flex-1 min-h-[48px] px-4 py-3 rounded-xl bg-[#AD526F] text-white text-sm font-semibold hover:bg-[#78374F] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{tr("Abrir esta receita", "Abrir este patrón")}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
