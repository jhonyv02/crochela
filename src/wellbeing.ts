export const JOURNEY_STEPS = [
 {title:'Escolha sua peça',detail:'Escolha uma receita simples, de preferência de nível Iniciante.'},
 {title:'Separe os materiais',detail:'Confira a lista da receita e marque o que já tem.'},
 {title:'Pratique os pontos',detail:'Faça uma pequena amostra e confira o tamanho antes de começar.'},
 {title:'Comece sua peça',detail:'Abra a receita e avance uma carreira de cada vez. Use o contador.'},
 {title:'Confira seu trabalho',detail:'Compare as medidas e os pontos com as instruções. Corrija antes de avançar.'},
 {title:'Faça o acabamento',detail:'Conclua as etapas restantes e arremate conforme a receita.'},
 {title:'Registre sua conquista',detail:'Marque a receita como concluída e, se quiser, adicione uma foto em Minhas peças.'}
] as const;
export const FEEDBACK_REASONS = {
 recipes:'Entender as receitas', count:'Contar os pontos e carreiras', materials:'Escolher fios e materiais',
 finish:'Terminar minhas peças', pricing:'Calcular o preço das peças', app:'Usar o aplicativo', other:'Outra dificuldade'
} as const;
export type FeedbackReason = keyof typeof FEEDBACK_REASONS;
export function isFeedbackReason(x:unknown): x is FeedbackReason {
 return typeof x==='string' && Object.prototype.hasOwnProperty.call(FEEDBACK_REASONS,x);
}
export type JourneyProgress = {recipeId:string;done:number[]};
export function cleanJourney(x:unknown):JourneyProgress|null {
 if (!x || typeof x!=='object') return null;
 const v=x as Partial<JourneyProgress>;
 if(typeof v.recipeId!=='string'||!v.recipeId||v.recipeId.length>160||!Array.isArray(v.done))return null;
 return {recipeId:v.recipeId,done:[...new Set(v.done.filter(n=>Number.isInteger(n)&&n>=0&&n<JOURNEY_STEPS.length))].sort((a,b)=>a-b)};
}
export function cleanMaterialChecks(x:unknown):Record<string,string[]> {
 if(!x||typeof x!=='object'||Array.isArray(x))return {};
 return Object.fromEntries(Object.entries(x).filter(([k,v])=>k.length<=160&&Array.isArray(v)).slice(0,1000).map(([k,v])=>[k,[...new Set((v as unknown[]).filter((s):s is string=>typeof s==='string'&&s.length<=500))].slice(0,100)]));
}
