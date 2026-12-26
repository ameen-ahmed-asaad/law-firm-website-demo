// يولّد ملفات الشعار الرسمية في مجلد brand/ (SVG + PNG شفاف + شعار مع الاسم)
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { chromium } = require('playwright');
const { LOGO } = require('../lib/icons');
const cfg = require('../site.config');
const OUT = path.join(__dirname, '../brand');
fs.mkdirSync(OUT, { recursive: true });

// الألوان: main = الحروف، l = حرف L
const VARIANTS = {
  'logo-blue': { main: '#3F4C9A', l: '#7883BF' },   // ألوان الشعار الأصلي في الورق الرسمي
  'logo-navy': { main: '#0F2340', l: '#C5A46D' },   // ألوان الموقع
  'logo-white': { main: '#FFFFFF', l: '#C5A46D' },  // للخلفيات الداكنة
};
const markSvg = ({ main, l }, w = 600) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(w * 270 / 600)}" viewBox="0 0 600 270"><path fill="${main}" d="${LOGO.main}"/><path fill="none" stroke="${main}" stroke-width="7" d="${LOGO.arcs}"/><path fill="${l}" d="${LOGO.l}"/></svg>`;

(async () => {
  for (const [name, c] of Object.entries(VARIANTS)) {
    const svg = markSvg(c);
    fs.writeFileSync(path.join(OUT, name + '.svg'), svg);
    await sharp(Buffer.from(markSvg(c, 2400)), { density: 300 }).resize(2400).png().toFile(path.join(OUT, name + '.png'));
  }

  // شعار مع الاسم (عربي + إنجليزي) — أفقي
  const fonts = path.join(__dirname, '../src/static/assets/fonts');
  const lockup = (bg, c, sub) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:P;font-weight:600;src:url(file://${fonts}/plex-arabic-arabic-600.woff2)}
@font-face{font-family:P;font-weight:400;src:url(file://${fonts}/plex-arabic-latin-400.woff2);unicode-range:U+0000-00FF}
@font-face{font-family:P;font-weight:600;src:url(file://${fonts}/plex-arabic-latin-600.woff2);unicode-range:U+0000-00FF}
html,body{margin:0;background:${bg}}
.box{display:inline-flex;align-items:center;gap:56px;padding:70px 90px;font-family:P}
.t h1{margin:0;font-size:64px;font-weight:600;color:${c.main};line-height:1.25}
.t .en{direction:ltr;text-align:right;font-size:34px;font-weight:400;color:${sub};margin-top:10px;letter-spacing:.3px}
.bar{width:3px;align-self:stretch;background:${c.l}}
</style></head><body><div class="box" id="b"><div class="t"><h1>${cfg.firm.name.ar}</h1><div class="en">${cfg.firm.name.en}</div></div><div class="bar"></div>${markSvg(c, 380)}</div></body></html>`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 2000, height: 600 }, deviceScaleFactor: 2 });
  const shots = [
    ['logo-with-name-blue.png', 'transparent', VARIANTS['logo-blue'], '#5A6194'],
    ['logo-with-name-navy.png', 'transparent', VARIANTS['logo-navy'], '#4A5A75'],
    ['logo-with-name-white.png', '#0F2340', VARIANTS['logo-white'], '#C2CBDA'],
  ];
  for (const [file, bg, c, sub] of shots) {
    const tmp = path.join(require('os').tmpdir(), 'lockup.html');
    fs.writeFileSync(tmp, lockup(bg, c, sub));
    await page.goto('file://' + tmp);
    await page.evaluate(async () => { await document.fonts.load('400 34px P', 'Dr'); await document.fonts.load('600 64px P', 'مكتب'); await document.fonts.ready; });
    await page.waitForTimeout(300);
    await page.locator('#b').screenshot({ path: path.join(OUT, file), omitBackground: bg === 'transparent' });
  }
  await browser.close();
  console.log('logo files:', fs.readdirSync(OUT).join(', '));
})();
