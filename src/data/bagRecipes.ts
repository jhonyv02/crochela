import type { Recipe, RecipeStep, StitchGlossaryItem } from '../types/crochet';
import catalog from './bagCatalog.json';

type Model = [string, string, string, 'pb'|'mpa', number, number, number, number, string, string, string];
const MODELS: Model[] = [
  [
    "Bolsa Areia com Tampa Caramelo",
    "cru",
    "caramelo",
    "pb",
    26,
    18,
    7,
    12,
    "curta + corrente",
    "fecho redondo dourado",
    "bicolor clássica"
  ],
  [
    "Bolsa Oliva com Tampa Creme",
    "verde oliva",
    "creme",
    "mpa",
    28,
    20,
    7,
    13,
    "longa",
    "fecho de encaixe dourado",
    "corpo oliva com tampa clara"
  ],
  [
    "Bolsa Terracota de Mão",
    "terracota",
    "terracota",
    "pb",
    28,
    20,
    8,
    14,
    "curta + corrente",
    "fecho de encaixe dourado",
    "textura firme em cor única"
  ],
  [
    "Bolsa Cappuccino com Contorno Marrom",
    "bege",
    "marrom café",
    "mpa",
    27,
    20,
    7,
    14,
    "curta + longa",
    "fecho de encaixe",
    "contornos e alças contrastantes"
  ],
  [
    "Bolsa Azul Royal com Tampa Off-white",
    "azul royal",
    "off-white",
    "pb",
    24,
    18,
    7,
    12,
    "curta + corrente",
    "fecho meia-lua dourado",
    "contraste azul e branco"
  ],
  [
    "Bolsa Preta Floral de Mão",
    "preto",
    "rosa, amarelo e verde",
    "pb",
    30,
    22,
    8,
    0,
    "duas curtas",
    "botão magnético interno",
    "flor aplicada"
  ],
  [
    "Bolsa Vinho com Tassel",
    "vinho",
    "vinho",
    "mpa",
    27,
    19,
    8,
    14,
    "longa",
    "fecho de encaixe dourado",
    "tassel lateral"
  ],
  [
    "Bolsa Tiracolo Nude",
    "bege nude",
    "bege nude",
    "mpa",
    26,
    18,
    6,
    13,
    "longa",
    "fecho magnético interno",
    "tampa arredondada"
  ],
  [
    "Bolsa Preta com Tampa Marfim",
    "preto",
    "marfim",
    "pb",
    26,
    19,
    8,
    13,
    "curta + longa",
    "fecho meia-lua dourado",
    "alto contraste"
  ],
  [
    "Bolsa Bordô de Alça Longa",
    "bordô",
    "bordô",
    "mpa",
    28,
    21,
    8,
    15,
    "longa",
    "fecho meia-lua dourado",
    "tampa larga e textura"
  ],
  [
    "Bolsa Camel com Tampa Creme",
    "camel",
    "creme",
    "pb",
    26,
    18,
    7,
    12,
    "curta + corrente",
    "fecho redondo dourado",
    "estrutura clássica"
  ],
  [
    "Bolsa Creme com Tampa Canela",
    "creme",
    "canela",
    "mpa",
    26,
    18,
    7,
    12,
    "curta + corrente",
    "fecho redondo dourado",
    "contorno canela"
  ],
  [
    "Bolsa Café com Tampa Baunilha",
    "marrom café",
    "baunilha",
    "mpa",
    27,
    19,
    7,
    13,
    "curta + corrente",
    "fecho redondo dourado",
    "contraste escuro e claro"
  ],
  [
    "Bolsa Caramelo com Tampa de Contorno Duplo",
    "caramelo",
    "creme",
    "pb",
    27,
    19,
    8,
    13,
    "curta + corrente",
    "fecho oval dourado",
    "tampa clara com borda caramelo"
  ],
  [
    "Bolsa Taupe com Tampa Marfim",
    "taupe",
    "marfim",
    "mpa",
    26,
    18,
    7,
    12,
    "curta + corrente",
    "fecho redondo dourado",
    "tons neutros"
  ],
  [
    "Bolsa Pink com Corrente",
    "pink",
    "pink",
    "pb",
    25,
    17,
    6,
    12,
    "corrente",
    "fecho de encaixe dourado",
    "clutch tiracolo"
  ],
  [
    "Bolsa Mostarda com Contorno Cinza",
    "mostarda",
    "cinza claro",
    "pb",
    28,
    20,
    7,
    13,
    "longa",
    "fecho de encaixe dourado",
    "tampa mostarda com borda cinza"
  ],
  [
    "Bolsa Rosé e Creme",
    "creme",
    "rosé",
    "mpa",
    27,
    19,
    7,
    13,
    "curta + longa",
    "fecho redondo dourado",
    "tampa e bordas rosé"
  ],
  [
    "Bolsa Azul e Creme com Motivo Floral",
    "azul royal",
    "creme",
    "pb",
    27,
    22,
    7,
    0,
    "duas curtas",
    "botão magnético interno",
    "faixas e motivo floral central"
  ],
  [
    "Bolsa Creme com Moldura Marrom",
    "creme",
    "marrom",
    "pb",
    29,
    20,
    8,
    13,
    "longa",
    "fecho de encaixe dourado",
    "moldura marrom e tampa clara"
  ],
  [
    "Bolsa Marsala de Alça Curta",
    "marsala",
    "marsala",
    "mpa",
    29,
    21,
    8,
    15,
    "curta",
    "fecho redondo dourado",
    "bolsa estruturada"
  ],
  [
    "Bolsa Squares Rosé e Creme",
    "rosé",
    "creme",
    "pb",
    30,
    21,
    8,
    0,
    "duas curtas",
    "botão magnético interno",
    "seis quadrados florais"
  ],
  [
    "Bolsa Fúcsia com Tampa Retangular",
    "fúcsia",
    "fúcsia",
    "pb",
    28,
    18,
    7,
    13,
    "longa",
    "fecho de encaixe dourado",
    "tampa larga"
  ],
  [
    "Bolsa Mostarda com Faixas Creme",
    "mostarda",
    "creme",
    "mpa",
    28,
    21,
    7,
    12,
    "curta",
    "fecho de encaixe dourado",
    "faixas horizontais"
  ],
  [
    "Bolsa Oliva Boho com Flores Creme",
    "verde oliva",
    "creme",
    "pb",
    27,
    23,
    7,
    0,
    "longa",
    "botão magnético interno",
    "fileira de flores e faixas"
  ],
  [
    "Bolsa Verde Petróleo Tiracolo",
    "verde petróleo",
    "verde petróleo",
    "mpa",
    26,
    20,
    7,
    13,
    "longa",
    "fecho de encaixe dourado",
    "tampa arredondada"
  ],
  [
    "Bolsa Lilás com Fecho Dourado",
    "lilás",
    "lilás",
    "mpa",
    27,
    19,
    7,
    13,
    "longa",
    "fecho de torniquete retangular",
    "tampa larga lilás"
  ]
];
const glossary: StitchGlossaryItem[] = [
 {abbr:'corr',name:'Correntinha',explanation:'Puxe uma laçada pela alça da agulha.'},
 {abbr:'pb',name:'Ponto baixo',explanation:'Insira a agulha, puxe uma laçada, lace e passe pelas duas alças.'},
 {abbr:'mpa',name:'Meio ponto alto',explanation:'Lace, insira a agulha, puxe uma laçada, lace e passe pelas três alças.'},
 {abbr:'pa',name:'Ponto alto',explanation:'Lace, insira, puxe uma laçada e feche duas alças por vez.'},
 {abbr:'pbx',name:'Ponto baixíssimo',explanation:'Puxe o fio pelo ponto de base e pela alça da agulha.'},
 {abbr:'dim',name:'Diminuição',explanation:'Feche dois pontos consecutivos juntos para obter um ponto.'},
 {abbr:'AM',name:'Anel mágico',explanation:'Laço ajustável para iniciar uma volta.'}
];
const chainFlower = 'Faça 8 pb em um anel mágico e feche com pbx. Para cada um dos 8 pontos, faça no mesmo ponto (pbx, 2 corr, 2 pa, 2 corr, pbx); repita 8 vezes. Arremate, deixando fio para costurar.';

export const BAG_RECIPES: Recipe[] = MODELS.map((model,i) => {
 const [title,base,contrast,stitch,w,h,d,flap,handle,closure,detail]=model;
 const item=catalog[i];
 const square=i===21, floral=[5,18,24].includes(i), stripe=[18,23,24].includes(i);
 // Reference swatch: 12 sts / 10 cm; 12 pb or 10 mpa rows / 10 cm.
 const n=Math.round(w*1.2), rows=Math.round(h*(stitch==='pb'?1.2:1)), gusset=Math.round(d*1.2);
 const stripRows=Math.round((w+2*h)*(stitch==='pb'?1.2:1));
 const lidRows=Math.max(3,Math.round(flap*(stitch==='pb'?1.2:1)));
 const colorLid=[3,16,19,23].includes(i)?base:contrast;
 const rim=[0,2,6,7,10,11,12,14,15,20,22,25,26].includes(i)?base:contrast;
 const start=stitch==='pb'?1:2;
 const steps: RecipeStep[]=[];let total=0;
 const add=(name:string,instruction:string,count?:string,r=0)=>{
   const a=total+1; total+=r;
   steps.push({number:steps.length+1,title:name,instruction, ...(r?{rowsRange:r===1?'Carreira '+a:'Carreiras '+a+' a '+total}:{}),...(count?{stitchCount:count}:{})});
 };
 const panel=(part:string)=>{
  add(part+' — primeira carreira', 'Com '+base+', faça '+(n+start)+' corr. Trabalhe '+stitch+' a partir da '+(start+1)+'ª corr a contar da agulha, até o fim. As corr de subida não contam como ponto. Vire.',n+' '+stitch,1);
  if(stripe){
   const b=Math.max(2,Math.floor(rows/3)),c=Math.max(2,Math.floor(rows/3));
   add(part+' — faixa inferior','Suba '+start+' corr, trabalhe '+n+' '+stitch+' em toda carreira e vire. Repita '+(b-1)+' vezes na cor '+base+'.',n+' '+stitch+' por carreira',b-1);
   add(part+' — faixa clara','Troque para '+contrast+' na última laçada da carreira anterior. Faça '+c+' carreiras de '+n+' '+stitch+', virando e subindo '+start+' corr sem contar como ponto.',n+' '+stitch+' por carreira',c);
   add(part+' — faixa superior','Volte à cor '+base+' e faça '+(rows-b-c)+' carreiras iguais, arrematando ao final. Confira '+w+' × '+h+' cm aproximadamente.',n+' '+stitch+' por carreira',rows-b-c);
  }else{
   add(part+' — corpo reto','Faça '+(rows-1)+' carreiras em '+stitch+', um ponto em cada ponto da carreira anterior. Suba '+start+' corr, vire e mantenha a contagem em todas as carreiras. Arremate. Compare com '+w+' × '+h+' cm; ajuste a tensão antes de repetir o painel.',n+' '+stitch+' por carreira',rows-1);
  }
 };
 add('Amostra e preparação','Faça uma amostra de pelo menos 15 × 15 cm em '+stitch+'. Meça o centro: a referência é 12 pontos e '+(stitch==='pb'?12:10)+' carreiras em 10 cm. Se a sua tensão divergir, ajuste a agulha ou recalcule pontos e carreiras proporcionalmente. As medidas são aproximadas. Separe marcadores, ferragens e forro.');
 if(square){
  // 6 large granny squares, 3 per face; instructions for a classic 4-round square.
  for(let k=1;k<=6;k++){
   add('Quadrado '+k+' — centro','Com creme, faça AM. Suba 3 corr (contam como 1 pa), faça 2 pa, 2 corr; repita (3 pa, 2 corr) mais 3 vezes no anel. Feche com pbx na terceira corr e aperte o anel.','12 pa e 4 espaços de 2 corr',1);
   add('Quadrado '+k+' — volta 2','Com rosé, caminhe até um canto. Em cada canto faça (3 pa, 2 corr, 3 pa); faça 1 corr entre cantos. Feche com pbx. Na primeira concha as 3 corr iniciais substituem o primeiro pa.','24 pa e 4 cantos',1);
   add('Quadrado '+k+' — volta 3','Com creme, faça (3 pa, 2 corr, 3 pa) em cada canto, e 3 pa em cada espaço lateral de 1 corr; separe grupos por 1 corr. Feche com pbx, usando 3 corr no lugar do primeiro pa.','36 pa e 4 cantos',1);
   add('Quadrado '+k+' — volta 4','Com rosé, repita os cantos (3 pa, 2 corr, 3 pa) e faça 3 pa em cada um dos 2 espaços laterais por lado, separados por 1 corr. Feche com pbx. Bloqueie sem esticar até aproximadamente 10 cm de lado.','48 pa e 4 cantos',1);
  }
  add('Montagem dos quadrados','Una 3 quadrados lado a lado para a frente e outros 3 para as costas. Use agulha de tapeçaria e costura pelas alças externas, sem apertar. Cada faixa deve medir cerca de 30 × 10 cm. Se necessário, adicione uma volta de pb a cada quadrado antes da união.');
  for(const face of ['Frente','Costas']){
   add(face+' — faixa inferior','Com rosé, distribua '+n+' pb uniformes na borda inferior dos 3 quadrados e faça 6 carreiras no total, 1 corr de subida não conta. Vire ao fim de cada carreira.',n+' pb por carreira',6);
   add(face+' — faixa superior','Na borda superior, distribua '+n+' pb em creme e faça 6 carreiras no total. Termine com rosé. Se a altura não atingir 21 cm, ajuste ambas as faixas igualmente.',n+' pb por carreira',6);
  }
 }else{panel('Painel da frente');panel('Painel das costas');}
 add('Faixa lateral e fundo — início','Com '+base+', faça '+(gusset+start)+' corr. Trabalhe '+gusset+' '+stitch+' a partir da '+(start+1)+'ª corr da agulha. Vire.',gusset+' '+stitch,1);
 add('Faixa lateral e fundo — comprimento','Continue por '+(stripRows-1)+' carreiras retas, com '+gusset+' '+stitch+' por carreira. Meça a faixa: deve contornar uma lateral, o fundo e a outra lateral dos painéis (cerca de '+(w+2*h)+' cm). Ajuste o comprimento antes de arrematar.',gusset+' '+stitch+' por carreira',stripRows-1);
 add('Montagem da bolsa','Marque o meio da faixa e o meio inferior dos dois painéis. Alinhe os marcadores. Costure ou una com pbx pelo avesso, acompanhando fundo e laterais sem franzir. Distribua as carreiras de forma uniforme ao longo das bordas. Vire para o direito. Confira a simetria e a profundidade.');
 if(flap){
  add('Tampa — início','Com '+colorLid+', faça '+(n+start)+' corr. Trabalhe '+n+' '+stitch+' a partir da '+(start+1)+'ª corr. Vire.',n+' '+stitch,1);
  add('Tampa — comprimento','Faça '+(lidRows-3)+' carreiras retas, mantendo '+n+' '+stitch+' em cada. Deixe as últimas duas carreiras para modelar os cantos.',n+' '+stitch+' por carreira',lidRows-3);
  add('Tampa — cantos arredondados','Na primeira carreira de acabamento, faça uma dim nos dois primeiros e nos dois últimos pontos, e 1 '+stitch+' nos restantes. Vire e repita a mesma diminuição nas duas extremidades. A tampa deve cobrir a frente sem ultrapassar a base.',(n-2)+' -> '+(n-4)+' pontos',2);
  add('Contorno e fixação da tampa','Contorne as três bordas livres da tampa com pb em '+rim+'; nos cantos faça 2 pb se necessário para não repuxar. '+([3,11,13,16,17,19].includes(i)?'Faça uma segunda volta em contraste, mantendo o contorno visível. ':'')+'Costure a borda reta da tampa à parte superior traseira, com pontos firmes. Feche a tampa sobre a frente antes de marcar a posição da ferragem.');
 }
 if(floral||square){
  if(square)add('Detalhes florais','Para ressaltar o centro de cada quadrado, opcionalmente aplique uma pequena flor em creme: '+chainFlower+' Costure as pétalas pelo avesso sem deformar a peça.');
  else if(i===5)add('Flor frontal em rosa e amarelo','Com amarelo inicie o centro, depois use rosa nas pétalas: '+chainFlower+' Faça folhas em verde com 6 corr, volte com pbx, pb, mpa, pa, pb; arremate. Costure uma flor grande no centro e folhas em volta, conforme a referência.');
  else if(i===18)add('Motivo floral central','Em creme, '+chainFlower+' Use azul no miolo se preferir. Costure o motivo no centro da frente e faça um contorno quadrado em pb ao redor, com 3 pb nos cantos; prenda com pontos invisíveis.');
  else add('Fileira de flores creme','Faça 5 flores pequenas em creme: '+chainFlower+' Distribua sobre a faixa superior da frente e costure individualmente, deixando espaço entre elas.');
 }
 add('Borda superior','Com '+rim+', contorne a abertura com uma volta de pb, distribuídos uniformemente e sem franzir. Termine com pbx e arremate. Reforce as laterais onde ficarão as alças.');
 const chain=handle.includes('corrente'),short=handle.includes('curta'),long=handle.includes('longa'),two=handle.includes('duas');
 if(short||long){
  const len=short?Math.round(32*(stitch==='pb'?1.2:1)):Math.round(105*(stitch==='pb'?1.2:1));
  const makeHandle=(label:string,r:number)=>{
   add(label+' — início','Com '+rim+', faça 6 corr e 5 pb a partir da segunda corr. Vire.', '5 pb',1);
   add(label+' — comprimento','Faça '+(r-1)+' carreiras de 5 pb, subindo 1 corr que não conta como ponto. Meça a alça: '+(label.includes('longa')?'cerca de 100–110 cm':'cerca de 30–35 cm')+'. Reforce com fita interna se desejar; ajuste ao corpo.', '5 pb por carreira',r-1);
  };
  // All handles are in pb, so use pb row gauge independent of the body stitch.
  if(short){makeHandle('Alça curta 1',38);if(two)makeHandle('Alça curta 2',38);}
  if(long)makeHandle('Alça longa',126);
  add('Fixação das alças','Prenda as extremidades em pontos simétricos. '+(two?'Costure uma alça em cada painel, com as extremidades afastadas da borda lateral. ':'Fixe a alça curta, se houver, no topo da bolsa; a longa, se houver, nas argolas laterais. ')+'Costure várias passadas e teste a sustentação com pouco peso antes de usar.');
 }
 if(chain)add('Corrente removível','Instale duas argolas laterais reforçadas e encaixe uma corrente de bolsa de aproximadamente 100–120 cm com mosquetões. Não prenda a corrente em um único ponto do crochê.');
 if(i===6)add('Tassel lateral','Corte cerca de 25 fios de 18 cm, dobre no meio, amarre o topo e envolva o pescoço com fio. Apare e fixe na argola lateral.');
 add('Fecho e forro','Posicione '+closure+' com a bolsa fechada. Marque ambas as partes, reforce pelo avesso com tecido ou placa própria e instale conforme o fabricante. Faça forro de tecido medido na bolsa montada, com margem de costura de 1 cm, e costure manualmente sob a borda. Esconda pontas, confira o fecho e teste com carga leve.');
 return {id:item.id,title,category:'Bolsas',difficulty:square||floral?'Avançado':'Intermediário',estimatedMinutes:square?480:360,yarn:'Fio de algodão encorpado ou náutico 3–4 mm',yarnAmount:'Estimativa: 400–650 g, conforme tensão e alças',hookSize:'4–5 mm (ajuste pela amostra)',finishedSize:'aprox. '+w+' × '+h+' × '+d+' cm',imageUrl:item.imageUrl,curated:false,summary:'Modelo '+detail+'. Receita autoral inspirada na imagem, com medidas ajustáveis.',materials:['Fio '+base+(contrast!==base?' e '+contrast:'')+' (quantidade estimada de 400–650 g)','Agulha de crochê 4–5 mm, agulha de tapeçaria, tesoura, marcadores e fita métrica',closure,'Tecido para forro e reforço das ferragens',...(chain?['Corrente com mosquetões e duas argolas']:[]),...(long||short?['Argolas ou reforço para as alças']:[])],targetRows:total,stitchGlossary:glossary,needsTechnicalReview:true,reviewNote:'Receita autoral de referência inspirada em imagem gerada por IA, sem amostra física testada. Pontos, medidas e resultado visual podem variar. Faça a amostra e confira o encaixe das partes antes de concluir.',steps};
});
