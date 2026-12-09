import { chromium } from 'playwright';
const [url, sel, out, motion, wait] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: motion });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
const el = await p.$(sel); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(+wait);
await el.screenshot({ path: out }); console.log(errs.join('\n') || 'no errors'); await b.close();
