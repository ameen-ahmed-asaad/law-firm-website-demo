const { cfg, esc, tr, isPH, telHref, href, abs, phonesList, branchName, waHref, fillText, fillHtml } = require('../util');
const schema = require('../schema');
const { icon, whatsapp } = require('../icons');
const { P, C, crumbsData, bookBox, branchLinksBox, areasBox, prose, innerPage, ctaBand } = require('./shared');
const { branchBlock } = require('./home');

// ===== من نحن =====
function about(lang) {
  const a = P[lang].about;
  const h = C[lang].home;
  const hq = cfg.branches.find((b) => b.main) || cfg.branches[0];
  const others = cfg.branches.map((b) => tr(b.city, lang)).join(lang === 'ar' ? '، ' : ', ');
  const crumbs = crumbsData(lang, [{ name: C[lang].nav.find((n) => n.id === 'about').label, id: 'about' }]);
  const main = `<div class="prose">
<h2>${esc(a.introTitle)}</h2>
${isPH(cfg.firm.about) ? '' : cfg.firm.about[lang].map((t) => `<p>${fillHtml(t, lang)}</p>`).join('\n')}
<p>${fillHtml(a.intro, lang)}</p>
<h2>${esc(a.principlesTitle)}</h2>
</div>
<ul class="principles">${a.principles.map((p) => `<li><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></li>`).join('')}</ul>
<div class="facts facts-wide">
<h2 class="h3">${esc(a.factsTitle)}</h2>
<dl>
<div><dt>${esc(h.facts.hq)}</dt><dd>${esc(tr(hq.wilayat, lang))}</dd></div>
<div><dt>${esc(h.facts.branches)}</dt><dd>${esc(others)}</dd></div>
<div><dt>${esc(h.facts.founded)}</dt><dd>${esc(tr(cfg.firm.foundedYear, lang))}</dd></div>
<div><dt>${esc(h.facts.experience)}</dt><dd>${fillHtml(h.facts.experienceValue, lang)}</dd></div>
<div><dt>${esc(h.facts.languages)}</dt><dd>${esc(tr(cfg.firm.languages, lang))}</dd></div>
</dl>
</div>
<div class="prose block-gap">
<h2>${esc(a.teamTitle)}</h2>
<p>${esc(a.teamText)} <a href="${href('team', lang)}">${esc(a.teamLink)}</a></p>
</div>`;
  return innerPage({ lang, id: 'about', title: a.title, description: a.description, crumbs, h1: a.h1, lead: a.lead, main, aside: bookBox(lang) + branchLinksBox(lang), after: ctaBand(lang) });
}

// ===== فريق العمل =====
function team(lang) {
  const t = P[lang].team;
  const crumbs = crumbsData(lang, [{ name: t.h1, id: 'team' }]);
  const members = cfg.team || [];
  const card = (m) => `<li class="member${m.featured ? ' is-featured' : ''}">
<h2 class="h3">${esc(tr(m.name, lang))}</h2>
<p class="role">${esc(tr(m.role, lang))}</p>
<dl class="member-dl">
<div><dt>${esc(t.qualifications)}</dt><dd><ul>${tr(m.qualifications, lang).map((q) => `<li>${esc(q)}</li>`).join('')}</ul></dd></div>
${m.since ? `<div><dt>${esc(t.experience)}</dt><dd>${esc(t.since)} ${m.since}${m.omanSince && m.omanSince !== m.since ? `<br><span class="ph">${esc(t.inOman)} ${m.omanSince}</span>` : ''}</dd></div>` : ''}
${m.otherExperience ? `<div><dt>${esc(t.otherExperience)}</dt><dd>${esc(tr(m.otherExperience, lang))}</dd></div>` : ''}
${m.branch && cfg.branches.find((b) => b.slug === m.branch) ? `<div><dt>${esc(t.branch)}</dt><dd><a href="${href('branch:' + m.branch, lang)}">${esc(branchName(cfg.branches.find((b) => b.slug === m.branch), lang))}</a></dd></div>` : ''}
${m.languages ? `<div><dt>${esc(t.languages)}</dt><dd>${esc(tr(cfg.firm.languages, lang))}</dd></div>` : ''}
</dl>
</li>`;
  const main = members.length
    ? `<ul class="team-grid">${members.map(card).join('')}</ul>`
    : `<div class="notice"><h2 class="h3">${esc(t.emptyTitle)}</h2><p>${esc(t.emptyText)} ${esc(tr(cfg.PH, lang))}</p></div>`;
  return innerPage({
    lang, id: 'team', title: t.title, description: t.description, crumbs, h1: t.h1, lead: t.lead, main, aside: null,
    after: ctaBand(lang),
    schemaNodes: members.map((m) => schema.person(m, lang)),
  });
}

// ===== تواصل معنا =====
function contact(lang) {
  const t = P[lang].contact;
  const crumbs = crumbsData(lang, [{ name: t.h1, id: 'contact' }]);
  const row = (ic, label, value, link, extra = '') => `<li>${ic}<span class="ch-label">${esc(label)}</span><a class="ch-value" href="${link}"${extra}>${value}</a></li>`;
  const main = `<h2 class="h-sec">${esc(t.channelsTitle)}</h2>
<ul class="channels">
${row(icon('phone'), t.mainPhone, `<span class="ltr">${esc(cfg.phones.main)}</span>`, telHref(cfg.phones.main))}
${row(icon('phone'), t.secondaryPhone, `<span class="ltr">${esc(cfg.phones.secondary)}</span>`, telHref(cfg.phones.secondary))}
${row(whatsapp(22), t.whatsapp, esc(t.whatsappAction), waHref(lang), ' target="_blank" rel="noopener"')}
${row(icon('mail'), t.mainEmail, `<span class="ltr">${esc(cfg.emails.main)}</span>`, 'mailto:' + cfg.emails.main)}
${row(icon('mail'), t.secondaryEmail, `<span class="ltr">${esc(cfg.emails.secondary)}</span>`, 'mailto:' + cfg.emails.secondary)}
</ul>
<h2 class="h-sec">${esc(t.hoursTitle)}</h2>
<p>${cfg.hours.lines[lang].map(esc).join('<br>')}</p>`;
  const after = `<section class="section section-paper" id="branches" aria-labelledby="branches-title">
<div class="wrap">
<div class="section-head"><h2 id="branches-title">${esc(C[lang].home.branchesTitle)}</h2><p>${esc(C[lang].home.branchesIntro)}</p></div>
<div class="branch-grid">${cfg.branches.map((b) => branchBlock(b, lang)).join('')}</div>
</div>
</section>`;
  return innerPage({
    lang, id: 'contact', title: t.title, description: t.description, crumbs, h1: t.h1, lead: t.lead,
    main, aside: bookBox(lang, { title: t.bookTitle }), after,
    schemaNodes: cfg.branches.map((b) => schema.legalService(b, lang)),
  });
}

// ===== حجز استشارة =====
function booking(lang) {
  const t = P[lang].booking;
  const f = t.fields;
  const e = t.errors;
  const crumbs = crumbsData(lang, [{ name: t.h1, id: 'booking' }]);
  const req = `<span class="req" aria-hidden="true">*</span>`;
  const to = cfg.bookingEmail;
  const arName = (o) => tr(o, 'ar');
  const main = `<form class="form" name="booking" method="POST" action="https://formsubmit.co/${esc(to)}" accept-charset="UTF-8" data-validate data-ajax="https://formsubmit.co/ajax/${esc(to)}" data-thanks="${href('thanks', lang)}" data-sending="${esc(f.sending)}" data-fail="${esc(fillText(e.send.replace('{phones}', phonesList().map((n) => `\u2066${n}\u2069`).join(lang === 'ar' ? ' أو ' : ' or ')), lang))}">
<input type="hidden" name="_subject" value="طلب حجز استشارة جديد من الموقع">
<input type="hidden" name="_template" value="table">
<input type="hidden" name="_next" value="${abs(href('thanks', lang))}">
<input type="hidden" name="لغة الطلب" value="${lang === 'ar' ? 'العربية' : 'الإنجليزية'}">
<p class="hp" aria-hidden="true"><label>${esc(f.honeypot)} <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></p>
<div class="field">
<label for="f-name">${esc(f.name)} ${req}</label>
<input id="f-name" name="الاسم" type="text" autocomplete="name" required minlength="3" maxlength="100" data-error="${esc(e.name)}" aria-describedby="f-name-err">
<p class="error" id="f-name-err" hidden></p>
</div>
<div class="field">
<label for="f-phone">${esc(f.phone)} ${req}</label>
<input id="f-phone" name="رقم الهاتف" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" required pattern="[+0-9 \\(\\)\\-]{8,20}" maxlength="20" data-error="${esc(e.phone)}" aria-describedby="f-phone-hint f-phone-err">
<p class="hint" id="f-phone-hint">${esc(f.phoneHint)}</p>
<p class="error" id="f-phone-err" hidden></p>
</div>
<div class="field">
<label for="f-email">${esc(f.email)}</label>
<input id="f-email" name="البريد الإلكتروني" type="email" dir="ltr" autocomplete="email" maxlength="120" data-error="${esc(e.email)}" aria-describedby="f-email-hint f-email-err">
<p class="hint" id="f-email-hint">${esc(f.emailHint)}</p>
<p class="error" id="f-email-err" hidden></p>
</div>
<div class="field-row">
<div class="field">
<label for="f-branch">${esc(f.branch)} ${req}</label>
<select id="f-branch" name="الفرع" required data-error="${esc(e.branch)}" aria-describedby="f-branch-err">
<option value="">${esc(f.branchPlaceholder)}</option>
${cfg.branches.map((b) => `<option value="${esc(branchName(b, 'ar'))}" data-slug="${b.slug}">${esc(branchName(b, lang))}</option>`).join('')}
</select>
<p class="error" id="f-branch-err" hidden></p>
</div>
<div class="field">
<label for="f-type">${esc(f.type)} ${req}</label>
<select id="f-type" name="نوع المسألة" required data-error="${esc(e.type)}" aria-describedby="f-type-err">
<option value="">${esc(f.typePlaceholder)}</option>
${cfg.practiceAreas.map((p) => `<option value="${esc(arName(p.name))}" data-slug="${p.slug}">${esc(tr(p.name, lang))}</option>`).join('')}
<option value="${esc(P.ar.booking.fields.typeOther)}">${esc(f.typeOther)}</option>
</select>
<p class="error" id="f-type-err" hidden></p>
</div>
</div>
<div class="field">
<label for="f-message">${esc(f.message)} ${req}</label>
<textarea id="f-message" name="وصف المسألة" rows="5" required minlength="10" maxlength="1500" data-error="${esc(e.message)}" aria-describedby="f-message-hint f-message-err"></textarea>
<p class="hint" id="f-message-hint">${esc(f.messageHint)}</p>
<p class="error" id="f-message-err" hidden></p>
</div>
<div class="field">
<label class="check"><input id="f-consent" type="checkbox" name="الموافقة على سياسة الخصوصية" value="نعم" required data-error="${esc(e.consent)}" aria-describedby="f-consent-err"><span>${esc(f.consent)} <a href="${href('privacy', lang)}">${esc(C[lang].ui.privacy)}</a>.</span></label>
<p class="error" id="f-consent-err" hidden></p>
</div>
<p class="form-note">${esc(t.note)}</p>
<p class="form-status" id="f-status" role="alert" tabindex="-1" hidden></p>
<button class="btn btn-navy btn-submit" type="submit">${esc(f.submit)}</button>
</form>`;
  const aside = `<div class="aside-box">
<h2>${esc(t.nextTitle)}</h2>
<ol class="num-list">${t.next.map((n) => `<li>${esc(n)}</li>`).join('')}</ol>
</div>
<div class="aside-box">
<h2>${esc(t.altTitle)}</h2>
<ul class="link-list">
${[cfg.phones.main, cfg.phones.secondary].map((p) => `<li><a href="${telHref(p)}"><span>${esc(C[lang].ui.phone)}</span><span class="ltr">${esc(p)}</span></a></li>`).join('\n')}
<li><a href="${waHref(lang)}" target="_blank" rel="noopener"><span>${esc(C[lang].ui.whatsapp)}</span><span class="ltr">${esc(cfg.phones.main)}</span></a></li>
<li><a href="mailto:${cfg.emails.main}"><span>${lang === 'ar' ? 'البريد' : 'Email'}</span><span class="ltr">${esc(cfg.emails.main)}</span></a></li>
</ul>
</div>`;
  return innerPage({ lang, id: 'booking', title: t.title, description: t.description, crumbs, h1: t.h1, lead: t.lead, main, aside });
}

function thanks(lang) {
  const t = P[lang].thanks;
  const main = `<div class="prose"><p><a class="btn btn-navy" href="${href('home', lang)}">${esc(t.back)}</a></p></div>`;
  return innerPage({ lang, id: 'thanks', title: t.title, description: t.description, crumbs: null, h1: t.h1, lead: t.lead, main, noindex: true });
}

// ===== الأسئلة الشائعة =====
function faq(lang) {
  const t = P[lang].faq;
  const crumbs = crumbsData(lang, [{ name: t.h1, id: 'faq' }]);
  const all = t.groups.flatMap((g) => g.items);
  const main = t.groups.map((g, gi) => `<section class="faq-group" aria-labelledby="faq-g${gi}">
<h2 id="faq-g${gi}">${esc(g.h)}</h2>
${g.items.map((it) => `<details class="qa"><summary><h3>${esc(it.q)}</h3>${icon('chevron', 22)}</summary><div class="qa-body"><p>${fillHtml(it.a, lang)}</p></div></details>`).join('\n')}
</section>`).join('\n');
  return innerPage({
    lang, id: 'faq', title: t.title, description: t.description, crumbs, h1: t.h1, lead: t.lead,
    main, aside: bookBox(lang) + branchLinksBox(lang),
    // الأسئلة التي تحتوي قيمة مؤقتة لا تدخل في Schema حتى تُستبدل
    schemaNodes: [schema.faqPage(all.map((it) => ({ q: it.q, a: fillText(it.a, lang) })).filter((it) => !/\[[^\]]+\]/.test(it.a)))],
  });
}

// ===== سياسة الخصوصية =====
function privacy(lang) {
  const t = P[lang].privacy;
  const crumbs = crumbsData(lang, [{ name: t.h1, id: 'privacy' }]);
  const sections = t.sections.map((s) => ({ h: s.h, p: s.p.map((x) => ({ __html: fillHtml(x, lang) })) }));
  const main = `<div class="prose">
<p class="meta">${esc(P[lang].common.lastUpdated)}: <time datetime="${t.updated}">${t.updated}</time></p>
${prose(sections)}
</div>`;
  return innerPage({ lang, id: 'privacy', title: t.title, description: t.description, crumbs, h1: t.h1, lead: t.lead, main });
}

// ===== 404 (ثنائية اللغة) =====
function notFound() {
  const ar = P.ar.notFound;
  const en = P.en.notFound;
  const links = (lang) => `<ul class="link-list nf-links">${['home', 'services', 'booking', 'contact'].map((id) => {
    const label = { home: C[lang].ui.breadcrumbHome, services: C[lang].home.servicesTitle, booking: C[lang].ui.book, contact: C[lang].nav.find((n) => n.id === 'contact').label }[id];
    return `<li><a href="${href(id, lang)}">${esc(label)}</a></li>`;
  }).join('')}</ul>`;
  const main = `<div class="nf-grid">
<div><p class="lead-text">${esc(ar.lead)}</p>${links('ar')}</div>
<div lang="en" dir="ltr"><h2>${esc(en.h1)}</h2><p>${esc(en.lead)}</p>${links('en')}</div>
</div>`;
  const page = innerPage({ lang: 'ar', id: 'notfound', path: '/404', title: ar.title, description: ar.lead, crumbs: null, h1: ar.h1, lead: null, main, noindex: true });
  page.file = '404.html';
  return page;
}

function build(lang) {
  const pages = [about(lang), team(lang), contact(lang), booking(lang), thanks(lang), faq(lang), privacy(lang)];
  if (lang === 'ar') pages.push(notFound());
  return pages;
}

module.exports = { build };
