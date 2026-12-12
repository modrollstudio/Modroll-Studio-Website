import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.js';

const start = [...readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => new URL(match[1]).pathname);

test('every internal link and anchor resolves, and every page is in the sitemap', async ({ request, baseURL }) => {
  const responses = new Map();
  async function get(path) {
    if (!responses.has(path)) {
      const response = await request.get(path);
      const html = response.headers()['content-type']?.includes('text/html') ? await response.text() : null;
      responses.set(path, { status: response.status(), html });
    }
    return responses.get(path);
  }

  const queue = [...start, '/nope'];
  const crawled = new Set();
  const failures = [];
  while (queue.length) {
    const page = queue.shift();
    if (crawled.has(page)) continue;
    crawled.add(page);
    const { html } = await get(page);
    for (const [, value] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const link = value.replaceAll('&amp;', '&');
      if (!(link.startsWith('#') || (link.startsWith('/') && !link.startsWith('//')))) continue;
      const url = new URL(link, new URL(page, baseURL));
      if (url.pathname.startsWith('/api/')) continue;
      const target = await get(url.pathname + url.search);
      if (!link.startsWith('#') && target.status >= 400) {
        failures.push(`${page} → ${link}: status ${target.status}`);
        continue;
      }
      const id = decodeURIComponent(url.hash.slice(1));
      if (id && !target.html?.includes(` id="${id}"`)) failures.push(`${page} → ${link}: no element with id "${id}"`);
      if (target.html) queue.push(url.pathname);
    }
  }
  for (const page of crawled) {
    if (responses.get(page).status === 200 && !start.includes(page)) failures.push(`${page}: not in the sitemap`);
  }
  expect(failures).toEqual([]);
});
