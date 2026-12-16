import { tr } from '../i18n';
import {useState} from 'react';
import {CheckCircle2,Copy} from 'lucide-react';
export function MaterialChecklist({materials,checked,onToggle,title}:{materials:string[];checked:string[];onToggle:(item:string)=>void;title:string}){
 const remaining=materials.filter(item=>!checked.includes(item));
 const [copyStatus,setCopyStatus]=useState('');
 const list=tr("Materiais para ", "Materiales para ")+title+'\n'+remaining.map(s=>'• '+s).join('\n');
 return <section className="bg-white rounded-3xl border border-[#EBDDE2] p-5 space-y-4" aria-label={tr("Lista de materiais", "Lista de materiales")}>
  <h2 className="font-display text-2xl font-bold text-[#78374F]">{tr("Separe seus materiais", "Prepara tus materiales")}</h2>
  <p className="text-sm text-[#786B72]">{tr("Marque o que você já tem. A lista fica salva com seu progresso.", "Marca lo que ya tienes. La lista se guarda junto con tu progreso.")}</p>
  <progress className="w-full h-3 accent-[#71967C]" value={materials.length-remaining.length} max={Math.max(materials.length,1)}/>
  <p className="text-sm font-semibold">{materials.length-remaining.length} de {materials.length}{tr(" materiais separados", " materiales listos")}</p>
  {materials.map((item,i)=><label key={i+':'+item} className="min-h-12 flex items-center gap-3 rounded-xl border border-[#EBDDE2] p-3 cursor-pointer"><input type="checkbox" checked={checked.includes(item)} onChange={()=>onToggle(item)} className="size-5 shrink-0 accent-[#AD526F]"/><span className={checked.includes(item)?'line-through text-[#786B72]':'text-[#352A30]'}>{item}</span></label>)}
  {remaining.length===0?<p className="flex gap-2 items-center font-semibold text-[#78374F]"><CheckCircle2 className="size-5 text-[#71967C]" aria-hidden="true"/>{tr("Tudo separado! Você já pode começar.", "¡Todo listo! Ya puedes empezar.")}</p>:<details className="rounded-xl bg-[#FFF9F3] p-3"><summary className="cursor-pointer font-semibold">{tr("Minha lista de compras (", "Mi lista de compras (")}{remaining.length})</summary><textarea readOnly aria-label={tr("Materiais que faltam", "Materiales pendientes")} value={list} rows={Math.min(8,remaining.length+1)} className="mt-3 w-full rounded-lg bg-white p-2 text-sm"/><button type="button" className="mt-2 min-h-11 px-3 rounded-lg bg-[#AD526F] text-white font-semibold flex items-center gap-2" onClick={async()=>{try{await navigator.clipboard.writeText(list);setCopyStatus(tr("Lista copiada!", "¡Lista copiada!"))}catch{setCopyStatus(tr("Selecione o texto acima para copiar.", "Selecciona el texto de arriba para copiarlo."))}}}><Copy className="size-4"/>Copiar lista</button><p role="status" className="text-sm mt-1">{copyStatus}</p></details>}
 </section>;
}
