import { language, tr } from '../i18n';
import React, { useEffect, useId, useState } from 'react';
import { AlertCircle, Camera, Send, Sparkles, X } from 'lucide-react';
import { compressImageFileToDataUrl } from '../utils/imageUpload';

interface ChatTurn {
  id: string;
  question: string;
  photoPreview?: string;
  answer?: string;
  error?: string;
}

interface AiStatusResponse {
  configured: boolean;
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
}

const QUICK_QUESTIONS = [
  tr("Por que meu tapete está ondulando?", "¿Por qué se ondula mi alfombra?"),
  tr("Como faço um anel mágico?", "¿Cómo hago un anillo mágico?"),
  tr("Por que minha peça está ficando torta?", "¿Por qué mi pieza está quedando torcida?"),
  tr("Qual agulha devo utilizar?", "¿Qué aguja debo utilizar?"),
  tr("Como aumentar o tamanho da peça?", "¿Cómo aumento el tamaño de la pieza?"),
];

export const AssistantView: React.FC<{context?:string;compact?:boolean}> = ({context,compact=false}) => {
  const fieldId=useId();
  const [status, setStatus] = useState<AiStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<{
    dataUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState<ChatTurn[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/ai/status', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as AiStatusResponse;
        if (!cancelled) {
          setStatus(json);
        }
      } catch {
        // Ignore transient status fetch failure
      } finally {
        if (!cancelled) {
          setStatusLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 900, 0.8);
      setSelectedPhoto(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Não foi possível preparar essa foto.');
    }
  };

  const handleSend = async (customQuestion?: string) => {
    const trimmed = (customQuestion ?? question).trim();
    if (trimmed.length < 2 || sending) return;

    const turnId = `ai_${Date.now()}`;
    const photoSnapshot = selectedPhoto;

    setHistory((prev) => [
      ...prev,
      {
        id: turnId,
        question: trimmed,
        photoPreview: photoSnapshot?.dataUrl,
      },
    ]);
    if (!customQuestion) {
      setQuestion('');
      setSelectedPhoto(null);
    }
    setSending(true);

    try {
      const res = await fetch('/api/ai/crochet-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          language,
          question: trimmed,
          recipeContext: context,
          imageBase64: photoSnapshot?.base64,
          imageMimeType: photoSnapshot?.mimeType,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
        dailyLimit?: number;
        usedToday?: number;
        remainingToday?: number;
      };

      if (
        typeof json.dailyLimit === 'number' &&
        typeof json.usedToday === 'number' &&
        typeof json.remainingToday === 'number'
      ) {
        setStatus((prev) => ({
          configured: prev?.configured ?? true,
          dailyLimit: json.dailyLimit!,
          usedToday: json.usedToday!,
          remainingToday: json.remainingToday!,
        }));
      }

      if (!res.ok || !json.answer) {
        setHistory((prev) =>
          prev.map((item) =>
            item.id === turnId
              ? {
                  ...item,
                  error:
                    json.error ||
                    'Não foi possível obter resposta da assistente agora. Tente novamente.',
                }
              : item
          )
        );
        return;
      }

      setHistory((prev) =>
        prev.map((item) => (item.id === turnId ? { ...item, answer: json.answer } : item))
      );
    } catch {
      setHistory((prev) =>
        prev.map((item) =>
          item.id === turnId
            ? {
                ...item,
                error: 'Sem conexão com o servidor neste momento. Verifique sua internet.',
              }
            : item
        )
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className={compact ? "rounded-2xl bg-[#FAFAF8] p-3 space-y-4" : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E2DC] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2421]">
            {tr("Assistente de Crochê", "Asistente de crochet")}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#575D59]">
            Tire dúvidas por texto ou envie uma foto da sua peça para identificar erros, pontos,
            abreviações e fios. A análise pode não identificar todos os erros; confira as medidas e os pontos da receita.
          </p>
        </div>

        {!statusLoading && status && (
          <span
            data-testid="ai-quota-badge"
            className="text-xs font-semibold text-[#1B5E4A] tabular-nums shrink-0"
          >
            {tr('Perguntas restantes hoje:','Preguntas restantes hoy:')} {status.remainingToday} / {status.dailyLimit}
          </span>
        )}
      </div>

      {!statusLoading && status && !status.configured && (
        <div
          role="status"
          className="rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] p-4 flex items-start gap-3 text-sm text-[#6B420B]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            A assistente com inteligência artificial aguarda configuração da chave Gemini no
            servidor. Assim que estiver ativa, suas perguntas e fotos serão respondidas aqui.
          </span>
        </div>
      )}

      {/* Perguntas rápidas */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wide text-[#575D59]">
          {tr("Perguntas rápidas", "Preguntas rápidas")}
        </p>
        <div className="flex flex-wrap gap-2">
          {(context ? [tr("Explique esta etapa com palavras simples.", "Explica este paso con palabras sencillas."),tr("Como conferir os pontos nesta carreira?", "¿Cómo compruebo los puntos en esta vuelta?"),tr("O que faço se a peça estiver diferente?", "¿Qué hago si la pieza queda diferente?")] : QUICK_QUESTIONS).map((q) => (
            <button
              key={q}
              type="button"
              disabled={sending}
              onClick={() => void handleSend(q)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D8D4CC] bg-white text-xs sm:text-sm font-semibold text-[#1F2421] hover:border-[#1B5E4A] hover:bg-[#F0F7F4] cursor-pointer disabled:opacity-60 text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Histórico */}
      {history.length > 0 && (
        <div className="space-y-4">
          {history.map((turn) => (
            <div
              key={turn.id}
              className="bg-white rounded-3xl border border-[#E5E2DC] p-5 space-y-3"
            >
              <div className="space-y-2 border-b border-[#EFECE6] pb-3">
                <p className="text-xs font-bold text-[#1B5E4A]">{tr("Sua dúvida", "Tu pregunta")}</p>
                <p className="text-sm sm:text-base font-semibold text-[#1F2421]">{turn.question}</p>
                {turn.photoPreview && (
                  <img
                    src={turn.photoPreview}
                    alt={tr("Foto enviada da peça de crochê", "Foto de la pieza de crochet enviada")}
                    className="w-36 h-36 object-cover rounded-2xl border border-[#E5E2DC]"
                  />
                )}
              </div>

              {turn.answer ? (
                <div className="space-y-2 text-sm sm:text-base text-[#1F2421] leading-relaxed whitespace-pre-line">
                  {turn.answer}
                </div>
              ) : turn.error ? (
                <p role="alert" className="text-sm font-medium text-[#991B1B]">
                  {turn.error}
                </p>
              ) : (
                <p className="text-sm text-[#575D59] inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#1B5E4A]" aria-hidden="true" />
                  <span>{tr("Analisando sua dúvida de crochê...", "Analizando tu pregunta de crochet...")}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Formulário */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-4"
      >
        <div>
          <label htmlFor={fieldId+"-question"} className="block text-sm font-semibold mb-1.5">
            Escreva sua dúvida sobre crochê
          </label>
          <textarea
            id={fieldId+"-question"}
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ex: Estou na carreira 5 de um tapete redondo e a borda começou a embabadar. O que faço?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm sm:text-base"
          />
        </div>

        {selectedPhoto && (
          <div className="flex items-center gap-3">
            <img
              src={selectedPhoto.dataUrl}
              alt="Prévia da foto da peça"
              className="w-16 h-16 rounded-xl object-cover border border-[#E5E2DC]"
            />
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#FECACA] text-xs font-semibold text-[#991B1B] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remover foto</span>
            </button>
          </div>
        )}

        {photoError && <p className="text-xs text-[#991B1B]">{photoError}</p>}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <label
            htmlFor={fieldId+"-photo"}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#D8D4CC] bg-[#FAFAF8] text-sm font-semibold text-[#1F2421] hover:bg-[#F1EFEA] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#1B5E4A]" aria-hidden="true" />
            <span>{selectedPhoto ? 'Trocar foto da peça' : 'Enviar foto da peça'}</span>
          </label>
          <input
            id={fieldId+"-photo"}
            type="file"
            accept="image/*"
            onChange={(e) => void handlePhotoChange(e)}
            className="sr-only"
          />

          <button
            type="submit"
            disabled={sending || question.trim().length < 2}
            className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1B5E4A] text-white text-sm font-bold hover:bg-[#144838] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{sending ? 'Respondendo...' : 'Perguntar para a Assistente'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};
