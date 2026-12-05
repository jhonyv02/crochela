import type { Recipe, RecipeCategory, StitchGlossaryItem } from '../types/crochet';
import { BAG_RECIPES } from './bagRecipes';
import { SUMMER_RECIPES } from './summerRecipes';
import { BABY_BOOTIES_RECIPES } from './babyBootiesRecipes';

import heroAtelierImg from '../assets/images/hero_crochela_atelier_1795482932587.webp';
import amigurumiBearImg from '../assets/images/crochet_amigurumi_bear_1795482933087.webp';
import amigurumiBunnyImg from '../assets/images/crochet_amigurumi_bunny_1795559473646.webp';
import babyBeanieImg from '../assets/images/crochet_baby_beanie_1795559474678.webp';
import babyBlanketImg from '../assets/images/crochet_baby_blanket_1795482935238.webp';
import babyBootiesImg from '../assets/images/crochet_baby_booties_1795484518430.webp';
import babyCardiganImg from '../assets/images/crochet_baby_cardigan_1795559472875.webp';
import bagToteImg from '../assets/images/crochet_bag_tote_1795482934827.webp';
import beachDressImg from '../assets/images/crochet_beach_dress_1795559583912.webp';
import beachKimonoImg from '../assets/images/crochet_beach_kimono_1795559474865.webp';
import beachSkirtImg from '../assets/images/crochet_beach_skirt_1795484518943.webp';
import beachTopImg from '../assets/images/crochet_beach_top_1795482935130.webp';
import bohoVestImg from '../assets/images/crochet_boho_vest_1795559474214.webp';
import bucketHatImg from '../assets/images/crochet_bucket_hat_1795484516537.webp';
import cardiganWearableImg from '../assets/images/crochet_cardigan_wearable_1795482934461.webp';
import coasterSetImg from '../assets/images/crochet_coaster_set_1795484518546.webp';
import cushionDecorImg from '../assets/images/crochet_cushion_decor_1795482935873.webp';
import gridBlouseImg from '../assets/images/crochet_grid_blouse_1795559472601.webp';
import kitchenRunnerImg from '../assets/images/crochet_kitchen_runner_1795559474944.webp';
import leafRunnerImg from '../assets/images/crochet_leaf_runner_1795559476275.webp';
import meshBasketImg from '../assets/images/crochet_mesh_basket_1795559472737.webp';
import meshEcobagImg from '../assets/images/crochet_mesh_ecobag_1795559473590.webp';
import miniOctopusImg from '../assets/images/crochet_mini_octopus_1795559583035.webp';
import ovalRugImg from '../assets/images/crochet_oval_rug_1795484517011.webp';
import plantBasketImg from '../assets/images/crochet_plant_basket_1795484519795.webp';
import popcornCowlImg from '../assets/images/crochet_popcorn_cowl_1795559473692.webp';
import rectDoormatImg from '../assets/images/crochet_rect_doormat_1795559584197.webp';
import roundTrayImg from '../assets/images/crochet_round_tray_1795559471538.webp';
import rugMandalaImg from '../assets/images/crochet_rug_mandala_1795482933300.webp';
import sousplatTableImg from '../assets/images/crochet_sousplat_table_1795482934320.webp';
import sweaterPulloverImg from '../assets/images/crochet_sweater_pullover_1795484517752.webp';
import towelEdgingImg from '../assets/images/crochet_towel_edging_1795559471559.webp';
import whaleAmigurumiImg from '../assets/images/crochet_whale_amigurumi_1795484517559.webp';

export const HERO_IMAGE = heroAtelierImg;

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  'Tapetes',
  'Vestuário',
  'Vestidos',
  'Croppeds',
  'Blusas e regatas',
  'Conjuntos',
  'Saias de praia',
  'Bolsas',
  'Acessórios',
  'Decoração',
  'Cama, Mesa e Banho',
  'Infantil',
  'Moda Praia',
  'Amigurumis',
];

export const CATEGORY_IMAGES: Record<RecipeCategory, string> = {
  Tapetes: rugMandalaImg,
  Vestuário: cardiganWearableImg,
  Vestidos: '/summer-catalog/vestidos/vestido-001.webp',
  Croppeds: '/summer-catalog/croppeds/cropped-001.webp',
  'Blusas e regatas': '/summer-catalog/blusas/blusa-001.webp',
  Conjuntos: '/summer-catalog/conjuntos/conjunto-001.webp',
  'Saias de praia': '/summer-catalog/saias-praia/saia-praia-001.webp',
  Bolsas: '/bag-catalog/bolsa-01.webp',
  Acessórios: bagToteImg,
  Decoração: cushionDecorImg,
  'Cama, Mesa e Banho': sousplatTableImg,
  Infantil: babyBlanketImg,
  'Moda Praia': beachTopImg,
  Amigurumis: amigurumiBearImg,
};

const GLOSSARY_BASE = {
  AM: { abbr: 'AM', name: 'Anel mágico', explanation: 'Laçada ajustável que fecha o miolo sem deixar buraco no centro.' },
  corr: { abbr: 'corr', name: 'Correntinha', explanation: 'Laçada simples usada para iniciar a peça, subir carreiras ou abrir espaços.' },
  pbx: { abbr: 'pbx', name: 'Ponto baixíssimo', explanation: 'Fecha carreiras circulares e caminha pela borda sem dar altura.' },
  pb: { abbr: 'pb', name: 'Ponto baixo', explanation: 'Ponto fechado e firme para bases estruturadas, bordas e amigurumis.' },
  mpa: { abbr: 'mpa', name: 'Meio ponto alto', explanation: 'Ponto macio de altura média fechado com todas as três laçadas juntas.' },
  pa: { abbr: 'pa', name: 'Ponto alto', explanation: 'Ponto alongado clássico que rende rápido em tapetes, vestuário e mantas.' },
  pad: { abbr: 'pad', name: 'Ponto alto duplo', explanation: 'Ponto alto bem comprido feito com duas laçadas iniciais na agulha.' },
  aum: { abbr: 'aum', name: 'Aumento', explanation: 'Dois ou mais pontos feitos dentro do mesmo ponto de base para abrir a peça.' },
  dim: { abbr: 'dim', name: 'Diminuição', explanation: 'Fecha dois pontos de base juntos no topo para afunilar ou modelar.' },
  pip: { abbr: 'pip', name: 'Ponto pipoca', explanation: 'Cinco pontos altos no mesmo ponto fechados juntos formando relevo.' },
  puff: { abbr: 'puff', name: 'Ponto bolha / puff', explanation: 'Várias laçadas alongadas puxadas no mesmo ponto e fechadas de uma vez.' },
  pV: { abbr: 'pV', name: 'Ponto V', explanation: 'Um ponto alto, correntinhas de espaço e outro ponto alto no mesmo ponto.' },
} satisfies Record<string, StitchGlossaryItem>;

export const RECIPES: Recipe[] = [
  {
    id: 'tapete-mandala-folha',
    title: 'Tapete Mandala Folha Natural',
    category: 'Tapetes',
    difficulty: 'Iniciante',
    estimatedMinutes: 165,
    yarn: 'Barbante nº 6',
    yarnAmount: '700 g (2 cones de 400 g)',
    hookSize: '3,5 mm',
    finishedSize: '85 cm de diâmetro',
    imageUrl: rugMandalaImg,
    curated: true,
    summary:
      'Tapete redondo de 85 cm com relevos suaves em ponto pipoca e acabamento firme que não embabada no chão.',
    materials: [
      '2 cones de Barbante nº 6 cor cru (700 g no total)',
      '1 agulha de crochê 3,5 mm',
      '1 agulha de tapeçaria nº 14 para arremate',
      'Tesoura e fita métrica',
    ],
    targetRows: 18,
    verifiedChartType: 'circular_12pa',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pbx, GLOSSARY_BASE.pip, GLOSSARY_BASE.pV, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Anel mágico e base central',
        rowsRange: 'Carreira 1',
        stitchCount: '12 pontos altos no anel mágico',
        instruction:
          'Com o barbante cru, faça um anel mágico, suba três correntinhas (contam como o primeiro ponto alto) e trabalhe mais onze pontos altos dentro do anel. Feche com ponto baixíssimo na terceira correntinha inicial, totalizando doze pontos altos.',
      },
      {
        number: 2,
        title: 'Primeira expansão circular',
        rowsRange: 'Carreiras 2 a 4',
        stitchCount: '24 -> 36 -> 48 pontos altos',
        instruction:
          'Na segunda carreira faça dois pontos altos em cada ponto de base (24 pontos). Na terceira alterne um ponto alto sozinho e um aumento (36 pontos). Na quarta carreira distribua aumentos a cada dois pontos altos (48 pontos).',
      },
      {
        number: 3,
        title: 'Faixa em ponto pipoca discreto',
        rowsRange: 'Carreiras 5 a 8',
        stitchCount: '60 -> 72 -> 84 -> 96 pontos na volta',
        instruction:
          'Aumente 12 pontos por carreira mantendo múltiplos de 12. Intercale blocos de três pontos altos com pontos pipoca (cinco pontos altos no mesmo ponto fechados juntos) espaçados a cada quatro pontos.',
      },
      {
        number: 4,
        title: 'Abertura das folhas vazadas',
        rowsRange: 'Carreiras 9 a 12',
        stitchCount: '108 -> 120 -> 132 -> 144 pontos/espaços',
        instruction:
          'Trabalhe arcos de duas correntinhas e pontos V (um ponto alto, duas correntinhas e um ponto alto no mesmo ponto) espaçados para formar o desenho radial, sem apertar as correntinhas.',
      },
      {
        number: 5,
        title: 'Borda fechada de assentamento',
        rowsRange: 'Carreiras 13 a 16',
        stitchCount: '156 a 192 pontos altos (ajuste conforme tensão)',
        instruction:
          'Feche o trabalho com quatro carreiras seguidas de ponto alto contínuo, apoiando sobre a mesa para conferir se permanece reto e fazendo um aumento extra apenas se a borda levantar.',
      },
      {
        number: 6,
        title: 'Bico de acabamento e arremate',
        rowsRange: 'Carreiras 17 e 18',
        stitchCount: '32 leques de 5 pontos altos ao redor',
        instruction:
          'Contorne toda a volta com uma carreira de ponto baixo e finalize com leques de cinco pontos altos no mesmo ponto presos por ponto baixo a cada três pontos. Esconda as pontas pelo avesso com agulha de tapeçaria.',
      },
    ],
  },
  {
    id: 'ursinho-mel-classico',
    title: 'Ursinho Mel Clássico',
    category: 'Amigurumis',
    difficulty: 'Intermediário',
    estimatedMinutes: 255,
    yarn: 'Fio Amigurumi',
    yarnAmount: '125 g mel + 25 g creme',
    hookSize: '2,5 mm',
    finishedSize: '22 cm de altura sentado',
    imageUrl: amigurumiBearImg,
    curated: true,
    summary:
      'Ursinho de 22 cm tecido em espiral firme, com focinho bordado à mão e braços costurados com segurança.',
    materials: [
      '1 novelo de Fio Amigurumi cor Mel (125 g) e 25 g cor Creme',
      '1 agulha de crochê 2,5 mm e 1 marcador de pontos',
      '1 par de olhos com trava de segurança 10 mm',
      '120 g de fibra siliconada e agulha de tapeçaria',
    ],
    targetRows: 38,
    needsTechnicalReview: true,
    reviewNote: 'Guia estruturado em espiral; confira tensão da fibra antes de fechar cabeça e tronco.',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.dim],
    steps: [
      {
        number: 1,
        title: 'Cabeça em espiral',
        rowsRange: 'Carreiras 1 a 16',
        stitchCount: '6 -> 42 pb -> fechamento para 12 pb',
        instruction:
          'Inicie com anel mágico e 6 pontos baixos. Aumente 6 pontos por carreira até chegar a 42 pontos baixos (carreira 7), mantenha 6 carreiras retas (42 pontos), coloque os olhos com trava entre as carreiras 10 e 11 e diminua 6 pontos por volta enchendo com fibra.',
      },
      {
        number: 2,
        title: 'Corpo estruturado',
        rowsRange: 'Carreiras 17 a 28',
        stitchCount: '18 -> 36 pb no centro -> 12 pb',
        instruction:
          'Trabalhe da base para o pescoço aumentando de 6 até 36 pontos baixos, sustente por 5 carreiras retas (36 pontos) e diminua gradualmente até 12 pontos baixos após preencher firmemente com enchimento.',
      },
      {
        number: 3,
        title: 'Orelhas e focinho creme',
        rowsRange: 'Carreiras 29 a 33',
        stitchCount: 'Orelhas 18 pb cada · Focinho 24 pb',
        instruction:
          'Faça duas orelhas redondas em anel mágico até 18 pontos baixos e o focinho oval em creme com 24 pontos ao redor. Borde o nariz triangular antes de costurar o focinho no centro do rosto.',
      },
      {
        number: 4,
        title: 'Patas, braços e montagem',
        rowsRange: 'Carreiras 34 a 38',
        stitchCount: 'Braços 14 pb · Pernas 18 pb',
        instruction:
          'Teça os quatro membros em espiral (14 pontos nos braços, 18 nas pernas), preencha suavemente apenas as pontas e costure alinhando com alfinetes antes dos pontos finais.',
      },
    ],
  },
  {
    id: 'cardiga-quadradinhos-botanico',
    title: 'Cardigã Quadradinhos Botânico',
    category: 'Vestuário',
    difficulty: 'Intermediário',
    estimatedMinutes: 540,
    yarn: 'Fio Charme',
    yarnAmount: '600 g (4 novelos de 150 g)',
    hookSize: '3,0 mm',
    finishedSize: 'Tamanho M (54 cm largura x 60 cm altura)',
    imageUrl: cardiganWearableImg,
    curated: true,
    summary:
      'Casaco leve e aconchegante montado a partir de squares tradicionais em verde sálvia, aveia e marfim com punhos em barra.',
    materials: [
      '4 novelos de Fio Charme 150 g (2 verde sálvia, 1 aveia, 1 marfim)',
      '1 agulha de crochê 3,0 mm',
      '5 botões de madeira de 18 mm e agulha de tapeçaria',
    ],
    targetRows: 42,
    verifiedChartType: 'granny_square',
    needsTechnicalReview: true,
    reviewNote: 'Medidas pensadas para tamanho M brasileiro; meça um square (aprox. 13 cm) antes da montagem.',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Produção dos squares coloridos',
        rowsRange: 'Blocos 1 a 18',
        stitchCount: '18 squares de 5 carreiras (20 blocos de 3 pa na borda)',
        instruction:
          'Teça 18 quadradinhos da vovó com cinco carreiras cada, alternando o miolo marfim (4 blocos de 3 pontos altos separados por 2 correntinhas nos cantos), centro verde sálvia e borda em tom aveia.',
      },
      {
        number: 2,
        title: 'Bloqueio e união do tronco',
        rowsRange: 'União costas e frentes',
        stitchCount: 'Costas: 9 squares (3x3) · Frentes: 4 squares cada',
        instruction:
          'Posicione 9 squares nas costas e 4 em cada frente (1 para ombro extra se desejar decote mais fechado), unindo pelo avesso com ponto baixo ou ponto baixíssimo para deixar a costura limpa.',
      },
      {
        number: 3,
        title: 'Mangas com caimento reto',
        rowsRange: 'Carreiras 19 a 32',
        stitchCount: '48 a 54 pontos por volta da cava',
        instruction:
          'Levante pontos diretamente ao redor da cava (cerca de 48 a 54 pontos conforme seu ponto) e trabalhe 14 carreiras circulares de blocos de três pontos altos até chegar ao punho.',
      },
      {
        number: 4,
        title: 'Punhos e barra canelada',
        rowsRange: 'Carreiras 33 a 38',
        stitchCount: 'Tira de 8 pontos baixos repetida na alça de trás',
        instruction:
          'Trabalhe tiras perpendiculares de 8 pontos baixos pegando apenas a alça de trás para formar o efeito sanfonado na barra inferior e nos dois punhos.',
      },
      {
        number: 5,
        title: 'Carcela dos botões e acabamento',
        rowsRange: 'Carreiras 39 a 42',
        stitchCount: '4 carreiras contínuas ao redor da abertura',
        instruction:
          'Suba quatro carreiras de ponto baixo ao longo de toda a frente e decote em V, abrindo cinco casas com duas correntinhas no lado direito e pregando os botões no lado esquerdo.',
      },
    ],
  },
  {
    id: 'bolsa-tote-alca-madeira',
    title: 'Bolsa Tote Alça de Madeira',
    category: 'Acessórios',
    difficulty: 'Iniciante',
    estimatedMinutes: 195,
    yarn: 'Fio Náutico 5mm',
    yarnAmount: '500 g (2 rolos de 250 g)',
    hookSize: '5,0 mm',
    finishedSize: '36 cm largura x 30 cm altura x 10 cm fundo',
    imageUrl: bagToteImg,
    curated: true,
    summary:
      'Bolsa estruturada em ponto baixo centrado que mantém o formato reto sem precisar de forro rígido.',
    materials: [
      '2 rolos de Fio Náutico 5 mm verde musgo (500 g no total)',
      '1 par de alças de madeira em formato D (16 cm)',
      '1 agulha ergonômica 5,0 mm e isqueiro para selar pontas',
    ],
    targetRows: 32,
    verifiedChartType: 'oval_base',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Fundo oval firme',
        rowsRange: 'Carreiras 1 a 6',
        stitchCount: '50 -> 56 -> 62 -> 68 -> 74 -> 80 pb ao redor',
        instruction:
          'Faça um cordão de 24 correntinhas e trabalhe ponto baixo nos dois lados fazendo 3 pontos baixos juntos nas duas curvas da carreira 1 (50 pontos). Nas carreiras 2 a 6 faça 3 aumentos distribuídos em cada curva (6 aumentos por volta), fechando com 80 pontos baixos.',
      },
      {
        number: 2,
        title: 'Subida sem aumentos',
        rowsRange: 'Carreira 7',
        stitchCount: '80 pontos baixos na alça de trás',
        instruction:
          'Contorne toda a base sem aumentos pegando apenas a alça de trás dos 80 pontos baixos para vincar perfeitamente a quina entre o fundo e a parede da bolsa.',
      },
      {
        number: 3,
        title: 'Corpo em ponto baixo centrado',
        rowsRange: 'Carreiras 8 a 28',
        stitchCount: '21 carreiras com 80 pb centrados cada',
        instruction:
          'Trabalhe em espiral inserindo a agulha exatamente no meio do V da frente de cada ponto baixo da carreira anterior, mantendo os 80 pontos fixos até atingir cerca de 28 cm de altura.',
      },
      {
        number: 4,
        title: 'Fixação das alças de madeira',
        rowsRange: 'Carreiras 29 a 32',
        stitchCount: '80 pontos por volta + 16 pb envolvendo cada alça',
        instruction:
          'Centralize as duas alças na frente e atrás da bolsa, envolva a base reta da madeira com 16 pontos baixos bem ajustados na carreira 30 e finalize com duas voltas de reforço e arremate selado.',
      },
    ],
  },
  {
    id: 'baleia-fofa-amigurumi',
    title: 'Baleia Fofa Amigurumi',
    category: 'Amigurumis',
    difficulty: 'Iniciante',
    estimatedMinutes: 130,
    yarn: 'Fio Amigurumi Soft',
    yarnAmount: '65 g azul petróleo + 25 g creme',
    hookSize: '2,5 mm',
    finishedSize: '16 cm de comprimento',
    imageUrl: whaleAmigurumiImg,
    curated: true,
    summary:
      'Baleia arredondada de 16 cm feita em peça quase única com barriguinha creme, nadadeiras e esguicho no topo.',
    materials: [
      '1 novelo Amigurumi Soft azul petróleo (65 g) e 25 g cor creme',
      '1 agulha de crochê 2,5 mm e 1 marcador de pontos',
      '1 par de olhos com trava 8 mm e 60 g de fibra siliconada',
    ],
    targetRows: 24,
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.dim, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Topo e corpo azul',
        rowsRange: 'Carreiras 1 a 12',
        stitchCount: '6 -> 42 pontos baixos (carreiras 7 a 12 retas com 42 pb)',
        instruction:
          'Comece com anel mágico de 6 pontos baixos e aumente 6 por carreira até 42 pontos (carreira 7). Trabalhe 5 carreiras retas com 42 pontos posicionando os olhos entre as carreiras 9 e 10 bem afastados nas laterais.',
      },
      {
        number: 2,
        title: 'Troca de cor para a barriguinha',
        rowsRange: 'Carreiras 13 a 18',
        stitchCount: '42 -> 36 -> 30 -> 24 -> 18 -> 12 -> 6 pb',
        instruction:
          'Troque para o fio creme sem degrau usando ponto baixíssimo na alça de trás e diminua 6 pontos por carreira até restarem 6 pontos baixos, preenchendo com enchimento macio antes de fechar.',
      },
      {
        number: 3,
        title: 'Nadadeiras laterais e cauda',
        rowsRange: 'Carreiras 19 a 22',
        stitchCount: '2 nadadeiras (12 pb) + cauda dupla (14 pb cada ponta)',
        instruction:
          'Teça duas pequenas gotas em espiral (6 para 12 pontos baixos) para as laterais e uma cauda dupla em V na parte traseira, costurando no alinhamento da troca de cor.',
      },
      {
        number: 4,
        title: 'Esguicho decorativo no topo',
        rowsRange: 'Carreiras 23 e 24',
        stitchCount: '3 jatos de 6 correntinhas cada no topo',
        instruction:
          'Com fio azul claro ou creme, suba seis correntinhas no alto da cabeça, volte em ponto baixíssimo e repita três vezes no mesmo ponto para formar o esguicho.',
      },
    ],
  },
  {
    id: 'cachepo-suspenso-plantas',
    title: 'Cachepô Suspenso para Plantas',
    category: 'Decoração',
    difficulty: 'Iniciante',
    estimatedMinutes: 85,
    yarn: 'Fio de Malha Residual',
    yarnAmount: '450 g (1 rolo médio)',
    hookSize: '7,0 mm',
    finishedSize: '18 cm diâmetro x 16 cm altura (+ 50 cm alças)',
    imageUrl: plantBasketImg,
    curated: false,
    summary:
      'Suporte pendente estruturado para vasos médios de jiboia ou samambaia, com alças reforçadas que não cedem.',
    materials: [
      '1 rolo de Fio de Malha Residual (aprox. 450 g)',
      '1 agulha de crochê 7,0 mm',
      '1 argola de madeira 5 cm para pendurar e 3 marcadores',
    ],
    targetRows: 16,
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.corr, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Base circular na medida do vaso',
        rowsRange: 'Carreiras 1 a 5',
        stitchCount: '8 -> 16 -> 24 -> 32 -> 40 pb',
        instruction:
          'Faça anel mágico com 8 pontos baixos e aumente 8 pontos por carreira até chegar a 40 pontos baixos (cerca de 2 cm maior que o fundo do vaso escolhido).',
      },
      {
        number: 2,
        title: 'Subida em ponto baixo centrado',
        rowsRange: 'Carreiras 6 a 12',
        stitchCount: '7 carreiras com 40 pb centrados cada',
        instruction:
          'Suba sem aumentos pegando a alça de trás na sexta carreira e inserindo no centro do V da carreira 7 até a 12 para as paredes ficarem firmes.',
      },
      {
        number: 3,
        title: 'Três tirantes equilibrados',
        rowsRange: 'Carreiras 13 a 15',
        stitchCount: '3 cordões reforçados espaçados a cada 13–14 pontos',
        instruction:
          'Divida os 40 pontos da borda em três partes com marcadores (13, 13 e 14 pontos) e suba três cordões de 35 correntinhas bem tensionadas reforçadas com volta em ponto baixíssimo.',
      },
      {
        number: 4,
        title: 'União na argola de madeira',
        rowsRange: 'Carreira 16',
        stitchCount: '3 alças presas com amarração firme',
        instruction:
          'Passe os três tirantes pela argola superior, confira o nivelamento pendurando o vaso e envolva a junção com voltas firmes do próprio fio.',
      },
    ],
  },
  {
    id: 'capa-almofada-ponto-bolha',
    title: 'Capa de Almofada Ponto Bolha',
    category: 'Decoração',
    difficulty: 'Intermediário',
    estimatedMinutes: 210,
    yarn: 'Barroco Natural e Maxcolor',
    yarnAmount: '400 g cru + 200 g ocre',
    hookSize: '4,0 mm',
    finishedSize: '43 x 43 cm (veste refil 45 x 45 cm)',
    imageUrl: cushionDecorImg,
    curated: true,
    summary:
      'Capa de almofada 43 x 43 cm com textura geométrica em ponto bolha ocre sobre base cru macia e fechamento traseiro com botões.',
    materials: [
      '1 novelo Barroco Natural 400 g cru nº 6',
      '1 novelo Barroco Maxcolor 200 g ocre nº 6',
      '1 agulha 4,0 mm e 3 botões de 20 mm para o verso',
    ],
    targetRows: 36,
    needsTechnicalReview: true,
    reviewNote: 'Amostra varia conforme tensão; confira se 63 pontos atingem 43 cm de largura antes de subir.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pb, GLOSSARY_BASE.puff, GLOSSARY_BASE.pa],
    steps: [
      {
        number: 1,
        title: 'Painel frontal em ponto baixo',
        rowsRange: 'Carreiras 1 a 10',
        stitchCount: '63 pontos baixos por carreira',
        instruction:
          'Inicie com 64 correntinhas no fio cru, volte na segunda correntinha formando 63 pontos baixos e trabalhe dez carreiras de ida e volta mantendo exatamente 63 pontos.',
      },
      {
        number: 2,
        title: 'Faixas de ponto bolha em ocre',
        rowsRange: 'Carreiras 11 a 24',
        stitchCount: '63 pontos por carreira (15 bolhas por faixa ocre)',
        instruction:
          'Alterne carreiras pelo avesso em ocre formando bolhas de 5 laçadas altas a cada quatro pontos (15 bolhas separadas por 3 pontos baixos), intercaladas com três carreiras de ponto baixo em cru.',
      },
      {
        number: 3,
        title: 'Painel traseiro com trespasse',
        rowsRange: 'Carreiras 25 a 33',
        stitchCount: '2 abas com 63 pontos altos de largura cada',
        instruction:
          'Faça a parte de trás em duas abas sobrepostas de ponto alto (uma com 26 cm e outra com 22 cm) abrindo três casas com duas correntinhas na aba superior para os botões.',
      },
      {
        number: 4,
        title: 'Fechamento das bordas',
        rowsRange: 'Carreiras 34 a 36',
        stitchCount: '1 carreira de pb ao redor (3 pb em cada quina)',
        instruction:
          'Una frente e verso pelo direito com uma carreira contínua de ponto baixo ao redor dos quatro lados (fazendo 3 pontos baixos em cada canto) e pregue os botões na aba interna.',
      },
    ],
  },
  {
    id: 'chapeu-bucket-algodao-salvia',
    title: 'Chapéu Bucket Algodão Sálvia',
    category: 'Acessórios',
    difficulty: 'Iniciante',
    estimatedMinutes: 140,
    yarn: 'Fio Barroco nº 4',
    yarnAmount: '150 g sálvia + 150 g cru',
    hookSize: '3,5 mm',
    finishedSize: 'Circunferência 56–58 cm (adulto P/M)',
    imageUrl: bucketHatImg,
    curated: false,
    summary:
      'Chapéu bucket listrado em verde sálvia e cru com aba levemente estruturada que protege do sol sem pesar.',
    materials: [
      '1 novelo Barroco nº 4 verde sálvia (200 g)',
      '1 novelo Barroco nº 4 cru (200 g)',
      '1 agulha 3,5 mm e 1 marcador de ponto',
    ],
    targetRows: 24,
    verifiedChartType: 'circular_12pa',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pa, GLOSSARY_BASE.aum, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Coroa plana do chapéu',
        rowsRange: 'Carreiras 1 a 7',
        stitchCount: '12 -> 24 -> 36 -> 48 -> 60 -> 72 -> 84 pa',
        instruction:
          'Com anel mágico e 12 pontos altos, aumente 12 pontos por carreira até atingir 84 pontos altos (cerca de 17 cm de diâmetro para tamanho adulto).',
      },
      {
        number: 2,
        title: 'Lateral reta com listras',
        rowsRange: 'Carreiras 8 a 17',
        stitchCount: '10 carreiras retas com 84 pontos altos cada',
        instruction:
          'Trabalhe sem aumentos mantendo 84 pontos por volta, alternando duas carreiras em cru e duas em verde sálvia até atingir 9 cm de altura lateral.',
      },
      {
        number: 3,
        title: 'Abertura inclinada da aba',
        rowsRange: 'Carreiras 18 a 22',
        stitchCount: '84 -> 96 -> 96 -> 108 -> 108 -> 120 pa',
        instruction:
          'Pegue na alça da frente na carreira 18 fazendo um aumento a cada sete pontos altos (96 pontos). Faça a carreira 19 reta, aumente mais 12 pontos na carreira 20 (108 pontos), siga reta na 21 e feche a 22 com 120 pontos.',
      },
      {
        number: 4,
        title: 'Borda firme da aba',
        rowsRange: 'Carreiras 23 e 24',
        stitchCount: '2 voltas com 120 pontos baixos cada',
        instruction:
          'Finalize com duas carreiras de ponto baixo bem firme em verde sálvia mantendo os 120 pontos para a aba não perder o caimento com o vento.',
      },
    ],
  },
  {
    id: 'manta-conchinha-bebe',
    title: 'Manta Conchinha para Bebê',
    category: 'Infantil',
    difficulty: 'Iniciante',
    estimatedMinutes: 300,
    yarn: 'Fio Anne',
    yarnAmount: '500 g creme + 100 g sálvia',
    hookSize: '2,5 mm',
    finishedSize: '90 x 110 cm',
    imageUrl: babyBlanketImg,
    curated: true,
    summary:
      'Manta de 90 x 110 cm em ponto concha macio, antialérgico e respirável, com listras suaves em creme e sálvia.',
    materials: [
      '3 novelos de Fio Anne 500 m cor creme (ou 4 de 147 g)',
      '1 novelo de Fio Anne cor verde sálvia',
      '1 agulha de crochê 2,5 mm e fita métrica',
    ],
    targetRows: 48,
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Cordão múltiplo de conchas',
        rowsRange: 'Base inicial',
        stitchCount: '154 correntinhas (múltiplo de 6 + 4)',
        instruction:
          'Faça 154 correntinhas soltinhas (cerca de 86 cm) para garantir que todas as 25 conchas fechem simétricas nos dois cantos.',
      },
      {
        number: 2,
        title: 'Trama em ponto concha',
        rowsRange: 'Carreiras 1 a 34',
        stitchCount: '25 conchas completas por carreira',
        instruction:
          'Pule dois pontos, faça cinco pontos altos no mesmo ponto, pule dois e prenda com ponto baixo. Alterne blocos de seis carreiras em creme com duas carreiras em sálvia.',
      },
      {
        number: 3,
        title: 'Nivelamento das laterais',
        rowsRange: 'Carreiras 35 a 44',
        stitchCount: '25 conchas + 2 meias conchas nas bordas',
        instruction:
          'Mantenha a contagem fixa de 25 conchas centrais por carreira, terminando sempre com meia concha (3 pontos altos) nas duas extremidades para as laterais permanecerem retas.',
      },
      {
        number: 4,
        title: 'Barrado delicado ao redor',
        rowsRange: 'Carreiras 45 a 48',
        stitchCount: '4 voltas contínuas de acabamento ao redor',
        instruction:
          'Contorne os quatro lados com uma base uniforme de pontos baixos e finalize com picos de 3 correntinhas nos cantos e conchinhas curtas.',
      },
    ],
  },
  {
    id: 'saia-pareo-vazada-franjas',
    title: 'Saia Pareô Vazada com Franjas',
    category: 'Moda Praia',
    difficulty: 'Intermediário',
    estimatedMinutes: 290,
    yarn: 'Fio Anne',
    yarnAmount: '295 g (2 novelos de 147 g)',
    hookSize: '2,5 mm',
    finishedSize: 'Largura 105 cm x altura 45 cm (ajustável P ao G)',
    imageUrl: beachSkirtImg,
    curated: false,
    summary:
      'Saia envelope ajustável na cintura com trama telada leve, caimento fluido e franjas na barra para saída de praia.',
    materials: [
      '2 novelos de Fio Anne cor areia (147 g cada)',
      '1 agulha de crochê 2,5 mm',
      'Tesoura e régua de 25 cm para cortar franjas iguais',
    ],
    targetRows: 36,
    needsTechnicalReview: true,
    reviewNote: 'Medida do cós deve ser ajustada sobre o próprio quadril antes de iniciar a rede.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Cós reto na largura do quadril',
        rowsRange: 'Carreiras 1 a 4',
        stitchCount: '185 a 215 pontos altos conforme quadril',
        instruction:
          'Faça um cordão de correntinhas múltiplo de 5 que envolva seu quadril com 15 cm extras para o transpasse e teça quatro carreiras fechadas de ponto alto.',
      },
      {
        number: 2,
        title: 'Corpo em rede leve',
        rowsRange: 'Carreiras 5 a 26',
        stitchCount: '37 a 43 arcos de 5 correntinhas por carreira',
        instruction:
          'Trabalhe arcos de cinco correntinhas presos com ponto baixo no centro do arco anterior, mantendo a mesma quantidade de arcos nas 22 carreiras seguintes.',
      },
      {
        number: 3,
        title: 'Cordões laterais de amarração',
        rowsRange: 'Carreiras 27 a 32',
        stitchCount: '2 cordões de 120 correntinhas reforçados',
        instruction:
          'Nos dois extremos do cós superior, trabalhe cordões firmes de 120 correntinhas (aprox. 65 cm) voltando em ponto baixíssimo para não ceder ao amarrar.',
      },
      {
        number: 4,
        title: 'Aplicação das franjas na barra',
        rowsRange: 'Carreiras 33 a 36',
        stitchCount: '3 fios dobrados por arco da barra',
        instruction:
          'Corte tiras de 24 cm de comprimento, agrupe de três em três fios, dobre ao meio e prenda com nó de laçada em cada arco da última carreira.',
      },
    ],
  },
  {
    id: 'sapatinho-bebe-cano-dobrado',
    title: 'Sapatinho de Bebê Cano Dobrado',
    category: 'Infantil',
    difficulty: 'Intermediário',
    estimatedMinutes: 105,
    yarn: 'Fio Mais Bebê',
    yarnAmount: '80 g branco + 30 g sálvia',
    hookSize: '2,5 mm',
    finishedSize: 'Sola 9,5 cm (0 a 3 meses)',
    imageUrl: babyBootiesImg,
    curated: false,
    summary:
      'Par de sapatinhos macios de 0 a 3 meses com solinha anatômica, cano dobrado em verde sálvia e cordão de amarrar.',
    materials: [
      '1 novelo Mais Bebê 100 g branco e 30 g cor sálvia',
      '1 agulha de crochê 2,5 mm',
      '1 agulha de tapeçaria sem ponta',
    ],
    targetRows: 18,
    verifiedChartType: 'oval_base',
    needsTechnicalReview: true,
    reviewNote: 'Confira a medida da sola (9,5 cm para RN a 3 meses) ao terminar a carreira 4.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pb, GLOSSARY_BASE.mpa, GLOSSARY_BASE.pa, GLOSSARY_BASE.dim],
    steps: [
      {
        number: 1,
        title: 'Solinha oval de 9,5 cm',
        rowsRange: 'Carreiras 1 a 4',
        stitchCount: '28 -> 36 -> 44 -> 48 pontos ao redor',
        instruction:
          'Comece com 11 correntinhas, trabalhe metade em ponto baixo e metade em ponto alto, fazendo aumentos nas pontas por quatro carreiras até fechar 48 pontos ao redor.',
      },
      {
        number: 2,
        title: 'Subida do peito do pé',
        rowsRange: 'Carreiras 5 a 9',
        stitchCount: '48 -> 38 -> 30 -> 26 pontos',
        instruction:
          'Suba 1 volta pegando na alça de trás sem aumentos (48 pontos) e nas carreiras 7 a 9 faça diminuições duplas centralizadas apenas na ponta dianteira até restarem 26 pontos.',
      },
      {
        number: 3,
        title: 'Passa-fita e cano dobrado',
        rowsRange: 'Carreiras 10 a 16',
        stitchCount: '26 pontos ao redor do tornozelo',
        instruction:
          'Faça uma carreira de passa-fita (1 ponto alto, 1 correntinha, pula 1) em branco e depois suba seis carreiras em verde sálvia em ponto alto para dobrar para fora.',
      },
      {
        number: 4,
        title: 'Cordão com ponteiras',
        rowsRange: 'Carreiras 17 e 18',
        stitchCount: '2 cordões de 80 correntinhas cada',
        instruction:
          'Faça dois cordões de 80 correntinhas, passe pelos furinhos do passa-fita de cada pé e dê nós firmes nas duas pontas para não desfiar.',
      },
    ],
  },
  {
    id: 'sousplat-mesa-posta-borda-verde',
    title: 'Sousplat Mesa Posta Borda Verde',
    category: 'Cama, Mesa e Banho',
    difficulty: 'Iniciante',
    estimatedMinutes: 75,
    yarn: 'Barroco Maxcolor nº 6',
    yarnAmount: '160 g cru + 35 g verde por peça',
    hookSize: '3,5 mm',
    finishedSize: '38 cm de diâmetro',
    imageUrl: sousplatTableImg,
    curated: true,
    summary:
      'Peça rápida e econômica em ponto pipoca discreto com acabamento contrastante, campeã de encomendas para jogos de jantar.',
    materials: [
      '1 novelo Barroco Maxcolor nº 6 cru 400 g (rende 2 peças e meia)',
      '1 novelo Barroco nº 6 verde folha 200 g (sobra para 5 peças)',
      '1 agulha de crochê 3,5 mm e tesoura',
    ],
    targetRows: 12,
    verifiedChartType: 'circular_12pa',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pa, GLOSSARY_BASE.aum, GLOSSARY_BASE.corr, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Centro fechado em pontos altos',
        rowsRange: 'Carreiras 1 a 5',
        stitchCount: '12 -> 24 -> 36 -> 48 -> 60 pa',
        instruction:
          'No anel mágico trabalhe 12 pontos altos e aumente 12 pontos por carreira até a quinta volta, fechando com exatamente 60 pontos altos.',
      },
      {
        number: 2,
        title: 'Abertura com correntinhas',
        rowsRange: 'Carreiras 6 a 9',
        stitchCount: '72 -> 84 -> 96 -> 108 pontos/espaços',
        instruction:
          'Alterne blocos de dois pontos altos com uma correntinha mantendo a progressão circular plana (+12 pontos por volta) até alcançar cerca de 32 cm de diâmetro.',
      },
      {
        number: 3,
        title: 'Borda contrastante em verde',
        rowsRange: 'Carreiras 10 e 11',
        stitchCount: '120 -> 132 pontos',
        instruction:
          'Troque para o verde folha e faça uma carreira de pontos altos (120 pontos) e uma de ponto baixo pegando no centro dos pontos para dar firmeza ao aro.',
      },
      {
        number: 4,
        title: 'Acabamento em leques baixos',
        rowsRange: 'Carreira 12',
        stitchCount: '33 mini leques de 3 pa ao redor',
        instruction:
          'Contorne toda a volta com mini leques de 3 pontos altos presos com ponto baixo a cada 3 pontos, atingindo 38 cm finais.',
      },
    ],
  },
  {
    id: 'sueter-listrado-ponto-relevo',
    title: 'Suéter Listrado Ponto Relevo',
    category: 'Vestuário',
    difficulty: 'Intermediário',
    estimatedMinutes: 480,
    yarn: 'Fio Mollet ou Urbano',
    yarnAmount: '400 g aveia + 200 g verde oliva',
    hookSize: '4,5 mm',
    finishedSize: 'Tamanho M (54 cm largura x 60 cm altura)',
    imageUrl: sweaterPulloverImg,
    curated: false,
    summary:
      'Blusão confortável com listras em aveia e oliva, barra canelada e modelagem soltinha para dias frescos.',
    materials: [
      '4 novelos Fio Mollet 100 g cor aveia e 2 novelos cor verde oliva',
      '1 agulha de crochê 4,5 mm',
      '4 marcadores de ponto e agulha de tapeçaria',
    ],
    targetRows: 48,
    needsTechnicalReview: true,
    reviewNote: 'Peça de vestuário por painéis; faça amostra 10x10 cm antes para confirmar medidas P/M/G.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.mpa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pa, GLOSSARY_BASE.dim],
    steps: [
      {
        number: 1,
        title: 'Painéis frente e costas',
        rowsRange: 'Carreiras 1 a 24',
        stitchCount: '68 meios pontos altos por carreira (54 cm)',
        instruction:
          'Teça dois retângulos com 69 correntinhas (68 meios pontos altos por carreira) alternando listras de quatro carreiras em aveia e oliva sempre na alça de trás.',
      },
      {
        number: 2,
        title: 'Decote redondo da frente',
        rowsRange: 'Carreiras 25 a 30',
        stitchCount: '2 ombros com 22 pontos cada (24 pontos livres no centro)',
        instruction:
          'Nas seis carreiras finais da frente, divida os 68 pontos deixando os 24 centrais para o decote e suba apenas os 22 pontos de cada ombro separadamente.',
      },
      {
        number: 3,
        title: 'Mangas modeladas',
        rowsRange: 'Carreiras 31 a 40',
        stitchCount: '44 -> 32 meios pontos altos até o punho',
        instruction:
          'Costure os 22 pontos de cada ombro, levante 44 pontos ao redor da cava e diminua 2 pontos a cada quatro carreiras descendo até restarem 32 pontos no punho.',
      },
      {
        number: 4,
        title: 'Fechamento das laterais',
        rowsRange: 'Carreiras 41 a 44',
        stitchCount: 'Costura contínua da barra até o punho',
        instruction:
          'Una frente, costas e parte inferior das mangas pelo avesso com pontos baixos ou costura invisível de tapeçaria alinhando as listras.',
      },
      {
        number: 5,
        title: 'Gola e punhos em barra',
        rowsRange: 'Carreiras 45 a 48',
        stitchCount: '4 voltas em barra 1x1 na gola, punhos e barra',
        instruction:
          'Trabalhe quatro voltas em ponto alto relevo alternado (um pela frente, um por trás) ao redor da gola, dos dois punhos e da barra inferior.',
      },
    ],
  },
  {
    id: 'tapete-oval-bicolor-terracota',
    title: 'Tapete Oval Bicolor Terracota',
    category: 'Tapetes',
    difficulty: 'Iniciante',
    estimatedMinutes: 180,
    yarn: 'Barbante nº 6',
    yarnAmount: '450 g cru + 350 g terracota',
    hookSize: '3,5 mm',
    finishedSize: '95 x 60 cm',
    imageUrl: ovalRugImg,
    curated: true,
    summary:
      'Tapete oval de 95 x 60 cm em pontos baixos e altos alternados com faixas terracota e cru que assentam bem no piso.',
    materials: [
      '1 cone Barbante nº 6 cru (600 g) e 1 cone Barbante nº 6 terracota (600 g)',
      '1 agulha de crochê 3,5 mm',
      'Agulha de tapeçaria e tesoura',
    ],
    targetRows: 20,
    verifiedChartType: 'oval_base',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.aum, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Cordão central da base oval',
        rowsRange: 'Carreiras 1 a 4',
        stitchCount: '10 blocos retos por lado + 6 hélices em cada curva',
        instruction:
          'Faça 42 correntinhas em cru, trabalhe 10 blocos de três pontos altos separados por 1 correntinha em cada lado reto e 6 hélices de 2 pontos altos com aumento em cada ponta oval.',
      },
      {
        number: 2,
        title: 'Corpo em blocos e elos',
        rowsRange: 'Carreiras 5 a 11',
        stitchCount: '+1 ponto alto em cada uma das 12 hélices por volta',
        instruction:
          'Siga as laterais retas mantendo sempre 10 blocos e aumente 1 ponto dentro de cada hélice nas duas pontas ovais (12 aumentos no total por carreira).',
      },
      {
        number: 3,
        title: 'Faixa larga em terracota',
        rowsRange: 'Carreiras 12 a 15',
        stitchCount: '4 voltas fechadas mantendo +12 aumentos nas curvas',
        instruction:
          'Troque para o barbante terracota e trabalhe quatro carreiras fechadas de ponto alto para criar uma moldura marcante ao redor do centro cru.',
      },
      {
        number: 4,
        title: 'Retorno em cru para contraste',
        rowsRange: 'Carreiras 16 e 17',
        stitchCount: '2 voltas alternando blocos e arcos de 3 corr',
        instruction:
          'Faça duas voltas em cru alternando correntinhas de base em quantidade múltipla de 4 para preparar o encaixe perfeito do bico.',
      },
      {
        number: 5,
        title: 'Bico tombadinho firme',
        rowsRange: 'Carreiras 18 a 20',
        stitchCount: 'Contorno completo em bico tombadinho terracota',
        instruction:
          'Finalize com bico de quatro pontos altos inclinados presos com ponto baixo em terracota e esconda todas as pontas pelo avesso.',
      },
    ],
  },
  {
    id: 'top-frente-unica-verao',
    title: 'Top Frente Única Verão',
    category: 'Moda Praia',
    difficulty: 'Intermediário',
    estimatedMinutes: 135,
    yarn: 'Fio Anne',
    yarnAmount: '147 g (1 novelo)',
    hookSize: '2,5 mm',
    finishedSize: 'Tamanho P/M (bojo 15 cm altura)',
    imageUrl: beachTopImg,
    curated: false,
    summary:
      'Top frente única fresco em algodão mercerizado com bojos anatômicos, barra rendada e cordões ajustáveis.',
    materials: [
      '1 novelo Fio Anne 147 g cor areia ou branco',
      '1 agulha de crochê 2,5 mm',
      '1 par de bojos de espuma (opcional, para costurar)',
    ],
    targetRows: 24,
    needsTechnicalReview: true,
    reviewNote: 'Tamanho dos bojos varia por numeração (P/M/G); meça direto sobre um sutiã de referência.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Dois bojos triangulares',
        rowsRange: 'Carreiras 1 a 12',
        stitchCount: 'Base 15 corr · +4 pontos altos no topo por carreira',
        instruction:
          'Comece cada bojo com 15 correntinhas, trabalhe 13 pontos altos até o topo, coloque leque central (2 pa, 2 corr, 2 pa) na ponta e desça 13 pontos altos; repita por 12 carreiras.',
      },
      {
        number: 2,
        title: 'União inferior dos bojos',
        rowsRange: 'Carreiras 13 a 16',
        stitchCount: 'Largura dos 2 bojos + 30 correntinhas laterais cada lado',
        instruction:
          'Una os dois bojos pela base com uma carreira contínua de ponto alto estendendo 30 correntinhas para cada lateral para fechar melhor as costas.',
      },
      {
        number: 3,
        title: 'Barra vazada sob o busto',
        rowsRange: 'Carreiras 17 a 21',
        stitchCount: '5 carreiras em ponto leque (múltiplo de 6)',
        instruction:
          'Trabalhe cinco carreiras em ponto leque vazado na parte inferior para alongar a peça e dar caimento firme sob o busto.',
      },
      {
        number: 4,
        title: 'Alças de pescoço e costas',
        rowsRange: 'Carreiras 22 a 24',
        stitchCount: '2 alças de pescoço (90 corr) + 2 faixas de costas',
        instruction:
          'Suba cordões firmes de ponto baixíssimo sobre correntinhas no topo dos dois bojos e nas pontas das costas para amarrar confortavelmente.',
      },
    ],
  },
  {
    id: 'bandeja-redonda-base-firme',
    title: 'Bandeja Redonda Base Firme',
    category: 'Decoração',
    difficulty: 'Intermediário',
    estimatedMinutes: 110,
    yarn: 'Fio Náutico 5mm',
    yarnAmount: '300 g (1 rolo + sobra)',
    hookSize: '5,0 mm',
    finishedSize: '30 cm diâmetro x 7 cm altura',
    imageUrl: roundTrayImg,
    curated: false,
    summary:
      'Bandeja organizadora com alças laterais embutidas, ideal para cantinho do café, lavabo ou mesa lateral.',
    materials: [
      '2 rolos de Fio Náutico 5 mm (usa aprox. 300 g)',
      '1 agulha de crochê 5,0 mm',
      'Isqueiro para selar pontas e 2 marcadores de ponto',
    ],
    targetRows: 14,
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.pbx, GLOSSARY_BASE.corr],
    steps: [
      {
        number: 1,
        title: 'Fundo plano bem apertado',
        rowsRange: 'Carreiras 1 a 8',
        stitchCount: '6 -> 12 -> 18 -> 24 -> 30 -> 36 -> 42 -> 48 -> 54 pb',
        instruction:
          'Trabalhe disco em ponto baixo centrado começando com 6 pontos no anel mágico e aumentando 6 pontos por carreira até completar 54 pontos baixos (cerca de 30 cm).',
      },
      {
        number: 2,
        title: 'Quina marcada da parede',
        rowsRange: 'Carreira 9',
        stitchCount: '54 pontos baixos na alça de trás + elo posterior',
        instruction:
          'Contorne toda a base em ponto baixíssimo e suba a carreira 9 com 54 pontos baixos pegando na alça de trás e no terceiro elo posterior para formar borda firme.',
      },
      {
        number: 3,
        title: 'Parede baixa com alças abertas',
        rowsRange: 'Carreiras 10 a 13',
        stitchCount: '54 pontos/espaços (2 aberturas opostas de 8 corr)',
        instruction:
          'Suba três carreiras retas de 54 pontos baixos centrados e na quarta carreira pule 8 pontos fazendo 8 correntinhas em dois lados exatamente opostos para abrir as alças.',
      },
      {
        number: 4,
        title: 'Acabamento reforçado',
        rowsRange: 'Carreira 14',
        stitchCount: '54 pontos em ponto baixíssimo firme',
        instruction:
          'Cubra os arcos das alças com 10 pontos baixos e contorne toda a borda com ponto baixíssimo firme, selando as pontas pelo avesso.',
      },
    ],
  },
  {
    id: 'barrado-rendado-pano-prato',
    title: 'Barrado Rendado para Pano de Prato',
    category: 'Cama, Mesa e Banho',
    difficulty: 'Intermediário',
    estimatedMinutes: 90,
    yarn: 'Fio Cléa 1000',
    yarnAmount: '45 g (1/3 de novelo)',
    hookSize: '1,75 mm',
    finishedSize: '45 cm largura x 8 cm altura do barrado',
    imageUrl: towelEdgingImg,
    curated: false,
    summary:
      'Bico tradicional de crochê aplicado direto na bainha do pano de copa com arcos, leques e picos bem alinhados.',
    materials: [
      '1 novelo de Fio Cléa 1000 (151 g — rende até 3 panos)',
      '1 agulha fina 1,75 mm (para furar a bainha)',
      '1 pano de prato de algodão liso (45 cm de largura)',
    ],
    targetRows: 8,
    needsTechnicalReview: true,
    reviewNote: 'Ajuste o caseado inicial para fechar múltiplo exato de 4 espaços + 1 na bainha do seu pano.',
    stitchGlossary: [GLOSSARY_BASE.pb, GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Caseado uniforme na bainha',
        rowsRange: 'Carreiras 1 e 2',
        stitchCount: '41 ou 45 espaços (múltiplo de 4 + 1)',
        instruction:
          'Perfure a barra do tecido a cada 1 cm fazendo pontos baixos alongados separados por duas correntinhas, totalizando número múltiplo de 4 + 1 espaços (ex: 41 espaços).',
      },
      {
        number: 2,
        title: 'Base de arcos',
        rowsRange: 'Carreiras 3 a 5',
        stitchCount: '10 arcos centrais + blocos de 4 pa',
        instruction:
          'Trabalhe arcos de cinco correntinhas alternados com blocos de quatro pontos altos nos intervalos marcados para estruturar a renda.',
      },
      {
        number: 3,
        title: 'Leques e picos finais',
        rowsRange: 'Carreiras 6 a 8',
        stitchCount: '10 leques finais com 3 picos cada',
        instruction:
          'Finalize cada motivo com um leque de seis pontos altos coroados com três picos de três correntinhas cada, arrematando com agulha fina.',
      },
    ],
  },
  {
    id: 'blusa-leve-ponto-grade',
    title: 'Blusa Leve Ponto Grade',
    category: 'Vestuário',
    difficulty: 'Iniciante',
    estimatedMinutes: 260,
    yarn: 'Fio Charme',
    yarnAmount: '300 g (2 novelos de 150 g)',
    hookSize: '3,0 mm',
    finishedSize: 'Tamanho M (52 cm largura x 55 cm altura)',
    imageUrl: gridBlouseImg,
    curated: false,
    summary:
      'Blusa fresca e soltinha feita em duas partes retas sem modelagem complicada, ideal para o primeiro vestuário.',
    materials: [
      '2 novelos de Fio Charme 150 g na cor desejada',
      '1 agulha de crochê 3,0 mm',
      'Fita métrica e agulha de tapeçaria',
    ],
    targetRows: 34,
    verifiedChartType: 'mesh_grid',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Dois retângulos iguais',
        rowsRange: 'Carreiras 1 a 24',
        stitchCount: '89 pontos (44 quadradinhos de grade por carreira)',
        instruction:
          'Faça dois retângulos idênticos iniciando com 91 correntinhas (89 pontos de base) alternando uma carreira fechada de ponto alto e uma carreira em ponto grade (1 ponto alto, 1 correntinha, pula 1).',
      },
      {
        number: 2,
        title: 'União dos ombros e decote canoa',
        rowsRange: 'Carreiras 25 a 27',
        stitchCount: '22 pontos costurados em cada ombro (45 pontos livres no decote)',
        instruction:
          'Costure apenas 12 cm (cerca de 22 pontos) de cada ombro deixando os 45 pontos centrais livres para o decote canoa confortável.',
      },
      {
        number: 3,
        title: 'Costura lateral deixando cavas',
        rowsRange: 'Carreiras 28 a 31',
        stitchCount: 'Costura lateral deixando 20 cm livres no topo',
        instruction:
          'Feche as laterais de baixo para cima com ponto baixo pelo avesso deixando 20 cm livres no topo para passagem confortável dos braços.',
      },
      {
        number: 4,
        title: 'Acabamento das bordas',
        rowsRange: 'Carreiras 32 a 34',
        stitchCount: '1 volta completa de pb em cavas, decote e barra',
        instruction:
          'Passe uma carreira de ponto baixo ao redor das cavas, decote e barra inferior para assentar a trama sem repuxar.',
      },
    ],
  },
  {
    id: 'casaquinho-top-down-bebe',
    title: 'Casaquinho Top-Down Bebê',
    category: 'Infantil',
    difficulty: 'Intermediário',
    estimatedMinutes: 220,
    yarn: 'Fio Mais Bebê',
    yarnAmount: '160 g (2 novelos de 100 g)',
    hookSize: '2,5 mm',
    finishedSize: 'Recém-nascido a 3 meses (26 cm largura x 28 cm altura)',
    imageUrl: babyCardiganImg,
    curated: false,
    summary:
      'Casaquinho feito em peça única de cima para baixo sem costuras laterais, super macio para recém-nascido.',
    materials: [
      '2 novelos Mais Bebê 100 g antialérgico',
      '1 agulha de crochê 2,5 mm e 4 marcadores de ponto',
      '4 botões delicados de madrepérola de 12 mm',
    ],
    targetRows: 30,
    needsTechnicalReview: true,
    reviewNote: 'Pala top-down clássica; cheque a largura das axilas sobre um body tamanho P antes de unir as cavas.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.aum, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Pala retangular pelo decote',
        rowsRange: 'Carreiras 1 a 10',
        stitchCount: '64 pontos divididos: 10 frente · 12 manga · 20 costas · 12 manga · 10 frente',
        instruction:
          'Comece com 66 correntinhas dividindo frente, mangas e costas com marcadores nos 4 cantos, trabalhando leques de aumento (2 pa, 2 corr, 2 pa) em cada canto por 10 carreiras.',
      },
      {
        number: 2,
        title: 'Separação das cavas e corpo',
        rowsRange: 'Carreiras 11 a 21',
        stitchCount: 'Aprox. 84 pontos no corpo após unir axilas',
        instruction:
          'Na carreira 11 una os cantos pulando os pontos das duas mangas (adicione 4 correntinhas sob cada axila) e siga descendo apenas o corpo por 11 carreiras retas de ponto alto.',
      },
      {
        number: 3,
        title: 'Mangas e barra de botões',
        rowsRange: 'Carreiras 22 a 30',
        stitchCount: '32 pontos em cada manga · 4 casas de botão',
        instruction:
          'Teça as duas mangas em círculo a partir das cavas por 9 carreiras e contorne toda a abertura frontal com duas carreiras de ponto baixo abrindo quatro casas de botão.',
      },
    ],
  },
  {
    id: 'cesto-organizador-fio-malha',
    title: 'Cesto Organizador Fio de Malha',
    category: 'Decoração',
    difficulty: 'Iniciante',
    estimatedMinutes: 65,
    yarn: 'Fio de Malha Premium',
    yarnAmount: '380 g (1 rolo de 140 m)',
    hookSize: '6,5 mm',
    finishedSize: '18 cm diâmetro x 14 cm altura',
    imageUrl: meshBasketImg,
    curated: false,
    summary:
      'Cesto estruturado e rápido para organizar novelos, agulhas ou itens do banheiro em menos de duas horas.',
    materials: [
      '1 rolo de Fio de Malha Premium sem emendas (aprox. 400 g)',
      '1 agulha de crochê 6,5 mm',
      '1 agulha de tapeçaria grossa',
    ],
    targetRows: 12,
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Base firme de 18 cm',
        rowsRange: 'Carreiras 1 a 5',
        stitchCount: '7 -> 14 -> 21 -> 28 -> 35 pb',
        instruction:
          'Faça anel mágico com 7 pontos baixos e aumente 7 pontos em cada carreira até completar 35 pontos na quinta volta, fechando invisivelmente.',
      },
      {
        number: 2,
        title: 'Subida reta das paredes',
        rowsRange: 'Carreiras 6 a 10',
        stitchCount: '5 carreiras com 35 pb centrados cada',
        instruction:
          'Suba sem aumentos (35 pontos por carreira) usando ponto baixo centrado para a parede do cesto ficar reta e firme mesmo sem apoio.',
      },
      {
        number: 3,
        title: 'Borda superior em baixíssimo',
        rowsRange: 'Carreiras 11 e 12',
        stitchCount: '35 pontos baixíssimos de acabamento',
        instruction:
          'Faça mais uma carreira reta e contorne toda a boca do cesto com 35 pontos baixíssimos soltinhos pegando por fora, escondendo a ponta por dentro dos pontos.',
      },
    ],
  },
  {
    id: 'coelhinho-orelhas-longas',
    title: 'Coelhinho Orelhas Longas',
    category: 'Amigurumis',
    difficulty: 'Avançado',
    estimatedMinutes: 310,
    yarn: 'Fio Amigurumi',
    yarnAmount: '125 g linho + 20 g rosa antigo',
    hookSize: '2,2 mm',
    finishedSize: '26 cm de altura sentado (+ 15 cm orelhas)',
    imageUrl: amigurumiBunnyImg,
    curated: false,
    summary:
      'Coelhinho articulado de 26 cm com orelhas caídas compridas e focinho delicado em ponto baixo fechado.',
    materials: [
      '1 novelo Amigurumi 125 g cor Linho e 20 g cor Rosa Antigo',
      '1 agulha de crochê 2,2 mm e 1 par de olhos com trava 9 mm',
      '130 g de fibra siliconada e agulha de boneca longa',
    ],
    targetRows: 36,
    needsTechnicalReview: true,
    reviewNote: 'Modelagem em espiral com preenchimento firme; mantenha ponto bem fechado para não aparecer fibra.',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.dim],
    steps: [
      {
        number: 1,
        title: 'Cabeça ovalada',
        rowsRange: 'Carreiras 1 a 14',
        stitchCount: '6 -> 48 pb no centro -> fechamento 18 pb',
        instruction:
          'Trabalhe em espiral justa até 48 pontos baixos (carreira 8), mantenha 4 carreiras retas, posicione os olhos entre as carreiras 9 e 10 e diminua até 18 pontos enchendo com fibra.',
      },
      {
        number: 2,
        title: 'Tronco alongado',
        rowsRange: 'Carreiras 15 a 22',
        stitchCount: '18 -> 42 pb na base -> 18 pb no pescoço',
        instruction:
          'Modele o corpo em forma de gota suave aumentando até 42 pontos baixos na base e subindo com diminuições alternadas até 18 pontos para encaixar na cabeça.',
      },
      {
        number: 3,
        title: 'Orelhas longas sem enchimento',
        rowsRange: 'Carreiras 23 a 28',
        stitchCount: '2 orelhas (6 -> 18 pb x 12 carreiras cada)',
        instruction:
          'Teça duas orelhas de 15 cm chegando a 18 pontos baixos sem enchimento, fechando a abertura com ponto baixo dobrado para caírem naturalmente ao lado do rosto.',
      },
      {
        number: 4,
        title: 'Braços e pernas compridos',
        rowsRange: 'Carreiras 29 a 33',
        stitchCount: '2 braços (12 pb) · 2 pernas (16 pb)',
        instruction:
          'Encha apenas as pontinhas das patas com pouca fibra para os braços e pernas articularem e balançarem com leveza.',
      },
      {
        number: 5,
        title: 'Bordado do focinho e montagem',
        rowsRange: 'Carreiras 34 a 36',
        stitchCount: 'Montagem final + pompom de rabinho (18 pb)',
        instruction:
          'Borde o focinho em Y com fio rosa antigo, costure as orelhas no topo lateral da cabeça e fixe o rabinho fofo na base das costas.',
      },
    ],
  },
  {
    id: 'colete-boho-ponto-abacaxi',
    title: 'Colete Boho Ponto Abacaxi',
    category: 'Vestuário',
    difficulty: 'Avançado',
    estimatedMinutes: 390,
    yarn: 'Fio Camila Fashion',
    yarnAmount: '300 g (2 novelos de 150 g)',
    hookSize: '2,25 mm',
    finishedSize: 'Tamanho M (50 cm largura x 68 cm altura)',
    imageUrl: bohoVestImg,
    curated: false,
    summary:
      'Colete aberto em algodão fino com desenho clássico de abacaxis que alonga a silhueta.',
    materials: [
      '2 novelos Camila Fashion 150 g cor cru ou areia',
      '1 agulha de crochê 2,25 mm',
      'Alfinetes inoxidáveis e toalha para bloqueio final',
    ],
    targetRows: 38,
    needsTechnicalReview: true,
    reviewNote: 'Motivo de abacaxi envolve contagem detalhada de arcos e aumentos; indicada revisão técnica de gráfico completo.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pbx],
    steps: [
      {
        number: 1,
        title: 'Base rendada e sequência de abacaxis',
        rowsRange: 'Carreiras 1 a 26',
        stitchCount: '6 motivos de abacaxi em peça aberta única',
        instruction:
          'Faça cordão múltiplo de 24 + 5 correntinhas (149 corr) e teça 26 carreiras repetindo leques de 4 pontos altos e arcos de cinco correntinhas para desenhar os seis losangos do ponto abacaxi.',
      },
      {
        number: 2,
        title: 'Divisão de cavas, ombros e bloqueio',
        rowsRange: 'Carreiras 27 a 38',
        stitchCount: '2 frentes (1,5 motivo cada) + costas (3 motivos)',
        instruction:
          'Separe frentes e costas na altura das axilas trabalhando cada parte por 12 carreiras, feche os ombros com ponto baixíssimo pelo avesso, contorne a barra com picos e bloqueie a peça úmida.',
      },
    ],
  },
  {
    id: 'ecobag-rede-algodao',
    title: 'Ecobag Rede de Algodão',
    category: 'Acessórios',
    difficulty: 'Iniciante',
    estimatedMinutes: 95,
    yarn: 'Barbante nº 4',
    yarnAmount: '200 g (1 novelo)',
    hookSize: '3,5 mm',
    finishedSize: '35 cm largura x 38 cm altura (fora alças)',
    imageUrl: meshEcobagImg,
    curated: false,
    summary:
      'Sacola dobrável super leve que cabe no bolso e estica bastante para compras do dia a dia.',
    materials: [
      '1 novelo de Barbante nº 4 cru (200 g)',
      '1 agulha de crochê 3,5 mm e 1 marcador de pontos',
      'Tesoura e agulha de tapeçaria',
    ],
    targetRows: 26,
    verifiedChartType: 'circular_12pa',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pa, GLOSSARY_BASE.corr, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Fundo redondo fechado',
        rowsRange: 'Carreiras 1 a 6',
        stitchCount: '12 -> 24 -> 36 -> 48 -> 60 -> 72 pa',
        instruction:
          'Faça um disco firme de ponto alto começando com 12 no anel mágico e aumentando 12 por volta até 72 pontos altos (cerca de 15 cm) para itens pequenos não escaparem.',
      },
      {
        number: 2,
        title: 'Corpo em rede expansível',
        rowsRange: 'Carreiras 7 a 21',
        stitchCount: '24 arcos de 5 correntinhas por volta',
        instruction:
          'Trabalhe 15 voltas contínuas de 24 arcos de cinco correntinhas presos com ponto baixo no arco da carreira abaixo (a cada 3 pontos na carreira 7).',
      },
      {
        number: 3,
        title: 'Alças largas de ombro',
        rowsRange: 'Carreiras 22 a 26',
        stitchCount: '72 pb na boca + 2 alças de 60 corr reforçadas',
        instruction:
          'Faça duas carreiras fechadas de 72 pontos baixos na boca, suba duas alças opostas de 60 correntinhas e contorne boca e alças com três carreiras seguidas de ponto baixo.',
      },
    ],
  },
  {
    id: 'gola-quentinha-ponto-pipoca',
    title: 'Gola Quentinha Ponto Pipoca',
    category: 'Acessórios',
    difficulty: 'Iniciante',
    estimatedMinutes: 120,
    yarn: 'Lã Família',
    yarnAmount: '80 g (2 novelos de 40 g)',
    hookSize: '5,0 mm',
    finishedSize: '120 cm circunferência (duas voltas) x 18 cm largura',
    imageUrl: popcornCowlImg,
    curated: false,
    summary:
      'Gola fechada macia em duas voltas no pescoço, rápida de tecer em uma tarde com dois novelos.',
    materials: [
      '2 novelos de Lã Família 40 g (80 g no total)',
      '1 agulha de crochê 5,0 mm',
      'Tesoura e agulha de tapeçaria',
    ],
    targetRows: 22,
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pbx, GLOSSARY_BASE.mpa, GLOSSARY_BASE.pb, GLOSSARY_BASE.pip],
    steps: [
      {
        number: 1,
        title: 'Cordão circular sem torcer',
        rowsRange: 'Carreiras 1 e 2',
        stitchCount: '112 pontos em círculo',
        instruction:
          'Faça 112 correntinhas bem frouxas (múltiplo de 4), una a ponta ao início cuidando para não torcer e faça uma volta completa de 112 meios pontos altos.',
      },
      {
        number: 2,
        title: 'Corpo fofo alternando texturas',
        rowsRange: 'Carreiras 3 a 18',
        stitchCount: '112 pontos por volta (28 pontos pipoca por carreira relevo)',
        instruction:
          'Alterne duas carreiras de ponto baixo pegando na alça de trás com uma carreira contendo 28 pontos pipoca espaçados a cada quatro pontos (3 pontos baixos entre cada pipoca).',
      },
      {
        number: 3,
        title: 'Acabamento macio das bordas',
        rowsRange: 'Carreiras 19 a 22',
        stitchCount: '112 pontos baixos soltos nas bordas',
        instruction:
          'Finalize a borda superior e passe uma volta na borda inferior com ponto baixo bem solto para a gola não apertar ao dobrar no pescoço.',
      },
    ],
  },
  {
    id: 'gorro-orelhinhas-bebe',
    title: 'Gorro com Orelhinhas para Bebê',
    category: 'Infantil',
    difficulty: 'Iniciante',
    estimatedMinutes: 75,
    yarn: 'Fio Cisne Super Bebê',
    yarnAmount: '55 g (1 novelo de 100 g rende quase 2 gorros)',
    hookSize: '3,0 mm',
    finishedSize: 'Recém-nascido a 3 meses (36 cm circunferência x 14 cm altura)',
    imageUrl: babyBeanieImg,
    curated: false,
    summary:
      'Touquinha leve e sem costuras que não aperta a cabecinha do bebê, com duas orelhinhas redondas aplicadas.',
    materials: [
      '1 novelo de lã infantil antialérgica 100 g (usa aprox. 55 g)',
      '1 agulha de crochê 3,0 mm',
      '1 agulha de tapeçaria e marcador de pontos',
    ],
    targetRows: 16,
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.mpa, GLOSSARY_BASE.aum, GLOSSARY_BASE.pa],
    steps: [
      {
        number: 1,
        title: 'Topo circular na medida da cabeça',
        rowsRange: 'Carreiras 1 a 6',
        stitchCount: '8 -> 16 -> 24 -> 32 -> 40 -> 48 mpa',
        instruction:
          'Trabalhe em espiral de meio ponto alto começando com 8 no anel mágico e aumentando 8 por volta até chegar a 48 pontos (cerca de 13 cm de diâmetro).',
      },
      {
        number: 2,
        title: 'Descida reta e barra confortável',
        rowsRange: 'Carreiras 7 a 13',
        stitchCount: '7 carreiras retas de 48 pontos cada',
        instruction:
          'Siga reto com 48 meios pontos altos até atingir 11 cm e finalize com três voltas em barra relevo (1 ponto alto pela frente, 1 por trás) chegando a 14 cm totais.',
      },
      {
        number: 3,
        title: 'Duas orelhinhas aplicadas',
        rowsRange: 'Carreiras 14 a 16',
        stitchCount: '2 círculos (6 -> 12 -> 18 pb cada)',
        instruction:
          'Faça dois círculos planos de três carreiras até 18 pontos baixos, dobre levemente a base de cada um e costure firmemente nos dois lados do topo.',
      },
    ],
  },
  {
    id: 'jogo-porta-copos-petalas',
    title: 'Jogo de Porta-Copos Pétalas',
    category: 'Cama, Mesa e Banho',
    difficulty: 'Iniciante',
    estimatedMinutes: 60,
    yarn: 'Fio Anne Duplo',
    yarnAmount: '85 g total para o jogo com 4 peças',
    hookSize: '3,0 mm',
    finishedSize: '11 cm de diâmetro cada porta-copo',
    imageUrl: coasterSetImg,
    curated: false,
    summary:
      'Conjunto rápido com 4 porta-copos redondos de borda rendada em pétalas, excelente para aproveitar sobras de algodão.',
    materials: [
      'Sobras de Fio Anne em duas cores (aprox. 85 g no total, trabalhado em fio duplo)',
      '1 agulha de crochê 3,0 mm',
      'Agulha de tapeçaria para esconder pontas',
    ],
    targetRows: 6,
    verifiedChartType: 'circular_12pa',
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pa, GLOSSARY_BASE.aum, GLOSSARY_BASE.corr, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Miolo redondo plano',
        rowsRange: 'Carreiras 1 a 3',
        stitchCount: '12 -> 24 -> 36 pa',
        instruction:
          'Com fio duplo, faça anel mágico com 12 pontos altos e aumente para 24 e 36 pontos altos nas duas voltas seguintes.',
      },
      {
        number: 2,
        title: 'Base das pétalas',
        rowsRange: 'Carreira 4',
        stitchCount: '12 arcos de 3 correntinhas ao redor',
        instruction:
          'Trabalhe doze arcos pequenos de três correntinhas presos com ponto baixo a cada três pontos da borda de 36 pontos.',
      },
      {
        number: 3,
        title: 'Borda em pétalas firmes',
        rowsRange: 'Carreiras 5 e 6',
        stitchCount: '12 pétalas (1 pb + 4 pa + 1 pb por arco)',
        instruction:
          'Preencha cada arco com um ponto baixo, quatro pontos altos e um ponto baixo para formar doze pétalas bem desenhadas. Repita 4 vezes para montar o jogo.',
      },
    ],
  },
  {
    id: 'kimono-saida-praia-vazado',
    title: 'Kimono Saída de Praia Vazado',
    category: 'Moda Praia',
    difficulty: 'Avançado',
    estimatedMinutes: 420,
    yarn: 'Fio Anne Brilho',
    yarnAmount: '440 g (3 novelos de 147 g)',
    hookSize: '2,5 mm',
    finishedSize: 'Tamanho único M/G (78 cm comprimento)',
    imageUrl: beachKimonoImg,
    curated: false,
    summary:
      'Peça elegante com caimento fluido em pontos quadrados rendados e franjas leves na barra.',
    materials: [
      '3 novelos Fio Anne Brilho dourado claro ou off-white (440 g)',
      '1 agulha de crochê 2,5 mm',
      'Tesoura e fita métrica',
    ],
    targetRows: 46,
    verifiedChartType: 'mesh_grid',
    needsTechnicalReview: true,
    reviewNote: 'Largura das mangas pode ser ajustada acrescentando carreiras extras antes de fechar as laterais.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pad, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Painel traseiro e frentes abertas',
        rowsRange: 'Carreiras 1 a 28',
        stitchCount: 'Costas: 32 quadradinhos · Cada frente: 14 quadradinhos',
        instruction:
          'Teça as costas (32 quadradinhos de ponto alto duplo separado por 2 corr) e dois painéis dianteiros de 14 quadradinhos por 28 carreiras para garantir fluidez.',
      },
      {
        number: 2,
        title: 'Mangas amplas estilo kimono',
        rowsRange: 'Carreiras 29 a 40',
        stitchCount: '2 mangas retas de 20 quadradinhos de volta',
        instruction:
          'Depois de fechar os ombros e as laterais até 26 cm abaixo do ombro, trabalhe 12 carreiras de mangas retas e amplas direto nas aberturas.',
      },
      {
        number: 3,
        title: 'Borda frontal e franjas',
        rowsRange: 'Carreiras 41 a 46',
        stitchCount: '3 carreiras de acabamento frontal + franjas na barra',
        instruction:
          'Contorne todo o decote e aberturas frontais com três carreiras de ponto baixo firme e aplique franjas finas apenas na barra inferior.',
      },
    ],
  },
  {
    id: 'passadeira-reta-cozinha',
    title: 'Passadeira Reta para Cozinha',
    category: 'Tapetes',
    difficulty: 'Intermediário',
    estimatedMinutes: 270,
    yarn: 'Barbante nº 8',
    yarnAmount: '1,2 kg (2 cones de 600 g)',
    hookSize: '4,5 mm',
    finishedSize: '1,35 m x 46 cm',
    imageUrl: kitchenRunnerImg,
    curated: false,
    summary:
      'Passadeira de 1,35 m bem encorpada em blocos fechados, pensada para corredor de pia ou lavanderia.',
    materials: [
      '2 cones de Barbante nº 8 (600 g cada, total 1,2 kg)',
      '1 agulha de crochê 4,5 mm',
      'Fita métrica e tesoura',
    ],
    targetRows: 44,
    verifiedChartType: 'mesh_grid',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pb, GLOSSARY_BASE.pa],
    steps: [
      {
        number: 1,
        title: 'Cordão inicial na largura da pia',
        rowsRange: 'Carreiras 1 a 4',
        stitchCount: '61 pontos de largura (múltiplo de 4 + 1)',
        instruction:
          'Faça 62 correntinhas (aprox. 46 cm de largura), volte somando 61 pontos e trabalhe quatro carreiras iniciais de ponto alto fechado bem alinhado.',
      },
      {
        number: 2,
        title: 'Corpo em blocos intercalados',
        rowsRange: 'Carreiras 5 a 34',
        stitchCount: '14 blocos de 3 pa + bordas retas de 3 pa (61 pontos)',
        instruction:
          'Alterne blocos de três pontos altos com uma correntinha mantendo 3 pontos altos fechados nas duas bordas retas por 30 carreiras até somar cerca de 1,20 m.',
      },
      {
        number: 3,
        title: 'Faixas de reforço nas pontas',
        rowsRange: 'Carreiras 35 a 40',
        stitchCount: '6 carreiras fechadas de 61 pontos altos',
        instruction:
          'Trabalhe seis carreiras finais fechadas de ponto alto para dar peso extra às extremidades e evitar que levantem ao caminhar.',
      },
      {
        number: 4,
        title: 'Moldura lateral e bico reto',
        rowsRange: 'Carreiras 41 a 44',
        stitchCount: '2 voltas de pb + leques baixos nos quatro lados',
        instruction:
          'Contorne os quatro lados com duas voltas de ponto baixo (fazendo 3 pontos em cada quina) e finalize com bico simples de leques de 4 pontos altos.',
      },
    ],
  },
  {
    id: 'polvo-mini-amigurumi-chaves',
    title: 'Polvo Mini Amigurumi para Chaves',
    category: 'Amigurumis',
    difficulty: 'Iniciante',
    estimatedMinutes: 50,
    yarn: 'Fio Amigurumi',
    yarnAmount: '25 g (sobra de novelo)',
    hookSize: '2,5 mm',
    finishedSize: '9 cm de altura total',
    imageUrl: miniOctopusImg,
    curated: false,
    summary:
      'Projeto rápido de menos de uma hora para aproveitar sobras de fios e montar kits de lembrancinhas.',
    materials: [
      '25 g de Fio Amigurumi (sobras de 1 cor principal)',
      '1 agulha de crochê 2,5 mm e 15 g de fibra siliconada',
      '1 argola de chaveiro e linha preta fina para bordar olhos',
    ],
    targetRows: 14,
    stitchGlossary: [GLOSSARY_BASE.AM, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum, GLOSSARY_BASE.dim, GLOSSARY_BASE.corr],
    steps: [
      {
        number: 1,
        title: 'Cabecinha redonda e fechamento',
        rowsRange: 'Carreiras 1 a 10',
        stitchCount: '6 -> 24 pb (4 voltas retas) -> fechamento 8 pb',
        instruction:
          'Suba do anel mágico até 24 pontos baixos (carreira 4), trabalhe quatro carreiras retas de 24 pontos, borde os olhinhos com linha preta entre as carreiras 5 e 6 e diminua até fechar com enchimento.',
      },
      {
        number: 2,
        title: 'Oito tentáculos em espiral',
        rowsRange: 'Carreiras 11 a 14',
        stitchCount: '8 tentáculos (20 corr + 38 pb cada)',
        instruction:
          'Prenda o fio na borda inferior (ou use as alças da frente deixadas na base) e faça oito cordões de 20 correntinhas voltando com dois pontos baixos em cada correntinha para enrolar.',
      },
    ],
  },
  {
    id: 'tapete-retangular-simples-porta',
    title: 'Tapete Retangular Simples de Porta',
    category: 'Tapetes',
    difficulty: 'Iniciante',
    estimatedMinutes: 110,
    yarn: 'Barbante nº 8',
    yarnAmount: '600 g (1 cone pequeno)',
    hookSize: '4,5 mm',
    finishedSize: '70 x 45 cm',
    imageUrl: rectDoormatImg,
    curated: false,
    summary:
      'Modelo econômico e rápido ideal para iniciantes que querem praticar ponto alto reto e bico simples.',
    materials: [
      '1 cone de Barbante nº 8 (600 g) — pode usar 2 cores para listras',
      '1 agulha de crochê 4,5 mm',
      'Tesoura e 2 marcadores de ponto',
    ],
    targetRows: 22,
    verifiedChartType: 'mesh_grid',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Base de correntinhas',
        rowsRange: 'Carreiras 1 a 3',
        stitchCount: '56 pontos altos por carreira (aprox. 44 cm)',
        instruction:
          'Faça 58 correntinhas sem apertar e trabalhe três carreiras fechadas com exatamente 56 pontos altos para firmar a borda inicial.',
      },
      {
        number: 2,
        title: 'Centro em ponto tela simples',
        rowsRange: 'Carreiras 4 a 18',
        stitchCount: '56 pontos por carreira (8 pa em cada ponta + tela no meio)',
        instruction:
          'Trabalhe quinze carreiras mantendo 8 pontos altos fechados em cada ponta lateral e quadradinhos abertos (1 ponto alto, 1 correntinha, pula 1) no centro.',
      },
      {
        number: 3,
        title: 'Contorno e bico rápido',
        rowsRange: 'Carreiras 19 a 22',
        stitchCount: '3 carreiras fechadas finais + contorno ao redor',
        instruction:
          'Feche a outra ponta com três carreiras de 56 pontos altos, contorne toda a peça em ponto baixo e finalize com arcos pequenos de três correntinhas.',
      },
    ],
  },
  {
    id: 'trilho-mesa-folhagem',
    title: 'Trilho de Mesa Folhagem',
    category: 'Cama, Mesa e Banho',
    difficulty: 'Avançado',
    estimatedMinutes: 360,
    yarn: 'Fio Barroco nº 4',
    yarnAmount: '400 g (2 novelos de 200 g)',
    hookSize: '3,0 mm',
    finishedSize: '1,40 m x 40 cm',
    imageUrl: leafRunnerImg,
    curated: false,
    summary:
      'Caminho de mesa de 1,40 m com desenho vazado em folhas contínuas e pontas com acabamento em bico russo.',
    materials: [
      '2 novelos Barroco nº 4 de 200 g cor natural ou sálvia',
      '1 agulha de crochê 3,0 mm',
      'Agulha de tapeçaria e alfinetes para bloqueio',
    ],
    targetRows: 54,
    needsTechnicalReview: true,
    reviewNote: 'Desenho com múltiplos motivos de folha em sequência; recomendada revisão técnica de gráfico carreira a carreira.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.dim, GLOSSARY_BASE.pb],
    steps: [
      {
        number: 1,
        title: 'Sequência de cinco folhas em relevo',
        rowsRange: 'Carreiras 1 a 34',
        stitchCount: 'Motivo central de 5 folhas sequenciais (aprox. 54 pontos de largura)',
        instruction:
          'Trabalhe os motivos centrais aumentando pontos altos no miolo das folhas (1 -> 3 -> 5 -> 7 -> 9 pontos altos) e depois diminuindo até fechar cada ponta de folha.',
      },
      {
        number: 2,
        title: 'Pontas afuniladas simétricas',
        rowsRange: 'Carreiras 35 a 46',
        stitchCount: 'Redução progressiva das duas extremidades',
        instruction:
          'Modele as duas extremidades do trilho fechando gradualmente os motivos laterais até culminar em formato simétrico de ponta de folha.',
      },
      {
        number: 3,
        title: 'Bico russo e bloqueio sobre mesa',
        rowsRange: 'Carreiras 47 a 54',
        stitchCount: 'Contorno completo em arcos e picos',
        instruction:
          'Contorne toda a peça com arcos duplos e pontos picos alinhados e deixe secar esticado com alfinetes para abrir totalmente o desenho vazado.',
      },
    ],
  },
  {
    id: 'vestido-saida-praia-ponto-rede',
    title: 'Vestido Saída de Praia Ponto Rede',
    category: 'Moda Praia',
    difficulty: 'Avançado',
    estimatedMinutes: 510,
    yarn: 'Fio Verano ou Bella',
    yarnAmount: '450 g (3 novelos de 150 g)',
    hookSize: '2,5 mm',
    finishedSize: 'Tamanho M (88 cm comprimento)',
    imageUrl: beachDressImg,
    curated: false,
    summary:
      'Vestido curto de verão com alças finas, decote em V e saia fluida em quadradinhos vazados.',
    materials: [
      '3 novelos Fio Verano ou Bella 150 g off-white',
      '1 agulha de crochê 2,5 mm',
      '4 marcadores de ponto e fita métrica',
    ],
    targetRows: 56,
    verifiedChartType: 'mesh_grid',
    needsTechnicalReview: true,
    reviewNote: 'Modelagem ajustada ao busto e cintura; tire medida do tórax e quadril antes de fechar a volta da cintura.',
    stitchGlossary: [GLOSSARY_BASE.corr, GLOSSARY_BASE.pa, GLOSSARY_BASE.pb, GLOSSARY_BASE.aum],
    steps: [
      {
        number: 1,
        title: 'Busto com decote em V',
        rowsRange: 'Carreiras 1 a 16',
        stitchCount: '2 triângulos frontais + faixa das costas (~140 pontos totais)',
        instruction:
          'Comece pelos dois triângulos frontais do decote, una no centro abaixo do busto e estenda correntinhas pelas costas até fechar a circunferência do tórax.',
      },
      {
        number: 2,
        title: 'Cintura marcada',
        rowsRange: 'Carreiras 17 a 24',
        stitchCount: '8 voltas firmes com pontos altos fechados',
        instruction:
          'Trabalhe oito voltas mais justas em ponto alto fechado na altura da cintura para dar sustentação à saia.',
      },
      {
        number: 3,
        title: 'Saia evasê em ponto rede',
        rowsRange: 'Carreiras 25 a 42',
        stitchCount: 'Aumento progressivo de correntinhas nos arcos (+1 a cada 6 voltas)',
        instruction:
          'Abra gradualmente a roda aumentando uma correntinha nos arcos da rede (de 4 para 5, depois 6 correntinhas) a cada seis carreiras descendo até a altura da coxa.',
      },
      {
        number: 4,
        title: 'Alças finas reguláveis',
        rowsRange: 'Carreiras 43 a 48',
        stitchCount: '2 alças reforçadas em ponto baixo',
        instruction:
          'Suba alças finas em ponto baixo nas pontas dos triângulos dianteiros e prenda nas costas alinhando o caimento no corpo.',
      },
      {
        number: 5,
        title: 'Acabamento do decote e barra',
        rowsRange: 'Carreiras 49 a 56',
        stitchCount: 'Contorno completo de decote, cavas e barra',
        instruction:
          'Contorne todo o decote em V, cavas e barra inferior com uma volta de ponto baixo seguida de mini conchas leves.',
      },
    ],
  },
  ...BAG_RECIPES,
  ...SUMMER_RECIPES,
  ...BABY_BOOTIES_RECIPES,
];
