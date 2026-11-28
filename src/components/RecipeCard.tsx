import React from 'react';
import { Heart, CheckCircle2, ArrowRight } from 'lucide-react';
import type { Recipe } from '../types/crochet';
import { formatTimeMinutes } from '../utils/crochetLogic';
import { RecipeImage } from './RecipeImage';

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
  return (
    <article className="group bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] bg-[#F1EFEA] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenRecipe(recipe.id)}
          aria-label={`Abrir receita ${recipe.title}`}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B5E4A]"
        >
          <RecipeImage
            src={recipe.imageUrl}
            alt={`Foto da peça de crochê ${recipe.title}`}
            title={recipe.title}
            loading={imageLoading}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(recipe.id)}
          aria-label={
            isFavorite
              ? `Remover ${recipe.title} das favoritas`
              : `Salvar ${recipe.title} nas favoritas`
          }
          aria-pressed={isFavorite}
          className={`absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E4A] ${
            isFavorite
              ? 'bg-[#1B5E4A] text-white'
              : 'bg-white/95 text-[#1F2421] hover:bg-white'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed metadata with typographic separators (Zero-Pill Discipline) */}
          <p className="text-xs font-medium text-[#575D59] leading-relaxed">
            <span>{recipe.category}</span>
            <span aria-hidden="true"> · </span>
            <span
              className={
                recipe.difficulty === 'Iniciante'
                  ? 'text-[#1B5E4A] font-semibold'
                  : recipe.difficulty === 'Intermediário'
                    ? 'text-[#9A5B13] font-semibold'
                    : 'text-[#1F2421] font-semibold'
              }
            >
              {recipe.difficulty}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{formatTimeMinutes(recipe.estimatedMinutes)}</span>
          </p>

          <h3 className="mt-1.5 text-lg font-semibold text-[#1F2421] leading-snug">
            <button
              type="button"
              onClick={() => onOpenRecipe(recipe.id)}
              className="text-left hover:text-[#1B5E4A] transition-colors cursor-pointer"
            >
              {recipe.title}
            </button>
          </h3>

          <p className="mt-2 text-sm text-[#575D59] line-clamp-2">{recipe.summary}</p>
        </div>

        <div className="pt-3 border-t border-[#EFECE6] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#575D59]">
            <span>
              Fio: <strong className="font-medium text-[#1F2421]">{recipe.yarn}</strong>
            </span>
            <span className="tabular-nums">
              {recipe.steps.length} {recipe.steps.length === 1 ? 'passo' : 'passos'} ·{' '}
              {recipe.targetRows} carreiras
            </span>
          </div>

          {(savedRows > 0 || savedStep > 0 || isCompleted) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#1B5E4A]">
              {savedStep > 0 && (
                <span className="tabular-nums">
                  Passo {Math.min(savedStep, recipe.steps.length)}/{recipe.steps.length}
                </span>
              )}
              {savedRows > 0 && (
                <span className="tabular-nums">
                  Carreira {savedRows}/{recipe.targetRows}
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Já fiz
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenRecipe(recipe.id)}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#F1EFEA] text-[#1F2421] text-sm font-semibold hover:bg-[#1B5E4A] hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{savedStep > 0 || savedRows > 0 ? 'Continuar receita' : 'Ver passo a passo'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
