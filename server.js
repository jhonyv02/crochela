// Stable production entry point for Hostinger. Run npm run build first.
process.env.NODE_ENV ||= 'production';
await import('./server-runtime.mjs');
