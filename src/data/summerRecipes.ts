import type { Recipe, RecipeStep, StitchGlossaryItem } from '../types/crochet';

type Model = [string,string,string,string,number,string,number,string];
const DRESSES: Model[] = [["Longo Cru com Faixas Rendadas","cru","halter","leques",100,"reta",0,""],["Longo Margaridas do Mar","branco e amarelo","halter","rede",100,"reta",65,"flores"],["Longo Branco Corações Florais","branco","halter","leques",98,"reta",0,"flores"],["Longo Marfim em Camadas","marfim","halter","leques",100,"evasê",0,""],["Longo Cru com Colunas Vazadas","cru","halter","colunas",105,"reta",0,""],["Longo Marfim com Fenda","marfim","halter","leques",100,"reta",65,""],["Midi Cru com Saia Rodada","cru","halter","leques",80,"evasê",0,""],["Longo Areia com Fenda Lateral","areia","halter","rede",100,"reta",68,""],["Midi Lima em Ponto Fechado","verde lima","regata","fechado",75,"reta",0,""],["Curto Coral Flor de Praia","coral","regata","motivos",42,"evasê",0,""],["Longo Coral Costas Abertas","coral","halter","colunas",103,"reta",0,""],["Longo Creme em Faixas Florais","creme","regata","leques",100,"evasê",0,"flores"],["Midi Preto Frente Única com Franjas","preto","halter","fechado",76,"reta",0,"franjas"],["Midi Preto de Alças Finas","preto","fina","leques",76,"reta",0,"franjas"],["Midi Preto Ombro Único","preto","assimetrico","fechado",76,"reta",0,"franjas"],["Midi Pink Frente Única","pink","halter","fechado",75,"reta",0,"franjas"],["Túnica Branca com Amarração","branco","tunica","rede",42,"evasê",0,""],["Longo Terracota Assimétrico","terracota","assimetrico","leques",100,"reta",0,""],["Kaftan Cru de Mandalas","cru","tunica","motivos",98,"evasê",0,""],["Longo Branco Floral Frente Única","branco","halter","motivos",103,"reta",0,""],["Midi Cru de Praia com Manga","cru","tunica","motivos",76,"evasê",0,""],["Longo Oliva Frente Única","verde oliva","halter","rede",105,"reta",0,""],["Minivestido Squares Coloridos","branco, laranja, amarelo, rosa e verde","fina","motivos",40,"reta",0,""],["Minivestido Branco de Conchas","branco","fina","leques",40,"evasê",0,""],["Kaftan Azul com Medalhões Creme","azul royal e creme","tunica","motivos",98,"reta",0,""],["Curto Amarelo Manteiga","amarelo manteiga","fina","leques",40,"evasê",0,""],["Longo Oliva com Abertura Lateral","verde oliva","regata","rede",98,"reta",68,""],["Longo Coral de Franjas","coral","fina","leques",97,"reta",0,"franjas"],["Longo Areia de Costas Vazadas","areia","fina","rede",96,"reta",0,"franjas"],["Longo Branco Decote Alto com Fenda","branco","alto","colunas",103,"reta",70,""],["Midi Tropical Listrado Coral e Menta","coral, verde menta e cru","fina","listras",75,"reta",0,""],["Longo Tropical em Faixas","coral, turquesa e cru","fina","listras",101,"reta",0,""],["Midi Terracota Frente Única","terracota","halter","fechado",78,"reta",0,""],["Midi Areia de Alças Finas","areia","fina","rede",76,"reta",0,""],["Longo Azul Royal com Fenda","azul royal","fina","fechado",97,"reta",65,""],["Curto Preto Rendado com Franjas","preto","halter","leques",42,"reta",0,"franjas"],["Longo Turquesa Assimétrico","turquesa","assimetrico","leques",99,"evasê",0,"franjas"],["Midi Amarelo Ombro Único","amarelo manteiga","assimetrico","colunas",77,"reta",0,""],["Midi Azul Royal Frente Única com Fenda","azul royal","halter","fechado",80,"reta",55,""],["Longo Ferrugem Ombro Único","ferrugem","assimetrico","leques",103,"evasê",0,""],["Longo Multicolorido em Faixas","laranja, azul, creme e terracota","fina","listras",103,"evasê",0,""],["Midi Verde Lima com Franjas","verde lima","fina","colunas",72,"reta",0,"franjas"],["Midi Creme com Margaridas","creme e amarelo","fina","motivos",76,"evasê",0,""],["Midi Jardim de Flores","creme, rosa, laranja e verde","regata","motivos",79,"evasê",0,""],["Midi Marfim Saia Ampla","marfim","fina","leques",82,"evasê",0,""],["Longo Branco Fenda Alta","branco","halter","rede",102,"reta",70,""],["Midi Menta com Fenda","verde menta","fina","colunas",76,"reta",50,""],["Curto Rosé de Quadrados Florais","creme e rosé","fina","motivos",41,"evasê",0,""],["Curto Lavanda Decote V","lavanda","halter","leques",43,"evasê",0,""],["Longo Lilás de Saia Rodada","lilás","fina","leques",101,"evasê",0,""]];
const CROPS: Model[] = [["Cropped Coral de Ombro Único","coral","assimetrico","leques",18,"reta",0,""],["Cropped Cru Frente Única Floral","cru","alto","motivos",17,"reta",0,""],["Cropped Azul Céu de Alças Finas","azul céu","halter","leques",15,"reta",0,""],["Cropped Turquesa de Decote Quadrado","turquesa","regata","leques",18,"reta",0,""],["Cropped Mostarda Frente Única","mostarda","alto","leques",16,"reta",0,""],["Cropped Girassóis em Squares","branco, amarelo e marrom","fina","motivos",18,"reta",0,""],["Cropped Roxo e Creme de Triângulos","roxo e creme","halter","leques",16,"reta",0,""],["Cropped Areia com Barra Floral","areia","halter","motivos",16,"reta",0,""],["Cropped Rosa Margaridas","rosa, branco e amarelo","fina","motivos",18,"reta",0,""],["Cropped Oliva com Barra em Pontas","oliva","fina","leques",18,"reta",0,"pontas"]];
const GLOSSARY: StitchGlossaryItem[] = [
 {abbr:'corr',name:'Correntinha',explanation:'Puxe o fio pela alça da agulha.'},
 {abbr:'pb',name:'Ponto baixo',explanation:'Insira a agulha, puxe o fio e feche as duas alças.'},
 {abbr:'pa',name:'Ponto alto',explanation:'Lace, insira a agulha, puxe o fio e feche duas alças de cada vez.'},
 {abbr:'pbx',name:'Ponto baixíssimo',explanation:'Passe o fio pelo ponto de base e pela alça da agulha.'},
 {abbr:'dim',name:'Diminuição',explanation:'Dois pontos altos fechados juntos no topo.'},
 {abbr:'AM',name:'Anel mágico',explanation:'Laço ajustável para iniciar uma volta.'},
];
const patterns: Record<string,string> = {
 fechado:'Faça 1 pa em cada ponto; suba 2 corr que não contam como ponto, vire e repita.',
 rede:'Em uma base de número ímpar, faça 1 pa no primeiro ponto; repita (1 corr, pule 1 ponto, 1 pa no próximo). Na carreira seguinte faça 1 pa sobre cada pa e 1 pa dentro de cada espaço de corr, recuperando a base. Alterne as duas carreiras.',
 colunas:'Use grupos de 6 pontos mais 1: faça 1 pa inicial; repita (4 pa, 1 corr, pule 1 ponto, 1 pa). Na carreira seguinte, trabalhe sobre os pa e mantenha 1 corr sobre cada espaço. Para mudar a largura, faça uma carreira cheia antes do ajuste.',
 leques:'Com base de 6n+1 pontos, faça 1 pb no primeiro ponto. Repita (pule 2, 5 pa no próximo, pule 2, 1 pb no próximo). Na volta seguinte suba 2 corr que não contam, faça 1 pa em cada pb e em cada um dos 5 pa do leque, recuperando 6n+1 pontos. Alterne as duas carreiras.',
 listras:'Alterne duas carreiras de pa fechado com duas carreiras de rede: 1 pa inicial, (1 corr, pule 1 ponto, 1 pa) até o fim; na próxima faça 1 pa sobre cada pa e 1 dentro de cada espaço. Troque a cor na última laçada da quarta carreira e repita na sequência das cores.',
 motivos:'Para o corpo em faixas de união, use 1 pa por ponto ou espaço; para os motivos, siga a etapa de quadrados florais.',
};
const flower='Com a cor do miolo faça AM e 8 pb, feche com pbx. Em cada pb faça (pbx, 2 corr, 2 pa, 2 corr, pbx); arremate deixando fio para costurar. Para girassol use miolo marrom e pétalas amarelas; para margarida, miolo amarelo e pétalas brancas.';
const square='Volta 1: no AM faça 3 corr (valem 1 pa), 2 pa, 2 corr; repita (3 pa, 2 corr) mais 3 vezes e feche com pbx na terceira corr. Volta 2: caminhe ao canto e trabalhe (3 pa, 2 corr, 3 pa) em cada canto, com 1 corr entre os grupos. Volta 3: repita os cantos e faça 3 pa em cada espaço lateral de 1 corr, separados por 1 corr. Nas próximas voltas repita essa regra, acrescentando um grupo lateral por volta. Inicie cada volta com 3 corr valendo 1 pa. Bloqueie todos os quadrados com a mesma medida. Para efeito floral, costure uma flor ao centro: '+flower;
const round6=(n:number)=>Math.max(7,Math.round((n-1)/6)*6+1);
function make(model:Model,i:number,dress:boolean):Recipe {
 const [name,colors,neck,pattern,length,shape,slit,finish]=model;
 const id=(dress?'vestido-':'cropped-')+String(i+1).padStart(3,'0');
 const motif=pattern==='motivos', tunic=neck==='tunica';
 const steps:RecipeStep[]=[];let total=0;
 const add=(title:string,instruction:string,rows=0,count?:string)=>{
   const first=total+1;total+=rows;
   steps.push({number:steps.length+1,title,instruction,...(rows?{rowsRange:rows===1?'Carreira '+first:'Carreiras '+first+' a '+total}:{}),...(count?{stitchCount:count}:{})});
 };
 // Example gauge only. All fit must be checked from the wearer's own measurements.
 const bust=92,waist=76,hip=100,gs=16,gr=10;
 const bodyWidth=dress?round6((Math.max(waist,hip)+ (shape==='evasê'?26:6))/2*gs/10):round6((bust+4)/2*gs/10);
 const topWidth=round6((bust+ (tunic?16:4))/2*gs/10);
 const skirtRows=Math.round(length*gr/10);
 const torsoRows=dress?18:Math.max(8,length);
 const color=colors.split(',')[0].split(' e ')[0];
 add('Medidas e amostra','Meça busto, cintura, quadril, altura do ombro até abaixo do busto e comprimento desejado. Exemplo de referência: busto 92 cm, cintura 76 cm e quadril 100 cm (não é um tamanho universal). Faça amostra de 15 × 15 cm no ponto do modelo, lave, seque na horizontal e meça os 10 cm centrais. Os números seguintes usam 16 pontos e 10 carreiras por 10 cm. Recalcule pela sua amostra: pontos = largura em cm × pontos por cm; carreiras = altura em cm × carreiras por cm. Para leques, colunas e rede arredonde a largura para múltiplo de 6 mais 1. Prove as partes antes da montagem. Use forro se desejar menos transparência.');
 const rect=(part:string,n:number,r:number,pat:string)=>{
   add(part+' — base','Faça '+(n+2)+' corr. Comece na terceira corr da agulha e trabalhe 1 pa em cada corr até o fim. As 2 corr de subida não contam como ponto. Vire.',1,n+' pa');
   let left=r-1;
   while(left>0){const chunk=Math.min(40,left);
    add(part+' — ponto do modelo','Trabalhe '+chunk+' carreiras, mantendo a largura. '+patterns[pat]+' Se o trecho anterior terminou no meio de uma repetição, continue de onde parou. Confira a medida antes de arrematar.',chunk,pat==='fechado'?n+' pa por carreira':n+' posições de base');
    left-=chunk;
   }
 };
 const motifPanel=(part:string,w:number,h:number)=>{
   const side=10,cols=Math.max(2,Math.round(w/side)),rs=Math.max(1,Math.round(h/side)),qty=cols*rs;
   add(part+' — motivos e amostra','Faça um quadrado floral usando a técnica: '+square+' Ajuste o número de voltas até 10 cm de lado depois de bloqueado. '+(colors.includes(' e ')||colors.includes(',')?'Distribua '+colors+' nos miolos, pétalas e bordas conforme a referência.':'Use '+colors+' e mantenha o motivo monocromático.'));
   add(part+' — repetir e unir','Faça '+qty+' quadrados no exemplo ('+cols+' colunas × '+rs+' fileiras). Use '+cols+' × '+rs+' como referência, ajustando à medida real de '+w+' × '+h+' cm. Una pelas alças externas com pbx ou costura, sem franzir. Se faltar largura ou altura, complete com carreiras de pa ou rede simétricas. Conte e marque cada motivo concluído separadamente; o contador de carreiras registra a faixa de ajuste, não as voltas de todos os motivos.');
   add(part+' — borda de união','Faça uma carreira de pa uniformemente distribuídos ao longo da borda superior para unir às próximas partes. Não aperte; ajuste a contagem ao painel correspondente.',1);
 };
 if(dress){
   const targetW=(bodyWidth/gs)*10;
   for(const part of ['Saia da frente','Saia das costas']){
    if(motif)motifPanel(part,targetW,length);
    else rect(part,bodyWidth,skirtRows,pattern);
   }
   add('Ajuste e montagem da saia','Disponha os dois painéis com o direito para dentro. Costure as laterais com pontos invisíveis, '+(slit?'deixando '+slit+' cm abertos a partir da barra em um lado para formar a fenda. Reforce o início da fenda.':'deixando a cintura aberta.')+' '+(shape==='evasê'?'Para o caimento rodado, na borda superior distribua diminuições uniformes até a medida da cintura; passe um cordão provisório e confira o volume antes de fixar.':'Prove na altura do quadril e marque a cintura. Distribua diminuições uniformes na borda superior até a cintura, sem apertar.')+' A saia deve poder ser vestida; se necessário, deixe abertura lateral de 15–20 cm com fechamento adequado ou ajuste o cordão da cintura.');
 }
 if(neck==='halter'){
   const cups=round6(18*gs/10);
   for(const side of ['esquerdo','direito']){
    add('Bojo '+side+' — início','Faça '+(cups+2)+' corr, trabalhe '+cups+' pa começando na terceira corr. Meça a base do bojo no corpo e recalcule a largura; não use o exemplo se não servir.',1,cups+' pa');
    const rr=(cups-3)/2;
    add('Bojo '+side+' — formar triângulo','Em cada carreira, faça uma dim nos 2 primeiros e nos 2 últimos pa, mantendo pa nos demais. Suba 2 corr sem contar como ponto e vire. Repita até restarem 3 pa. Para maior altura, intercale carreiras sem diminuição, iguais nos dois bojos.',rr,Array.from({length:rr},(_,j)=>cups-2*(j+1)).join(' -> ')+' pa');
   }
   const band=round6((bust+4)*gs/10);
   if(motif)motifPanel('Faixa abaixo do busto',bust+4,Math.max(10,torsoRows));
   else rect('Faixa abaixo do busto',band,torsoRows,pattern);
   add('Montar busto e costas','Marque o centro da faixa e costure as bases dos bojos lado a lado na frente, centralizando no busto. Ajuste a parte traseira com amarração de correntinhas reforçadas ou fecho, de modo que não escorregue. A faixa precisa sustentar os bojos; teste a medida antes de concluir. '+(dress?'Una a borda inferior à saia na cintura, distribuindo a costura sem repuxar.':'Ajuste o comprimento para manter o formato cropped.'));
   add('Alças reguláveis','Prenda o fio na ponta de cada bojo, faça correntinhas até o comprimento de amarração desejado (aprox. 40–55 cm cada) e volte em pb. Fixe as pontas com nós e esconda os fios. Experimente antes de arrematar.');
 }else{
   for(const part of ['Corpo da frente','Corpo das costas']){
     if(motif)motifPanel(part,topWidth/gs*10,torsoRows);
     else rect(part,topWidth,torsoRows,pattern);
   }
   add('Costura e caimento do corpo','Una as laterais dos painéis deixando abertura superior para as cavas conforme a medida do braço. Prove o corpo e marque o início das alças e do decote. Se necessário, faça carreiras adicionais de pa nas laterais. '+(dress?'Ajuste a cintura e una à saia, distribuindo os pontos de união. Preserve uma abertura de vestir quando necessária.':'Mantenha a barra na altura desejada, sem apertar o busto.'));
   if(tunic){
    add('Ombros, decote e mangas','Una os ombros deixando abertura central suficiente para passar a cabeça. A partir das cavas, distribua pa uniformemente e trabalhe em voltas de rede ou leques, conferindo a circunferência do braço. Faça aproximadamente 12–18 cm de manga curta ou até o cotovelo conforme a imagem. Repita do outro lado com a mesma medida. Feche cada volta com pbx e ajuste para uma manga solta.');
   }else if(neck==='alto'){
    add('Decote alto frente única','Na borda frontal, centralize uma área de aproximadamente 22 cm e trabalhe pa em carreiras, diminuindo 1 ponto de cada lado nas carreiras alternadas até atingir a largura desejada do pescoço. Prove a altura. Faça cordões de correntinhas reforçados em pb e amarre atrás; mantenha a borda traseira ajustada ao corpo.');
   }else{
    const count=neck==='fina'?3:neck==='assimetrico'?10:8;
    const straps=neck==='assimetrico'?1:2;
    for(let k=1;k<=straps;k++){
     const n=neck==='fina'?32:28;
     add('Alça '+k+' — início','Na borda superior frontal, marque '+count+' pontos na posição da alça. Trabalhe '+count+' pa, vire; suba 2 corr sem contar como ponto.',1,count+' pa');
     add('Alça '+k+' — comprimento','Faça '+(n-1)+' carreiras em pa, mantendo '+count+' pontos por carreira. Meça do ponto frontal até o ponto das costas por cima do ombro; aumente ou reduza as carreiras antes de costurar. '+(neck==='assimetrico'?'A única alça deve ficar no ombro da referência. Reforce a borda oposta com pb e elástico próprio para vestuário se necessário.':'Posicione as duas alças simetricamente.'),n-1,count+' pa por carreira');
    }
    add('Acabamento do decote','Costure as alças na parte de trás depois de provar. '+(neck==='assimetrico'?'Para o efeito diagonal, acrescente carreiras curtas de pa do lado da alça, diminuindo ao avançar em direção à cava oposta. Faça o mesmo nas costas.':'Ajuste o decote com carreiras curtas nas bordas, deixando a abertura central confortável.')+' Contorne decote e cavas com pb sem repuxar.');
   }
 }
 if(finish==='flores'||(motif&&/Margaridas|Girassóis|Jardim|Florais/.test(name)))add('Detalhes de flores','Faça as flores de aplicação: '+flower+' Distribua na frente conforme a foto; costure pelo avesso sem apertar a trama. Use marcadores para espaçar as flores antes da costura.');
 if(finish==='franjas')add('Franjas da barra','Corte fios de 24–32 cm, dobre ao meio e prenda em cada segundo ou terceiro ponto da barra com nó de laçada. Deixe a franja de 12–16 cm, apare todas no mesmo comprimento após pendurar a peça.');
 if(finish==='pontas')add('Barra em pontas','Marque 4 pontos igualmente espaçados na frente e nas costas. Em cada trecho centralizado, faça carreiras curtas de pa, reduzindo 2 pontos por lado a cada carreira até formar uma ponta. Repita com a mesma altura e contorne em pb.');
 add('Acabamento e prova final','Contorne as bordas restantes com 1 volta de pb. Nos modelos de leques, finalize a barra com a carreira de leques da amostra; nas fendas, reforce a abertura com pb. Esconda os fios, lave conforme o rótulo e seque na horizontal. Prove com forro ou roupa de base; confira sustentação, conforto, comprimento e abertura para vestir.');
 return {id,title:name,category:dress?'Vestidos':'Croppeds',difficulty:motif||neck==='assimetrico'?'Avançado':'Intermediário',estimatedMinutes:dress?(length>90?1440:960):360,yarn:'Algodão mercerizado ou fio de verão de espessura fina/média',yarnAmount:dress?'Estimativa inicial: 600–1200 g; ajuste pela amostra e comprimento':'Estimativa inicial: 150–350 g; ajuste pela amostra',hookSize:'2,5–3,5 mm; ajuste pela tensão',finishedSize:(dress?'Saia de referência '+length+' cm a partir da cintura; comprimento total conforme o busto':'Faixa de referência '+length+' cm; comprimento total conforme o busto')+'; medidas ajustáveis',imageUrl:'/summer-catalog/'+(dress?'vestidos':'croppeds')+'/'+id+'.webp',curated:false,summary:'Modelo de verão em '+colors+', '+(pattern==='motivos'?'com motivos florais':pattern==='fechado'?'com pontos fechados':'com '+pattern)+'. Receita autoral aproximada e ajustável.',materials:['Fio de algodão em '+colors,'Agulha 2,5–3,5 mm, tesoura e agulha de tapeçaria','Marcadores, fita métrica e material para bloquear a peça','Forro leve e fechamento conforme necessidade'],targetRows:total,stitchGlossary:GLOSSARY,needsTechnicalReview:true,reviewNote:'Receita autoral aproximada inspirada em imagem ilustrativa gerada por IA. Não é o gráfico original da foto e ainda não foi testada fisicamente. Medidas, contagens e caimento devem ser ajustados pela amostra e prova; o resultado pode variar.',steps};
}

const MORE_CROPS:Model[]=[["Cropped Flores Laranja e Cru","cru, laranja e amarelo","halter","motivos",17,"reta",0,"flores"],["Cropped Terracota Manga Bufante","terracota","tunica","leques",30,"reta",0,""],["Cropped Branco Decote V","branco","halter","leques",16,"reta",0,""],["Cropped Margaridas Amarelas","cru e amarelo","halter","motivos",17,"reta",0,"flores"],["Cropped Marfim em Ponto Leque","marfim","halter","leques",15,"reta",0,""],["Cropped Cru Decote Alto Rendado","cru","alto","leques",18,"reta",0,""],["Cropped Triângulos Creme","creme","halter","rede",14,"reta",0,""],["Cropped Girassóis Frente Única","branco e amarelo","halter","motivos",18,"reta",0,"flores"],["Cropped Creme de Alças Delicadas","creme","fina","leques",20,"reta",0,""],["Cropped Chevron Tropical","laranja, verde e cru","halter","listras",17,"reta",0,""],["Cropped Marfim Flores Vazadas","marfim","halter","motivos",18,"reta",0,""],["Cropped Girassol com Barra Rendadinha","branco e amarelo","halter","motivos",16,"reta",0,"flores"],["Cropped Areia de Praia","areia","halter","leques",14,"reta",0,""],["Cropped Lilás Floral","lilás","fina","motivos",20,"reta",0,""]];
type BlouseModel=[string,string,string,string,number,number,string];
const BLOUSES:BlouseModel[]=[["Blusa Coral Decote V em Leques","coral","leques","V",14,57,""],["Regata Cru de Margaridas","cru","motivos","quadrado",0,56,""],["Regata Listras Verticais Azul e Areia","azul, branco e areia","colunas","V",0,57,"vertical"],["Regata Oliva Ombro Único com Franjas","oliva","motivos","assimétrico",0,53,"franjas"],["Blusa Lavanda Flores Manga 3/4","lavanda","motivos","redondo",35,58,""],["Blusa Terracota Manga Bufante","terracota","leques","quadrado",22,55,"bufante"],["Blusa Assimétrica Creme e Mostarda","creme e mostarda","motivos","assimétrico",0,54,""],["Blusa Listrada Azul, Amarelo e Branco","azul, amarelo e branco","listras","canoa",48,57,""],["Blusa Oliva Manga Sino","oliva","rede","canoa",48,59,"sino"],["Regata Azul Petróleo Frente Única","azul petróleo","leques","frente única",0,56,""],["Blusa Terracota Peplum Floral","terracota","motivos","redondo",12,63,"peplum"],["Blusa Coral Manga Curta Floral","coral","leques","redondo",16,57,""],["Blusa Mostarda Decote V Rendado","mostarda","leques","V",14,58,""],["Blusa Squares Flores Pastel","rosa, lilás e creme","motivos","quadrado",15,57,""],["Blusa Turquesa Ponto Abacaxi","turquesa","leques","redondo",14,59,""],["Blusa Boho Areia de Medalhões","areia","motivos","redondo",12,60,""],["Regata Marfim Decote Quadrado","marfim","leques","quadrado",0,56,""],["Blusa Verde Sálvia em Faixas","verde sálvia","listras","redondo",13,57,""],["Regata Cru Ponto Leque","cru","leques","redondo",0,55,""],["Blusa Bege Decote V Floral","bege","leques","V",12,60,""],["Regata Branca Losangos em Filé","branco","colunas","redondo",0,61,""],["Túnica Branca Losangos de Praia","branco","colunas","redondo",0,67,"fenda"],["Regata Azul Marinho em Colunas","azul marinho","colunas","redondo",0,56,""],["Regata Azul Royal Texturizada","azul royal","colunas","redondo",0,56,""],["Regata Lavanda e Creme com Botões","lavanda e creme","listras","redondo",0,54,"botões"],["Regata Menta e Cru Listrada","menta e cru","listras","redondo",0,57,""],["Blusa Mostarda Flores e Leques","mostarda","motivos","V",15,58,""],["Regata Sálvia com Botões","verde sálvia","rede","quadrado",0,56,"botões"],["Túnica Ferrugem com Fenda","ferrugem","motivos","redondo",0,68,"fenda"]];
function blouse(model:BlouseModel,i:number):Recipe{
 const [title,colors,pattern,neck,sleeve,length,detail]=model;
 const id='blusa-'+String(i+1).padStart(3,'0');
 const steps:RecipeStep[]=[];let total=0;
 const add=(title:string,instruction:string,r=0,count?:string)=>{
  const first=total+1;total+=r;steps.push({number:steps.length+1,title,instruction,...(r?{rowsRange:r===1?'Carreira '+first:'Carreiras '+first+' a '+total}:{}),...(count?{stitchCount:count}:{})});
 };
 // Example measurements; recalculate with washed swatch and the wearer's measurements.
 const bust=96,hip=104,gs=16,gr=10;
 const width=Math.max(bust,hip)+6;
 const n=round6(width/2*gs/10), underarm=length-20;
 const rows=Math.max(12,Math.round(underarm*gr/10));
 const pat=pattern==='motivos'?'rede':pattern;
 const colorList=colors.split(/,\s*| e /).filter(Boolean);
 const colorsGuide=colorList.length===1?'Mantenha o fio '+colors+' em todas as carreiras.':'Alterne '+colorList.join(', ')+' na ordem da referência; para faixas horizontais, troque a cada 4 carreiras.';
 add('Medidas e amostra','Meça busto, quadril, largura do ombro, profundidade da cava e altura desejada da blusa. O exemplo usa busto 96 cm, quadril 104 cm, folga de 6 cm e amostra de 16 pontos e 10 carreiras por 10 cm. Faça amostra de 15 × 15 cm no ponto escolhido, lave, seque na horizontal e meça os 10 cm centrais. Recalcule pontos = largura em cm × pontos por cm e carreiras = altura × carreiras por cm. Arredonde para múltiplos de 6 mais 1. Comprimento total de referência: '+length+' cm; ajuste ao corpo antes de costurar.');
 const panel=(label:string,count:number)=>{
  if(pattern==='motivos'){
   const cols=Math.max(1,Math.round((count/gs*10)/10)),rr=Math.max(1,Math.round(underarm/10));
   add(label+' — motivos florais','Faça uma amostra de quadrado: '+square+' Ajuste cada motivo para cerca de 10 cm. '+colorsGuide+' No exemplo, faça '+cols*rr+' motivos ('+cols+' × '+rr+'). Para as outras partes, confira as medidas e recalcule o número de motivos.');
   add(label+' — união dos motivos','Una os quadrados pelas alças externas com pbx ou costura de tapeçaria. Compare com '+(count/gs*10).toFixed(1)+' × '+underarm+' cm e complete bordas com pa ou rede, mantendo a largura. A contagem dos motivos é separada da contagem das carreiras. Na borda superior distribua '+count+' pa de forma uniforme, ajustando a tensão.',1,count+' pa');
  }else{
   add(label+' — base','Faça '+(count+2)+' corr e trabalhe 1 pa na terceira corr e em todas as seguintes; as 2 corr de subida não contam. Vire.',1,count+' pa');
   add(label+' — corpo','Faça '+(rows-1)+' carreiras no ponto de referência: '+patterns[pat]+' '+colorsGuide+' Ao atingir a altura da cava, termine com uma carreira cheia de '+count+' pa, se necessário, para poder modelar. Confira a altura de '+underarm+' cm.',rows-1,count+' posições de base');
  }
  if(detail==='vertical'){
   add(label+' — efeito de listras verticais','Para reproduzir as faixas verticais, use a técnica de intársia: divida a largura em 5 faixas simétricas, com novelos separados de azul, areia e branco. Troque na última laçada de cada faixa, cruzando os fios pelo avesso. Mantenha os grupos de pontos alinhados em cada carreira. Para uma execução mais simples, é possível trabalhar tiras separadas de pa e unir depois.');
  }
 };
 panel('Costas',n);
 if(detail==='botões'){
  const half=round6((n-1)/2);
  panel('Frente esquerda',half);panel('Frente direita',half);
 }else panel('Frente',n);
 add('Marcar cavas e ombros','Alinhe as partes na horizontal. Reserve cerca de 20 cm para a cava, conferindo no braço. Para a parte superior de cada painel, trabalhe em pa e reduza 2 pontos em cada borda na primeira carreira, depois 1 ponto de cada lado nas duas seguintes; adapte às cavas e ao corpo. A parte frontal e a traseira devem ter a mesma largura de ombro para unir. Termine as carreiras da parte superior de acordo com o decote.');
 const neckDescription:Record<string,string>={
  V:'Marque o centro da frente. Trabalhe cada lado separadamente; diminua 1 pa junto ao decote em carreiras alternadas até atingir a largura do ombro e a profundidade desejada. Faça os dois lados espelhados; as costas ficam mais altas.',
  quadrado:'Marque a largura do decote frontal (aprox. 20–24 cm) e trabalhe os dois ombros separadamente em pa reto, deixando o centro sem trabalhar. Prove a altura; nas costas faça abertura um pouco mais alta.',
  redondo:'Separe os pontos centrais para o decote. Trabalhe os ombros separadamente e diminua 2 pontos junto ao decote na primeira carreira, 1 ponto nas duas seguintes, depois siga reto. Ajuste a abertura ao passar pela cabeça.',
  canoa:'Trabalhe os painéis até a altura do ombro, mantendo uma abertura ampla no centro. Costure apenas as extremidades dos ombros. Ajuste a abertura antes de fechar as laterais.',
  'assimétrico':'Marque o ombro que receberá a alça. Trabalhe carreiras curtas na parte superior da frente e das costas, aumentando a altura no lado da alça e diminuindo em direção à cava oposta. Faça uma alça de 8–10 pontos e prove a extensão antes de unir. Reforce a borda livre com pb e elástico para vestuário, se necessário.',
  'frente única':'Na frente, trabalhe pa sobre a faixa central do busto, diminuindo um ponto de cada lado nas carreiras alternadas até alcançar a largura desejada no pescoço. Faça duas tiras de corr reforçadas em pb e amarre atrás do pescoço. Mantenha as costas abaixo da linha das cavas e ajuste a sustentação na prova.'
 };
 add('Modelar decote '+neck,neckDescription[neck]+' Use as medidas reais do decote; faça as carreiras da parte superior até o comprimento total de '+length+' cm. Termine com pb em toda a abertura, sem apertar.');
 add('Montagem','Una os ombros ou alças conforme o decote. Alinhe as laterais e costure da barra até o início das cavas, '+(detail==='fenda'?'deixando uma abertura de 12–18 cm a partir da barra em cada lado. Reforce o início das fendas.':'sem repuxar a trama.')+' Prove antes de finalizar a costura.');
 if(sleeve>0){
  for(const side of ['esquerda','direita']){
   const sr=Math.max(2,Math.round(sleeve*gr/10));
   add('Manga '+side+' — base','Distribua pa uniformemente ao redor da cava. Meça o braço e deixe folga confortável. Feche com pbx; suba 2 corr que não contam como ponto. '+(detail==='bufante'?'Distribua aumentos uniformemente na primeira volta para criar volume.':'Mantenha a abertura sem repuxar.'),1);
   add('Manga '+side+' — comprimento','Trabalhe '+(sr-1)+' voltas até aproximadamente '+sleeve+' cm, usando pa ou o ponto da peça adaptado para voltas fechadas. Feche cada volta com pbx. '+(detail==='sino'?'Aumente 2 pontos em lados opostos a cada 4 voltas para abrir a manga.':detail==='bufante'?'Na última volta distribua diminuições até o punho ficar confortável, sem apertar.':'Mantenha a circunferência e confira o caimento.')+' Repita a mesma contagem na outra manga.',sr-1);
  }
 }else add('Acabamento das cavas','Contorne as cavas com pb uniformemente distribuídos. Ajuste com diminuições apenas onde houver sobra de tecido. Confira a liberdade de movimento e a sustentação das alças.');
 if(detail==='botões')add('Carcela e botões','Faça duas faixas de pb ao longo das bordas frontais, com 2–3 cm de largura. Marque 5 ou 6 posições a intervalos iguais. Na faixa direita, faça corr suficientes para passar cada botão e pule a mesma quantidade de pontos; na volta seguinte trabalhe dentro dos espaços. Costure os botões na faixa esquerda nas posições correspondentes. Prove o fechamento.');
 if(detail==='peplum')add('Babado peplum','Na barra, distribua aumentos de 2 pa no mesmo ponto a cada 4 pontos de base. Trabalhe mais 10–14 cm no ponto de leques, ajustando para a quantidade de pontos múltiplo de 6 mais 1 por painel, ou use pa em volta fechada. Meça o comprimento final no corpo.');
 if(detail==='franjas')add('Franjas','Corte fios de 22 cm, dobre e prenda nas pontas da barra com nó de laçada. Deixe aproximadamente 10 cm de comprimento e apare uniformemente.');
 add('Barra e prova final','Faça uma volta de pb em toda a barra e, nos modelos de leques, trabalhe uma volta de conchas sobre base adequada. Arremate fios, lave conforme o rótulo e seque na horizontal. Confira medidas, cavas, decote e caimento, e use forro leve quando desejar.');
 return {id,title,category:'Blusas e regatas',difficulty:pattern==='motivos'||neck==='assimétrico'?'Avançado':'Intermediário',estimatedMinutes:sleeve>=30?720:480,yarn:'Algodão mercerizado ou fio leve de verão',yarnAmount:sleeve>=30?'Estimativa: 350–600 g':'Estimativa: 250–450 g',hookSize:'2,5–3,5 mm (ajuste pela amostra)',finishedSize:'Comprimento aproximado '+length+' cm; ajuste busto, quadril e cavas',imageUrl:'/summer-catalog/blusas/'+id+'.webp',curated:false,summary:'Modelo de verão em '+colors+'; receita autoral de referência ajustável, inspirada na imagem.',materials:['Fio de algodão em '+colors,'Agulha de crochê 2,5–3,5 mm, tesoura e agulha de tapeçaria','Marcadores e fita métrica','Forro leve opcional',...(detail==='botões'?['5 ou 6 botões de tamanho adequado']:[])],targetRows:total,stitchGlossary:GLOSSARY,needsTechnicalReview:true,reviewNote:'Receita autoral aproximada inspirada em imagem ilustrativa gerada por IA. Não é o gráfico original da foto e ainda não foi testada fisicamente. Ajuste medidas, contagens e caimento pela amostra e pela prova. O resultado pode variar.',steps};
}
export const SUMMER_RECIPES: Recipe[] = [...DRESSES.map((x,i)=>make(x,i,true)),...CROPS.map((x,i)=>make(x,i,false)),...MORE_CROPS.map((x,i)=>make(x,i+10,false)),...BLOUSES.map(blouse)];

