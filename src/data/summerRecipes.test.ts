import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {SUMMER_RECIPES} from './summerRecipes';
test('169 modelos de verão com imagens existentes, etapas e revisão explícita',()=>{
 assert.equal(SUMMER_RECIPES.length,169);
 assert.equal(SUMMER_RECIPES.filter(r=>r.category==='Vestidos').length,50);
 assert.equal(SUMMER_RECIPES.filter(r=>r.category==='Croppeds').length,30);
 assert.equal(SUMMER_RECIPES.filter(r=>r.category==='Blusas e regatas').length,30);
 assert.equal(SUMMER_RECIPES.filter(r=>r.category==='Conjuntos').length,28);
 assert.equal(SUMMER_RECIPES.filter(r=>r.category==='Saias de praia').length,30);
 assert.equal(SUMMER_RECIPES.filter(r=>r.id==='biquini-001'&&r.category==='Moda Praia').length,1);
 assert.equal(new Set(SUMMER_RECIPES.map(r=>r.id)).size,169);
 for(const r of SUMMER_RECIPES){
  assert.ok(existsSync('public'+r.imageUrl),r.imageUrl);
  assert.ok(r.needsTechnicalReview && r.reviewNote && r.steps.length>=5 && r.materials.length>=4);
  let last=0;
  for(const [i,s] of r.steps.entries()){
   assert.equal(s.number,i+1);
   if(s.rowsRange){const m=s.rowsRange.match(/^Carreiras? (\d+)(?: a (\d+))?$/);assert.ok(m);assert.equal(Number(m[1]),last+1);last=Number(m[2]??m[1]);}
  }
  assert.equal(last,r.targetRows);
 }
});
