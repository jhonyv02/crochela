import { useEffect, useRef, useState } from 'react';
import { captureAttribution, getConsent, retryRevocation, setConsent, trackMeta } from './browser';
import { MAIN_PRODUCT_ID } from './shared';

const product = { content_ids: [MAIN_PRODUCT_ID], content_type: 'product' };

export function MarketingTracking({ route, editing, onClose }: { route: string; editing: boolean; onClose: () => void }) {
  const [consent, setChoice] = useState(getConsent);
  const [dismissed, setDismissed] = useState(false);
  const lastRoute = useRef('');
  const publicPage = route === '/' || route === '/checkout';

  useEffect(() => {
    retryRevocation();
    if (consent !== 'yes' || !publicPage) {
      lastRoute.current = '';
      return;
    }
    if (lastRoute.current === route) return;
    lastRoute.current = route;

    captureAttribution();
    trackMeta('PageView');
    trackMeta(route === '/' ? 'ViewContent' : 'InitiateCheckout', product);
  }, [route, consent, publicPage]);

  function choose(value: 'yes' | 'no') {
    setConsent(value);
    setChoice(value);
    onClose();
  }

  if (!publicPage) return null;

  if (editing || (route === '/' && consent === null && !dismissed)) {
    return (
      <aside
        aria-label="Preferências de privacidade"
        className="fixed bottom-3 left-3 right-3 z-[100] max-w-[27rem] rounded-2xl border border-[#ded8dc] bg-white p-3 text-sm text-[#1F2421] shadow-lg sm:w-[27rem]"
      >
        <p>Usamos cookies opcionais da Meta para medir anúncios e compras. Ao aceitar, dados de atribuição e seu e-mail protegido por hash podem ser enviados à Meta.</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => choose('yes')} className="rounded-xl bg-[#1B5E4A] px-3 py-2 text-white">Aceitar opcionais</button>
          <button type="button" onClick={() => choose('no')} className="rounded-xl border px-3 py-2">Recusar</button>
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              onClose();
            }}
            className="px-2 py-2 text-[#575D59] underline"
          >
            Fechar
          </button>
        </div>
      </aside>
    );
  }

  return null;
}
