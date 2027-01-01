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

export default {
  async fetch(req, env, ctx) {
    const done = new Response(null, { status: 204 });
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
