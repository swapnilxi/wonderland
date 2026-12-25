import { expect, test } from '@playwright/test';

test('Mizuka 3D character turnaround, outfits, accessories, and gameplay', async ({ page }) => {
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

  // Open Character Wardrobe -> Select Mizuka (bright Gold studio backdrop!)
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).toBeVisible();
  await page.getByRole('button', { name: /Mizuka/ }).click();
  await page.getByRole('button', { name: /Gold/ }).first().click();

  // Verify bottom hint & buttons fit cleanly inside 1280x800 preview pane
  const surpriseBox = await page.getByRole('button', { name: /Surprise Me/ }).boundingBox();
  const applyBox = await page.getByRole('button', { name: /Apply/ }).boundingBox();
  const hintBox = await page.locator('.cv-wardrobe-preview .cv-hint-note').boundingBox();
  expect(surpriseBox && surpriseBox.y + surpriseBox.height <= 800).toBeTruthy();
  expect(applyBox && applyBox.y + applyBox.height <= 800).toBeTruthy();
  expect(hintBox && hintBox.y + hintBox.height <= 800).toBeTruthy();

  const canvasBox = await page.locator('.cv-preview-canvas').boundingBox();
  await page.waitForTimeout(450);
  await page.screenshot({ path: 'test-results/mizuka-classic-front.png' });

  // OrbitControls rotates 2*PI*dx / clientHeight -> dx = height * 0.25 is exact 90°, auto-rotate stops on pointer down!
  if (canvasBox) {
    const cx = canvasBox.x + canvasBox.width / 2;
    const cy = canvasBox.y + canvasBox.height / 2;
    const q90 = Math.round(canvasBox.height * 0.25);

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - q90, cy, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'test-results/mizuka-classic-side.png' });

    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - q90, cy, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'test-results/mizuka-classic-back.png' });

    // Return ~180° to DEAD-ON front for Xmas Coat!
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + q90 * 2, cy, { steps: 14 });
    await page.mouse.up();
    await page.waitForTimeout(350);
  }

  // 2) Christmas Coat + Ribbed Knit Beanie (dead-on front!)
  await page.getByRole('button', { name: /Xmas Coat/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/mizuka-xmas.png' });

  // Switch back to Classic -> Apply & Play in Grand Plaza
  await page.getByRole('button', { name: /Classic/ }).click();
  await page.getByRole('button', { name: /Apply/ }).click();
  await page.waitForTimeout(500);
  await page.keyboard.down('w');
  await page.waitForTimeout(900);
  await page.keyboard.press(' ');
  await page.waitForTimeout(250);
  await page.keyboard.up('w');
  await page.screenshot({ path: 'test-results/mizuka-plaza.png' });

  expect(errors).toEqual([]);
});
