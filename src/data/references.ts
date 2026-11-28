import type {
  GaugeMeasurement,
  LearnLesson,
  PieceSizeReference,
  StitchEntry,
} from '../types/crochet';

export const STITCH_DICTIONARY: StitchEntry[] = [
  {
    id: 'correntinha',
    name: 'Correntinha',
    abbr: 'corr',
    difficulty: 'Iniciante',
    symbolType: 'chain',
    shortDesc: 'Base inicial de quase toda peça em crochê plano ou circular.',
    howTo:
      'Faça o nó corrediço na agulha, lace o fio de trás para frente e puxe por dentro da laçada que está na agulha.',
    tip: 'Não aperte demais as correntinhas iniciais para a base não repuxar na primeira carreira.',
  },
  {
    id: 'ponto-baixissimo',
    name: 'Ponto Baixíssimo',
    abbr: 'pbx',
    difficulty: 'Iniciante',
    symbolType: 'slip',
    shortDesc: 'Serve para fechar carreiras circulares, unir partes e fazer acabamentos planos.',
    howTo:
      'Insira a agulha no ponto indicado, lace o fio e puxe direto por dentro do ponto e também da laçada da agulha em um único movimento.',
    tip: 'Use para caminhar pela borda sem ganhar altura.',
  },
  {
    id: 'ponto-baixo',
    name: 'Ponto Baixo',
    abbr: 'pb',
    difficulty: 'Iniciante',
    symbolType: 'single',
    shortDesc: 'Ponto fechado e firme, base para bolsas, cestos e amigurumis.',
    howTo:
      'Insira a agulha no ponto de base, lace e puxe uma laçada (ficam duas na agulha). Lace novamente e feche as duas laçadas juntas.',
    tip: 'Mantenha tensão constante para a trama ficar uniforme e sem furinhos.',
  },
  {
    id: 'meio-ponto-alto',
    name: 'Meio Ponto Alto',
    abbr: 'mpa',
    difficulty: 'Iniciante',
    symbolType: 'half-double',
    shortDesc: 'Altura intermediária macia, ótimo para golas, mantas e gorros.',
    howTo:
      'Lace o fio antes de entrar no ponto, insira a agulha, puxe uma laçada (ficam três na agulha), lace e feche todas as três de uma vez.',
    tip: 'Suba duas correntinhas no início da carreira para acompanhar a altura.',
  },
  {
    id: 'ponto-alto',
    name: 'Ponto Alto',
    abbr: 'pa',
    difficulty: 'Iniciante',
    symbolType: 'double',
    shortDesc: 'Ponto clássico que rende rápido em tapetes, vestuário e mantas.',
    howTo:
      'Lace o fio, entre no ponto, puxe uma laçada (três na agulha). Lace, tire duas laçadas; lace de novo e tire as duas últimas.',
    tip: 'Três correntinhas iniciais equivalem ao primeiro ponto alto na maioria das receitas.',
  },
  {
    id: 'ponto-alto-duplo',
    name: 'Ponto Alto Duplo',
    abbr: 'pad',
    difficulty: 'Intermediário',
    symbolType: 'treble',
    shortDesc: 'Ponto alongado ideal para tramas vazadas, saídas de praia e bicos rendados.',
    howTo:
      'Dê duas laçadas na agulha antes de inserir no ponto de base, puxe o fio e vá fechando de duas em duas laçadas por três vezes.',
    tip: 'Segure as laçadas com firmeza no dedo para a base do ponto não ficar frouxa.',
  },
  {
    id: 'anel-magico',
    name: 'Anel Mágico',
    abbr: 'AM',
    difficulty: 'Iniciante',
    symbolType: 'magic-ring',
    shortDesc: 'Miolo ajustável que fecha completamente sem deixar furo no centro.',
    howTo:
      'Enrole o fio nos dedos em círculo, puxe a primeira laçada por dentro do anel, trabalhe os pontos indicados e puxe a ponta curta para fechar.',
    tip: 'Arremate a ponta inicial passando em zigue-zague por trás para o anel não abrir com o uso.',
  },
  {
    id: 'aumento',
    name: 'Aumento',
    abbr: 'aum',
    difficulty: 'Iniciante',
    symbolType: 'increase',
    shortDesc: 'Dois ou mais pontos trabalhados dentro do mesmo ponto de base para expandir a peça.',
    howTo:
      'Faça o primeiro ponto normalmente no local indicado e repita outro ponto completo exatamente no mesmo buraco de base.',
    tip: 'Distribua os aumentos conforme a receita para tapetes redondos não embabadarem.',
  },
  {
    id: 'diminuicao',
    name: 'Diminuição',
    abbr: 'dim',
    difficulty: 'Iniciante',
    symbolType: 'decrease',
    shortDesc: 'Une dois pontos de base em um só no topo para fechar amigurumis ou modelar roupas.',
    howTo:
      'Para diminuição invisível no amigurumi, passe a agulha apenas pela alça da frente de dois pontos seguidos, lace e feche como um ponto baixo.',
    tip: 'Usar somente a alça da frente evita calombos e buracos no trabalho circular.',
  },
  {
    id: 'ponto-pipoca',
    name: 'Ponto Pipoca',
    abbr: 'pip',
    difficulty: 'Intermediário',
    symbolType: 'popcorn',
    shortDesc: 'Relevo bem marcado que dá textura em tapetes, almofadas e sousplats.',
    howTo:
      'Faça cinco pontos altos no mesmo ponto, tire a agulha da laçada, entre de frente para trás no primeiro dos cinco pontos e puxe a laçada fechando.',
    tip: 'Empurre o relevo para o lado direito da peça antes de puxar o fechamento.',
  },
  {
    id: 'ponto-bolha',
    name: 'Ponto Bolha / Puff',
    abbr: 'puff',
    difficulty: 'Intermediário',
    symbolType: 'puff',
    shortDesc: 'Volume fofo e contínuo feito com várias laçadas fechadas juntas no topo.',
    howTo:
      'Repita quatro ou cinco vezes: lace o fio, entre no ponto e puxe uma laçada alongada sem fechar. Ao final, lace e feche todas as laçadas juntas.',
    tip: 'Puxe todas as laçadas na mesma altura para a bolha ficar redondinha.',
  },
  {
    id: 'ponto-v',
    name: 'Ponto V',
    abbr: 'pV',
    difficulty: 'Iniciante',
    symbolType: 'v-stitch',
    shortDesc: 'Combinação leve e arejada de dois pontos altos separados por correntinha.',
    howTo:
      'No mesmo ponto ou espaço de base, faça um ponto alto, uma ou duas correntinhas e mais um ponto alto.',
    tip: 'Na carreira seguinte, trabalhe sempre dentro do espaço de correntinhas do V anterior.',
  },
];

export const LEARN_MODULES: LearnLesson[] = [
  {
    id: 'segurar-agulha-fio',
    level: 'comecando',
    title: 'Como segurar a agulha e manter a tensão do fio',
    summary: 'Postura confortável para não doer o pulso e deixar os pontos todos do mesmo tamanho.',
    steps: [
      'Segure a agulha como uma caneta ou como uma faca — escolha o jeito que deixa seu ombro relaxado.',
      'Passe o fio vindo do novelo por cima do dedo indicador esquerdo (ou direito, se for canhota) para controlar a folga sem travar o fio.',
      'Não puxe o ponto apertado depois de pronto: quem define a largura do ponto é a parte reta do gancho da agulha.',
    ],
    tip: 'Se suas mãos cansarem nos primeiros dias, faça pausas de 5 minutos a cada 20 minutos.',
  },
  {
    id: 'no-corredico-correntinha',
    level: 'comecando',
    title: 'Nó corrediço e correntinhas uniformes',
    summary: 'O primeiro passo antes de qualquer receita, sem deixar a base repuxada.',
    steps: [
      'Faça uma argola simples cruzando a ponta curta do fio por trás do fio do novelo.',
      'Entre com a agulha na argola, lace o fio do novelo e puxe devagar para formar o nó corrediço ajustável.',
      'Lace e puxe novas laçadas sem apertar — se estiver repuxando, use uma agulha 0,5 mm maior só para as correntinhas iniciais.',
    ],
    tip: 'Conte sempre as alcinhas em formato de V pela frente, sem contar a laçada que está na agulha.',
    stitchId: 'correntinha',
  },
  {
    id: 'anel-magico-sem-furo',
    level: 'basicos',
    title: 'Anel mágico fechado sem abrir depois',
    summary: 'Ideal para tapetes redondos, sousplats e amigurumis sem buraquinho no centro.',
    steps: [
      'Enrole o fio em volta de dois dedos formando um X na frente da mão.',
      'Passe a agulha por baixo do primeiro fio, pesque o segundo e dê uma correntinha de trava.',
      'Faça todos os pontos da primeira carreira envolvendo os dois fios do círculo e só depois puxe a ponta curta.',
    ],
    tip: 'No final da peça, passe a pontinha inicial com agulha de tapeçaria voltando por dentro dos pontos do miolo para nunca soltar na lavagem.',
    stitchId: 'anel-magico',
  },
  {
    id: 'subida-carreira-borda-reta',
    level: 'basicos',
    title: 'Como deixar as bordas retas em peças quadradas',
    summary: 'Acabe com tapetes e mantas que vão afinando ou abrindo nas laterais.',
    steps: [
      'Antes de virar o trabalho, faça as correntinhas de subida na altura do ponto (1 corr para pb, 2 para mpa, 3 para pa).',
      'Use um marcador de ponto (ou clipe/pedacinho de fio de outra cor) sempre no primeiro e no último ponto da carreira.',
      'Conte os pontos ao fim das 3 primeiras carreiras para garantir que o último ponto sobre as correntinhas não foi esquecido.',
    ],
    tip: 'Marcar a terceira correntinha de subida evita pular o último ponto na volta.',
    stitchId: 'ponto-alto',
  },
  {
    id: 'regra-circulo-plano',
    level: 'intermediarios',
    title: 'A matemática do círculo plano sem embabadar',
    summary: 'Entenda por que tapetes e sousplats viram chapéu ou ondulam e como corrigir na hora.',
    steps: [
      'Em ponto baixo, comece com 6 pontos e aumente 6 por volta; em meio ponto alto, use base 8; em ponto alto, base 12.',
      'Se a borda levantar igual cumbuca, faltam aumentos ou o seu ponto está muito apertado.',
      'Se a borda ondular igual babado, há pontos demais — reduza para um aumento a mais de espaçamento na volta seguinte.',
    ],
    tip: 'Apoie a peça aberta sobre uma mesa firme a cada 3 carreiras para checar antes de avançar muito.',
    stitchId: 'aumento',
  },
  {
    id: 'troca-de-cor-limpa',
    level: 'intermediarios',
    title: 'Troca de cor discreta sem degrau',
    summary: 'Como mudar a cor do fio em listras circulares e retas com acabamento limpo.',
    steps: [
      'Comece o último ponto da cor antiga normalmente, mas deixe as duas últimas laçadas na agulha.',
      'Pesque a cor nova justamente para puxar e fechar esse último ponto — assim o topo do ponto seguinte já nasce inteiro na cor nova.',
      'Em carreiras circulares de amigurumi, faça um ponto baixíssimo na alça de trás antes de seguir para suavizar o degrau.',
    ],
    tip: 'Deixe cerca de 12 cm de sobra nas pontas para esconder com agulha de tapeçaria sem dar nós grossos.',
    stitchId: 'ponto-baixissimo',
  },
  {
    id: 'como-ler-graficos',
    level: 'avancadas',
    title: 'Como ler gráficos de crochê passo a passo',
    summary: 'Guia claro para traduzir símbolos de receitas desenhadas sem se perder.',
    steps: [
      'Gráficos circulares são lidos de dentro para fora, começando no centro e girando sempre no sentido anti-horário.',
      'Gráficos retos alternam a leitura: carreiras ímpares da direita para a esquerda e carreiras pares da esquerda para a direita.',
      'Ovalinhas vazias representam correntinhas; sinais em T ou X indicam altura: sem traço (pb), com 1 traço inclinado (pa), com 2 traços (pad).',
    ],
    tip: 'Use a Assistente de Crochê se ficar em dúvida sobre um símbolo específico de algum gráfico.',
    stitchId: 'ponto-alto-duplo',
  },
  {
    id: 'bloqueio-e-arremate',
    level: 'avancadas',
    title: 'Bloqueio e acabamento profissional para venda',
    summary: 'O segredo que transforma uma peça amassada em trabalho de ateliê pronto para entrega.',
    steps: [
      'Arremate todas as pontas passando por dentro da trama em direções opostas por pelo menos 4 cm antes de cortar rente.',
      'Para rendas, quadradinhos da vovó e vestuário em algodão, umedeça levemente com borrifador de água e prenda aberto com alfinetes até secar.',
      'Nunca passe ferro quente direto sobre fios acrílicos — use apenas vapor distante ou secagem moldada sobre toalha.',
    ],
    tip: 'Fotografe a peça já bloqueada com luz natural da manhã para divulgar e vender mais caro.',
  },
];

export const HOOK_YARN_TABLE: GaugeMeasurement[] = [
  {
    hookMm: '1,75 – 2,0 mm',
    brazilianYarns: 'Fio Cléa 1000, Camila Fashion fino',
    texRange: '151 – 197 TEX',
    tensionSample: '26–30 pb x 30 carr',
    recommendedPieces: 'Barrados de pano de prato, rendas e acessórios leves',
  },
  {
    hookMm: '2,5 – 3,0 mm',
    brazilianYarns: 'Fio Anne, Amigurumi, Charme',
    texRange: '295 – 492 TEX',
    tensionSample: '18–22 pb x 22 carr',
    recommendedPieces: 'Amigurumis, blusas de verão, mantas leves e moda praia',
  },
  {
    hookMm: '3,5 – 4,0 mm',
    brazilianYarns: 'Barbante nº 4, Barroco nº 4, Barroco nº 6 (ponto solto)',
    texRange: '590 – 885 TEX',
    tensionSample: '14–16 pa x 9 carr',
    recommendedPieces: 'Sousplats, trilhos de mesa, almofadas e tapetes médios',
  },
  {
    hookMm: '4,5 – 5,0 mm',
    brazilianYarns: 'Barbante nº 6 / nº 8, Fio Náutico 5mm, Lã Família',
    texRange: '885 – 1.180 TEX',
    tensionSample: '11–13 pa x 7 carr',
    recommendedPieces: 'Tapetes firmes, passadeiras, bolsas estruturadas e bandejas',
  },
  {
    hookMm: '6,0 – 8,0 mm',
    brazilianYarns: 'Fio de Malha Premium ou Residual',
    texRange: '1.500+ TEX',
    tensionSample: '8–10 pb x 9 carr',
    recommendedPieces: 'Cestos organizadores, cachepôs e tapetes maxi rápidos',
  },
];

export const PIECE_MEASUREMENTS_TABLE: PieceSizeReference[] = [
  {
    piece: 'Sousplat redondo padrão',
    sizeLabel: 'Único',
    dimensions: '36 a 40 cm de diâmetro',
    notes: 'Acomoda prato raso deixando a borda de acabamento visível.',
  },
  {
    piece: 'Tapete de porta / banheiro',
    sizeLabel: 'Padrão',
    dimensions: '70 x 45 cm',
    notes: 'Ou 80 a 90 cm de diâmetro quando o modelo for redondo.',
  },
  {
    piece: 'Passadeira de cozinha',
    sizeLabel: 'Padrão',
    dimensions: '1,30 a 1,50 m x 45 a 50 cm',
    notes: 'Ideal para frente da pia; ajuste em múltiplos do motivo.',
  },
  {
    piece: 'Manta de bebê',
    sizeLabel: 'Recém-nascido / Berço',
    dimensions: '90 x 110 cm',
    notes: 'Dê preferência a fios 100% algodão ou acrílico antialérgico.',
  },
  {
    piece: 'Capa de almofada quadrada',
    sizeLabel: 'Média',
    dimensions: '43 x 43 cm (para refil 45 x 45 cm)',
    notes: 'Fazer 2 cm menor deixa a almofada mais cheia e firme.',
  },
  {
    piece: 'Cardigã / Suéter feminino',
    sizeLabel: 'M (40–42)',
    dimensions: '54 cm largura x 60 cm altura',
    notes: 'Meça sobre uma blusa que já sirva bem antes de fechar os ombros.',
  },
];
