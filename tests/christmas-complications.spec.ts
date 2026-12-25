import { expect, test } from '@playwright/test';

test('playful world complications, Chaos/Chill toggle, and boost/bounce visuals', async ({ page }) => {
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
  await page.waitForTimeout(1400);

  // Confirm Chaos pill renders & toggles smoothly!
  const chaosBtn = page.locator('.cv-chaos-pill');
  await expect(chaosBtn).toBeVisible();
  await expect(chaosBtn).toContainText('Chaos ON');
  await page.screenshot({ path: 'test-results/chaos-plaza.png' });

  await chaosBtn.click();
  await expect(chaosBtn).toContainText('Chill');
  await chaosBtn.click();
  await expect(chaosBtn).toContainText('Chaos ON');

  // Visit Workshop straight north to see Candy-Cane Sweeper Gate + Boost Pad + Trampoline!
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Santa's Workshop/ }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/chaos-workshop.png' });

  expect(errors).toEqual([]);
});
