'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash, createHmac } = require('node:crypto');
const http = require('node:http');
const { Readable } = require('node:stream');
const { createSarvamCallback } = require('../sarvam-callback.js');
const receive = require('../voice-events.js');

const workspaceId = 'a'.repeat(24);
const leadId = 'synthetic-lead';
const requestUrl = 'http://127.0.0.1/api/sarvam-callback?workspaceId=' + workspaceId;
const stamp = 1797831000;
const digest = value => createHash('sha256').update(value).digest('hex');
const payload = {
  app_id: 'synthetic-agent', campaign_id: 'synthetic-campaign', attempt_id: 'attempt-1',
  user_identifier: leadId, user_phone_number: '+910000000000',
  connectivity_status: 'connected', duration: 42, interaction_id: 'synthetic/interaction',
  output_agent_variables: { disposition: 'callback', callback_date: '2026-12-23',
    call_summary: 'Fictional enquiry: café booking, 10 seats', requirements: 'Booking page' }
};

function fixture({ configureSecret = true } = {}) {
  const secret = randomBytes(32).toString('hex');
  const key = 'ad_' + randomBytes(32).toString('hex');
  let revisionTime = stamp;
  let storageReads = 0;
  let writes = 0;
  const row = { revision: 1, history: [], leads: [
    { id: leadId, phone: '0000000000', stage: 'New', due: '', archived: false },
    { id: 'another-lead', phone: '0000000001', stage: 'New', due: '', archived: false }
  ]};
  class FakeObjectId { constructor(value) { this.value = value; } }
  const users = {
    async findOne(query) {
      storageReads++;
      return query._id.value === workspaceId && query.voiceHash === digest(key) ? structuredClone(row) : null;
    },
    async updateOne(query, update) {
      const lead = row.leads.find(x => x.id === query['leads.id']);
      if (!lead || query._id.value !== workspaceId || query.voiceHash !== digest(key) ||
          query.revision !== row.revision) return { matchedCount: 0 };
      for (const [path, value] of Object.entries(update.$set)) {
        assert.match(path, /^leads\.\$\./);
        lead[path.slice('leads.$.'.length)] = value;
      }
      row.history.push(update.$push.history);
      row.revision += update.$inc.revision;
      writes++;
      return { matchedCount: 1 };
    }
  };
  const handler = createSarvamCallback({
    getSecret: () => configureSecret ? secret : undefined,
    now: () => revisionTime * 1000,
    save: (input, token, source, send) => receive({
      input, token, source, send, users, limits: {}, allowed: async () => true, digest, ObjectId: FakeObjectId
    })
  });
  function signed(body, { time = stamp, signingKey = secret, headers: extra = {} } = {}) {
    const signature = createHmac('sha256', signingKey).update(time + '.').update(body).digest('hex');
    const headers = new Headers({
      'Content-Type': 'application/json', Authorization: 'Bearer ' + key,
      'Sarvam-Timestamp': String(time), 'Sarvam-Signature': 'sha256=' + signature
    });
    for (const [name, value] of Object.entries(extra)) {
      if (value === null) headers.delete(name); else headers.set(name, value);
    }
    return headers;
  }
  const send = (body, opts = {}) => handler(new Request(opts.url || requestUrl, {
    method: 'POST', body, headers: opts.signedHeaders || signed(body, opts)
  }));
  return { handler, row, send, signed, advance: n => { revisionTime += n; },
    reads: () => storageReads, writes: () => writes };
}

const body = JSON.stringify(payload, null, 2) + '\n';

test('signed raw bytes reach the actual writeback logic; only the matching CRM lead is updated', async () => {
  const f = fixture();
  const res = await f.send(body);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { saved: true });
  assert.equal(f.row.history.length, 1);
  assert.equal(f.row.history[0].voice.eventId, 'sarvam:attempt-1');
  assert.equal(f.row.history[0].voice.requirements, 'Booking page');
  assert.equal(f.row.leads[0].stage, 'Callback');
  assert.equal(f.row.leads[0].due, '2026-12-23');
  assert.equal(f.row.leads[1].stage, 'New');
  assert.equal(f.writes(), 1);
});

test('modified raw bytes (even semantically identical JSON), wrong signature, and missing/combined headers are rejected before storage', async () => {
  const f = fixture();
  const cases = [
    f.send(JSON.stringify(payload), { signedHeaders: f.signed(body) }),
    f.send(body, { signingKey: randomBytes(32) }),
    f.send(body, { headers: { 'Sarvam-Signature': null } }),
    f.send(body, { headers: { 'Sarvam-Timestamp': null } }),
    f.send(body, { headers: { 'Sarvam-Timestamp': stamp + ', ' + stamp } }),
    f.send(body, { headers: { 'Sarvam-Signature': 'sha256=abcd' } }),
    f.send(body, { headers: { 'Sarvam-Timestamp': String(stamp + 1) } }),
    f.send(body, { headers: { Authorization: null } })
  ];
  for (const res of await Promise.all(cases)) assert.equal(res.status, 401);
  assert.equal(f.reads(), 0);
  assert.equal(f.writes(), 0);
});

test('correctly signed stale and excessively future timestamps never reach storage; cutoff is inclusive', async () => {
  const f = fixture();
  assert.equal((await f.send(body, { time: stamp - 301 })).status, 401);
  assert.equal((await f.send(body, { time: stamp + 301 })).status, 401);
  assert.equal(f.reads(), 0);
  assert.equal((await f.send(body, { time: stamp - 300 })).status, 200);
  assert.equal((await f.send(body, { time: stamp + 300 })).status, 200);
  assert.equal(f.writes(), 1);
});

test('identical fresh replay and re-signed retry are idempotent; stale replay is rejected; a distinct attempt saves', async () => {
  const f = fixture();
  const signedHeaders = f.signed(body);
  assert.equal((await f.send(body, { signedHeaders })).status, 200);
  let r = await f.send(body, { signedHeaders });
  assert.deepEqual(await r.json(), { duplicate: true });
  f.advance(301);
  r = await f.send(body, { signedHeaders });
  assert.equal(r.status, 401);
  r = await f.send(body, { time: stamp + 301 });
  assert.deepEqual(await r.json(), { duplicate: true });
  const distinct = JSON.stringify({ ...payload, attempt_id: 'attempt-2',
    output_agent_variables: { ...payload.output_agent_variables, callback_date: '2026-12-24' } });
  assert.equal((await f.send(distinct, { time: stamp + 301 })).status, 200);
  assert.equal(f.writes(), 2);
  assert.equal(f.row.leads[0].due, '2026-12-23');
});

test('concurrent duplicate deliveries cannot both commit; retry after a revision conflict is acknowledged as duplicate', async () => {
  const f = fixture();
  const results = await Promise.all([f.send(body), f.send(body)]);
  const statuses = results.map(x => x.status).sort();
  assert.equal(statuses[0], 200);
  assert.ok([200, 409].includes(statuses[1]));
  assert.equal(f.writes(), 1);
  assert.deepEqual(await (await f.send(body)).json(), { duplicate: true });
});

test('valid signatures do not override CRM bearer/workspace, lead ID or matching-phone requirements', async () => {
  const f = fixture();
  assert.equal((await f.send(body, { headers: { Authorization: 'Bearer ad_' + randomBytes(32).toString('hex') } })).status, 401);
  assert.equal((await f.send(body, { url: requestUrl.replace(workspaceId, 'b'.repeat(24)) })).status, 401);
  assert.equal((await f.send(JSON.stringify({ ...payload, user_identifier: 'unknown' }))).status, 404);
  assert.equal((await f.send(JSON.stringify({ ...payload, user_phone_number: '+910000000001' }))).status, 422);
  assert.equal(f.writes(), 0);
  assert.deepEqual(f.row.leads.map(l => l.stage), ['New', 'New']);
});

test('missing secret fails closed; invalid signed JSON, absent/duplicate workspace, and oversized streams do not reach storage', async () => {
  const f = fixture();
  assert.equal((await fixture({ configureSecret: false }).send(body)).status, 503);
  assert.equal((await f.send('{')).status, 400);
  assert.equal((await f.send(body, { url: requestUrl + '&workspaceId=' + workspaceId })).status, 400);
  assert.equal((await f.send(body, { url: requestUrl.split('?')[0] })).status, 400);
  assert.equal((await f.send(body, { headers: { 'Content-Type': 'text/plain' } })).status, 400);
  assert.equal((await f.send(' '.repeat(256 * 1024 + 1))).status, 413);
  assert.equal((await f.handler(new Request(requestUrl))).status, 405);
  assert.equal(f.reads(), 0);
});

test('loopback HTTP accepts signed Unicode and whitespace as sent, preserves writeback and rejects a modified retry', async t => {
  const f = fixture();
  const server = http.createServer(async (req, res) => {
    try {
      const result = await f.handler(new Request('http://127.0.0.1' + req.url, {
        method: req.method, headers: req.headers, body: Readable.toWeb(req), duplex: 'half'
      }));
      res.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text());
    } catch { res.writeHead(500).end(); }
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const url = requestUrl.replace('127.0.0.1', '127.0.0.1:' + server.address().port);
  const send = data => fetch(url, { method: 'POST', body: data, headers: f.signed(body) });
  assert.equal((await send(body)).status, 200);
  assert.deepEqual(await (await send(body)).json(), { duplicate: true });
  assert.equal((await send(body + ' ')).status, 401);
  assert.equal(f.writes(), 1);
});
