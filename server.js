// Run: node server.js  (Node 18+, no install)
const rag = require('./rag'), http = require('http'), fs = require('fs'), path = require('path');
const BANKS = {
  'State Bank of India': 'https://sbi.bank.in', 'HDFC Bank': 'https://www.hdfc.bank.in',
  'ICICI Bank': 'https://www.icici.bank.in', 'Axis Bank': 'https://www.axis.bank.in',
  'Kotak Mahindra Bank': 'https://www.kotak.bank.in', 'Punjab National Bank': 'https://pnb.bank.in',
  'Bank of Baroda': 'https://bankofbaroda.bank.in', 'Canara Bank': 'https://canarabank.bank.in',
  'Bank of India': 'https://bankofindia.bank.in'
};
const TASKS = {
  'Open an account': [/saving|open.*account|account.*open/i, ['Choose the account type and check the minimum balance and charges.', 'Keep Aadhaar or other accepted ID, address proof, PAN or Form 60 and a photo.', 'Apply on the official website or app, or visit a branch.', 'Complete KYC (video KYC or at the branch).', 'Note the application number. Activate the card and net banking after approval.']],
  'Fixed or recurring deposit': [/fixed deposit|recurring|term deposit|\bfd\b|\brd\b/i, ['Check the current rate and early-closure penalty.', 'Log in to net banking or visit a branch.', 'Choose amount, period and nominee.', 'Save the deposit receipt.']],
  'Apply for a loan': [/loan/i, ['Check eligibility and compare the total cost.', 'Keep ID, address, income proof and bank statements.', 'Apply only on the official site or at a branch.', 'Read the Key Fact Statement before signing.']],
  'Block or replace a card': [/block|lost|debit card|hotlist/i, ['Block the card at once in the app or through the official helpline.', 'Note the complaint number.', 'If money was taken, call 1930.', 'Request a replacement card.']],
  'Update KYC': [/kyc/i, ['Check which update the bank is asking for.', 'Keep your ID and address proof.', 'Update through the official app, net banking or branch.', 'Never open KYC links sent by SMS or chat.']],
  'Net or mobile banking': [/net ?banking|internet banking|mobile banking|register/i, ['Open the official site or download the app named there.', 'Choose new user registration.', 'Verify with your registered mobile number.', 'Set your own password and never share it or any OTP.']],
  'Make a complaint': [/complain|grievance|ombudsman/i, ['Complain to the bank and keep the reference number.', 'Escalate to the nodal officer if unresolved.', 'No reply in 30 days: use https://cms.rbi.org.in.']]
};
const cache = new Map();
const official = u => u.protocol === 'https:' && (u.hostname.endsWith('.bank.in') || u.hostname === 'bank.in');
function extract(html, base, re) {
  const seen = new Set(), out = [];
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch { continue; }
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text || !official(u) || seen.has(u.href) || !(re.test(text) || re.test(u.pathname))) continue;
    seen.add(u.href); out.push({ text: text.slice(0, 90), url: u.href });
  }
  return out.slice(0, 6);
}
async function safeFetch(url, ok = official) {
  const signal = AbortSignal.timeout(10000);
  for (let hop = 0; hop < 5; hop++) {
    if (!ok(new URL(url))) throw new Error('unofficial address');
    const r = await fetch(url, { signal, redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 BankMadad' } });
    if (r.status >= 300 && r.status < 400) { url = new URL(r.headers.get('location'), url).href; continue; }
    if (!r.ok) throw new Error('bad status');
    const parts = []; let size = 0;
    for await (const c of r.body) { size += c.length; if (size > 2e6) break; parts.push(c); }
    const buf = Buffer.concat(parts);
    if (buf.subarray(0, 5).toString() === '%PDF-') return { url, html: (await require('pdf-parse/lib/pdf-parse.js')(buf)).text };
    return { url, html: buf.toString('utf8') };
  }
  throw new Error('too many redirects');
}
const hits = new Map();
function limited(ip, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  let h = hits.get(ip);
  if (!h || now - h.start > 60000) hits.set(ip, h = { start: now, n: 0 });
  return ++h.n > 120;
}
const HEADERS = {
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(self), geolocation=()', 'strict-transport-security': 'max-age=31536000',
  'cache-control': 'no-store'
};
async function lookup(bank, task) {
  const key = bank + task, hit = cache.get(key);
  if (hit && Date.now() - hit.at < (hit.live ? 600000 : 60000)) return hit;
  const home = BANKS[bank], data = { home, steps: TASKS[task][1], links: [], at: Date.now(), live: false };
  try {
    const r = await safeFetch(home);
    data.links = extract(r.html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ''), r.url, TASKS[task][0]); data.live = true;
  } catch { /* site unreachable: still return steps and homepage */ }
  cache.set(key, data);
  return data;
}
const send = (res, code, type, body) => { res.writeHead(code, { ...HEADERS, 'content-type': type + '; charset=utf-8' }); res.end(body); };
const server = http.createServer(async (req, res) => {
 try {
  if (req.url.length > 500) return send(res, 414, 'text/plain', 'Too long');
  const u = new URL(req.url, 'http://x');
  // TRUST_PROXY=1 only behind a host that appends the real client IP
  const ip = (process.env.TRUST_PROXY && req.headers['x-forwarded-for']?.split(',').pop().trim()) || req.socket.remoteAddress;
  if (u.pathname.startsWith('/api/') && limited(ip)) return send(res, 429, 'application/json', '{}');
  if (['/api/ask', '/api/translate', '/api/reviews'].includes(u.pathname) || u.pathname.startsWith('/api/admin/')) return await rag.handle(req, res, u.pathname, ip, send, safeFetch);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'text/plain', 'Method not allowed');
  if (u.pathname === '/extra.js') return send(res, 200, 'text/javascript', fs.readFileSync(path.join(__dirname, 'extra.js')));
  const FILES = { '/pages.js': 'text/javascript', '/style.css': 'text/css', '/logo.svg': 'image/svg+xml' };
  if (Object.hasOwn(FILES, u.pathname)) return send(res, 200, FILES[u.pathname], fs.readFileSync(path.join(__dirname, u.pathname.slice(1))));
  if (u.pathname === '/robots.txt') return send(res, 200, 'text/plain', 'User-agent: *\nAllow: /\nSitemap: https://bankmadad.vercel.app/sitemap.xml');
  if (u.pathname === '/sitemap.xml') return send(res, 200, 'application/xml', '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://bankmadad.vercel.app/</loc></url></urlset>');
  if (u.pathname === '/admin') return send(res, 200, 'text/html', fs.readFileSync(path.join(__dirname, 'admin.html')));
  if (u.pathname === '/api/news') return send(res, 200, 'application/json', JSON.stringify(await require('./news').news(safeFetch, rag.allowed)));
  if (u.pathname === '/api/feedback') { console.log('feedback', u.searchParams.get('v') === 'Yes' ? 'yes' : 'no'); return send(res, 204, 'text/plain', ''); }
  if (u.pathname === '/api/options') return send(res, 200, 'application/json', JSON.stringify({ banks: Object.keys(BANKS), tasks: Object.keys(TASKS) }));
  if (u.pathname === '/api/help') {
    const b = u.searchParams.get('bank'), t = u.searchParams.get('task');
    if (!Object.hasOwn(BANKS, b) || !Object.hasOwn(TASKS, t)) return send(res, 400, 'application/json', '{}');
    return send(res, 200, 'application/json', JSON.stringify(await lookup(b, t)));
  }
  if (u.pathname === '/' || u.pathname === '/index.html') return send(res, 200, 'text/html', fs.readFileSync(path.join(__dirname, 'index.html')));
  send(res, 404, 'text/html', fs.readFileSync(path.join(__dirname, '404.html')));
 } catch { if (!res.headersSent) send(res, 500, 'text/plain', 'Server error'); }
});
server.headersTimeout = 10000; server.requestTimeout = 15000; server.maxConnections = 200;
if (require.main === module) {
  const port = process.env.PORT || 3000;
  rag.init().then(() => rag.schedule(safeFetch)).then(() => server.listen(port, process.env.PORT ? '0.0.0.0' : '127.0.0.1', () => console.log('Open http://localhost:' + port))).catch(e => { console.error('Database error:', e.message); process.exit(1); });
}
module.exports = { extract, limited, official };
