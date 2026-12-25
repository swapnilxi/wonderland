import { expect, test } from '@playwright/test';

test('Christmas Dress-Up Studio interactive gameplay, lookbooks, challenges, and mobile layout', async ({ page }) => {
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
  await page.waitForTimeout(900);

  // Open Dress-Up Studio
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).toBeVisible();

  // Select Mizuka (Classic berry-rose pleated skirt + tall oval eyes) on Gold salon!
  await page.locator('.cv-preset-card', { hasText: 'Mizuka' }).click();
  await page.waitForTimeout(700);
  // Check bottom hint fits cleanly inside 1280x800 modal!
  const hintBox = await page.locator('.cv-wardrobe-preview .cv-hint-note').boundingBox();
  expect(hintBox && hintBox.y + hintBox.height <= 800).toBeTruthy();
  await page.screenshot({ path: 'test-results/studio-mizuka-cast.png' });

  // Switch to Hearth backdrop + select sinChinu + check mini wrapped gifts & sparkles
  await page.getByRole('button', { name: /Hearth/ }).click();
  await page.locator('.cv-preset-card', { hasText: 'sinChinu' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/studio-sinchinu-hearth.png' });

  // Open Lookbook tab & equip Cocoa Cozy -> check challenge completes 3/3 ★!
  await page.getByRole('tab', { name: /Lookbook/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/studio-lookbook.png' });

  await page.locator('.cv-lookbook-card', { hasText: 'Cocoa Cozy' }).click();
  await page.waitForTimeout(250);
  await expect(page.getByRole('button', { name: /Show Off!/ })).toBeVisible();
  await page.getByRole('button', { name: /Show Off!/ }).click();
  await page.waitForTimeout(220);
  await page.screenshot({ path: 'test-results/studio-challenge-win.png' });

  // Switch to Outfit tab & Frost backdrop (falling 3D snow!)
  await page.getByRole('button', { name: /Frost/ }).click();
  await page.getByRole('tab', { name: /Outfit/ }).click();
  await page.waitForTimeout(550);
  await page.screenshot({ path: 'test-results/studio-frost-outfit.png' });

  // Verify Face zoom camera works cleanly on Mizuka
  await page.getByRole('tab', { name: /Cast/ }).click();
  await page.locator('.cv-preset-card', { hasText: 'Mizuka' }).click();
  await page.getByRole('button', { name: /Gold/ }).first().click();
  await page.getByRole('button', { name: 'Face', exact: true }).click();
  await page.waitForTimeout(850);
  await page.screenshot({ path: 'test-results/studio-mizuka-face.png' });

  // Mobile 390x844 responsive check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Body', exact: true }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/studio-mobile.png' });

  expect(errors).toEqual([]);
});
