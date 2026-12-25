import { test, expect } from '@playwright/test';

test('entering a house shows cozy interior and distinct offerings', async ({ page }) => {
  test.setTimeout(90000);
  const faults: string[] = [];
  page.on('pageerror', e => faults.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Tap to open', exact: true }).tap();
  await page.getByRole('button', { name: 'Enter Birthday Wonderland' }).tap();

  // Travel to Shopping & Food Street right next to Sweet Shop
  await page.getByRole('button', { name: 'Map', exact: true }).tap();
  await page.getByRole('button', { name: 'Fast travel to Shopping & Food Street' }).tap();

  const enterBtn = page.getByRole('button', { name: /Enter Sweet Shop/i });
  await expect(enterBtn).toBeVisible({ timeout: 10000 });
  await enterBtn.tap();

  const houseRegion = page.getByRole('region', { name: 'Sweet Shop interior' });
  await expect(houseRegion).toBeVisible();
  await expect(houseRegion.getByRole('button', { name: /Rainbow Lollipop/i })).toBeVisible();
  await expect(houseRegion.getByRole('button', { name: /Starlight Drops/i })).toBeVisible();
  await expect(houseRegion.getByRole('button', { name: /Berry Fudge Box/i })).toBeVisible();

  await houseRegion.getByRole('button', { name: /Rainbow Lollipop/i }).tap();
  const activity = page.getByRole('dialog', { name: 'Rainbow Lollipop' });
  for (const step of ['Warm the sugar', 'Twirl the candy stick', 'Coat it in rainbow swirls']) {
    await activity.getByRole('button', { name: step, exact: true }).tap();
  }
  await expect(activity.getByRole('status')).toContainText('Rainbow Lollipop');
  await activity.getByRole('button', { name: 'Back to the shop' }).tap();
  await expect(houseRegion.getByRole('button', { name: /Rainbow Lollipop/i })).toHaveAttribute('data-picked', 'true');

  await houseRegion.getByRole('button', { name: /Step outside Sweet Shop/i }).tap();
  await expect(houseRegion).toHaveCount(0);
  await expect(page.locator('.joystick')).toBeVisible();
  expect(faults).toEqual([]);
});
