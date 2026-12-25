// banner.html → banner.pdf (vector text and QR codes, for the print shop) + banner.jpg (6000×2000)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 3000, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(__dirname, 'banner.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'banner.jpg'), type: 'jpeg', quality: 94 });
  await p.pdf({ path: path.join(__dirname, 'banner.pdf'), width: '3000px', height: '1000px', printBackground: true });
  await b.close();
})();
