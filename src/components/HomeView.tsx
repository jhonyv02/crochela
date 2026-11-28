import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  FolderHeart,
  Play,
  Plus,
  Search,
  Sparkles,
  Store,
} from 'lucide-react';
import { CATEGORY_IMAGES, HERO_IMAGE, RECIPE_CATEGORIES } from '../data/recipes';
import type { CrochetUsageGoal, Recipe, RecipeCategory, UserProject } from '../types/crochet';
import { clampStepNumber } from '../utils/crochetLogic';
import { RecipeImage } from './RecipeImage';

interface HomeViewProps {
  userName?: string;
  usageGoal: CrochetUsageGoal | null;
  lastRecipe: Recipe | null;
  lastRecipeStep: number;
  lastRecipeRows: number;
  activeCustomProject: UserProject | null;
  totalRecipesCount: number;
  onContinueRecipe: (recipeId: string) => void;
  onOpenRecipes: (category?: RecipeCategory) => void;
  onOpenPriceCalculator: () => void;
  onOpenRowCounter: () => void;
  onOpenLearn: () => void;
  onOpenMyProjects: () => void;
  onOpenBusiness: () => void;
  onOpenAssistant: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  userName,
  usageGoal,
  lastRecipe,
  lastRecipeStep,
  lastRecipeRows,
  activeCustomProject,
  totalRecipesCount,
  onContinueRecipe,
  onOpenRecipes,
  onOpenPriceCalculator,
  onOpenRowCounter,
  onOpenLearn,
  onOpenMyProjects,
  onOpenBusiness,
  onOpenAssistant,
}) => {
  const firstName = userName?.trim().split(/\s+/)[0];

  const hasRecipeInProgress = lastRecipe !== null;
  const recipeProgressPct = lastRecipe
    ? Math.min(100, Math.round((lastRecipeRows / Math.max(1, lastRecipe.targetRows)) * 100))
    : 0;
  const clampedStep = lastRecipe
    ? clampStepNumber(lastRecipeStep, lastRecipe.steps.length)
    : 1;

  const customProgressPct = activeCustomProject
    ? Math.min(
        100,
        Math.round(
          (activeCustomProject.currentRows / Math.max(1, activeCustomProject.targetRows)) * 100
        )
      )
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-7 sm:space-y-9">
      {/* Mensagem acolhedora principal */}
      <section className="space-y-1.5">
        {firstName && (
          <p className="text-sm font-semibold text-[#1B5E4A]">Olá, {firstName}</p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2421] leading-tight text-balance">
          O que vamos crochetar hoje? 🧶
        </h1>
        <p className="text-sm sm:text-base text-[#575D59]">
          Escolha por onde começar com botões grandes e fáceis de usar no celular.
        </p>
      </section>

      {/* Cartão de destaque: Continue sua peça ou Comece sua primeira peça */}
      <section aria-labelledby="continue-piece-title">
        {hasRecipeInProgress && lastRecipe ? (
          <div
            data-testid="home-continue-card"
            className="bg-white rounded-3xl border border-[#1B5E4A]/35 p-4 sm:p-6 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-center"
          >
            <div className="sm:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F1EFEA] border border-[#E5E2DC]">
              <RecipeImage
                src={lastRecipe.imageUrl}
                alt={`Foto da peça ${lastRecipe.title}`}
                title={lastRecipe.title}
                loading="eager"
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-8 space-y-4">
              <div className="space-y-1">
                <p
                  id="continue-piece-title"
                  className="text-xs font-bold uppercase tracking-wide text-[#1B5E4A] inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Continue sua peça</span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
                  {lastRecipe.title}
                </h2>
                <p className="text-sm text-[#575D59] tabular-nums">
                  Carreira atual: <strong className="text-[#1F2421]">{lastRecipeRows}</strong> de{' '}
                  {lastRecipe.targetRows} · Passo {clampedStep} de {lastRecipe.steps.length}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-3 rounded-full bg-[#EFECE6] overflow-hidden">
                  <div
                    className="h-full bg-[#1B5E4A] transition-all duration-200"
                    style={{ width: `${recipeProgressPct}%` }}
                  />
                </div>
                <p className="text-xs font-medium text-[#575D59] tabular-nums">
                  {recipeProgressPct}% concluído
                </p>
              </div>

              <button
                type="button"
                onClick={() => onContinueRecipe(lastRecipe.id)}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-2xl bg-[#1B5E4A] text-white text-base font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continuar de onde parei</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : activeCustomProject ? (
          <div
            data-testid="home-continue-card"
            className="bg-white rounded-3xl border border-[#1B5E4A]/35 p-4 sm:p-6 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-center"
          >
            <div className="sm:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F1EFEA] border border-[#E5E2DC]">
              <RecipeImage
                src={activeCustomProject.photoDataUrl || HERO_IMAGE}
                alt={`Foto da peça ${activeCustomProject.name}`}
                title={activeCustomProject.name}
                loading="eager"
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-8 space-y-4">
              <div className="space-y-1">
                <p
                  id="continue-piece-title"
                  className="text-xs font-bold uppercase tracking-wide text-[#1B5E4A] inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Continue sua peça</span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
                  {activeCustomProject.name}
                </h2>
                <p className="text-sm text-[#575D59] tabular-nums">
                  Carreira atual:{' '}
                  <strong className="text-[#1F2421]">{activeCustomProject.currentRows}</strong> de{' '}
                  {activeCustomProject.targetRows}
                  {activeCustomProject.material ? ` · ${activeCustomProject.material}` : ''}
                </p>
              </div>

              <div className="w-full h-3 rounded-full bg-[#EFECE6] overflow-hidden">
                <div
                  className="h-full bg-[#1B5E4A] transition-all duration-200"
                  style={{ width: `${customProgressPct}%` }}
                />
              </div>

              <button
                type="button"
                onClick={onOpenMyProjects}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-2xl bg-[#1B5E4A] text-white text-base font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continuar de onde parei</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid="home-start-first-card"
            className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
          >
            <div className="sm:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F1EFEA] border border-[#E5E2DC]">
              <RecipeImage
                src={HERO_IMAGE}
                alt="Peças de crochê artesanais para iniciar sua primeira peça"
                title="Crochela"
                loading="eager"
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <p
                  id="continue-piece-title"
                  className="text-xs font-bold uppercase tracking-wide text-[#1B5E4A]"
                >
                  Continue sua peça
                </p>
                <h2 className="font-display text-2xl font-bold text-[#1F2421]">
                  Nenhuma peça em andamento ainda
                </h2>
                <p className="text-sm sm:text-base text-[#575D59] leading-relaxed">
                  Escolha uma das {totalRecipesCount} receitas em passo a passo e entre no modo
                  guiado com contador de carreiras e leitura em voz alta.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenRecipes()}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-2xl bg-[#1B5E4A] text-white text-base font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Começar minha primeira peça</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Quatro atalhos principais */}
      <section aria-labelledby="shortcuts-heading" className="space-y-3.5">
        <h2 id="shortcuts-heading" className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
          Atalhos rápidos
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onOpenRecipes()}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E2DC] hover:border-[#1B5E4A] hover:bg-[#F0F7F4] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EBF4F0] text-[#1B5E4A] flex items-center justify-center">
              <Search className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#1F2421]">
                Encontrar receitas
              </span>
              <span className="block text-xs text-[#575D59] mt-0.5 tabular-nums">
                {totalRecipesCount} receitas prontas
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenPriceCalculator}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E2DC] hover:border-[#1B5E4A] hover:bg-[#F0F7F4] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EBF4F0] text-[#1B5E4A] flex items-center justify-center">
              <Calculator className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#1F2421]">
                Calcular preço
              </span>
              <span className="block text-xs text-[#575D59] mt-0.5">
                Custo, horas e margem
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenRowCounter}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E2DC] hover:border-[#1B5E4A] hover:bg-[#F0F7F4] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EBF4F0] text-[#1B5E4A] flex items-center justify-center">
              <Plus className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#1F2421]">
                Contar carreiras
              </span>
              <span className="block text-xs text-[#575D59] mt-0.5">
                Botão grande +1
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenLearn}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E2DC] hover:border-[#1B5E4A] hover:bg-[#F0F7F4] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EBF4F0] text-[#1B5E4A] flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#1F2421]">
                Aprender pontos
              </span>
              <span className="block text-xs text-[#575D59] mt-0.5">
                Do zero ao gráfico
              </span>
            </div>
          </button>
        </div>

        {/* Acesso direto contextual conforme perfil (sem poluir a tela) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="min-h-[56px] px-4 py-3 rounded-2xl border border-[#E5E2DC] bg-white hover:border-[#1B5E4A] text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Sparkles className="w-5 h-5 text-[#1B5E4A] shrink-0" aria-hidden="true" />
              <span className="text-sm font-bold text-[#1F2421] truncate">
                Tirar dúvida ou enviar foto para a Assistente
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#575D59] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={usageGoal === 'negocio' ? onOpenBusiness : onOpenMyProjects}
            className="min-h-[56px] px-4 py-3 rounded-2xl border border-[#E5E2DC] bg-white hover:border-[#1B5E4A] text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              {usageGoal === 'negocio' ? (
                <Store className="w-5 h-5 text-[#1B5E4A] shrink-0" aria-hidden="true" />
              ) : (
                <FolderHeart className="w-5 h-5 text-[#1B5E4A] shrink-0" aria-hidden="true" />
              )}
              <span className="text-sm font-bold text-[#1F2421] truncate">
                {usageGoal === 'negocio'
                  ? 'Abrir Meu Negócio (encomendas e preços)'
                  : 'Ver minhas peças e anotações'}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#575D59] shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Categorias de receitas com imagens correspondentes */}
      <section aria-labelledby="categories-heading" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="categories-heading" className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
            Categorias de receitas
          </h2>
          <button
            type="button"
            onClick={() => onOpenRecipes()}
            className="min-h-[40px] px-2 text-sm font-semibold text-[#1B5E4A] hover:underline cursor-pointer"
          >
            Ver todas
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {RECIPE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onOpenRecipes(category)}
              className="group bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden text-left hover:border-[#1B5E4A] transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#F1EFEA] overflow-hidden">
                <RecipeImage
                  src={CATEGORY_IMAGES[category]}
                  alt={`Categoria ${category}`}
                  title={category}
                  loading="lazy"
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-3 sm:p-3.5">
                <span className="block text-sm sm:text-base font-bold text-[#1F2421] truncate">
                  {category}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
