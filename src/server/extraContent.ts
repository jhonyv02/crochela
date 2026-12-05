import { readFileSync } from 'node:fs';
import path from 'node:path';
import { isPdfExtra, pdfExtraReady, pdfExtraDirectory } from './extras.ts';
import type { ExtraId } from './extras.ts';
export interface ExtraEntry { title: string; description: string; steps: string[]; diagram?: string[] }
const families = [
  { name:'Porta-copos quadrado', stitch:'ponto baixo', rows:(n:number)=>n, finish:'Contorne com uma carreira de ponto baixo, fazendo 3 pontos nos cantos.' },
  { name:'Marcador de página', stitch:'ponto baixo', rows:(n:number)=>n*4, finish:'Finalize com uma franja de fios, se desejar.' },
  { name:'Faixa decorativa', stitch:'meio ponto alto', rows:(n:number)=>n*3, finish:'Costure as duas extremidades apenas se desejar uma faixa fechada; confira o tamanho antes.' },
  { name:'Pano decorativo', stitch:'ponto alto', rows:(n:number)=>n*2, finish:'Faça uma borda de ponto baixo. Bloqueie conforme o fio.' },
  { name:'Bolsa envelope', stitch:'ponto baixo', rows:(n:number)=>n*3, finish:'Dobre o retângulo em três partes, costure as laterais das duas primeiras e deixe a terceira como aba.' },
];
const recipes = families.flatMap((f, i)=>Array.from({length:10},(_,j)=>{
  const n=(i===1?5:i===4?20:12)+j*2;
  const turning=f.stitch==='ponto baixo'?1:f.stitch==='meio ponto alto'?2:3;
  return {title:`${f.name} — tamanho ${j+1}`,description:`${n} pontos por ${f.rows(n)} carreiras. Tamanho final depende da tensão; faça uma amostra.`,steps:[`Use fio adequado ao projeto, agulha indicada no rótulo, tesoura e agulha de tapeçaria.`, `Faça ${n+turning} correntinhas. Pule ${turning} correntinha(s) e faça ${n} pontos de ${f.stitch} (um por correntinha restante).`, `Vire, faça ${turning} correntinha(s) de subida (não contam como ponto) e trabalhe ${n} pontos, um em cada ponto da carreira anterior. Repita até completar ${f.rows(n)} carreiras no total.`,f.finish,'Arremate e esconda as pontas. Confira medidas e acabamento.']};
}));
const stitches = [
 ['Ponto baixo','×','Insira a agulha, puxe uma laçada; lace e passe pelas duas alças.'],
 ['Meio ponto alto','T','Lace, insira a agulha, puxe uma laçada; lace e passe pelas três alças.'],
 ['Ponto alto','†','Lace, insira, puxe uma laçada; lace e passe por duas alças, duas vezes.'],
 ['Ponto alto duplo','‡','Duas laçadas, insira, puxe uma laçada; lace e passe por duas alças, três vezes.'],
 ['Ponto baixo na alça de trás','×','Trabalhe ponto baixo pegando só a alça de trás do ponto.'],
 ['Ponto baixo na alça da frente','×','Trabalhe ponto baixo pegando só a alça da frente do ponto.'],
 ['Meio ponto alto na alça de trás','T','Trabalhe meio ponto alto pegando só a alça de trás.'],
 ['Ponto alto na alça de trás','†','Trabalhe ponto alto pegando só a alça de trás.'],
 ['Ponto alto na alça da frente','†','Trabalhe ponto alto pegando só a alça da frente.'],
 ['Ponto baixíssimo','•','Insira a agulha, lace e puxe o fio através do ponto e da alça na agulha. Trabalhe frouxo.'],
];
const samples = stitches.flatMap(([name,symbol,method],i)=>Array.from({length:10},(_,j)=>{
 const n=6+j*2, turn=symbol==='‡'?4:symbol==='†'?3:symbol==='T'?2:1;
 const base = i>=4&&i<=8 ? 'Na primeira carreira, faça o ponto base normalmente nas correntinhas. A partir da segunda, use a alça indicada.' : 'Na primeira carreira, trabalhe normalmente nas correntinhas.';
 return {title:`${name} — amostra de ${n} pontos`, description:`Família ${i+1} de 10 · largura ${j+1} de 10. Diagrama esquemático, leia junto com as instruções.`,steps:[`Faça ${n+turn} correntinhas; pule ${turn} e trabalhe ${n} pontos.`,base,method,`Vire, faça ${turn} correntinha(s) de subida (não contam como ponto) e mantenha ${n} pontos por carreira. Faça 4 carreiras.`, 'Compare a textura e a elasticidade, anote a agulha e o fio usados.'],diagram:Array.from({length:4},()=>Array(n).fill(symbol).join(' '))};
}));
const business: ExtraEntry[] = [
 {title:'Etiqueta de produto',description:'Copie, preencha e imprima em papel firme.',steps:['FEITO À MÃO • [Sua marca]','Peça: [nome] | Material: [fio] | Tamanho: [medida]','Cuidados: [instruções conforme o rótulo do fio]','Contato: [WhatsApp ou Instagram]']},
 {title:'Cartão de agradecimento',description:'Inclua junto à embalagem.',steps:['Obrigada por valorizar o trabalho feito à mão! Sua peça foi preparada com carinho.','Para conservar sua peça, siga as orientações da etiqueta.','Se quiser mostrar como ficou, marque [perfil]. Será um prazer ver!']},
 {title:'Catálogo editável',description:'Crie uma ficha por produto; adicione uma foto própria.',steps:['[Foto] • [Nome da peça]','Medidas: [cm] | Material: [fio] | Cores: [opções]','Preço: R$ [valor] | Prazo: [dias úteis] | Entrega: [condições]','Encomendas: [contato]']},
 {title:'Mensagem de apresentação',description:'Use com contatos que desejam receber novidades.',steps:['Olá! Faço peças de crochê sob encomenda. Tenho [tipo de peça] em [cores]. Posso te enviar fotos e valores?']},
 {title:'Resposta de orçamento',description:'Confirme condições antes de começar.',steps:['Oi! A peça [nome] no tamanho [medida] fica R$ [valor]. O prazo é [prazo] e a entrega é [condições]. Posso reservar sua encomenda?']},
 {title:'Acompanhamento de encomenda',description:'Envie uma atualização útil, sem insistência.',steps:['Olá! Passando para avisar que sua encomenda está [etapa]. A previsão de conclusão é [data]. Obrigada!']},
 {title:'Ficha de custos',description:'Preencha antes de definir o preço.',steps:['Materiais: R$ [ ] | Embalagem: R$ [ ] | Horas: [ ] × valor/hora R$ [ ]','Some despesas, taxas e custos indiretos. Defina sua margem e confira se o preço final cobre tudo.','Registre o valor e prazo acordados com a cliente.']},
 {title:'Checklist de fotos e divulgação',description:'Prepare sua vitrine.',steps:['Use luz natural indireta e fundo limpo. Fotografe a peça inteira, o acabamento e uma referência de escala.','Informe materiais, medidas, preço e prazo reais.','Peça autorização antes de divulgar fotos ou comentários de clientes.']},
];
export function extraContent(id: ExtraId): ExtraEntry[] {
 if (isPdfExtra(id)) {
  if (!pdfExtraReady(id)) return [];
  try { const entries = JSON.parse(readFileSync(path.join(pdfExtraDirectory(id),'entries.json'),'utf8')); return Array.isArray(entries) ? entries : []; }
  catch { return []; }
 }
 return id==='receitas-50'?recipes:id==='biblia-pontos'?samples:business;
}
