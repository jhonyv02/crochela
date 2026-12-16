import { tr } from '../i18n';
import {useState} from 'react';
import { Type, Contrast } from 'lucide-react';
const KEY='crochela_reading_comfort_v1';
export function useReadingComfort(){
 const [comfort,setComfort]=useState(()=>{try{return localStorage.getItem(KEY)==='1'}catch{return false}});
 const toggle=()=>{const next=!comfort;setComfort(next);try{localStorage.setItem(KEY,next?'1':'0')}catch{}};
 return {comfort,toggle};
}
export function ComfortControls({enabled,onToggle}:{enabled:boolean;onToggle:()=>void}){
 return <button type="button" aria-pressed={enabled} onClick={onToggle} className={`min-h-12 rounded-xl border px-4 py-2 font-semibold inline-flex items-center gap-2 ${enabled?'bg-[#352A30] text-white border-[#352A30]':'bg-white text-[#352A30] border-[#EBDDE2]'}`}><Type className="size-5"/><Contrast className="size-4"/>{enabled?tr("Leitura ampliada ativada", "Texto ampliado activado"):tr("Ampliar texto e contraste", "Aumentar el tamaño del texto y el contraste")}</button>;
}
export function ReadingInstruction({children,comfort}:{children:React.ReactNode;comfort:boolean}){
 return <p className={comfort?'rounded-xl bg-white border-2 border-black p-4 text-[23px] font-medium leading-[1.8] text-black break-words':'text-lg leading-relaxed text-[#352A30]'}>{children}</p>;
}
