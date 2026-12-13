import { tr } from '../i18n';
const benefits = [tr("Pagamento único", "Pago único"),tr("Sem mensalidade", "Sin mensualidad"),tr("Receitas passo a passo", "Patrones paso a paso"),tr("Áudio em português", "Audio en portugués"),tr("Contador de carreiras", "Contador de vueltas"),tr("Celular, tablet e computador", "Celular, tableta y computadora"),tr("Calculadoras de crochê", "Calculadoras de crochet")];
export function SalesBenefitBand() {
  return <div className="bg-[#1F2421] text-white overflow-hidden py-2.5 text-xs sm:text-sm" aria-label={benefits.join(' · ')}>
    <div className="crochela-catalog-track motion-reduce:!animate-none">
      {[0,1].map(copy=><div key={copy} aria-hidden="true" className="flex flex-none items-center whitespace-nowrap gap-6 pr-6">{benefits.map(text=><span key={text} className="inline-flex items-center gap-5">{text}<span className="text-[#9BC5AA]">●</span></span>)}</div>)}
    </div>
  </div>;
}
