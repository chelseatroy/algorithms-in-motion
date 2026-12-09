// Checks that every walkthrough's Back / Next buttons stay put while stepping through it.
// Usage: node steady.mjs slug [slug...]   (BASE env var overrides http://localhost:8765/)
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:8765/';
const slugs = process.argv.slice(2);
const browser = await chromium.launch();
let bad = 0;
for (const width of [1280, 700]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  for (const slug of slugs) {
    await page.goto(`${BASE}#${slug}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    // Reveal every prediction card so walkthroughs inside them are measured too.
    for (const card of await page.$$('.predict')) {
      const ta = await card.$('textarea');
      if (ta) { await ta.fill('x'); await (await card.$('.lock')).click(); }
    }
    await page.waitForTimeout(400);
    const walks = await page.$$('.walk, .reel');
    for (const w of walks) {
      const name = await w.evaluate((e) => e.dataset.walk);
      const next = await w.$('[data-a=next]');
      if (!next) continue;
      const where = () => w.evaluate((e) => {
        const n = e.querySelector('[data-a=next]').getBoundingClientRect(), p = e.querySelector('[data-a=prev]').getBoundingClientRect(), h = e.getBoundingClientRect();
        return `${Math.round(n.top - h.top)},${Math.round(n.left - h.left)},${Math.round(p.left - h.left)}`;
      });
      const seen = new Set([await where()]);
      while (!(await next.isDisabled())) {
        await w.evaluate((e) => e.querySelector('[data-a=next]').click());
        seen.add(await where());
      }
      await w.evaluate((e) => e.querySelector('[data-a=play]').click());
      seen.add(await where());
      await w.evaluate((e) => e.querySelector('[data-a=play]').click());
      if (seen.size > 1) { bad++; console.log(`MOVES  ${width}px ${slug} ${name}: ${[...seen].join(' | ')}`); }
    }
    console.log(`${width}px ${slug}: ${walks.length} walkthroughs checked`);
  }
  await page.close();
}
await browser.close();
console.log(bad ? `${bad} walkthrough(s) move their buttons` : 'all buttons stay put');
process.exit(bad ? 1 : 0);
