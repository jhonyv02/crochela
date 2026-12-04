import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStudio, STUDIO_ID, STUDIO_PRICE_CENTS } from './studio.ts';
import { availableExtras, resolveExtras } from './extras.ts';

const sample={width:40,height:50,stitches:18,rows:12,sampleGrams:8,materials:30,hours:4,hourly:15};
test('Studio calculates project estimates and cost in cents',()=>{
  assert.deepEqual(calculateStudio(sample),{stitches:72,rows:60,yarnGrams:176,costCents:9000});
});
test('Studio rejects invalid and out-of-range inputs',()=>{
  for(const width of [0,-1,Infinity,NaN,'40',10001]) assert.throws(()=>calculateStudio({...sample,width}));
});
test('Studio cannot be charged through ordinary order bump even if configured',()=>{
  assert.equal(STUDIO_PRICE_CENTS,1990);
  assert.equal(availableExtras('production',{CROCHETECA_ENABLED_EXTRAS:STUDIO_ID}).some(x=>x.id===STUDIO_ID),false);
  assert.throws(()=>resolveExtras([STUDIO_ID],'sandbox'));
});
