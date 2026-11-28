// Stable production entry point for managed Node.js hosting.
// No top-level await: compatible with CommonJS-based application loaders.
process.env.NODE_ENV ||= 'production';
import('./server-runtime.mjs').catch((error) => {
  console.error('[Crochela] Falha ao carregar o servidor de produção:', error);
  process.exitCode = 1;
});
