import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.js';

// Spec files load before the web server builds dist, so the page list comes from public/.
const urls = [...readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1]);

for (const url of urls) {
  const path = new URL(url).pathname;

  test(`${path} renders`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'networkidle' });
    expect(response.status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    await expect(page.locator('h1')).toHaveCount(1);
    // On a phone innerWidth grows to fit wide content, so only clientWidth shows the overflow.
    const width = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, screen: document.documentElement.clientWidth }));
    expect(width.page).toBeLessThanOrEqual(width.screen);
  });
}

test('every page has its own title', async ({ request }) => {
  const titles = new Set();
  for (const url of urls) {
    const html = await (await request.get(new URL(url).pathname)).text();
    titles.add(html.match(/<title>([^<]*)<\/title>/)?.[1]);
  }
  expect(titles.size).toBe(urls.length);
});
