const crypto = require('crypto'), fs = require('fs');
const cache = new Map();
// only text that ships with this app may be translated, so the API cannot be used as a free translator
const shipped = () => ['index.html', 'extra.js', 'pages.js', 'server.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n').replace(/&amp;/g, '&');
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
  return [404, {}];
}
module.exports = { api };
