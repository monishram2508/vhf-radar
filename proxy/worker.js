// VHF & Rain data proxy (Cloudflare Worker).
// The public flight-data APIs don't send CORS headers, so browsers won't let a web page read them.
// This forwards requests to an allow-list of those APIs and adds the headers. It is not an open proxy.
const ALLOW = ['api.airplanes.live', 'opendata.adsb.fi', 'api.adsb.lol', 'opensky-network.org', 'api.adsbdb.com'];
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Expose-Headers': 'Retry-After',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    let u;
    try { u = new URL(new URL(req.url).searchParams.get('url')); } catch { return new Response('Usage: ?url=<https URL of an allowed API>', { status: 400, headers: CORS }); }
    if (u.protocol !== 'https:' || !ALLOW.includes(u.hostname)) return new Response('Host not allowed', { status: 403, headers: CORS });
    if (req.method !== 'GET' && req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: CORS });

    const get = req.method === 'GET', key = new Request(u.toString());
    if (get) { const hit = await caches.default.match(key); if (hit) return hit; }   // 5 s edge cache spares the upstream rate limits

    const up = await fetch(u.toString(), {
      method: req.method,
      headers: { 'User-Agent': 'vhf-rain/1.0 (+https://github.com/monishram2508/vhf-rain)', Accept: 'application/json', ...(get ? {} : { 'Content-Type': 'application/json' }) },
      body: get ? undefined : await req.text(),
    });
    const res = new Response(up.body, { status: up.status, headers: { 'Content-Type': up.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'public, max-age=5', ...CORS } });
    const ra = up.headers.get('Retry-After'); if (ra) res.headers.set('Retry-After', ra);
    if (get && up.ok) ctx.waitUntil(caches.default.put(key, res.clone()));
    return res;
  },
};
