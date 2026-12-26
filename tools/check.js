// فحص الموقع بعد البناء: الروابط، العناوين، Schema، hreflang، sitemap
const fs = require('fs'); const path = require('path');
const cfg = require('../site.config');
const root = path.join(__dirname, '../dist');
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(root);
const urlOf = (f) => { let r = '/' + path.relative(root, f).replace(/\\/g, '/'); if (r.endsWith('/index.html')) return r.slice(0, -10); return r.replace(/\.html$/, ''); };
const resolve = (u) => { const p = u.split('#')[0].split('?')[0]; for (const t of [p, p + '.html', path.join(p, 'index.html')]) { const f = path.join(root, t); if (fs.existsSync(f) && fs.statSync(f).isFile()) return f; } return null; };
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
let problems = 0; const bad = (m) => { problems++; console.log('✗', m); };
const pages = {};
for (const f of files) pages[urlOf(f)] = fs.readFileSync(f, 'utf8');
let linkCount = 0;
for (const [url, h] of Object.entries(pages)) {
  // روابط داخلية وملفات
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = unesc(m[1]);
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) { if (u.startsWith(cfg.siteUrl)) { const local = u.slice(cfg.siteUrl.length) || '/'; if (!resolve(local)) bad(`${url}: absolute link to missing ${u}`); } continue; }
    linkCount++;
    if (u.startsWith('#')) { if (u.length > 1 && !h.includes(`id="${u.slice(1)}"`)) bad(`${url}: missing anchor ${u}`); continue; }
    const target = resolve(u);
    if (!target) { bad(`${url}: broken link ${u}`); continue; }
    if (u.includes('#')) { const id = u.split('#')[1]; if (!fs.readFileSync(target, 'utf8').includes(`id="${id}"`)) bad(`${url}: missing anchor ${u}`); }
  }
  // صور
  for (const m of h.matchAll(/<img\b[^>]*>/g)) { if (!/\balt="/.test(m[0]) || !/\bwidth="/.test(m[0]) || !/\bheight="/.test(m[0])) bad(`${url}: img missing alt/width/height`); }
  // JSON-LD
  const ld = h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (ld) { try { const j = JSON.parse(ld[1]); const types = j['@graph'].map((n) => n['@type']);
      if (!types.includes('Organization')) bad(`${url}: no Organization`);
      if (url !== '/' && url !== '/en/' && !/noindex/.test(h) && !types.includes('BreadcrumbList')) bad(`${url}: no BreadcrumbList`);
      for (const n of j['@graph']) if (n['@type'] === 'LegalService') for (const k of ['name', 'telephone', 'email', 'address', 'areaServed', 'url']) if (!n[k]) bad(`${url}: LegalService missing ${k}`);
      if (/\/faq$/.test(url)) { const fq = j['@graph'].find((n) => n['@type'] === 'FAQPage'); if (!fq) bad(`${url}: no FAQPage`); else for (const q of fq.mainEntity) { if (!h.includes(q.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;'))) bad(`${url}: FAQ question not visible: ${q.name}`); } }
      const s = JSON.stringify(j); if (/\[[^\]]*(لاحقاً|updated)\]/.test(s)) bad(`${url}: placeholder inside schema`);
    } catch (e) { bad(`${url}: invalid JSON-LD ${e.message}`); } } else if (!/noindex/.test(h)) bad(`${url}: no JSON-LD`);
  // hreflang متبادل
  if (!/noindex/.test(h)) {
    const canon = (h.match(/rel="canonical" href="([^"]+)"/) || [])[1];
    if (canon !== cfg.siteUrl + url) bad(`${url}: canonical ${canon}`);
    const alts = [...h.matchAll(/hreflang="(ar|en|x-default)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    if (alts.length !== 3) bad(`${url}: hreflang count ${alts.length}`);
    for (const [lang, href] of alts) { const other = pages[href.slice(cfg.siteUrl.length)]; if (!other) bad(`${url}: hreflang ${lang} → missing ${href}`); else if (!other.includes(`href="${cfg.siteUrl + url}"`)) bad(`${url}: hreflang not reciprocal from ${href}`); }
    const lang = (h.match(/<html lang="(\w+)" dir="(\w+)"/) || []);
    if ((url.startsWith('/en/') && (lang[1] !== 'en' || lang[2] !== 'ltr')) || (!url.startsWith('/en/') && (lang[1] !== 'ar' || lang[2] !== 'rtl'))) bad(`${url}: wrong lang/dir`);
    for (const k of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) if (!h.includes(`"${k}"`)) bad(`${url}: missing ${k}`);
  }
}
// sitemap
const sm = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(cfg.siteUrl.length));
const indexable = Object.entries(pages).filter(([, h]) => !/noindex/.test(h)).map(([u]) => u);
for (const u of indexable) if (!locs.includes(u)) bad(`sitemap missing ${u}`);
for (const u of locs) if (!indexable.includes(u)) bad(`sitemap has non-indexable ${u}`);
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${cfg.siteUrl}/sitemap.xml`)) bad('robots.txt missing sitemap');
// NAP: نفس الهاتف والبريد في كل الصفحات
for (const [url, h] of Object.entries(pages)) for (const v of [cfg.phones.main, cfg.emails.main]) if (!h.includes(v)) bad(`${url}: missing NAP ${v}`);
// نماذج Netlify
for (const [url, h] of Object.entries(pages)) {
  if (h.includes('data-netlify')) bad(`${url}: Netlify form attribute still present`);
  if (h.includes('name="booking"')) {
    const to = cfg.bookingEmail;
    if (!h.includes(`action="https://formsubmit.co/${to}"`) || !h.includes(`data-ajax="https://formsubmit.co/ajax/${to}"`)) bad(`${url}: booking form not pointing to ${to}`);
    if (!/name="_honey"/.test(h) || !/name="_next" value="https:\/\//.test(h) || !/id="f-status"/.test(h)) bad(`${url}: booking form setup incomplete`);
  }
}
console.log(`${files.length} HTML files, ${linkCount} internal links, ${locs.length} sitemap URLs, ${problems} problems`);
process.exit(problems ? 1 : 0);
