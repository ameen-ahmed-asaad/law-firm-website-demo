const { cfg, esc, tr, href, abs } = require('../util');
const { P, S, C, crumbsData, bookBox, branchLinksBox, areasBox, prose, innerPage, ctaBand } = require('./shared');
const { practiceList } = require('./home');

function indexPage(lang) {
  const s = S[lang].index;
  const crumbs = crumbsData(lang, [{ name: s.h1, id: 'services' }]);
  const main = `${practiceList(lang).replace('class="practice-list"', 'class="practice-list practice-list-1"').replace(/<h3>/g, '<h2 class="h3">').replace(/<\/h3>/g, '</h2>')}
<div class="prose block-gap">
<h2>${esc(s.approachTitle)}</h2>
${s.approach.map((t) => `<p>${esc(t)}</p>`).join('')}
</div>`;
  return innerPage({
    lang, id: 'services', title: s.title, description: s.description, crumbs, h1: s.h1, lead: s.lead,
    main, aside: bookBox(lang) + branchLinksBox(lang),
    after: ctaBand(lang),
  });
}

function servicePage(p, lang) {
  const s = S[lang][p.slug];
  const id = 'service:' + p.slug;
  const crumbs = crumbsData(lang, [{ name: S[lang].index.h1, id: 'services' }, { name: tr(p.name, lang), id }]);
  const links = cfg.branches.map((b) => `<a href="${href('branch:' + b.slug, lang)}">${esc(tr(b.city, lang))}</a>`);
  const join = lang === 'ar'
    ? links.slice(0, -1).join('، ') + ' و' + links[links.length - 1]
    : links.slice(0, -1).join(', ') + ' and ' + links[links.length - 1];
  const branchesLine = lang === 'ar'
    ? `نقدّم الاستشارة في ${esc(tr(p.name, lang))} في فروعنا في ${join}. <a href="${href('booking', lang)}?type=${p.slug}">احجز موعدك</a> في الفرع الأقرب إليك.`
    : `We advise on ${esc(tr(p.name, lang).toLowerCase())} at our branches in ${join}. <a href="${href('booking', lang)}?type=${p.slug}">Book your appointment</a> at the branch nearest to you.`;
  const main = `<div class="prose">
<p class="lead-text">${esc(s.lead)}</p>
${prose(s.sections)}
<h2>${lang === 'ar' ? 'الفروع وحجز الاستشارة' : 'Branches and booking'}</h2>
<p>${branchesLine}</p>
</div>`;
  const service = {
    '@type': 'Service',
    '@id': abs(href(id, lang)) + '#service',
    name: tr(p.name, lang),
    serviceType: tr(p.name, lang),
    description: s.description,
    url: abs(href(id, lang)),
    provider: { '@id': abs('/#organization') },
    areaServed: { '@type': 'Country', name: lang === 'ar' ? 'سلطنة عُمان' : 'Oman' },
  };
  return innerPage({
    lang, id, title: s.title, description: s.description, crumbs, h1: s.h1, lead: null,
    main, aside: bookBox(lang, { type: p.slug, title: P[lang].common.bookIn }) + branchLinksBox(lang) + areasBox(lang, p.slug),
    schemaNodes: [service],
  });
}

function build(lang) {
  return [indexPage(lang), ...cfg.practiceAreas.map((p) => servicePage(p, lang))];
}

module.exports = { build };
