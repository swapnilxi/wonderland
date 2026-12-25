import { expect, test } from '@playwright/test';

test('sleigh course steering and sightseeing sleigh height controls', async ({ page }) => {
  test.setTimeout(85000);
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

  // 1) Open Games Hub (1 featured Sleigh Tunnel banner + 2x2 grid = 5 cards)
  await page.getByTitle('Games & Adventures Arcade').click();
  await expect(page.locator('.cv-arcade-card')).toHaveCount(5);
  await page.screenshot({ path: 'test-results/arcade-hub-5.png' });

  // 2) Launch the separated arcade lanes and steer right.
  await page.locator('.cv-arcade-card', { hasText: 'Magical sleigh course' }).getByRole('button', { name: /Play Now/ }).click();
  await page.getByRole('button',{name:'Timed course',exact:true}).click();
  await expect(page.locator('.cv-zone-badge')).toContainText('Timed course');
  await expect(page.locator('.cv-flight-hint')).toContainText('Accelerate / Brake');
  await page.waitForTimeout(500);
  await expect(page.locator('.cv-zone-badge small')).toContainText('Center lane');
  await page.keyboard.down('w');
  await page.keyboard.down('d');
  await page.waitForTimeout(1000);
  await page.keyboard.up('w');
  await page.keyboard.up('d');
  await page.waitForTimeout(250);
  await expect(page.locator('.cv-zone-badge small')).toContainText('Right lane');
  await page.screenshot({ path: 'test-results/arcade-tunnel.png' });

  // 3) Return to village -> Spawn Santa's Flying Sleigh -> Climb vertically & confirm altitude increases!
  await page.locator('.cv-pill-btn', { hasText: 'Exit Game' }).click();
  await page.getByTitle('Vehicle Garage').click();
  await page.locator('.cv-vehicle-card', { hasText: "Santa's Flying Sleigh" }).getByRole('button', { name: 'Spawn & Ride' }).click();
  await expect(page.locator('.cv-zone-badge')).toContainText("Santa's Flying Sleigh");
  await expect(page.getByRole('button', { name: /Tunnel/ })).toBeVisible();
  await page.waitForTimeout(300);
  const badgeBefore = await page.locator('.cv-zone-badge small').textContent();
  await page.keyboard.down(' ');
  await page.keyboard.down('d');
  await page.waitForTimeout(1300);
  await page.keyboard.up(' ');
  await page.keyboard.up('d');
  await page.waitForTimeout(300);
  const badgeAfter = await page.locator('.cv-zone-badge small').textContent();
  console.log('VILLAGE SLEIGH ALT:', badgeBefore, '->', badgeAfter);
  const mBefore = Number(badgeBefore?.match(/(\d+)m alt/)?.[1] ?? 5);
  const mAfter = Number(badgeAfter?.match(/(\d+)m alt/)?.[1] ?? 0);
  expect(mAfter).toBeGreaterThan(mBefore);
  await page.screenshot({ path: 'test-results/sleigh-high-flight.png' });

  expect(errors).toEqual([]);
});
