import { isSpanishLatamQuiz } from '../components/LatamQuizGift';
import { isCrochelaPlan, planPrice } from '../plans';
import { useEffect, useRef, useState } from 'react';
import { automaticPixel, captureAttribution, getConsent, retryRevocation, setConsent, trackMeta } from './browser';
import { MAIN_PRODUCT_ID } from './shared';
import { setVexaConsent, syncVexa, vexaConfigured, vexaConsent } from './vexa';

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };

function syncQuizClarity(allowed: boolean) {
  const browser = window as Window & { clarity?: Clarity };
  if (!allowed && !browser.clarity) return;
  if (!browser.clarity) {
    const queue: unknown[][] = [];
    const clarity: Clarity = (...args) => { queue.push(args); };
    clarity.q = queue;
    browser.clarity = clarity;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.clarity.ms/tag/x66lira5yq';
    document.head.appendChild(script);
  }
  browser.clarity('consentv2', {
    ad_Storage: 'denied',
    analytics_Storage: allowed ? 'granted' : 'denied',
  });
}

const product = { content_ids: [MAIN_PRODUCT_ID], content_type: 'product' };

export function MarketingTracking({ route, editing, onClose }: { route: string; editing: boolean; onClose: () => void }) {
  const [consent, setChoice] = useState(getConsent);
  const [vexaChoice, setVexaChoice] = useState(vexaConsent);
  const [vexaDismissed, setVexaDismissed] = useState(false);
  const lastRoute = useRef('');
  const isQuiz = route === '/quiz' || route === '/quiz-novo';
  const clarityQuiz = route === '/quiz' && isSpanishLatamQuiz();
  const vexaQuiz = vexaConfigured() && clarityQuiz;
  const vexaNotice = vexaQuiz && consent !== 'no' && vexaChoice === null && !vexaDismissed;
  const publicPage = route === '/' || route === '/checkout' || isQuiz;

  useEffect(() => {
    retryRevocation();
    if (!publicPage || consent === 'no') {
      lastRoute.current = '';
      return;
    }
    if (consent === 'yes') captureAttribution();
    const selected = new URLSearchParams(window.location.search).get('plan');
    const routeKey = route + (route === '/checkout' ? ':' + (selected??'') : '');
    if (lastRoute.current === routeKey) return;
    lastRoute.current = routeKey;
    trackMeta('PageView');
    if (route === '/') trackMeta('ViewContent', product);
    if (route === '/checkout' && isCrochelaPlan(selected)) trackMeta('InitiateCheckout', {...product,value:planPrice(selected)/100,currency:'BRL',plan:selected});
  }, [route, consent, publicPage, isQuiz]);

  useEffect(() => {
    if (!clarityQuiz) return;
    syncQuizClarity(consent === 'yes');
  }, [clarityQuiz, consent]);

  useEffect(() => {
    syncVexa(vexaQuiz, consent === 'no');
    if (consent === 'no') setVexaChoice('no');
  }, [vexaQuiz, consent, route]);

  function chooseVexa(value: 'yes' | 'no') {
    setVexaConsent(value);
    setVexaChoice(value);
    setVexaDismissed(true);
  }

  function choose(value: 'yes' | 'no') {
    setConsent(value);
    setChoice(value);
    if (value === 'no') chooseVexa('no');
    onClose();
  }

  if (!publicPage || (!editing && !vexaNotice)) return null;
  if (!editing && vexaNotice) return (
    <aside aria-label="Medición opcional" lang="es" className="fixed bottom-3 left-3 right-3 z-[100] max-w-[27rem] rounded-2xl border border-[#ded8dc] bg-white p-3 text-sm text-[#1F2421] shadow-lg sm:w-[27rem]">
      <p>¿Permites que VexaTrack mida las visitas y los clics del cuestionario para entender qué anuncios funcionan? No enviamos tus respuestas. Puedes continuar sin aceptar y cambiar tu elección en Privacidad.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => chooseVexa('yes')} className="rounded-xl bg-[#1B5E4A] px-3 py-2 text-white">Permitir medición</button>
        <button type="button" onClick={() => chooseVexa('no')} className="rounded-xl border px-3 py-2">No permitir</button>
        <button type="button" onClick={() => setVexaDismissed(true)} className="px-2 py-2 underline">Ahora no</button>
      </div>
    </aside>
  );

  return (
    <aside
      aria-label="Preferências de privacidade"
      className="fixed bottom-3 left-3 right-3 z-[100] max-w-[27rem] rounded-2xl border border-[#ded8dc] bg-white p-3 text-sm text-[#1F2421] shadow-lg sm:w-[27rem]"
    >
      <p>{automaticPixel ? 'O Pixel da Meta é usado para medir anúncios e compras. Você pode desativar esse rastreamento. A autorização adicional permite enviar dados de atribuição e e-mail protegido por hash à Meta.' : 'Usamos cookies opcionais da Meta para medir anúncios e compras. Ao aceitar, dados de atribuição e seu e-mail protegido por hash podem ser enviados à Meta.'}</p>
      {clarityQuiz && <p className="mt-2" lang="es">Con tu permiso, Microsoft Clarity registra interacciones con el cuestionario, como clics y desplazamientos, para entender dónde se interrumpe.</p>}
      {vexaQuiz && <section className="mt-3 border-t pt-2" lang="es">
        <p>VexaTrack: medición opcional de visitas y clics del cuestionario, sin respuestas. Estado: {vexaChoice === 'yes' ? 'permitida' : 'no permitida'}.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {consent !== 'no' && <button type="button" onClick={() => chooseVexa('yes')} className="rounded-xl border px-3 py-2">Permitir medición VexaTrack</button>}
          <button type="button" onClick={() => chooseVexa('no')} className="rounded-xl border px-3 py-2">No permitir VexaTrack</button>
        </div>
      </section>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => choose('yes')} className="rounded-xl bg-[#1B5E4A] px-3 py-2 text-white">{automaticPixel ? 'Autorizar dados adicionais' : 'Aceitar opcionais'}</button>
        <button type="button" onClick={() => choose('no')} className="rounded-xl border px-3 py-2">{automaticPixel ? 'Desativar rastreamento' : 'Recusar'}</button>
        <button
          type="button"
          onClick={onClose}
          className="px-2 py-2 text-[#575D59] underline"
        >
          Fechar
        </button>
      </div>
    </aside>
  );
}
