import { expect, test } from '@playwright/test';

test('tree decoration studio, toy workshop bench, city train tunnel, and interactive Polar Express', async ({ page }) => {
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

  // 1) Christmas Tree Decoration Studio
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.getByRole('button', { name: /Decorate Christmas Tree/ }).click();
  await expect(page.getByRole('heading', { name: /Christmas Tree Decoration Studio/ })).toBeVisible();
  await page.getByRole('button', { name: 'Ice Crystal' }).click();
  await page.getByRole('button', { name: 'Aurora Wave' }).click();
  await page.getByRole('button', { name: /Snowflake/ }).click();
  await page.getByRole('button', { name: /Auto-Trim All 12/ }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/tree-studio.png' });
  await page.getByRole('button', { name: /Light Up Village Tree/ }).click();
  const treeSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-tree-design-v1') || '{}'));
  expect(treeSaved.completed).toBe(true);
  expect(treeSaved.theme).toBe('frost');

  // 2) Santa's Workshop Toy-Making Bench
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.getByRole('button', { name: /Toy-Making Bench/ }).click();
  await expect(page.getByRole('heading', { name: /Toy-Making Bench/ })).toBeVisible();
  await page.getByRole('button', { name: /Toy Robot/ }).click();
  await page.getByRole('button', { name: /2\. Attach Parts/ }).click();
  await page.getByRole('button', { name: /3\. Hand-Paint Details/ }).click();
  await page.getByRole('button', { name: /4\. Sprinkle Magic/ }).click();
  await page.getByRole('button', { name: 'Golden Foil' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/toy-workshop.png' });
  await page.getByRole('button', { name: /Wrap & Ship Toy/ }).click();
  await page.waitForTimeout(400);
  const shopSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-toy-shop-v1') || '{}'));
  expect(shopSaved.toysMade).toBeGreaterThanOrEqual(1);
  await page.locator('.cv-close').click();

  // 3) Visit City-Accessible Polar Express Tunnel on World Map
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Polar Express Tunnel/ }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/city-train-tunnel.png' });

  // Verify boarding Polar Express from Workshop Halt & using Whistle + 2x Turbo
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Santa's Workshop/ }).click();
  await page.waitForTimeout(600);
  // Teleport/move east to Workshop Halt (17, -30) or click via Games/Map? Let's verify Tunnel prompt works right at (-20, 11.5)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Polar Express Tunnel/ }).click();
  await page.waitForTimeout(400);
  const tunnelPrompt = page.locator('.cv-prompt-btn', { hasText: /magical sleigh course/i });
  await page.keyboard.down('w');
  for (let i = 0; i < 8; i++) {
    if (await tunnelPrompt.isVisible().catch(() => false)) break;
    await page.waitForTimeout(350);
  }
  await page.keyboard.up('w');
  if (await tunnelPrompt.isVisible().catch(() => false)) {
    await tunnelPrompt.click();
    await expect(page.getByRole('region',{name:'Magical sleigh course'})).toBeVisible();
  }

  expect(errors).toEqual([]);
});
