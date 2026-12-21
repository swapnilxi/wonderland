import { expect, test } from '@playwright/test';

test('wardrobe switches characters cleanly and renders Cheeky Kid preview + world', async ({ page }) => {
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
  await page.goto('/world/christmas-village');
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible({ timeout: 25000 });
  await page.getByRole('button', { name: 'Enter this world' }).click();
  await expect(page.locator('.cv-canvas canvas')).toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(800);

  // Open Wardrobe and select Cheeky Kid
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).toBeVisible();
  const cheekyBtn = page.locator('.cv-preset-card', { hasText: 'Cheeky Kid' });
  await cheekyBtn.click();
  await expect(cheekyBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.cv-wardrobe-preview')).toContainText('Cheeky Kid');
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/wardrobe-cheeky-kid.png' });

  const saved1 = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-avatar') || '{}'));
  expect(saved1.preset).toBe('cheeky-kid');
  expect(saved1.outfit).toBe('#c82333');
  expect(saved1.hat).toBe('none');

  // Apply & Close -> orbit camera around front of Cheeky Kid in the village
  await page.getByRole('button', { name: /Apply & Play/ }).click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).not.toBeVisible();
  await page.mouse.move(640, 420);
  await page.mouse.down();
  await page.mouse.move(1260, 420, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/world-cheeky-kid.png' });

  // Switch back to Santa Claus to prove repeated character switching persists
  await page.getByTitle('Character Wardrobe').click();
  const santaBtn = page.locator('.cv-preset-card', { hasText: 'Santa Claus' });
  await santaBtn.click();
  await expect(santaBtn).toHaveAttribute('aria-pressed', 'true');
  const saved2 = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-avatar') || '{}'));
  expect(saved2.preset).toBe('santa');
  await page.getByRole('button', { name: /Apply & Play/ }).click();

  expect(errors).toEqual([]);
});
