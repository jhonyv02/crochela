import { tr } from '../i18n';
import { localizeRecipeCategory, recipeDisplayCopy } from './RecipeCard';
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

  const displayLastRecipe = lastRecipe ? recipeDisplayCopy(lastRecipe) : null;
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
          <p className="text-sm font-semibold text-[#78374F]">{tr("Olá, ", "Hola, ")}{firstName}</p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#78374F] leading-tight text-balance">{tr("O que vamos crochetar hoje? 🧶", "¿Qué vamos a tejer hoy? 🧶")}</h1>
        <p className="text-sm sm:text-base text-[#786B72]">{tr("Escolha por onde começar com botões grandes e fáceis de usar no celular.", "Elige por dónde empezar con botones grandes y fáciles de usar en el celular.")}</p>
      </section>

      {/* Cartão de destaque: Continue sua peça ou Comece sua primeira peça */}
      <section aria-labelledby="continue-piece-title">
        {hasRecipeInProgress && lastRecipe ? (
          <div
            data-testid="home-continue-card"
            className="bg-white rounded-3xl border border-[#AD526F]/35 p-4 sm:p-6 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-center"
          >
            <div className="sm:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F7E4E9] border border-[#EBDDE2]">
              <RecipeImage
                src={lastRecipe.imageUrl}
                alt={tr(`Foto da peça ${displayLastRecipe?.title ?? lastRecipe.title}`, `Foto de la pieza ${displayLastRecipe?.title ?? lastRecipe.title}`)}
                title={displayLastRecipe?.title ?? lastRecipe.title}
                loading="eager"
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-8 space-y-4">
              <div className="space-y-1">
                <p
                  id="continue-piece-title"
                  className="text-xs font-bold uppercase tracking-wide text-[#78374F] inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{tr("Continue sua peça", "Continúa tu pieza")}</span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#78374F]">
                  {displayLastRecipe?.title ?? lastRecipe.title}
                </h2>
                <p className="text-sm text-[#786B72] tabular-nums">{tr("Carreira atual: ", "Vuelta actual: ")}<strong className="text-[#352A30]">{lastRecipeRows}</strong> de{' '}
                  {lastRecipe.targetRows}{tr(" · Passo ", " · Paso ")}{clampedStep} de {lastRecipe.steps.length}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-3 rounded-full bg-[#FFF9F3] overflow-hidden">
                  <div
                    className="h-full bg-[#71967C] transition-all duration-200"
                    style={{ width: `${recipeProgressPct}%` }}
                  />
                </div>
                <p className="text-xs font-medium text-[#786B72] tabular-nums">
                  {recipeProgressPct}{tr("% concluído", "% completado")}</p>
              </div>

              <button
                type="button"
                onClick={() => onContinueRecipe(lastRecipe.id)}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-2xl bg-[#AD526F] text-white text-base font-bold hover:bg-[#78374F] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{tr("Continuar de onde parei", "Continuar donde me quedé")}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : activeCustomProject ? (
          <div
            data-testid="home-continue-card"
            className="bg-white rounded-3xl border border-[#AD526F]/35 p-4 sm:p-6 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-center"
          >
            <div className="sm:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F7E4E9] border border-[#EBDDE2]">
              <RecipeImage
                src={activeCustomProject.photoDataUrl || HERO_IMAGE}
                alt={tr(`Foto da peça ${activeCustomProject.name}`, `Foto de la pieza ${activeCustomProject.name}`)}
                title={activeCustomProject.name}
                loading="eager"
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-8 space-y-4">
              <div className="space-y-1">
                <p
                  id="continue-piece-title"
                  className="text-xs font-bold uppercase tracking-wide text-[#78374F] inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{tr("Continue sua peça", "Continúa tu pieza")}</span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#78374F]">
                  {activeCustomProject.name}
                </h2>
                <p className="text-sm text-[#786B72] tabular-nums">{tr("Carreira atual:", "Vuelta actual:")}{' '}
                  <strong className="text-[#352A30]">{activeCustomProject.currentRows}</strong> de{' '}
                  {activeCustomProject.targetRows}
                  {activeCustomProject.material ? ` · ${activeCustomProject.material}` : ''}
                </p>
              </div>

              <div className="w-full h-3 rounded-full bg-[#FFF9F3] overflow-hidden">
                <div
                  className="h-full bg-[#71967C] transition-all duration-200"
                  style={{ width: `${customProgressPct}%` }}
                />
              </div>

              <button
                type="button"
                onClick={onOpenMyProjects}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-2xl bg-[#AD526F] text-white text-base font-bold hover:bg-[#78374F] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{tr("Continuar de onde parei", "Continuar donde me quedé")}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid="home-start-first-card"
            className="bg-white rounded-3xl border border-[#EBDDE2] p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
          >
            <div className="sm:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden bg-[#F7E4E9] border border-[#EBDDE2]">
              <RecipeImage
                src={HERO_IMAGE}
                alt={tr("Peças de crochê artesanais para iniciar sua primeira peça", "Piezas de crochet hechas a mano para inspirar tu primer proyecto")}
                title="Crochela"
                loading="eager"
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <p
                  id="continue-piece-title"
                  className="text-xs font-bold uppercase tracking-wide text-[#78374F]"
                >{tr("Continue sua peça", "Continúa tu pieza")}</p>
                <h2 className="font-display text-2xl font-bold text-[#78374F]">{tr("Nenhuma peça em andamento ainda", "Aún no tienes ninguna pieza en curso")}</h2>
                <p className="text-sm sm:text-base text-[#786B72] leading-relaxed">{tr("Escolha uma das ", "Elige uno de los ")}{totalRecipesCount}{tr(" receitas em passo a passo e entre no modo guiado com contador de carreiras e leitura em voz alta.", " patrones paso a paso y usa el modo guiado con contador de vueltas y lectura en voz alta.")}</p>
              </div>

              <button
                type="button"
                onClick={() => onOpenRecipes()}
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-2xl bg-[#AD526F] text-white text-base font-bold hover:bg-[#78374F] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{tr("Começar minha primeira peça", "Empezar mi primera pieza")}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Quatro atalhos principais */}
      <section aria-labelledby="shortcuts-heading" className="space-y-3.5">
        <h2 id="shortcuts-heading" className="font-display text-xl sm:text-2xl font-bold text-[#78374F]">{tr("Atalhos rápidos", "Atajos")}</h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onOpenRecipes()}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#EBDDE2] hover:border-[#AD526F] hover:bg-[#F7E4E9] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F7E4E9] text-[#78374F] flex items-center justify-center">
              <Search className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#352A30]">{tr("Encontrar receitas", "Encontrar patrones")}</span>
              <span className="block text-xs text-[#786B72] mt-0.5 tabular-nums">
                {totalRecipesCount}{tr(" receitas prontas", " patrones disponibles")}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenPriceCalculator}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#EBDDE2] hover:border-[#AD526F] hover:bg-[#F7E4E9] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F7E4E9] text-[#78374F] flex items-center justify-center">
              <Calculator className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#352A30]">{tr("Calcular preço", "Calcular precio")}</span>
              <span className="block text-xs text-[#786B72] mt-0.5">{tr("Custo, horas e margem", "Costo, horas y margen")}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenRowCounter}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#EBDDE2] hover:border-[#AD526F] hover:bg-[#F7E4E9] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F7E4E9] text-[#78374F] flex items-center justify-center">
              <Plus className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#352A30]">{tr("Contar carreiras", "Contar vueltas")}</span>
              <span className="block text-xs text-[#786B72] mt-0.5">{tr("Botão grande +1", "Botón grande +1")}</span>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenLearn}
            className="min-h-[112px] p-4 sm:p-5 rounded-2xl bg-white border border-[#EBDDE2] hover:border-[#AD526F] hover:bg-[#F7E4E9] text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F7E4E9] text-[#78374F] flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm sm:text-base font-bold text-[#352A30]">{tr("Aprender pontos", "Aprender puntos")}</span>
              <span className="block text-xs text-[#786B72] mt-0.5">{tr("Do zero ao gráfico", "Desde cero hasta el gráfico")}</span>
            </div>
          </button>
        </div>

        {/* Acesso direto contextual conforme perfil (sem poluir a tela) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="min-h-[56px] px-4 py-3 rounded-2xl border border-[#EBDDE2] bg-white hover:border-[#AD526F] text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Sparkles className="w-5 h-5 text-[#78374F] shrink-0" aria-hidden="true" />
              <span className="text-sm font-bold text-[#352A30] truncate">{tr("Tirar dúvida ou enviar foto para a Assistente", "Hacer una pregunta o enviar una foto a la asistente")}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#786B72] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={usageGoal === 'negocio' ? onOpenBusiness : onOpenMyProjects}
            className="min-h-[56px] px-4 py-3 rounded-2xl border border-[#EBDDE2] bg-white hover:border-[#AD526F] text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              {usageGoal === 'negocio' ? (
                <Store className="w-5 h-5 text-[#78374F] shrink-0" aria-hidden="true" />
              ) : (
                <FolderHeart className="w-5 h-5 text-[#78374F] shrink-0" aria-hidden="true" />
              )}
              <span className="text-sm font-bold text-[#352A30] truncate">
                {usageGoal === 'negocio'
                  ? tr("Abrir Meu Negócio (encomendas e preços)", "Abrir Mi Negocio (pedidos y precios)")
                  : tr("Ver minhas peças e anotações", "Ver mis piezas y notas")}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#786B72] shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Categorias de receitas com imagens correspondentes */}
      <section aria-labelledby="categories-heading" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="categories-heading" className="font-display text-xl sm:text-2xl font-bold text-[#78374F]">{tr("Categorias de receitas", "Categorías de patrones")}</h2>
          <button
            type="button"
            onClick={() => onOpenRecipes()}
            className="min-h-[40px] px-2 text-sm font-semibold text-[#78374F] hover:underline cursor-pointer"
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
              className="group bg-white rounded-2xl border border-[#EBDDE2] overflow-hidden text-left hover:border-[#AD526F] transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] bg-[#F7E4E9] overflow-hidden">
                <RecipeImage
                  src={CATEGORY_IMAGES[category]}
                  alt={tr(`Categoria ${category}`, `Categoría ${localizeRecipeCategory(category)}`)}
                  title={localizeRecipeCategory(category)}
                  loading="lazy"
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-3 sm:p-3.5">
                <span className="block text-sm sm:text-base font-bold text-[#352A30] truncate">
                  {localizeRecipeCategory(category)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
