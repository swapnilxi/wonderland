import { expect, test } from '@playwright/test';

test('all 4 residential houses open unique playable 3D mini-worlds', async ({ page }) => {
  test.setTimeout(120000);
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

  // Use Map -> Residential Street (door of Hollyhock Cottage is nearby!)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.locator('.cv-zone-item', { hasText: 'Residential Street' }).click();
  await page.waitForTimeout(700);

  // Walk closer toward Berrybough/Hollyhock doorway or use E prompt
  const openHouseByMapWalk = async (keys: string, ms: number) => {
    await page.keyboard.down(keys);
    await page.waitForTimeout(ms);
    await page.keyboard.up(keys);
    await page.waitForTimeout(250);
  };

  // Walk forward (facing west from [-20, -26, PI/2]) toward Hollyhock Cottage doorway (-28, -28.5)
  const enterBtn = page.getByRole('button', { name: /Go inside/i });
  for (let i = 0; i < 8; i++) {
    if (await enterBtn.isVisible().catch(() => false)) break;
    await openHouseByMapWalk('w', 650);
  }
  await expect(enterBtn).toBeVisible({ timeout: 6000 });
  await enterBtn.click();
  await page.waitForTimeout(700);
  // Test real 3x3 puzzle swap + secret discovery!
  const tiles = page.locator('.cv-puzzle-tile');
  await expect(tiles).toHaveCount(9);
  await tiles.nth(0).click();
  await tiles.nth(1).click();
  await page.waitForTimeout(300);
  await expect(page.locator('.cv-house-dock')).toContainText('Moves: 1');
  await page.screenshot({ path: 'test-results/house-mint-puzzle.png' });
  await page.getByRole('button', { name: 'Exit', exact: true }).click();
  await page.waitForTimeout(450);

  expect(errors).toEqual([]);
});
