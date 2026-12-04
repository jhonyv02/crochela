import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Calculator, Ruler, Layers, ClipboardList, Scissors, Download, Sparkles } from 'lucide-react';

const tools = [
  { icon: Ruler, title: 'Receitas sob medida', detail: 'Estime a quantidade de pontos e carreiras para outras medidas.' },
  { icon: Layers, title: 'Calculadora de fios', detail: 'Estime o consumo a partir de uma amostra da sua peça.' },
  { icon: Calculator, title: 'Custo de produção', detail: 'Some materiais, horas de trabalho e outras despesas.' },
  { icon: ClipboardList, title: 'Fichas de projeto', detail: 'Organize medidas, materiais e anotações em uma ficha.' },
];

export function StudioToolsPreview() {
  const [width, setWidth] = useState('40');
  const [height, setHeight] = useState('50');
  const [stitches, setStitches] = useState('18');
  const [rows, setRows] = useState('12');
  const [sampleGrams, setSampleGrams] = useState('8');
  const [material, setMaterial] = useState('30');
  const [hours, setHours] = useState('4');
  const [hourly, setHourly] = useState('15');
  const [other, setOther] = useState('5');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const n = (s: string) => Math.max(0, Number(s) || 0);
  const points = Math.round(n(width) * n(stitches) / 10);
  const rowCount = Math.round(n(height) * n(rows) / 10);
  const grams = Math.ceil(n(width) * n(height) * n(sampleGrams) / 100 * 1.1);
  const cost = n(material) + n(hours) * n(hourly) + n(other);
  const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const field = (label: string, value: string, change: (v: string) => void) => (
    <label className="block text-xs font-semibold text-[#53483f]">{label}
      <input type="number" min="0" max="100000" step="any" value={value} onChange={e => change(e.target.value)} className="mt-1 w-full rounded-xl border border-[#ead9ce] bg-white p-3 text-sm" />
    </label>
  );
  function exportProject() {
    const content = ['CROCHELA STUDIO — FICHA DE PROJETO', 'Projeto: ' + name, 'Medidas: ' + width + ' x ' + height + ' cm', 'Estimativa: ' + points + ' pontos / ' + rowCount + ' carreiras', 'Fio: ' + grams + ' g (com margem de 10%)', 'Custo: ' + brl(cost), 'Anotações: ' + notes].join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ficha-crochela.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="space-y-4 text-left">
    <section className="rounded-2xl border border-[#ead9ce] bg-[#fffaf6] p-4 space-y-3">
      <h3 className="font-bold">Medidas, pontos e fios</h3>
      <div className="grid grid-cols-2 gap-3">{field('Largura (cm)',width,setWidth)}{field('Altura (cm)',height,setHeight)}{field('Pontos em 10 cm',stitches,setStitches)}{field('Carreiras em 10 cm',rows,setRows)}{field('Peso da amostra 10 × 10 cm (g)',sampleGrams,setSampleGrams)}</div>
      <div className="rounded-xl bg-[#f3e8dd] p-3 text-sm font-semibold">{points} pontos · {rowCount} carreiras · cerca de {grams} g de fio</div>
      <p className="text-xs text-[#62554b]">Estimativa para peças planas retangulares com a mesma tensão e ponto da amostra; ajuste aos múltiplos da receita, aumentos e diminuições. Fio inclui margem de 10%.</p>
    </section>
    <section className="rounded-2xl border border-[#ead9ce] bg-[#fffaf6] p-4 space-y-3">
      <h3 className="font-bold">Custo de produção</h3>
      <div className="grid grid-cols-2 gap-3">{field('Materiais (R$)',material,setMaterial)}{field('Horas de trabalho',hours,setHours)}{field('Valor da hora (R$)',hourly,setHourly)}{field('Outros custos (R$)',other,setOther)}</div>
      <p className="rounded-xl bg-[#f3e8dd] p-3 font-bold">Custo estimado: {brl(cost)}</p>
    </section>
    <section className="rounded-2xl border border-[#ead9ce] bg-[#fffaf6] p-4 space-y-3">
      <h3 className="font-bold">Sua ficha de projeto</h3>
      <label className="block text-sm">Nome do projeto<input className="mt-1 w-full rounded-xl border p-3" value={name} onChange={e=>setName(e.target.value)} /></label>
      <label className="block text-sm">Anotações<textarea className="mt-1 w-full rounded-xl border p-3" rows={3} value={notes} onChange={e=>setNotes(e.target.value)} /></label>
      <button type="button" onClick={exportProject} className="w-full rounded-xl bg-[#1B5E4A] px-4 py-3 font-bold text-white flex justify-center gap-2"><Download size={18}/> Baixar ficha</button>
    </section>
  </div>;
}

export function StudioUpsellPreview({ onContinue }: { onContinue: () => void }) {
  const [showTools, setShowTools] = useState(false);
  return <section data-testid="studio-upsell-preview" className="overflow-hidden rounded-3xl border border-[#ead9ce] bg-[#fffaf6] text-[#392d27]">
    <div className="bg-[#1B5E4A] px-4 py-3 text-center text-sm font-bold text-white flex items-center justify-center gap-2"><CheckCircle2 size={19}/> Sua compra principal foi aprovada!</div>
    <div className="p-5 sm:p-8 space-y-5 text-center">
      <p className="text-xs uppercase tracking-widest font-bold text-[#8e4e43]">Prévia de teste · oferta opcional</p>
      <h2 className="text-2xl sm:text-4xl font-display font-bold leading-tight">Seu crochê, do seu jeito.<br/>Agora com medidas que fazem sentido.</h2>
      <p className="text-sm sm:text-base">Conheça o Crochela Studio: ferramentas para planejar suas peças antes de começar e organizar cada projeto.</p>
      <div className="mx-auto max-w-sm rounded-3xl bg-[#efd6ca] p-5 shadow-sm">
        <div className="rounded-2xl border-2 border-[#ab7766] bg-[#fff8ee] p-5 shadow-md">
          <div className="flex justify-center"><Scissors size={32} className="text-[#9a6155]"/></div>
          <p className="mt-2 text-xs uppercase tracking-widest font-bold">Crochela</p><h3 className="text-3xl font-display font-bold">Studio</h3><p className="text-sm">Crochê sob medida</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">{tools.map(t=><div key={t.title} className="rounded-lg bg-[#f4e6dd] p-2"><t.icon size={20} className="mx-auto mb-1 text-[#9a6155]"/>{t.title}</div>)}</div>
        </div>
      </div>
      <div className="space-y-3 text-left">{tools.map(t=><div key={t.title} className="flex gap-3 items-start rounded-xl border border-[#ead9ce] bg-white p-3"><t.icon className="shrink-0 text-[#1B5E4A]" size={22}/><div><p className="font-bold">{t.title}</p><p className="text-sm text-[#62554b]">{t.detail}</p></div></div>)}</div>
      <p className="text-sm">Pagamento único · sem mensalidade</p>
      <p className="text-4xl font-bold text-[#1B5E4A]">R$ 19,90</p>
      <button type="button" onClick={()=>setShowTools(v=>!v)} className="w-full rounded-xl bg-[#1B5E4A] px-4 py-4 text-white font-bold flex justify-center items-center gap-2"><Sparkles size={18}/>{showTools?'Fechar demonstração':'Experimentar ferramentas (teste)'}</button>
      {showTools && <StudioToolsPreview/>}
      <p className="text-xs text-[#62554b]">Ambiente de teste. Não há cobrança nem liberação comercial do Studio nesta prévia.</p>
      <button type="button" onClick={onContinue} className="w-full rounded-xl border border-[#bba99a] px-4 py-3 font-semibold flex items-center justify-center gap-2">Continuar para minha Crochela <ArrowRight size={17}/></button>
      <p className="text-xs">Sua compra principal continua garantida, mesmo sem adicionar o Studio.</p>
    </div>
  </section>;
}
