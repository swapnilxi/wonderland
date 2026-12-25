import { expect, test } from '@playwright/test';

test('Merry Christmas in-world sky show via spawn beacon & Sky menu', async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/favicon|fonts\.googleapis/i.test(txt)) errors.push(txt);
    }
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/world/christmas-village');
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible({ timeout: 25000 });
  await page.getByRole('button', { name: 'Enter this world' }).click();
  await expect(page.locator('.cv-canvas canvas')).toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(1100);

  // 1) Opening spawn frame: wishing lantern beacon visible beside spawn!
  await page.screenshot({ path: 'test-results/merry-spawn.png' });

  // 2) Open Sky drawer & verify hero button
  await page.getByTitle('Time of Day, Weather & Cinematics').click();
  await expect(page.getByRole('heading', { name: /Sky, Weather & Cinematics/ })).toBeVisible();
  await page.screenshot({ path: 'test-results/merry-sky-menu.png' });

  // 3) Launch Merry Christmas sky show (same world, camera tilts up!)
  await page.getByRole('button', { name: /Show.*Merry Christmas.*Sky/i }).click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'test-results/merry-sky-show-mid.png' });

  // 4) Wait for show to hold fireworks & automatically glide back to normal camera!
  await page.waitForTimeout(7200);
  await page.screenshot({ path: 'test-results/merry-sky-returned.png' });

  expect(errors).toEqual([]);
});
