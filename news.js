// Official feeds only. Keeps the last good copy if a feed fails.
const FEEDS = [['RBI rules', 'https://rbi.org.in/notifications_rss.xml'], ['RBI news', 'https://rbi.org.in/pressreleases_rss.xml'], ['SEBI', 'https://www.sebi.gov.in/sebirss.xml']];
const saved = new Map(); let last = 0, running;
const clean = s => String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
function parse(xml, source, allowed) {
  return [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].slice(0, 10).map(([it]) => {
    const tag = n => clean(it.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`, 'i'))?.[1]);
    let url; try { url = new URL(tag('link').replace(/^http:/, 'https:')); } catch { return null; }
    if (source === 'SEBI' && !/^\/(legal|media)/.test(url.pathname)) return null;
    return allowed(url) && tag('title') ? { source, title: tag('title').replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '**********').slice(0, 200), url: url.href, date: tag('pubDate') } : null;
  }).filter(Boolean);
}
async function news(safeFetch, allowed) {
  if (Date.now() - last > 9e5) {
    running ||= Promise.all(FEEDS.map(async ([name, url]) => {
      try {
        const items = parse((await safeFetch(url, allowed)).html, name, allowed);
        if (!items.length) throw new Error('empty feed');
        saved.set(name, { items, at: Date.now() });
      } catch (e) { console.error('Feed failed:', name, e.message); }
    })).then(() => { last = Date.now(); running = null; });
    await running;
  }
  return FEEDS.map(([name, url]) => ({ name, url, at: saved.get(name)?.at || null, items: saved.get(name)?.items || [] }));
}
module.exports = { news, parse };
