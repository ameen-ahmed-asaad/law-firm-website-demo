// أيقونات SVG بسيطة (خط 1.5) — تُدرج داخل الصفحات مباشرة
const wrap = (inner, size = 24, cls = 'icon') =>
  `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;

const paths = {
  commercial: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3 12.5h18"/><path d="M11 12.5v1.5h2v-1.5"/>',
  labor: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.5"/><path d="M10 3.5v2h4v-2"/><circle cx="12" cy="10.5" r="2.3"/><path d="M8.3 16.8a3.7 3.7 0 0 1 7.4 0"/>',
  family: '<circle cx="7.5" cy="7" r="2.5"/><circle cx="16.5" cy="7" r="2.5"/><circle cx="12" cy="13.2" r="1.8"/><path d="M3 19.5v-1A4.5 4.5 0 0 1 7.5 14"/><path d="M21 19.5v-1a4.5 4.5 0 0 0-4.5-4.5"/><path d="M9 20.5v-.5a3 3 0 0 1 6 0v.5"/>',
  realEstate: '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  criminal: '<path d="M12 3.5 19 6v5.2c0 4.3-2.9 7.9-7 9.3-4.1-1.4-7-5-7-9.3V6z"/><path d="M9 12h6"/>',
  arbitration: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 7v5m0 0-5.4 4.6M12 12l5.4 4.6"/>',
  contracts: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="M8.5 12.5h7M8.5 16h4.5"/>',
  company: '<path d="M4.5 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16"/><path d="M13.5 9H18a1 1 0 0 1 1 1v11"/><path d="M3 21h18"/><path d="M7.5 8h3M7.5 12h3M7.5 16h3M16 13h.01M16 17h.01"/>',
  phone: '<path d="M5 4h3l1.5 4-2 1.2a11 11 0 0 0 7.3 7.3L16 14.5l4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
};

function icon(name, size, cls) {
  return wrap(paths[name] || '', size, cls);
}

// شعار واتساب (Font Awesome Free, CC BY 4.0)
function whatsapp(size = 28) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true" focusable="false"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>`;
}

// شعار تجريبي
const LOGO = {
  // رمز محايد: مبنى بأعمدة
  main: 'M180 215h240v28H180zM205 118h34v88h-34zM283 118h34v88h-34zM361 118h34v88h-34z',
  arcs: 'M180 104h240',
  l: 'M300 27 432 91H168z',
};
function logo(width = 72, cls = 'logo') {
  const h = Math.round(width * 270 / 600);
  return `<svg class="${cls}" width="${width}" height="${h}" viewBox="0 0 600 270" aria-hidden="true" focusable="false"><path fill="currentColor" d="${LOGO.main}"/><path fill="none" stroke="currentColor" stroke-width="7" d="${LOGO.arcs}"/><path style="fill:var(--logo-l,currentColor)" d="${LOGO.l}"/></svg>`;
}

module.exports = { icon, whatsapp, logo, LOGO, paths };
