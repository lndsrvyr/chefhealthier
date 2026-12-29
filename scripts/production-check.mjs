import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { Readable } from 'node:stream';

const ROOT = process.cwd();
const DIST = resolve(ROOT, 'dist');
const failures = [];
const assert = (cond, msg) => { if (!cond) failures.push(msg); };

// 1. Validate vercel.json
const vercel = JSON.parse(readFileSync(resolve(ROOT, 'vercel.json'), 'utf8'));
assert(vercel.framework === null, 'vercel.json framework must be null');
assert(vercel.outputDirectory === 'dist', 'vercel.json outputDirectory must be "dist"');
assert(vercel.buildCommand === 'npm run build', 'vercel.json buildCommand must be "npm run build"');
assert(vercel.cleanUrls === true, 'vercel.json cleanUrls must be true');
assert(Array.isArray(vercel.rewrites) && vercel.rewrites.some(r => r.source === '/api/(.*)' && r.destination === '/api/index'), 'vercel.json must rewrite /api/(.*) to /api/index');
const allHeaderKeys = new Set((vercel.headers || []).flatMap(h => (h.headers || []).map(kv => kv.key.toLowerCase())));
for (const requiredKey of ['x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy', 'service-worker-allowed', 'cache-control']) {
  assert(allHeaderKeys.has(requiredKey), `vercel.json missing header: ${requiredKey}`);
}

// 2. Validate dist/ exists & has no server/private leaks
assert(existsSync(DIST), 'dist/ directory does not exist (run npm run build first)');
const forbidden = ['server.js', 'app.mjs', 'runtime-adapter.mjs', 'api', 'docs', 'data', 'uploads', '.env', '.env.example', 'package.json', 'bun.lock', 'scripts/verify.mjs', 'scripts/build-public.mjs', 'scripts/build-seo.mjs', 'scripts/production-check.mjs', 'scripts/recipes-planner.test.mjs', 'scripts/nutrition-generator.test.mjs'];
for (const item of forbidden) {
  assert(!existsSync(join(DIST, item)), `forbidden file/dir leaked into dist/: ${item}`);
}

// 3. Validate critical files & stylesheets in dist/
const requiredDist = [
  'index.html', '404.html', 'admin.html', 'blog.html', 'faq.html', 'inquire.html',
  'meal-planner.html', 'privacy.html', 'recipes.html', 'shop.html', 'sitemap.html', 'terms.html',
  'styles/globals.css', 'styles/site.css',
  'scripts/main.js', 'scripts/recipes.js', 'scripts/meal-planner.js', 'scripts/timers.js',
  'scripts/featured-recipe.js', 'scripts/faq.js', 'scripts/tag-recipes.js', 'scripts/inquire.js',
  'content/recipes.js', 'content/nutrition.js',
  'sw.js', 'src/sw.js', 'manifest.json', 'robots.txt', 'sitemap.xml', 'geositemap.xml', 'locations.kml', 'llms.txt', 'rss.xml', 'favicon.ico',
  'assets/experiences/meal-plans.webp', 'assets/gallery/curry-lime.jpg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png',
];
for (const rel of requiredDist) {
  assert(existsSync(join(DIST, rel)), `missing from dist/: ${rel}`);
}
for (const cssRel of ['styles/globals.css', 'styles/site.css']) {
  const full = join(DIST, cssRel);
  if (existsSync(full)) assert(statSync(full).size > 10000, `${cssRel} unexpectedly small`);
}

// 4. Verify every HTML file in dist/ resolves all local stylesheets & scripts
const htmlFiles = [];
function walkHtml(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walkHtml(DIST);
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi)) {
    const href = m[1];
    if (/^https?:/i.test(href)) continue;
    const clean = href.split('?')[0].split('#')[0];
    const target = clean.startsWith('/') ? join(DIST, clean) : resolve(dirname(file), clean);
    assert(existsSync(target), `broken CSS ref in ${file.slice(DIST.length + 1)}: ${href}`);
  }
  for (const m of html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)) {
    const src = m[1];
    if (/^https?:/i.test(src)) continue;
    const clean = src.split('?')[0].split('#')[0];
    const target = clean.startsWith('/') ? join(DIST, clean) : resolve(dirname(file), clean);
    assert(existsSync(target), `broken JS ref in ${file.slice(DIST.length + 1)}: ${src}`);
  }
}

// 5. Verify sitemap.xml targets exist in dist/
let locs = [];
const sitemapPath = join(DIST, 'sitemap.xml');
if (existsSync(sitemapPath)) {
  const sitemap = readFileSync(sitemapPath, 'utf8');
  locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert(locs.length >= 30, `expected >= 30 sitemap URLs, got ${locs.length}`);
  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    const target = pathname === '/' ? join(DIST, 'index.html') : (existsSync(join(DIST, pathname)) ? join(DIST, pathname) : join(DIST, `${pathname}.html`));
    assert(existsSync(target), `sitemap target missing in dist/: ${loc}`);
  }
}

// 6. Verify manifest.json & robots.txt
const manifestPath = join(DIST, 'manifest.json');
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert(manifest.start_url === '/', `manifest.json start_url should be "/" (got ${manifest.start_url})`);
  for (const icon of manifest.icons || []) {
    assert(icon.src.startsWith('/') && existsSync(join(DIST, icon.src)), `manifest icon missing or relative: ${icon.src}`);
  }
}
const robotsPath = join(DIST, 'robots.txt');
if (existsSync(robotsPath)) {
  const robots = readFileSync(robotsPath, 'utf8');
  for (const rule of ['Disallow: /admin\n', 'Disallow: /admin.html\n', 'Disallow: /api/\n', 'Disallow: /uploads/\n', 'Disallow: /data/\n', 'Disallow: /docs/\n']) {
    assert(robots.includes(rule), `robots.txt missing rule: ${rule.trim()}`);
  }
}

// 7. Contract-test Vercel serverless handler api/index.mjs
const { default: handler } = await import('../api/index.mjs');
const invoke = (method, url, headers = {}, body = '') => new Promise(resPromise => {
  const req = Readable.from(body ? [Buffer.from(body)] : []);
  req.method = method;
  req.url = url;
  req.originalUrl = url;
  req.headers = { host: 'healthierchef.com', 'x-forwarded-proto': 'https', ...headers };
  const resHeaders = {};
  const chunks = [];
  const res = {
    statusCode: 200,
    setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
    end(data) {
      if (data) chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
      resPromise({ status: res.statusCode, headers: resHeaders, body: Buffer.concat(chunks).toString('utf8') });
    },
  };
  handler(req, res);
});

const prevToken = process.env.ADMIN_API_TOKEN;
try {
  delete process.env.ADMIN_API_TOKEN;
  assert((await invoke('GET', '/api/site-images')).status === 200, 'GET /api/site-images must return 200');
  const headImages = await invoke('HEAD', '/api/site-images');
  assert(headImages.status === 200 && headImages.body === '', 'HEAD /api/site-images must return 200 with empty body');
  assert((await invoke('GET', '/api/site-policies')).status === 200, 'GET /api/site-policies must return 200');
  assert((await invoke('HEAD', '/api/site-policies')).status === 200, 'HEAD /api/site-policies must return 200');
  assert((await invoke('HEAD', '/api/inquiries')).status === 404, 'HEAD /api/inquiries must return 404');
  assert((await invoke('POST', '/api/inquiries', { 'content-type': 'application/json' }, '{}')).status === 422, 'POST /api/inquiries {} must return 422');
  assert((await invoke('GET', '/api/admin-inquiries')).status === 401, 'unauthenticated GET /api/admin-inquiries must return 401');

  process.env.ADMIN_API_TOKEN = 'qa-ephemeral-runtime-check-value';
  assert((await invoke('GET', '/api/admin-inquiries', { authorization: 'Bearer wrong' })).status === 401, 'wrong bearer token must return 401');
  assert((await invoke('GET', '/api/admin-inquiries', { authorization: 'Bearer qa-ephemeral-runtime-check-value' })).status === 200, 'matching bearer token must return 200');
  assert((await invoke('HEAD', '/api/admin-inquiries', { authorization: 'Bearer qa-ephemeral-runtime-check-value' })).status === 200, 'HEAD matching bearer token must return 200');
} finally {
  if (prevToken === undefined) delete process.env.ADMIN_API_TOKEN;
  else process.env.ADMIN_API_TOKEN = prevToken;
}

if (failures.length) {
  console.error(`FAIL (${failures.length}):`);
  for (const msg of failures) console.error(`  - ${msg}`);
  process.exit(1);
}
console.log(`PASS: production readiness QA (${htmlFiles.length} HTML files, ${locs.length} sitemap URLs, CSS/JS refs, dist leak checks, manifest, robots, and 10 API contract checks)`);
