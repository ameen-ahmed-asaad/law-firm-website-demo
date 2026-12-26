// بيانات Schema.org بصيغة JSON-LD
const { cfg, tr, isPH, abs, href, branchPhone, branchEmail } = require('./util');

const openingHours = () => cfg.hours.periods.map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: cfg.hours.days, opens, closes }));

const orgId = abs('/#organization');
// كل الأسماء البديلة (اسم اللغة الأخرى + التهجئات التي يبحث بها الناس)
const altNames = (lang) => [tr(cfg.firm.name, lang === 'ar' ? 'en' : 'ar'), tr(cfg.firm.shortName, lang), ...(cfg.firm.alternateNames || [])]
  .filter((n, i, a) => n && n !== tr(cfg.firm.name, lang) && a.indexOf(n) === i);
const practiceNames = (lang) => cfg.practiceAreas.map((p) => tr(p.name, lang));
const geo = (b) => (b.geo ? { '@type': 'GeoCoordinates', latitude: b.geo[0], longitude: b.geo[1] } : undefined);
const clean = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === '' || v == null || (Array.isArray(v) && !v.length) ? undefined : v)));

function postalAddress(b, lang) {
  return {
    '@type': 'PostalAddress',
    streetAddress: !isPH(b.street) ? tr(b.street, lang) : undefined,
    addressLocality: !isPH(b.locality) ? tr(b.locality, lang) : undefined,
    addressRegion: tr(b.governorate, lang),
    postalCode: b.postal ? b.postal.code : undefined,
    postOfficeBoxNumber: b.postal ? b.postal.box : undefined,
    addressCountry: 'OM',
  };
}

function organization(lang) {
  const hq = cfg.branches.find((b) => b.main) || cfg.branches[0];
  return clean({
    '@type': 'Organization',
    '@id': orgId,
    name: tr(cfg.firm.name, lang),
    alternateName: altNames(lang),
    url: abs(href('home', lang)),
    logo: { '@type': 'ImageObject', url: abs('/icon-512.png'), width: 512, height: 512 },
    image: abs('/assets/img/og-image.jpg'),
    telephone: cfg.phones.main,
    email: cfg.emails.main,
    foundingDate: !isPH(cfg.firm.foundedYear) ? String(tr(cfg.firm.foundedYear, lang)) : undefined,
    address: postalAddress(hq, lang),
    areaServed: { '@type': 'Country', name: lang === 'ar' ? 'سلطنة عُمان' : 'Oman' },
    knowsAbout: practiceNames(lang),
    knowsLanguage: ['ar', 'en'],
    contactPoint: [
      { '@type': 'ContactPoint', telephone: cfg.phones.main, email: cfg.emails.main, contactType: 'customer service', areaServed: 'OM', availableLanguage: ['ar', 'en'] },
      { '@type': 'ContactPoint', telephone: cfg.phones.secondary, email: cfg.emails.secondary, contactType: 'customer service', areaServed: 'OM', availableLanguage: ['ar', 'en'] },
    ],
    sameAs: cfg.social,
    subOrganization: cfg.branches.map((b) => ({ '@id': abs(href('branch:' + b.slug, lang)) + '#legalservice' })),
  });
}

function legalService(b, lang) {
  const url = abs(href('branch:' + b.slug, lang));
  return clean({
    '@type': 'LegalService',
    '@id': url + '#legalservice',
    name: tr(cfg.firm.name, lang),
    alternateName: altNames(lang),
    url,
    telephone: branchPhone(b),
    email: branchEmail(b),
    image: abs('/assets/img/og-image.jpg'),
    address: postalAddress(b, lang),
    geo: geo(b),
    areaServed: { '@type': 'AdministrativeArea', name: tr(b.governorate, lang) },
    hasMap: [b.mapsUrl, b.mapsCid ? `https://maps.google.com/?cid=${b.mapsCid}` : null].filter(Boolean),
    knowsAbout: practiceNames(lang),
    logo: abs('/icon-512.png'),
    openingHoursSpecification: openingHours(),
    parentOrganization: { '@id': orgId },
    knowsLanguage: ['ar', 'en'],
  });
}

function website(lang) {
  return {
    '@type': 'WebSite',
    '@id': abs(href('home', lang)) + '#website',
    url: abs(href('home', lang)),
    name: tr(cfg.firm.name, lang),
    alternateName: altNames(lang),
    inLanguage: lang,
    publisher: { '@id': orgId },
  };
}

function breadcrumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

function faqPage(list) {
  return {
    '@type': 'FAQPage',
    mainEntity: list.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })),
  };
}

function graph(nodes) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

function person(m, lang) {
  return {
    '@type': 'Person',
    name: tr(m.name, lang),
    jobTitle: tr(m.role, lang),
    worksFor: { '@id': orgId },
    knowsLanguage: m.languages ? ['ar', 'en'] : undefined,
  };
}

module.exports = { organization, legalService, website, breadcrumbs, faqPage, graph, person };
