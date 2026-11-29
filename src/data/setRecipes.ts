import type { Recipe, RecipeStep, StitchGlossaryItem } from '../types/crochet';

type Top = 'alto'|'alças'|'bojo'|'manga curta'|'manga sino'|'assimétrico';
type Bottom = 'saia'|'short'|'calça';
type Pattern = 'rede'|'leques'|'floral'|'fechado';
type Model = [string,string,Top,Bottom,number,Pattern,number];
const MODELS: Model[] = [["Areia Floral com Saia Longa e Fenda","cru","alto","saia",95,"floral",55],["Pantalona Marfim em Losangos","marfim","alças","calça",72,"rede",0],["Conjunto Mini Saia Flores do Mar","cru","bojo","saia",42,"floral",0],["Short Floral Lavanda e Creme","creme e lavanda","bojo","short",10,"floral",0],["Pantalona Hibisco com Barra Floral","cru","alças","calça",72,"floral",0],["Short Marfim com Manga Curta","marfim","manga curta","short",12,"rede",0],["Saia Longa Rendada em Faixas","cru","bojo","saia",93,"floral",0],["Pantalona de Faixas Florais e Laço","cru","bojo","calça",73,"floral",0],["Short Laranja com Squares Florais","cru e laranja","bojo","short",11,"floral",0],["Mini Saia Flores Terracota","cru e terracota","bojo","saia",42,"floral",0],["Saia Midi Marinho com Fenda","azul marinho","bojo","saia",78,"leques",52],["Pantalona Cru com Laterais Rendadas","cru","alto","calça",74,"leques",0],["Pantalona Vinho e Manga Sino","vinho","manga sino","calça",74,"leques",0],["Mini Saia Terracota em Faixas","terracota","alças","saia",42,"floral",0],["Short Oliva com Manga Curta Floral","verde oliva","manga curta","short",12,"floral",0],["Short Amarelo Manteiga em Conchas","amarelo manteiga","alças","short",11,"leques",0],["Saia Midi Ferrugem e Manga Curta","ferrugem","manga curta","saia",72,"leques",0],["Pantalona Marinho com Barra Rendada","azul marinho","alças","calça",73,"leques",0],["Short Oliva de Alças Finas","verde oliva","alças","short",12,"fechado",0],["Pantalona Branca de Mandalas","branco","bojo","calça",74,"floral",0],["Saia Longa Terracota com Fenda Floral","terracota","bojo","saia",94,"floral",58],["Mini Saia Amarelo de Ombro Único","amarelo manteiga","assimétrico","saia",42,"leques",0],["Saia Longa Oliva em Losangos com Fenda","verde oliva","bojo","saia",94,"leques",58],["Saia Longa Ferrugem de Mandalas","ferrugem","bojo","saia",93,"floral",0],["Saia Longa Marinho em Ponto Rede","azul marinho","alças","saia",96,"rede",0],["Saia Midi Mostarda em Flores","mostarda","alças","saia",65,"floral",0],["Saia Longa Marfim com Leques","marfim","alças","saia",94,"leques",0],["Saia Longa Branca e Areia Bicolor","branco e areia","alças","saia",96,"floral",0]];
const glossary: StitchGlossaryItem[] = [
 {abbr:'corr',name:'Correntinha',explanation:'Puxe o fio pela alça da agulha.'},
 {abbr:'pb',name:'Ponto baixo',explanation:'Puxe uma laçada pelo ponto e feche as duas alças.'},
 {abbr:'pa',name:'Ponto alto',explanation:'Lace, puxe uma alçada pelo ponto e feche duas alças de cada vez.'},
 {abbr:'pbx',name:'Ponto baixíssimo',explanation:'Puxe o fio pelo ponto e pela alça que está na agulha.'},
 {abbr:'dim',name:'Diminuição',explanation:'Feche dois pa juntos para reduzir um ponto.'},
 {abbr:'AM',name:'Anel mágico',explanation:'Laço ajustável para iniciar o motivo circular.'},
];
const patternText: Record<Pattern,string> = {
 fechado:'Trabalhe 1 pa em cada ponto, sem contar as 2 corr de subida. Mantenha a contagem.',
 rede:'Use uma quantidade par de pontos nas voltas: alterne 1 pa e 1 corr pulando um ponto de base. Na próxima volta, faça pa sobre pa e dentro de cada espaço, recuperando a contagem original.',
 leques:'Sobre uma base de múltiplos de 6, repita 1 pb, pule 2 pontos, 5 pa no próximo, pule 2 pontos. Na volta seguinte, faça pa em cada pb e em cada pa do leque. Alterne as duas voltas.',
 floral:'Alterne 2 voltas de pa e 2 de rede (1 pa, 1 corr, pule 1 ponto; na segunda, recupere o ponto pulado com 1 pa dentro do espaço). Reserve as faixas de motivos florais descritas adiante.',
};
const flower='No AM faça 8 pb e feche com pbx. Em cada pb faça pbx, 2 corr, 2 pa, 2 corr e pbx no mesmo ponto. Feche o centro e arremate. Para formar uma faixa vazada, contorne cada flor com arcos de 5 corr presos entre as pétalas; na volta seguinte faça arcos de 5 corr presos no meio dos arcos anteriores. Bloqueie cada motivo até a mesma medida, una arcos vizinhos com pbx durante a última volta. Ajuste as faixas com uma carreira de pa uniformemente distribuídos antes de unir ao corpo.';
const round6=(n:number)=>Math.max(6,Math.round(n/6)*6);
function make(model:Model,index:number):Recipe {
 const [title,color,top,bottom,length,pattern,slit]=model;
 const id='conjunto-'+String(index+1).padStart(3,'0');
 const steps: RecipeStep[]=[];
 let rows=0;
 const add=(title:string,instruction:string,n=0,stitchCount?:string)=>{
  const first=rows+1;rows+=n;
  steps.push({number:steps.length+1,title,instruction,...(n?{rowsRange:n===1?'Carreira '+first:'Carreiras '+first+' a '+rows}:{}),...(stitchCount?{stitchCount}:{})});
 };
 const repeat=(label:string,n:number,instruction:string,count?:string)=>{
  while(n>0){const k=Math.min(n,30);add(label,'Trabalhe '+k+' carreiras/voltas. '+instruction,k,count);n-=k;}
 };
 const pat=patternText[pattern];
 add('Medidas, amostra e planejamento','Meça busto, abaixo do busto, cintura, quadril, altura do gancho (para calça ou short), coxa e comprimento. Faça uma amostra de 15 × 15 cm no ponto escolhido, lave e seque na horizontal. Exemplo: 16 pontos e 10 carreiras em 10 cm. Os números de referência abaixo usam busto 92 cm, cintura 76 cm e quadril 100 cm. Recalcule pela própria amostra: largura em cm × pontos/cm, altura em cm × carreiras/cm. Não use a contagem de exemplo sem medir. Os pontos de base são ajustados para múltiplos de 6 nas voltas circulares.');
 add('Peça 1 — planejar a parte de cima','Use fio '+color+'. Defina a altura do cropped e a medida real abaixo do busto. A parte de cima deve ter cobertura e sustentação suficientes; prove as alças e o busto antes de unir. Faça forro se desejar mais cobertura.');
 if(top==='bojo'){
  const cup=25;
  for(const side of ['esquerdo','direito']){
   add('Top — bojo '+side+' base','Faça '+(cup+2)+' corr e trabalhe '+cup+' pa desde a terceira corr da agulha. As 2 corr de subida não contam como ponto. Ajuste a largura à base real do busto.',1,cup+' pa');
   add('Top — bojo '+side+' modelagem','Vire. Em cada carreira, faça uma dim nos primeiros dois e nos últimos dois pa; trabalhe pa nos demais. Repita até restarem 3 pa. Intercale carreiras sem diminuição se precisar de maior altura e mantenha os dois bojos iguais.',11,'23 -> 21 -> 19 -> 17 -> 15 -> 13 -> 11 -> 9 -> 7 -> 5 -> 3 pa');
  }
  add('Top — faixa abaixo do busto','Faça uma correntinha de comprimento equivalente à medida real abaixo do busto mais a folga da amarração. No exemplo, 126 corr formam uma faixa de cerca de 79 cm. Trabalhe 1 pa em cada corr começando na terceira com 2 corr extras de subida. Confira o ajuste; mantenha a faixa aberta para amarrar.',1,'126 pa no exemplo');
  repeat('Top — corpo da faixa',7,pat+' Em carreiras de ida e volta, adapte os pontos de borda para não perder a largura; faça pa fechado se precisar reforçar.');
  add('Top — unir bojos e alças','Marque o centro da faixa, costure as bases dos bojos e ajuste as laterais. Para cada alça faça correntinhas do comprimento medido, volte em pb para reforçar e fixe nas costas ou amarre no pescoço conforme a referência. Experimente antes de arrematar.');
 } else {
  const panel=round6((92+4)/2*1.6);
  for(const side of ['frente','costas']){
   add('Top — painel '+side,'Faça '+(panel+2)+' corr e trabalhe '+panel+' pa desde a terceira corr. Vire e suba 2 corr que não contam como ponto.',1,panel+' pa');
   repeat('Top — trama '+side,17,pat+' Trabalhe em ida e volta mantendo os pontos de borda e confira a medida da peça.');
  }
  if(top==='alto')add('Top — decote alto','Na frente, trabalhe sobre a faixa central do busto, reduzindo 1 ponto de cada lado em carreiras alternadas até a largura desejada do pescoço. Faça duas tiras de corr reforçadas em pb. Nas costas, termine abaixo das cavas e ajuste a amarração.');
  else if(top==='assimétrico')add('Top — ombro único','Faça carreiras curtas de pa na parte superior dos dois painéis, aumentando a altura do lado da alça e reduzindo em direção à cava oposta. Trabalhe uma alça com cerca de 8 pontos e ajuste sua altura antes de costurar no ombro. Reforce a borda livre em pb.');
  else add('Top — decote e ombros','Marque as posições das alças ou ombros. Faça as duas alças simétricas de pa ou corr reforçadas em pb, conforme a referência. Para decote quadrado, mantenha a borda central reta; para decote em V, diminua junto ao centro em carreiras alternadas. Prove antes de unir.');
  add('Top — montar','Costure os painéis pelas laterais, deixando as cavas abertas. Una os ombros ou alças e ajuste o decote ao corpo sem repuxar.');
  if(top==='manga curta'||top==='manga sino'){
   const n=top==='manga sino'?42:12;
   for(const side of ['esquerda','direita']){
    add('Top — base da manga '+side,'Distribua pa ao redor da cava, deixando folga para o braço. Feche com pbx, suba 2 corr que não contam.',1);
    repeat('Top — manga '+side,n-1,pat+(top==='manga sino'?' Acrescente dois pa em lados opostos a cada 4 voltas para abrir a manga; recupere a base antes de fazer leques.':' Mantenha as duas mangas iguais e finalize na altura do braço.'));
   }
  }
 }
 if(pattern==='floral')add('Top — faixa de flores','Faça motivos conforme a amostra: '+flower+' Posicione a faixa na barra ou no centro do top de acordo com a foto. Una à borda sem apertar e deixe espaço para o ajuste.');
 add('Top — acabamento','Contorne cavas, decote e barra em pb. Para conchas, use uma base de múltiplos de 6 e trabalhe a volta de leques. Esconda os fios. Prove a primeira peça separadamente.');
 add('Peça 2 — planejar '+bottom,'Calcule a largura pelo maior perímetro entre cintura e quadril, com folga de vestir. Exemplo: quadril 100 cm + 6 cm de folga, a 1,6 pontos/cm, arredondado para 168 pontos. A cintura será ajustada por cordão ou elástico, não por um cós rígido estreito. Marque o centro da frente, costas e laterais.');
 const hip=168;
 add('Parte inferior — cós','Faça '+hip+' corr sem torcer e feche com pbx. Faça 1 pa por corr; 2 corr de subida não contam. Confira se a base passa pelo quadril. Trabalhe um cós de aproximadamente 4 cm, mantendo a contagem.',1,hip+' pa no exemplo');
 repeat('Parte inferior — cós',2,'Faça pa em toda a volta e feche com pbx.',hip+' pa por volta');
 add('Parte inferior — passa-fita','Faça (1 pa, 1 corr, pule 1 ponto) até fechar a volta. Na próxima volta recupere a base com pa sobre pa e dentro de cada espaço.',2);
 if(bottom==='saia'){
  const straight=slit?Math.max(10,length-slit-5):Math.max(10,length-5);
  repeat('Saia — corpo',straight,pat+' Mantenha a circunferência até o quadril; para caimento evasê, distribua aumentos em voltas de pa fechado, testando o caimento e ajustando a base para a próxima repetição.');
  if(slit)repeat('Saia — fenda lateral',slit,'Pare de fechar as voltas no ponto marcado da lateral e passe a trabalhar em ida e volta até a barra. '+pat+' Reforce ambas as bordas da abertura; a fenda deve ficar aproximadamente '+slit+' cm.');
  if(pattern==='floral')add('Saia — faixas de flores','Faça motivos com a mesma técnica do top. '+flower+' Monte as faixas na largura da saia, deixando a abertura onde houver fenda. Para inserir faixas, substitua trechos da trama pela altura real dos motivos (não acrescente comprimento indiscriminadamente). Una com pbx ou costura invisível.');
 }else{
  const rise=28;
  repeat('Short/calça — quadril e gancho',rise-5,pat+' Trabalhe até a altura real do gancho. Para aumentar a altura das costas, faça carreiras curtas adicionais e prove. Não divida as pernas até a peça chegar confortavelmente ao entrepernas.');
  add('Divisão das pernas — reforço do entrepernas','Marque centro da frente e centro das costas. Faça uma ponte de 12 corr entre os dois centros; trabalhe metade da circunferência (84 pontos no exemplo) e as 12 corr do reforço, fechando a primeira perna com pbx. Para a outra perna use a outra metade e a face oposta das mesmas corr. Ajuste o comprimento da ponte conforme a largura real do entrepernas. Confira se cada abertura passa pela coxa e se há folga para sentar.',1,'96 pontos por perna no exemplo');
  for(const side of ['esquerda','direita']){
   repeat('Perna '+side+' — comprimento',length,pat+' Trabalhe em voltas a partir da divisão, feche com pbx e mantenha a mesma medida nas duas pernas. '+(bottom==='calça'?'Para pantalona, preserve ou aumente a circunferência gradualmente até a barra, em voltas de pa fechado antes de retomar o ponto fantasia.':'Confira o comprimento interno e faça o acabamento acima do joelho.'));
  }
  if(pattern==='floral')add('Parte inferior — flores e faixas','Faça motivos com a técnica do top. '+flower+' Monte faixas iguais nas duas pernas, substituindo uma seção de mesma altura da trama ou usando como aplicação. Não coloque emendas rígidas no entrepernas.');
 }
 add('Cordão, barra e prova final','Faça um cordão de correntinhas com comprimento da cintura mais 40–50 cm; volte em pb e passe pelos espaços do cós. Prenda tasséis se desejar. Contorne barras e fendas em pb ou leques conforme a referência. Costure forro confortável quando necessário. Lave conforme o rótulo, seque na horizontal e confira o caimento das duas peças. Ajuste pela amostra antes de finalizar.');
 return {id,title:'Conjunto '+title,category:'Conjuntos',difficulty:bottom==='calça'||pattern==='floral'||top==='manga sino'?'Avançado':'Intermediário',estimatedMinutes:bottom==='short'?840:bottom==='calça'?1680:1440,yarn:'Algodão mercerizado de verão',yarnAmount:bottom==='short'?'Estimativa inicial: 400–700 g para as duas peças':bottom==='calça'?'Estimativa inicial: 800–1500 g para as duas peças':'Estimativa inicial: 600–1200 g para as duas peças',hookSize:'2,5–3,5 mm; ajuste à amostra',finishedSize:bottom==='saia'?'Saia de referência '+length+' cm a partir da cintura; top ajustável':'Comprimento interno '+length+' cm; gancho, cintura e top ajustáveis',imageUrl:'/summer-catalog/conjuntos/'+id+'.webp',curated:false,summary:'Duas peças de crochê em '+color+': top e '+bottom+'. Receita autoral de referência ajustável, com instruções para ambas as peças.',materials:['Fio de algodão em '+color,'Agulha 2,5–3,5 mm e agulha de tapeçaria','Marcadores, fita métrica e tesoura','Forro leve, cordão ou elástico próprio para vestuário'],targetRows:rows,stitchGlossary:glossary,needsTechnicalReview:true,reviewNote:'Receita autoral aproximada inspirada em imagem ilustrativa gerada por IA. Não corresponde ao gráfico original da foto e não foi testada fisicamente. As contagens de carreiras são referências para controle do projeto; ajuste todas as medidas, folgas e caimento com sua amostra e provas. O resultado pode variar.',steps};
}
export const SET_RECIPES: Recipe[] = MODELS.map(make);
