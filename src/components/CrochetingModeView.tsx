import { language, tr } from '../i18n';
import { localizeRecipe, recipeLanguage } from '../data/localizeRecipe';
import {ComfortControls,ReadingInstruction,useReadingComfort} from './ComfortControls';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Minus,
  Pause,
  Play,
  RotateCcw,
  Square,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { RecipeStepGuide } from './RecipeStepGuide';
import { spokenStep } from '../utils/recipeGuide';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type { Recipe } from '../types/crochet';
import { clampStepNumber, formatDuration, normalizeText } from '../utils/crochetLogic';
import { LearnView } from './LearnView';

interface CrochetingModeViewProps {
  localVoiceOnly?: boolean;
  recipe: Recipe;
  currentStepNumber: number;
  rowCount: number;
  timerSeconds: number;
  onExit: () => void;
  onChangeStep: (stepNumber: number) => void;
  onChangeRowCount: (rows: number) => void;
  onChangeTimerSeconds: (seconds: number) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal?: boolean;
    0?: { transcript?: string };
  }>;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export const CrochetingModeView: React.FC<CrochetingModeViewProps> = ({
  localVoiceOnly = false,
  recipe: sourceRecipe,
  currentStepNumber,
  rowCount,
  timerSeconds,
  onExit,
  onChangeStep,
  onChangeRowCount,
  onChangeTimerSeconds,
}) => {
  const recipe = localizeRecipe(sourceRecipe);
  const speechLanguage = recipeLanguage(recipe.id);
  const { speakingId, rate, setRate, voices, voiceId, chooseVoice, voiceUnavailableNotice, clearVoiceNotice, speak, stop } =
    useSpeechReader(localVoiceOnly, speechLanguage);

  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showTimerBox, setShowTimerBox] = useState(timerSeconds > 0);
  const [showInlineLearn, setShowInlineLearn] = useState(false);
  const {comfort,toggle}=useReadingComfort();

  // Wake Lock condicional ao suporte real do navegador
  const wakeLockSupported =
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof (navigator as Navigator & { wakeLock?: { request?: unknown } }).wakeLock?.request ===
      'function';
  const [keepScreenOn, setKeepScreenOn] = useState(false);
  const [wakeLockNotice, setWakeLockNotice] = useState<string | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  // Reconhecimento de voz condicional ao suporte real do navegador
  const getSpeechRecognitionCtor = (): (new () => SpeechRecognitionInstance) | null => {
    if (typeof window === 'undefined') return null;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
  };
  const voiceCommandsSupported = getSpeechRecognitionCtor() !== null;
  const [voiceCmdActive, setVoiceCmdActive] = useState(false);
  const [lastVoicePhrase, setLastVoicePhrase] = useState<string | null>(null);
  const [voiceCmdError, setVoiceCmdError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const activeStepNumber = clampStepNumber(currentStepNumber, recipe.steps.length);
  const activeStepIndex = activeStepNumber - 1;
  const activeStep = recipe.steps[activeStepIndex] ?? recipe.steps[0];
  const progressPct = Math.min(100, Math.round((rowCount / Math.max(1, recipe.targetRows)) * 100));

  const timerRef = useRef(timerSeconds);
  timerRef.current = timerSeconds;

  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      onChangeTimerSeconds(timerRef.current + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning, onChangeTimerSeconds]);

  // Gerencia Wake Lock quando ativado pelo usuário
  useEffect(() => {
    let cancelled = false;

    const releaseLock = async () => {
      if (wakeLockRef.current) {
        try {
          await wakeLockRef.current.release();
        } catch {
          // Ignore
        }
        wakeLockRef.current = null;
      }
    };

    if (!keepScreenOn || !wakeLockSupported) {
      void releaseLock();
      return;
    }

    const requestLock = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockNotice(null);
      } catch {
        setKeepScreenOn(false);
        setWakeLockNotice(tr("Este aparelho não permitiu manter a tela acesa automaticamente.", "Este dispositivo no permitió mantener la pantalla encendida automáticamente."));
      }
    };

    void requestLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && keepScreenOn) {
        void requestLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      void releaseLock();
    };
  }, [keepScreenOn, wakeLockSupported]);

  const handleSpeakActiveStep = useCallback(() => {
    if (!activeStep) return;
    const text = `${speechLanguage === 'es' ? 'Vueltas completadas' : 'Carreiras concluídas'}: ${rowCount}. ` + spokenStep(activeStep, speechLanguage);
    speak(`exec-step-${activeStep.number}`, text, rate);
  }, [activeStep, rate, rowCount, speak, speechLanguage]);

  // Refs para o handler de voz sempre enxergar os valores atuais
  const rowCountRef = useRef(rowCount);
  rowCountRef.current = rowCount;
  const speakRef = useRef(handleSpeakActiveStep);
  speakRef.current = handleSpeakActiveStep;

  useEffect(() => {
    return () => {
      stop();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
        recognitionRef.current = null;
      }
    };
  }, [stop]);

  const toggleVoiceCommands = () => {
    if (voiceCmdActive) {
      setVoiceCmdActive(false);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
        recognitionRef.current = null;
      }
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const rec = new Ctor();
      const spanishCommands = language === 'es';
      rec.lang = spanishCommands ? 'es-MX' : 'pt-BR';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        const transcriptRaw = event.results[lastIdx]?.[0]?.transcript ?? '';
        const normalized = normalizeText(transcriptRaw);
        if (!normalized) return;

        if ((spanishCommands ? /^(?:crochela )?(?:siguiente|proxima) vuelta[.!?]?$/ : /^(?:crochela )?proxima carreira[.!?]?$/).test(normalized)) {
          onChangeRowCount(rowCountRef.current + 1);
          setLastVoicePhrase(tr("Comando reconhecido: +1 carreira", "Comando reconocido: +1 vuelta"));
        } else if ((spanishCommands ? /^(?:crochela )?(?:retroceder|volver)(?: una vuelta)?[.!?]?$/ : /^(?:crochela )?voltar(?: uma carreira| carreira)?[.!?]?$/).test(normalized)) {
          onChangeRowCount(Math.max(0, rowCountRef.current - 1));
          setLastVoicePhrase(tr("Comando reconhecido: voltar 1 carreira", "Comando reconocido: restar 1 vuelta"));
        } else if ((spanishCommands ? /^(?:crochela )?repetir(?: instruccion| paso)?[.!?]?$/ : /^(?:crochela )?repetir(?: instrucao| passo)?[.!?]?$/).test(normalized)) {
          speakRef.current();
          setLastVoicePhrase(tr("Comando reconhecido: repetir instrução", "Comando reconocido: repetir instrucción"));
        }
      };
      rec.onerror = () => {
        setVoiceCmdError(tr("Microfone indisponível ou sem permissão neste navegador.", "Micrófono no disponible o sin permiso en este navegador."));
        setVoiceCmdActive(false);
      };
      rec.onend = () => {
        setVoiceCmdActive(false);
      };
      rec.start();
      recognitionRef.current = rec;
      setVoiceCmdError(null);
      setVoiceCmdActive(true);
    } catch {
      setVoiceCmdError(tr("Não foi possível iniciar o comando de voz neste aparelho.", "No se pudieron activar los comandos de voz en este dispositivo."));
      setVoiceCmdActive(false);
    }
  };

  const handleIncrementRow = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore
      }
    }
    onChangeRowCount(rowCount + 1);
  };

  const isSpeaking = Boolean(activeStep && speakingId === `exec-step-${activeStep.number}`);

  return (
    <div
      data-testid="crocheting-mode-view"
      className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4"
    >
      {/* Topo compacto com retorno seguro e ajuda sem perder progresso */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stop();
            onExit();
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E4DDD0] text-sm font-semibold text-[#35332D] hover:bg-[#F1ECE1] inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Ver receita completa", "Ver patrón completo")}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowInlineLearn(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E4DDD0] text-sm font-semibold text-[#48634E] hover:bg-[#EEF2E8] inline-flex items-center gap-2 cursor-pointer"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Consultar pontos", "Consultar puntos")}</span>
        </button>
      </div>

      <ComfortControls enabled={comfort} onToggle={toggle}/>
      {/* Cartão de status da peça: Nome + Carreira atual + Meta + Progresso */}
      <section className="bg-white rounded-3xl border border-[#E4DDD0] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-[#48634E]">{tr("Modo Estou Crochetando", "Modo Estoy tejiendo")}</p>
            <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-[#35332D] leading-tight">
              {recipe.title}
            </h1>
          </div>

          <div className="text-right tabular-nums shrink-0">
            <span className="text-xs font-medium text-[#615B51] block">{tr("Carreira atual", "Vuelta actual")}</span>
            <span
              data-testid="exec-row-counter"
              className="font-mono text-3xl sm:text-4xl font-bold text-[#48634E]"
            >
              {rowCount}
              <span className="text-lg text-[#615B51] font-normal"> / {recipe.targetRows}</span>
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="w-full h-3 rounded-full bg-[#EDE6D9] overflow-hidden">
            <div
              className="h-full bg-[#48634E] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-[#615B51] tabular-nums">
            <span>{progressPct}{tr("% concluído", "% completado")}</span>
            <span>{tr("Salvamento automático ativo", "Guardado automático activo")}</span>
          </div>
        </div>
      </section>

      {/* Instrução do passo atual + Quantidade de pontos + Áudio */}
      {activeStep && (
        <section className="bg-white rounded-3xl border-2 border-[#48634E]/35 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE6D9] pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#48634E] tabular-nums">{tr("Passo ", "Paso ")}{activeStep.number} de {recipe.steps.length}
                {activeStep.rowsRange ? ` · ${activeStep.rowsRange}` : ''}
              </p>
              <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[#35332D]">
                {activeStep.title}
              </h2>
            </div>

            {activeStep.stitchCount && (
              <span className="text-xs sm:text-sm font-mono font-bold text-[#48634E] bg-[#EEF2E8] px-3 py-1.5 rounded-xl tabular-nums">
                {activeStep.stitchCount}
              </span>
            )}
          </div>

          <button type="button" onClick={() => isSpeaking ? stop() : handleSpeakActiveStep()} className="min-h-[48px] rounded-full border border-[#D8CFC0] bg-[#F9F6EF] px-5 font-semibold inline-flex gap-2 items-center cursor-pointer" aria-label={isSpeaking ? tr("Parar leitura do passo", "Detener lectura del paso") : tr("Ouvir passo atual", "Escuchar paso actual")}><Volume2 className="w-5 h-5" aria-hidden="true" />{isSpeaking ? tr("Parar áudio", "Detener audio") : tr("Ouvir passo", "Escuchar paso")}</button>
          <ReadingInstruction comfort={comfort}>{activeStep.instruction}</ReadingInstruction>
          <RecipeStepGuide key={recipe.id+':'+activeStep.number} recipe={recipe} step={activeStep} completedRows={rowCount} speak={speak}/>

          {/* Navegação entre passos */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onChangeStep(activeStepNumber - 1)}
              disabled={activeStepNumber <= 1}
              className="min-h-[48px] px-2.5 sm:px-4 py-2 rounded-2xl border border-[#D8CFC0] bg-[#F9F6EF] text-xs sm:text-sm font-semibold text-[#35332D] hover:bg-[#F1ECE1] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tr("Passo anterior", "Paso anterior")}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeStep(activeStepNumber + 1)}
              disabled={activeStepNumber >= recipe.steps.length}
              className="min-h-[52px] px-2.5 sm:px-4 py-2 rounded-2xl bg-[#48634E] text-white text-sm font-semibold hover:bg-[#354C3C] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>{tr("Próximo passo", "Paso siguiente")}</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Botões gigantes para usar com uma só mão */}
      <section className="space-y-3" aria-label={tr("Controles de carreira com uma mão", "Controles de vueltas para usar con una mano")}>
        <button
          type="button"
          onClick={handleIncrementRow}
          data-testid="exec-next-row-btn"
          className="w-full min-h-[96px] px-6 py-5 rounded-3xl bg-[#48634E] text-white hover:bg-[#354C3C] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-1 shadow-sm cursor-pointer"
        >
          <span className="text-xl sm:text-2xl font-bold">{tr("+1 Próxima carreira", "+1 Vuelta siguiente")}</span>
          <span className="text-xs sm:text-sm text-white/90 tabular-nums">{tr("Toque fácil com uma mão · Carreira atual: ", "Control con una mano · Vuelta actual: ")}{rowCount}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeRowCount(Math.max(0, rowCount - 1))}
            className="min-h-[56px] px-4 py-3 rounded-2xl bg-white border border-[#D8CFC0] text-sm sm:text-base font-semibold text-[#35332D] hover:bg-[#F1ECE1] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Minus className="w-5 h-5" aria-hidden="true" />
            <span>{tr("Voltar 1 carreira", "Restar 1 vuelta")}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isSpeaking) {
                stop();
              } else {
                handleSpeakActiveStep();
              }
            }}
            className={`min-h-[56px] px-4 py-3 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
              isSpeaking
                ? 'bg-[#B45309] text-white'
                : 'bg-white border border-[#D8CFC0] text-[#35332D] hover:bg-[#F1ECE1]'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{tr("Parar leitura", "Detener lectura")}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 text-[#48634E]" aria-hidden="true" />
                <span>{tr("Ouvir instrução", "Escuchar instrucción")}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {voiceUnavailableNotice && (
        <div
          role="status"
          className="rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm text-[#6B420B]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {voiceUnavailableNotice}
          </span>
          <button type="button" onClick={clearVoiceNotice} className="font-bold underline cursor-pointer">
            OK
          </button>
        </div>
      )}

      {/* Recursos opcionais: velocidade da leitura, tela acesa, voz e cronômetro */}
      <section className="bg-white rounded-3xl border border-[#E4DDD0] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold text-[#35332D]">{tr("Velocidade da leitura", "Velocidad de lectura")}</span>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F1ECE1]">
            {[0.85, 1.0, 1.15].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setRate(speed)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                  rate === speed ? 'bg-white text-[#48634E] shadow-xs' : 'text-[#615B51]'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        <div className="w-full sm:w-auto space-y-1">
            <label htmlFor="recipe-voice-choice" className="block text-sm font-semibold">{tr("Voz da leitura", "Voz de lectura")}</label>
            <select id="recipe-voice-choice" value={voices.some(v => v.voiceURI === voiceId) ? voiceId : ''} onChange={e => chooseVoice(e.target.value)} className="w-full min-h-[44px] rounded-xl border border-[#D8D4CC] bg-white px-3 text-sm">
              <option value="">{tr("Automática (prioriza português do Brasil)", speechLanguage === "es" ? "Automática (prioriza el español)" : "Automática (portugués para este patrón)")}</option>
              {voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}
            </select>
            <p className="text-xs text-[#575D59]">{tr("Vozes gratuitas disponíveis no seu aparelho.", "Voces gratuitas disponibles en tu dispositivo.")}</p>
          </div>
        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#EDE6D9]">
          <button
            type="button"
            onClick={() => setShowTimerBox((v) => !v)}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${
              showTimerBox
                ? 'border-[#48634E] bg-[#EEF2E8] text-[#48634E]'
                : 'border-[#E4DDD0] bg-[#F9F6EF] text-[#35332D]'
            }`}
          >
            {showTimerBox ? tr("Ocultar cronômetro", "Ocultar cronómetro") : tr("Usar cronômetro opcional", "Usar cronómetro opcional")}
          </button>

          {wakeLockSupported && (
            <button
              type="button"
              onClick={() => setKeepScreenOn((v) => !v)}
              aria-pressed={keepScreenOn}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                keepScreenOn
                  ? 'border-[#48634E] bg-[#48634E] text-white'
                  : 'border-[#E4DDD0] bg-[#F9F6EF] text-[#35332D]'
              }`}
            >
              <Sun className="w-4 h-4" aria-hidden="true" />
              <span>{keepScreenOn ? tr("Tela mantida acesa", "Pantalla encendida") : tr("Manter tela ligada", "Mantener la pantalla encendida")}</span>
            </button>
          )}

          {voiceCommandsSupported && (
            <button
              type="button"
              onClick={toggleVoiceCommands}
              aria-pressed={voiceCmdActive}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                voiceCmdActive
                  ? 'border-[#B45309] bg-[#B45309] text-white'
                  : 'border-[#E4DDD0] bg-[#F9F6EF] text-[#35332D]'
              }`}
            >
              {voiceCmdActive ? (
                <>
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Ouvindo comandos de voz", "Escuchando comandos de voz")}</span>
                </>
              ) : (
                <>
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Ativar comandos de voz", "Activar comandos de voz")}</span>
                </>
              )}
            </button>
          )}
        </div>

        {voiceCmdActive && (
          <p className="text-xs text-[#48634E] bg-[#EEF2E8] rounded-xl px-3.5 py-2.5">{tr("Fale claramente: ", "Habla con claridad: ")}<strong>{tr("“Próxima carreira”", "«Siguiente vuelta»")}</strong>, <strong>{tr("“Voltar”", "«Retroceder»")}</strong>{tr(" ou", " o")}{' '}
            <strong>{tr("“Repetir instrução”", "«Repetir instrucción»")}</strong>.
            {lastVoicePhrase ? ` (${lastVoicePhrase})` : ''}
          </p>
        )}

        {(wakeLockNotice || voiceCmdError) && (
          <p className="text-xs text-[#6B420B]">{wakeLockNotice || voiceCmdError}</p>
        )}

        {showTimerBox && (
          <div className="pt-3 border-t border-[#EDE6D9] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-[#615B51] block">{tr("Tempo trabalhado na peça", "Tiempo dedicado a la pieza")}</span>
              <span className="font-mono text-2xl font-bold text-[#35332D] tabular-nums">
                {formatDuration(timerSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTimerRunning((r) => !r)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  isTimerRunning ? 'bg-[#B45309] text-white' : 'bg-[#48634E] text-white'
                }`}
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{timerSeconds > 0 ? 'Continuar' : 'Iniciar'}</span>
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
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D8CFC0] text-xs font-semibold text-[#35332D] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Modal de consulta de pontos sem abandonar a receita */}
      {showInlineLearn && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr("Consultar pontos sem sair da receita", "Consultar puntos sin salir del patrón")}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-[#F9F6EF] w-full max-w-4xl max-h-[88vh] rounded-t-3xl sm:rounded-3xl border border-[#E4DDD0] flex flex-col overflow-hidden shadow-xl">
            <div className="px-5 py-4 bg-white border-b border-[#E4DDD0] flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#35332D]">{tr("Aprenda e consulte pontos", "Aprende y consulta los puntos")}</h2>
                <p className="text-xs text-[#615B51]">{tr("Seu progresso em ", "Tu progreso en ")}{recipe.title}{tr(" continua salvo ao fechar esta janela.", " se conserva al cerrar esta ventana.")}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowInlineLearn(false)}
                aria-label={tr("Fechar guia de pontos", "Cerrar guía de puntos")}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E4DDD0] bg-white flex items-center justify-center text-[#35332D] cursor-pointer"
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
    </div>
  );
};
