// GET /assets/song.mp3 with byte ranges. Pages serves static files without them, but iPhone Safari needs ranges
// to play audio at all, and every browser needs them to start at 0:25 without downloading the whole song first.
export async function onRequestGet({ request, env }) {
  const asset = await env.ASSETS.fetch(new URL(request.url));
  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=604800');

  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '') || [];
  if (!asset.ok || (!first && !last)) return new Response(asset.body, { status: asset.status, headers });

  const data = await asset.arrayBuffer();
  const size = data.byteLength;
  const start = first ? Number(first) : Math.max(0, size - Number(last));
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });

  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}
