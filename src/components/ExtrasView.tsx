import { tr } from '../i18n';
import { Download } from 'lucide-react';
import {useEffect,useState} from 'react';
interface Extra {id:string;title:string;description:string;image:string;downloadUrl?:string;entries:{title:string;description:string;steps:string[];diagram?:string[]}[]}
interface Bonus {title:string;cover:string;downloadUrl:string}
interface ExtrasResponse {extras:Extra[];bonuses?:Bonus[]}
export function ExtrasView(){
 const [bonuses,setBonuses]=useState<Bonus[]>([]);
 const [data,setData]=useState<Extra[]|null>(null),[error,setError]=useState(''),[query,setQuery]=useState('');
 useEffect(()=>{let active=true; fetch('/api/extras',{credentials:'same-origin',cache:'no-store'}).then(async r=>{if(!r.ok)throw Error(tr("Não foi possível consultar seus extras.", "No se pudieron consultar tus extras."));return r.json()}).then((r:ExtrasResponse)=>{if(active){setData(r.extras);setBonuses(r.bonuses??[])}}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[]);
 return <section className="max-w-4xl mx-auto space-y-5"><h1 className="font-display text-3xl font-bold text-[#78374F]">{tr("Meus Extras", "Mis extras")}</h1><p>{tr("Seus bônus e coleções complementares.", "Tus bonos y colecciones complementarias.")}</p>
 {bonuses.length > 0 && (
  <section aria-labelledby="app-bonuses" className="space-y-3">
   <h2 id="app-bonuses" className="font-display text-2xl font-bold text-[#78374F]">{tr("Bônus para baixar", "Bonos para descargar")}</h2>
   <div className="grid gap-3 sm:grid-cols-3">
    {bonuses.map(bonus => (
     <article key={bonus.downloadUrl} className="flex flex-col items-center gap-3 rounded-2xl border border-[#EBDDE2] bg-white p-4 text-center">
      <img src={bonus.cover} alt="" width={128} height={128} loading="lazy" decoding="async" className="size-32 object-contain" />
      <h3 className="flex-1 font-bold text-[#78374F]">{bonus.title}</h3>
      <a href={bonus.downloadUrl} download aria-label={tr(`Baixar PDF: ${bonus.title}`, `Descargar PDF: ${bonus.title}`)} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#AD526F] px-3 text-sm font-bold text-white hover:bg-[#78374F]">
       <Download aria-hidden="true" className="size-4" />{tr("Baixar PDF", "Descargar PDF")}</a>
     </article>
    ))}
   </div>
  </section>
 )}{error?<p role="alert">{error}</p>:!data?<p>{tr("Carregando...", "Cargando…")}</p>:!data.length?<p className="rounded-xl bg-white p-5 border">{tr("Você ainda não possui coleções extras adquiridas.", "Todavía no tienes colecciones adicionales.")}</p>:<><input aria-label={tr("Buscar nos extras", "Buscar en los extras")} placeholder={tr("Buscar receita, ponto ou material", "Buscar patrón, punto o material")} value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded-xl border bg-white p-3"/>{data.map(extra=><article key={extra.id} className="rounded-2xl border border-[#EBDDE2] bg-white p-4 space-y-4"><header className="flex gap-4 items-center"><img src={extra.image} alt="" className="w-20 rounded-lg"/><div><h2 className="text-xl font-bold text-[#78374F]">{extra.title}</h2><p className="text-sm">{extra.description}</p></div></header>{extra.downloadUrl && <a href={extra.downloadUrl} download className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#AD526F] px-4 py-2 font-bold text-white"><Download className="size-4" aria-hidden="true"/>{tr("Baixar material em PDF", "Descargar material en PDF")}</a>}{extra.entries.filter(x=>`${x.title} ${x.description}`.toLowerCase().includes(query.toLowerCase())).map(entry=><details key={entry.title} className="border rounded-xl p-3"><summary className="cursor-pointer font-semibold">{entry.title}</summary><p className="text-sm mt-3">{entry.description}</p><ol className="list-decimal pl-5 mt-3 space-y-2">{entry.steps.map((step,i)=><li key={i} className="whitespace-pre-wrap break-words">{step}</li>)}</ol>{entry.diagram&&<div aria-label={tr("Diagrama de pontos", "Diagrama de puntos")} className="mt-3 rounded-lg bg-[#F7E4E9] p-3 overflow-x-auto font-mono whitespace-pre">{entry.diagram.join('\n')}</div>}</details>)}</article>)}</>}</section>;
}
