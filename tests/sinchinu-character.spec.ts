import { expect, test } from '@playwright/test';

test('sinChinu 3D character turnaround, outfits, and gameplay', async ({ page }) => {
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
  await page.waitForTimeout(1000);

  // Open Character Wardrobe -> Select sinChinu (bright Gold studio backdrop!)
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).toBeVisible();
  await page.getByRole('button', { name: /sinChinu/ }).click();
  await page.getByRole('button', { name: /Gold/ }).first().click();

  // Verify bottom hint fits cleanly inside 1280x800 modal without clipping
  const hintBox = await page.locator('.cv-wardrobe-preview .cv-hint-note').boundingBox();
  expect(hintBox && hintBox.y + hintBox.height <= 800).toBeTruthy();

  // Click preview once to stop auto-rotate right at near-front, then capture clean turnaround
  const canvasBox = await page.locator('.cv-preview-canvas').boundingBox();
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/sinchinu-classic-front.png' });

  if (canvasBox) {
    const cx = canvasBox.x + canvasBox.width / 2;
    const cy = canvasBox.y + canvasBox.height / 2;
    const step90 = Math.round(canvasBox.height / 2); // OrbitControls rotateDelta = 2*PI*dx / height; empirical half-height ≈ 90° on damp
    // Drag ~90° for side profile (auto-rotate stops on pointer down!)
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - Math.round(canvasBox.height * 0.25), cy, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'test-results/sinchinu-classic-side.png' });

    // Drag another ~90° for true 180° back view
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - Math.round(canvasBox.height * 0.25), cy, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'test-results/sinchinu-classic-back.png' });

    // Return ~180° back to DEAD-ON front for Xmas & Orange Hoodie shots!
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + Math.round(canvasBox.height * 0.5), cy, { steps: 14 });
    await page.mouse.up();
    await page.waitForTimeout(350);
    void step90;
  }

  // 2) Christmas Outfit (dead-on front!)
  await page.getByRole('button', { name: /Xmas Outfit/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/sinchinu-xmas.png' });

  // 3) Orange Hoodie + Teal Shorts (dead-on front!)
  await page.getByRole('button', { name: /Orange Hoodie/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/sinchinu-orange.png' });

  // Switch back to Classic Red/Yellow -> Apply & Play in Grand Plaza
  await page.getByRole('button', { name: /Classic/ }).click();
  await page.getByRole('button', { name: /Apply/ }).click();
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  await page.waitForTimeout(900);
  await page.keyboard.press(' ');
  await page.waitForTimeout(250);
  await page.keyboard.up('w');
  await page.screenshot({ path: 'test-results/sinchinu-plaza.png' });

  expect(errors).toEqual([]);
});
