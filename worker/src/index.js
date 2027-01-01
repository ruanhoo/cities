// Receives one small POST per page view from the city sites and stores it in D1.
// Always answers 204 with an empty body, so nothing ever shows on the visitor's side.
const ALLOWED = /^https:\/\/ruanhoo\.github\.io$/;

function device(ua) {
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(ua)) return 'bot';
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android/i.test(ua)) return 'mobile';
  return 'desktop';
}
function os(ua) {
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/android/i.test(ua)) return 'Android';
  if (/windows/i.test(ua)) return 'Windows';
  if (/mac os x|macintosh/i.test(ua)) return 'macOS';
  if (/cros/i.test(ua)) return 'ChromeOS';
  if (/linux/i.test(ua)) return 'Linux';
  return '';
}
function browser(ua) {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/micromessenger/i.test(ua)) return 'WeChat';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/samsungbrowser/i.test(ua)) return 'Samsung';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua)) return 'Safari';
  return '';
}
const cut = (v, n) => (typeof v === 'string' ? v.slice(0, n) : null);

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
async function sameKey(a, b) {
  if (!a || !b) return false;
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y);
}

// GET /view?key=...&days=7&bots=0&limit=200 : a private table of recent visits.
async function view(url, env) {
  const days = Math.min(Math.max(parseInt(url.searchParams.get('days') || '7', 10) || 7, 1), 3650);
  const bots = url.searchParams.get('bots') === '1';
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') || '200', 10) || 200, 1), 2000);
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const where = `ts >= ?1 ${bots ? '' : "AND device != 'bot'"}`;
  const q = (sql) => env.DB.prepare(sql).bind(since);
  const [rows, tot, dev, pages, places] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM visits WHERE ${where} ORDER BY id DESC LIMIT ?2`).bind(since, limit),
    q(`SELECT COUNT(*) n, COUNT(DISTINCT visitor) v, COUNT(DISTINCT ip) i FROM visits WHERE ${where}`),
    q(`SELECT device k, COUNT(*) n FROM visits WHERE ${where} GROUP BY 1 ORDER BY 2 DESC`),
    q(`SELECT page k, COUNT(*) n FROM visits WHERE ${where} GROUP BY 1 ORDER BY 2 DESC LIMIT 12`),
    q(`SELECT COALESCE(city || ', ', '') || COALESCE(country, '?') k, COUNT(*) n FROM visits WHERE ${where} GROUP BY 1 ORDER BY 2 DESC LIMIT 12`),
  ]);
  const t = tot.results[0] || {};
  const list = (r) => r.results.map((x) => `<li><b>${esc(x.n)}</b> ${esc(x.k || '—')}</li>`).join('') || '<li>—</li>';
  const link = (o) => { const u = new URL(url); for (const [k, v] of Object.entries(o)) u.searchParams.set(k, v); return esc(u.pathname + u.search); };
  const cols = ['ts', 'ip', 'city', 'region', 'country', 'asn_org', 'device', 'os', 'browser', 'page', 'query', 'referrer', 'lang', 'screen', 'client_tz', 'visitor'];
  const body = rows.results.map((r) => `<tr>${cols.map((c) => c === 'ts'
    ? `<td class="ts" data-t="${esc(r.ts)}">${esc(r.ts)}</td>`
    : `<td title="${c === 'device' || c === 'browser' || c === 'os' ? esc(r.ua) : ''}">${esc(r[c])}</td>`).join('')}</tr>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Visits</title>
<style>body{font:14px system-ui,sans-serif;margin:16px;color:#222}h1{font-size:20px;margin:0 0 8px}.bar a{margin-right:10px}.bar a.on{font-weight:700;color:#000}
.cards{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0}.card{border:1px solid #ddd;border-radius:10px;padding:10px 14px;min-width:150px}.card ul{margin:4px 0 0;padding-left:18px}.big{font-size:22px;font-weight:700}
.wrap{overflow:auto}table{border-collapse:collapse;white-space:nowrap;font-size:12.5px}th,td{border-bottom:1px solid #eee;padding:4px 8px;text-align:left}th{position:sticky;top:0;background:#f6f6f6}tr:hover td{background:#fffbe6}</style></head><body>
<h1>Visits — last ${days} day${days > 1 ? 's' : ''}${bots ? ' (bots included)' : ''}</h1>
<div class="bar">Range: ${[1, 7, 30, 365].map((d) => `<a class="${d === days ? 'on' : ''}" href="${link({ days: d })}">${d}d</a>`).join('')}
 · <a href="${link({ bots: bots ? 0 : 1 })}">${bots ? 'Hide bots' : 'Show bots'}</a></div>
<div class="cards"><div class="card">Page views<div class="big">${esc(t.n)}</div></div><div class="card">Visitors (browsers)<div class="big">${esc(t.v)}</div></div><div class="card">IP addresses<div class="big">${esc(t.i)}</div></div>
<div class="card">Devices<ul>${list(dev)}</ul></div><div class="card">Top pages<ul>${list(pages)}</ul></div><div class="card">Top places<ul>${list(places)}</ul></div></div>
<p>Latest ${rows.results.length} (times in your time zone; hover device/browser for the full user agent)</p>
<div class="wrap"><table><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>
<script>document.querySelectorAll('.ts').forEach(function(e){e.textContent=new Date(e.dataset.t).toLocaleString()})</script></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
}

export default {
  async fetch(req, env, ctx) {
    const done = new Response(null, { status: 204 });
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname === '/view') return (await sameKey(url.searchParams.get('key'), env.VIEW_KEY)) ? view(url, env) : done;
    if (req.method !== 'POST') return done;
    const origin = req.headers.get('Origin') || '';
    if (!ALLOWED.test(origin)) return done;
    let d = {};
    try { d = JSON.parse(await req.text()); } catch (e) { return done; }
    const ua = req.headers.get('User-Agent') || '';
    const cf = req.cf || {};
    ctx.waitUntil(env.DB.prepare(
      `INSERT INTO visits (ts, ip, country, region, city, timezone, asn_org, device, os, browser, ua, page, query, referrer, lang, screen, client_tz, visitor)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      new Date().toISOString(), req.headers.get('CF-Connecting-IP'), cf.country || null, cf.region || null, cf.city || null,
      cf.timezone || null, cf.asOrganization || null, device(ua), os(ua), browser(ua), cut(ua, 400),
      cut(d.p, 200), cut(d.q, 300), cut(d.r, 400), cut(d.l, 20), cut(d.s, 30), cut(d.z, 60), cut(d.v, 40)
    ).run().catch(() => {}));
    return done;
  },
};
