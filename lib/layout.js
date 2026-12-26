const fs = require('fs');
const path = require('path');
const { cfg, esc, tr, isPH, telHref, abs, href, routes, branchPhone, addressLine, branchName, waHref, fillText, fillHtml } = require('./util');
const { icon, whatsapp, logo } = require('./icons');
const C = { ar: require('../content/ar'), en: require('../content/en') };

// CSS مضمّن (صغير) لتسريع أول عرض
const fontFace = ['arabic', 'latin'].flatMap((subset) => [400, 600].map((w) => {
  const range = subset === 'arabic'
    ? 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'
    : 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
  return `@font-face{font-family:"Plex Arabic";font-style:normal;font-weight:${w};font-display:swap;src:url(/assets/fonts/plex-arabic-${subset}-${w}.woff2) format("woff2");unicode-range:${range}}`;
})).join('');

const minifyCss = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{}:;,>])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();
const CSS = fontFace + minifyCss(fs.readFileSync(path.join(__dirname, '../src/css/site.css'), 'utf8'));
// تأثيرات التمرير (تُضاف فقط في البناء الذي يفعّلها)
const FX_CSS = minifyCss(fs.readFileSync(path.join(__dirname, '../src/css/effects.css'), 'utf8'));
// سمة النصوص الذهبية (تُضاف فقط عند تفعيل goldText أو --gold)
const GOLD_CSS = minifyCss(fs.readFileSync(path.join(__dirname, '../src/css/gold.css'), 'utf8'));

function head(page) {
  const { lang } = page;
  page = Object.assign({}, page, { title: fillText(page.title, lang), description: fillText(page.description, lang) });
  const c = C[lang];
  const alt = lang === 'ar' ? 'en' : 'ar';
  const url = abs(page.path);
  const pair = routes[page.id];
  const ogImg = abs('/assets/img/og-image.jpg');
  const preload = lang === 'ar' ? ['arabic-400', 'arabic-600', 'latin-400'] : ['latin-400', 'latin-600'];
  const robots = process.env.SITE_PREVIEW ? 'noindex, nofollow' : page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${robots}">
${page.noindex ? '' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ar" href="${abs(pair.ar)}">
<link rel="alternate" hreflang="en" href="${abs(pair.en)}">
<link rel="alternate" hreflang="x-default" href="${abs(pair.ar)}">`}
${[].concat(cfg.googleVerification || []).map((t) => `<meta name="google-site-verification" content="${esc(t)}">`).join('\n')}
<meta name="theme-color" content="#0F2340">
<link rel="icon" href="/favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(tr(cfg.firm.name, lang))}">
<meta property="og:locale" content="${c.locale}">
<meta property="og:locale:alternate" content="${C[alt].locale}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(tr(cfg.firm.name, lang))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.title)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${ogImg}">
<meta name="twitter:image:alt" content="${esc(tr(cfg.firm.name, lang))}">
${preload.map((f) => `<link rel="preload" href="/assets/fonts/plex-arabic-${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<style>${CSS}${process.env.SITE_EFFECTS ? FX_CSS : ''}${process.env.SITE_GOLD ? GOLD_CSS : ''}</style>
${page.schema ? `<script type="application/ld+json">${JSON.stringify(page.schema).replace(/</g, '\\u003c')}</script>` : ''}
<script src="${process.env.SITE_JS || '/assets/js/site.js'}" defer></script>${process.env.SITE_FX_JS ? `\n<script src="${process.env.SITE_FX_JS}" defer></script>` : ''}
</head>`;
}

function brand(lang) {
  const name = tr(cfg.firm.name, lang);
  const other = tr(cfg.firm.name, lang === 'ar' ? 'en' : 'ar');
  return `<a class="brand" href="${href('home', lang)}" aria-label="${esc(name)}">${logo(70)}<span class="brand-name">${esc(name)}<small${lang === 'ar' ? ' lang="en" dir="ltr"' : ' lang="ar" dir="rtl"'}>${esc(other)}</small></span></a>`;
}

function navLinks(page, mobile) {
  const { lang } = page;
  const c = C[lang];
  return c.nav.filter((n) => mobile || !n.mobileOnly).map((n) => {
    if (n.id === 'branches') {
      const items = cfg.branches.map((b) => {
        const id = 'branch:' + b.slug;
        const cur = page.id === id ? ' aria-current="page"' : '';
        return `<li><a href="${href(id, lang)}"${cur}>${esc(branchName(b, lang))}${b.main ? ` <small>${esc(c.ui.mainBranch)}</small>` : ''}</a></li>`;
      }).join('');
      if (mobile) return `<li><a href="${href('contact', lang)}#branches">${esc(n.label)}</a><ul class="sub">${items}</ul></li>`;
      return `<li class="nav-sub"><button class="nav-sub-toggle" type="button" aria-expanded="false" aria-controls="branches-menu">${esc(n.label)}${icon('chevron', 16)}</button><ul class="nav-sub-menu" id="branches-menu">${items}</ul></li>`;
    }
    const current = page.id === n.id || (n.id === 'services' && page.id.startsWith('service:'));
    return `<li><a href="${href(n.id, lang)}"${current ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`;
  }).join('');
}

function header(page) {
  const { lang } = page;
  const c = C[lang];
  const alt = lang === 'ar' ? 'en' : 'ar';
  const altHref = routes[page.id] ? routes[page.id][alt] : href('home', alt);
  return `<header class="site-header">
<div class="wrap header-bar">
${brand(lang)}
<nav class="nav-desktop" aria-label="${esc(c.ui.mainNav)}"><ul>${navLinks(page, false)}</ul></nav>
<div class="header-actions">
<a class="lang-link" href="${altHref}" hreflang="${alt}" lang="${alt}" aria-label="${esc(c.ui.langSwitchLabel)}">${esc(c.ui.langSwitch)}</a>
<a class="btn btn-gold" href="${href('booking', lang)}">${esc(c.ui.book)}</a>
<button class="menu-toggle" type="button" data-menu-open aria-expanded="false" aria-controls="mobile-panel" aria-label="${esc(c.ui.menu)}">${icon('menu', 24)}</button>
</div>
</div>
</header>
<div class="mobile-panel" id="mobile-panel" role="dialog" aria-modal="true" aria-label="${esc(c.ui.menu)}" inert>
<div class="wrap header-bar">${brand(lang)}<button class="menu-toggle" type="button" data-menu-close aria-label="${esc(c.ui.close)}">${icon('close', 24)}</button></div>
<div class="wrap">
<ul class="mobile-nav">${navLinks(page, true)}<li><a href="${altHref}" hreflang="${alt}" lang="${alt}">${esc(c.ui.langSwitch)}</a></li></ul>
<div class="panel-actions">
<a class="btn btn-gold" href="${href('booking', lang)}">${icon('calendar')}${esc(c.ui.book)}</a>
${[cfg.phones.main, cfg.phones.secondary].map((p) => `<a class="btn btn-line" href="${telHref(p)}">${icon('phone')}<span class="ltr">${esc(p)}</span></a>`).join('\n')}
</div>
</div>
</div>`;
}

function footer(page) {
  const { lang } = page;
  const c = C[lang];
  const year = new Date().getFullYear();
  const pages = ['about', 'services', 'team', 'booking', 'faq', 'contact'];
  const labels = {
    ar: { about: 'من نحن', services: 'مجالات الممارسة', team: 'فريق العمل', booking: 'حجز استشارة', faq: 'الأسئلة الشائعة', contact: 'تواصل معنا' },
    en: { about: 'About', services: 'Practice Areas', team: 'Our Team', booking: 'Book a Consultation', faq: 'FAQ', contact: 'Contact' },
  }[lang];
  return `<footer class="site-footer">
<div class="wrap">
<div class="footer-grid">
<div class="footer-brand">${brand(lang)}<p>${fillHtml(c.footerAbout, lang)}</p></div>
<div><h2>${esc(c.ui.footerPages)}</h2><ul class="footer-links">${pages.map((p) => `<li><a href="${href(p, lang)}">${esc(labels[p])}</a></li>`).join('')}</ul></div>
<div><h2>${esc(c.ui.footerServices)}</h2><ul class="footer-links">${cfg.practiceAreas.map((p) => `<li><a href="${href('service:' + p.slug, lang)}">${esc(tr(p.name, lang))}</a></li>`).join('')}</ul></div>
<div><h2>${esc(c.ui.footerContact)}</h2>
<ul class="footer-contact">
<li><a href="${telHref(cfg.phones.main)}">${icon('phone')}<span class="ltr">${esc(cfg.phones.main)}</span></a></li>
<li><a href="${telHref(cfg.phones.secondary)}">${icon('phone')}<span class="ltr">${esc(cfg.phones.secondary)}</span></a></li>
<li><a href="mailto:${cfg.emails.main}">${icon('mail')}<span class="ltr">${esc(cfg.emails.main)}</span></a></li>
<li><a href="mailto:${cfg.emails.secondary}">${icon('mail')}<span class="ltr">${esc(cfg.emails.secondary)}</span></a></li>
</ul>
<ul class="footer-branches">${cfg.branches.map((b) => `<li><strong><a href="${href('branch:' + b.slug, lang)}">${esc(branchName(b, lang))}</a></strong>${esc(addressLine(b, lang))}</li>`).join('')}</ul>
</div>
</div>
<p class="disclaimer">${esc(c.ui.disclaimer)}</p>
<div class="footer-bottom">
<p>© ${year} ${esc(tr(cfg.firm.name, lang))}. ${esc(c.ui.rights)}</p>
<nav aria-label="${lang === 'ar' ? 'روابط قانونية' : 'Legal'}"><a href="${href('privacy', lang)}">${esc(c.ui.privacy)}</a><a href="${routes[page.id] ? routes[page.id][lang === 'ar' ? 'en' : 'ar'] : '/'}" lang="${lang === 'ar' ? 'en' : 'ar'}">${esc(c.ui.langSwitch)}</a></nav>
<span class="author-sig" dir="ltr">By Ameen Ahmed Asaad</span>
</div>
</div>
</footer>
<a class="wa-float" href="${waHref(lang)}" target="_blank" rel="noopener" aria-label="${esc(c.ui.whatsappLabel)}">${whatsapp(30)}</a>`;
}

function render(page) {
  const c = C[page.lang];
  return `<!doctype html>
<html lang="${page.lang}" dir="${c.dir}">
${head(page)}
<body>
<a class="skip" href="#main">${esc(c.ui.skip)}</a>
${header(page)}
<main id="main">
${page.body}
</main>
${footer(page)}
</body>
</html>
`;
}

module.exports = { render, C };
