// Usage: node tools/shoot.mjs <url> <out.png> [width] [steps-to-click] [theme]
import { chromium } from 'playwright';
const [url, out, width = '1280', clicks = '0', theme = 'light'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +width, height: 900 }, colorScheme: theme });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
for (let i = 0; i < +clicks; i++) {
  const b = await page.$((process.env.SEL || '.walk') + ' [data-a=next]');
  if (!b || await b.isDisabled()) break;
  await b.click();
  await page.waitForTimeout(80);
}
await page.waitForTimeout(700);
if (process.env.SEL) {
  const el = await page.$(process.env.SEL);
  await el.scrollIntoViewIfNeeded();
  await el.screenshot({ path: out });
} else await page.screenshot({ path: out, fullPage: !!process.env.FULL });
console.log(errors.length ? errors.join('\n') : 'no errors');
await browser.close();
