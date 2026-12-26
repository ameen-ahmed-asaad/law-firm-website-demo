#!/usr/bin/env node
/**
 * يبني الموقع الثابت في مجلد dist/
 * الاستخدام:  node build.js
 */
const fs = require('fs');
const path = require('path');
const { cfg, abs, fileFor, routes } = require('./lib/util');
const { render } = require('./lib/layout');

// node build.js            ← النسخة الرسمية في dist/ (التأثيرات حسب effects في site.config.js)
// node build.js --preview  ← نسخة تجريبية بالتأثيرات في dist-preview/ (لا تظهر في Google)
// node build.js --preview --gold ← نسخة تجريبية بالنصوص الذهبية
const PREVIEW = process.argv.includes('--preview');
const EFFECTS = PREVIEW || !!cfg.effects;
const GOLD = process.argv.includes('--gold') || !!cfg.goldText;
if (EFFECTS) process.env.SITE_EFFECTS = '1';
if (PREVIEW) process.env.SITE_PREVIEW = '1';
if (GOLD) process.env.SITE_GOLD = '1';
const OUT = path.join(__dirname, PREVIEW ? 'dist-preview' : 'dist');
const LANGS = ['ar', 'en'];

// الصفحات المتوفرة حالياً
const pageModules = [
  require('./lib/pages/home'),
  require('./lib/pages/services'),
  require('./lib/pages/branches'),
  require('./lib/pages/other'),
];

function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}
function write(rel, content) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

rmrf(OUT);
copyDir(path.join(__dirname, 'src/static'), OUT);
// ملف JavaScript ببصمة محتوى (للكاش الطويل)
const jsSrc = fs.readFileSync(path.join(__dirname, 'src/js/site.js'), 'utf8');
const jsName = 'site.' + require('crypto').createHash('md5').update(jsSrc).digest('hex').slice(0, 8) + '.js';
write('assets/js/' + jsName, jsSrc);
process.env.SITE_JS = '/assets/js/' + jsName;
if (EFFECTS) {
  const fxSrc = fs.readFileSync(path.join(__dirname, 'src/js/effects.js'), 'utf8');
  const fxName = 'effects.' + require('crypto').createHash('md5').update(fxSrc).digest('hex').slice(0, 8) + '.js';
  write('assets/js/' + fxName, fxSrc);
  process.env.SITE_FX_JS = '/assets/js/' + fxName;
}

const built = [];
for (const mod of pageModules) {
  for (const lang of LANGS) {
    const pages = [].concat(mod.build(lang));
    for (const page of pages) {
      write(page.file || fileFor(page.path), render(page));
      if (!page.noindex) built.push(page);
    }
  }
}

// sitemap.xml — كل صفحة باللغتين مع روابط hreflang
const today = new Date().toISOString().slice(0, 10);
const seen = new Set();
const urls = built.filter((p) => !seen.has(p.path) && seen.add(p.path)).map((p) => {
  const pair = routes[p.id];
  return `  <url>
    <loc>${abs(p.path)}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="ar" href="${abs(pair.ar)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${abs(pair.en)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(pair.ar)}"/>
  </url>`;
});
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);

write('robots.txt', `User-agent: *
Allow: /

Sitemap: ${abs('/sitemap.xml')}
`);

write('site.webmanifest', JSON.stringify({
  name: cfg.firm.name.ar,
  short_name: cfg.firm.shortName.ar,
  lang: 'ar',
  dir: 'rtl',
  start_url: '/',
  display: 'standalone',
  background_color: '#0F2340',
  theme_color: '#0F2340',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));

// _headers و _redirects: نسخة من إعدادات netlify.toml تعمل أيضاً عند النشر اليدوي (سحب المجلد)
const toml = fs.readFileSync(path.join(__dirname, 'netlify.toml'), 'utf8');
const headerBlocks = [...toml.matchAll(/\[\[headers\]\]\s*\n\s*for = "([^"]+)"\s*\n\s*\[headers\.values\]\s*\n((?:\s*[\w-]+ = "[^"]*"\s*\n?)+)/g)];
write('_headers', headerBlocks.map(([, p, vals]) => p + '\n' + [...vals.matchAll(/([\w-]+) = "([^"]*)"/g)].map(([, k, v]) => `  ${k}: ${v}`).join('\n')).join('\n\n') + '\n');
const host = cfg.siteUrl.replace(/^https:\/\//, '');
// روابط قديمة نُقلت أو أُلغيت (تحويل دائم حتى لا تظهر صفحة 404 لمن يفتحها من Google أو من رابط محفوظ)
const moved = [
  ['/services/real-estate', '/services/rental'],
  ['/en/services/real-estate', '/en/services/rental'],
  ['/services/company-formation', '/services'],
  ['/en/services/company-formation', '/en/services'],
];
const oldHostRules = (cfg.oldHosts || []).flatMap((h) => [`https://${h}/* ${cfg.siteUrl}/:splat 301!`, `http://${h}/* ${cfg.siteUrl}/:splat 301!`]);
write('_redirects', [`http://${host}/* https://${host}/:splat 301!`, ...oldHostRules, ...moved.map(([from, to]) => `${from} ${to} 301!`)].join('\n') + '\n');

if (PREVIEW) write('robots.txt', 'User-agent: *\nDisallow: /\n');
console.log(`Built ${built.length} pages → ${PREVIEW ? 'dist-preview' : 'dist'}/${EFFECTS ? ' (with scroll effects)' : ''}`);
