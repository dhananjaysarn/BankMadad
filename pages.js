(() => {
const P = {
  services: ['Our services', [['Find help', 'Describe your problem and get the next steps.'], ['Scam check', 'Check a suspicious message or link.'], ['Bank links', 'Steps and official website links for common tasks.'], ['Calculators', 'Estimate EMI, FD, RD and SIP.'], ['News', 'Official RBI and SEBI updates.']]],
  accessibility: ['Accessibility statement', [['Our aim', 'Simple words, bigger text, keyboard focus and less motion if your device asks for it.'], ['Current status', 'This site has not had a formal accessibility audit.'], ['Problem using it?', 'Tell us on the Contact page.']]],
  cookies: ['Cookie policy', [['No tracking cookies', 'BankMadad does not set advertising or tracking cookies. Hosting providers keep technical logs.']]],
  copyright: ['Copyright policy', [['Content', 'Official names, news and website content belong to their owners.'], ['Report a problem', 'If something here uses your work wrongly, tell us on the Contact page.']]],
  deletion: ['Data deletion', [['What you can remove', 'Reviews and contact messages you sent.'], ['How', 'On the Contact page, write “Delete my data”, the name you used and the text or date. Do not send ID numbers.']]],
  grievance: ['Grievance redressal', [['About BankMadad', 'Send your complaint on the Contact page.'], ['About your bank', 'Complain to the bank first. See the Helplines page for the RBI Ombudsman.']]],
  guide: ['Guide', [['1. Tell us the problem', 'Tap a choice or type it in your own words. You do not need banking words.'], ['2. Read the steps', 'See what to do, which papers to keep and what to ask your bank.'], ['3. Use the official site', 'Open the bank or government link. Never share OTP or PIN.']]],
  faq: ['Questions and answers', [['Is BankMadad a bank?', 'No. It gives general guidance and links to official websites.'], ['Is it free?', 'Yes.'], ['My money is gone. What first?', 'Call 1930, then your bank, and report at cybercrime.gov.in.'], ['My payment failed but money was cut.', 'Check the status and complain in the same payment app. Do not pay again at once.'], ['My account is frozen.', 'Ask your branch for the reason in writing.'], ['Can you see my account?', 'No. We cannot see or change any bank account.']]],
  about: ['About us', [['Our aim', 'Banking help in simple words, so anyone can find the next step.'], ['How we work', 'We point to official sources. Please confirm rates and rules with your bank.']]],
  terms: ['Terms and conditions', [['Draft', 'This text has not yet been reviewed by a lawyer.'], ['Use', 'Information is general and not financial or legal advice.'], ['Your care', 'Check details on official websites before you act. Do not misuse the site.'], ['Reviews', 'Reviews are checked before they appear. Abusive or private content is not published.']]],
  privacy: ['Privacy policy', [['Do not enter', 'Account, card, Aadhaar, PAN, OTP or PIN numbers.'], ['What we store', 'Reviews and messages you send. AI questions and translation text go to an AI service. Hosting providers keep technical logs.'], ['Removal', 'Ask us through the Contact page to remove your review or message.']]],
  legal: ['Legal and disclaimer', [['Independent service', 'BankMadad is not a bank and is not connected to RBI, NPCI, SEBI or any bank. Their names belong to them.'], ['Not an advisor', 'BankMadad is not a financial advisor.'], ['No advice', 'Information is general. It is not legal, financial or investment advice.'], ['Outside links', 'Official websites may change. Check the address before you sign in.'], ['Accuracy', 'Rules and rates change. Confirm with your bank or the official source.']]],
  help: ['Helplines', [['Online money fraud', 'Call 1930 at once and report at cybercrime.gov.in.'], ['Bank not solving your complaint', 'After complaining to the bank, if there is no reply in 30 days or you are not satisfied, use cms.rbi.org.in. Do it within 90 days after that.'], ['Lost card', 'Use your bank app or the number printed on the bank’s official website.']]]
};
const main = document.getElementById('home').parentElement;
const el2 = (tag, parent, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; parent.append(e); return e; };
const page = (id, title) => { let s = document.getElementById(id); if (!s) { s = el2('section', main); s.id = id; s.className = 'page'; pages.push(s); } s.replaceChildren(); el2('h1', s, title); return s; };
Object.entries(P).forEach(([id, [title, items]]) => { const s = page(id, title); items.forEach(([q, a]) => { const d = el2(id === 'faq' ? 'details' : 'div', s, '', 'card2'); el2(id === 'faq' ? 'summary' : 'h3', d, q); el2('p', d, a); }); });

// reviews and contact: stored by the server, checked by the owner before showing
function formPage(id, title, kind) {
  const s = page(id, title), list = el2('div', s), box = el2('div', s, '', 'card2');
  const field = (t, tag, max) => { const l = el2('label', box, t, 'field'), i = el2(tag, l); i.maxLength = max; return i; };
  const name = field('Your name', 'input', 40);
  let stars = null;
  if (kind === 'review') { const l = el2('div', box, 'Rating', 'field'); stars = { value: 0 }; const row = el2('span', l, '', 'stars'); [1, 2, 3, 4, 5].forEach(n => { const b = el2('button', row, '★'); b.type = 'button'; b.setAttribute('aria-label', n + ' of 5 stars');
    b.onclick = e => { e.preventDefault(); stars.value = n; [...row.children].forEach((x, i) => { x.classList.toggle('on', i < n); x.setAttribute('aria-pressed', i + 1 === n); }); }; }); }
  const text = field(kind === 'review' ? 'Your review' : 'Your message (add a phone or email if you want a reply)', 'textarea', 500);
  const send = el2('button', box, 'Send', 'btn'), msg = el2('p', box); msg.setAttribute('role', 'status');
  send.onclick = async () => {
    try { const r = await fetch('/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, name: name.value, stars: stars ? +stars.value : 0, text: text.value }) });
      const d = await r.json(); msg.textContent = r.ok ? 'Thank you. It was sent for checking.' : d.error; if (r.ok) text.value = '';
    } catch { msg.textContent = 'Could not send. Please try later.'; }
  };
  if (kind !== 'review') { const a = el2('a', s, 'You can also report a problem on GitHub'); a.href = 'https://github.com/dhananjaysarn/BankMadad/issues'; a.target = '_blank'; a.rel = 'noopener'; return; }
  fetch('/api/reviews').then(r => r.json()).then(d => {
    if (!d.reviews) return el2('p', list, d.error);
    el2('h2', list, d.count ? '★ ' + d.average + ' / 5 (' + d.count + ')' : 'No reviews yet. Be the first.');
    d.reviews.forEach(v => { const c = el2('div', list, '', 'card2'); el2('strong', c, '★'.repeat(v.stars) + ' ' + v.name); el2('p', c, v.body); });
  }).catch(() => el2('p', list, 'Reviews are unavailable right now.'));
}
formPage('reviews', 'Reviews and ratings', 'review'); formPage('contact', 'Contact us', 'contact');

// calculators: the person types the rate; results are estimates
const cs = page('calculator', 'Calculators'), cbox = el2('div', cs, '', 'card2');
const inp = (t, v) => { const l = el2('label', cbox, t, 'field'), i = el2('input', l); i.type = 'number'; i.min = 0; i.value = v; return i; };
const kl = el2('label', cbox, 'Calculator', 'field'), kind = el2('select', kl); ['Loan EMI', 'Fixed deposit', 'Recurring deposit', 'SIP'].forEach(n => kind.add(new Option(n)));
const amt = inp('Amount in ₹ (monthly amount for RD and SIP)', 10000), rate = inp('Yearly rate or expected return (%)', 8), mon = inp('Months', 12), res = el2('h3', cbox);
res.setAttribute('role', 'status'); el2('p', cbox, 'Estimate only. FD and RD assume quarterly compounding. SIP returns are not guaranteed. Charges and tax are not included.');
function calc() {
  const p = +amt.value, r = +rate.value / 100, n = +mon.value, i = r / 12, inr = x => '₹' + Math.round(x).toLocaleString('en-IN');
  if (!(p > 0 && r >= 0 && r <= 1 && n >= 1 && n <= 480 && Number.isInteger(n))) { res.textContent = 'Enter a valid amount, rate (0 to 100) and months (1 to 480).'; return; }
  if (kind.value === 'Loan EMI') { const e = i ? p * i / (1 - Math.pow(1 + i, -n)) : p / n; res.textContent = 'EMI ' + inr(e) + ' · Total to pay ' + inr(e * n); return; }
  let total = 0;
  if (kind.value === 'Fixed deposit') total = p * Math.pow(1 + r / 4, n / 3);
  else for (let k = 1; k <= n; k++) total += p * (kind.value === 'SIP' ? Math.pow(1 + i, k) : Math.pow(1 + r / 4, k / 3));
  res.textContent = 'Estimated value ' + inr(total);
}
cbox.addEventListener('input', calc); cbox.addEventListener('change', calc); calc();

// pages with a source and the date it was checked
const KYC_SRC = ['RBI FAQs on KYC (dated 9 June 2025; newer bank directions may apply)', 'https://www.rbi.org.in/Scripts/FAQView.aspx?Id=173'];
const OMB_SRC = ['RBI Integrated Ombudsman Scheme 2026 FAQs', 'https://www.rbi.org.in/Scripts/FAQView.aspx?Id=153'];
const source = (parent, src) => { const p = el2('p', parent, 'Source: ', 'small muted'); if (!src) { p.textContent = 'Not yet date-checked. Confirm on the official website.'; return; } const a = el2('a', p, src[0]); a.href = src[1]; a.target = '_blank'; a.rel = 'noopener'; p.append(' · Checked: 1 January 2027'); };
const infoPage = (id, title, src, items) => { const s = page(id, title); items.forEach(([h, t]) => { const d = el2('div', s, '', 'card2'); el2('h3', d, h); el2('p', d, t); }); source(s, src); return s; };
infoPage('kyc', 'KYC guide', KYC_SRC, [
  ['Identity and address (any one)', 'Passport, driving licence, proof of possession of Aadhaar number, Voter ID, NREGA job card, or National Population Register letter.'],
  ['Also needed', 'PAN or Form 60. The bank may ask for other papers.'],
  ['Is Aadhaar compulsory?', 'Not for KYC in general. It is needed if you want certain government benefits or subsidies in the account.'],
  ['Ways to do it', 'Visit a branch, or use the bank’s official digital or video KYC.'],
  ['Check your KYC status', '1. Open your bank’s official app or net banking, or visit the branch. 2. Look for a KYC update request. 3. Submit only through the bank. Never use a link from SMS or chat. BankMadad cannot see your status.']]);
infoPage('complaint', 'Complaint help', OMB_SRC, [
  ['1. Complain to the bank first', 'Write to the bank and keep the complaint number and proof.'],
  ['2. Wait for the reply', 'You can go to the RBI Ombudsman if there is no reply in 30 days (or longer, where RBI, NPCI or card network rules give more time), or if you are not satisfied.'],
  ['3. Do not delay', 'File within 90 days after that time ends or after the bank’s last reply, whichever is later.'],
  ['4. File free of cost', 'Online at cms.rbi.org.in, by email to crpc@rbi.org.in, or by post to Centralised Receipt and Processing Centre, RBI, Central Vista, Sector 17, Chandigarh 160017.']]);

// compare banks: we never guess charges; the person reads them on the official site
const BANK = { 'State Bank of India': 'sbi.bank.in', 'HDFC Bank': 'www.hdfc.bank.in', 'ICICI Bank': 'www.icici.bank.in', 'Axis Bank': 'www.axis.bank.in', 'Kotak Mahindra Bank': 'www.kotak.bank.in', 'Punjab National Bank': 'pnb.bank.in', 'Bank of Baroda': 'bankofbaroda.bank.in', 'Canara Bank': 'canarabank.bank.in', 'Bank of India': 'bankofindia.bank.in' };
const bs = page('banks', 'Compare banks'), bbox = el2('div', bs, '', 'card2');
el2('p', bbox, 'Account features and charges change often and differ by account type. Open each official website, find the schedule of charges and note them below.');
const pick2 = t => { const l = el2('label', bbox, t, 'field'), x = el2('select', l); Object.keys(BANK).forEach(n => x.add(new Option(n))); return x; };
const b1 = pick2('First bank'), b2 = pick2('Second bank'); b2.selectedIndex = 1; const out = el2('div', bs);
function banks() {
  out.replaceChildren();
  [b1.value, b2.value].forEach(n => { const c = el2('div', out, '', 'card2'); el2('h3', c, n);
    const a = el2('a', c, 'Official website and applications'); a.href = 'https://' + BANK[n]; a.target = '_blank'; a.rel = 'noopener';
    ['Minimum balance', 'Debit card yearly fee', 'SMS and other charges', 'Free ATM withdrawals'].forEach(f => { const l = el2('label', c, f, 'field'); el2('input', l).maxLength = 60; });
    el2('h3', c, 'General account checklist'); const ul = el2('ul', c); ['Identity and address document', 'PAN or Form 60', 'Photograph', 'Nominee details', 'Ask this bank for any extra papers'].forEach(x => el2('li', ul, x)); });
}
b1.onchange = b2.onchange = banks; banks();

// show where each helper answer comes from
const goHelper = go;
go = k => { goHelper(k); const box = document.querySelector('#hOut .answer'); if (box) source(box, k === 'open' ? KYC_SRC : k === 'block' ? OMB_SRC : null); };

// bank directory and product pages
const dir = page('directory', 'Bank directory'), grid = el2('div', dir);
Object.entries(BANK).forEach(([n, host]) => { const c = el2('div', grid, '', 'card2'); el2('h3', c, n); const a = el2('a', c, host); a.href = 'https://' + host; a.target = '_blank'; a.rel = 'noopener'; });
el2('p', dir, 'Type the address yourself or use these links. Never share OTP or PIN.');
const ext = (parent, text, url) => { const a = el2('a', el2('p', parent), text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; };
infoPage('savings', 'Savings accounts', ['RBI instructions on Basic Savings Bank Deposit (BSBD) accounts', 'https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=13173'], [
  ['Who can open one', 'Eligibility depends on the bank and account type. KYC is required.'],
  ['Zero balance option (BSBD)', 'No minimum balance and no first deposit needed. Cash deposit is free, with at least four free withdrawals a month, including ATM.'],
  ['One BSBD account only', 'You declare that you do not hold a BSBD account in another bank.'],
  ['Fees', 'Other savings accounts may need a minimum balance and may have charges. Read the bank’s schedule of charges.'],
  ['Documents', 'See the KYC Guide page.']]);
infoPage('deposits', 'FD and RD', ['RBI FAQs on interest rates on deposits', 'https://www.rbi.org.in/Scripts/FAQView.aspx?Id=171'], [
  ['Fixed deposit (FD)', 'One amount kept for a chosen period.'], ['Recurring deposit (RD)', 'A fixed amount paid every month for a chosen period.'],
  ['Interest and tenure', 'These differ by bank and change. Check the bank’s current rate card.'],
  ['Premature withdrawal', 'Banks can charge a penalty, as set in their own approved policy. Ask before you deposit.'],
  ['Estimate', 'Use the Calculators page.']]);
const mf = infoPage('sip', 'SIP and mutual funds', null, [
  ['Mutual fund', 'Money from many investors is invested together.'], ['SIP', 'A way to invest a fixed amount regularly in a mutual fund.'],
  ['Risk', 'Returns are not guaranteed and you can lose money.'], ['Before investing', 'Complete KYC, read the scheme documents, and check risk level, fees and exit load.']]);
ext(mf, 'SEBI investor website', 'https://investor.sebi.gov.in'); ext(mf, 'AMFI website', 'https://www.amfiindia.com');

// search box at the top of the home page
const sb = document.createElement('div'); sb.id = 'qsearch'; sb.className = 'card2';
el2('h2', sb, 'India’s banking assistance and financial literacy platform');
const sl = el2('label', sb, 'Search banking questions', 'field'), sq = el2('input', sl), sbtn = el2('button', sb, 'Search', 'btn');
const ask = () => { const v = sq.value.trim(); if (!v) return; document.getElementById('hQ').value = v; openGroup('Get help'); find(); document.getElementById('hOut').scrollIntoView(); };
sbtn.onclick = ask; sq.onkeydown = e => { if (e.key === 'Enter') ask(); };
document.getElementById('home').prepend(sb); GROUPS['Get help'].push('qsearch');

// urgent and common problems
const DEAD_SRC = ['RBI Directions on claims for deceased customers, 2025', 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12901'];
const ug = page('urgent', 'Urgent help');
const CASES = [
  ['wrong', 'I sent money to the wrong person', '1. Call your bank and raise a complaint in the same payment app at once. 2. Keep the transaction ID and screenshot. 3. Ask the bank to contact the receiver’s bank. Money may not come back without the receiver’s consent.', null, /wrong (person|account|upi|number)|गलत.*(भेज|ट्रांसफर)|चुकीच्या/i],
  ['phone', 'My phone or SIM is lost', '1. Ask your mobile company to block the SIM. 2. Ask your bank to block UPI and mobile banking. 3. Report the phone at sancharsaathi.gov.in. 4. If money is gone, call 1930.', null, /(lost|stolen).*(phone|mobile|sim)|(phone|mobile|sim).*(lost|stolen)|फोन.*(खो|चोरी|हरव)|मोबाईल.*(हरव|चोरी)/i],
  ['card', 'My debit or credit card is lost', '1. Block it in the bank app or on the helpline printed on the bank’s official website. 2. Keep the complaint number. 3. Check your statement and report any payment you did not make.', null, /(lost|stolen).*card|card.*(lost|stolen)|कार्ड.*(खो|हरव)/i],
  ['death', 'An account holder in my family has died', 'With a nominee: give the bank its claim form, the death certificate and the nominee’s ID and address proof. The bank should settle within 15 days of getting all documents. Without a nominee there is a simpler process up to a limit set by the bank (at least ₹15 lakh).', DEAD_SRC, /died|death|deceased|nominee|मृत्यू|मृत्यु|निधन|नॉमिनी/i],
  ['old', 'I want to find an old or forgotten deposit', 'Search on udgam.rbi.org.in (not all banks are listed). Then claim from the bank with your KYC. If your bank is not listed, ask it directly.', null, /unclaimed|old account|forgot.*account|udgam|dormant|जुने खाते|पुराना खाता/i],
  ['safe', 'Is my deposit insured?', 'DICGC insures deposits in member banks up to a set limit per depositor per bank. Check the current limit and your bank on dicgc.org.in.', null, /insur|dicgc|bank (fail|close)|विमा|बीमा/i]];
CASES.forEach(([id, h, t, src]) => { const d = el2('details', ug, '', 'card2'); d.id = 'case-' + id; el2('summary', d, h); el2('p', d, t); source(d, src); });
const findBase = find;
find = () => { const v = document.getElementById('hQ').value, m = CASES.find(c => c[4].test(v)); if (!m) return findBase(); go2('urgent'); const d = document.getElementById('case-' + m[0]); d.open = true; d.scrollIntoView(); };

const ALL = [['home', 'Home'], ['urgent', 'Urgent Help'], ['directory', 'Bank Directory'], ['savings', 'Savings'], ['deposits', 'FD & RD'], ['sip', 'SIP & MF'], ['kyc', 'KYC Guide'], ['calculator', 'Calculators'], ['banks', 'Compare Banks'], ['complaint', 'Complaint Help'], ['search', 'Search'], ['contact', 'Contact'], ['services', 'Services'], ['guide', 'Guide'], ['faq', 'Q&A'], ['reviews', 'Reviews'], ['about', 'About'], ['help', 'Helplines'], ['grievance', 'Grievance'], ['terms', 'Terms'], ['privacy', 'Privacy'], ['legal', 'Disclaimer'], ['cookies', 'Cookies'], ['copyright', 'Copyright'], ['accessibility', 'Accessibility'], ['deletion', 'Data deletion']];
const nav = document.querySelector('[data-page="home"]').parentElement; nav.replaceChildren();
const go2 = id => { show(id); [...nav.children].forEach(b => b.setAttribute('aria-current', b.dataset.page === id ? 'page' : 'false')); history.replaceState(null, '', id === 'home' ? '/' : '#' + id); };
ALL.slice(0, 12).forEach(([id, t]) => { const b = el2('button', nav, t); b.dataset.page = id; b.onclick = () => go2(id); });
const nb = el2('button', nav, 'News'); nb.onclick = () => { go2('home'); openGroup('News'); };

// search and sitemap in one page
const ss = page('search', 'Search and sitemap'), ql = el2('label', ss, 'Search this website', 'field'), q = el2('input', ql), found = el2('div', ss, '', 'links');
function search() {
  const words = q.value.trim().toLowerCase(); found.replaceChildren();
  ALL.filter(([id, t]) => id !== 'search' && (t + ' ' + document.getElementById(id).textContent).toLowerCase().includes(words)).forEach(([id, t]) => { const b = el2('button', found, t, 'chip'); b.onclick = () => go2(id); });
  if (!found.children.length) el2('p', found, 'Nothing found. Try another word.');
}
q.oninput = search; search();
const foot = el2('div', document.querySelector('.footer'), '', 'links');
ALL.forEach(([id, t]) => { const a = el2('a', foot, t); a.href = '#' + id; a.dataset.go = id; a.onclick = e => { e.preventDefault(); go2(id); }; });
const start = location.hash.slice(1); go2(ALL.some(l => l[0] === start) ? start : 'home');

const TIPS = ['Never share your OTP, even with someone who says they are from the bank.', 'You do not need a UPI PIN to receive money.', 'Type the bank website yourself. Do not use links from messages.', 'Check your account messages every day.', 'Add a nominee to your account and deposits.'];
const tip = document.createElement('div'); tip.className = 'card2 tip'; el2('strong', tip, 'Today’s safety tip'); el2('p', tip, TIPS[new Date().getDate() % TIPS.length]); document.getElementById('home').prepend(tip);
const sky = document.createElement('div'); sky.id = 'sky'; sky.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 12; i++) { const c = el2('i', sky, '₹'); c.style.cssText = `left:${i * 8.5}%;animation-delay:-${i * 3}s;font-size:${18 + i % 4 * 10}px`; } document.body.prepend(sky);
})();
