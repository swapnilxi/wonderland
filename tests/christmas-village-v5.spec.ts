import { expect, test } from '@playwright/test';

test('wonderland v5 grand christmas expansion visual QA', async ({ page }) => {
  test.setTimeout(115000);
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
  await page.waitForTimeout(1800);

  // 1. Hero Spawn Plaza
  await page.screenshot({ path: 'test-results/v5-plaza-spawn.png' });

  // 2. Cathedral Exterior
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /St\. Nicholas Church/ }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'test-results/v5-cathedral-exterior.png' });

  // 3. Cathedral Interior (walk straight up to doors & click prompt!)
  const enterChurchBtn = page.locator('.cv-prompt-btn', { hasText: /Enter St\. Nicholas Church/i });
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  for (let i = 0; i < 22; i++) {
    if (await enterChurchBtn.isVisible().catch(() => false)) break;
    await page.waitForTimeout(450);
  }
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  const churchVisible = await enterChurchBtn.isVisible().catch(() => false);
  console.log('CHURCH_PROMPT_VISIBLE:', churchVisible);
  if (churchVisible) {
    await enterChurchBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'test-results/v5-cathedral-interior.png' });
    await page.locator('.cv-pill-btn', { hasText: 'Back Outside' }).click();
    await page.waitForTimeout(500);
  }

  // 4. Christmas Gardens Vista
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Christmas Gardens/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/v5-gardens-vista.png' });

  // 5. Santa's Workshop Exterior + Cargo Annex + Polar Express
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Santa's Workshop/ }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: 'test-results/v5-workshop-exterior.png' });

  // 6. Mountain Chapel
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Mountain Chapel/ }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'test-results/v5-mountain-chapel.png' });

  // 7. Grand Triple-Arch Tunnel Portal
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Polar Express Tunnel/ }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'test-results/v5-tunnel-portal.png' });

  // 8. Daylight Afternoon Plaza
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /Grand Christmas Plaza/ }).click();
  await page.waitForTimeout(600);
  await page.getByTitle('Time of Day, Weather & Cinematics').click();
  await page.getByRole('button', { name: /Afternoon/ }).click();
  await page.locator('.cv-close').click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'test-results/v5-plaza-daylight.png' });

  // 9. Mobile Viewport Plaza
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/v5-mobile-plaza.png' });

  // Reset to night mode cleanly
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByTitle('Time of Day, Weather & Cinematics').click();
  await page.getByRole('button', { name: /Night/ }).click();
  await page.locator('.cv-close').click();

  expect(errors).toEqual([]);
});
