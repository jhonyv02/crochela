import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePriceCountry, readLatamPriceQuote, labelLatamPrice } from '../latamPrice.ts';
import { mexicoFixedOffer, verifiedConvertedMexicoQuote } from './hotmartLatamPrice.ts';
import { hotmartConfig, parseHotmartPurchase } from './hotmartPurchase.ts';
const now=Date.parse('2026-12-22T03:40:00Z');
const checkout=new URL('https://pay.hotmart.com/F109002305X?off=oasikcdk');
test('geography selects Mexico, not all Spanish speakers',()=>{
  assert.equal(resolvePriceCountry(null,'MX',true),'MX');
  assert.equal(resolvePriceCountry(null,'CO',true),'CO');
  assert.equal(resolvePriceCountry(null,'BR',true),'BR');
  assert.equal(resolvePriceCountry(null,null,true),'MX');
  assert.equal(resolvePriceCountry(null,null,false),null);
  assert.equal(resolvePriceCountry('MX','BR',true),'MX');
});
test('verified Mexico quote includes the exact checkout tax and stays active for the verified offer',()=>{
  const quote=verifiedConvertedMexicoQuote(checkout,now);
  assert.equal(quote?.baseCents,16700);
  assert.equal(quote?.taxCents,2672);
  assert.equal(quote?.totalCents,19372);
  assert.equal(labelLatamPrice(readLatamPriceQuote(quote,'MX')),'$193.72 MXN');
  assert.equal(readLatamPriceQuote(quote,'CO'),null);
  assert.equal(readLatamPriceQuote({...quote,totalCents:16700},'MX'),null);
  assert.equal(verifiedConvertedMexicoQuote(checkout,now+2*86400000)?.totalCents,19372);
  assert.equal(verifiedConvertedMexicoQuote(new URL('https://pay.hotmart.com/F109002305X?off=othercode'),now),null);
});
test('base offer validation stays unchanged; MXN only when authorized offer code and exact amount match',()=>{
  const env={LATAM_CHECKOUT_PROVIDER:'hotmart',HOTMART_WEBHOOK_ENABLED:'true',HOTMART_WEBHOOK_HOTTOK:'test-only',HOTMART_PRODUCT_ID:'9288174',HOTMART_PRICE_CENTS:'790',HOTMART_CURRENCY:'USD'};
  const config=hotmartConfig(env)!;
  const simple=(currency:string,value:number,code:string,product=9288174)=>({version:'2.0.0',event:'PURCHASE_APPROVED',data:{product:{id:product},buyer:{email:'buyer@example.com'},purchase:{transaction:'HPTEST123',original_offer_price:{currency_value:currency,value},offer:{code}}}});
  assert.equal(parseHotmartPurchase(simple('USD',7.90,'oasikcdk'),config).kind,'order');
  assert.equal(parseHotmartPurchase(simple('MXN',167,'wrong'),{...config,mexicoOffer:{code:'fixedmx',priceCents:16700}}).kind,'ignore');
  assert.equal(parseHotmartPurchase(simple('MXN',167,'fixedmx'),{...config,mexicoOffer:{code:'fixedmx',priceCents:16700}}).kind,'order');
  assert.equal(parseHotmartPurchase(simple('MXN',1,'fixedmx'),{...config,mexicoOffer:{code:'fixedmx',priceCents:16700}}).kind,'ignore');
  assert.equal(parseHotmartPurchase(simple('MXN',167,'fixedmx',999),{...config,mexicoOffer:{code:'fixedmx',priceCents:16700}}).kind,'ignore');
});
test('a fixed Mexico offer is enabled only for the intended product with matching values',()=>{
  const env={LATAM_CHECKOUT_PROVIDER:'hotmart',HOTMART_PRODUCT_ID:'9288174',HOTMART_MX_CHECKOUT_URL:'https://pay.hotmart.com/F109002305X?off=fixedmx',HOTMART_MX_BASE_CENTS:'16700',HOTMART_MX_TOTAL_CENTS:'19372'};
  assert.equal(mexicoFixedOffer(env)?.quote.kind,'fixed');
  assert.equal(mexicoFixedOffer(env)?.code,'fixedmx');
  assert.equal(mexicoFixedOffer({...env,HOTMART_MX_TOTAL_CENTS:'16700'}),null);
  assert.equal(mexicoFixedOffer({...env,HOTMART_MX_CHECKOUT_URL:'https://evil.example/F109002305X?off=fixedmx'}),null);
  assert.equal(mexicoFixedOffer({...env,HOTMART_PRODUCT_ID:'1234'}),null);
});
