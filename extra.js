const add = (tag, parent, text) => { const e = document.createElement(tag); if (text) e.textContent = text; parent.append(e); return e; };
const panel = (title, id) => { const p = document.createElement('section'); p.className = 'panel'; p.id = id; add('h2', p, title); document.getElementById('home').insertBefore(p, document.querySelector('#home .section-head')); return p; };
const select = (p, label, names) => { const l = add('label', p, label); l.className = 'field'; const s = add('select', l); names.forEach(n => s.add(new Option(n, n))); return s; };

// comparison: general features only, no rates
const P = { 'Savings account': ['Any time', 'Variable, usually lower', 'Low', 'Daily money'], 'Fixed deposit': ['At maturity; early exit may cost a penalty', 'Fixed for the period', 'Low', 'Lump sum'], 'Recurring deposit': ['At maturity; early exit may cost a penalty', 'Fixed for the period', 'Low', 'Monthly saving'], 'Mutual fund SIP': ['Depends on the fund; exit load or lock-in may apply', 'Not guaranteed', 'You can lose money', 'Long-term goals'] };
const cp = panel('Compare products', 'compare'), c1 = select(cp, 'First', Object.keys(P)), c2 = select(cp, 'Second', Object.keys(P)); c2.selectedIndex = 1;
const table = add('table', cp); table.className = 'table';
const compare = () => { table.replaceChildren(); ['Product', 'Withdrawal', 'Return', 'Risk', 'Suits'].forEach((k, i) => { const r = add('tr', table); add('th', r, k).scope = 'row'; [c1.value, c2.value].forEach(n => add('td', r, i ? P[n][i - 1] : n)); }); };
c1.onchange = c2.onchange = compare; compare();

const D = { 'Open an account': ['Accepted identity proof', 'Address proof', 'PAN or Form 60', 'Photograph'], 'Loan': ['Identity and address proof', 'Income proof', 'Bank statements', 'PAN'], 'KYC update': ['Current identity proof', 'Current address proof'], 'Deceased account claim': ['Death certificate', 'Claim form from the bank', 'Identity proof of the claimant', 'Nomination or succession papers'] };
const dp = panel('Document checklist', 'docs2'), ds = select(dp, 'What for', Object.keys(D)), dl = add('div', dp);
const docs = () => { dl.replaceChildren(); D[ds.value].forEach(d => { const l = add('label', dl); l.style.display = 'block'; add('input', l).type = 'checkbox'; l.append(' '); add('span', l, d); }); add('p', dl, 'Banks may ask for different papers. Confirm with your bank.'); };
ds.onchange = docs; docs();

const I = ['Account frozen or on hold', 'Money deducted but payment failed', 'Unauthorised transaction', 'Charge deducted without reason'];
const ip = panel('Write my complaint', 'letter'), is = select(ip, 'Problem', I), lb = add('button', ip, 'Create draft'); lb.className = 'btn'; const ta = add('textarea', ip); ta.className = 'field'; ta.style.width = '100%'; ta.setAttribute('aria-label', 'Complaint draft');
lb.onclick = () => { ta.value = `To: The Branch Manager\nSubject: ${is.value}\n\nI am reporting this problem with my account: ${is.value}.\nDate of the problem: ____\nAmount: ____\nPlease give me a complaint number, the reason in writing and the date by which it will be solved.\n\nName: ____\nDate: ____`; };
add('p', ip, 'Do not write OTP, PIN or full card numbers. If there is no reply in 30 days, check cms.rbi.org.in.');

const up = panel('Your account', 'account'); const field = (t, type) => { const l = add('label', up, t); l.className = 'field'; const i = add('input', l); i.type = type; return i; };
const em = field('Email', 'email'), pw = field('Password (10 or more characters)', 'password'), bar = add('div', up), msg = add('p', up); msg.setAttribute('role', 'status'); let ut = '';
const post = async (u, b) => (await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + ut }, body: JSON.stringify(b) })).json();
[['Sign up', 'signup'], ['Sign in', 'login'], ['Sign out', 'out'], ['Delete my account', 'delete']].forEach(([t, a]) => { const b = add('button', bar, t); b.className = 'chip'; b.onclick = async () => {
  try {
    if (a === 'out') { ut = ''; msg.textContent = 'Signed out.'; return; }
    const d = await post('/api/user/' + a, { email: em.value, password: pw.value }); pw.value = '';
    if (d.token) { ut = d.token; msg.textContent = 'Signed in.'; } else if (d.ok) { ut = ''; msg.textContent = 'Account deleted.'; } else msg.textContent = d.error;
  } catch { msg.textContent = 'Server not reachable.'; }
}; });

// translate the rest of the page (needs the API key); originals are kept for switching back
const orig = new WeakMap(); let timer;
async function translate() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []; let n;
  while ((n = w.nextNode())) { if (n.parentElement.closest('script,style,textarea,#helper,#ai')) continue; const o = orig.get(n); if (!o || o.shown !== n.data) orig.set(n, { en: n.data, shown: n.data }); nodes.push(n); }
  const lang = L, set = (x, v) => { const o = orig.get(x); if (x.data !== v) x.data = o.shown = v; };
  if (!lang) return nodes.forEach(x => set(x, orig.get(x).en));
  const texts = [...new Set(nodes.map(x => orig.get(x).en.trim()).filter(t => /[a-z]{2}/i.test(t)))];
  for (let i = 0; i < texts.length && lang === L; i += 25) {
    const d = await post('/api/translate', { lang, texts: texts.slice(i, i + 25) }).catch(() => ({})); if (!d.texts) return;
    nodes.forEach(x => { const en = orig.get(x).en, v = d.texts[en.trim()]; if (v && lang === L) set(x, en.replace(en.trim(), () => v)); });
  }
}
const langBase = setLang; setLang = n => { langBase(n); translate(); };
new MutationObserver(() => { clearTimeout(timer); if (L) timer = setTimeout(translate, 600); }).observe(document.getElementById('home'), { childList: true, subtree: true });

const style = add('style', document.head, ':focus-visible{outline:3px solid #f0a500;outline-offset:2px}.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;padding:8px;z-index:9}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}');
const skip = document.createElement('a'); skip.className = 'skip'; skip.href = '#helper'; skip.textContent = 'Skip to help'; document.body.prepend(skip);

// live rules and news from official feeds
const np = panel('New banking rules and news', 'news'), nBar = add('div', np), nList = add('div', np); let feeds = [], pick = '';
function drawNews() {
  nList.replaceChildren();
  feeds.filter(f => !pick || f.name === pick).forEach(f => {
    add('h3', nList, f.name);
    const stale = !f.at || Date.now() - f.at > 36e5;
    add('p', nList, !f.at ? 'Unavailable right now. Open the official source.' : stale ? 'May be outdated. Check the official source.' : 'From the official feed.').className = 'small muted';
    f.items.slice(0, 5).forEach(i => { const p = add('p', nList), a = add('a', p, i.title); a.href = i.url; a.target = '_blank'; a.rel = 'noopener'; add('div', p, i.date).className = 'small muted'; });
    const s = add('a', nList, 'Official source'); s.href = f.url; s.target = '_blank'; s.rel = 'noopener';
  });
}
['All', 'RBI rules', 'RBI news', 'SEBI'].forEach(n => { const b = add('button', nBar, n); b.className = 'chip'; b.onclick = () => { pick = n === 'All' ? '' : n; drawNews(); }; });
async function loadNews() {
  try { const r = await fetch('/api/news'); if (!r.ok) throw 0; feeds = await r.json(); drawNews(); }
  catch { if (!feeds.length) nList.textContent = 'News is unavailable right now.'; }
}
loadNews(); setInterval(loadNews, 9e5);
