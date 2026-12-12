import { test, expect } from './fixtures.js';

test('the footer keeps the build year when the visitor is already in the next year', async ({ page }) => {
  const buildYear = new Date().getFullYear();
  await page.clock.setFixedTime(new Date(buildYear + 1, 0, 1));
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('footer')).toContainText(`© ${buildYear} Modroll Studio`);
});
