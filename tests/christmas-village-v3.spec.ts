import { expect, test } from '@playwright/test';

test('christmas village v3 landmarks, church, flying coach, red-white theme, and URL sync', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/favicon|fonts\.googleapis/i.test(txt)) errors.push(txt);
    }
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  // Verify /christmas updates URL bar to /world/christmas-village on entering
  await page.goto('/christmas');
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible({ timeout: 25000 });
  await page.getByRole('button', { name: 'Enter this world' }).click();
  await expect(page.locator('.cv-canvas canvas')).toBeVisible({ timeout: 30000 });
  await expect(page).toHaveURL(/\/world\/christmas-village$/);
  await page.waitForTimeout(1400);
  await page.screenshot({ path: 'test-results/v3-plaza-red-white.png' });

  // Open Time & Weather drawer -> switch to Evening
  await page.getByTitle('Time of Day, Weather & Cinematics').click();
  await expect(page.getByRole('heading', { name: /Sky, Weather & Cinematics/ })).toBeVisible();
  await page.getByRole('button', { name: /Evening/ }).click();
  await page.locator('.cv-close').click();

  // Visit St. Nicholas Church
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /St\. Nicholas Church/ }).click();
  await page.waitForTimeout(1200);
  await expect(page.locator('.cv-zone-badge')).toContainText('St. Nicholas Church');
  await page.screenshot({ path: 'test-results/v3-church.png' });

  // Visit Santa's Castle (fixed 3/4 view)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Santa's Castle/ }).click();
  await page.waitForTimeout(1100);
  await expect(page.locator('.cv-zone-badge')).toContainText("Santa's Castle");
  await page.screenshot({ path: 'test-results/v3-castle-fixed.png' });

  // Visit Observatory (grounded plinth + handrail + sunset sky)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Lights Observatory/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/v3-observatory-fixed.png' });

  // Visit Festival Island (elevated on island + pilings + pillars)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Festival Island/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/v3-festival-fixed.png' });

  // Visit Winter Resort (facing Ski Lodge)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Winter Resort/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/v3-resort-fixed.png' });

  // Spawn Flying Reindeer Coach & climb into the sky!
  await page.getByTitle('Vehicle Garage').click();
  await page.locator('.cv-vehicle-card', { hasText: 'Flying Reindeer Coach' }).getByRole('button', { name: 'Spawn & Ride' }).click();
  await page.waitForTimeout(400);
  await expect(page.locator('.cv-zone-badge')).toContainText('Flying Reindeer Coach');
  await page.keyboard.down(' ');
  await page.keyboard.down('w');
  await page.waitForTimeout(1200);
  await page.keyboard.up(' ');
  await page.keyboard.up('w');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/v3-flying-coach.png' });

  // Verify map with Church & scroll cue
  await page.getByTitle('World Map & Quick Travel').click();
  await page.screenshot({ path: 'test-results/v3-map-final.png' });
  await page.locator('.cv-close').click();

  expect(errors).toEqual([]);
});
