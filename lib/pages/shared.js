// عناصر مشتركة للصفحات الداخلية
const { cfg, esc, tr, isPH, telHref, href, branchPhone, branchPhones, branchEmail, addressLine, hoursLines, branchName, waHref, fillHtml, phoneLinks } = require('../util');
const { icon, whatsapp } = require('../icons');
const schema = require('../schema');
const { C } = require('../layout');
const P = { ar: require('../../content/pages.ar'), en: require('../../content/pages.en') };
const S = { ar: require('../../content/services.ar'), en: require('../../content/services.en') };

// مسار التنقل: [{name, id}] — الأول دائماً الرئيسية
function crumbsData(lang, items) {
  return [{ name: C[lang].ui.breadcrumbHome, path: href('home', lang) }, ...items.map((i) => ({ name: i.name, path: i.path || href(i.id, lang) }))];
}

function breadcrumbs(lang, list) {
  return `<nav class="breadcrumbs" aria-label="${esc(P[lang].common.breadcrumbLabel)}"><ol>${list.map((c, i) => i === list.length - 1
    ? `<li><span aria-current="page">${esc(c.name)}</span></li>`
    : `<li><a href="${c.path}">${esc(c.name)}</a></li>`).join('')}</ol></nav>`;
}

function pageHero(lang, crumbs, h1, lead) {
  return `<section class="page-hero">
<div class="wrap">
${crumbs ? breadcrumbs(lang, crumbs) : ''}
<h1>${esc(h1)}</h1>
${lead ? `<p class="lead">${fillHtml(lead, lang)}</p>` : ''}
</div>
</section>`;
}

// صندوق الحجز الجانبي
function bookBox(lang, opts = {}) {
  const c = P[lang].common;
  const q = opts.type ? `?type=${opts.type}` : opts.branch ? `?branch=${opts.branch}` : '';
  return `<div class="aside-box navy">
<h2>${esc(opts.title || c.bookTitle)}</h2>
<p>${esc(c.bookText)}</p>
<a class="btn btn-gold" href="${href('booking', lang)}${q}">${icon('calendar')}${esc(C[lang].ui.book)}</a>
<p class="aside-call">${esc(c.orCall)}: ${phoneLinks(lang)}</p>
</div>`;
}

function branchLinksBox(lang, exclude, title) {
  const c = P[lang].common;
  const list = cfg.branches.filter((b) => b.slug !== exclude);
  return `<div class="aside-box">
<h2>${esc(title || c.branchesTitle)}</h2>
<ul class="link-list">${list.map((b) => `<li><a href="${href('branch:' + b.slug, lang)}"><span>${esc(branchName(b, lang))}</span>${b.main ? `<small>${esc(C[lang].ui.mainBranch)}</small>` : ''}</a></li>`).join('')}</ul>
</div>`;
}

function areasBox(lang, exclude) {
  const c = P[lang].common;
  return `<div class="aside-box">
<h2>${esc(exclude ? c.otherAreas : c.relatedAreasTitle)}</h2>
<ul class="link-list">${cfg.practiceAreas.filter((p) => p.slug !== exclude).map((p) => `<li><a href="${href('service:' + p.slug, lang)}">${esc(tr(p.name, lang))}</a></li>`).join('')}</ul>
</div>`;
}

// بيانات الفرع (العنوان، الساعات، الهاتف، البريد)
function branchDetails(b, lang) {
  const c = C[lang];
  const mail = branchEmail(b);
  const phones = branchPhones(b).map((p) => `<a href="${telHref(p)}"><span class="ltr">${esc(p)}</span></a>`).join('<br>');
  const map = b.mapsUrl ? `<br><a class="map-link" href="${esc(b.mapsUrl)}" rel="noopener" target="_blank">${esc(P[lang].common.mapsLink)}</a>` : '';
  const post = b.postal ? `<br><span class="ph">${esc(b.postal[lang])}</span>` : '';
  const dir = !isPH(b.directions) ? `<br><span class="ph">${esc(tr(b.directions, lang))}</span>` : '';
  return `<dl class="branch-dl">
<div>${icon('pin')}<dt>${esc(c.ui.address)}</dt><dd>${esc(addressLine(b, lang))}${post}${dir}${map}</dd></div>
<div>${icon('clock')}<dt>${esc(c.ui.hours)}</dt><dd>${hoursLines(lang).map(esc).join('<br>')}</dd></div>
<div>${icon('phone')}<dt>${esc(c.ui.phone)}</dt><dd>${phones}</dd></div>
<div>${icon('mail')}<dt>${esc(c.ui.email)}</dt><dd><a href="mailto:${mail}"><span class="ltr">${esc(mail)}</span></a></dd></div>
</dl>`;
}

function prose(sections, level = 'h2') {
  return sections.map((s) => `<${level}>${esc(s.h)}</${level}>
${(s.p || []).map((t) => `<p>${t.__html || esc(t)}</p>`).join('\n')}
${s.list ? `<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>` : ''}`).join('\n');
}

// صفحة داخلية قياسية
function innerPage({ lang, id, path, title, description, crumbs, h1, lead, main, aside, after = '', schemaNodes = [], noindex = false }) {
  const body = `${pageHero(lang, crumbs, h1, lead)}
<div class="section">
<div class="wrap${aside ? ' layout' : ''}">
<div class="main-col">${main}</div>
${aside ? `<aside class="aside">${aside}</aside>` : ''}
</div>
</div>
${after}`;
  return {
    id, lang, path: path || href(id, lang), title, description, noindex, body,
    schema: schema.graph([
      schema.organization(lang),
      ...schemaNodes,
      ...(crumbs ? [schema.breadcrumbs(crumbs)] : []),
    ]),
  };
}

function ctaBand(lang) {
  const h = C[lang].home;
  const c = C[lang];
  return `<section class="cta-band" aria-labelledby="cta-title">
<div class="wrap cta-inner">
<div><h2 id="cta-title">${esc(h.ctaTitle)}</h2><p>${esc(h.ctaText)}</p></div>
<div class="cta-actions">
<a class="btn btn-gold" href="${href('booking', lang)}">${icon('calendar')}${esc(c.ui.book)}</a>
<a class="btn btn-line" href="${waHref(lang)}" target="_blank" rel="noopener">${whatsapp(20)}${esc(c.ui.whatsapp)}</a>
</div>
</div>
</section>`;
}

module.exports = { P, S, C, crumbsData, breadcrumbs, pageHero, bookBox, branchLinksBox, areasBox, branchDetails, prose, innerPage, ctaBand };
