const benefits = ['Pagamento único','Sem mensalidade','Receitas passo a passo','Áudio em português','Contador de carreiras','Celular, tablet e computador','Calculadoras de crochê'];
export function SalesBenefitBand() {
  return <div className="bg-[#1F2421] text-white overflow-hidden py-2.5 text-xs sm:text-sm" aria-label={benefits.join(' · ')}>
    <div className="crochela-catalog-track motion-reduce:!animate-none">
      {[0,1].map(copy=><div key={copy} aria-hidden="true" className="flex flex-none items-center whitespace-nowrap gap-6 pr-6">{benefits.map(text=><span key={text} className="inline-flex items-center gap-5">{text}<span className="text-[#9BC5AA]">●</span></span>)}</div>)}
    </div>
  </div>;
}
