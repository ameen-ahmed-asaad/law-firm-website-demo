// يولّد الأيقونات (favicon / apple-touch / manifest) من الشعار الرسمي
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { LOGO } = require('../lib/icons');
const S = path.join(__dirname, '../src/static');
// pad = نسبة الهامش حول الشعار داخل المربع
const svg = (rx, pad) => {
  const w = 64 - pad * 2, scale = w / 600, h = 270 * scale, y = (64 - h) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="#0F2340"/><g transform="translate(${pad} ${y}) scale(${scale})"><path fill="#fff" d="${LOGO.main}"/><path fill="none" stroke="#fff" stroke-width="9" d="${LOGO.arcs}"/><path fill="#C5A46D" d="${LOGO.l}"/></g></svg>`;
};
fs.writeFileSync(path.join(S, 'favicon.svg'), svg(12, 4));
(async () => {
  const png = (s, size) => sharp(Buffer.from(s), { density: 600 }).resize(size, size).png().toBuffer();
  fs.writeFileSync(path.join(S, 'apple-touch-icon.png'), await png(svg(0, 9), 180));
  fs.writeFileSync(path.join(S, 'icon-192.png'), await png(svg(0, 7), 192));
  fs.writeFileSync(path.join(S, 'icon-512.png'), await png(svg(0, 7), 512));
  fs.writeFileSync(path.join(S, 'icon-maskable-512.png'), await png(svg(0, 13), 512));
  // أيقونة بمضاعفات 48 بكسل (يفضّلها Google لعرض الشعار بجانب نتائج البحث)
  fs.writeFileSync(path.join(S, 'favicon-96.png'), await png(svg(12, 4), 96));
  const p48 = await png(svg(10, 3), 48);
  const p32 = await png(svg(10, 2), 32);
  const p16 = await png(svg(8, 1), 16);
  const imgs = [[16, p16], [32, p32], [48, p48]];
  const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(imgs.length, 4);
  let offset = 6 + 16 * imgs.length; const dirs = [];
  for (const [sz, buf] of imgs) {
    const d = Buffer.alloc(16); d.writeUInt8(sz, 0); d.writeUInt8(sz, 1);
    d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(buf.length, 8); d.writeUInt32LE(offset, 12);
    offset += buf.length; dirs.push(d);
  }
  fs.writeFileSync(path.join(S, 'favicon.ico'), Buffer.concat([header, ...dirs, ...imgs.map((x) => x[1])]));
  console.log('icons done');
})();
