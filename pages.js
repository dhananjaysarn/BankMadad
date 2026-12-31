(() => {
const P = {
  guide: ['Guide', [['1. Tell us the problem', 'Tap a choice or type it in your own words. You do not need banking words.'], ['2. Read the steps', 'See what to do, which papers to keep and what to ask your bank.'], ['3. Use the official site', 'Open the bank or government link. Never share OTP or PIN.']]],
  faq: ['Questions and answers', [['Is BankMadad a bank?', 'No. It gives general guidance and links to official websites.'], ['Is it free?', 'Yes.'], ['My money is gone. What first?', 'Call 1930, then your bank, and report at cybercrime.gov.in.'], ['My payment failed but money was cut.', 'Check the status and complain in the same payment app. Do not pay again at once.'], ['My account is frozen.', 'Ask your branch for the reason in writing.'], ['Can you see my account?', 'No. We cannot see or change any bank account.']]],
  about: ['About us', [['Our aim', 'Banking help in simple words, so anyone can find the next step.'], ['How we work', 'We point to official sources. Please confirm rates and rules with your bank.']]],
  terms: ['Terms and conditions', [['Draft', 'This text has not yet been reviewed by a lawyer.'], ['Use', 'Information is general and not financial or legal advice.'], ['Your care', 'Check details on official websites before you act. Do not misuse the site.'], ['Reviews', 'Reviews are checked before they appear. Abusive or private content is not published.']]],
  privacy: ['Privacy policy', [['Do not enter', 'Account, card, Aadhaar, PAN, OTP or PIN numbers.'], ['What we store', 'Reviews and messages you send. AI questions and translation text go to an AI service. Hosting providers keep technical logs.'], ['Removal', 'Ask us through the Contact page to remove your review or message.']]]],
  legal: ['Legal and disclaimer', [['Independent service', 'BankMadad is not a bank and is not connected to RBI, NPCI, SEBI or any bank. Their names belong to them.'], ['No advice', 'Information is general. It is not legal, financial or investment advice.'], ['Outside links', 'Official websites may change. Check the address before you sign in.'], ['Accuracy', 'Rules and rates change. Confirm with your bank or the official source.']]],
  help: ['Helplines', [['Online money fraud', 'Call 1930 at once and report at cybercrime.gov.in.'], ['Bank not solving your complaint', 'After complaining to the bank, if there is no reply in 30 days or you are not satisfied, use cms.rbi.org.in.'], ['Lost card', 'Use your bank app or the number printed on the bank’s official website.']]]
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

const nav = document.querySelector('[data-page="home"]').parentElement; nav.replaceChildren();
const LINKS = [['home', 'Home'], ['guide', 'Guide'], ['faq', 'Q&A'], ['reviews', 'Reviews'], ['about', 'About'], ['contact', 'Contact'], ['help', 'Helplines'], ['terms', 'Terms'], ['privacy', 'Privacy'], ['legal', 'Legal']];
const go2 = id => { show(id); [...nav.children].forEach(b => b.setAttribute('aria-current', b.dataset.page === id ? 'page' : 'false')); history.replaceState(null, '', id === 'home' ? '/' : '#' + id); };
LINKS.forEach(([id, t]) => { const b = el2('button', nav, t); b.dataset.page = id; b.onclick = () => go2(id); });
const start = location.hash.slice(1); go2(LINKS.some(l => l[0] === start) ? start : 'home');

const TIPS = ['Never share your OTP, even with someone who says they are from the bank.', 'You do not need a UPI PIN to receive money.', 'Type the bank website yourself. Do not use links from messages.', 'Check your account messages every day.', 'Add a nominee to your account and deposits.'];
const tip = document.createElement('div'); tip.className = 'card2 tip'; el2('strong', tip, 'Today’s safety tip'); el2('p', tip, TIPS[new Date().getDate() % TIPS.length]); document.getElementById('home').prepend(tip);
const sky = document.createElement('div'); sky.id = 'sky'; sky.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 12; i++) { const c = el2('i', sky, '₹'); c.style.cssText = `left:${i * 8.5}%;animation-delay:-${i * 3}s;font-size:${18 + i % 4 * 10}px`; } document.body.prepend(sky);
})();
