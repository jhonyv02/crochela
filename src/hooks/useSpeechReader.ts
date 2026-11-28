import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeechReader() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [rate, setRate] = useState<number>(1.0);
  const [voiceUnavailableNotice, setVoiceUnavailableNotice] = useState<string | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const activeSessionRef = useRef<number>(0);

  const clearVoiceNotice = useCallback(() => {
    setVoiceUnavailableNotice(null);
  }, []);

  const stop = useCallback(() => {
    activeSessionRef.current += 1;
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancellation quirks
      }
    }
    setSpeakingId(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speak = useCallback(
    (id: string, text: string, customRate?: number, onEndCallback?: () => void) => {
      if (speakingId === id) {
        stop();
        return;
      }

      stop();
      const sessionToken = activeSessionRef.current;
      setSpeakingId(id);

      const effectiveRate = customRate ?? rate;
      const estimatedMs = Math.min(
        180000,
        Math.max(3000, Math.round((text.length * 55) / effectiveRate))
      );

      const finish = () => {
        if (activeSessionRef.current !== sessionToken) return;
        if (fallbackTimerRef.current !== null) {
          window.clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        setSpeakingId(null);
        onEndCallback?.();
      };

      const canUseSpeech =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined';

      if (!canUseSpeech) {
        setVoiceUnavailableNotice(
          'Leitura por voz indisponível neste navegador. O passo continua destacado na tela.'
        );
        fallbackTimerRef.current = window.setTimeout(finish, estimatedMs);
        return;
      }

      try {
        const startedAt = Date.now();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = effectiveRate;

        const voices = window.speechSynthesis.getVoices();
        const ptVoice = voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
        if (ptVoice) {
          utterance.voice = ptVoice;
          setVoiceUnavailableNotice(null);
        } else if (voices.length === 0) {
          // Some browsers populate voices asynchronously or have none installed
          setVoiceUnavailableNotice(
            'Voz em português indisponível neste aparelho. Acompanhando o passo na tela.'
          );
        } else {
          setVoiceUnavailableNotice(null);
        }

        utterance.onend = () => {
          if (Date.now() - startedAt < 350) {
            setVoiceUnavailableNotice(
              'Leitura por voz indisponível neste aparelho. Acompanhando o passo na tela.'
            );
            return;
          }
          finish();
        };

        utterance.onerror = () => {
          setVoiceUnavailableNotice(
            'Leitura por voz indisponível neste aparelho. Acompanhando o passo na tela.'
          );
          if (fallbackTimerRef.current === null && activeSessionRef.current === sessionToken) {
            fallbackTimerRef.current = window.setTimeout(finish, estimatedMs);
          }
        };

        fallbackTimerRef.current = window.setTimeout(finish, estimatedMs);
        window.speechSynthesis.speak(utterance);
      } catch {
        setVoiceUnavailableNotice(
          'Leitura por voz indisponível neste navegador. Acompanhando o passo na tela.'
        );
        fallbackTimerRef.current = window.setTimeout(finish, estimatedMs);
      }
    },
    [rate, speakingId, stop]
  );

  return {
    speakingId,
    rate,
    setRate,
    voiceUnavailableNotice,
    clearVoiceNotice,
    speak,
    stop,
  };
}
