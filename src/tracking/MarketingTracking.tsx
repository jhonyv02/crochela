import { isSpanishLatamQuiz } from '../components/LatamQuizGift';
import { isCrochelaPlan, planPrice } from '../plans';
import { useEffect, useRef, useState } from 'react';
import { automaticPixel, captureAttribution, getConsent, retryRevocation, setConsent, trackMeta } from './browser';
import { MAIN_PRODUCT_ID } from './shared';
import { dismissVexaLatamNotice, syncVexaLatamConsent } from './vexaLatam';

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
  const lastRoute = useRef('');
  const vexaLatam = route === '/quiz-latam';
  const isQuiz = route === '/quiz' || route === '/quiz-novo' || route === '/quiz-latam';
  const clarityQuiz = vexaLatam || (route === '/quiz' && isSpanishLatamQuiz());
  const publicPage = route === '/' || route === '/checkout' || isQuiz;

  useEffect(() => {
    retryRevocation();
    if (vexaLatam) syncVexaLatamConsent(consent);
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
  }, [route, consent, publicPage, isQuiz, vexaLatam]);

  useEffect(() => {
    if (!clarityQuiz) return;
    syncQuizClarity(consent === 'yes');
  }, [clarityQuiz, consent]);

  function choose(value: 'yes' | 'no') {
    setConsent(value);
    setChoice(value);
    if (vexaLatam) dismissVexaLatamNotice();
    onClose();
  }

  if (!publicPage || !editing) return null;

  return (
    <aside
      aria-label={clarityQuiz ? 'Preferencias de privacidad' : 'Preferências de privacidade'}
      className="fixed bottom-3 left-3 right-3 z-[100] max-w-[27rem] rounded-2xl border border-[#ded8dc] bg-white p-3 text-sm text-[#1F2421] shadow-lg sm:w-[27rem]"
    >
      <p>{vexaLatam ? 'Usamos VexaTrack para medir visitas, pasos del cuestionario y clics de compra de forma predeterminada, mediante cookies e identificadores de sesión. Puedes desactivar la medición ahora o en Preferencias de privacidad, al pie de la página. Meta y la medición adicional de marketing solo se activan si los autorizas. El cuestionario y la compra funcionan con cualquier elección.' : clarityQuiz ? (automaticPixel ? 'Usamos el píxel de Meta para medir anuncios y compras. Puedes desactivar esta medición. Con tu autorización adicional, podemos enviar datos de atribución y tu correo protegido mediante hash a Meta.' : 'Usamos cookies opcionales de Meta para medir anuncios y compras. Si aceptas, podemos enviar datos de atribución y tu correo protegido mediante hash a Meta.') : automaticPixel ? 'O Pixel da Meta é usado para medir anúncios e compras. Você pode desativar esse rastreamento. A autorização adicional permite enviar dados de atribuição e e-mail protegido por hash à Meta.' : 'Usamos cookies opcionais da Meta para medir anúncios e compras. Ao aceitar, dados de atribuição e seu e-mail protegido por hash podem ser enviados à Meta.'}</p>
      {clarityQuiz && <p className="mt-2" lang="es">Con tu permiso, Microsoft Clarity registra interacciones con el cuestionario, como clics y desplazamientos, para entender dónde se interrumpe.</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => choose('yes')} className="rounded-xl bg-[#1B5E4A] px-3 py-2 text-white">{vexaLatam ? 'Autorizar marketing' : clarityQuiz ? (automaticPixel ? 'Autorizar datos adicionales' : 'Aceptar opcionales') : automaticPixel ? 'Autorizar dados adicionais' : 'Aceitar opcionais'}</button>
        <button type="button" onClick={() => choose('no')} className="rounded-xl border px-3 py-2">{vexaLatam ? 'Desactivar medición' : clarityQuiz ? (automaticPixel ? 'Desactivar medición' : 'Rechazar') : automaticPixel ? 'Desativar rastreamento' : 'Recusar'}</button>
        <button
          type="button"
          onClick={() => { if (vexaLatam) dismissVexaLatamNotice(); onClose(); }}
          className="px-2 py-2 text-[#575D59] underline"
        >
          {vexaLatam ? 'Continuar' : clarityQuiz ? 'Cerrar' : 'Fechar'}
        </button>
      </div>
    </aside>
  );
}
