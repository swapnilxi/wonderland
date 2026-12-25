import { expect, test } from '@playwright/test';

test('christmas village loads via /world/christmas-village and supports core gameplay', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/favicon|fonts\.googleapis/i.test(txt)) errors.push(txt);
    }
  });

  // Verify legacy query URL redirects cleanly to /world/christmas-village
  await page.goto('/world?id=christmas-village');
  await expect(page).toHaveURL(/\/world\/christmas-village$/);
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible({ timeout: 25000 });
  await expect(page.getByText('Free to play · Keyboard, mouse, or touch')).toBeVisible();

  // Desktop viewport for crisp inspection
  await page.setViewportSize({ width: 1280, height: 800 });

  // Enter the immersive Christmas Village experience
  await page.getByRole('button', { name: 'Enter this world' }).click();
  await expect(page.locator('.cv-canvas canvas')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.cv-zone-badge')).toContainText('Grand Christmas Plaza');
  await page.waitForTimeout(1400);
  await page.screenshot({ path: 'test-results/cv-plaza-desktop.png' });

  // Open World Map & Quick Travel to Santa's Workshop
  await page.getByTitle('World Map & Quick Travel').click();
  await expect(page.getByRole('heading', { name: /Christmas Village Map/ })).toBeVisible();
  await page.screenshot({ path: 'test-results/cv-map.png' });
  await page.getByRole('button', { name: /Santa's Workshop/ }).click();
  await page.waitForTimeout(900);
  await expect(page.locator('.cv-zone-badge')).toContainText("Santa's Workshop");
  await page.screenshot({ path: 'test-results/cv-workshop.png' });

  // Open Global Character Wardrobe & switch to Santa Claus preset
  await page.getByTitle('Character Wardrobe').click();
  await expect(page.getByRole('heading', { name: /Global Character Wardrobe/ })).toBeVisible();
  await page.getByRole('button', { name: /Santa Claus/ }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/cv-wardrobe.png' });
  await page.locator('.cv-close').click();

  // Open Vehicle Garage & spawn Santa's Flying Sleigh
  await page.getByTitle('Vehicle Garage').click();
  await expect(page.getByRole('heading', { name: /Wonderland Vehicle Garage/ })).toBeVisible();
  await page.screenshot({ path: 'test-results/cv-garage.png' });
  await page.locator('.cv-vehicle-card', { hasText: "Santa's Flying Sleigh" }).getByRole('button', { name: 'Spawn & Ride' }).click();
  await page.waitForTimeout(800);
  await expect(page.locator('.cv-zone-badge')).toContainText("Santa's Flying Sleigh");
  await page.screenshot({ path: 'test-results/cv-sleigh.png' });

  // Drive forward briefly using W key
  await page.keyboard.down('w');
  await page.waitForTimeout(600);
  await page.keyboard.up('w');

  // Open Audio & Graphics modal
  await page.getByTitle('Music & Spatial Audio').click();
  await expect(page.getByRole('heading', { name: /Audio & Graphics/ })).toBeVisible();
  await page.getByRole('button', { name: 'Deck the Halls' }).click();
  await page.locator('.cv-close').click();

  // Open Quests & Achievements modal
  await page.getByTitle('Activities & Badges').click();
  await expect(page.getByRole('heading', { name: /Holiday Journal & Badges/ })).toBeVisible();
  await page.locator('.cv-close').click();

  // Verify Photo Mode toggle
  await page.getByTitle('Photo Mode (V)').click();
  await expect(page.getByRole('button', { name: /Capture PNG/ })).toBeVisible();
  await page.getByRole('button', { name: 'Exit Photo Mode' }).click();

  // Exit vehicle & return to Wonderland card
  await page.getByRole('button', { name: 'Exit (F)' }).click();
  await page.getByRole('button', { name: '← Wonderland' }).click();
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible();

  // Verify persistence in localStorage
  const savedAvatar = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-avatar') || '{}'));
  expect(savedAvatar.preset).toBe('santa');
  const savedProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-christmas-progress-v1') || '{}'));
  expect(savedProgress.visitedZones).toContain('workshop');

  expect(errors).toEqual([]);
});

test('christmas village preserves legacy progress and exports the framed photo', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('wonderlaand-christmas-progress-v1', JSON.stringify({
      stars: ['star-market'],
      visitedZones: ['plaza', 'market'],
    }));
  });

  await page.goto('/url/id=christmas-village');
  await expect(page).toHaveURL(/\/world\/christmas-village$/);
  await page.getByRole('button', { name: 'Enter this world' }).click();
  await expect(page.locator('.cv-canvas canvas')).toBeVisible();
  await expect(page.locator('.cv-zone-badge')).toContainText('1/8');

  await page.getByTitle('Photo Mode (V)').click();
  await page.getByRole('combobox', { name: 'Frame' }).selectOption('postcard');
  await page.getByRole('button', { name: 'Warm', exact: true }).click();
  await page.getByRole('button', { name: 'Hide controls' }).click();
  await expect(page.getByRole('button', { name: 'Capture PNG' })).toBeHidden();
  await page.getByRole('button', { name: 'Show photo controls' }).click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Capture PNG' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^christmas-village-\d+\.png$/);
  expect(await download.failure()).toBeNull();
  await page.getByRole('button', { name: 'Exit Photo Mode' }).click();

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wonderlaand-christmas-progress-v1')!));
  expect(saved.stars).toEqual(['star-market']);
  expect(saved.photoPostcards).toContain('photo-plaza');
  expect(saved.discoveries).toEqual([]);
});
