const test = require('node:test'), a = require('node:assert'), r = require('./rag'), s = require('./server');
test('only official sources', () => { a(r.allowed(new URL('https://www.rbi.org.in/x'))); a(!r.allowed(new URL('https://rbi.org.in.evil.com'))); a(!s.official(new URL('http://sbi.bank.in'))); });
test('privacy filter', () => { a(r.sensitive('card 4111 1111 1111 1111')); a(r.sensitive('my otp is 123456')); a(!r.sensitive('What is an OTP?')); });
test('grounding', () => { const c = [{ body: 'Limit is 5,00,000 rupees' }]; a(r.grounded('Limit is 500000 [1]', c)); a(!r.grounded('Limit is 900000 [1]', c)); a(!r.grounded('No citation', c)); });
test('user password and session', async () => { const m = require('./more'), h = await m.hashPw('long-password-1'); a(await m.checkPw('long-password-1', h)); a(!await m.checkPw('wrong-password', h)); a.equal(m.userOf(m.issue(7)), 7); a.equal(m.userOf('7.9999999999999.x'), null); });
test('session token', () => { a(r.valid(r.token())); a(!r.valid('9999999999999.abc')); });
test('news keeps only official links', () => { const x = '<item><title><![CDATA[New rule]]></title><link>http://rbi.org.in/a</link></item><item><title>Bad</title><link>https://evil.com</link></item>'; const i = require('./news').parse(x, 'RBI', r.allowed); a.equal(i.length, 1); a.equal(i[0].url, 'https://rbi.org.in/a'); });
