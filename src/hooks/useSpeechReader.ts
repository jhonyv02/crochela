import type { CrochelaLanguage } from '../i18n';
import { useCallback, useEffect, useRef, useState } from 'react';

const VOICE_KEY = 'crochela_speech_voice_v3';
let neuralUnavailableUntil = 0;
const brazilian = (voice: SpeechSynthesisVoice) => /^pt[-_]br$/i.test(voice.lang);
const naturalVoice = (voice: SpeechSynthesisVoice) =>
  /natural|neural|premium|enhanced|aprimorad[ao]|alta qualidade/i.test(voice.name);
const femaleVoice = (voice: SpeechSynthesisVoice) =>
  /\b(female|feminina|luciana|francisca|maria|helo[ií]sa|helena|vit[oó]ria|raquel|fernanda|thalita|let[ií]cia|giovanna|yara|camila|isabela|sofia)\b/i.test(voice.name);
const maleVoice = (voice: SpeechSynthesisVoice) =>
  /\b(male|masculina|masculino|ant[oô]nio|antonio|daniel|ricardo|felipe|jo[aã]o|donato|tiago|fabio|f[aá]bio)\b/i.test(voice.name);
const googleBrazilianVoice = (voice: SpeechSynthesisVoice) =>
  brazilian(voice) && /google/i.test(voice.name) && !maleVoice(voice);

export function rankVoice(voice: SpeechSynthesisVoice, lang: CrochelaLanguage = 'pt') {
  // Prefer Brazilian Portuguese and a known clear female voice. Never override
  // a reader's explicitly chosen voice; this ranking is for automatic selection.
  return ((lang === 'es' ? /^es(?:[-_]|$)/i.test(voice.lang) : brazilian(voice)) ? 1000 : 0)
    + (naturalVoice(voice) ? 70 : 0)
    + (femaleVoice(voice) ? 100 : 0)
    + (lang === 'pt' && googleBrazilianVoice(voice) ? 110 : 0)
    - (maleVoice(voice) ? 120 : 0)
    + (voice.default ? 2 : 0);
}
export function normalizeCrochetSpeech(text: string, lang: CrochelaLanguage = 'pt') {
  const terms: Record<string, [string, string]> = lang === 'es' ? {
    corr: ['cadeneta','cadenetas'], pbx: ['punto deslizado','puntos deslizados'],
    pb: ['punto bajo','puntos bajos'], mpa: ['medio punto alto','medios puntos altos'],
    pa: ['punto alto','puntos altos'], pad: ['punto alto doble','puntos altos dobles'],
    aum: ['aumento','aumentos'], dim: ['disminución','disminuciones'],
    pip: ['punto popcorn','puntos popcorn'], pv: ['punto en V','puntos en V'],
    am: ['anillo mágico','anillos mágicos'],
  } : {
    corr: ['correntinha', 'correntinhas'], pbx: ['ponto baixíssimo', 'pontos baixíssimos'],
    pb: ['ponto baixo', 'pontos baixos'], mpa: ['meio ponto alto', 'meios pontos altos'],
    pa: ['ponto alto', 'pontos altos'], pad: ['ponto alto duplo', 'pontos altos duplos'],
    aum: ['aumento', 'aumentos'], dim: ['diminuição', 'diminuições'],
    pip: ['ponto pipoca', 'pontos pipoca'], pv: ['ponto em V', 'pontos em V'],
    am: ['anel mágico', 'anéis mágicos'],
  };
  return text
    .replace(/\b(?:(\d+)\s+)?(corr|pbx|mpa|pad|pb|pa|aum|dim|pip|pV|AM)\b/gi,
      (match, count: string | undefined, term: string) => {
        const pair = terms[term.toLowerCase()];
        if (!pair) return match;
        return count ? count + ' ' + pair[Number(count) === 1 ? 0 : 1] : pair[0];
      })
    .replace(/(\d)\s*[×x]\s*(?=\d)/gi, '$1 por ')
    .replace(/(\d)\s*[-–]\s*(?=\d)/g, '$1 a ')
    .replace(/(\d)\s*mm\b/gi, '$1 milímetros')
    .replace(/(\d)\s*cm\b/gi, '$1 centímetros')
    .replace(/(\d)\s*g\b/gi, lang === 'es' ? '$1 gramos' : '$1 gramas')
    .replace(/\bponto\(s\)/gi, 'pontos')
    .replace(/\baprox\./gi, 'aproximadamente')
    .replace(/->/g, lang === 'es' ? ', después ' : ', depois ')
    .replace(/\s*;\s*/g, '. ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s+/g, ' ').trim();
}
function splitSpeech(text: string): string[] {
  // Short utterances avoid the long-utterance cutoff found on some mobile browsers.
  const chunks: string[] = [];
  let rest = text.trim();
  while (rest.length > 220) {
    const prefix = rest.slice(0, 220);
    const sentence = Math.max(prefix.lastIndexOf('. '), prefix.lastIndexOf('! '), prefix.lastIndexOf('? '));
    const comma = prefix.lastIndexOf(', ');
    const space = prefix.lastIndexOf(' ');
    const cut = sentence >= 65 ? sentence + 1 : comma >= 90 ? comma + 1 : space > 0 ? space : 220;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}
function savedVoice(lang: CrochelaLanguage) {
  try { return localStorage.getItem(lang === 'es' ? VOICE_KEY + '_es' : VOICE_KEY) || ''; } catch { return ''; }
}
function availableVoices(lang: CrochelaLanguage) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().filter(v => (lang === 'es' ? /^es(?:[-_]|$)/i : /^pt(?:[-_]|$)/i).test(v.lang)).sort((a, b) => rankVoice(b,lang) - rankVoice(a,lang));
}
export function useSpeechReader(localVoiceOnly = false, lang: CrochelaLanguage = 'pt') {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [rate, setRate] = useState(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => availableVoices(lang));
  const [voiceId, setVoiceId] = useState(() => savedVoice(lang));
  const [voiceUnavailableNotice, setVoiceUnavailableNotice] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const session = useRef(0);
  const currentId = useRef<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const fetchRef = useRef<AbortController | null>(null);
  const clearTimer = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const clearVoiceNotice = useCallback(() => setVoiceUnavailableNotice(null), []);
  const stop = useCallback(() => {
    session.current++;
    clearTimer();
    currentId.current = null;
    fetchRef.current?.abort();
    fetchRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context) void context.close().catch(() => {});
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    utteranceRef.current = null;
    setSpeakingId(null);
  }, [clearTimer]);
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(availableVoices(lang));
    refresh();
    setVoiceId(savedVoice(lang));
    synth.addEventListener('voiceschanged', refresh);
    return () => synth.removeEventListener('voiceschanged', refresh);
  }, [lang]);
  useEffect(() => () => stop(), [stop]);
  const chooseVoice = useCallback((id: string) => {
    stop();
    setVoiceId(id);
    try { localStorage.setItem(lang === 'es' ? VOICE_KEY + '_es' : VOICE_KEY, id); } catch {}
  }, [stop, lang]);
  const speak = useCallback((id: string, text: string, customRate?: number, onEndCallback?: () => void) => {
    if (currentId.current === id) { stop(); return; }
    stop();
    clearVoiceNotice();
    if (typeof window === 'undefined') return;
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
    const voiceList = availableVoices(lang);
    const selected = voiceList.find(v => v.voiceURI === voiceId) ?? voiceList[0];
    const normalized = normalizeCrochetSpeech(text, lang);
    const chunks = splitSpeech(normalized);
    if (!chunks.length) return;
    const token = session.current;
    currentId.current = id;
    setSpeakingId(id);
    const fail = () => {
      if (session.current !== token) return;
      stop();
      setVoiceUnavailableNotice(lang === 'es' ? 'No se pudo reproducir el audio. Instala una voz en español en los ajustes del dispositivo e inténtalo de nuevo.' : 'Não foi possível reproduzir a voz. Confira se a voz Português (Brasil) está instalada nas configurações do aparelho e tente novamente.');
    };
    const next = (index: number) => {
      if (session.current !== token) return;
      if (index >= chunks.length) {
        clearTimer();
        utteranceRef.current = null;
        currentId.current = null;
        setSpeakingId(null);
        onEndCallback?.();
        return;
      }
      const chunk = chunks[index];
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = selected?.lang || (lang === 'es' ? 'es-MX' : 'pt-BR');
      if (selected) utterance.voice = selected;
      // Keep instructions clear and conversational without dragging the voice.
      // Neural voices already have natural prosody; avoid excessive pitch shifts.
      utterance.rate = Math.max(0.6, Math.min(1.4, (customRate ?? rate) * 0.98));
      const manualVoice = Boolean(voiceId && selected?.voiceURI === voiceId);
      utterance.pitch = manualVoice ? 1 : selected && naturalVoice(selected) ? 1.03 : 1.1;
      utterance.volume = 1;
      utteranceRef.current = utterance;
      const started = Date.now();
      utterance.onend = () => {
        if (session.current !== token) return;
        clearTimer();
        if (chunk.length > 30 && Date.now() - started < 150) { fail(); return; }
        next(index + 1);
      };
      utterance.onerror = fail;
      timer.current = window.setTimeout(fail, Math.max(35000, chunk.length * 180 / utterance.rate));
      try { if (!synth) { fail(); return; } synth.speak(utterance); } catch { fail(); }
    };
    const localPlayback = () => {
      if (session.current !== token) return;
      if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || (lang === 'es' && !selected)) {
        fail();
        return;
      }
      next(0);
    };
    // A manually selected device voice remains available, including offline.
    // Unlock audio in the original click gesture before awaiting the network.
    if (localVoiceOnly || voiceId || !navigator.onLine || normalized.length > 700 || normalized.length < 2 ||
        Date.now() < neuralUnavailableUntil || typeof AudioContext === 'undefined') {
      localPlayback();
      return;
    }
    let context: AudioContext;
    try { context = new AudioContext(); }
    catch { localPlayback(); return; }
    audioContextRef.current = context;
    const ready = context.resume().then(() => true, () => false);
    const controller = new AbortController();
    fetchRef.current = controller;
    timer.current = window.setTimeout(() => controller.abort(), 45000);
    void (async () => {
      try {
        const response = await fetch('/api/ai/recipe-speech', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: normalized, language: lang }),
          signal: controller.signal,
        });
        if (!response.ok) {
          if (response.status === 503 || response.status === 404 || response.status === 401 || response.status === 403) {
            neuralUnavailableUntil = Date.now() + 5 * 60 * 1000;
          } else if (response.status === 429 || response.status === 502) {
            neuralUnavailableUntil = Date.now() + 60 * 1000;
          }
          throw new Error('Neural audio unavailable');
        }
        const bytes = await response.arrayBuffer();
        if (!await ready) throw new Error('Audio context unavailable');
        const buffer = await context.decodeAudioData(bytes);
        if (session.current !== token) return;
        clearTimer();
        fetchRef.current = null;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = Math.max(0.6, Math.min(1.4, customRate ?? rate));
        source.connect(context.destination);
        source.onended = () => {
          if (session.current !== token) return;
          currentId.current = null;
          audioContextRef.current = null;
          void context.close().catch(() => {});
          setSpeakingId(null);
          onEndCallback?.();
        };
        source.start();
      } catch {
        if (session.current !== token) return;
        clearTimer();
        fetchRef.current = null;
        audioContextRef.current = null;
        void context.close().catch(() => {});
        setVoiceUnavailableNotice(lang === 'es' ? 'La voz neuronal no está disponible. Usando la voz del dispositivo.' : 'A voz neural está indisponível neste momento. Usando a voz do aparelho como alternativa.');
        localPlayback();
      }
    })();
  }, [rate, voiceId, stop, clearTimer, clearVoiceNotice, localVoiceOnly, lang]);
  return { speakingId, rate, setRate, voices, voiceId, chooseVoice, voiceUnavailableNotice, clearVoiceNotice, speak, stop };
}
