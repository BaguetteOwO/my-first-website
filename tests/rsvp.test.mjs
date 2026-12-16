// Run: node --test tests/
// Pins the RSVP contract between the page, the Pages Function and google-sheets/Code.gs.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, onRequest } from '../functions/api/rsvp.js';

const ENDPOINT = 'https://script.google.com/macros/s/TEST/exec';
const ORIGIN = 'https://wedding.example';
const realFetch = globalThis.fetch;
let calls;

function stubUpstream(impl) {
  calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: init && init.body ? JSON.parse(init.body) : null });
    return impl(url, init);
  };
}
const okUpstream = () => new Response(JSON.stringify({ ok: true }), { status: 200 });

const valid = (over = {}) => ({
  name: 'Mona Ali', phone: '01012345678',
  henna: 'yes', hennaGuests: '3', wedding: 'yes', weddingGuests: '2', message: 'مبروك',
  ...over,
});

function post(body, { env = { GOOGLE_APPS_SCRIPT_URL: ENDPOINT }, headers = {}, raw } = {}) {
  const request = new Request(`${ORIGIN}/api/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...headers },
    body: raw ?? JSON.stringify(body),
  });
  return onRequestPost({ request, env });
}

beforeEach(() => stubUpstream(okUpstream));
afterEach(() => { globalThis.fetch = realFetch; });

test('forwards a valid RSVP to Apps Script with the exact contract keys', async () => {
  const res = await post(valid());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, ENDPOINT);
  assert.equal(calls[0].init.method, 'POST');
  assert.deepEqual(calls[0].body, {
    name: 'Mona Ali', phone: '201012345678',
    henna: 'yes', hennaGuests: '3', wedding: 'yes', weddingGuests: '2', message: 'مبروك',
  });
});

test('answers 503 in Arabic when the Sheets endpoint is not configured', async () => {
  const res = await post(valid(), { env: {} });
  assert.equal(res.status, 503);
  assert.match((await res.json()).message, /Google Sheets/);
  assert.equal(calls.length, 0);
});

test('non-POST methods get 405', async () => {
  const res = await onRequest({ request: new Request(`${ORIGIN}/api/rsvp`, { method: 'GET' }), env: {} });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('Allow'), 'POST');
});

test('rejects malformed JSON with 400', async () => {
  const res = await post(null, { raw: '{not json' });
  assert.equal(res.status, 400);
  assert.equal(calls.length, 0);
});

test('rejects missing required fields with 400', async () => {
  for (const key of ['name', 'phone', 'henna', 'wedding']) {
    const res = await post(valid({ [key]: '   ' }));
    assert.equal(res.status, 400, `missing ${key}`);
  }
  assert.equal(calls.length, 0);
});

test('rejects invalid choices and bad phone numbers', async () => {
  assert.equal((await post(valid({ henna: 'maybe' }))).status, 400);
  assert.equal((await post(valid({ phone: '12345' }))).status, 400);
  assert.equal((await post(valid({ phone: '01912345678' }))).status, 400);
  assert.equal(calls.length, 0);
});

test('accepts Arabic-Indic digits and every Egyptian prefix, always sends 201xxxxxxxxx (Sheets drops a leading zero, which broke editing)', async () => {
  const forms = ['٠١٠١٢٣٤٥٦٧٨', '+20 10 1234 5678', '201012345678', '2001012345678', '010-1234-5678', '(0101) 2345678'];
  for (const [i, phone] of forms.entries()) {
    const res = await post(valid({ phone }));
    assert.equal(res.status, 200, phone);
    assert.equal(calls[i].body.phone, '201012345678', phone);
  }
});

test('declined events always send 0 guests; accepted events clamp to 1..10', async () => {
  await post(valid({ henna: 'no', hennaGuests: '9', wedding: 'yes', weddingGuests: '99' }));
  assert.equal(calls[0].body.hennaGuests, '0');
  assert.equal(calls[0].body.weddingGuests, '10');
  await post(valid({ henna: 'yes', hennaGuests: '0', wedding: 'no' }));
  assert.equal(calls[1].body.hennaGuests, '1');
  assert.equal(calls[1].body.weddingGuests, '0');
});

test('trims, caps lengths and neutralises spreadsheet formulas', async () => {
  await post(valid({ name: '=IMPORTXML("http://evil")', message: '@SUM(1)' + 'x'.repeat(600) }));
  const sent = calls[0].body;
  assert.ok(sent.name.startsWith("'="), 'name formula must be defused');
  assert.ok(sent.message.startsWith("'@"), 'message formula must be defused');
  assert.ok(sent.message.length <= 501);
  await post(valid({ name: 'n'.repeat(300) }));
  assert.ok(calls[1].body.name.length <= 100);
});

test('does not forward unknown fields', async () => {
  await post({ ...valid(), isAdmin: true, __proto__x: 1 });
  assert.deepEqual(Object.keys(calls[0].body).sort(),
    ['henna', 'hennaGuests', 'message', 'name', 'phone', 'wedding', 'weddingGuests']);
});

test('honeypot: bots get a fake success and nothing is stored', async () => {
  const res = await post(valid({ trap: 'http://spam.example' }));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('rejects cross-site POSTs with 403', async () => {
  const res = await post(valid(), { headers: { Origin: 'https://evil.example' } });
  assert.equal(res.status, 403);
  assert.equal(calls.length, 0);
});

test('rejects oversized bodies with 413', async () => {
  const res = await post(null, { raw: JSON.stringify(valid({ message: 'y'.repeat(20000) })) });
  assert.equal(res.status, 413);
  assert.equal(calls.length, 0);
});

test('maps upstream failure to 502, network error to 500', async () => {
  stubUpstream(() => new Response(JSON.stringify({ ok: false, message: 'Invalid RSVP data' }), { status: 200 }));
  assert.equal((await post(valid())).status, 502);
  stubUpstream(() => new Response('boom', { status: 500 }));
  assert.equal((await post(valid())).status, 502);
  stubUpstream(() => { throw new Error('network down'); });
  assert.equal((await post(valid())).status, 500);
});

test('a Google HTML page (login or script error) with status 200 is a failure, never a silent success', async () => {
  stubUpstream(() => new Response('<!doctype html><title>Sign in</title>', { status: 200 }));
  assert.equal((await post(valid())).status, 502);
  stubUpstream(() => new Response('{}', { status: 200 }));
  assert.equal((await post(valid())).status, 502);
});

test('responses are never cached', async () => {
  const res = await post(valid());
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
});
