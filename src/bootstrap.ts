import { initializePaymentMarket } from './paymentMarket';
import { applyDocumentLanguage, language, tr } from './i18n';
import { captureAttribution, retryRevocation, trackMeta } from './tracking/browser';
import { UTM_KEYS } from './tracking/shared';

applyDocumentLanguage();
const marketReady = initializePaymentMarket();
if (/^\/quiz-latam\/?$/.test(window.location.pathname)) {
  document.title = 'Crochela — Descubre tu perfil de crochet';
  document.querySelector('meta[name="description"]')?.setAttribute('content', 'Descubre tu perfil de crochet y encuentra patrones y herramientas para tejer a tu ritmo.');
} else if (language === 'es') {
  document.title = 'Crochela — Patrones y herramientas de crochet';
  document.querySelector('meta[name="description"]')?.setAttribute('content', 'Biblioteca de patrones de crochet paso a paso, audio, contador de vueltas, cronómetro y calculadoras.');
}
const route = window.location.pathname.replace(/\/+$/, '');
const shell = document.getElementById('quiz-first-paint');

function showLoadError() {
  const root = document.getElementById('root');
  if (!root) return;
  root.replaceChildren();
  const message = document.createElement('p');
  message.textContent = tr('Não foi possível abrir a Crochela.','No se pudo abrir Crochela.');
  const retry = document.createElement('button');
  retry.textContent = tr('Tentar novamente','Intentar de nuevo');
  retry.onclick = () => location.reload();
  root.append(message, retry);
}

if ((route === '/quiz' || route === '/quiz-latam') && shell) {
  let sound = true;
  let launching = false;
  let requested: ReturnType<typeof importApp> | undefined;
  function importApp() {
    return import('./main');
  }
  function getApp() {
    return requested ??= importApp().catch(error => {
      requested = undefined;
      throw error;
    });
  }
  const start = shell.querySelector<HTMLButtonElement>('[data-quiz-start]')!;
  const soundButton = shell.querySelector<HTMLButtonElement>('[data-quiz-sound]')!;
  const privacy = shell.querySelector<HTMLButtonElement>('[data-quiz-privacy]')!;
  const status = shell.querySelector<HTMLElement>('[data-quiz-status]')!;
  const home = shell.querySelector<HTMLAnchorElement>('[data-quiz-home]')!;
  const params = new URLSearchParams(location.search);
  const target = new URL('/', location.origin);
  for (const key of [...UTM_KEYS, 'fbclid']) {
    const value = params.get(key);
    if (value && value.length <= (key === 'fbclid' ? 500 : 200)) target.searchParams.set(key, value);
  }
  home.href = target.pathname + target.search;
  try { retryRevocation(); captureAttribution(); } catch { /* Tracking cannot block the quiz. */ }
  // Let the critical image finish and allow the first paint before starting
  // the heavy third-party SDK. Bound the delay and never wait for quiz answers.
  let pageViewQueued = false;
  let idleHandle: number | undefined;
  const idleWindow = window as Window & {
    requestIdleCallback?: (callback: () => void, options: { timeout: number }) => number;
    cancelIdleCallback?: (handle: number) => void;
  };
  const hero = shell.querySelector<HTMLImageElement>('main img');
  const deadline = window.setTimeout(sendInitialPageView, 1400);
  function sendInitialPageView() {
    if (pageViewQueued) return;
    pageViewQueued = true;
    window.clearTimeout(deadline);
    if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle);
    try { trackMeta('PageView'); } catch {}
  }
  function afterHero() {
    if (pageViewQueued) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (pageViewQueued) return;
        if (idleWindow.requestIdleCallback) {
          idleHandle = idleWindow.requestIdleCallback(sendInitialPageView, { timeout: 600 });
        } else {
          window.setTimeout(sendInitialPageView, 0);
        }
      });
    });
  }
  if (!hero || hero.complete) afterHero();
  else {
    hero.addEventListener('load', afterHero, { once: true });
    hero.addEventListener('error', afterHero, { once: true });
  }
  // A quick visitor who starts or navigates should not wait for the timer.
  start.addEventListener('pointerdown', sendInitialPageView, { once: true });
  home.addEventListener('click', sendInitialPageView, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendInitialPageView();
  });

  soundButton.onclick = () => {
    sound = !sound;
    soundButton.setAttribute('aria-pressed', String(sound));
    soundButton.textContent = sound ? tr('Som do quiz: ligado','Sonido: activado') : tr('Som do quiz: desligado','Sonido: desactivado');
  };

  function playIntroSound() {
    if (!sound || !window.AudioContext) return;
    try {
      const context = new AudioContext();
      const tone = context.createOscillator(), volume = context.createGain();
      const now = context.currentTime;
      tone.frequency.setValueAtTime(550, now);
      tone.frequency.exponentialRampToValueAtTime(760, now + .09);
      volume.gain.setValueAtTime(.0001, now);
      volume.gain.exponentialRampToValueAtTime(.08, now + .015);
      volume.gain.exponentialRampToValueAtTime(.0001, now + .14);
      tone.connect(volume).connect(context.destination);
      tone.onended = () => { void context.close().catch(() => {}); };
      tone.start(now); tone.stop(now + .15);
      void context.resume().catch(() => { void context.close().catch(() => {}); });
    } catch {}
  }

  function loadQuizFonts() {
    if (document.getElementById('quiz-deferred-fonts')) return;
    const link = document.createElement('link');
    link.id = 'quiz-deferred-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400..700&display=swap';
    link.media = 'print';
    link.onload = () => { link.media = 'all'; };
    document.head.appendChild(link);
  }

  async function launch(started: boolean) {
    if (launching) return;
    launching = true;
    start.disabled = privacy.disabled = true;
    status.hidden = false;
    status.textContent = tr('Carregando…','Cargando…');
    if (started) { sendInitialPageView(); playIntroSound(); }
    loadQuizFonts();
    try {
      const [app] = await Promise.all([getApp(),marketReady]);
      app.mount({ started, sound, privacy: !started });
      if (started) { try { trackMeta('QuizStart', {}, undefined, true); } catch {} }
    } catch {
      launching = false;
      start.disabled = privacy.disabled = false;
      status.textContent = tr('Não foi possível abrir. Toque para tentar novamente.','No se pudo abrir. Pulsa para intentarlo de nuevo.');
    }
  }
  start.onclick = () => { void launch(true); };
  privacy.onclick = () => { void launch(false); };
  // Prefetch only on demonstrated intent, not while Lighthouse or a slow phone
  // is painting the landing screen. The click works even without hover.
  start.addEventListener('pointerenter', () => { void getApp().catch(() => {}); }, {once:true});
  start.addEventListener('focus', () => { void getApp().catch(() => {}); }, {once:true});
} else {
  void Promise.all([import('./main'),marketReady]).then(([app]) => app.mount()).catch(showLoadError);
}
