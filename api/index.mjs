import { dispatchNodeRequestToWorker } from '../runtime-adapter.mjs';

export default async function handler(req, res) {
  try {
    return await dispatchNodeRequestToWorker(req, res);
  } catch (error) {
    console.error('[api/index] error:', error?.message || error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ error: 'The service is temporarily unavailable.' }));
  }
}
