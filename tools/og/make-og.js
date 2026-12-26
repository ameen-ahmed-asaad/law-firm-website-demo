// يولّد صورة المشاركة og-image.jpg بمقاس 1200×630
const path = require('path'); const fs = require('fs');
const { chromium } = require('playwright');
const sharp = require('sharp');
const map = require('../../lib/map-paths.json');
const { logo } = require('../../lib/icons');
(async () => {
  const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.join(__dirname, 'og.html'));
  const svg = `<svg viewBox="${map.viewBox}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fh" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".85" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="fv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".2" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mh" maskUnits="userSpaceOnUse" x="0" y="0" width="${map.W}" height="${map.H}"><rect width="${map.W}" height="${map.H}" fill="url(#fh)"/></mask><mask id="mv" maskUnits="userSpaceOnUse" x="0" y="0" width="${map.W}" height="${map.H}"><rect width="${map.W}" height="${map.H}" fill="url(#fv)"/></mask></defs><g mask="url(#mv)"><g mask="url(#mh)"><path d="${map.other}" fill="#13294A"/><path d="${map.oman}" fill="#1E3C69"/><path d="${map.border}" fill="none" stroke="#6F80A0" stroke-width="1.2" stroke-dasharray="5 6"/><path d="${map.coast}" fill="none" stroke="#C5A46D" stroke-width="2.4"/></g></g>${Object.values(map.cities).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="#C5A46D"/>${i === 0 ? `<circle cx="${x}" cy="${y}" r="19" fill="none" stroke="#C5A46D" stroke-width="1.6"/>` : ''}`).join('')}</svg>`;
  await p.evaluate(([s, m]) => { document.getElementById('map').innerHTML = s; document.getElementById('mark').innerHTML = m; }, [svg, logo(170)]);
  await p.waitForTimeout(500);
  const png = await p.screenshot({ type: 'png' });
  await b.close();
  const out = path.join(__dirname, '../../src/static/assets/img/og-image.jpg');
  await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  console.log('og done', fs.statSync(out).size);
})();
