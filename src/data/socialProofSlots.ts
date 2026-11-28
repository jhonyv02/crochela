export interface SocialProofSlot {
  id: string;
  index: number;
  label: string;
  clientName: string;
  clientCity: string;
  message: string;
  rating: number;
}

const SOCIAL_PROOFS_DATA: Array<{ name: string; city: string; message: string }> = [
  {
    name: 'Cláudia S.',
    city: 'São Paulo - SP',
    message: 'Menina, salvaram minha vida! Não perco mais a carreira do tapete enquanto atendo o telefone. Nota 10!',
  },
  {
    name: 'Marli R.',
    city: 'Belo Horizonte - MG',
    message: 'A calculadora de preço me abriu os olhos. Cobrava muito barato e pagava para trabalhar. Agora tenho lucro real!',
  },
  {
    name: 'Sônia M.',
    city: 'Curitiba - PR',
    message: 'O botão de ouvir a receita é maravilhoso. Faço minhas peças com a mão na agulha sem precisar pausar vídeo.',
  },
  {
    name: 'Regina C.',
    city: 'Porto Alegre - RS',
    message: 'O contador em tela cheia é perfeito para quem tem pouca paciência com tecnologia. Muito simples e direto.',
  },
  {
    name: 'Ana Lúcia',
    city: 'Goiânia - GO',
    message: 'Cadastrei minhas encomendas e agora sei exatamente quando entregar cada tapete. Meu ateliê agradece!',
  },
  {
    name: 'Beatriz F.',
    city: 'Rio de Janeiro - RJ',
    message: 'As receitas são muito bem explicadas, sem abreviações confusas. Consegui fazer o cardigã de primeira.',
  },
  {
    name: 'Sandra P.',
    city: 'Salvador - BA',
    message: 'O suporte por IA tirou minha dúvida na hora sobre o ponto alto relevo. Incrível!',
  },
  {
    name: 'Márcia T.',
    city: 'Campinas - SP',
    message: 'Pagamento único e acesso imediato de verdade. Sem mensalidade surpresa. Recomendo demais!',
  },
  {
    name: 'Eliana K.',
    city: 'Florianópolis - SC',
    message: 'Meus amigurumis ficaram perfeitos com o passo a passo e contagem de pontos certinha.',
  },
  {
    name: 'Terezinha B.',
    city: 'Recife - PE',
    message: 'Não fico mais tonta tentando lembrar em qual carreira parei ontem à noite. O app salva tudo sozinho.',
  },
  {
    name: 'Josiane V.',
    city: 'Fortaleza - CE',
    message: 'O dicionário de pontos salvou minhas dúvidas de iniciante. Linguagem clara e sem enrolação.',
  },
  {
    name: 'Carla D.',
    city: 'Manaus - AM',
    message: 'Amei poder organizar meu estoque de fios e ver o que está acabando antes de pegar encomenda.',
  },
  {
    name: 'Adriana N.',
    city: 'Cuiabá - MT',
    message: 'O modo de execução simplificado é o melhor. Botão gigante e fácil de tocar com a mão cheia de linha.',
  },
  {
    name: 'Vânia S.',
    city: 'Vitória - ES',
    message: 'Comprei desconfiada, mas valeu cada centavo. A Crocheteca virou minha companheira de todo santo dia.',
  },
  {
    name: 'Fabiana M.',
    city: 'Belém - PA',
    message: 'A tabela de medidas de agulha e fio acabou com meus erros de espessura. Perfeito!',
  },
  {
    name: 'Luciana R.',
    city: 'Natal - RN',
    message: 'O orçamento via WhatsApp facilitou muito para fechar com as clientes. Prático e rápido.',
  },
  {
    name: 'Simone A.',
    city: 'Campo Grande - MS',
    message: 'Consegui finalmente precificar meus tapetes sem medo de tomar prejuízo. Obrigada equipe!',
  },
  {
    name: 'Rosane P.',
    city: 'Joinville - SC',
    message: 'Interface limpa, letras fáceis de ler e muito leve no celular. Nota máxima!',
  },
  {
    name: 'Patrícia L.',
    city: 'Sorocaba - SP',
    message: 'Minha mãe tem 64 anos e aprendeu a usar o contador de carreiras no mesmo dia. Parabéns!',
  },
  {
    name: 'Denise G.',
    city: 'Londrina - PR',
    message: 'Simplesmente o melhor investimento para quem vive de crochê artesanal. Indico para todas as amigas.',
  },
];

export const SOCIAL_PROOF_SLOTS: SocialProofSlot[] = SOCIAL_PROOFS_DATA.map((item, i) => {
  const num = i + 1;
  const padded = String(num).padStart(2, '0');
  return {
    id: `proof-${padded}`,
    index: num,
    label: `Depoimento #${padded}`,
    clientName: item.name,
    clientCity: item.city,
    message: item.message,
    rating: 5,
  };
}).filter((slot) => slot.id !== 'proof-14'); // Depoimento com a marca anterior: revisar antes de republicar.
