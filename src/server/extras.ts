import { existsSync } from 'node:fs';
import path from 'node:path';
export const EXTRAS = [
  { id: 'receitas-50', title: '50 Receitas de Crochê', description: '50 projetos em cinco famílias de receitas, com variações de tamanho e acabamento.', priceCents: 990, image: '/extras/receitas.svg' },
  { id: 'croche-que-vende', title: 'Crochê que Vende', description: 'Etiquetas, cartões, catálogo e mensagens prontas para divulgar suas peças.', priceCents: 790, image: '/extras/vendas.svg' },
  { id: 'biblia-pontos', title: 'Bíblia dos Pontos de Crochê', description: '100 amostras ilustradas: 10 famílias de pontos em 10 variações de largura.', priceCents: 690, image: '/extras/pontos.svg' },
  { id: 'primeira-peca-7-dias', title: 'Minha Primeira Peça em 7 Dias', description: 'Plano guiado de sete dias com exercícios, ilustrações e três projetos para começar do zero.', priceCents: 990, image: '/api/extras/cover/primeira-peca-7-dias' },
  { id: 'acabamento-profissional', title: 'Segredos do Acabamento Profissional', description: 'Manual ilustrado de acabamento, arremates, bordas, forros e qualidade.', priceCents: 990, image: '/api/extras/cover/acabamento-profissional' },
  { id: 'primeira-venda', title: 'Da Primeira Peça à Primeira Venda', description: 'Plano comercial de 30 dias com tarefas, fotos, divulgação e captação de clientes. Não garante vendas.', priceCents: 1290, image: '/api/extras/cover/primeira-venda' },
] as const;
export const PDF_EXTRAS = ['primeira-peca-7-dias','acabamento-profissional','primeira-venda'] as const;
export function isPdfExtra(id: string): boolean { return PDF_EXTRAS.some(x => x === id); }
export function pdfExtraDirectory(id: string, env = process.env): string {
  if (!isPdfExtra(id)) throw new Error('Extra inválido');
  return path.resolve(env.CROCHETECA_PAID_EXTRAS_DIR?.trim() || path.join(process.cwd(), 'private/paid-extras'), id);
}
export function pdfExtraReady(id: string, env = process.env): boolean {
  return isPdfExtra(id) && ['material.pdf','entries.json','cover.webp'].every(file=>existsSync(path.join(pdfExtraDirectory(id,env),file)));
}

export type ExtraId = typeof EXTRAS[number]['id'];
export function availableExtras(mode: 'sandbox' | 'production', env = process.env) {
  const configured = env.CROCHETECA_ENABLED_EXTRAS;
  const enabled = configured === undefined ? (mode === 'sandbox' ? EXTRAS.map(x=>x.id) : []) : configured.split(',').map(x=>x.trim());
  return EXTRAS.filter(x=>enabled.includes(x.id) && (!isPdfExtra(x.id) || pdfExtraReady(x.id,env)));
}
export function resolveExtras(raw: unknown, mode: 'sandbox' | 'production') {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > EXTRAS.length || new Set(raw).size !== raw.length || raw.some(id=>typeof id !== 'string')) throw new Error('Seleção de extras inválida.');
  const available = availableExtras(mode);
  if (raw.some(id=>!available.some(x=>x.id===id))) throw new Error('Um dos extras não está disponível. Atualize o checkout.');
  return available.filter(x=>raw.includes(x.id));
}
export type OrderExtra = { id: ExtraId; title: string; priceCents: number };
