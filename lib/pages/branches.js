const { cfg, esc, tr, href, branchName, branchPhone } = require('../util');
const schema = require('../schema');
const { P, C, crumbsData, bookBox, branchLinksBox, branchDetails, innerPage } = require('./shared');
const { icon } = require('../icons');

function branchPage(b, lang) {
  const t = P[lang].branches;
  const s = t[b.slug];
  const id = 'branch:' + b.slug;
  const crumbs = crumbsData(lang, [{ name: C[lang].ui.branches, path: href('contact', lang) + '#branches' }, { name: branchName(b, lang), id }]);
  const main = `<div class="prose">
<h2>${esc(s.aboutTitle)}</h2>
${s.about.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<h2>${esc(s.areaTitle)}</h2>
<p>${esc(s.area)}</p>
</div>
<section class="branch-details${b.main ? ' is-main' : ''}" aria-labelledby="details-title">
<div class="branch-head"><h2 id="details-title">${esc(t.detailsTitle)}</h2>${b.main ? `<span class="badge">${esc(C[lang].ui.mainBranch)}</span>` : ''}</div>
${branchDetails(b, lang)}
<a class="btn btn-navy" href="${href('booking', lang)}?branch=${b.slug}">${icon('calendar')}${esc(t.bookHere)}</a>
</section>
<div class="prose">
<h2>${esc(C[lang].home.servicesTitle)}</h2>
<ul class="area-links">${cfg.practiceAreas.map((p) => `<li><a href="${href('service:' + p.slug, lang)}">${esc(tr(p.name, lang))}</a></li>`).join('')}</ul>
<h2>${esc(t.visitTitle)}</h2>
<ol class="num-list">${t.visit.map((v) => `<li>${esc(v)}</li>`).join('')}</ol>
</div>`;
  return innerPage({
    lang, id, title: s.title, description: s.description, crumbs, h1: s.h1, lead: s.lead,
    main, aside: bookBox(lang, { branch: b.slug }) + branchLinksBox(lang, b.slug, P[lang].common.otherBranches),
    schemaNodes: [schema.legalService(b, lang)],
  });
}

function build(lang) {
  return cfg.branches.map((b) => branchPage(b, lang));
}

module.exports = { build };
