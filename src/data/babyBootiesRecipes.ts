import type { Recipe } from '../types/crochet';
import babyBootiesImg from '../assets/images/crochet_baby_booties_1795484518430.webp';

const GLOSSARY_BOOTIES = [
  { abbr: 'AM', name: 'Anel mágico', explanation: 'Laçada inicial ajustável para começar a sola sem buracos.' },
  { abbr: 'corr', name: 'Correntinha', explanation: 'Laçada simples usada para subir carreiras ou correntinhas base.' },
  { abbr: 'pb', name: 'Ponto baixo', explanation: 'Ponto firme usado para contornos, solas e reforço.' },
  { abbr: 'mpa', name: 'Meio ponto alto', explanation: 'Ponto intermediário que dá estrutura macia ao peito do pé.' },
  { abbr: 'pa', name: 'Ponto alto', explanation: 'Ponto alongado para o cano e detalhes da botinha.' },
  { abbr: 'pbx', name: 'Ponto baixíssimo', explanation: 'Fecha carreiras circulares e faz acabamentos invisíveis.' },
  { abbr: 'aum', name: 'Aumento', explanation: 'Dois pontos no mesmo ponto de base para abrir a sola ou curva.' },
  { abbr: 'dim', name: 'Diminuição', explanation: 'Junta dois pontos no topo para afunilar a biqueira do sapatinho.' },
];

const titles = [
    'Sapatinho Clássico Recém-Nascido',
    'Sapatinho Tênis All Star Azul Bebê',
    'Sapatinho Sapatinha Boneca Rosa',
    'Sapatinho Botinha com Botão de Madeira',
    'Sapatinho Mocassim Estilo Neutro',
    'Sapatinho Sandália Rasteirinha de Verão',
    'Sapatinho Pantufa de Ursinho Fofinho',
    'Sapatinho Bota Ugg com Pelo Sintético',
    'Sapatinho Sapatênis Esportivo Mini',
    'Sapatinho Bailarina com Fita de Cetim',
    'Sapatinho Babuche Conforto Areia',
    'Sapatinho Tênis Cano Alto Vermelho',
    'Sapatinho Sapato Social com Botão',
    'Sapatinho Sapatilha de Princesa com Pérolas',
    'Sapatinho Botinha Lenhador Xadrez',
    'Sapatinho Chinelinho Nuvem Macio',
    'Sapatinho Alpargata de Linho Antialérgico',
    'Sapatinho Tênis Vans Mini Preto e Branco',
    'Sapatinho Sapatilha de Laço Duplo',
    'Sapatinho Botinha de Coelhinho com Orelhas',
    'Sapatinho Sapato Derby Clássico Bebê',
    'Sapatinho Sapatilha Mary Jane Amarela',
    'Sapatinho Tênis All Star Rosa Choque',
    'Sapatinho Botinha Zíper Lateral',
    'Sapatinho Sandália Gladiadora Infantil',
    'Sapatinho Sapato Oxford Tradicional',
    'Sapatinho Sapatilha de Gatinho Fofo',
    'Sapatinho Tênis Slip-On Sem Cadarço',
    'Sapatinho Botinha Esquimó com Pompons',
    'Sapatinho Sapato de Gala com Fivela',
    'Sapatinho Sapatilha Lilás com Flores',
    'Sapatinho Tênis Casual Jeans',
    'Sapatinho Botinha de Ovelhinha',
    'Sapatinho Sapatilha de Cinderela',
    'Sapatinho Tênis Basquete Jordan Mini',
    'Sapatinho Sapato Boneca Vermelho Encanto',
    'Sapatinho Botinha de Urso Panda',
    'Sapatinho Sapatilha Romântica de Renda',
    'Sapatinho Tênis All Star Amarelo Sol',
    'Sapatinho Botinha de Natal com Gorrinho',
    'Sapatinho Sapato Brogue Clássico',
    'Sapatinho Sapatilha de Joaninha',
    'Sapatinho Tênis Skatista Mini',
    'Sapatinho Botinha de Raposa Esperta',
    'Sapatinho Sapato Batizado Angelical',
    'Sapatinho Sapatilha de Abelhinha',
    'Sapatinho Tênis All Star Verde Água',
    'Sapatinho Botinha de Leãozinho',
    'Sapatinho Sapato Estilo Marinheiro',
    'Sapatinho Sapatilha Bailarina Clássica',
    'Sapatinho Tênis All Star Roxo Lavanda',
    'Sapatinho Botinha de Unicórnio Mágico',
    'Sapatinho Sapato Oxford Bicolor',
    'Sapatinho Sapatilha de Borboleta',
    'Sapatinho Tênis Botinha Militar Mini',
    'Sapatinho Botinha de Pinguim',
    'Sapatinho Sapato Brogue Caramelo',
    'Sapatinho Sapatilha de Moranguinho',
    'Sapatinho Tênis All Star Cinza Mescla',
    'Sapatinho Botinha de Dinossauro',
];

// Variações autorais propostas para os modelos do arquivo original; ainda não testadas em peças físicas.
const MODEL_VARIANTS = [
  [
    "branco e creme",
    "cano",
    "Cano de 4 voltas em pb pela alça de trás, dobrado para fora.",
    "Borde uma pequena flor ou laço plano com fio branco no peito."
  ],
  [
    "azul bebê e branco",
    "tenis",
    "Use branco na sola e biqueira, azul nas laterais e no cano alto.",
    "Borde cruzes brancas simulando cadarços e um pequeno motivo circular lateral."
  ],
  [
    "rosa",
    "boneca",
    "Mantenha abertura larga no peito e faça uma tira fixa de pb de uma lateral à outra.",
    "Borde uma pequena flor na extremidade da tira."
  ],
  [
    "caramelo",
    "cano",
    "Suba 4 a 6 voltas em pb pela alça de trás, mantendo o cano confortável.",
    "Borde um círculo marrom imitando botão de madeira, sem botão real."
  ],
  [
    "areia",
    "mocassim",
    "Trabalhe o calcanhar e laterais baixos e uma aba frontal de pb em carreiras de ida e volta.",
    "Contorne a aba com pbx em fio ligeiramente mais escuro."
  ],
  [
    "coral e creme",
    "sandalia",
    "Faça somente a sola e uma borda em pb; deixe a frente aberta.",
    "Faça duas tiras de pb largas e costure ambas as pontas na sola, com bordado floral."
  ],
  [
    "marrom e creme",
    "cano",
    "Faça laterais fechadas e cano curto em pb, sem dobrar.",
    "Borde focinho creme, nariz e olhos, e orelhas planas integradas à frente."
  ],
  [
    "creme",
    "cano",
    "Faça 5 voltas de cano reto em pb, finalizando com duas voltas de textura em relevo.",
    "Use laçadas curtas bem fixas para imitar pelúcia, sem pelos soltos."
  ],
  [
    "verde e branco",
    "tenis",
    "Faça sola e biqueira brancas; trabalhe laterais verdes de cano baixo.",
    "Borde duas listras laterais e cruzes sobre a língua, sem cadarços soltos."
  ],
  [
    "rosa claro",
    "boneca",
    "Trabalhe laterais baixas e contorne a abertura com pbx.",
    "Borde um laço achatado no centro da biqueira."
  ],
  [
    "areia",
    "mocassim",
    "Faça aba frontal fechada, laterais baixas e abertura ampla no peito.",
    "Simule os orifícios do babuche com pequenos círculos bordados e faça uma tira fixa atrás."
  ],
  [
    "vermelho, branco e preto",
    "tenis",
    "Sola branca, uma listra preta de pbx no contorno e cano alto vermelho.",
    "Borde cruzes brancas no peito e uma biqueira branca."
  ],
  [
    "marrom escuro",
    "boneca",
    "Faça laterais fechadas baixas e uma tira fixa sobre o peito.",
    "Borde um círculo caramelo simulando o botão social."
  ],
  [
    "lavanda e creme",
    "boneca",
    "Contorne a abertura com pb e faça uma tira fixa de mesma cor.",
    "Borde uma coroa e pequenos pontos claros, sem pérolas reais."
  ],
  [
    "vermelho e preto",
    "cano",
    "Alterne blocos de 2 pb vermelhos e pretos a cada 2 voltas para simular xadrez.",
    "Faça uma borda caramelo e borde linhas curtas sobre o peito."
  ],
  [
    "branco e azul claro",
    "sandalia",
    "Faça uma sola macia e uma faixa larga de pb sobre o peito.",
    "Borde contornos de nuvem na faixa; acrescente uma tira fixa no calcanhar."
  ],
  [
    "linho cru",
    "mocassim",
    "Faça cabedal fechado de cano baixo, com pontos baixos firmes.",
    "Contorne a união da sola com pbx em cor de juta, sem fibras ásperas."
  ],
  [
    "preto e branco",
    "tenis",
    "Faça sola branca e cabedal preto baixo, com peito fechado.",
    "Borde quadradinhos alternados brancos e pretos nas laterais."
  ],
  [
    "rosa antigo",
    "boneca",
    "Deixe abertura arredondada ampla e faça uma borda fina.",
    "Borde dois laços pequenos unidos, sem pontas soltas."
  ],
  [
    "branco e rosa",
    "cano",
    "Faça bota curta branca e abertura macia no tornozelo.",
    "Borde orelhas longas rosa e brancas diretamente sobre a frente e carinha de coelho."
  ],
  [
    "marrom",
    "tenis",
    "Faça cano baixo e uma pequena língua frontal de pb.",
    "Borde linhas simétricas de amarração com fio creme."
  ],
  [
    "amarelo manteiga",
    "boneca",
    "Faça a abertura em U e uma tira fixa sobre o peito.",
    "Borde uma margarida branca pequena."
  ],
  [
    "rosa choque e branco",
    "tenis",
    "Use biqueira e sola brancas e cano alto rosa.",
    "Borde cruzes brancas na frente e uma linha rosa na borda da sola."
  ],
  [
    "cinza",
    "cano",
    "Faça 5 voltas de cano reto em pb; mantenha a abertura flexível.",
    "Borde duas linhas paralelas e traços transversais simulando zíper fechado, sem peça metálica."
  ],
  [
    "terracota",
    "sandalia",
    "Faça sola, borda e três tiras fixas de pb sobre o peito, deixando espaços.",
    "Costure as tiras pelas duas extremidades e reforce uma tira larga de calcanhar."
  ],
  [
    "caramelo e creme",
    "tenis",
    "Trabalhe cano baixo com língua frontal de pb, contornada em caramelo.",
    "Borde costuras simétricas em creme no peito e nas laterais."
  ],
  [
    "cinza e rosa",
    "boneca",
    "Faça sapatilha fechada de cano baixo e tira fixa opcional.",
    "Borde olhos, nariz, bigodes e orelhas triangulares diretamente no cabedal."
  ],
  [
    "azul marinho",
    "mocassim",
    "Faça cabedal fechado baixo e abertura larga, sem língua separada.",
    "Borde faixas elásticas nas laterais com fio claro, sem usar elástico apertado."
  ],
  [
    "bege e creme",
    "cano",
    "Faça cano alto macio e borda em pb de relevo.",
    "Borde círculos felpudos planos, sem pompons destacáveis."
  ],
  [
    "preto e dourado",
    "boneca",
    "Faça cabedal fechado, laterais baixas e tira fixa larga.",
    "Borde um pequeno retângulo dourado simulando fivela, sem metal."
  ],
  [
    "lilás e branco",
    "boneca",
    "Faça sapatilha de abertura oval e contorno em lilás.",
    "Borde três pequenas flores brancas no peito."
  ],
  [
    "azul jeans e creme",
    "tenis",
    "Faça sola creme, cabedal baixo em azul e língua curta.",
    "Borde costuras contrastantes de jeans no contorno e duas cruzes no peito."
  ],
  [
    "creme e cinza",
    "cano",
    "Trabalhe cano baixo e borda de textura em pb pela alça de trás.",
    "Borde carinha cinza e pequenos círculos de fio creme imitando lã de ovelha."
  ],
  [
    "azul claro e branco",
    "boneca",
    "Faça abertura oval e borda em pbx branco.",
    "Borde uma estrela ou laço plano branco; não use pedrarias."
  ],
  [
    "vermelho, preto e branco",
    "tenis",
    "Faça sola branca e laterais de cano alto, alternando faixas vermelhas e pretas.",
    "Borde cruzes brancas e linhas esportivas sem marcas."
  ],
  [
    "vermelho",
    "boneca",
    "Faça sapatilha de abertura em U e tira fixa vermelha.",
    "Borde uma flor branca no peito."
  ],
  [
    "branco e preto",
    "cano",
    "Faça cano curto preto e peito branco.",
    "Borde olhos ovais pretos, nariz e orelhas planas."
  ],
  [
    "creme",
    "boneca",
    "Faça laterais baixas e contorne a abertura com pequenos arcos de 2 corr.",
    "Borde uma flor em tom sobre tom, prendendo firmemente os arcos à base."
  ],
  [
    "amarelo sol e branco",
    "tenis",
    "Faça sola e biqueira brancas e cano alto amarelo.",
    "Borde cruzes e uma pequena estrela branca."
  ],
  [
    "vermelho e branco",
    "cano",
    "Trabalhe cano vermelho e acabamento branco dobrado.",
    "Borde um triângulo vermelho com borda branca; não aplique pompom."
  ],
  [
    "marrom conhaque",
    "tenis",
    "Faça sapato baixo com língua frontal e borda em marrom escuro.",
    "Borde pontinhos em arco simulando perfurações brogue."
  ],
  [
    "vermelho e preto",
    "boneca",
    "Faça biqueira vermelha e calcanhar preto.",
    "Borde pontos pretos e uma linha central, simulando joaninha."
  ],
  [
    "cinza, preto e branco",
    "tenis",
    "Faça cabedal baixo, sola branca e calcanhar cinza.",
    "Borde uma faixa lateral em zigue-zague preto e branco."
  ],
  [
    "laranja, creme e marrom",
    "cano",
    "Faça cano curto laranja com biqueira creme.",
    "Borde olhos, nariz e orelhas triangulares em marrom."
  ],
  [
    "branco e marfim",
    "boneca",
    "Faça cabedal delicado de cano baixo e tira fixa branca.",
    "Borde uma cruz pequena ou asas planas, sem pérolas e fitas soltas."
  ],
  [
    "amarelo e preto",
    "boneca",
    "Alterne faixas amarelas e pretas no cabedal.",
    "Borde asas brancas planas e carinha simples."
  ],
  [
    "verde água e branco",
    "tenis",
    "Faça cano alto verde água, sola e biqueira brancas.",
    "Borde cruzes brancas e um detalhe circular lateral."
  ],
  [
    "ocre e marrom",
    "cano",
    "Faça bota baixa ocre, com borda marrom de pb em relevo.",
    "Borde juba em traços curtos, olhos e focinho, sem franjas soltas."
  ],
  [
    "azul marinho e branco",
    "mocassim",
    "Faça sapato baixo de cabedal azul e sola branca.",
    "Borde âncora branca no peito e duas linhas horizontais laterais."
  ],
  [
    "rosa chá",
    "boneca",
    "Faça abertura oval e contorno delicado em pbx.",
    "Borde dois pequenos laços planos simétricos."
  ],
  [
    "lavanda e branco",
    "tenis",
    "Faça sola branca, biqueira branca e cano alto lavanda.",
    "Borde cruzes brancas e uma pequena linha lavanda no contorno."
  ],
  [
    "branco, rosa e lavanda",
    "cano",
    "Faça bota curta branca com faixas pastel no contorno.",
    "Borde olhos, orelhas e um pequeno triângulo dourado plano, sem chifre em relevo."
  ],
  [
    "marrom e creme",
    "tenis",
    "Faça sapato baixo, biqueira marrom, laterais creme e língua marrom.",
    "Borde linhas de costura nas junções dos dois tons."
  ],
  [
    "rosa e lilás",
    "boneca",
    "Faça sapatilha baixa rosa com borda lilás.",
    "Borde uma borboleta de quatro asas diretamente no cabedal."
  ],
  [
    "verde oliva e bege",
    "tenis",
    "Faça sola bege, laterais verde oliva e cano mais alto.",
    "Borde linhas de amarração em bege e uma faixa lateral escura."
  ],
  [
    "preto, branco e laranja",
    "cano",
    "Faça cano curto preto e biqueira branca oval.",
    "Borde olhos, asas planas e bico laranja."
  ],
  [
    "caramelo e bege",
    "tenis",
    "Faça cabedal baixo caramelo e sola bege.",
    "Borde uma linha em arco e pontos pequenos simétricos sobre a biqueira."
  ],
  [
    "vermelho e verde",
    "boneca",
    "Faça abertura oval com corpo vermelho e borda verde.",
    "Borde pequenas sementes claras e folhas verdes planas no peito."
  ],
  [
    "cinza mescla e branco",
    "tenis",
    "Faça sola e biqueira brancas, laterais cinza mescla e cano alto.",
    "Borde cruzes brancas e uma faixa fina cinza na sola."
  ],
  [
    "verde e amarelo",
    "cano",
    "Faça cano curto verde e biqueira verde-clara.",
    "Borde triângulos amarelos em sequência no lado externo e olhos na frente, sem apliques destacáveis."
  ]
] as const;

// Arquivos WebP individuais podem ser adicionados sem alterar IDs nem outros dados.
const MODEL_IMAGES = import.meta.glob<string>('../assets/images/baby-booties/*.webp', { eager: true, query: '?url', import: 'default' });

// Importação dos 60 modelos do arquivo fornecido. A base é compartilhada;
// o material original não traz instruções específicas nem fotos de cada modelo.
export const BABY_BOOTIES_RECIPES: Recipe[] = titles.map((name, i) => {
  const num = i + 1;
  const id = `sapatinho-infantil-${num}`;
  const title = name + ` (Mod. ${num})`;
  const difficulty = i % 3 === 0 ? 'Iniciante' : i % 3 === 1 ? 'Intermediário' : 'Avançado';
  const mins = 60 + (i * 5) % 90;
  const [colors, shape, construction, decoration] = MODEL_VARIANTS[i];
  const targetRows = shape === 'sandalia' ? 7 : shape === 'cano' || shape === 'tenis' ? 10 : 8;
  const imageUrl = MODEL_IMAGES[`../assets/images/baby-booties/sapatinho-infantil-${num}.webp`] ?? babyBootiesImg;
  return {
    id,
    title,
    category: 'Infantil',
    difficulty,
    estimatedMinutes: mins,
    yarn: 'Fio Amigurumi ou Linha Bella 100% Algodão',
    yarnAmount: '1 novelo de 50g (estimativa)',
    hookSize: '2,0 mm ou 2,5 mm',
    finishedSize: 'Comprimento de referência: 9 a 12 cm; confira a medida do pé',
    imageUrl,
    curated: num <= 10,
    summary: `Inspiração: ${title}. Proposta em ${colors}, com base comum e construção e acabamento específicos. Imagem de referência ilustrativa.`,
    materials: [
      `Fio 100% algodão macio nas cores: ${colors}` ,
      'Restinho de fio branco ou contrastante para detalhes',
      'Agulha de crochê 2,25 mm',
      'Tesoura, agulha de tapeçaria e marcador de pontos',
    ],
    targetRows,
    needsTechnicalReview: true,
    reviewNote: 'Variação autoral desenvolvida a partir da base do arquivo; não foi testada em peça física. Confira amostra, medidas e contagem antes de executar. A imagem é ilustrativa. Use somente para bebês que ainda não caminham; não use peças pequenas destacáveis ou cordões soltos.',
    stitchGlossary: GLOSSARY_BOOTIES,
    steps: [
      {
        number: 1,
        title: 'Sola Anatômica (Base)',
        rowsRange: 'Carreiras 1 e 2',
        stitchCount: '24 a 32 pontos na sola oval (referência)',
        instruction: 'Inicie com correntinhas base conforme a medida do pé e a amostra. O material original não informa a quantidade exata por tamanho. Trabalhe meios pontos altos ao redor de toda a correntinha base fazendo aumentos nas duas extremidades (calcanhar e biqueira) para formar a sola anatômica.',
      },
      {
        number: 2,
        title: 'Subida da Borda e Lateral',
        rowsRange: 'Carreira 3',
        stitchCount: 'Igual ao total da sola',
        instruction: 'Faça uma carreira de pontos baixos pegando apenas na alça interna (ou em relevo) de cada ponto de base para marcar a quina da sola e subir a lateral do pezinho com firmeza.',
      },
      {
        number: 3,
        title: shape === 'sandalia' ? 'Marcação das tiras' : 'Diminuições do Peito do Pé',
        rowsRange: 'Carreira 4',
        stitchCount: shape === 'sandalia' ? 'Marcação simétrica' : 'Redução de 5 a 6 pontos na biqueira (ajustável)',
        instruction: shape === 'sandalia' ? 'Marque os locais das tiras nos dois lados da sola. Não feche a biqueira. Faça pb no contorno e confira a posição das tiras com a medida do pé.' : 'Dobre o sapatinho ao meio para marcar a biqueira. Trabalhe pb nas laterais e distribua de 5 a 6 diminuições na frente, ajustando pela medida. Não aperte o peito do pé.',
      },
      {
        number: 4,
        title: 'Cano ou Acabamento Superior',
        rowsRange: `Carreiras 5 a ${targetRows - 1}`,
        stitchCount: 'Carreiras circulares uniformes',
        instruction: construction + ' Confira a abertura e a medida do pé. Os comprimentos são sugestões; ajuste pela amostra sem apertar.',
      },
      {
        number: 5,
        title: 'Detalhes e Arremates',
        rowsRange: `Carreira ${targetRows}`,
        stitchCount: 'Acabamento final',
        instruction: decoration + ' Prenda todos os fios, esconda as pontas pelo avesso e repita em espelho para o segundo pé. Nunca utilize peças pequenas removíveis, pontas soltas ou cordões longos.',
      },
    ],
  };
});
