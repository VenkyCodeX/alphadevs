'use strict';
const { createHmac, timingSafeEqual } = require('node:crypto');
const { normalize } = require('./sarvam-events.js');

const MAX_BYTES = 256 * 1024;
const MAX_SKEW_SECONDS = 300;
const respond = (status, body = {}, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'private, no-store', ...headers }
});

async function readBody(body) {
  if (!body) return Buffer.alloc(0);
  const reader = body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return Buffer.concat(chunks, bytes);
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) {
        void reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
}

function createSarvamCallback({ getSecret, save, now = Date.now }) {
  return async request => {
    if (request.method !== 'POST') return respond(405, {}, { Allow: 'POST' });

    const token = request.headers.get('authorization') || '';
    const timestamp = request.headers.get('sarvam-timestamp') || '';
    const signature = request.headers.get('sarvam-signature') || '';
    // The exact header text is used in the MAC. Reject malformed or combined headers.
    if (!/^Bearer ad_[a-f0-9]{64}$/.test(token) ||
        !/^[1-9][0-9]{0,12}$/.test(timestamp) ||
        !/^sha256=[a-fA-F0-9]{64}$/.test(signature) ||
        Math.abs(Math.floor(now() / 1000) - Number(timestamp)) > MAX_SKEW_SECONDS) {
      return respond(401);
    }

    const secret = getSecret();
    if (!secret) return respond(503);
    if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return respond(400);
    if (Number(request.headers.get('content-length')) > MAX_BYTES) return respond(413);
    let raw;
    try { raw = await readBody(request.body); } catch { return respond(400); }
    if (raw === null) return respond(413);

    const mac = createHmac('sha256', secret).update(timestamp + '.', 'ascii').update(raw).digest();
    if (!timingSafeEqual(mac, Buffer.from(signature.slice(7), 'hex'))) return respond(401);

    const workspaceIds = new URL(request.url).searchParams.getAll('workspaceId');
    if (workspaceIds.length !== 1 || !/^[0-9a-f]{24}$/.test(workspaceIds[0])) return respond(400);
    let body;
    try { body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw)); }
    catch { return respond(400); }
    const input = normalize(body, workspaceIds[0]);
    if (!input) return respond(400);

    return await save(input, token, 'Sarvam', respond);
  };
}

module.exports = { createSarvamCallback };
