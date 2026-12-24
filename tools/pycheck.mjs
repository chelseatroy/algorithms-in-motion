// Runs every Python cell on each chapter (exercises with their solutions) and reports the output.
// Usage: node tools/pycheck.mjs <chapter-slug>...   (with the site served on localhost:8765)
import { chromium } from 'playwright';
const chapters = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
for (const c of chapters) {
  await page.goto((process.env.BASE || 'http://localhost:8765/') + '#' + c, { waitUntil: 'networkidle' });
  await page.waitForSelector('.py .run');
  await page.$$eval('details', (ds) => ds.forEach((d) => { d.open = true; }));
  const cells = await page.$$('.py');
  for (let k = 0; k < cells.length; k++) {
    const cell = cells[k];
    const sol = await cell.$('.sol');
    if (sol) await sol.click();
    await (await cell.$('.run')).click();
    await page.waitForFunction((el) => /✓ ran|error/.test(el.querySelector('.state').textContent), cell, { timeout: 120000 });
    const title = await cell.$eval('.ttl', (e) => e.textContent);
    const state = await cell.$eval('.state', (e) => e.textContent);
    const out = await cell.$eval('.out', (e) => e.textContent);
    console.log(`--- ${c} [${k}] ${title}: ${state}\n${out.trim().split('\n').slice(-6).join('\n')}`);
  }
}
console.log(errors.length ? errors.join('\n') : 'no page errors');
await browser.close();
