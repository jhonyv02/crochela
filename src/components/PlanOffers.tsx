import { tr } from '../i18n';
import { paymentMarket, INTERNATIONAL_PRICE_LABEL, caktoCheckoutHref } from '../paymentMarket';
import { PurchaseGuarantee } from './PurchaseGuarantee';
import { COMPLETE_PRICE_CENTS, type CrochelaPlan } from '../plans';
export function PlanOffers({onChoose}:{hrefFor:(plan:CrochelaPlan)=>string;onChoose?:(plan:CrochelaPlan)=>void}) {
  const price=paymentMarket==='international'?INTERNATIONAL_PRICE_LABEL:new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(COMPLETE_PRICE_CENTS/100);
  return <section className="mt-5 space-y-3 rounded-2xl border bg-white p-4 text-center"><h2 className="font-bold text-lg">{tr('Crochela Completo','Crochela completo')}</h2><p className="text-3xl font-bold">{price}</p><p>{tr('Pagamento único, sem mensalidades.','Pago único, sin mensualidades.')}</p><a href={caktoCheckoutHref()} onClick={()=>onChoose?.('complete')} className="block rounded-xl bg-[#b91d59] p-4 font-bold text-white">{tr('Comprar agora','Comprar ahora')}</a><PurchaseGuarantee /></section>;
}
