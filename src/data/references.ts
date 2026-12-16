import { tr } from '../i18n';
import type {
  GaugeMeasurement,
  LearnLesson,
  PieceSizeReference,
  StitchEntry,
} from '../types/crochet';

export const STITCH_DICTIONARY: StitchEntry[] = [
  {
    id: 'correntinha',
    name: tr("Correntinha", "Cadeneta"),
    abbr: 'corr',
    difficulty: 'Iniciante',
    symbolType: 'chain',
    shortDesc: tr("Base inicial de quase toda peça em crochê plano ou circular.", "Base de casi cualquier pieza de crochet plana o circular."),
    howTo:
      tr("Faça o nó corrediço na agulha, lace o fio de trás para frente e puxe por dentro da laçada que está na agulha.", "Haz un nudo corredizo en la aguja, toma el hilo de atrás hacia delante y pásalo por la lazada de la aguja."),
    tip: tr("Não aperte demais as correntinhas iniciais para a base não repuxar na primeira carreira.", "No aprietes demasiado las cadenetas iniciales para que la base no se encoja en la primera vuelta."),
  },
  {
    id: 'ponto-baixissimo',
    name: tr("Ponto Baixíssimo", "Punto deslizado"),
    abbr: 'pbx',
    difficulty: 'Iniciante',
    symbolType: 'slip',
    shortDesc: tr("Serve para fechar carreiras circulares, unir partes e fazer acabamentos planos.", "Sirve para cerrar vueltas circulares, unir piezas y hacer acabados planos."),
    howTo:
      tr("Insira a agulha no ponto indicado, lace o fio e puxe direto por dentro do ponto e também da laçada da agulha em um único movimento.", "Introduce la aguja en el punto indicado, toma el hilo y pásalo por el punto y la lazada de la aguja en un solo movimiento."),
    tip: tr("Use para caminhar pela borda sem ganhar altura.", "Úsalo para avanzar por el borde sin ganar altura."),
  },
  {
    id: 'ponto-baixo',
    name: tr("Ponto Baixo", "Punto bajo"),
    abbr: 'pb',
    difficulty: 'Iniciante',
    symbolType: 'single',
    shortDesc: tr("Ponto fechado e firme, base para bolsas, cestos e amigurumis.", "Punto cerrado y firme, ideal para bolsos, canastas y amigurumis."),
    howTo:
      tr("Insira a agulha no ponto de base, lace e puxe uma laçada (ficam duas na agulha). Lace novamente e feche as duas laçadas juntas.", "Introduce la aguja en el punto de base, toma el hilo y saca una lazada (quedan dos en la aguja). Vuelve a tomar el hilo y cierra ambas lazadas juntas."),
    tip: tr("Mantenha tensão constante para a trama ficar uniforme e sem furinhos.", "Mantén una tensión constante para que el tejido quede uniforme y sin huecos."),
  },
  {
    id: 'meio-ponto-alto',
    name: tr("Meio Ponto Alto", "Medio punto alto"),
    abbr: 'mpa',
    difficulty: 'Iniciante',
    symbolType: 'half-double',
    shortDesc: tr("Altura intermediária macia, ótimo para golas, mantas e gorros.", "Punto suave de altura intermedia, ideal para cuellos, mantas y gorros."),
    howTo:
      tr("Lace o fio antes de entrar no ponto, insira a agulha, puxe uma laçada (ficam três na agulha), lace e feche todas as três de uma vez.", "Toma el hilo antes de entrar en el punto, introduce la aguja y saca una lazada (quedan tres en la aguja). Toma el hilo y cierra las tres juntas."),
    tip: tr("Suba duas correntinhas no início da carreira para acompanhar a altura.", "Sube dos cadenetas al empezar la vuelta para igualar la altura."),
  },
  {
    id: 'ponto-alto',
    name: tr("Ponto Alto", "Punto alto"),
    abbr: 'pa',
    difficulty: 'Iniciante',
    symbolType: 'double',
    shortDesc: tr("Ponto clássico que rende rápido em tapetes, vestuário e mantas.", "Punto clásico que permite avanzar rápido en alfombras, ropa y mantas."),
    howTo:
      tr("Lace o fio, entre no ponto, puxe uma laçada (três na agulha). Lace, tire duas laçadas; lace de novo e tire as duas últimas.", "Toma el hilo, entra en el punto y saca una lazada (quedan tres en la aguja). Toma el hilo y pásalo por dos lazadas; vuelve a tomarlo y pásalo por las dos últimas."),
    tip: tr("Três correntinhas iniciais equivalem ao primeiro ponto alto na maioria das receitas.", "Tres cadenetas iniciales equivalen al primer punto alto en la mayoría de los patrones."),
  },
  {
    id: 'ponto-alto-duplo',
    name: tr("Ponto Alto Duplo", "Punto alto doble"),
    abbr: 'pad',
    difficulty: 'Intermediário',
    symbolType: 'treble',
    shortDesc: tr("Ponto alongado ideal para tramas vazadas, saídas de praia e bicos rendados.", "Punto alargado ideal para tejidos calados, salidas de playa y bordes de encaje."),
    howTo:
      tr("Dê duas laçadas na agulha antes de inserir no ponto de base, puxe o fio e vá fechando de duas em duas laçadas por três vezes.", "Haz dos lazadas antes de introducir la aguja en el punto de base, saca el hilo y cierra las lazadas de dos en dos, tres veces."),
    tip: tr("Segure as laçadas com firmeza no dedo para a base do ponto não ficar frouxa.", "Sujeta las lazadas con firmeza para que la base del punto no quede floja."),
  },
  {
    id: 'anel-magico',
    name: tr("Anel Mágico", "Anillo mágico"),
    abbr: 'AM',
    difficulty: 'Iniciante',
    symbolType: 'magic-ring',
    shortDesc: tr("Miolo ajustável que fecha completamente sem deixar furo no centro.", "Centro ajustable que se cierra por completo sin dejar un agujero."),
    howTo:
      tr("Enrole o fio nos dedos em círculo, puxe a primeira laçada por dentro do anel, trabalhe os pontos indicados e puxe a ponta curta para fechar.", "Rodea los dedos con el hilo, saca la primera lazada por el anillo, teje los puntos indicados y tira de la punta corta para cerrarlo."),
    tip: tr("Arremate a ponta inicial passando em zigue-zague por trás para o anel não abrir com o uso.", "Esconde la punta inicial en zigzag por detrás para que el anillo no se abra con el uso."),
  },
  {
    id: 'aumento',
    name: 'Aumento',
    abbr: 'aum',
    difficulty: 'Iniciante',
    symbolType: 'increase',
    shortDesc: tr("Dois ou mais pontos trabalhados dentro do mesmo ponto de base para expandir a peça.", "Dos o más puntos en un mismo punto de base para ampliar la pieza."),
    howTo:
      tr("Faça o primeiro ponto normalmente no local indicado e repita outro ponto completo exatamente no mesmo buraco de base.", "Teje el primer punto en el lugar indicado y repite otro punto completo exactamente en el mismo espacio de base."),
    tip: tr("Distribua os aumentos conforme a receita para tapetes redondos não embabadarem.", "Distribuye los aumentos según el patrón para evitar ondulaciones en las alfombras redondas."),
  },
  {
    id: 'diminuicao',
    name: tr("Diminuição", "Disminución"),
    abbr: 'dim',
    difficulty: 'Iniciante',
    symbolType: 'decrease',
    shortDesc: tr("Une dois pontos de base em um só no topo para fechar amigurumis ou modelar roupas.", "Une dos puntos de base en uno para cerrar amigurumis o dar forma a prendas."),
    howTo:
      tr("Para diminuição invisível no amigurumi, passe a agulha apenas pela alça da frente de dois pontos seguidos, lace e feche como um ponto baixo.", "Para una disminución invisible, pasa la aguja solo por la hebra delantera de dos puntos seguidos, toma el hilo y cierra como un punto bajo."),
    tip: tr("Usar somente a alça da frente evita calombos e buracos no trabalho circular.", "Usar solo la hebra delantera evita bultos y huecos al tejer en redondo."),
  },
  {
    id: 'ponto-pipoca',
    name: tr("Ponto Pipoca", "Punto popcorn"),
    abbr: 'pip',
    difficulty: 'Intermediário',
    symbolType: 'popcorn',
    shortDesc: tr("Relevo bem marcado que dá textura em tapetes, almofadas e sousplats.", "Relieve marcado que da textura a alfombras, cojines y bajoplatos."),
    howTo:
      tr("Faça cinco pontos altos no mesmo ponto, tire a agulha da laçada, entre de frente para trás no primeiro dos cinco pontos e puxe a laçada fechando.", "Teje cinco puntos altos en el mismo punto. Saca la aguja de la lazada, introdúcela de delante hacia atrás en el primero de los cinco puntos y tira de la lazada para cerrar."),
    tip: tr("Empurre o relevo para o lado direito da peça antes de puxar o fechamento.", "Empuja el relieve hacia el derecho de la pieza antes de cerrar."),
  },
  {
    id: 'ponto-bolha',
    name: tr("Ponto Bolha / Puff", "Punto burbuja / puff"),
    abbr: 'puff',
    difficulty: 'Intermediário',
    symbolType: 'puff',
    shortDesc: tr("Volume fofo e contínuo feito com várias laçadas fechadas juntas no topo.", "Volumen suave y continuo hecho con varias lazadas cerradas juntas arriba."),
    howTo:
      tr("Repita quatro ou cinco vezes: lace o fio, entre no ponto e puxe uma laçada alongada sem fechar. Ao final, lace e feche todas as laçadas juntas.", "Repite cuatro o cinco veces: toma el hilo, entra en el punto y saca una lazada larga sin cerrar. Al final, toma el hilo y cierra todas las lazadas juntas."),
    tip: tr("Puxe todas as laçadas na mesma altura para a bolha ficar redondinha.", "Saca las lazadas a la misma altura para que el relieve quede redondo."),
  },
  {
    id: 'ponto-v',
    name: tr("Ponto V", "Punto en V"),
    abbr: 'pV',
    difficulty: 'Iniciante',
    symbolType: 'v-stitch',
    shortDesc: tr("Combinação leve e arejada de dois pontos altos separados por correntinha.", "Combinación ligera de dos puntos altos separados por una cadeneta."),
    howTo:
      tr("No mesmo ponto ou espaço de base, faça um ponto alto, uma ou duas correntinhas e mais um ponto alto.", "En el mismo punto o espacio de base, teje un punto alto, una o dos cadenetas y otro punto alto."),
    tip: tr("Na carreira seguinte, trabalhe sempre dentro do espaço de correntinhas do V anterior.", "En la siguiente vuelta, teje dentro del espacio de cadenetas de la V anterior."),
  },
];

export const LEARN_MODULES: LearnLesson[] = [
  {
    id: 'segurar-agulha-fio',
    level: 'comecando',
    title: tr("Como segurar a agulha e manter a tensão do fio", "Cómo sujetar la aguja y mantener la tensión del hilo"),
    summary: tr("Postura confortável para não doer o pulso e deixar os pontos todos do mesmo tamanho.", "Una postura cómoda ayuda a evitar molestias en la muñeca y a tejer puntos del mismo tamaño."),
    steps: [
      tr("Segure a agulha como uma caneta ou como uma faca — escolha o jeito que deixa seu ombro relaxado.", "Sujeta la aguja como un lápiz o como un cuchillo. Elige la posición que te permita relajar el hombro."),
      tr("Passe o fio vindo do novelo por cima do dedo indicador esquerdo (ou direito, se for canhota) para controlar a folga sem travar o fio.", "Pasa el hilo del ovillo sobre el índice izquierdo (o el derecho si eres zurda) para controlar la holgura sin bloquearlo."),
      tr("Não puxe o ponto apertado depois de pronto: quem define a largura do ponto é a parte reta do gancho da agulha.", "No aprietes el punto una vez terminado: la sección recta de la aguja define su ancho."),
    ],
    tip: tr("Se suas mãos cansarem nos primeiros dias, faça pausas de 5 minutos a cada 20 minutos.", "Si te cansan las manos los primeros días, haz pausas de cinco minutos cada veinte."),
  },
  {
    id: 'no-corredico-correntinha',
    level: 'comecando',
    title: tr("Nó corrediço e correntinhas uniformes", "Nudo corredizo y cadenetas uniformes"),
    summary: tr("O primeiro passo antes de qualquer receita, sem deixar a base repuxada.", "El primer paso de casi todo patrón, sin que la base se encoja."),
    steps: [
      tr("Faça uma argola simples cruzando a ponta curta do fio por trás do fio do novelo.", "Haz un aro simple cruzando la punta corta por detrás del hilo del ovillo."),
      tr("Entre com a agulha na argola, lace o fio do novelo e puxe devagar para formar o nó corrediço ajustável.", "Introduce la aguja en el aro, toma el hilo del ovillo y tira despacio para formar un nudo corredizo ajustable."),
      tr("Lace e puxe novas laçadas sem apertar — se estiver repuxando, use uma agulha 0,5 mm maior só para as correntinhas iniciais.", "Toma el hilo y saca lazadas sin apretar. Si se encoge, usa una aguja 0,5 mm mayor solo para las cadenetas iniciales."),
    ],
    tip: tr("Conte sempre as alcinhas em formato de V pela frente, sem contar a laçada que está na agulha.", "Cuenta las hebras en forma de V por delante, sin incluir la lazada de la aguja."),
    stitchId: 'correntinha',
  },
  {
    id: 'anel-magico-sem-furo',
    level: 'basicos',
    title: tr("Anel mágico fechado sem abrir depois", "Anillo mágico que se mantiene cerrado"),
    summary: tr("Ideal para tapetes redondos, sousplats e amigurumis sem buraquinho no centro.", "Ideal para alfombras redondas, bajoplatos y amigurumis sin agujero en el centro."),
    steps: [
      tr("Enrole o fio em volta de dois dedos formando um X na frente da mão.", "Enrolla el hilo alrededor de dos dedos formando una X delante de la mano."),
      tr("Passe a agulha por baixo do primeiro fio, pesque o segundo e dê uma correntinha de trava.", "Pasa la aguja bajo el primer hilo, toma el segundo y haz una cadeneta para fijarlo."),
      tr("Faça todos os pontos da primeira carreira envolvendo os dois fios do círculo e só depois puxe a ponta curta.", "Teje todos los puntos de la primera vuelta alrededor de ambos hilos del círculo; luego tira de la punta corta."),
    ],
    tip: tr("No final da peça, passe a pontinha inicial com agulha de tapeçaria voltando por dentro dos pontos do miolo para nunca soltar na lavagem.", "Al terminar, esconde la punta inicial con una aguja lanera entre los puntos del centro para que no se suelte al lavar."),
    stitchId: 'anel-magico',
  },
  {
    id: 'subida-carreira-borda-reta',
    level: 'basicos',
    title: tr("Como deixar as bordas retas em peças quadradas", "Cómo mantener rectos los bordes de piezas cuadradas"),
    summary: tr("Acabe com tapetes e mantas que vão afinando ou abrindo nas laterais.", "Evita que tus alfombras y mantas se estrechen o se ensanchen por los lados."),
    steps: [
      tr("Antes de virar o trabalho, faça as correntinhas de subida na altura do ponto (1 corr para pb, 2 para mpa, 3 para pa).", "Antes de girar el tejido, sube las cadenetas necesarias: una para punto bajo, dos para medio punto alto y tres para punto alto."),
      tr("Use um marcador de ponto (ou clipe/pedacinho de fio de outra cor) sempre no primeiro e no último ponto da carreira.", "Marca siempre el primer y el último punto de la fila con un marcador, un clip o un trozo de hilo de otro color."),
      tr("Conte os pontos ao fim das 3 primeiras carreiras para garantir que o último ponto sobre as correntinhas não foi esquecido.", "Cuenta los puntos al terminar las tres primeras filas para comprobar que no olvidaste el último punto sobre las cadenetas."),
    ],
    tip: tr("Marcar a terceira correntinha de subida evita pular o último ponto na volta.", "Marcar la tercera cadeneta de subida evita saltarse el último punto al volver."),
    stitchId: 'ponto-alto',
  },
  {
    id: 'regra-circulo-plano',
    level: 'intermediarios',
    title: tr("A matemática do círculo plano sem embabadar", "Cómo mantener plano un círculo"),
    summary: tr("Entenda por que tapetes e sousplats viram chapéu ou ondulam e como corrigir na hora.", "Descubre por qué las alfombras y bajoplatos se curvan o se ondulan, y cómo corregirlo."),
    steps: [
      tr("Em ponto baixo, comece com 6 pontos e aumente 6 por volta; em meio ponto alto, use base 8; em ponto alto, base 12.", "En punto bajo, empieza con 6 puntos y aumenta 6 por vuelta. Para medio punto alto usa una base de 8; para punto alto, de 12."),
      tr("Se a borda levantar igual cumbuca, faltam aumentos ou o seu ponto está muito apertado.", "Si el borde se levanta como un tazón, faltan aumentos o estás tejiendo demasiado apretado."),
      tr("Se a borda ondular igual babado, há pontos demais — reduza para um aumento a mais de espaçamento na volta seguinte.", "Si el borde se ondula, sobran puntos. Deja más espacio entre los aumentos en la vuelta siguiente."),
    ],
    tip: tr("Apoie a peça aberta sobre uma mesa firme a cada 3 carreiras para checar antes de avançar muito.", "Extiende la pieza sobre una mesa firme cada tres vueltas para revisarla antes de avanzar."),
    stitchId: 'aumento',
  },
  {
    id: 'troca-de-cor-limpa',
    level: 'intermediarios',
    title: tr("Troca de cor discreta sem degrau", "Cambio de color discreto, sin escalón"),
    summary: tr("Como mudar a cor do fio em listras circulares e retas com acabamento limpo.", "Cómo cambiar el color del hilo en rayas circulares y rectas con un acabado limpio."),
    steps: [
      tr("Comece o último ponto da cor antiga normalmente, mas deixe as duas últimas laçadas na agulha.", "Empieza el último punto del color anterior como siempre, pero deja las dos últimas lazadas en la aguja."),
      tr("Pesque a cor nova justamente para puxar e fechar esse último ponto — assim o topo do ponto seguinte já nasce inteiro na cor nova.", "Toma el hilo del nuevo color para cerrar ese último punto. Así, la parte superior del siguiente punto queda en el nuevo color."),
      tr("Em carreiras circulares de amigurumi, faça um ponto baixíssimo na alça de trás antes de seguir para suavizar o degrau.", "En amigurumis tejidos en redondo, haz un punto deslizado en la hebra trasera antes de seguir para suavizar el escalón."),
    ],
    tip: tr("Deixe cerca de 12 cm de sobra nas pontas para esconder com agulha de tapeçaria sem dar nós grossos.", "Deja unos 12 cm en las puntas para esconderlas con una aguja lanera sin hacer nudos gruesos."),
    stitchId: 'ponto-baixissimo',
  },
  {
    id: 'como-ler-graficos',
    level: 'avancadas',
    title: tr("Como ler gráficos de crochê passo a passo", "Cómo leer gráficos de crochet paso a paso"),
    summary: tr("Guia claro para traduzir símbolos de receitas desenhadas sem se perder.", "Guía para interpretar los símbolos de los patrones gráficos."),
    steps: [
      tr("Gráficos circulares são lidos de dentro para fora, começando no centro e girando sempre no sentido anti-horário.", "Los gráficos circulares se leen de dentro hacia fuera, desde el centro y en sentido contrario a las agujas del reloj."),
      tr("Gráficos retos alternam a leitura: carreiras ímpares da direita para a esquerda e carreiras pares da esquerda para a direita.", "Los gráficos rectos alternan la lectura: filas impares de derecha a izquierda y filas pares de izquierda a derecha."),
      tr("Ovalinhas vazias representam correntinhas; sinais em T ou X indicam altura: sem traço (pb), com 1 traço inclinado (pa), com 2 traços (pad).", "Los óvalos vacíos representan cadenetas. Los símbolos en T o X indican el tipo de punto: sin barra (punto bajo), con 1 barra (punto alto), con 2 barras (punto alto doble)."),
    ],
    tip: tr("Use a Assistente de Crochê se ficar em dúvida sobre um símbolo específico de algum gráfico.", "Consulta a la asistente de crochet si tienes dudas sobre un símbolo del gráfico."),
    stitchId: 'ponto-alto-duplo',
  },
  {
    id: 'bloqueio-e-arremate',
    level: 'avancadas',
    title: tr("Bloqueio e acabamento profissional para venda", "Bloqueo y acabado profesional para tus ventas"),
    summary: tr("O segredo que transforma uma peça amassada em trabalho de ateliê pronto para entrega.", "Cómo dar forma a una pieza arrugada y dejarla lista para entregar."),
    steps: [
      tr("Arremate todas as pontas passando por dentro da trama em direções opostas por pelo menos 4 cm antes de cortar rente.", "Esconde todas las puntas por dentro del tejido en direcciones opuestas durante al menos 4 cm antes de cortar el sobrante."),
      tr("Para rendas, quadradinhos da vovó e vestuário em algodão, umedeça levemente com borrifador de água e prenda aberto com alfinetes até secar.", "Para encajes, cuadros de la abuela y prendas de algodón, humedece ligeramente y sujeta la pieza extendida con alfileres hasta que seque."),
      tr("Nunca passe ferro quente direto sobre fios acrílicos — use apenas vapor distante ou secagem moldada sobre toalha.", "No uses la plancha caliente directamente sobre fibras acrílicas. Usa vapor a distancia o deja secar la pieza con su forma sobre una toalla."),
    ],
    tip: tr("Fotografe a peça já bloqueada com luz natural da manhã para divulgar e vender mais caro.", "Fotografía la pieza después de bloquearla, con luz natural, para mostrar mejor el acabado."),
  },
];

export const HOOK_YARN_TABLE: GaugeMeasurement[] = [
  {
    hookMm: '1,75 – 2,0 mm',
    brazilianYarns: tr("Fio Cléa 1000, Camila Fashion fino", "Hilo Cléa 1000, Camila Fashion fino"),
    texRange: '151 – 197 TEX',
    tensionSample: tr("26–30 pb x 30 carr", "26–30 pb × 30 vueltas"),
    recommendedPieces: tr("Barrados de pano de prato, rendas e acessórios leves", "Bordes de paños de cocina, encajes y accesorios ligeros"),
  },
  {
    hookMm: '2,5 – 3,0 mm',
    brazilianYarns: tr("Fio Anne, Amigurumi, Charme", "Hilo Anne, Amigurumi, Charme"),
    texRange: '295 – 492 TEX',
    tensionSample: tr("18–22 pb x 22 carr", "18–22 pb × 22 vueltas"),
    recommendedPieces: tr("Amigurumis, blusas de verão, mantas leves e moda praia", "Amigurumis, blusas de verano, mantas ligeras y ropa de playa"),
  },
  {
    hookMm: '3,5 – 4,0 mm',
    brazilianYarns: tr("Barbante nº 4, Barroco nº 4, Barroco nº 6 (ponto solto)", "Cordón n.º 4, Barroco n.º 4, Barroco n.º 6 (punto flojo)"),
    texRange: '590 – 885 TEX',
    tensionSample: tr("14–16 pa x 9 carr", "14–16 pa × 9 vueltas"),
    recommendedPieces: tr("Sousplats, trilhos de mesa, almofadas e tapetes médios", "Bajoplatos, caminos de mesa, cojines y alfombras medianas"),
  },
  {
    hookMm: '4,5 – 5,0 mm',
    brazilianYarns: tr("Barbante nº 6 / nº 8, Fio Náutico 5mm, Lã Família", "Cordón n.º 6/8, cordón náutico de 5 mm, lana Família"),
    texRange: '885 – 1.180 TEX',
    tensionSample: tr("11–13 pa x 7 carr", "11–13 pa × 7 vueltas"),
    recommendedPieces: tr("Tapetes firmes, passadeiras, bolsas estruturadas e bandejas", "Alfombras firmes, alfombras de pasillo, bolsos estructurados y bandejas"),
  },
  {
    hookMm: '6,0 – 8,0 mm',
    brazilianYarns: tr("Fio de Malha Premium ou Residual", "Trapillo premium o sobrante"),
    texRange: '1.500+ TEX',
    tensionSample: tr("8–10 pb x 9 carr", "8–10 pb × 9 vueltas"),
    recommendedPieces: tr("Cestos organizadores, cachepôs e tapetes maxi rápidos", "Canastas organizadoras, cubremacetas y alfombras de punto grueso"),
  },
];

export const PIECE_MEASUREMENTS_TABLE: PieceSizeReference[] = [
  {
    piece: tr("Sousplat redondo padrão", "Bajoplato redondo estándar"),
    sizeLabel: tr("Único", "Talla única"),
    dimensions: tr("36 a 40 cm de diâmetro", "36 a 40 cm de diámetro"),
    notes: tr("Acomoda prato raso deixando a borda de acabamento visível.", "Cabe un plato llano y el borde del tejido queda visible."),
  },
  {
    piece: tr("Tapete de porta / banheiro", "Felpudo / alfombra de baño"),
    sizeLabel: tr("Padrão", "Estándar"),
    dimensions: '70 x 45 cm',
    notes: tr("Ou 80 a 90 cm de diâmetro quando o modelo for redondo.", "O 80 a 90 cm de diámetro si el modelo es redondo."),
  },
  {
    piece: tr("Passadeira de cozinha", "Alfombra alargada de cocina"),
    sizeLabel: tr("Padrão", "Estándar"),
    dimensions: '1,30 a 1,50 m x 45 a 50 cm',
    notes: tr("Ideal para frente da pia; ajuste em múltiplos do motivo.", "Ideal frente al fregadero; ajusta por múltiplos del motivo."),
  },
  {
    piece: tr("Manta de bebê", "Manta de bebé"),
    sizeLabel: tr("Recém-nascido / Berço", "Recién nacido / cuna"),
    dimensions: '90 x 110 cm',
    notes: tr("Dê preferência a fios 100% algodão ou acrílico antialérgico.", "Prefiere hilo 100 % de algodón o acrílico apto para piel sensible."),
  },
  {
    piece: tr("Capa de almofada quadrada", "Funda cuadrada de cojín"),
    sizeLabel: tr("Média", "Mediana"),
    dimensions: tr("43 x 43 cm (para refil 45 x 45 cm)", "43 × 43 cm (para un relleno de 45 × 45 cm)"),
    notes: tr("Fazer 2 cm menor deixa a almofada mais cheia e firme.", "Hazla 2 cm más pequeña para que el cojín quede más firme y relleno."),
  },
  {
    piece: tr("Cardigã / Suéter feminino", "Cárdigan / suéter para mujer"),
    sizeLabel: 'M (40–42)',
    dimensions: tr("54 cm largura x 60 cm altura", "54 cm de ancho × 60 cm de alto"),
    notes: tr("Meça sobre uma blusa que já sirva bem antes de fechar os ombros.", "Mide sobre una blusa que ya te quede bien antes de unir los hombros."),
  },
];
