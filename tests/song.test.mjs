// The song must be served with byte ranges: iPhone Safari needs them to play, every browser needs them to start at 0:25.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/assets/song.mp3.js';

const bytes = Uint8Array.from({ length: 1000 }, (_, i) => i % 256);
const env = { ASSETS: { fetch: async () => new Response(bytes, { headers: { 'Content-Type': 'audio/mpeg' } }) } };
const get = (range) => onRequestGet({
  request: new Request('https://wedding.example/assets/song.mp3', { headers: range ? { Range: range } : {} }), env,
});

test('no Range: whole file, and ranges are advertised', async () => {
  const res = await get();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Accept-Ranges'), 'bytes');
  assert.equal((await res.arrayBuffer()).byteLength, 1000);
});

test('closed, open-ended, oversized and suffix ranges return exactly those bytes', async () => {
  for (const [range, from, to] of [['bytes=0-1', 0, 1], ['bytes=400-', 400, 999], ['bytes=990-5000', 990, 999], ['bytes=-10', 990, 999]]) {
    const res = await get(range);
    assert.equal(res.status, 206, range);
    assert.equal(res.headers.get('Content-Range'), `bytes ${from}-${to}/1000`, range);
    assert.equal(res.headers.get('Content-Type'), 'audio/mpeg');
    assert.deepEqual(new Uint8Array(await res.arrayBuffer()), bytes.slice(from, to + 1), range);
  }
});

test('a range past the end is 416', async () => {
  const res = await get('bytes=1000-');
  assert.equal(res.status, 416);
  assert.equal(res.headers.get('Content-Range'), 'bytes */1000');
});
