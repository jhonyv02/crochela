import { STUDIO_ID, STUDIO_PRICE_CENTS } from './studio.ts';
export const EXTRAS = [
  { id: 'receitas-50', title: '50 Receitas de Crochê', description: '50 projetos em cinco famílias de receitas, com variações de tamanho e acabamento.', priceCents: 990, image: '/extras/receitas.svg' },
  { id: 'croche-que-vende', title: 'Crochê que Vende', description: 'Etiquetas, cartões, catálogo e mensagens prontas para divulgar suas peças.', priceCents: 790, image: '/extras/vendas.svg' },
  { id: 'biblia-pontos', title: 'Bíblia dos Pontos de Crochê', description: '100 amostras ilustradas: 10 famílias de pontos em 10 variações de largura.', priceCents: 690, image: '/extras/pontos.svg' },
  { id: STUDIO_ID, title: 'Crochela Studio — Crochê Sob Medida', description: 'Planeje pontos, carreiras, consumo de fio, custos e fichas de projeto.', priceCents: STUDIO_PRICE_CENTS, image: '/studio/banner.png' },
] as const;
export type ExtraId = typeof EXTRAS[number]['id'];
export function availableExtras(mode: 'sandbox' | 'production', env = process.env) {
  const configured = env.CROCHETECA_ENABLED_EXTRAS;
  const enabled = configured === undefined ? (mode === 'sandbox' ? EXTRAS.map(x=>x.id) : []) : configured.split(',').map(x=>x.trim());
  // Studio is a post-purchase product, never an ordinary checkout order bump.
  return EXTRAS.filter(x=>x.id!==STUDIO_ID && enabled.includes(x.id));
}
export function resolveExtras(raw: unknown, mode: 'sandbox' | 'production') {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > EXTRAS.length || new Set(raw).size !== raw.length || raw.some(id=>typeof id !== 'string')) throw new Error('Seleção de extras inválida.');
  const available = availableExtras(mode);
  if (raw.some(id=>!available.some(x=>x.id===id))) throw new Error('Um dos extras não está disponível. Atualize o checkout.');
  return available.filter(x=>raw.includes(x.id));
}
export type OrderExtra = { id: ExtraId; title: string; priceCents: number };
