/* Takes a suggestion written in Khub and passes it on to a private Discord channel.
   The channel's address is a secret: it lives only in the Vercel setting KHUB_FEEDBACK_WEBHOOK, never in the code. */
const MAX = 1500, WINDOW = 10 * 60e3, PER_IP = 3, ALL = 40;
const seen = new Map(); let total = [];

/* A first brake against floods, for as long as this instance lives; addresses are never stored or logged */
function busy(ip, now) {
  for (const [k, v] of seen) if (now - v[v.length - 1] > WINDOW) seen.delete(k);
  total = total.filter(t => now - t < WINDOW);
  const mine = (seen.get(ip) || []).filter(t => now - t < WINDOW);
  if (mine.length >= PER_IP || total.length >= ALL) return true;
  mine.push(now); seen.set(ip, mine); total.push(now); return false;
}
/* No control or direction-changing characters, and nothing Discord would turn into formatting, a hidden link or a mention */
const clean = (s, max) => typeof s !== 'string' ? '' : s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
const plain = s => s.replace(/[\\`*_~|<>\[\]()#@:-]/g, '\\$&');

module.exports = async (req, res) => {
  const end = (code, ok) => { res.setHeader('Cache-Control', 'no-store'); res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ ok: !!ok })); };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return end(405); }
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return end(415);
  if (!(Number(req.headers['content-length']) <= 16384)) return end(413);
  let b; try { b = req.body; } catch { return end(400); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return end(400);
  const text = clean(b.text, MAX), contact = clean(b.contact, 80).replace(/\n/g, ' ');
  if (text.length < 5) return end(400);
  const version = /^\d{1,3}(\.\d{1,3}){1,3}$/.test(b.version) ? b.version : '?', lang = b.lang === 'en' ? 'EN' : 'TR';
  const hook = (process.env.KHUB_FEEDBACK_WEBHOOK || '').trim();
  if (!/^https:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(hook)) return end(503);
  if (busy(req.headers['x-real-ip'] || '?', Date.now())) return end(429);
  try {
    const r = await fetch(hook, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'Khub', allowed_mentions: { parse: [] },
      embeds: [{ title: 'Yeni öneri', description: plain(text), color: 0x6E5CF0, fields: contact ? [{ name: 'İletişim', value: plain(contact) }] : [], footer: { text: `Khub ${version} · ${lang}` }, timestamp: new Date().toISOString() }] }) });
    return end(r.ok ? 200 : r.status === 429 ? 429 : 502, r.ok);
  } catch { return end(502); }
};
