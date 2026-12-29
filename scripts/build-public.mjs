import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { ASSET_FALLBACKS } from '../runtime-adapter.mjs';

const ROOT = process.cwd();
const OUT_DIR = resolve(ROOT, 'dist');

const ROOT_FILES = [
  'index.html',
  '404.html',
  'admin.html',
  'blog.html',
  'faq.html',
  'inquire.html',
  'meal-planner.html',
  'privacy.html',
  'recipes.html',
  'shop.html',
  'sitemap.html',
  'terms.html',
  'apple-touch-icon.png',
  'favicon.ico',
  'geositemap.xml',
  'llms.txt',
  'locations.kml',
  'manifest.json',
  'robots.txt',
  'rss.xml',
  'sitemap.xml',
  'sw.js',
];

const STATIC_DIRS = [
  'assets',
  'author',
  'blog',
  'content',
  'journal',
  'lib',
  'locations',
  'logo',
  'photos',
  'services',
  'src',
  'styles',
  'telah',
  'textures',
  'uploads',
];

const SKIPPED_SCRIPTS = new Set([
  'build-public.mjs',
  'build-seo.mjs',
  'seo-config.mjs',
  'verify.mjs',
]);

function ensureParentDir(filePath) {
  mkdirSync(dirname(filePath), { recursive: true });
}

function copyFilteredDir(srcDir, destDir, filterFn) {
  if (!existsSync(srcDir)) return 0;
  let count = 0;
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir)) {
    const srcPath = join(srcDir, entry);
    const destPath = join(destDir, entry);
    const stats = statSync(srcPath);
    if (stats.isDirectory()) {
      count += copyFilteredDir(srcPath, destPath, filterFn);
    } else if (!filterFn || filterFn(srcPath, entry)) {
      ensureParentDir(destPath);
      cpSync(srcPath, destPath, { force: true });
      count += 1;
    }
  }
  return count;
}

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

let copiedFiles = 0;

for (const file of ROOT_FILES) {
  const src = resolve(ROOT, file);
  if (!existsSync(src)) continue;
  const dest = resolve(OUT_DIR, file);
  ensureParentDir(dest);
  cpSync(src, dest, { force: true });
  copiedFiles += 1;
}

for (const dir of STATIC_DIRS) {
  const src = resolve(ROOT, dir);
  if (!existsSync(src)) continue;
  copiedFiles += copyFilteredDir(src, resolve(OUT_DIR, dir));
}

// Copy browser runtime scripts only (exclude Node test/build tooling)
copiedFiles += copyFilteredDir(
  resolve(ROOT, 'scripts'),
  resolve(OUT_DIR, 'scripts'),
  (_srcPath, name) => !name.endsWith('.test.mjs') && !SKIPPED_SCRIPTS.has(name),
);

// Materialize fallback assets under dist/assets/* so Vercel CDN serves them directly
for (const [assetRel, sourceRel] of ASSET_FALLBACKS.entries()) {
  const target = resolve(OUT_DIR, 'assets', assetRel);
  if (existsSync(target)) continue;
  const source = resolve(ROOT, sourceRel);
  if (!existsSync(source)) continue;
  ensureParentDir(target);
  cpSync(source, target, { force: true });
  copiedFiles += 1;
}

console.log(`Built dist/ with ${copiedFiles} static files for Vercel CDN deployment.`);
