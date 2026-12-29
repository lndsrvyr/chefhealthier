import { DatabaseSync } from 'node:sqlite';
import worker from './server.js';

export const ASSET_FALLBACKS = new Map([
  ['experiences/meal-plans.webp', 'photos/seasonal-salads-1600.webp'],
  ['experiences/meal-plans-900.webp', 'photos/seasonal-salads-900.webp'],
  ['experiences/flower-to-table.webp', 'photos/service_flower_table-900.webp'],
  ['gallery/curry-lime.jpg', 'textures/recipe1.png'],
  ['gallery/quinoa-green-beans.jpg', 'textures/recipe4.png'],
  ['gallery/potato-arugula.jpg', 'textures/recipe2.png'],
  ['icons/apple-touch-icon.png', 'apple-touch-icon.png'],
  ['icons/icon-192.png', 'logo/logo.png'],
  ['icons/icon-512.png', 'logo/logo.png'],
]);

// D1-compatible SQLite wrapper using Node 22's built-in node:sqlite.
// Defaults to :memory: for local dev; pass SQLITE_DB_PATH for file persistence.
export function createD1Database(filename = process.env.SQLITE_DB_PATH || ':memory:') {
  const sqlite = new DatabaseSync(filename);
  sqlite.exec('PRAGMA foreign_keys = ON;');

  const coerceParam = value => {
    if (value === undefined) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    return value;
  };

  function makeBound(sql, params = []) {
    const cleanParams = params.map(coerceParam);
    return {
      run() {
        const stmt = sqlite.prepare(sql);
        const info = stmt.run(...cleanParams);
        return Promise.resolve({
          success: true,
          meta: {
            changes: Number(info.changes ?? 0),
            last_row_id: Number(info.lastInsertRowid ?? 0),
          },
        });
      },
      first(column) {
        const stmt = sqlite.prepare(sql);
        const row = stmt.get(...cleanParams);
        if (!row) return Promise.resolve(null);
        if (typeof column === 'string') return Promise.resolve(row[column] ?? null);
        return Promise.resolve(row);
      },
      all() {
        const stmt = sqlite.prepare(sql);
        const results = stmt.all(...cleanParams);
        return Promise.resolve({ success: true, results });
      },
    };
  }

  return {
    exec(sql) {
      sqlite.exec(sql);
      return Promise.resolve({ count: 0, duration: 0 });
    },
    prepare(sql) {
      return {
        bind(...params) {
          return makeBound(sql, params);
        },
        run() {
          return makeBound(sql, []).run();
        },
        first(column) {
          return makeBound(sql, []).first(column);
        },
        all() {
          return makeBound(sql, []).all();
        },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of statements) {
          results.push(await stmt.run());
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        try { sqlite.exec('ROLLBACK'); } catch {}
        throw error;
      }
    },
  };
}

let sharedDb;
const blobStore = new Map();
let warnedEphemeral = false;

export function getDatabase() {
  if (!sharedDb) {
    if (process.env.VERCEL && !process.env.SQLITE_DB_PATH && !warnedEphemeral) {
      warnedEphemeral = true;
      console.warn('[runtime] Running with ephemeral in-memory SQLite and blob store on Vercel. Configure persistent DB/blob storage for production inquiries and uploads.');
    }
    sharedDb = createD1Database(process.env.SQLITE_DB_PATH || ':memory:');
  }
  return sharedDb;
}

export function getBlobEntry(key) {
  return blobStore.get(key) || null;
}

function createBlobStore(getOrigin) {
  return {
    async put(key, data, options = {}) {
      const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
      blobStore.set(key, {
        buffer,
        contentType: options.contentType || 'application/octet-stream',
      });
      return { url: `${getOrigin()}/api/blobs/${key}` };
    },
    async delete(key) {
      blobStore.delete(key);
    },
  };
}

export function getRequestOrigin(req, fallbackPort = 3000) {
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${fallbackPort}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

export function createWorkerEnv(origin) {
  return {
    DB: getDatabase(),
    BLOB: createBlobStore(() => origin),
    RESEND_API_KEY: process.env.RESEND_API_KEY || '',
    INQUIRY_TO_EMAIL: process.env.INQUIRY_TO_EMAIL || '',
    INQUIRY_FROM_EMAIL: process.env.INQUIRY_FROM_EMAIL || '',
    ADMIN_API_TOKEN: process.env.ADMIN_API_TOKEN || '',
  };
}

export async function dispatchNodeRequestToWorker(req, res, fallbackPort = 3000) {
  const origin = getRequestOrigin(req, fallbackPort);
  const rawUrl = req.originalUrl || req.url || '/api/';
  const parsedPath = rawUrl.split('?')[0];

  const blobMatch = parsedPath.match(/^\/api\/blobs\/(.+)$/);
  if (blobMatch && (req.method === 'GET' || req.method === 'HEAD')) {
    const entry = getBlobEntry(blobMatch[1]);
    if (!entry) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ error: 'Not found.' }));
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', entry.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.end(req.method === 'HEAD' ? undefined : entry.buffer);
  }

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach(v => headers.append(key, v));
    else headers.set(key, String(value));
  }

  const hasBody = !['GET', 'HEAD'].includes(req.method || 'GET');
  let bodyBuffer;
  if (hasBody) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    bodyBuffer = Buffer.concat(chunks);
  }

  const webRequest = new Request(`${origin}${rawUrl}`, {
    method: req.method || 'GET',
    headers,
    body: hasBody && bodyBuffer?.length ? bodyBuffer : undefined,
  });

  const webResponse = await worker.fetch(webRequest, createWorkerEnv(origin));
  res.statusCode = webResponse.status;
  webResponse.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'transfer-encoding') return;
    res.setHeader(key, value);
  });

  if (req.method === 'HEAD') {
    return res.end();
  }
  const arrayBuffer = await webResponse.arrayBuffer();
  return res.end(Buffer.from(arrayBuffer));
}
