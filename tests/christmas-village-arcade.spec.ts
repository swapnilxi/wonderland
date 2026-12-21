import { expect, test } from '@playwright/test';

test('smoothed Obby v2, 3 new arcade games (Liminal, Train Defense, Arena), and 18 characters', async ({ page }) => {
  test.setTimeout(95000);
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

  // 1) Top bar stays cleanly on 1 row
  const tb = await page.locator('.cv-topbar').evaluate(el => ({
    h: el.getBoundingClientRect().height,
    overflow: el.scrollWidth > el.clientWidth + 2,
  }));
  expect(tb.overflow).toBe(false);
  expect(tb.h).toBeLessThanOrEqual(58);

  // 2) Open Games Arcade Hub
  await page.getByTitle('Games & Adventures Arcade').click();
  await expect(page.getByRole('heading', { name: /Wonderland Arcade/ })).toBeVisible();
  await expect(page.locator('.cv-arcade-card')).toHaveCount(4);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/arcade-hub.png' });

  // 3) Launch Polar Obby v2 & perform double-jump
  await page.locator('.cv-arcade-card', { hasText: 'Polar Obby' }).getByRole('button', { name: /Play Now/ }).click();
  await expect(page.locator('.cv-mission-card')).toContainText('Level 1 / 10');
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/obby-v2-start.png' });
  await page.keyboard.down('w');
  await page.keyboard.press(' ');
  await page.waitForTimeout(260);
  await page.keyboard.press(' ');
  await page.waitForTimeout(600);
  await page.keyboard.up('w');
  await page.screenshot({ path: 'test-results/obby-v2-jump.png' });

  // 4) Launch Backrooms Express (Liminal Train + Monsters + Boss)
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-arcade-card', { hasText: 'Backrooms Express' }).getByRole('button', { name: /Play Now/ }).click();
  await expect(page.locator('.cv-zone-badge')).toContainText('Backrooms Express');
  await page.keyboard.down('w');
  await page.keyboard.press(' ');
  await page.waitForTimeout(900);
  await page.keyboard.up('w');
  await page.screenshot({ path: 'test-results/arcade-liminal.png' });

  // 5) Launch Monster Train Defense (3-Lane Speeding Express)
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-arcade-card', { hasText: 'Monster Train Defense' }).getByRole('button', { name: /Play Now/ }).click();
  await expect(page.locator('.cv-zone-badge')).toContainText('Monster Train Defense');
  await page.keyboard.press('a');
  await page.keyboard.down('e');
  await page.waitForTimeout(1100);
  await page.keyboard.up('e');
  await page.screenshot({ path: 'test-results/arcade-train.png' });

  // 6) Launch Toybox Monster Arena
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-arcade-card', { hasText: 'Toybox Monster Arena' }).getByRole('button', { name: /Play Now/ }).click();
  await expect(page.locator('.cv-zone-badge')).toContainText('Toybox Monster Arena');
  await page.keyboard.down('e');
  await page.waitForTimeout(1200);
  await page.keyboard.up('e');
  await page.screenshot({ path: 'test-results/arcade-arena.png' });

  // Exit game & verify 18 characters in Wardrobe (6x3 balanced grid)
  await page.locator('.cv-pill-btn', { hasText: 'Exit Game' }).click();
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.locator('.cv-preset-card')).toHaveCount(18);
  await page.locator('.cv-preset-card', { hasText: 'Winter Wizard' }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/wardrobe-18-chars.png' });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-avatar') || '{}'));
  expect(saved.preset).toBe('wizard');

  expect(errors).toEqual([]);
});
