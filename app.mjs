import express from 'express';
import { existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ASSET_FALLBACKS, dispatchNodeRequestToWorker } from './runtime-adapter.mjs';

const PORT = 3000;
const HOST = '0.0.0.0';
const ROOT = process.cwd();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);

// Forward all /api/* requests to the shared Workers-style handler in server.js
app.all(/^\/api\/.*/, async (req, res) => {
  try {
    return await dispatchNodeRequestToWorker(req, res, PORT);
  } catch (error) {
    console.error('[app] API error:', error?.message || error);
    return res.status(500).json({ error: 'The service is temporarily unavailable.' });
  }
});

function resolveAssetFile(relPath) {
  const safeRel = relPath.replace(/^\/+/, '');
  const directAssets = resolve(ROOT, 'assets', safeRel);
  if (directAssets.startsWith(resolve(ROOT, 'assets')) && existsSync(directAssets)) return directAssets;

  const directRoot = resolve(ROOT, safeRel);
  if (directRoot.startsWith(ROOT) && existsSync(directRoot)) return directRoot;

  if (ASSET_FALLBACKS.has(safeRel)) {
    const mapped = resolve(ROOT, ASSET_FALLBACKS.get(safeRel));
    if (existsSync(mapped)) return mapped;
  }

  if (safeRel.startsWith('locations/')) {
    const fallback = resolve(ROOT, 'textures/hero-background.jpeg');
    if (existsSync(fallback)) return fallback;
  }

  return null;
}

app.get(/^\/assets\/(.+)$/, (req, res, next) => {
  const relPath = req.params[0] || '';
  const target = resolveAssetFile(relPath);
  if (!target) return next();
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.sendFile(target);
});

// Special headers matching vercel.json
app.get('/sw.js', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  next();
});
app.get('/src/sw.js', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Service-Worker-Allowed', '/');
  next();
});
app.get('/sitemap.xml', (req, res, next) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  next();
});
app.get('/geositemap.xml', (req, res, next) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  next();
});
app.get('/locations.kml', (req, res, next) => {
  res.setHeader('Content-Type', 'application/vnd.google-earth.kml+xml; charset=utf-8');
  next();
});

// Serve blog.html for /blog before express.static sees the coexisting blog/ directory
app.get('/blog', (_req, res) => res.sendFile(join(ROOT, 'blog.html')));

// Serve static HTML, CSS, JS, JSON, and media files with clean URL support
app.use(express.static(ROOT, {
  extensions: ['html'],
  index: 'index.html',
  redirect: false,
  setHeaders(res, filePath) {
    if (extname(filePath) === '.xml') res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  },
}));

// Custom 404 page
app.use((req, res) => {
  const notFound = join(ROOT, '404.html');
  if (existsSync(notFound) && req.accepts('html')) {
    return res.status(404).sendFile(notFound);
  }
  return res.status(404).send('Not found');
});

export default app;

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  app.listen(PORT, HOST, () => {
    console.log(`Healthier Chef running on http://${HOST}:${PORT}`);
  });
}
