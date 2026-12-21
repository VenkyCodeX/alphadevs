// Opt-in smoke test. Starts its own loopback-only MongoDB with temporary data.
// No hosted service, phone call, existing database or environment file is used.
'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createHash, createHmac, randomBytes } = require('node:crypto');
const { once } = require('node:events');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const net = require('node:net');
const { setTimeout: delay } = require('node:timers/promises');
const { MongoClient, ObjectId } = require('mongodb');

async function main() {
  if (!process.env.MONGOD_BINARY) throw new Error('Set MONGOD_BINARY to a local mongod binary');
  const dir = await mkdtemp(join(tmpdir(), 'alphadevs-synthetic-mongo-'));
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolve);
  });
  const port = listener.address().port;
  await new Promise(resolve => listener.close(resolve));
  const dbName = 'synthetic_sarvam_' + randomBytes(8).toString('hex');
  const uri = 'mongodb://127.0.0.1:' + port + '/' + dbName;
  Object.assign(process.env, { VERCEL_ENV: 'development', MONGO_URI: uri,
    SARVAM_WEBHOOK_SIGNING_SECRET: randomBytes(32).toString('hex') });
  const log = join(dir, 'mongod.log');
  const child = spawn(process.env.MONGOD_BINARY, ['--bind_ip', '127.0.0.1', '--port', String(port),
    '--nounixsocket', '--dbpath', dir, '--logpath', log], { stdio: 'ignore' });
  let launchError;
  child.on('error', error => { launchError = error; });
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 700 });
  try {
    let ready = false;
    for (let tries = 0; tries < 14 && !ready; tries++) {
      if (launchError) throw launchError;
      if (child.exitCode !== null) {
        const diagnostics = (await readFile(log, 'utf8').catch(() => '')).split('\n')
          .filter(line => /\"s\":\"[EF]\"/.test(line)).slice(-3).join('\n');
        throw new Error('Temporary MongoDB did not start' + (diagnostics ? ': ' + diagnostics : ''));
      }
      try { await client.connect(); await client.db().command({ ping: 1 }); ready = true; }
      catch { await delay(250); }
    }
    assert.ok(ready, 'Temporary MongoDB is reachable');
    const server = await client.db('admin').command({ serverStatus: 1 });
    assert.equal(Number(server.pid), child.pid, 'Only the disposable child MongoDB may be used');
    const key = 'ad_' + randomBytes(32).toString('hex');
    const workspace = new ObjectId();
    const users = client.db().collection('crm_accounts');
    await users.insertOne({ _id: workspace, revision: 0, email: 'fixture@example.invalid',
      voiceHash: createHash('sha256').update(key).digest('hex'),
      history: [], leads: [{ id: 'synthetic-one', phone: '0000000000', stage: 'New', due: '' },
        { id: 'synthetic-two', phone: '0000000001', stage: 'New', due: '' }] });
    const { default: route } = await import('../api/sarvam-callback.mjs');
    const legacy = require('../api/account.js');
    const data = { app_id: 'fake', campaign_id: 'fake', attempt_id: 'one', user_identifier: 'synthetic-one',
      user_phone_number: '+910000000000', connectivity_status: 'connected', duration: 12,
      output_agent_variables: { disposition: 'callback', callback_date: '2026-12-23',
        call_summary: 'Fictional café enquiry' } };
    const url = 'https://example.invalid/api/sarvam-callback?workspaceId=' + workspace;
    const raw = JSON.stringify(data, null, 2) + '\n';
    const now = Math.floor(Date.now() / 1000);
    function signed(content, timestamp = now) {
      return {
        'Content-Type': 'application/json', Authorization: 'Bearer ' + key,
        'Sarvam-Timestamp': String(timestamp),
        'Sarvam-Signature': 'sha256=' + createHmac('sha256', process.env.SARVAM_WEBHOOK_SIGNING_SECRET)
          .update(timestamp + '.').update(content).digest('hex')
      };
    }
    function post(content, headers = signed(content)) {
      return route.fetch(new Request(url, { method: 'POST', headers, body: content }));
    }
    assert.equal((await post(raw + ' ', signed(raw))).status, 401);
    assert.equal((await post(raw, signed(raw, now - 301))).status, 401);
    const mismatch = JSON.stringify({ ...data, user_phone_number: '+910000000001' });
    assert.equal((await post(mismatch)).status, 422);
    assert.equal((await users.findOne({ _id: workspace })).history.length, 0);
    const pair = await Promise.all([post(raw), post(raw)]);
    assert.ok(pair.some(r => r.status === 200));
    assert.ok(pair.every(r => [200, 409].includes(r.status)));
    assert.deepEqual(await (await post(raw)).json(), { duplicate: true });
    const saved = await users.findOne({ _id: workspace });
    assert.equal(saved.history.length, 1);
    assert.equal(saved.history[0].leadId, 'synthetic-one');
    assert.equal(saved.history[0].voice.eventId, 'sarvam:one');
    assert.equal(saved.leads[0].stage, 'Callback');
    assert.equal(saved.leads[0].due, '2026-12-23');
    assert.equal(saved.leads[1].stage, 'New');
    assert.equal(saved.revision, 1);
    function oldPost(query, body) {
      return new Promise((resolve, reject) => {
        const response = { setHeader() {}, status(n) { this.code = n; return this; },
          json(result) { resolve({ status: this.code, result }); } };
        legacy({ method: 'POST', query, body, headers: {
          'content-type': 'application/json', authorization: 'Bearer ' + key
        } }, response).catch(reject);
      });
    }
    assert.equal((await oldPost({ source: 'sarvam', workspaceId: String(workspace) }, data)).status, 404);
    assert.equal((await oldPost({}, { action: 'voiceEvent', workspaceId: String(workspace),
      leadId: 'synthetic-one', eventId: 'n8n-synthetic', direction: 'Outbound',
      outcome: 'Interested', summary: 'Fictional n8n event', seconds: 12 })).status, 200);
    const end = await users.findOne({ _id: workspace });
    assert.equal(end.history.length, 2);
    assert.equal(end.history[1].by, 'n8n');
    console.log('PASS: actual Sarvam route and legacy n8n route, temporary local MongoDB, signed replay writes once');
  } finally {
    await client.close();
    if (!launchError && child.exitCode === null && child.signalCode === null) {
      const exit = once(child, 'exit');
      child.kill('SIGTERM');
      await exit;
    }
    await rm(dir, { recursive: true, force: true });
  }
}
main().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
