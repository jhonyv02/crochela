import express from 'express';
import { normalizePriceCountry } from '../latamPrice.ts';
import { mexicoFixedOffer, verifiedConvertedMexicoQuote } from './hotmartLatamPrice.ts';
import { configuredCaktoCheckout } from './caktoRouter.ts';
import type { SqliteAppStore } from './appStore.ts';
import { hotmartConfig, hotmartTokenMatches, parseHotmartPurchase } from './hotmartPurchase.ts';

const checkoutTracking = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','adset_id','ad_id','placement','site_source_name','fbclid','sck','xcod'] as const;

export function configuredHotmartCheckout(env: NodeJS.ProcessEnv): URL | null {
  if (env.LATAM_CHECKOUT_PROVIDER !== 'hotmart') return null;
  const config = hotmartConfig(env);
  if (!config || config.priceCents !== 790 || config.currency !== 'USD') return null;
  try {
    const url = new URL(env.HOTMART_CHECKOUT_URL?.trim() ?? '');
    return url.origin === 'https://pay.hotmart.com' && !url.username && !url.password &&
      /^\/[A-Z]\d+[A-Z]\/?$/.test(url.pathname) && !url.hash ? url : null;
  } catch { return null; }
}

export function createHotmartRouter(store: SqliteAppStore, env = process.env) {
  const router = express.Router();
  const config = hotmartConfig(env);
  const checkout = configuredHotmartCheckout(env);
  function selectedCheckout(country: unknown) {
    if (checkout && normalizePriceCountry(country) === 'MX') {
      const fixed = mexicoFixedOffer(env);
      if (fixed) return {url:fixed.url,quote:fixed.quote};
      return {url:checkout,quote:verifiedConvertedMexicoQuote(checkout)};
    }
    return {url:checkout,quote:null};
  }
  router.get('/api/latam/checkout', (req,res) => {
    res.setHeader('Cache-Control','private, no-store');
    const selected = selectedCheckout(req.query.country);
    res.json({provider:selected.url ? 'hotmart' : 'cakto', url: (selected.url ?? configuredCaktoCheckout(env))?.href ?? null, quote:selected.quote});
  });
  router.get('/api/latam/redirect', (req,res) => {
    res.setHeader('Cache-Control','no-store');
    const selected = selectedCheckout(req.query.country);
    const url = new URL(selected.url?.href ?? 'https://crochela.invalid/api/cakto/redirect');
    for (const key of checkoutTracking) {
      if ((key === 'sck' || key === 'xcod') && url.searchParams.has(key)) continue;
      const value = req.query[key];
      if (typeof value === 'string' && value.length <= 500) url.searchParams.set(key,value);
    }
    res.redirect(302,selected.url ? url.href : url.pathname + url.search);
  });
  const parseJson = express.json({limit:'128kb', strict:true});
  router.post('/api/webhooks/hotmart', (req, res, next) => {
    if (!config) { res.status(503).json({error:'hotmart_not_configured'}); return; }
    if (!hotmartTokenMatches(req.get('X-HOTMART-HOTTOK'), config.token)) {
      res.status(401).json({error:'invalid_hotmart_token'}); return;
    }
    next();
  }, (req, res, next) => {
    parseJson(req, res, (err: unknown) => {
      if (err) {
        const code = (err as { type?: string }).type === 'entity.too.large' ? 413 : 400;
        res.status(code).json({error:'invalid_hotmart_payload'}); return;
      }
      next();
    });
  }, (req,res) => {
    if (!config) { res.status(503).json({error:'hotmart_not_configured'}); return; }
    const result = parseHotmartPurchase(req.body, config);
    if (result.kind === 'invalid') { res.status(422).json({error:'invalid_hotmart_event'}); return; }
    if (result.kind !== 'order') { res.json({ok:true,ignored:true}); return; }
    try {
      store.applyHotmartOrder(result.order);
      res.json({ok:true});
    } catch {
      console.error('[Hotmart] Unable to persist purchase update');
      res.status(503).json({error:'hotmart_update_failed'});
    }
  });
  return router;
}
