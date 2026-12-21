import crypto from 'node:crypto';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { detectLatamCountry } from './src/server/latamCountry.ts';
import { createHotmartRouter } from './src/server/hotmartRouter.ts';
import { createCaktoRouter } from './src/server/caktoRouter.ts';
import { createAiRouter } from './src/server/aiRouter.ts';
import { SqliteAppStore } from './src/server/appStore.ts';
import { createAuthAndSyncRouter } from './src/server/authRouter.ts';
import { createCheckoutRouter } from './src/server/checkoutApp.ts';
import {
  formatOperatorCheckoutDiagnosticLine,
  getOperatorCheckoutDiagnostic,
} from './src/server/config.ts';
import {MetaConversions,makeAttribution} from './src/server/metaConversions.ts';
import { getDefaultOrderDbPath, SqliteOrderStore } from './src/server/orderStore.ts';

dotenv.config({ path: ['.env.local', '.env'], quiet: true });

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  const dbPath = getDefaultOrderDbPath(process.env);
  const store = new SqliteOrderStore(dbPath);
  const appStore = new SqliteAppStore(dbPath);
  if (process.env.CROCHETECA_ADMIN_EMAIL || process.env.CROCHETECA_ADMIN_PASSWORD) {
    if (!appStore.configureAdmin(process.env.CROCHETECA_ADMIN_EMAIL, process.env.CROCHETECA_ADMIN_PASSWORD)) {
      console.warn('[Admin] Configuração incompleta: use e-mail válido e senha privada de 16 a 128 caracteres.');
    }
  }
  const meta = new MetaConversions(dbPath);
  meta.start();
  app.post('/api/marketing/revoke',express.json({limit:'1kb'}),(req,res)=>{try{meta.revoke(req.body?.consentId);res.status(204).end();}catch{res.status(503).end();}});
  const sessionSecret =
    process.env.CROCHETECA_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

  // Country is a routing hint only, never an authorization or payment validation.
  app.get('/api/payment-market', (req,res) => {
    res.setHeader('Cache-Control','no-store');
    const header = process.env.CROCHELA_COUNTRY_HEADER?.trim().toLowerCase() || 'cf-ipcountry';
    const raw = /^[a-z0-9-]+$/.test(header) ? req.get(header) : undefined;
    const country = raw?.trim().toUpperCase();
    res.json({country:country && /^[A-Z]{2}$/.test(country) && !['XX','ZZ','EU','AP','AA','OO','T1'].includes(country) ? country : null});
  });
  // Separate display-only country resolution for the LATAM quiz. Payment routing,
  // entitlement validation and the checkout destination are never changed by this.
  app.get('/api/latam/country', async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    const header = process.env.CROCHELA_COUNTRY_HEADER?.trim().toLowerCase() || 'cf-ipcountry';
    const raw = /^[a-z0-9-]+$/.test(header) ? req.get(header) : undefined;
    res.json(await detectLatamCountry(raw, req.ip));
  });
  app.use(createCaktoRouter(appStore));
  app.use(createHotmartRouter(appStore));
  app.use(
    createCheckoutRouter({
      store,
      sessionSecret,
      onOrderCreated: ({ order, payerEmail, marketing, request }) => {
        appStore.recordPendingOrderEmail(order.id, payerEmail);
        try {if(request&&payerEmail)meta.capture(order,makeAttribution(marketing,payerEmail,request,process.env.APP_URL||process.env.CROCHETECA_WEBHOOK_BASE_URL||''));}catch{console.warn('[Meta CAPI] Falha ao registrar atribuição.');}
      },
      onOrderApproved: ({ order, payerEmail }) => {
        appStore.recordApprovedEntitlement({
          orderId: order.id,
          externalReference: order.externalReference,
          mpPaymentId: order.mpPaymentId,
          payerEmail,
          environment: order.environment,
        });
        try{meta.approved(order);}catch{console.warn('[Meta CAPI] Falha ao enfileirar compra.');}
      },
    })
  );
  app.use(
    createAuthAndSyncRouter({
      appStore,
      orderStore: store,
      checkoutSessionSecret: sessionSecret,
    })
  );
  app.use(createAiRouter({ appStore }));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    // Versioned Vite files can stay cached; never cache HTML, API responses or service workers.
    const assetsDir = path.join(distDir, 'assets');
    const assetFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];
    const originalHero = assetFiles.find(name =>
      /^hero_crochela_atelier_1795482932587-[A-Za-z0-9_-]+\.webp$/.test(name));
    const optimizedQuizHero = assetFiles.find(name =>
      /^quiz-hero-640-[A-Za-z0-9_-]+\.webp$/.test(name));
    app.use(express.static(distDir, {
      index: false,
      setHeaders(res, file) {
        const relative = path.relative(distDir, file).split(path.sep).join('/');
        if (/^quiz-regalos\/[a-z-]+\.pdf$/.test(relative)) {
          res.attachment(path.basename(file));
        }
        if (/^assets\/.+-[A-Za-z0-9_-]{8,}\.[A-Za-z0-9]+$/.test(relative)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/^(quiz-presentes|quiz-regalos|telas-app|demonstracao)\//.test(relative) &&
                   /\.(webp|avif|png|jpe?g|svg)$/i.test(relative)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        } else {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        if (/^\/quiz(?:-novo|-latam)?\/?$/.test(req.path)) {
          res.setHeader('Cache-Control', 'no-store, max-age=0');
          res.setHeader('CDN-Cache-Control', 'no-store');
          const quizHero = /^\/quiz(?:-latam)?\/?$/.test(req.path) ? (optimizedQuizHero ?? originalHero) : originalHero;
          // Let the browser discover the LCP image directly in the HTML,
          // before React and the rest of the quiz JavaScript execute.
          const html = fs.readFileSync(indexFile, 'utf8')
            .replaceAll('&family=JetBrains+Mono:wght@500;600;700', '')
            .replaceAll('Plus+Jakarta+Sans:wght@400;500;600;700', 'Plus+Jakarta+Sans:wght@400..700');
          const preload = '<link rel="preload" as="image" fetchpriority="high" href="/assets/' + encodeURIComponent(quizHero ?? '') + '">';
          const isLatamQuiz = /^\/quiz-latam\/?$/.test(req.path);
          const page = isLatamQuiz
            ? html.replace('lang="pt-BR"', 'lang="es"')
              .replaceAll('Crochela — Receitas de Crochê e Ferramentas', 'Crochela — Descubre tu perfil de crochet')
              .replaceAll('Biblioteca de receitas de crochê em passo a passo com áudio, contador de carreiras, cronômetro, calculadoras e dicionário de pontos.', 'Descubre tu perfil de crochet y encuentra patrones y herramientas para tejer a tu ritmo.')
            : quizHero ? html.replace('</head>', preload + '\n</head>') : html;
          res.type('html').send(page);
          return;
        }
        res.sendFile(indexFile);
        return;
      }
      res.status(404).send('Build não encontrado.');
    });
  }

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Crochela server running on http://localhost:${port}`);
    console.info(
      formatOperatorCheckoutDiagnosticLine(getOperatorCheckoutDiagnostic(process.env))
    );
  });

  const shutdown = () => {
    server.close(() => {
      meta.close();
      appStore.close();
      store.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Erro ao iniciar servidor Crochela:', err);
  process.exit(1);
});
