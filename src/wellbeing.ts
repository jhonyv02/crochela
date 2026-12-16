import { tr } from './i18n';
export const JOURNEY_STEPS = [
 {title:tr("Escolha sua peça", "Elige tu pieza"),detail:tr("Escolha uma receita simples, de preferência de nível Iniciante.", "Elige un patrón sencillo, de preferencia para principiantes.")},
 {title:tr("Separe os materiais", "Prepara los materiales"),detail:tr("Confira a lista da receita e marque o que já tem.", "Revisa la lista del patrón y marca lo que ya tienes.")},
 {title:tr("Pratique os pontos", "Practica los puntos"),detail:tr("Faça uma pequena amostra e confira o tamanho antes de começar.", "Teje una pequeña muestra y comprueba el tamaño antes de empezar.")},
 {title:tr("Comece sua peça", "Empieza tu pieza"),detail:tr("Abra a receita e avance uma carreira de cada vez. Use o contador.", "Abre el patrón y avanza una vuelta a la vez. Usa el contador.")},
 {title:tr("Confira seu trabalho", "Revisa tu trabajo"),detail:tr("Compare as medidas e os pontos com as instruções. Corrija antes de avançar.", "Compara las medidas y los puntos con las instrucciones. Corrige antes de avanzar.")},
 {title:tr("Faça o acabamento", "Dale el acabado"),detail:tr("Conclua as etapas restantes e arremate conforme a receita.", "Completa los pasos restantes y remata según el patrón.")},
 {title:tr("Registre sua conquista", "Registra tu logro"),detail:tr("Marque a receita como concluída e, se quiser, adicione uma foto em Minhas peças.", "Marca el patrón como terminado y, si quieres, agrega una foto en Mis piezas.")}
] as const;
export const FEEDBACK_REASONS = {
 recipes:tr("Entender as receitas", "Entender los patrones"), count:tr("Contar os pontos e carreiras", "Contar los puntos y las vueltas"), materials:tr("Escolher fios e materiais", "Elegir hilos y materiales"),
 finish:tr("Terminar minhas peças", "Terminar mis piezas"), pricing:tr("Calcular o preço das peças", "Calcular el precio de las piezas"), app:tr("Usar o aplicativo", "Usar la aplicación"), other:tr("Outra dificuldade", "Otra dificultad")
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
