// Loads a chapter, scrolls to its embedded page (data-embed), runs a click inside it, and screenshots it.
// Usage: node tools/embed-check.mjs URL out.png [width] [selector-to-click-inside-the-embed]
import { chromium } from 'playwright';
const [url, out, width = '1280', click] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: 1000 } });
const errs = [];
p.on('pageerror', (e) => errs.push('page: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
const host = await p.$('.embed');
await host.scrollIntoViewIfNeeded();
await p.waitForTimeout(1500);
const frame = await (await p.$('.embed-frame')).contentFrame();
if (click) { await (await frame.$(click)).click(); await p.waitForTimeout(5000); }
const [h, inner] = await p.$eval('.embed-frame', (f) => [f.style.height, f.contentDocument.documentElement.scrollHeight]);
console.log(`frame height ${h}, page inside ${inner}px`);
await host.screenshot({ path: out });
console.log(errs.join('\n') || 'no errors');
await b.close();
