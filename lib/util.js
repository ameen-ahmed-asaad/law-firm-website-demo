const cfg = require('../site.config');

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// يقرأ قيمة ثنائية اللغة {ar, en} أو نصاً عادياً
const tr = (v, lang) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v);

// هل القيمة مؤقتة؟ (فارغة أو بين أقواس مربعة)
const isPH = (v) => {
  if (v == null) return true;
  if (Array.isArray(v)) return !v.length || v.every(isPH);
  if (typeof v === 'object') return isPH(v.ar) && isPH(v.en);
  const s = String(v).trim();
  return !s || /^\[.*\]$/.test(s);
};

const telHref = (p) => 'tel:' + p.replace(/[^\d+]/g, '');
const abs = (path) => cfg.siteUrl + path;

// ===== Routing: رابط كل صفحة بكل لغة =====
const routes = {
  home: { ar: '/', en: '/en/' },
  about: { ar: '/about', en: '/en/about' },
  services: { ar: '/services', en: '/en/services' },
  team: { ar: '/team', en: '/en/team' },
  booking: { ar: '/booking', en: '/en/booking' },
  contact: { ar: '/contact', en: '/en/contact' },
  faq: { ar: '/faq', en: '/en/faq' },
  privacy: { ar: '/privacy', en: '/en/privacy' },
  thanks: { ar: '/booking-thanks', en: '/en/booking-thanks' },
};
cfg.practiceAreas.forEach((p) => {
  routes['service:' + p.slug] = { ar: '/services/' + p.slug, en: '/en/services/' + p.slug };
});
cfg.branches.forEach((b) => {
  routes['branch:' + b.slug] = { ar: '/' + b.slug, en: '/en/' + b.slug };
});
const href = (id, lang) => {
  if (!routes[id]) throw new Error('Unknown route ' + id);
  return routes[id][lang];
};

// مسار الملف الناتج لكل رابط (روابط نظيفة على Netlify: /about ← about.html)
const fileFor = (path) => {
  if (path.endsWith('/')) return path.slice(1) + 'index.html';
  return path.slice(1) + '.html';
};

// ===== بيانات الاتصال الموحّدة (NAP) =====
const branchPhones = (b) => (b.phones && b.phones.length ? b.phones : [cfg.phones.main]);
const branchPhone = (b) => branchPhones(b)[0];
const branchEmail = (b) => cfg.emails[b.email] || b.email || cfg.emails.main;
const sep = { ar: '، ', en: ', ' };
// سطر العنوان: نفس النص حرفياً في كل مكان
const addressLine = (b, lang) => [b.street, b.wilayat, b.governorate, cfg.firm.country]
  .filter((x) => !isPH(x)).map((x) => tr(x, lang)).join(sep[lang]);
const hoursLines = (lang) => cfg.hours.lines[lang];
const branchName = (b, lang) => (lang === 'ar' ? 'فرع ' + b.city.ar : b.city.en + ' Branch');

const waHref = (lang) => `https://wa.me/${cfg.whatsapp.number}?text=${encodeURIComponent(tr(cfg.whatsapp.message, lang))}`;

// الرقمان المعتمدان للتواصل (يظهران معاً في كل مكان)
const phonesList = () => [cfg.phones.main, cfg.phones.secondary].filter((p) => !isPH(p));
const orWord = (lang) => (lang === 'ar' ? ' أو ' : ' or ');
// روابط اتصال لكل الأرقام في سطر واحد
const phoneLinks = (lang, list = phonesList()) => list.map((p) => `<a href="${telHref(p)}"><span class="ltr">${esc(p)}</span></a>`).join(orWord(lang));

// استبدال الرموز {phone} {phones} {email} {hours} في النصوص
const tokens = (lang) => ({
  phone: cfg.phones.main,
  phones: phonesList().join(orWord(lang)),
  email: cfg.emails.main,
  hours: tr(cfg.hours.text, lang),
  founded: tr(cfg.firm.foundedYear, lang),
  years: isPH(cfg.firm.foundedYear) ? tr(cfg.PH, lang) : String(new Date().getFullYear() - Number(cfg.firm.foundedYear)),
  languages: tr(cfg.firm.languages, lang),
});
const TOK = /\{(phones|phone|email|hours|founded|years|languages)\}/g;
const fillText = (text, lang) => String(text).replace(TOK, (_, k) => tokens(lang)[k]);
const fillHtml = (text, lang) => esc(text).replace(TOK, (_, k) => {
  const v = tokens(lang)[k];
  if (k === 'phones') return phoneLinks(lang);
  if (k === 'phone') return `<a href="${telHref(v)}"><span class="ltr">${esc(v)}</span></a>`;
  if (k === 'email') return `<a href="mailto:${esc(v)}"><span class="ltr">${esc(v)}</span></a>`;
  return esc(v);
});

module.exports = { phonesList, phoneLinks, fillText, fillHtml, cfg, esc, tr, isPH, telHref, abs, routes, href, fileFor, branchPhone, branchPhones, branchEmail, addressLine, hoursLines, branchName, waHref };
