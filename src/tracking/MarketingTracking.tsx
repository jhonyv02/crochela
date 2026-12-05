import { isCrochelaPlan, planPrice } from '../plans';
import { useEffect, useRef, useState } from 'react';
import { automaticPixel, captureAttribution, getConsent, retryRevocation, setConsent, trackMeta } from './browser';
import { MAIN_PRODUCT_ID } from './shared';

const product = { content_ids: [MAIN_PRODUCT_ID], content_type: 'product' };

export function MarketingTracking({ route, editing, onClose }: { route: string; editing: boolean; onClose: () => void }) {
  const [consent, setChoice] = useState(getConsent);
  const lastRoute = useRef('');
  const isQuiz = route === '/quiz' || route === '/quiz-novo';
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

  function choose(value: 'yes' | 'no') {
    setConsent(value);
    setChoice(value);
    onClose();
  }

  if (!publicPage || !editing) return null;

  return (
    <aside
      aria-label="Preferências de privacidade"
      className="fixed bottom-3 left-3 right-3 z-[100] max-w-[27rem] rounded-2xl border border-[#ded8dc] bg-white p-3 text-sm text-[#1F2421] shadow-lg sm:w-[27rem]"
    >
      <p>{automaticPixel ? 'O Pixel da Meta é usado para medir anúncios e compras. Você pode desativar esse rastreamento. A autorização adicional permite enviar dados de atribuição e e-mail protegido por hash à Meta.' : 'Usamos cookies opcionais da Meta para medir anúncios e compras. Ao aceitar, dados de atribuição e seu e-mail protegido por hash podem ser enviados à Meta.'}</p>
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
