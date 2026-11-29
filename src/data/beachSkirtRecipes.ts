import type { Recipe, RecipeStep, StitchGlossaryItem } from '../types/crochet';

type Model = [string,string,string,number,string,string];
const MODELS: Model[] = [["Turquesa Leques do Mar","turquesa","leques",90,"fenda",""],["Pareô Coral em Leques","coral","leques",70,"envelope",""],["Areia Rede e Conchas","cru","faixas",85,"fenda",""],["Pareô Amarelo Solar","amarelo","leques",72,"envelope",""],["Branca Ondas da Praia","branco","faixas",95,"fenda",""],["Pareô Terracota Curto","terracota","leques",45,"envelope",""],["Longa Areia Floral","bege areia","floral",90,"fenda",""],["Oliva Rede com Flores","verde oliva","floral",95,"envelope",""],["Midi Branca Margaridas","branco","floral",75,"envelope",""],["Terracota Faixas Rendadas","terracota","faixas",95,"fenda",""],["Turquesa Flores em Faixas","turquesa","floral",90,"envelope",""],["Coral Losangos e Rede","coral","rede",90,"fenda",""],["Curta Turquesa com Franjas","turquesa","floral",38,"envelope","franjas"],["Mini Amarelo Rede e Leques","amarelo ouro","rede",35,"envelope",""],["Pareô Branco Assimétrico","branco","faixas",54,"envelope",""],["Preta Mandalas com Franjas Longas","preto","floral",45,"envelope","franjas longas"],["Curta Ferrugem em Faixas","ferrugem","faixas",43,"envelope",""],["Mini Areia em Conchas","bege","leques",38,"reta",""],["Pink Jardim de Flores","pink","floral",39,"reta",""],["Mini Branca em Filet","branco","faixas",37,"reta",""],["Bordô Rede com Franjas","bordô","rede",65,"envelope","franjas"],["Lilás Flores do Mar","lilás","floral",70,"reta",""],["Amarela Assimétrica com Flores","amarelo","floral",58,"envelope",""],["Pink Colunas e Flores","pink","faixas",68,"reta",""],["Rosa Conchas em Camadas","rosa","leques",40,"reta",""],["Verde Colunas Vazadas","verde esmeralda","colunas",65,"envelope",""],["Cru Quadrados Rendados","cru","quadrados",52,"envelope",""],["Lavanda Ondas Chevron","lavanda","faixas",55,"reta",""],["Azul Royal com Margaridas","azul royal, branco e amarelo","rede",48,"envelope","margaridas"],["Mini Tropical Multicolorida","cru, amarelo, pink, azul e laranja","listras",38,"reta",""]];
const glossary: StitchGlossaryItem[] = [
 {abbr:'corr',name:'Correntinha',explanation:'Puxe o fio pela alça da agulha.'},
 {abbr:'pb',name:'Ponto baixo',explanation:'Insira a agulha e puxe o fio; feche as duas alças.'},
 {abbr:'pa',name:'Ponto alto',explanation:'Lace, insira a agulha, puxe o fio e feche duas alças de cada vez.'},
 {abbr:'pbx',name:'Ponto baixíssimo',explanation:'Passe o fio pelo ponto e pela alça da agulha.'},
 {abbr:'AM',name:'Anel mágico',explanation:'Laço ajustável para iniciar motivos circulares.'}
];
const net='R1: faça 1 pa no primeiro ponto, repita (1 corr, pule 1 ponto, 1 pa no próximo) até o fim. R2: faça 1 pa em cada pa e 1 pa em cada espaço de corr. Repita R1 e R2. As 2 corr de subida não contam como ponto.';
const fans='R1: 1 pb no primeiro ponto; repita (pule 2 pontos, 5 pa no seguinte, pule 2, 1 pb no seguinte). R2: faça 1 pa em cada pb e em cada pa do leque, recuperando a base original. Repita R1 e R2; 2 corr de subida para pa não contam como ponto.';
const closed='Faça 1 pa em cada ponto, 2 corr de subida sem contar como ponto, vire.';
const columns='R1: faça 1 pa inicial; repita (4 pa, 1 corr, pule 1 ponto, 1 pa). R2: trabalhe sobre os pa e mantenha 1 corr sobre cada espaço. R3: faça 1 pa em cada pa e 1 em cada espaço de corr. Repita as três carreiras.';
const patterns: Record<string,string> = {
 rede:net,
 leques:fans,
 faixas:'Trabalhe 4 carreiras de pa fechado, 4 de rede (dois ciclos completos) e 2 de leques (um ciclo completo). Repita o bloco de 10 carreiras. '+net+' '+fans,
 colunas:columns,
 floral:net,
 quadrados:net,
 listras:'Alterne as cores a cada duas carreiras. Faça uma carreira de grupos: 1 pa inicial, repita (pule 2, 3 pa no próximo, pule 2, 3 pa no próximo) enquanto couber, terminando de forma simétrica. Para manter a contagem sem depender do grupo da borda, use preferencialmente 2 carreiras de pa fechado e 2 de rede em cada sequência de cores. '+net
};
const flower='Faça AM e 8 pb, feche com pbx. Em cada pb faça (pbx, 2 corr, 2 pa, 2 corr, pbx), formando 8 pétalas; arremate deixando fio para costura. Para motivo vazado maior, faça uma volta adicional de arcos de 4 corr unidos com pb entre pétalas.';
const square='No AM faça 3 corr (valem 1 pa), 2 pa e 2 corr; repita (3 pa, 2 corr) mais 3 vezes; feche com pbx. Volta 2: em cada canto faça (3 pa, 2 corr, 3 pa), com 1 corr entre grupos. Nas voltas seguintes, mantenha os cantos e faça 3 pa em cada espaço lateral, separados por 1 corr. Inicie com 3 corr valendo 1 pa e feche na terceira corr. Faça a quantidade de voltas necessária para o lado medido após bloqueio.';
function make(model:Model,i:number):Recipe {
 const [name,color,pattern,length,cut,finish]=model;
 const id='saia-praia-'+String(i+1).padStart(3,'0');
 const steps:RecipeStep[]=[];let rows=0;
 const add=(title:string,instruction:string,count=0,stitchCount?:string)=>{
  const start=rows+1;rows+=count;
  steps.push({number:steps.length+1,title,instruction,...(count?{rowsRange:count===1?'Carreira '+start:'Carreiras '+start+' a '+rows}:{}),...(stitchCount?{stitchCount}:{})});
 };
 const wrap=cut==='envelope',slit=cut==='fenda';
 const hip=100, width=hip+(wrap?24:6);
 const points=Math.round((width*1.6-1)/6)*6+1;
 const height=length-(finish==='franjas longas'?0:4);
 add('Medidas e amostra','Meça cintura, quadril e comprimento desejado. Exemplo: quadril 100 cm, cintura 76 cm. '+(wrap?'Some 20–30 cm ao quadril para sobreposição do pareô.':'Some 4–8 cm de folga ao quadril.')+' Faça amostra de 15 × 15 cm no ponto escolhido, lave e seque na horizontal. Meça os 10 cm centrais. O exemplo usa 16 posições de base e 10 carreiras por 10 cm. Recalcule pontos pela largura e carreiras pela altura; arredonde a base para múltiplo de 6 mais 1. Confira o caimento sobre roupa de banho.');
 add('Cós — início','Faça '+(points+2)+' correntinhas, inicie na terceira corr da agulha e trabalhe 1 pa em cada corr. Faça 2 corr de subida sem contar como ponto e vire. A largura deve ser aproximadamente '+width+' cm neste exemplo, ajustada pela amostra. O cós será regulado pelo cordão.',1,points+' pa');
 add('Cós — reforço e passa-cordão','Faça 1 carreira de pa fechado, 1 de rede para o cordão e 1 de pa fechado recuperando os espaços. Mantenha as bordas firmes e sem apertar. '+net,3,points+' posições de base');
 if(pattern==='quadrados'){
  const cols=Math.max(2,Math.round(width/10));const nr=Math.max(1,Math.round(height/10));
  add('Painel em quadrados','Faça um quadrado de referência de cerca de 10 cm após bloqueio. '+square+' Monte aproximadamente '+cols+' colunas × '+nr+' fileiras no exemplo; ajuste a quantidade e o tamanho dos motivos conforme sua largura e altura. Una os quadrados com pbx pelas alças externas ou costura invisível; mantenha o painel plano e sem repuxar. Complete as bordas com rede para corrigir a medida.');
  add('Unir painel ao cós','Distribua uniformemente os pontos de união ao longo do cós; faça uma carreira de pa sobre os motivos e espaços, ajuste à largura e costure ao cós sem repuxar.',1);
 }else{
  const count=Math.max(1,Math.round(height));
  let left=count;
  while(left>0){const n=Math.min(20,left);add('Corpo — '+(count-left===0?'iniciar textura':'continuar textura'),'Trabalhe '+n+' carreiras de ida e volta no ponto de referência: '+patterns[pattern]+ ' Continue o ciclo de onde parou na etapa anterior; as contagens são posições de base, não necessariamente pontos altos. '+(wrap?'Mantenha as duas extremidades abertas.':'Mantenha o painel aberto até a costura final.')+' Confira a altura pela amostra antes de concluir.',n,points+' posições de base');left-=n;}
 }
 if(pattern==='floral'||finish==='margaridas')add('Motivos florais','Faça os motivos: '+flower+' '+(finish==='margaridas'?'Use miolo amarelo, pétalas brancas e base azul. Distribua três margaridas próximas à lateral do cós.':'Use a cor principal; distribua motivos em faixas ou colunas conforme a foto. Para um efeito vazado, substitua trechos de rede por motivos unidos de mesma largura e altura, testando uma faixa antes de continuar; a alternativa simples é costurar as flores sobre a rede.')+' Não deixe emendas que puxem a malha.');
 add('Modelagem e montagem',wrap?'Mantenha a peça aberta como pareô. Sobreponha as pontas na frente ou lateral e marque a posição do nó. Para barra diagonal, faça um painel de amostra com carreiras encurtadas e, se desejar, adapte a borda inferior: em cada repetição, deixe 6 posições sem trabalhar em um lado, até alcançar o caimento desejado. Reforce a borda diagonal em pb.':'Dobre o painel e una as laterais com costura invisível. '+(slit?'Deixe a abertura lateral desde a barra até aproximadamente '+Math.round(length*.6)+' cm; reforce a parte superior da fenda com pb.':'Feche a lateral completamente.')+' Prove e verifique se passa pelo quadril; o cordão regulará a cintura.');
 add('Cordão regulável','Faça correntinhas até a medida da cintura mais '+(wrap?'70':'45')+' cm, volte em pb e passe pelo cós. '+(wrap?'Se preferir amarração de envelope, prenda um cordão reforçado de 40–60 cm a cada extremidade superior e amarre as duas pontas.':'Deixe pontas iguais na frente.')+' Acrescente dois tasséis com fios de 18 cm dobrados ao meio e, se quiser, contas bem fixadas.');
 if(finish.startsWith('franjas'))add('Franjas da barra','Corte fios de '+(finish==='franjas longas'?'76–90':'24–30')+' cm, dobre em grupos de 2 ou 3 fios e fixe com nó de laçada a cada 2 ou 3 pontos. Apare depois de pendurar. Comprimento final aproximado '+(finish==='franjas longas'?'38–45':'12–15')+' cm. Não inclua as franjas na altura do painel de referência.');
 add('Acabamento e prova final','Contorne a barra e as bordas com pb uniformemente. Para acabamento de leques, ajuste a base para múltiplo de 6 mais 1 e use a carreira R1 do ponto de leques. Esconda as pontas, lave conforme o rótulo e seque na horizontal. Confira sobreposição, ajuste do cordão e liberdade de movimento. A peça é saída de praia e deve ser usada sobre roupa de banho.');
 return {id,title:'Saia de Praia '+name,category:'Saias de praia',difficulty:pattern==='floral'||pattern==='quadrados'?'Avançado':pattern==='rede'?'Iniciante':'Intermediário',estimatedMinutes:length>75?960:length>50?720:420,yarn:'Algodão mercerizado ou fio de verão',yarnAmount:length>75?'Estimativa inicial: 400–750 g':length>50?'Estimativa inicial: 300–550 g':'Estimativa inicial: 180–350 g',hookSize:'2,5–3,5 mm; ajuste pela amostra',finishedSize:'Painel de referência '+length+' cm de altura; ajuste largura, sobreposição e acabamento',imageUrl:'/summer-catalog/saias-praia/'+id+'.webp',curated:false,summary:'Saia de praia em '+color+'; modelo autoral ajustável inspirado na imagem ilustrativa.',materials:['Fio de algodão em '+color,'Agulha de crochê 2,5–3,5 mm, tesoura e agulha de tapeçaria','Marcadores, fita métrica e material para bloqueio','Cordão de crochê; contas ou tasséis opcionais'],targetRows:rows,stitchGlossary:glossary,needsTechnicalReview:true,reviewNote:'Receita de referência aproximada inspirada em imagem gerada por IA; não é o gráfico original da fotografia e não foi testada fisicamente. Ajuste medidas e contagens pela amostra, principalmente motivos, modelagem e sobreposição. O resultado pode variar.',steps};
}
export const BEACH_SKIRT_RECIPES: Recipe[] = MODELS.map(make);
