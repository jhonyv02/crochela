import type { Recipe } from '../types/crochet';
import { language, type CrochelaLanguage } from '../i18n';
import raw from './recipes.es.json';

type TextTranslation = {
  title: string; yarn: string; yarnAmount?: string; finishedSize?: string;
  summary: string; reviewNote?: string; materials: string[];
  stitchGlossary?: { name: string; explanation: string }[];
  steps: { title: string; instruction: string; rowsRange?: string; stitchCount?: string }[];
};
const translated: Record<string, TextTranslation | undefined> = raw;
export function recipeLanguage(recipeId: string): CrochelaLanguage {
  return language === 'es' && Object.hasOwn(translated, recipeId) ? 'es' : 'pt';
}
export function localizeRecipe(recipe: Recipe): Recipe {
  if (recipeLanguage(recipe.id) !== 'es') return recipe;
  const entry = translated[recipe.id]!;
  if (entry.steps.length !== recipe.steps.length || entry.materials.length !== recipe.materials.length ||
      (entry.stitchGlossary?.length ?? 0) !== (recipe.stitchGlossary?.length ?? 0)) return recipe;
  // Never replace IDs, categories, step numbers, abbreviations or structural metadata.
  return {
    ...recipe, title: entry.title, yarn: entry.yarn,
    yarnAmount: entry.yarnAmount ?? recipe.yarnAmount,
    finishedSize: entry.finishedSize ?? recipe.finishedSize,
    summary: entry.summary, reviewNote: entry.reviewNote ?? recipe.reviewNote,
    materials: entry.materials,
    stitchGlossary: recipe.stitchGlossary?.map((item, index) => ({...item, ...entry.stitchGlossary![index]})),
    steps: recipe.steps.map((step, index) => ({...step, ...entry.steps[index]})),
  };
}
export function localizeDifficulty(value: Recipe['difficulty']): string {
  if (language !== 'es') return value;
  return { Iniciante: 'Principiante', Intermediário: 'Intermedio', Avançado: 'Avanzado' }[value];
}
