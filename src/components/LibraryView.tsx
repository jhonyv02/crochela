import React from 'react';
import { ArrowRight, Play, Search, Shuffle, Sparkles, X, SlidersHorizontal } from 'lucide-react';
import type {
  DifficultyLevel,
  Recipe,
  RecipeCategory,
  SortOption,
} from '../types/crochet';
import { RECIPE_CATEGORIES } from '../data/recipes';
import { clampStepNumber } from '../utils/crochetLogic';
import { RecipeCard, localizeRecipeCategory } from './RecipeCard';
import { localizeDifficulty, localizeRecipe } from '../data/localizeRecipe';
import { tr } from '../i18n';
import { RecipeImage } from './RecipeImage';

interface LibraryViewProps {
  mode: 'biblioteca' | 'favoritas';
  recipes: Recipe[];
  totalRecipesCount: number;
  lastRecipe: Recipe | null;
  lastRecipeStep: number;
  lastRecipeRows: number;
  query: string;
  onQueryChange: (q: string) => void;
  selectedCategory: RecipeCategory | 'Todas';
  onCategoryChange: (c: RecipeCategory | 'Todas') => void;
  selectedDifficulty: DifficultyLevel | 'Todas';
  onDifficultyChange: (d: DifficultyLevel | 'Todas') => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  onlyCurated: boolean;
  onToggleCurated: () => void;
  favoriteIds: string[];
  completedIds: string[];
  recipeRows: Record<string, number>;
  recipeSteps: Record<string, number>;
  onOpenRecipe: (recipeId: string) => void;
  onToggleFavorite: (recipeId: string) => void;
  onOpenSurprise: () => void;
  onGoToLibrary: () => void;
  onResetFilters: () => void;
}

const DIFFICULTIES: (DifficultyLevel | 'Todas')[] = [
  'Todas',
  'Iniciante',
  'Intermediário',
  'Avançado',
];

export const LibraryView: React.FC<LibraryViewProps> = ({
  mode,
  recipes,
  totalRecipesCount,
  lastRecipe,
  lastRecipeStep,
  lastRecipeRows,
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  sortBy,
  onSortChange,
  onlyCurated,
  onToggleCurated,
  favoriteIds,
  completedIds,
  recipeRows,
  recipeSteps,
  onOpenRecipe,
  onToggleFavorite,
  onOpenSurprise,
  onGoToLibrary,
  onResetFilters,
}) => {
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'Todas' ||
    selectedDifficulty !== 'Todas' ||
    onlyCurated ||
    sortBy !== 'curadoria';

  if (mode === 'favoritas') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#EBDDE2] pb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#78374F] text-balance">
              {tr("Suas receitas favoritas", "Tus patrones favoritos")}
            </h1>
            <p className="mt-1 text-sm sm:text-base text-[#786B72]">
              {tr("Salve suas peças preferidas para encontrar rápido na hora de pegar a agulha.", "Guarda tus piezas favoritas para encontrarlas rápido cuando quieras tejer.")}
            </p>
          </div>
          <span className="text-sm font-semibold text-[#78374F] tabular-nums">
            {recipes.length} {recipes.length === 1 ? tr('receita salva', 'patrón guardado') : tr('receitas salvas', 'patrones guardados')}
          </span>
        </div>

        {recipes.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EBDDE2] p-8 sm:p-10 text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#78374F]">
              {tr("Nenhuma receita favoritada ainda", "Todavía no tienes patrones favoritos")}
            </h2>
            <p className="text-base text-[#786B72]">
              {tr("Toque no coração de qualquer receita na biblioteca para guardá-la aqui e acompanhar\n              suas carreiras.", "Toca el corazón de cualquier patrón de la biblioteca para guardarlo aquí y llevar la cuenta de tus vueltas.")}
            </p>
            <button
              type="button"
              onClick={onGoToLibrary}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#AD526F] text-white text-sm font-semibold hover:bg-[#78374F] cursor-pointer"
            >
              {tr("Explorar receitas", "Explorar patrones")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {recipes.map((recipe, index) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favoriteIds.includes(recipe.id)}
                isCompleted={completedIds.includes(recipe.id)}
                savedRows={recipeRows[recipe.id] ?? 0}
                savedStep={recipeSteps[recipe.id] ?? 0}
                imageLoading={index < 2 ? 'eager' : 'lazy'}
                onOpenRecipe={onOpenRecipe}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  const clampedResumeStep = lastRecipe
    ? clampStepNumber(lastRecipeStep, lastRecipe.steps.length)
    : 1;
  const displayLastRecipe = lastRecipe && localizeRecipe(lastRecipe);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5 sm:space-y-6">
      {/* Cabeçalho compacto no topo para exibir busca e receitas logo no celular */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#78374F] leading-tight">
            {tr("Receitas", "Patrones")}
          </h1>
          <p className="mt-1 text-sm text-[#786B72]">
            <strong className="font-semibold text-[#78374F] tabular-nums">
              {totalRecipesCount} {totalRecipesCount === 1 ? tr('receita cadastrada', 'patrón disponible') : tr('receitas cadastradas', 'patrones disponibles')}
            </strong>
            {' · '}{tr("Passo a passo com áudio, contador e calculadoras.", "Instrucciones paso a paso con audio, contador y calculadoras.")}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSurprise}
          className="inline-flex w-full sm:w-auto min-h-[52px] px-5 py-3 rounded-2xl bg-[#AD526F] text-white text-base font-semibold hover:bg-[#78374F] items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <Shuffle className="w-5 h-5 text-white" aria-hidden="true" />
          <span>{tr("Receita surpresa", "Patrón sorpresa")}</span>
        </button>
      </section>

      {/* Cartão "Continuar receita" quando já existe uma receita iniciada */}
      {lastRecipe && displayLastRecipe && (
        <section
          aria-labelledby="continue-recipe-heading"
          className="bg-[#F7E4E9] rounded-2xl border border-[#AD526F]/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-white border border-[#EBDDE2] shrink-0">
              <RecipeImage
                src={lastRecipe.imageUrl}
                alt={`Foto de ${displayLastRecipe.title}`}
                title={displayLastRecipe.title}
                loading="eager"
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <p
                id="continue-recipe-heading"
                className="text-xs font-bold uppercase tracking-wide text-[#78374F] inline-flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>{tr("Continuar receita", "Continuar patrón")}</span>
              </p>
              <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#78374F] truncate">
                {displayLastRecipe.title}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#352A30] tabular-nums">
                {tr('Passo', 'Paso')} {clampedResumeStep} de {lastRecipe.steps.length}
                {lastRecipeRows > 0
                  ? ` · ${lastRecipeRows}/${lastRecipe.targetRows} ${tr('carreiras', lastRecipeRows === 1 ? 'vuelta' : 'vueltas')}`
                  : ` · ${displayLastRecipe.yarn}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenRecipe(lastRecipe.id)}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#AD526F] text-white text-sm font-semibold hover:bg-[#78374F] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <span>{tr('Continuar no passo', 'Continuar en el paso')} {clampedResumeStep}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Busca e Filtros Compactos logo no início da biblioteca */}
      <section
        aria-label={tr("Busca e filtros de receitas", "Búsqueda y filtros de patrones")}
        className="space-y-3"
      >
        <div>
          <label htmlFor="recipe-search" className="block text-xs sm:text-sm font-semibold text-[#352A30] mb-1">
            {tr("Buscar por receita ou fio", "Buscar por patrón o hilo")}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 sm:w-5 sm:h-5 text-[#786B72] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="recipe-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={tr("Nome da peça ou fio (ex: Tapete, Barbante, Anne)...", "Nombre de la pieza o del hilo (p. ej., alfombra, algodón, Anne)…")}
              className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm sm:text-base text-[#352A30] placeholder:text-[#786B72] focus:outline-none focus:border-[#AD526F] focus:ring-2 focus:ring-[#AD526F]/20"
            />
          </div>
        </div>

        <button type="button" aria-expanded={filtersOpen} aria-controls="recipe-filters" onClick={() => setFiltersOpen(v => !v)} className="min-h-[46px] inline-flex items-center gap-2 rounded-full border border-[#EBDDE2] bg-white px-5 text-sm font-semibold cursor-pointer">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" /> {tr("Filtrar e ordenar", "Filtrar y ordenar")} {hasActiveFilters && <span aria-label={tr("Filtros ativos", "Filtros activos")}>•</span>}
        </button>
        <div id="recipe-filters" hidden={!filtersOpen} className="rounded-2xl bg-white border border-[#EBDDE2] p-4 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="category-select" className="block text-xs font-semibold text-[#786B72] mb-1">
              {tr("Categoria", "Categoría")}
            </label>
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value as RecipeCategory | 'Todas')}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm text-[#352A30] focus:outline-none focus:border-[#AD526F] cursor-pointer"
            >
              <option value="Todas">Todas</option>
              {RECIPE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {localizeRecipeCategory(category)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="difficulty-select" className="block text-xs font-semibold text-[#786B72] mb-1">
              {tr("Nível", "Nivel")}
            </label>
            <select
              id="difficulty-select"
              value={selectedDifficulty}
              onChange={(e) => onDifficultyChange(e.target.value as DifficultyLevel | 'Todas')}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm text-[#352A30] focus:outline-none focus:border-[#AD526F] cursor-pointer"
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff === 'Todas' ? 'Todos' : localizeDifficulty(diff)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-select" className="block text-xs font-semibold text-[#786B72] mb-1">
              Ordenar
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm text-[#352A30] focus:outline-none focus:border-[#AD526F] cursor-pointer"
            >
              <option value="curadoria">{tr("Selecionadas", "Seleccionados")}</option>
              <option value="tempo_menor">{tr("Menor tempo", "Menor duración")}</option>
              <option value="nivel_facil">{tr("Mais fáceis", "Más fáciles")}</option>
              <option value="alfabetica">{tr("Ordem A–Z", "Orden A–Z")}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={onToggleCurated}
            aria-pressed={onlyCurated}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              onlyCurated
                ? 'bg-[#AD526F] text-white border-[#AD526F]'
                : 'bg-[#FFF9F3] text-[#352A30] border-[#EBDDE2] hover:bg-[#F7E4E9]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr("Selecionadas a dedo", "Selección especial")}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#EBDDE2] bg-white text-xs sm:text-sm font-semibold text-[#352A30] hover:bg-[#F7E4E9] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr("Limpar filtros", "Borrar filtros")}</span>
            </button>
          )}
        </div>
        <button type="button" onClick={() => setFiltersOpen(false)} className="w-full min-h-[48px] rounded-xl bg-[#AD526F] text-white font-semibold cursor-pointer">Ver {recipes.length} {tr('receitas', recipes.length === 1 ? 'patrón' : 'patrones')}</button>
        </div>
      </section>

      {/* Contagem real e filtrada separadas + Lista de receitas */}
      <section id="catalogo-receitas" aria-labelledby="catalogo-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="catalogo-heading" className="font-display text-xl font-bold text-[#78374F]">{hasActiveFilters ? 'Resultados' : tr('Explore as receitas', 'Explora los patrones')}</h2>
          <p data-testid="catalog-counts" className="text-sm text-[#786B72] tabular-nums">
            Mostrando <strong className="text-[#352A30]">{recipes.length}</strong> de{' '}
            <strong className="text-[#352A30]">{totalRecipesCount}</strong> {tr('receitas cadastradas', 'patrones disponibles')}
          </p>
        </div>

        {recipes.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EBDDE2] p-8 sm:p-10 text-center space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#78374F]">
              {tr("Nenhuma receita encontrada com esses filtros", "No encontramos patrones con esos filtros")}
            </h3>
            <p className="text-base text-[#786B72] max-w-md mx-auto">
              {tr(`Tente buscar outro nome de fio (como Barbante ou Anne) ou limpe os filtros para ver todas as ${totalRecipesCount} receitas.`, `Prueba con otro nombre de hilo (como algodón o Anne) o borra los filtros para ver los ${totalRecipesCount} patrones.`)}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#AD526F] text-white text-sm font-semibold hover:bg-[#78374F] cursor-pointer"
            >
              {tr("Mostrar todas as receitas", "Mostrar todos los patrones")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {recipes.map((recipe, index) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favoriteIds.includes(recipe.id)}
                isCompleted={completedIds.includes(recipe.id)}
                savedRows={recipeRows[recipe.id] ?? 0}
                savedStep={recipeSteps[recipe.id] ?? 0}
                imageLoading={index < 2 ? 'eager' : 'lazy'}
                onOpenRecipe={onOpenRecipe}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
