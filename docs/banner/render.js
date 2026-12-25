// banner.html → print files, 120×40 cm:
//   banner.pdf — vector text and QR codes (for the print shop);  banner.jpg — 7087×2362 px = 150 dpi
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const CM = [120, 40], DPI = 150, CSS_WIDTH = 3000; // the layout is 3000×1000 CSS px
const [W, H] = CM.map((cm) => Math.round((cm / 2.54) * DPI));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: CSS_WIDTH, height: 1000 }, deviceScaleFactor: W / CSS_WIDTH });
  await p.goto('file://' + path.join(__dirname, 'banner.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const jpg = await p.screenshot({ type: 'jpeg', quality: 95 });
  if (jpg.toString('latin1', 6, 10) !== 'JFIF') throw new Error('no JFIF header');
  jpg[13] = 1; jpg.writeUInt16BE(DPI, 14); jpg.writeUInt16BE(DPI, 16); // write the dpi into the file
  fs.writeFileSync(path.join(__dirname, 'banner.jpg'), jpg);
  await p.pdf({ path: path.join(__dirname, 'banner.pdf'), width: CM[0] * 10 + 'mm', height: CM[1] * 10 + 'mm', scale: (CM[0] / 2.54 * 96) / CSS_WIDTH, printBackground: true, pageRanges: '1' });
  await b.close();
  console.log(`need ${W}×${H}`);
})();
