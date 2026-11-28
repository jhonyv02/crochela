import assert from 'node:assert/strict';
import test from 'node:test';
import { BAG_RECIPES } from './bagRecipes';
import catalog from './bagCatalog.json';

test('27 modelos do catálogo possuem receita individual com a mesma imagem e etapas',()=>{
 assert.equal(catalog.length,27);
 assert.equal(BAG_RECIPES.length,27);
 assert.equal(new Set(BAG_RECIPES.map(x=>x.id)).size,27);
 for(const item of catalog){
  const recipe=BAG_RECIPES.find(x=>x.id===item.id);
  assert.ok(recipe);
  assert.equal(recipe.imageUrl,item.imageUrl);
  assert.equal(recipe.title,item.title);
  assert.equal(recipe.category,'Bolsas');
  assert.equal(recipe.needsTechnicalReview,true);
  assert.ok(recipe.steps.length>=8 && recipe.targetRows>0 && recipe.materials.length>=4);
  let last=0;
  recipe.steps.forEach((s,i)=>{
   assert.equal(s.number,i+1);
   assert.ok(s.instruction.length>30);
   if(s.rowsRange){
    const m=s.rowsRange.match(/^Carreiras? (\d+)(?: a (\d+))?$/);
    assert.ok(m);
    assert.equal(Number(m[1]),last+1);
    last=Number(m[2]??m[1]);
   }
  });
  assert.equal(last,recipe.targetRows);
 }
});
