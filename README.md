# BankSaathi — Final Front-end Prototype

**Tagline:** Banking, explained clearly.

## Run
Full app: copy `.env.example` to `.env`, fill it, then `docker compose up --build`. Open http://localhost:3000 and add sources at /admin.
Without the AI and database: `node server.js`.
Test: `npm test`.

Also: user accounts, comparison, checklist, complaint draft, daily source refresh. Hindi and Marathi for the rest of the page are machine translated and need the API key.

Live panel: RBI and SEBI official RSS headlines, refreshed every 15 minutes (needs the server).

## Deploy (Render)
Create a PostgreSQL database and a Docker web service. Set DATABASE_URL, ADMIN_PASSWORD, ANTHROPIC_API_KEY and TRUST_PROXY=1.

## AI assistant
Answers come only from admin-approved official HTML pages (HTML or text PDFs; scanned PDFs are not read). Without an API key it shows excerpts. Sources older than 30 days are marked outdated. Citation and number checks reduce errors but cannot prove an answer is correct.

## Included
- Scam message and link checker (English, rule-based; a warning aid, not a guarantee)
- Server protections: security headers, rate limit, redirect checks, size and time limits. Set TRUST_PROXY=1 on Render. These do not stop large DDoS attacks; use the host or a CDN for that
- Bank website links read live from official .bank.in homepages, with steps (English)
- Guided helper on the home page (English, Hindi, Marathi) with keyword matching; other pages are English only
- Responsive home page and navigation
- Banking Q&A with clearly labelled sample/demo responses
- Banking product education: savings account, FD, RD, SIP, UPI and deposit insurance
- Savings-account document preparation checklist
- Account issue guidance for debit restrictions, lien/hold, dormant accounts, KYC, UPI failures and suspected fraud
- Banking learning cards
- Official source directory (RBI, RBI CMS, NPCI, DICGC, SEBI, AMFI and National Cyber Crime Portal)
- Privacy and safety warnings

## Important limitations
This is a front-end demonstration, not a production banking service. It has no live AI, full retrieval system, database, authentication, admin console, bank integration, rate feed, application submission or complaint filing. Sample Q&A content is not live-verified and must not be presented as current bank-specific advice. Hindi and Marathi helper text needs review by a native speaker.

## Production roadmap
1. Build a backend (for example Django REST Framework) and PostgreSQL database.
2. Create an official-source registry with source title, institution, canonical URL, effective date, last-checked date, content hash and freshness status.
3. Ingest only allowlisted official sources; defend against SSRF, malicious PDFs, prompt injection and unsafe redirects.
4. Implement retrieval-augmented answers that cite exact official evidence and refuse unsupported claims.
5. Add secure admin authentication, MFA, RBAC, review/approval workflow and audit logs.
6. Review Hindi and Marathi translations and extend them to all pages.
7. Add tests for evidence freshness, citation coverage, sensitive-data redaction, fraud escalation and bank/product applicability.
8. Deploy only after security, privacy, accessibility and end-to-end testing.

## Safety
Never collect Aadhaar/PAN, account/card numbers, OTP, PIN, CVV, passwords or complete identity documents. Do not implement money movement or account-unlocking actions. For suspected cyber fraud in India, contact the bank immediately, call 1930 and report at https://cybercrime.gov.in/.

## Live
- https://banksaathi-urqk.onrender.com (full app)
- Vercel forwards to the Render app.
