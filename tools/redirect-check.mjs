// Usage: node tools/redirect-check.mjs <url>: prints where the page ends up and its first heading.
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(process.argv[2]);
await page.waitForTimeout(1500);
console.log(page.url(), '→', await page.textContent('h1'));
await browser.close();
