/* node web/feedback.test.js: checks the suggestion address without sending anything */
const assert = require('assert'), HOOK = 'https://discord.com/api/webhooks/123/abc_DEF-9';
let sent = [], answer = { ok: true, status: 204 };
global.fetch = async (u, o) => { sent.push({ u, b: JSON.parse(o.body) }); if (answer instanceof Error) throw answer; return answer; };
const load = () => { delete require.cache[require.resolve('./feedback.js')]; return require('./feedback.js'); };
let f = load(), n = 0;
const call = async (o = {}) => {
  const h = {}, res = { statusCode: 0, setHeader: (k, v) => { h[k] = v; }, end: x => { res.out = x; } }, body = 'body' in o ? o.body : { text: 'Merhaba dünya', version: '6.4.0', lang: 'tr' };
  const req = { method: o.method || 'POST', headers: { 'content-type': 'application/json', 'content-length': '100', 'x-real-ip': o.ip || 'ip' + n++, ...o.headers } };
  Object.defineProperty(req, 'body', { get() { if (o.bad) throw new Error('bad'); return body; } }); await f(req, res); return res.statusCode;
};
(async () => {
  delete process.env.KHUB_FEEDBACK_WEBHOOK; assert.equal(await call(), 503); process.env.KHUB_FEEDBACK_WEBHOOK = 'https://evil.example/api/webhooks/1/a'; assert.equal(await call(), 503); assert.equal(sent.length, 0);
  process.env.KHUB_FEEDBACK_WEBHOOK = HOOK;
  assert.equal(await call({ method: 'GET' }), 405); assert.equal(await call({ headers: { 'content-type': 'text/plain' } }), 415); assert.equal(await call({ headers: { 'content-length': '99999' } }), 413); assert.equal(await call({ headers: { 'content-length': undefined } }), 413);
  assert.equal(await call({ bad: true }), 400); for (const body of [null, 'x', [], {}, { text: 5 }, { text: '  a  ' }, { text: { toString: 1 } }]) assert.equal(await call({ body }), 400); assert.equal(sent.length, 0);
  assert.equal(await call({ body: { text: '@everyone [bak](https://x.y) **a**\u202e\n\n\n\nson', contact: 'ali\n#1', version: '<b>', lang: 'en' } }), 200);
  const e = sent[0].b; assert.deepEqual(e.allowed_mentions, { parse: [] }); assert(!/(^|[^\\])[@\[*]/.test(e.embeds[0].description)); assert(!/\u202e|\n\n\n/.test(e.embeds[0].description)); assert.equal(e.embeds[0].footer.text, 'Khub ? · EN'); assert.equal(e.embeds[0].fields[0].value, 'ali \\#1');
  await call({ body: { text: '*'.repeat(5000), contact: 'x'.repeat(500) } }); assert(sent[1].b.embeds[0].description.length <= 4096 && sent[1].b.embeds[0].fields[0].value.length <= 1024);
  f = load(); const same = []; for (let i = 0; i < 4; i++) same.push(await call({ ip: 'one' })); assert.deepEqual(same, [200, 200, 200, 429]);
  f = load(); let ok = 0; for (let i = 0; i < 60; i++) if (await call() === 200) ok++; assert.equal(ok, 40);
  f = load(); answer = { ok: false, status: 429 }; assert.equal(await call(), 429); answer = { ok: false, status: 404 }; assert.equal(await call(), 502); answer = new Error('down'); assert.equal(await call(), 502);
  console.log('ALL PASSED');
})();
