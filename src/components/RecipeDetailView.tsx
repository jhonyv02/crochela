import { language, tr } from '../i18n';
import { localizeRecipeCategory } from './RecipeCard';
import { localizeDifficulty, localizeRecipe, recipeLanguage } from '../data/localizeRecipe';
import {ComfortControls,ReadingInstruction,useReadingComfort} from './ComfortControls';
import {MaterialChecklist} from './MaterialChecklist';
import {AssistantView} from './AssistantView';
import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { RecipeStepGuide } from './RecipeStepGuide';
import { spokenStep } from '../utils/recipeGuide';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type { Recipe } from '../types/crochet';
import { clampStepNumber, formatDuration, formatTimeMinutes } from '../utils/crochetLogic';
import { LearnView } from './LearnView';
import { RecipeChartDiagram } from './RecipeChartDiagram';
import { RecipeImage } from './RecipeImage';

interface RecipeDetailViewProps {
  localVoiceOnly?: boolean;
  checkedMaterials?: string[];
  onToggleMaterial?: (item:string)=>void;
  recipe: Recipe;
  isFavorite: boolean;
  isCompleted: boolean;
  currentStepNumber: number;
  rowCount: number;
  timerSeconds: number;
  onBack: () => void;
  onStartCrocheting: () => void;
  onToggleFavorite: () => void;
  onToggleCompleted: () => void;
  onChangeStep: (stepNumber: number) => void;
  onChangeRowCount: (rows: number) => void;
  onChangeTimerSeconds: (seconds: number) => void;
  onOpenFullscreenCounter: () => void;
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  localVoiceOnly = false,
  checkedMaterials = [],
  onToggleMaterial = ()=>{},
  recipe: sourceRecipe,
  isFavorite,
  isCompleted,
  currentStepNumber,
  rowCount,
  timerSeconds,
  onBack,
  onStartCrocheting,
  onToggleFavorite,
  onToggleCompleted,
  onChangeStep,
  onChangeRowCount,
  onChangeTimerSeconds,
  onOpenFullscreenCounter,
}) => {
  const recipe = localizeRecipe(sourceRecipe);
  const speechLanguage = recipeLanguage(recipe.id);
  const { speakingId, rate, setRate, voices, voiceId, chooseVoice, voiceUnavailableNotice, clearVoiceNotice, speak, stop } =
    useSpeechReader(localVoiceOnly, speechLanguage);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showQuickRef, setShowQuickRef] = useState(false);
  const {comfort,toggle}=useReadingComfort();
  const [helpOpen,setHelpOpen]=useState(false);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      onChangeTimerSeconds(timerSeconds + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning, onChangeTimerSeconds, timerSeconds]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const activeStepNumber = clampStepNumber(currentStepNumber, recipe.steps.length);
  const activeStepIndex = activeStepNumber - 1;
  const activeStep = recipe.steps[activeStepIndex] ?? recipe.steps[0];

  const progressPercent = Math.min(
    100,
    Math.round((rowCount / Math.max(1, recipe.targetRows)) * 100)
  );

  const handleSpeakSequence = (startIndex: number) => {
    const step = recipe.steps[startIndex];
    if (!step) return;
    onChangeStep(step.number);
    const text = spokenStep(step, speechLanguage);
    speak(`step-${step.number}`, text, rate, () => {
      if (startIndex + 1 < recipe.steps.length) {
        handleSpeakSequence(startIndex + 1);
      }
    });
  };

  const handleSelectStep = (stepNumber: number) => {
    const safe = clampStepNumber(stepNumber, recipe.steps.length);
    if (speakingId) {
      stop();
    }
    onChangeStep(safe);
  };

  const activeStepAudioId = activeStep ? `step-${activeStep.number}` : '';
  const isSpeakingActiveStep = speakingId === activeStepAudioId;

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => {
            stop();
            onBack();
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#EBDDE2] text-sm font-semibold text-[#352A30] hover:bg-[#F7E4E9] inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Voltar às receitas", "Volver a los patrones")}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowQuickRef(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#EBDDE2] text-sm font-semibold text-[#78374F] hover:bg-[#F7E4E9] inline-flex items-center gap-2 cursor-pointer"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Aprender pontos e medidas", "Aprender puntos y medidas")}</span>
        </button>
      </div>

      <ComfortControls enabled={comfort} onToggle={toggle}/>
      {/* Cabeçalho completo da receita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch">
        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#EBDDE2] bg-[#F7E4E9] aspect-[4/3] lg:aspect-auto lg:min-h-[280px]">
          <RecipeImage
            src={recipe.imageUrl}
            alt={tr(`Foto da receita ${recipe.title}`, `Foto del patrón ${recipe.title}`)}
            title={recipe.title}
            loading="eager"
            className="w-full h-full"
          />
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EBDDE2] p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm font-medium text-[#786B72]">
              {localizeRecipeCategory(recipe.category)} ·{' '}
              <span className="font-semibold text-[#78374F]">{localizeDifficulty(recipe.difficulty)}</span> ·{' '}
              <span className="tabular-nums">{formatTimeMinutes(recipe.estimatedMinutes)}</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#78374F] text-balance">
              {recipe.title}
            </h1>
            <p className="text-sm sm:text-base text-[#786B72] leading-relaxed">{recipe.summary}</p>
            {language === "es" && speechLanguage !== "es" && <p className="text-xs font-semibold text-[#725622]">Este patrón aún está en su idioma original (portugués).</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 border-y border-[#EBDDE2]">
            <div>
              <span className="block text-xs text-[#786B72]">{tr("Fio e quantidade", "Hilo y cantidad")}</span>
              <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[#352A30]">
                {recipe.yarnAmount || recipe.yarn}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#786B72]">{tr("Agulha", "Aguja")}</span>
              <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[#352A30] font-mono tabular-nums">
                {recipe.hookSize}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#786B72]">{tr("Tamanho final", "Tamaño final")}</span>
              <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[#352A30]">
                {recipe.finishedSize || tr("Medida padrão", "Medida estándar")}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#786B72]">{tr("Carreiras", "Vueltas")}</span>
              <span className="mt-0.5 block text-xs sm:text-sm font-semibold text-[#352A30] font-mono tabular-nums">
                {recipe.targetRows}{tr(" carreiras", " vueltas")}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                stop();
                onStartCrocheting();
              }}
              data-testid="start-crocheting-btn"
              className="flex-1 sm:flex-initial min-h-[52px] px-6 py-3 rounded-2xl bg-[#AD526F] text-white text-sm sm:text-base font-bold hover:bg-[#78374F] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>{rowCount > 0 ? tr("Continuar esta peça", "Continuar esta pieza") : tr("Começar esta peça", "Empezar esta pieza")}</span>
            </button>

            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              className={`min-h-[52px] px-4 py-2.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-[#F7E4E9] border border-[#AD526F] text-[#78374F]'
                  : 'bg-[#F7E4E9] text-[#352A30] hover:bg-[#EBDDE2]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isFavorite ? tr("Favoritada", "Guardada en favoritos") : tr("Favoritar", "Guardar en favoritos")}</span>
            </button>

            <button
              type="button"
              onClick={onToggleCompleted}
              aria-pressed={isCompleted}
              className={`min-h-[52px] px-4 py-2.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer border ${
                isCompleted
                  ? 'border-[#AD526F] bg-[#AD526F]/10 text-[#78374F]'
                  : 'border-[#EBDDE2] bg-white text-[#352A30] hover:bg-[#FFF9F3]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{isCompleted ? tr("Peça feita", "Pieza terminada") : tr("Já fiz", "Marcar como terminada")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Painel rápido de execução */}
      {activeStep && (
        <section
          aria-labelledby="active-step-heading"
          data-testid="active-step-panel"
          className="bg-white rounded-3xl border-2 border-[#AD526F]/35 p-5 sm:p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBDDE2] pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#78374F] tabular-nums">{tr("Passo atual: ", "Paso actual: ")}{activeStep.number} de {recipe.steps.length}
                {activeStep.rowsRange ? ` · ${activeStep.rowsRange}` : ''}
                {activeStep.stitchCount ? ` · ${activeStep.stitchCount}` : ''}
              </p>
              <h2
                id="active-step-heading"
                className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#78374F]"
              >
                {activeStep.title}
              </h2>
            </div>

            <div className="text-right tabular-nums">
              <span className="text-xs text-[#786B72] block">{tr("Carreiras feitas", "Vueltas completadas")}</span>
              <span className="font-mono text-lg font-bold text-[#78374F]">
                {rowCount} / {recipe.targetRows}
              </span>
            </div>
          </div>

          <ReadingInstruction comfort={comfort}>{activeStep.instruction}</ReadingInstruction>
          <RecipeStepGuide key={recipe.id+':'+activeStep.number} recipe={recipe} step={activeStep} completedRows={rowCount} speak={speak}/>

          {voiceUnavailableNotice && (
            <div
              role="status"
              data-testid="voice-unavailable-notice"
              className="rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-[#6B420B]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{voiceUnavailableNotice}</span>
              </div>
              <button
                type="button"
                onClick={clearVoiceNotice}
                aria-label={tr("Fechar aviso de voz", "Cerrar aviso de voz")}
                className="p-1 rounded-lg hover:bg-[#F5E7C6] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleSelectStep(activeStepNumber - 1)}
              disabled={activeStepNumber <= 1}
              className="min-h-[52px] px-3 py-2.5 rounded-2xl border border-[#EBDDE2] bg-[#FFF9F3] text-[#352A30] text-sm font-semibold hover:bg-[#F7E4E9] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectStep(activeStepNumber + 1)}
              disabled={activeStepNumber >= recipe.steps.length}
              className="min-h-[52px] px-3 py-2.5 rounded-2xl border border-[#EBDDE2] bg-[#FFF9F3] text-[#352A30] text-sm font-semibold hover:bg-[#F7E4E9] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{tr("Próximo", "Siguiente")}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (isSpeakingActiveStep) {
                  stop();
                } else {
                  handleSpeakSequence(activeStepIndex);
                }
              }}
              aria-pressed={isSpeakingActiveStep}
              className={`min-h-[52px] px-3 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                isSpeakingActiveStep
                  ? 'bg-[#B45309] text-white hover:bg-[#92400E]'
                  : 'bg-[#F7E4E9] text-[#352A30] hover:bg-[#EBDDE2]'
              }`}
            >
              {isSpeakingActiveStep ? (
                <>
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>{tr("Parar", "Detener")}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Ouvir", "Escuchar")}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeRowCount(rowCount + 1)}
              className="min-h-[52px] px-3 py-2.5 rounded-2xl bg-[#AD526F] text-white text-sm font-bold hover:bg-[#78374F] active:scale-[0.98] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform"
            >
              <span>{tr("+1 carreira", "+1 vuelta")}</span>
            </button>
          </div>
        </section>
      )}

      {/* Contador de Carreiras + Cronômetro */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section
          aria-labelledby="recipe-counter-heading"
          className="bg-white rounded-3xl border border-[#EBDDE2] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="recipe-counter-heading" className="font-display text-xl font-bold text-[#78374F]">{tr("Contador de carreiras", "Contador de vueltas")}</h2>
              <p className="text-sm text-[#786B72] tabular-nums">{tr("Meta da receita: ", "Meta del patrón: ")}{recipe.targetRows}{tr(" carreiras (", " vueltas (")}{progressPercent}%)
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenFullscreenCounter}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F7E4E9] text-xs sm:text-sm font-semibold text-[#352A30] hover:bg-[#EBDDE2] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
              <span>{tr("Tela cheia", "Pantalla completa")}</span>
            </button>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#FFF9F3] overflow-hidden">
            <div
              className="h-full bg-[#71967C] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeRowCount(Math.max(0, rowCount - 1))}
              aria-label={tr("Diminuir uma carreira", "Restar una vuelta")}
              className="min-h-[56px] min-w-[64px] px-4 rounded-2xl border border-[#EBDDE2] bg-[#FFF9F3] text-[#352A30] hover:bg-[#F7E4E9] flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-6 h-6" aria-hidden="true" />
            </button>

            <div className="flex-1 text-center py-2">
              <span
                data-testid="recipe-row-count"
                className="font-mono text-4xl font-bold text-[#352A30] tabular-nums"
              >
                {rowCount}
              </span>
              <span className="block text-xs text-[#786B72]">{tr("carreiras feitas", "vueltas completadas")}</span>
            </div>

            <button
              type="button"
              onClick={() => onChangeRowCount(rowCount + 1)}
              aria-label={tr("Somar uma carreira no contador", "Sumar una vuelta al contador")}
              className="min-h-[56px] min-w-[110px] px-6 rounded-2xl bg-[#AD526F] text-white text-lg font-bold hover:bg-[#78374F] active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span>1</span>
            </button>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onChangeRowCount(0)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#786B72] hover:text-[#352A30] hover:bg-[#F7E4E9] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tr("Zerar carreiras", "Reiniciar contador")}</span>
            </button>
          </div>
        </section>

        <section
          aria-labelledby="recipe-stopwatch-heading"
          className="bg-white rounded-3xl border border-[#EBDDE2] p-6 flex flex-col justify-between gap-4"
        >
          <div>
            <h2
              id="recipe-stopwatch-heading"
              className="font-display text-xl font-bold text-[#78374F]"
            >{tr("Cronômetro da peça", "Cronómetro de la pieza")}</h2>
            <p className="text-sm text-[#786B72]">{tr("Acompanhe quanto tempo você leva para saber quanto cobrar depois.", "Registra cuánto tiempo te lleva para saber cuánto cobrar después.")}</p>
          </div>

          <div className="py-2 text-center">
            <span
              data-testid="recipe-stopwatch-display"
              className="font-mono text-4xl font-bold text-[#352A30] tabular-nums"
            >
              {formatDuration(timerSeconds)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsTimerRunning((r) => !r)}
              className={`flex-1 min-h-[52px] px-5 py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                isTimerRunning
                  ? 'bg-[#B45309] text-white hover:bg-[#92400E]'
                  : 'bg-[#AD526F] text-white hover:bg-[#78374F]'
              }`}
            >
              {isTimerRunning ? (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Pausar cronômetro", "Pausar cronómetro")}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>{timerSeconds > 0 ? 'Continuar' : tr("Iniciar cronômetro", "Iniciar cronómetro")}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsTimerRunning(false);
                onChangeTimerSeconds(0);
              }}
              aria-label={tr("Zerar cronômetro", "Reiniciar cronómetro")}
              className="min-h-[52px] px-4 py-3 rounded-2xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm font-semibold text-[#352A30] hover:bg-[#F7E4E9] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{tr("Zerar", "Reiniciar")}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Materiais, Glossário, Gráfico Verificado e Passos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-6">
          <MaterialChecklist materials={recipe.materials} checked={recipe.materials.filter((_,i)=>checkedMaterials.includes(sourceRecipe.materials[i]))} onToggle={item=>onToggleMaterial(sourceRecipe.materials[recipe.materials.indexOf(item)] ?? item)} title={recipe.title}/>
          <section className="rounded-2xl border border-[#EBDDE2] bg-[#F7E4E9] p-4 space-y-3"><h2 className="font-bold text-lg text-[#78374F]">{tr("Estou com dificuldade na minha peça", "Tengo dificultades con mi pieza")}</h2><p className="text-sm">{tr("Confira a contagem, a tensão do fio e a medida antes de desmanchar. Se necessário, volte ao último passo correto.", "Comprueba el recuento, la tensión del hilo y la medida antes de deshacer el tejido. Si hace falta, vuelve al último paso correcto.")}</p><button type="button" onClick={()=>setHelpOpen(v=>!v)} aria-expanded={helpOpen} className="min-h-11 rounded-xl bg-[#AD526F] text-white font-semibold px-4">{helpOpen?tr("Fechar ajuda", "Cerrar ayuda"):tr("Preciso de ajuda", "Necesito ayuda")}</button>{helpOpen&&(localVoiceOnly?<button type="button" className="block underline min-h-11" onClick={()=>setShowQuickRef(true)}>{tr("Consultar pontos e medidas", "Consultar puntos y medidas")}</button>:<AssistantView key={recipe.id} compact context={recipe.title+tr(" · Passo ", " · Paso ")+activeStepNumber+' · '+(activeStep?.instruction??'')}/>)}</section>

          {recipe.stitchGlossary && recipe.stitchGlossary.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#EBDDE2] p-6 space-y-3.5">
              <h2 className="font-display text-xl font-bold text-[#78374F]">{tr("Abreviações desta receita", "Abreviaturas del patrón")}</h2>
              <dl className="space-y-2.5 text-sm">
                {recipe.stitchGlossary.map((item) => (
                  <div key={item.abbr} className="border-b border-[#EBDDE2] pb-2 last:border-b-0 last:pb-0">
                    <dt className="font-bold text-[#352A30]">
                      <span className="font-mono text-[#78374F]">{item.abbr}</span> · {item.name}
                    </dt>
                    <dd className="text-xs text-[#786B72] mt-0.5 leading-relaxed">
                      {item.explanation}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <RecipeChartDiagram
            chartType={recipe.verifiedChartType}
            needsTechnicalReview={recipe.needsTechnicalReview}
            reviewNote={recipe.reviewNote}
          />
        </aside>

        <section aria-labelledby="steps-heading" className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl border border-[#EBDDE2] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 id="steps-heading" className="font-display text-2xl font-bold text-[#78374F]">{tr("Todos os passos da receita", "Todos los pasos del patrón")}</h2>
              <p className="text-sm text-[#786B72]">{tr("Toque em qualquer passo para marcar onde você parou ou clique em “Ouvir”.", "Toca cualquier paso para marcar dónde te quedaste o pulsa «Escuchar».")}</p>
            </div>

            <div className="w-full sm:w-auto space-y-1">
            <label htmlFor="recipe-voice-choice" className="block text-sm font-semibold">{tr("Voz da leitura", "Voz de lectura")}</label>
            <select id="recipe-voice-choice" value={voices.some(v => v.voiceURI === voiceId) ? voiceId : ''} onChange={e => chooseVoice(e.target.value)} className="w-full min-h-[44px] rounded-xl border border-[#EBDDE2] bg-white px-3 text-sm">
              <option value="">{tr("Automática (prioriza português do Brasil)", speechLanguage === "es" ? "Automática (prioriza el español)" : "Automática (portugués para este patrón)")}</option>
              {voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}
            </select>
            <p className="text-xs text-[#786B72]">{tr("Vozes gratuitas disponíveis no seu aparelho.", "Voces gratuitas disponibles en tu dispositivo.")}</p>
          </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7E4E9]">
                {[0.85, 1.0, 1.15].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => setRate(speed)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                      rate === speed ? 'bg-white text-[#78374F]' : 'text-[#786B72]'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>

              {speakingId ? (
                <button
                  type="button"
                  onClick={stop}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#B45309] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>{tr("Parar leitura", "Detener lectura")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSpeakSequence(activeStepIndex)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#AD526F] text-white text-sm font-semibold hover:bg-[#78374F] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Ouvir daqui", "Escuchar desde aquí")}</span>
                </button>
              )}
            </div>
          </div>

          <ol className="space-y-4">
            {recipe.steps.map((step, index) => {
              const stepAudioId = `step-${step.number}`;
              const isSpeakingThis = speakingId === stepAudioId;
              const isCurrentStep = activeStepNumber === step.number;

              return (
                <li
                  key={step.number}
                  className={`rounded-3xl border p-5 sm:p-6 transition-colors ${
                    isSpeakingThis || isCurrentStep
                      ? 'bg-[#F7E4E9] border-[#AD526F]'
                      : 'bg-white border-[#EBDDE2]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectStep(step.number)}
                      className="text-left cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#78374F]">{tr("Passo ", "Paso ")}{step.number}
                        {step.rowsRange ? ` · ${step.rowsRange}` : ''}
                        {step.stitchCount ? ` · ${step.stitchCount}` : ''}
                        {isCurrentStep ? ' · Passo atual' : ''}
                      </p>
                      <h3 className="mt-0.5 text-lg sm:text-xl font-bold text-[#78374F]">
                        {step.title}
                      </h3>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {!isCurrentStep && (
                        <button
                          type="button"
                          onClick={() => handleSelectStep(step.number)}
                          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EBDDE2] bg-white text-xs font-semibold text-[#352A30] hover:bg-[#F7E4E9] cursor-pointer"
                        >{tr("Marcar passo", "Marcar paso")}</button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (isSpeakingThis) {
                            stop();
                          } else {
                            handleSpeakSequence(index);
                          }
                        }}
                        aria-pressed={isSpeakingThis}
                        aria-label={
                          isSpeakingThis ? tr(`Parar passo ${step.number}`, `Detener lectura del paso ${step.number}`) : tr(`Ouvir passo ${step.number}`, `Escuchar el paso ${step.number}`)
                        }
                        className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors ${
                          isSpeakingThis
                            ? 'bg-[#B45309] text-white hover:bg-[#92400E]'
                            : 'bg-[#F7E4E9] text-[#352A30] hover:bg-[#78374F] hover:text-white'
                        }`}
                      >
                        {isSpeakingThis ? (
                          <>
                            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                            <span>{tr("Parar", "Detener")}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                            <span>{tr("Ouvir", "Escuchar")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <ReadingInstruction comfort={comfort}>{step.instruction}</ReadingInstruction>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {/* Drawer de aprendizado sem sair da receita */}
      {showQuickRef && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr("Aprender pontos sem sair da receita", "Aprender puntos sin salir del patrón")}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-[#FFF9F3] w-full max-w-4xl max-h-[88vh] rounded-t-3xl sm:rounded-3xl border border-[#EBDDE2] flex flex-col overflow-hidden shadow-xl">
            <div className="px-5 py-4 bg-white border-b border-[#EBDDE2] flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#78374F]">{tr("Aprenda Crochê e consulte pontos", "Aprende crochet y consulta los puntos")}</h2>
                <p className="text-xs text-[#786B72]">{tr("Ao fechar, você continua exatamente no passo ", "Al cerrar, retomarás exactamente el paso ")}{activeStepNumber}{tr(" desta receita.", " de este patrón.")}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickRef(false)}
                aria-label={tr("Fechar janela de aprendizado", "Cerrar ventana de aprendizaje")}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#EBDDE2] bg-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <LearnView embedded />
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
