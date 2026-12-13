'use strict';
const { randomBytes, timingSafeEqual, scrypt: scryptCallback, createHash } = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(scryptCallback);
const hashToken = token => createHash('sha256').update(token).digest('hex');
const sessionToken = () => randomBytes(32).toString('hex');
async function makePasswordHash(password) {
  if (typeof password !== 'string' || password.length < 14 || password.length > 256) throw Error('Use a password between 14 and 256 characters.');
  const salt = randomBytes(16);
  return salt.toString('hex') + ':' + (await scrypt(password, salt, 64)).toString('hex');
}
async function verifyPassword(password, configured) {
  if (typeof password !== 'string' || password.length > 256 || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(configured || '')) return false;
  const [salt, expected] = configured.split(':').map(s => Buffer.from(s, 'hex'));
  return timingSafeEqual(await scrypt(password, salt, 64), expected);
}
function cookieToken(req) {
  return req.headers.cookie?.match(/(?:^|;\s*)ad_session=([0-9a-f]{64})(?:;|$)/)?.[1];
}
function fromWebsite(req) {
  const origin = req.get('origin');
  if (!origin || req.get('sec-fetch-site') === 'cross-site') return false;
  if (process.env.VERCEL==='1' && process.env.VERCEL_ENV==='preview') {
    return [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean)
      .some(host => origin === 'https://' + host);
  }
  return origin === (process.env.SITE_ORIGIN || (process.env.NODE_ENV === 'production' ? 'https://alphadevs.in' : 'http://localhost:5000'));
}
const safeText = (v, max) => typeof v === 'string' ? v.trim().slice(0,max) : '';
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const safeExternal = raw => {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
};
module.exports = { hashToken, sessionToken, makePasswordHash, verifyPassword, cookieToken, fromWebsite, safeText, slugPattern, safeExternal };
