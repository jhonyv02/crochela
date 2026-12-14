import { tr } from '../i18n';
import { paymentMarket, INTERNATIONAL_PRICE_LABEL } from '../paymentMarket';
import { PurchaseGuarantee } from './PurchaseGuarantee';
import { Palette, BookOpen, Scissors, Recycle, Ruler, LifeBuoy, Heart, CalendarDays, Gift, Check, Lock, ArrowRight } from 'lucide-react';

const BONUSES = [
  { id: 'paletas', icon: Palette, title: tr("Guia das Combinações Perfeitas", "Guía de combinaciones perfectas"), description: tr("50 combinações de cores para bolsas, tapetes, roupas e decoração.", "50 combinaciones de colores para bolsos, alfombras, ropa y decoración."), referenceCents: 1990 },
  { id: 'fios', icon: BookOpen, title: tr("Guia Definitivo de Fios e Agulhas", "Guía definitiva de hilos y agujas"), description: tr("Escolha o fio e a agulha adequados para cada projeto e evite compras erradas.", "Elige el hilo y la aguja adecuados para cada proyecto y evita compras equivocadas."), referenceCents: 1490 },
  { id: 'acabamento', icon: Scissors, title: tr("Segredos do Acabamento Perfeito", "Secretos del acabado perfecto"), description: tr("Arremates, emendas invisíveis e bloqueio para um acabamento mais caprichado.", "Remates, uniones invisibles y bloqueo para un acabado más cuidado."), referenceCents: 2490 },
  { id: 'sobras', icon: Recycle, title: tr("Crochê Sem Desperdício", "Crochet sin desperdicios"), description: tr("20 ideias para transformar sobras de linha em pequenas peças úteis.", "20 ideas para transformar sobrantes de hilo en pequeñas piezas útiles."), referenceCents: 1790 },
  { id: 'medidas', icon: Ruler, title: tr("Manual de Medidas e Tamanhos", "Manual de medidas y tallas"), description: tr("Tabelas de referência para adaptar roupas, gorros, sapatinhos e acessórios.", "Tablas de referencia para adaptar ropa, gorros, zapatitos y accesorios."), referenceCents: 1990 },
  { id: 'sos', icon: LifeBuoy, title: tr("SOS Crochê", "SOS Crochet"), description: tr("Identifique e corrija bordas enroladas, pontos apertados e carreiras irregulares.", "Identifica y corrige bordes enrollados, puntos apretados y vueltas irregulares."), referenceCents: 1990 },
  { id: 'cuidados', icon: Heart, title: tr("Cuidados com Suas Peças de Crochê", "Cuidado de tus piezas de crochet"), description: tr("Orientações de lavagem, secagem, conservação e armazenamento conforme o fio.", "Orientaciones de lavado, secado, conservación y almacenamiento según el hilo."), referenceCents: 990 },
  { id: 'calendario', icon: CalendarDays, title: tr("Calendário Criativo da Crocheteira", "Calendario creativo de crochet"), description: tr("Organize projetos e ideias para datas comemorativas e estações do ano.", "Organiza proyectos e ideas para fechas especiales y estaciones del año."), referenceCents: 2490 },
];

const formatPrice = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);

export function SalesBonuses({ accessPriceCents, onCheckout, phase = 'all' }: { accessPriceCents: number | null; onCheckout: () => void; phase?: 'all' | 'bonuses' | 'offer' }) {
  const estimatedTotal = paymentMarket === 'international' || accessPriceCents === null ? null : accessPriceCents + BONUSES.reduce((sum, item) => sum + item.referenceCents, 0);
  return (
    <section id={phase === "offer" ? "oferta" : "bonus"} className={`py-10 sm:py-14 border-b border-[#E5E2DC] ${phase === "offer" ? "bg-white" : "bg-[#F5F3EE]"}`} aria-label={phase === "offer" ? "Oferta de acesso à Crochela" : "Bônus planejados"}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {phase !== "offer" && <>
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#1B5E4A]">
            <Gift className="w-4 h-4" aria-hidden="true" /> {tr("CLUBE DE BÔNUS", "CLUB DE BONOS")}
          </span>
          <h2 id="bonus-title" className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">{tr("8 bônus especiais em preparação", "8 bonos especiales en preparación")}</h2>
          <p className="mt-3 text-sm sm:text-base text-[#575D59]">{tr("Estamos preparando materiais complementares para ajudar você a escolher os fios, melhorar o acabamento e organizar seus projetos de crochê.", "Estamos preparando materiales complementarios para ayudarte a elegir hilos, mejorar el acabado y organizar tus proyectos de crochet.")}</p>
          <p className="mt-3 text-sm font-semibold text-[#1B5E4A]">{tr("Planejados para inclusão no acesso à Crochela, sem cobrança adicional. Ainda não disponíveis.", "Está previsto incluirlos en el acceso a Crochela sin costo adicional. Aún no están disponibles.")}</p>
        </div>
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-3xl mx-auto">
          {BONUSES.map(({ id, icon: Icon, title, description }, index) => (
            <article key={id} className="rounded-2xl border border-[#E5E2DC] bg-white p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#E6F0E8] text-[#1B5E4A]"><Icon className="w-6 h-6" aria-hidden="true" /></span>
                <span className="text-xs font-bold text-[#1B5E4A]">{tr('BÔNUS','BONO')} {String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-3 font-display font-bold text-base text-[#1F2421] leading-snug">{title}</h3>
              <p className="mt-2 text-sm text-[#575D59] leading-relaxed">{description}</p>
            </article>
          ))}
        </div>
        </>}
        {phase !== "bonuses" && <>
        <div className="text-center mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1B5E4A]">{tr("Acesso à Crochela", "Acceso a Crochela")}</p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#1F2421]">{tr("Comece seu próximo projeto hoje", "Comienza tu próximo proyecto hoy")}</h2>
          <p className="mt-2 text-sm sm:text-base text-[#575D59]">{tr("Um pagamento único para acessar os recursos disponíveis no aplicativo.", "Un pago único para acceder a los recursos disponibles en la aplicación.")}</p>
        </div>
        <div className="mt-4 max-w-xl mx-auto bg-white rounded-3xl border-2 border-[#1B5E4A] overflow-hidden shadow-lg">
          <div className="px-5 sm:px-8 pt-7 pb-5">
            {accessPriceCents === 1490 && (
              <figure className="mb-5 w-full mx-auto rounded-xl overflow-hidden bg-[#FAFAF8] border border-[#E5E2DC]" data-testid="complete-package-mockup">
                <img src="/crochela-pacote-completo.webp"
                  alt="Mockup ilustrativo da Crochela em notebook, celular e tablet, com peças de crochê e as oito capas dos bônus planejados"
                  width={1440} height={810} loading="lazy" decoding="async"
                  className="block w-full h-auto"
                />
              </figure>
            )}
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421] text-center">{tr("Veja tudo que está planejado para o pacote completo", "Descubre todo lo previsto para el paquete completo")}</h3>
            {paymentMarket==='br'&&<p className="mt-2 text-xs sm:text-sm text-[#575D59] text-center">{tr("Valores individuais estimados, não preços anteriores nem descontos já praticados.", "Valores individuales estimados, no precios anteriores ni descuentos aplicados previamente.")}</p>}
            <ul className="mt-5 divide-y divide-[#EFECE6]">
              <li className="flex items-center gap-2.5 py-3">
                <Check className="w-4 h-4 shrink-0 text-[#1B5E4A]" aria-hidden="true" />
                <span className="flex-1 min-w-0 text-sm font-medium text-[#1F2421]">{tr("Acesso completo à Crochela", "Acceso completo a Crochela")}</span>
                <span className="text-sm font-semibold tabular-nums whitespace-nowrap text-[#1F2421]">{paymentMarket==='international'?INTERNATIONAL_PRICE_LABEL:accessPriceCents === null ? tr("Indisponível", "No disponible") : formatPrice(accessPriceCents)}</span>
              </li>
              {BONUSES.map(item => (
                <li key={item.id} className="flex items-start gap-2.5 py-3">
                  <Gift className="w-4 h-4 shrink-0 mt-0.5 text-[#1B5E4A]" aria-hidden="true" />
                  <span className="flex-1 min-w-0 text-sm text-[#1F2421]">{item.title}<span className="block text-[10px] text-[#575D59]">{tr("Em preparação", "En preparación")}</span></span>
                  {paymentMarket!=='international'&&<del className="text-sm text-[#575D59] tabular-nums whitespace-nowrap">{formatPrice(item.referenceCents)}</del>}
                </li>
              ))}
            </ul>
            {estimatedTotal !== null && <div className="border-t border-[#E5E2DC] pt-4 text-center">
              <p className="text-sm text-[#575D59]">{tr("Valor estimado do pacote planejado", "Valor estimado del paquete previsto")}</p>
              <del className="block mt-1 text-2xl sm:text-3xl font-bold tabular-nums text-[#9B3F38]">{formatPrice(estimatedTotal)}</del>
            </div>}
          </div>
          <div className="bg-[#EAF2EB] px-5 sm:px-8 py-7 text-center">
            <p className="text-base sm:text-lg font-bold text-[#1F2421]">{tr("Comece hoje com a Crochela", "Comienza hoy con Crochela")}</p>
            <p className="mt-2 text-sm text-[#575D59]">{tr("Acesso aos conteúdos disponíveis por apenas", "Acceso a los contenidos disponibles")}</p>
            {paymentMarket==='international'?<p className="mt-1 text-5xl font-extrabold text-[#1B5E4A]" data-testid="bonus-offer-price">{INTERNATIONAL_PRICE_LABEL}</p>:accessPriceCents !== null ? <p className="mt-1 text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums text-[#1B5E4A]" data-testid="bonus-offer-price">{formatPrice(accessPriceCents)}</p> : <p className="mt-2 text-sm text-[#9B3F38]">{tr("Preço temporariamente indisponível", "Precio temporalmente no disponible")}</p>}
            <p className="mt-2 text-sm font-semibold text-[#1F2421]">{tr("Pagamento único. Sem mensalidade.", "Pago único. Sin mensualidad.")}</p>
            <button type="button" onClick={onCheckout} disabled={paymentMarket!=='international' && accessPriceCents === null} className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl min-h-[52px] px-4 py-3 bg-[#1B5E4A] text-white font-bold text-sm sm:text-base hover:bg-[#144838] disabled:opacity-50 disabled:cursor-not-allowed">
              {tr("QUERO MINHA CROCHELA", "QUIERO MI CROCHELA")} <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>
            <div className="mt-3"><PurchaseGuarantee compact /></div>
            <p className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs text-[#575D59]"><Lock className="w-3.5 h-3.5" aria-hidden="true" /> {paymentMarket==='international'?tr('Pagamento pela Cakto','Pago por Cakto'):tr('Pagamento pelo Mercado Pago','Pago por Mercado Pago')}</p>
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-[#575D59]">{tr("Imagem ilustrativa. A compra atual dá acesso aos conteúdos já disponíveis no aplicativo. Os bônus são conteúdos planejados, sem data de lançamento confirmada.", "Imagen ilustrativa. La compra actual da acceso a los contenidos ya disponibles en la aplicación. Los bonos son contenidos previstos, sin fecha de lanzamiento confirmada.")}</p>
        </>}
      </div>
    </section>
  );
}
