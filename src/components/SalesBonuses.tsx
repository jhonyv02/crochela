import { Palette, BookOpen, Scissors, Recycle, Ruler, LifeBuoy, Heart, CalendarDays, Gift } from 'lucide-react';

const BONUSES = [
  { id: 'paletas', icon: Palette, title: "Guia das Combinações Perfeitas", description: "50 combinações de cores para bolsas, tapetes, roupas e decoração." },
  { id: 'fios', icon: BookOpen, title: "Guia de Fios e Agulhas", description: "Escolha o fio e a agulha adequados para cada projeto e evite compras erradas." },
  { id: 'acabamento', icon: Scissors, title: "Segredos do Acabamento Perfeito", description: "Arremates, emendas invisíveis e bloqueio para um acabamento mais caprichado." },
  { id: 'sobras', icon: Recycle, title: "Crochê Sem Desperdício", description: "20 ideias para transformar sobras de linha em pequenas peças úteis." },
  { id: 'medidas', icon: Ruler, title: "Manual de Medidas e Tamanhos", description: "Tabelas de referência para adaptar roupas, gorros, sapatinhos e acessórios." },
  { id: 'sos', icon: LifeBuoy, title: "SOS Crochê", description: "Identifique e corrija bordas enroladas, pontos apertados e carreiras irregulares." },
  { id: 'cuidados', icon: Heart, title: "Cuidados com Suas Peças de Crochê", description: "Orientações de lavagem, secagem, conservação e armazenamento conforme o fio." },
  { id: 'calendario', icon: CalendarDays, title: "Calendário Criativo da Crocheteira", description: "Organize projetos e ideias para datas comemorativas e estações do ano." },
];

export function SalesBonuses() {
  return (
    <section id="bonus" className="py-10 sm:py-14 bg-[#F5F3EE] border-b border-[#E5E2DC]" aria-labelledby="bonus-title">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#1B5E4A]">
            <Gift className="w-4 h-4" aria-hidden="true" /> CLUBE DE BÔNUS
          </span>
          <h2 id="bonus-title" className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">8 bônus especiais em preparação</h2>
          <p className="mt-3 text-sm sm:text-base text-[#575D59]">Estamos preparando materiais complementares para ajudar você a escolher os fios, melhorar o acabamento e organizar seus projetos de crochê.</p>
          <p className="mt-3 text-sm font-semibold text-[#1B5E4A]">Planejados para inclusão no acesso à Crochela, sem cobrança adicional. Ainda não disponíveis.</p>
        </div>
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {BONUSES.map(({ id, icon: Icon, title, description }, index) => (
            <article key={id} className="rounded-2xl border border-[#E5E2DC] bg-white p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#E6F0E8] text-[#1B5E4A]"><Icon className="w-6 h-6" aria-hidden="true" /></span>
                <span className="text-xs font-bold text-[#1B5E4A]">BÔNUS {String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-3 font-display font-bold text-base text-[#1F2421] leading-snug">{title}</h3>
              <p className="mt-2 text-sm text-[#575D59] leading-relaxed">{description}</p>
            </article>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-[#575D59]">A compra atual dá acesso aos conteúdos já disponíveis no aplicativo. Os bônus acima são um anúncio de conteúdos planejados, sem data de lançamento confirmada.</p>
      </div>
    </section>
  );
}
