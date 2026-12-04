import { captureAttribution, retryRevocation, trackMeta } from './tracking/browser';
import { UTM_KEYS } from './tracking/shared';

const route = window.location.pathname.replace(/\/+$/, '');
const shell = document.getElementById('quiz-first-paint');

function showLoadError() {
  const root = document.getElementById('root');
  if (!root) return;
  root.replaceChildren();
  const message = document.createElement('p');
  message.textContent = 'Não foi possível abrir a Crochela.';
  const retry = document.createElement('button');
  retry.textContent = 'Tentar novamente';
  retry.onclick = () => location.reload();
  root.append(message, retry);
}

if (route === '/quiz' && shell) {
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
  retryRevocation();
  captureAttribution();
  trackMeta('PageView');

  soundButton.onclick = () => {
    sound = !sound;
    soundButton.setAttribute('aria-pressed', String(sound));
    soundButton.textContent = sound ? 'Som do quiz: ligado' : 'Som do quiz: desligado';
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
    status.textContent = 'Carregando…';
    if (started) playIntroSound();
    loadQuizFonts();
    try {
      const app = await getApp();
      app.mount({ started, sound, privacy: !started });
      if (started) trackMeta('QuizStart', {}, undefined, true);
    } catch {
      launching = false;
      start.disabled = privacy.disabled = false;
      status.textContent = 'Não foi possível abrir. Toque para tentar novamente.';
    }
  }
  start.onclick = () => { void launch(true); };
  privacy.onclick = () => { void launch(false); };
  // Prefetch only on demonstrated intent, not while Lighthouse or a slow phone
  // is painting the landing screen. The click works even without hover.
  start.addEventListener('pointerenter', () => { void getApp().catch(() => {}); }, {once:true});
  start.addEventListener('focus', () => { void getApp().catch(() => {}); }, {once:true});
} else {
  void import('./main').then(app => app.mount()).catch(showLoadError);
}
