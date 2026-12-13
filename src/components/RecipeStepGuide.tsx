import { recipeLanguage } from '../data/localizeRecipe';
import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,Volume2,Sparkles,AlertCircle} from 'lucide-react';
import type {Recipe,RecipeStep} from '../types/crochet';
import {guideRows,spokenStep,stepWarnings} from '../utils/recipeGuide';
import {AssistantView} from './AssistantView';
export function RecipeStepGuide({recipe,step,completedRows,speak}:{recipe:Recipe;step:RecipeStep;completedRows:number;speak:(id:string,text:string,rate?:number)=>void}){
 const lang=recipeLanguage(recipe.id);
 const es=lang==='es';
 const rows=guideRows(recipe,step);
 const auto=Math.max(0,Math.min(rows.length-1,completedRows-(rows[0]?.row??1)+1));
 const [index,setIndex]=useState(auto),[ask,setAsk]=useState(false);
 useEffect(()=>setIndex(auto),[auto,recipe.id,step.number]);
 const row=rows[Math.min(index,rows.length-1)];
 const context=[recipe.title,'Fio: '+recipe.yarn,'Agulha: '+recipe.hookSize,'Etapa '+step.number+': '+step.title,step.rowsRange,step.instruction,step.stitchCount,row?'Carreira '+row.row:null,row?.count?'Contagem indicada: '+row.count:'Contagem individual não informada. Não invente.',recipe.reviewNote].filter(Boolean).join('\n');
 return <div className="space-y-4" data-testid="recipe-step-guide">
 {row?<section className="rounded-2xl bg-[#F0F7F4] border border-[#D8E7DE] p-4 space-y-3">
 <div className="flex items-center justify-between gap-2"><button type="button" aria-label="Carreira anterior" disabled={index<=0} onClick={()=>setIndex(i=>i-1)} className="rounded-xl bg-white p-3 disabled:opacity-40"><ChevronLeft/></button><div className="text-center"><p className="text-xs text-[#575D59]">Guia da etapa · {index+1} de {rows.length}</p><h3 className="text-xl font-bold text-[#1B5E4A]">Carreira {row.row}</h3></div><button type="button" aria-label="Carreira seguinte" disabled={index>=rows.length-1} onClick={()=>setIndex(i=>i+1)} className="rounded-xl bg-white p-3 disabled:opacity-40"><ChevronRight/></button></div>
 <div className="rounded-xl bg-white p-4 text-center"><p className="text-xs text-[#575D59]">Conferência ao terminar</p><p className="text-lg font-bold text-[#1B5E4A]">{row.count??'Contagem individual não informada'}</p>{!row.count&&<p className="text-sm mt-1">Referência da etapa: {step.stitchCount??'consulte as instruções'}</p>}</div>
 {row.circle>0&&<figure className="rounded-xl bg-white p-3 flex flex-col items-center"><svg viewBox="0 0 240 240" className="w-full max-w-48" role="img" aria-label={row.circle+' marcas de pontos na volta'}><circle cx="120" cy="120" r="80" fill="#F0F7F4" stroke="#D8E7DE"/>{Array.from({length:row.circle},(_,i)=>{const a=i*2*Math.PI/row.circle-Math.PI/2;return <circle key={i} cx={120+80*Math.cos(a)} cy={120+80*Math.sin(a)} r={row.circle>60?2:3} fill={i===0?'#B45309':'#1B5E4A'}/>})}<text x="120" y="128" textAnchor="middle" fontSize="26" fontWeight="bold" fill="#1B5E4A">{row.circle}</text></svg><figcaption className="text-xs text-center text-[#575D59]">Esquema de contagem: uma marca por ponto. Não é um gráfico completo de símbolos.</figcaption></figure>}
 {!row.detailed&&<p className="text-xs text-[#6B420B]">A receita agrupa estas carreiras. A orientação abaixo pertence à etapa inteira; o detalhamento individual precisa de revisão.</p>}
 <ol className="list-decimal pl-5 space-y-2 text-base leading-relaxed">{row.instruction.split(/(?<=[.!?])\s+/).filter(Boolean).map((s,i)=><li key={i}>{s}</li>)}</ol>
 <button type="button" onClick={()=>speak('guide-'+step.number+'-'+row.row,(es?'Vuelta ':'Carreira ')+row.row+'. '+row.instruction+'. '+(row.count?(es?'Comprueba ':'Confira ')+row.count:(es?'Recuento individual no indicado.':'Contagem individual não informada.')),0.85)} className="w-full min-h-12 rounded-xl bg-[#1B5E4A] text-white font-bold flex justify-center items-center gap-2"><Volume2 className="w-5 h-5"/> Ouvir esta carreira devagar</button></section>:<button type="button" onClick={()=>speak('guide-'+step.number,spokenStep(step,lang),0.85)} className="w-full min-h-12 rounded-xl bg-[#1B5E4A] text-white font-bold flex items-center justify-center gap-2"><Volume2 className="w-5 h-5"/> Ouvir esta etapa devagar</button>}
 <details className="rounded-2xl border border-[#E5E2DC] bg-white p-4"><summary className="font-bold cursor-pointer flex gap-2 items-center"><AlertCircle className="w-5 h-5 text-[#B45309]"/> Evite erros nesta etapa</summary><ul className="list-disc pl-5 mt-3 space-y-2 text-sm leading-relaxed">{stepWarnings(recipe,step).map(t=><li key={t}>{t}</li>)}</ul></details>
 <button type="button" onClick={()=>setAsk(v=>!v)} aria-expanded={ask} className="w-full min-h-12 rounded-xl border border-[#1B5E4A] text-[#1B5E4A] font-bold flex items-center justify-center gap-2"><Sparkles className="w-5 h-5"/>{ask?'Fechar assistente':'Tirar dúvida sobre esta peça com IA'}</button>
 {ask&&<AssistantView context={context} compact/>}
 </div>;
}
