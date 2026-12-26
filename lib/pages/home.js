const { cfg, esc, tr, isPH, telHref, href, branchName, fillHtml, phoneLinks } = require('../util');
const { icon } = require('../icons');
const schema = require('../schema');
const { C } = require('../layout');
const map = require('../map-paths.json');

function heroMap(lang) {
  const c = C[lang];
  const order = ['sohar', 'muscat', 'buraimi'];
  // مواقع أسماء المدن على الخريطة (بوحدات الرسم)
  const labels = {
    sohar: { x: 470, y: 272, anchor: 'start' },
    muscat: { x: 835, y: 440, anchor: 'middle' },
    buraimi: { x: 234, y: 330, anchor: 'start' },
  };
  const cities = order.map((slug, i) => {
    const b = cfg.branches.find((x) => x.slug === slug);
    if (!b) return '';
    const [x, y] = map.cities[slug];
    const L = labels[slug];
    const sub = b.main ? `<text class="sub" x="${L.x}" y="${L.y + 34}" text-anchor="${L.anchor}">${esc(c.ui.mainBranch)}</text>` : '';
    // الاسم المقروء يبدأ بالنص الظاهر نفسه (اسم المدينة ثم "الفرع الرئيسي") ليطابق ما يراه المستخدم
    const aria = b.main ? `${tr(b.city, lang)}${lang === 'ar' ? '، ' : ', '}${c.ui.mainBranch}` : branchName(b, lang);
    return `<a class="map-city c${i + 1}" href="${href('branch:' + slug, lang)}" aria-label="${esc(aria)}">
<circle class="ring-focus" cx="${x}" cy="${y}" r="24"/>${b.main ? `<circle class="ring" cx="${x}" cy="${y}" r="15"/>` : ''}<circle class="dot" cx="${x}" cy="${y}" r="7"/>
<text class="name" x="${L.x}" y="${L.y}" text-anchor="${L.anchor}">${esc(tr(b.city, lang))}</text>${sub ? ' ' + sub : ''}</a>`;
  }).join('');
  return `<div class="hero-map">
<svg viewBox="${map.viewBox}" width="${map.W}" height="${map.H}" role="group" aria-label="${esc(c.home.mapLabel)}" style="direction:ltr">
<defs>
<linearGradient id="fv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="fh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".14" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="mv" maskUnits="userSpaceOnUse" x="0" y="0" width="${map.W}" height="${map.H}"><rect width="${map.W}" height="${map.H}" fill="url(#fv)"/></mask>
<mask id="mh" maskUnits="userSpaceOnUse" x="0" y="0" width="${map.W}" height="${map.H}"><rect width="${map.W}" height="${map.H}" fill="url(#fh)"/></mask>
</defs>
<g mask="url(#mv)"><g mask="url(#mh)">
<path class="map-other" d="${map.other}"/>
<path class="map-oman" d="${map.oman}"/>
<path class="map-border" d="${map.border}"/>
<path class="map-coast" d="${map.coast}" pathLength="1"/>
</g></g>
<text class="map-water-label" x="700" y="215" text-anchor="middle">${lang === 'ar' ? 'بحر عُمان' : 'Gulf of Oman'}</text>
${cities}
</svg>
</div>`;
}

function branchBlock(b, lang, level = 'h3') {
  const c = C[lang];
  const { branchDetails } = require('./shared');
  return `<article class="branch${b.main ? ' is-main' : ''}">
<div class="branch-head"><${level}>${esc(branchName(b, lang))}</${level}>${b.main ? `<span class="badge">${esc(c.ui.mainBranch)}</span>` : ''}</div>
${branchDetails(b, lang)}
<a class="text-link" href="${href('branch:' + b.slug, lang)}">${esc(lang === 'ar' ? 'صفحة ' + branchName(b, lang) : branchName(b, lang) + ' page')}</a>
</article>`;
}

function practiceList(lang) {
  const c = C[lang];
  return `<ul class="practice-list">${cfg.practiceAreas.map((p) => `<li class="practice-item">
<span class="icon-box">${icon(p.icon, 26)}</span>
<h3><a href="${href('service:' + p.slug, lang)}">${esc(tr(p.name, lang))}</a></h3>
<p>${esc(c.practiceSummaries[p.slug])}</p>
</li>`).join('')}</ul>`;
}

function build(lang) {
  const c = C[lang];
  const h = c.home;
  const hq = cfg.branches.find((b) => b.main) || cfg.branches[0];
  const others = cfg.branches.map((b) => tr(b.city, lang)).join(lang === 'ar' ? '، ' : ', ');

  const body = `
<section class="hero" aria-labelledby="hero-title">
<div class="wrap hero-grid">
<div class="hero-text">
<h1 id="hero-title">${esc(h.h1)}</h1>
<p class="hero-lead">${fillHtml(h.lead, lang)}</p>
<div class="hero-actions">
<a class="btn btn-gold" href="${href('booking', lang)}">${icon('calendar')}${esc(c.ui.book)}</a>
<a class="btn btn-line" href="${telHref(cfg.phones.main)}">${icon('phone')}<span>${esc(c.ui.call)} <span class="ltr">${esc(cfg.phones.main)}</span></span></a>
</div>
<ul class="hero-meta">
<li>${icon('phone')}<span>${phoneLinks(lang)}</span></li>
<li>${icon('mail')}<a href="mailto:${cfg.emails.main}"><span class="ltr">${esc(cfg.emails.main)}</span></a></li>
<li>${icon('pin')}<span>${esc(cfg.branches.map((b) => tr(b.city, lang)).join(lang === 'ar' ? '، ' : ', '))}</span></li>
</ul>
</div>
${heroMap(lang)}
</div>
</section>

<section class="section" aria-labelledby="services-title">
<div class="wrap">
<div class="section-head section-head-row">
<div><h2 id="services-title">${esc(h.servicesTitle)}</h2><p>${esc(h.servicesIntro)}</p></div>
<a class="text-link" href="${href('services', lang)}">${esc(h.servicesAll)}</a>
</div>
${practiceList(lang)}
</div>
</section>

<section class="section section-paper" aria-labelledby="about-title">
<div class="wrap about-grid">
<div class="about-text">
<div class="section-head"><h2 id="about-title">${esc(h.aboutTitle)}</h2></div>
<p>${fillHtml(h.aboutText, lang)}</p>
<a class="text-link" href="${href('about', lang)}">${esc(h.aboutMore)}</a>
</div>
<div class="facts">
<h3>${esc(h.factsTitle)}</h3>
<dl>
<div><dt>${esc(h.facts.hq)}</dt><dd>${esc(tr(hq.wilayat, lang))}</dd></div>
<div><dt>${esc(h.facts.branches)}</dt><dd>${esc(others)}</dd></div>
<div><dt>${esc(h.facts.founded)}</dt><dd>${esc(tr(cfg.firm.foundedYear, lang))}</dd></div>
<div><dt>${esc(h.facts.experience)}</dt><dd>${fillHtml(h.facts.experienceValue, lang)}</dd></div>
<div><dt>${esc(h.facts.languages)}</dt><dd>${esc(tr(cfg.firm.languages, lang))}</dd></div>
</dl>
</div>
</div>
</section>

<section class="section" aria-labelledby="steps-title">
<div class="wrap">
<div class="section-head"><h2 id="steps-title">${esc(h.stepsTitle)}</h2></div>
<ol class="steps">${h.steps.map((s, i) => `<li class="step"><span class="step-num" aria-hidden="true">${i + 1}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol>
</div>
</section>

<section class="section section-paper" id="branches" aria-labelledby="branches-title">
<div class="wrap">
<div class="section-head"><h2 id="branches-title">${esc(h.branchesTitle)}</h2><p>${esc(h.branchesIntro)}</p></div>
<div class="branch-grid">${cfg.branches.map((b) => branchBlock(b, lang)).join('')}</div>
</div>
</section>

<section class="cta-band" aria-labelledby="cta-title">
<div class="wrap cta-inner">
<div><h2 id="cta-title">${esc(h.ctaTitle)}</h2><p>${esc(h.ctaText)}</p></div>
<div class="cta-actions">
<a class="btn btn-gold" href="${href('booking', lang)}">${icon('calendar')}${esc(c.ui.book)}</a>
${[cfg.phones.main, cfg.phones.secondary].map((p) => `<a class="btn btn-line" href="${telHref(p)}">${icon('phone')}<span class="ltr">${esc(p)}</span></a>`).join('\n')}
</div>
</div>
</section>`;

  return {
    id: 'home',
    lang,
    path: href('home', lang),
    title: h.title,
    description: h.description,
    schema: schema.graph([
      schema.organization(lang),
      schema.website(lang),
      ...cfg.branches.map((b) => schema.legalService(b, lang)),
    ]),
    body,
  };
}

module.exports = { build, branchBlock, practiceList };
