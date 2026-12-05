import { ShieldCheck } from 'lucide-react';
export function PurchaseGuarantee({compact=false}:{compact?:boolean}){
 return compact ? <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1B5E4A]"><ShieldCheck className="size-4 shrink-0" aria-hidden="true"/>7 dias de garantia</p> : <section aria-label="Garantia de 7 dias" className="rounded-2xl border border-[#D0E4D8] bg-[#F0F8F3] p-5 text-center sm:p-6">
 <div className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-[#1B5E4A] bg-white text-[#1B5E4A]"><ShieldCheck className="size-9" aria-hidden="true"/></div>
 <h2 className="mt-3 font-display text-2xl font-bold text-[#1B5E4A]">7 dias de garantia</h2>
 <p className="mt-2 text-base font-semibold text-[#1F2421]">Experimente a Crochela com tranquilidade.</p>
 <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#3F5147]">Se a Crochela não for para você, poderá solicitar o cancelamento e o reembolso integral em até 7 dias após a compra, sem precisar justificar sua decisão. Válido para os dois planos.</p>
 </section>;
}
