import type { CrochelaLanguage } from '../i18n';
import { recipeLanguage } from '../data/localizeRecipe';
import type {Recipe,RecipeStep} from '../types/crochet';

const bases:Record<string,[number,string,number]>={
 'tapete-mandala-folha':[12,'ponto alto',4],
 'cachepo-suspenso-plantas':[8,'ponto baixo',5],
 'chapeu-bucket-algodao-salvia':[12,'ponto alto',7],
 'sousplat-mesa-posta-borda-verde':[12,'ponto alto',5],
 'cesto-organizador-fio-malha':[7,'ponto baixo',5],
 'ecobag-rede-algodao':[12,'ponto alto',6],
 'gorro-orelhinhas-bebe':[8,'meio ponto alto',6],
 'jogo-porta-copos-petalas':[12,'ponto alto',3]
};
export function guideRows(recipe:Recipe,step:RecipeStep){
 const es=recipeLanguage(recipe.id)==='es';
 const m=step.rowsRange?.match(/^(?:Carreiras?|Vueltas?)\s+(\d+)(?:\s+(?:a|e|y)\s+(\d+))?$/i);
 if(!m)return [];
 const start=Number(m[1]),end=Number(m[2]??m[1]),size=end-start+1;
 if(start<1||size<1||size>200)return [];
 const raw=step.stitchCount??'';
 const seq=raw.match(/^((?:\d+\s*->\s*)+\d+)\s+(.+)$/);
 const nums=seq?.[1].split(/\s*->\s*/).map(Number)??[];
 const repeat=raw.match(/^(\d+\s+[^()]+?)\s+por (?:carreira|volta)(?:\s*\(.*\))?$/i)??raw.match(/^\d+\s+carreiras(?:\s+retas)?\s+(?:com|de)\s+(\d+\s+.+?)\s+cada$/i);
 const fixed=repeat&&!/\d+\s*(?:a|ou|–|-)\s*\d+|aprox\.|conforme|ajuste|->/i.test(raw)?repeat[1]:null;
 const b=es?undefined:bases[recipe.id];
 return Array.from({length:size},(_,i)=>{
  const row=start+i;
  if(b&&row<=b[2]&&(step.number===1||(recipe.id==='tapete-mandala-folha'&&step.number===2))){
   const [n,stitch]=b,total=n*row;
   const instruction=row===1?(size===1?step.instruction:'Faça um anel mágico e trabalhe '+n+' pontos do tipo '+stitch+'. Siga a orientação da receita para iniciar e fechar a volta.'):row===2?'Faça dois pontos do tipo '+stitch+' em cada ponto de base.':'Repita '+n+' vezes: faça '+(row-2)+' ponto(s) do tipo '+stitch+' (um em cada ponto de base), depois faça dois no próximo ponto de base.';
   return {row,count:total+' pontos ('+stitch+')',instruction,detailed:true,circle:total};
  }
  return {row,count:(size===1&&raw?raw:seq&&nums.length===size?nums[i]+' '+seq[2]:fixed)||null,instruction:step.instruction,detailed:size===1,circle:0};
 });
}
export function spokenStep(step:RecipeStep,lang:CrochelaLanguage='pt'){
 const es=lang==='es';
 return [(es?'Paso ':'Etapa ')+step.number+': '+step.title,step.rowsRange,step.instruction,step.stitchCount?(es?'Comprueba el recuento: ':'Confira a contagem: ')+step.stitchCount.replace(/->/g,es?', después ':', depois '):null].filter(Boolean).join('. ');
}
export function stepWarnings(recipe:Recipe,step:RecipeStep){
 const t=(step.title+' '+step.instruction).toLowerCase();
 if(recipeLanguage(recipe.id)==='es') return ['Si faltan o sobran puntos, comprueba el primero y el último. Cuenta de nuevo antes de avanzar.', ...(recipe.reviewNote?[recipe.reviewNote]:[])];
 const tips=['Se faltar ou sobrar ponto, confira o primeiro e o último ponto. Conte novamente antes de avançar.'];
 if(/aumento|disco|circular|anel mágico|oval/.test(t))tips.push('Se a base deveria ficar plana e estiver ondulando ou levantando, confira a tensão e a distribuição dos aumentos antes de alterar a contagem.');
 if(/costur|unir|montagem|encaix/.test(t))tips.push('Se as partes não encaixarem, alinhe com marcadores antes de costurar e compare as medidas.');
 if(/enchimento|fibra|espiral/.test(t))tips.push('Se a fibra aparecer entre os pontos, confira a tensão e coloque o enchimento aos poucos. Marque o início da volta.');
 if(/correntinha|cordão|arcos|rede/.test(t))tips.push('Se a borda repuxar, confira se as correntinhas estão soltas e uniformes.');
 if(recipe.reviewNote)tips.push(recipe.reviewNote);
 return tips;
}
