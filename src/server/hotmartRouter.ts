import express from 'express';
import type { SqliteAppStore } from './appStore.ts';
import { hotmartConfig, hotmartTokenMatches, parseHotmartPurchase } from './hotmartPurchase.ts';

export function createHotmartRouter(store: SqliteAppStore, env = process.env) {
  const router = express.Router();
  const config = hotmartConfig(env);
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
