const crypto = require('crypto'), fs = require('fs');
const sec = crypto.randomBytes(32), cache = new Map(), tries = new Map();
const mac = v => crypto.createHmac('sha256', sec).update(v).digest('hex');
const hashPw = (p, salt = crypto.randomBytes(16).toString('hex')) => new Promise((ok, no) => crypto.scrypt(p, salt, 32, (e, k) => e ? no(e) : ok(salt + ':' + k.toString('hex'))));
const checkPw = async (p, stored) => crypto.timingSafeEqual(Buffer.from(await hashPw(p, stored.split(':')[0])), Buffer.from(stored));
const issue = id => { const v = id + '.' + (Date.now() + 864e5); return v + '.' + mac(v); };
const userOf = t => { const [id, e, s] = String(t).split('.'); return s === mac(id + '.' + e) && +e > Date.now() ? +id : null; };
// only text that ships with this app may be translated, so the API cannot be used as a free translator
const shipped = () => ['index.html', 'extra.js', 'server.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n').replace(/&amp;/g, '&');
async function api(path, b, req, ip, db, llm) {
  if (path === '/api/translate') {
    if (![1, 2].includes(b.lang) || !Array.isArray(b.texts) || !process.env.ANTHROPIC_API_KEY) return [200, { texts: null }];
    const src = shipped(), list = b.texts.slice(0, 25).filter(t => typeof t === 'string' && t.length < 600 && src.includes(t));
    const need = list.filter(t => !cache.has(b.lang + t));
    if (need.length) {
      const r = await llm(`Translate each string of this JSON array to simple ${b.lang === 1 ? 'Hindi' : 'Marathi'}. Keep numbers, URLs and banking abbreviations. Reply with only a JSON array of the same length.`, JSON.stringify(need));
      const t = JSON.parse(r.slice(r.indexOf('['), r.lastIndexOf(']') + 1));
      if (t.length === need.length) need.forEach((s, i) => cache.set(b.lang + s, String(t[i])));
    }
    return [200, { texts: Object.fromEntries(list.map(s => [s, cache.get(b.lang + s)])) }];
  }
  if (!db) return [503, { error: 'Accounts need the database.' }];
  if (path === '/api/user/signup' || path === '/api/user/login') {
    let t = tries.get(ip); if (!t || Date.now() - t.at > 9e5) tries.set(ip, t = { n: 0, at: Date.now() });
    if (++t.n > 10) return [429, { error: 'Try again in 15 minutes.' }];
    const email = String(b.email || '').trim().toLowerCase(), pw = String(b.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120 || pw.length < 10 || pw.length > 100) return [400, { error: 'Enter a valid email and a password of at least 10 characters.' }];
    if (path.endsWith('signup')) {
      const r = await db.query('INSERT INTO users(email,pw) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING id', [email, await hashPw(pw)]);
      return r.rows[0] ? [200, { token: issue(r.rows[0].id) }] : [400, { error: 'Could not create this account.' }];
    }
    const u = (await db.query('SELECT id,pw FROM users WHERE email=$1', [email])).rows[0];
    return u && await checkPw(pw, u.pw) ? [200, { token: issue(u.id) }] : [401, { error: 'Wrong email or password.' }];
  }
  const id = userOf((req.headers.authorization || '').slice(7));
  if (!id) return [401, { error: 'Sign in again.' }];
  if (path === '/api/user/delete' && req.method === 'POST') { await db.query('DELETE FROM users WHERE id=$1', [id]); return [200, { ok: true }]; }
  return [404, {}];
}
module.exports = { api, hashPw, checkPw, issue, userOf };
