import { useState, type FormEvent } from 'react';
const fields = [
  ['width','Largura (cm)',40,0.1], ['height','Altura (cm)',50,0.1],
  ['stitches','Pontos em 10 cm',18,0.1], ['rows','Carreiras em 10 cm',12,0.1],
  ['sampleGrams','Peso da amostra 10 × 10 cm (g)',8,0.01],
  ['materials','Materiais (R$)',30,0], ['hours','Horas de trabalho',4,0], ['hourly','Valor da hora (R$)',15,0],
] as const;
type Result = {stitches:number; rows:number; yarnGrams:number; costCents:number};
const brl = (v:number) => (v/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export function StudioCalculator(){
  const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(fields.map(([id,,value])=>[id,String(value)])));
  const [name,setName]=useState(''),[notes,setNotes]=useState(''),[result,setResult]=useState<Result|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const summary = result ? result.stitches+' pontos · '+result.rows+' carreiras · '+result.yarnGrams+' g de fio · '+brl(result.costCents) : '';
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(busy)return; setBusy(true);setError('');setResult(null);
    try{
      const response=await fetch('/api/studio/calculate',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v)])))});
      const data=await response.json();if(!response.ok)throw Error(data.error||'Não foi possível calcular.');
      setResult(data);
    }catch(e){setError(e instanceof Error?e.message:'Erro ao calcular.');}finally{setBusy(false);}
  }
  function download(){
    if(!result)return;const url=URL.createObjectURL(new Blob(['Crochela Studio\n'+name+'\n'+fields.map(([id,label])=>label+': '+values[id]).join('\n')+'\n'+summary+'\n'+notes],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='ficha-crochela.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <form onSubmit={submit} className="space-y-4">
    <p>Estime medidas, pontos, carreiras, consumo de fio e custo para uma peça plana retangular.</p>
    <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
      {fields.map(([id,label,,min])=><label key={id} className="grid gap-1 text-sm font-semibold">{label}<input type="number" required min={min} step="any" value={values[id]} onChange={e=>{setValues(v=>({...v,[id]:e.target.value}));setResult(null);}} className="rounded-xl border p-3"/></label>)}
    </fieldset>
    <button disabled={busy} className="w-full rounded-xl bg-[#1B5E4A] text-white p-3 font-bold" type="submit">{busy?'Calculando…':'Calcular minha peça'}</button>
    {error&&<p role="alert" className="text-red-700">{error}</p>}
    {result&&<output aria-live="polite" className="block rounded-xl bg-[#edf4eb] p-3 font-semibold text-[#1B5E4A]">{summary}</output>}
    <p className="text-xs">Estimativa baseada na tensão da amostra, com 10% de margem no fio. Ajuste ao formato e aos múltiplos do ponto.</p>
    <label className="grid gap-1 text-sm font-semibold">Nome do projeto<input value={name} onChange={e=>setName(e.target.value)} maxLength={200} className="rounded-xl border p-3"/></label>
    <label className="grid gap-1 text-sm font-semibold">Anotações<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={5000} rows={3} className="rounded-xl border p-3"/></label>
    <button disabled={!result||busy} type="button" onClick={download} className="rounded-xl border p-3 font-semibold disabled:opacity-50">Baixar ficha de projeto</button>
  </form>;
}
