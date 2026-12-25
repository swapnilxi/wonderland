import { expect, test } from '@playwright/test';

test('wonderland v5 comprehensive visual QA sweep', async ({ page }) => {
  test.setTimeout(150000);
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
  await page.waitForTimeout(1600);

  // 1. Spawn Plaza (with Cathedral spires visible on skyline)
  await page.screenshot({ path: 'test-results/qa-01-spawn-plaza.png' });

  // 2. Cathedral Exterior
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /St\. Nicholas Church/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/qa-02-cathedral-exterior.png' });

  // 3. Cathedral Interior (via Games -> Playable Interactive Worlds launcher for deterministic capture!)
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-world-launch-grid button', { hasText: 'Grand Cathedral' }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/qa-03-cathedral-interior.png' });
  await page.locator('.cv-pill-btn', { hasText: 'Back Outside' }).click();
  await page.waitForTimeout(500);

  // 4. Christmas Gardens Vista
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Christmas Gardens/ }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/qa-04-gardens-vista.png' });

  // 5. Santa's Workshop Exterior
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Santa's Workshop/ }).click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/qa-05-workshop-exterior.png' });

  // 6. Santa's Workshop Interior (8-room factory!)
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-world-launch-grid button', { hasText: "Santa's Factory" }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/qa-06-workshop-interior.png' });
  await page.locator('.cv-pill-btn', { hasText: 'Back Outside' }).click();
  await page.waitForTimeout(500);

  // 7. Grand Tunnel Portal
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Polar Express Tunnel/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/qa-07-tunnel-portal.png' });

  // 8. Underground Crystal Caverns Interior
  await page.getByTitle('Games & Adventures Arcade').click();
  await page.locator('.cv-world-launch-grid button', { hasText: 'Crystal Caverns' }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/qa-08-cavern-interior.png' });
  await page.locator('.cv-pill-btn', { hasText: 'Back Outside' }).click();
  await page.waitForTimeout(500);

  // 9. Mountain Chapel Exterior & Interior
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Mountain Chapel/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/qa-09-mountain-chapel.png' });

  // 10. Daylight Afternoon Plaza
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Grand Christmas Plaza/ }).click();
  await page.waitForTimeout(500);
  await page.getByTitle('Time of Day, Weather & Cinematics').click();
  await page.getByRole('button', { name: /Afternoon/ }).click();
  await page.locator('.cv-close').click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/qa-10-plaza-daylight.png' });

  // 11. Mobile Portrait Plaza
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/qa-11-mobile-plaza.png' });

  expect(errors).toEqual([]);
});
