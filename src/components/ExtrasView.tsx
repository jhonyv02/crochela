import { Download } from 'lucide-react';
import {useEffect,useState} from 'react';
interface Extra {id:string;title:string;description:string;image:string;downloadUrl?:string;entries:{title:string;description:string;steps:string[];diagram?:string[]}[]}
interface Bonus {title:string;cover:string;downloadUrl:string}
interface ExtrasResponse {extras:Extra[];bonuses?:Bonus[]}
export function ExtrasView(){
 const [bonuses,setBonuses]=useState<Bonus[]>([]);
 const [data,setData]=useState<Extra[]|null>(null),[error,setError]=useState(''),[query,setQuery]=useState('');
 useEffect(()=>{let active=true; fetch('/api/extras',{credentials:'same-origin',cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Não foi possível consultar seus extras.');return r.json()}).then((r:ExtrasResponse)=>{if(active){setData(r.extras);setBonuses(r.bonuses??[])}}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[]);
 return <section className="max-w-4xl mx-auto space-y-5"><h1 className="font-display text-3xl font-bold text-[#1B5E4A]">Meus Extras</h1><p>Seus bônus e coleções complementares.</p>
 {bonuses.length > 0 && (
  <section aria-labelledby="app-bonuses" className="space-y-3">
   <h2 id="app-bonuses" className="font-display text-2xl font-bold text-[#1B5E4A]">Bônus para baixar</h2>
   <div className="grid gap-3 sm:grid-cols-3">
    {bonuses.map(bonus => (
     <article key={bonus.downloadUrl} className="flex flex-col items-center gap-3 rounded-2xl border border-[#E5E2DC] bg-white p-4 text-center">
      <img src={bonus.cover} alt="" width={128} height={128} loading="lazy" decoding="async" className="size-32 object-contain" />
      <h3 className="flex-1 font-bold">{bonus.title}</h3>
      <a href={bonus.downloadUrl} download aria-label={`Baixar PDF: ${bonus.title}`} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E4A] px-3 text-sm font-bold text-white hover:bg-[#144838]">
       <Download aria-hidden="true" className="size-4" />Baixar PDF
      </a>
     </article>
    ))}
   </div>
  </section>
 )}{error?<p role="alert">{error}</p>:!data?<p>Carregando...</p>:!data.length?<p className="rounded-xl bg-white p-5 border">Você ainda não possui coleções extras adquiridas.</p>:<><input aria-label="Buscar nos extras" placeholder="Buscar receita, ponto ou material" value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded-xl border bg-white p-3"/>{data.map(extra=><article key={extra.id} className="rounded-2xl border border-[#E5E2DC] bg-white p-4 space-y-4"><header className="flex gap-4 items-center"><img src={extra.image} alt="" className="w-20 rounded-lg"/><div><h2 className="text-xl font-bold">{extra.title}</h2><p className="text-sm">{extra.description}</p></div></header>{extra.downloadUrl && <a href={extra.downloadUrl} download className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1B5E4A] px-4 py-2 font-bold text-white"><Download className="size-4" aria-hidden="true"/>Baixar material em PDF</a>}{extra.entries.filter(x=>`${x.title} ${x.description}`.toLowerCase().includes(query.toLowerCase())).map(entry=><details key={entry.title} className="border rounded-xl p-3"><summary className="cursor-pointer font-semibold">{entry.title}</summary><p className="text-sm mt-3">{entry.description}</p><ol className="list-decimal pl-5 mt-3 space-y-2">{entry.steps.map((step,i)=><li key={i} className="whitespace-pre-wrap break-words">{step}</li>)}</ol>{entry.diagram&&<div aria-label="Diagrama de pontos" className="mt-3 rounded-lg bg-[#F7F3F8] p-3 overflow-x-auto font-mono whitespace-pre">{entry.diagram.join('\n')}</div>}</details>)}</article>)}</>}</section>;
}
