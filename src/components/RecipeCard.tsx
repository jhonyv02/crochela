import React from 'react';
import { Heart, CheckCircle2, ArrowRight } from 'lucide-react';
import type { Recipe } from '../types/crochet';
import { formatTimeMinutes } from '../utils/crochetLogic';
import { RecipeImage } from './RecipeImage';
import { localizeDifficulty, localizeRecipe, recipeLanguage } from '../data/localizeRecipe';
import { language, tr } from '../i18n';

const categoryEs: Record<Recipe['category'], string> = {
  Vestuário: 'Ropa', Vestidos: 'Vestidos', Croppeds: 'Tops cortos',
  'Blusas e regatas': 'Blusas y tops sin mangas', Conjuntos: 'Conjuntos',
  'Saias de praia': 'Faldas de playa', Tapetes: 'Alfombras', Bolsas: 'Bolsos',
  Acessórios: 'Accesorios', Decoração: 'Decoración', 'Cama, Mesa e Banho': 'Cama, mesa y baño',
  Infantil: 'Infantil', 'Moda Praia': 'Moda de playa', Amigurumis: 'Amigurumis',
};

export function localizeRecipeCategory(category: Recipe['category']): string {
  return tr(category, categoryEs[category]);
}

// Localized catalog cards; the full pattern remains in its original language unless translated separately.
const spanishCardCopy: Partial<Record<string, Pick<Recipe, 'title' | 'yarn' | 'summary'>>> = {
  "baleia-fofa-amigurumi": {
    "title": "Ballena tierna de amigurumi",
    "yarn": "Hilo Amigurumi Soft",
    "summary": "Ballena redondeada de 16 cm, tejida casi en una sola pieza, con barriga crema, aletas y un chorrito de agua."
  },
  "bolsa-tote-alca-madeira": {
    "title": "Bolso tote con asas de madera",
    "yarn": "Cordón náutico de 5 mm",
    "summary": "Bolso estructurado en punto bajo centrado que conserva su forma sin necesidad de un forro rígido."
  },
  "capa-almofada-ponto-bolha": {
    "title": "Funda de cojín en punto burbuja",
    "yarn": "Hilos Barroco Natural y Maxcolor",
    "summary": "Funda de 43 × 43 cm con relieve geométrico ocre sobre fondo crudo y cierre de botones."
  },
  "cardiga-quadradinhos-botanico": {
    "title": "Cárdigan botánico de cuadros",
    "yarn": "Hilo Charme",
    "summary": "Cárdigan ligero de cuadros de crochet en verde salvia, avena y marfil, con puños acanalados."
  },
  "manta-conchinha-bebe": {
    "title": "Manta para bebé en punto concha",
    "yarn": "Hilo Anne",
    "summary": "Manta de 90 × 110 cm en punto concha suave y transpirable, con franjas en crema y verde salvia."
  },
  "sousplat-mesa-posta-borda-verde": {
    "title": "Bajoplato con borde verde",
    "yarn": "Hilo Barroco Maxcolor n.º 6",
    "summary": "Bajoplato de crochet en punto popcorn discreto, con acabado en un color contrastante."
  }
};

export function recipeDisplayCopy(recipe: Recipe): Recipe {
  if (language !== 'es') return recipe;
  if (recipeLanguage(recipe.id) === 'es') return localizeRecipe(recipe);
  const copy = spanishCardCopy[recipe.id];
  return copy ? { ...recipe, ...copy } : recipe;
}

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  isCompleted: boolean;
  savedRows: number;
  savedStep?: number;
  imageLoading?: 'lazy' | 'eager';
  onOpenRecipe: (recipeId: string) => void;
  onToggleFavorite: (recipeId: string) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  isFavorite,
  isCompleted,
  savedRows,
  savedStep = 0,
  imageLoading = 'lazy',
  onOpenRecipe,
  onToggleFavorite,
}) => {
  const displayRecipe = recipeDisplayCopy(recipe);
  return (
    <article className="group bg-white rounded-2xl border border-[#E4DDD0] overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5">
      <div className="relative aspect-square sm:aspect-[4/3] bg-[#F1ECE1] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenRecipe(recipe.id)}
          aria-label={tr(`Abrir receita ${recipe.title}`, `Abrir patrón ${displayRecipe.title}`)}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#48634E]"
        >
          <RecipeImage
            src={recipe.imageUrl}
            alt={tr(`Foto da peça de crochê ${recipe.title}`, `Foto de la pieza de crochet ${displayRecipe.title}`)}
            title={displayRecipe.title}
            loading={imageLoading}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(recipe.id)}
          aria-label={
            isFavorite
              ? tr(`Remover ${recipe.title} das favoritas`, `Quitar ${displayRecipe.title} de favoritos`)
              : tr(`Salvar ${recipe.title} nas favoritas`, `Guardar ${displayRecipe.title} en favoritos`)
          }
          aria-pressed={isFavorite}
          className={`absolute top-2 right-2 sm:top-3 sm:right-3 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48634E] ${
            isFavorite
              ? 'bg-[#48634E] text-white'
              : 'bg-white/95 text-[#35332D] hover:bg-white'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          {/* Unboxed metadata with typographic separators (Zero-Pill Discipline) */}
          <p className="hidden sm:block text-xs font-medium text-[#615B51] leading-relaxed">
            <span>{localizeRecipeCategory(recipe.category)}</span>
            <span aria-hidden="true"> · </span>
            <span
              className={
                recipe.difficulty === 'Iniciante'
                  ? 'text-[#48634E] font-semibold'
                  : recipe.difficulty === 'Intermediário'
                    ? 'text-[#9A5B13] font-semibold'
                    : 'text-[#35332D] font-semibold'
              }
            >
              {localizeDifficulty(recipe.difficulty)}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{formatTimeMinutes(recipe.estimatedMinutes)}</span>
          </p>

          <h3 className="text-sm sm:text-lg font-semibold text-[#35332D] leading-snug">
            <button
              type="button"
              onClick={() => onOpenRecipe(recipe.id)}
              className="text-left hover:text-[#48634E] transition-colors cursor-pointer"
            >
              {displayRecipe.title}
            </button>
          </h3>

          <p className="mt-2 inline-block sm:hidden text-xs font-semibold rounded-full bg-[#EEF2E8] text-[#48634E] px-2 py-1">{localizeDifficulty(recipe.difficulty)}</p>
          <p className="hidden sm:block mt-2 text-sm text-[#615B51] line-clamp-2">{displayRecipe.summary}</p>
        </div>

        <div className="pt-3 border-t border-[#EDE6D9] space-y-3">
          <div className="hidden sm:flex flex-wrap items-center justify-between gap-2 text-xs text-[#615B51]">
            <span>
              {tr('Fio:', 'Hilo:')} <strong className="font-medium text-[#35332D]">{displayRecipe.yarn}</strong>
            </span>
            <span className="tabular-nums">
              {recipe.steps.length} {recipe.steps.length === 1 ? tr('passo', 'paso') : tr('passos', 'pasos')} ·{' '}
              {recipe.targetRows} {recipe.targetRows === 1 ? tr('carreiras', 'vuelta') : tr('carreiras', 'vueltas')}
            </span>
          </div>

          {(savedRows > 0 || savedStep > 0 || isCompleted) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#48634E]">
              {savedStep > 0 && (
                <span className="tabular-nums">
                  {tr('Passo', 'Paso')} {Math.min(savedStep, recipe.steps.length)}/{recipe.steps.length}
                </span>
              )}
              {savedRows > 0 && (
                <span className="tabular-nums">
                  {tr('Carreira', 'Vuelta')} {savedRows}/{recipe.targetRows}
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {tr('Já fiz', 'Ya lo hice')}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenRecipe(recipe.id)}
            className="w-full min-h-[44px] px-2 sm:px-4 py-2 rounded-xl bg-[#F1ECE1] text-[#35332D] text-xs sm:text-sm font-semibold hover:bg-[#48634E] hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{savedStep > 0 || savedRows > 0 ? 'Continuar' : tr('Ver receita', 'Ver patrón')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
