// Screenshots a prediction card after locking in a guess. Usage: node tools/reveal.mjs <url> <card-index> <out.png>
import { chromium } from 'playwright';
const [url, idx, out] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(url, { waitUntil: 'networkidle' });
const card = (await page.$$('.predict'))[+idx];
await (await card.$('textarea')).fill('a million?');
await (await card.$('.lock')).click();
await page.waitForTimeout(500);
await card.scrollIntoViewIfNeeded();
await card.screenshot({ path: out });
await browser.close();
