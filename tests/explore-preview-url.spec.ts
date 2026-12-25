import { expect, test } from '@playwright/test';

test('Explore Worlds has /explore URL and matching Christmas Village preview', async ({ page }) => {
  test.setTimeout(65000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/favicon|fonts\.googleapis/i.test(txt)) errors.push(txt);
    }
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/explore');
  await expect(page.locator('.explore-canvas canvas')).toBeVisible({ timeout: 30000 });
  await expect(page).toHaveURL(/\/explore/);

  // Switch World style -> Christmas world: preview & card & URL must match!
  await page.getByLabel('World style').selectOption('christmas');
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible();
  await expect(page.locator('.explore-christmas-backdrop')).toBeVisible();
  await expect(page).toHaveURL(/\/explore\?style=christmas/);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/explore-christmas-preview.png' });

  // Switch World style -> Cyberpunk: card & URL update immediately!
  await page.getByLabel('World style').selectOption('cyberpunk');
  await expect(page.getByRole('heading', { name: 'Neon City' })).toBeVisible();
  await expect(page.locator('.explore-christmas-backdrop')).toHaveCount(0);
  await expect(page).toHaveURL(/\/explore\?style=cyberpunk/);
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/explore-cyberpunk-preview.png' });

  expect(errors).toEqual([]);
});
