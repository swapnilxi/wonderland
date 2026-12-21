import { expect, test } from '@playwright/test';

test('interactive shop worlds, upgraded wardrobe, and Mizuka 3D character', async ({ page }) => {
  test.setTimeout(105000);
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

  // 1) Upgraded Wardrobe + Mizuka live 3D preview
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).toBeVisible();
  await page.getByRole('button', { name: /Mizuka/ }).click();
  await page.getByRole('button', { name: /Frost/ }).first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'test-results/mizuka-wardrobe.png' });
  await page.getByRole('tab', { name: 'Magic' }).click();
  await expect(page.getByRole('button', { name: 'Frost Wings' })).toBeVisible();
  await page.getByRole('button', { name: /Apply/ }).click();
  await page.waitForTimeout(400);

  // 2) Open Games Hub -> Verify Playable Interactive Worlds launcher & open Cocoa Café
  await page.getByTitle('Games & Adventures Arcade').click();
  await expect(page.getByText('Playable Interactive Worlds')).toBeVisible();
  await page.locator('.cv-world-launch-grid button', { hasText: 'Hot Cocoa Café' }).click();
  await expect(page.locator('.cv-shop-dock')).toContainText('Barista Cocoa Crafter');
  await page.getByRole('button', { name: 'Whipped Cream' }).click();
  await page.getByRole('button', { name: 'Candy Cane' }).click();
  await page.getByRole('button', { name: /Peppermint Mocha/ }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/shop-cocoa.png' });
  await page.getByRole('button', { name: 'Exit Café' }).click();

  // 3) Gingerbread Bakery
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-world-launch-grid button', { hasText: 'Gingerbread Bakery' }).click();
  await expect(page.locator('.cv-shop-dock')).toContainText('Cookie Decorator');
  await page.getByRole('button', { name: 'Gumdrops' }).click();
  await page.getByRole('button', { name: 'Buttons' }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/shop-ginger.png' });
  await page.getByRole('button', { name: 'Exit Bakery' }).click();

  // 4) Winter Boutique
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-world-launch-grid button', { hasText: 'Winter Boutique' }).click();
  await expect(page.locator('.cv-shop-dock')).toContainText('Elf Knitwear');
  await page.getByRole('button', { name: 'Aurora Weave' }).click();
  await page.getByRole('button', { name: 'Sparkle Trim' }).click();
  await page.getByRole('button', { name: /Weave Row/ }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/shop-scarf.png' });
  await page.getByRole('button', { name: 'Exit Boutique' }).click();

  // 5) Bell Music Studio
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-world-launch-grid button', { hasText: 'Bell Music Studio' }).click();
  await expect(page.locator('.cv-shop-dock')).toContainText('Jingle Bells');
  await page.getByRole('button', { name: /3: E/ }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/shop-bells.png' });
  await page.getByRole('button', { name: 'Exit Studio' }).click();

  expect(errors).toEqual([]);
});
