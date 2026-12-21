import { expect, test } from '@playwright/test';

test('church interior view, 10-level Polar Obby, and friend co-op sync', async ({ page, context }) => {
  test.setTimeout(95000);
  const errors: string[] = [];
  const attach = (p: typeof page) => {
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', msg => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!/favicon|fonts\.googleapis/i.test(txt)) errors.push(txt);
      }
    });
  };
  attach(page);

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/world/christmas-village');
  await expect(page.getByRole('heading', { name: 'Christmas Village' })).toBeVisible({ timeout: 25000 });
  await page.getByRole('button', { name: 'Enter this world' }).click();
  await expect(page.locator('.cv-canvas canvas')).toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(1000);

  // 1) St. Nicholas Church Interior (verify visible cathedral view + HUD badge)
  await page.getByTitle('World Map & Quick Travel').click();
  await page.getByRole('button', { name: /St\. Nicholas Church/ }).click();
  await page.waitForTimeout(800);
  // Approach the cathedral oak doors (player teleports to [31, -26], church door is [44, -43])
  const enterChurchBtn = page.locator('.cv-prompt-btn', { hasText: /Enter St\. Nicholas Church/i });
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  for (let i = 0; i < 20; i++) {
    if (await enterChurchBtn.isVisible().catch(() => false)) break;
    await page.waitForTimeout(500);
  }
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  await enterChurchBtn.click({ timeout: 10000 });
  await expect(page.locator('.cv-zone-badge')).toContainText('St. Nicholas Cathedral');
  await expect(page.locator('.cv-pill-btn')).toContainText('Back Outside');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/church-interior-fixed.png' });

  // Ring hymn bell & exit cathedral
  await page.locator('.cv-prompt-secondary', { hasText: 'Ring hymn bell' }).click();
  await page.waitForTimeout(300);
  await page.locator('.cv-pill-btn', { hasText: 'Back Outside' }).click();
  await page.waitForTimeout(600);

  // 2) Polar Obby launch & Mission Tracker + jumping along Level 1
  await page.getByTitle('10-Level Polar Obby Challenge').click();
  await expect(page.locator('.cv-mission-card')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.cv-mission-card')).toContainText('Level 1 / 10');
  await expect(page.locator('.cv-mission-card')).toContainText('Candy Cane Warmup');
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/obby-start.png' });

  // Jump forward onto Candy Cane pad
  await page.keyboard.down('w');
  await page.keyboard.press(' ');
  await page.waitForTimeout(900);
  await page.keyboard.up('w');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'test-results/obby-jump.png' });

  // Open Obby Levels & Rewards modal
  await page.locator('.cv-mission-actions').getByRole('button', { name: 'Levels' }).click();
  await expect(page.getByRole('heading', { name: /Polar Obby — 10 Levels/ })).toBeVisible();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/obby-levels.png' });
  await page.locator('.cv-close').click();

  // 3) Easy 1-Click Friend Co-op Room sync (BroadcastChannel + real Turso /api/worlds/room API)
  await page.getByTitle('Invite Friends to Co-op Room').click();
  await expect(page.getByRole('heading', { name: /Play With Friends/ })).toBeVisible();
  await page.getByPlaceholder('Enter your name').fill('Alice');
  await page.getByRole('button', { name: '+ New Room' }).click();
  const roomCode = (await page.locator('.cv-room-code').textContent())?.trim() || '';
  expect(roomCode).toMatch(/^santa-\d{4}$/);

  // Simulate Bob joining from another device via /api/worlds/room + same-browser BroadcastChannel
  const bobPayload = {
    room: roomCode,
    visitorId: 'peer-bob-e2e',
    name: 'Bob',
    x: 20,
    y: 5.5,
    z: 21,
    yaw: Math.PI,
    obbyLevel: 3,
    avatar: { outfit: '#2a9d8f', skin: '#f5c9a9', hair: '#4f2839', accessory: 'none', hat: 'elf', scarf: 'red' },
  };
  const postRes = await page.request.post('/api/worlds/room', { data: bobPayload });
  const postJson = await postRes.json();
  console.log('COOP POST:', postRes.status(), JSON.stringify(postJson));
  expect(postRes.ok()).toBe(true);
  expect(Array.isArray(postJson.players)).toBe(true);

  await page.evaluate((payload) => {
    const ch = new BroadcastChannel('wonderlaand-room-' + payload.room);
    ch.postMessage(payload);
    setTimeout(() => ch.postMessage(payload), 400);
    setTimeout(() => ch.close(), 1200);
  }, bobPayload);

  await expect(page.locator('.cv-friends-list')).toContainText('Bob', { timeout: 10000 });
  await expect(page.locator('.cv-friends-list')).toContainText('Obby Lv 3');
  await page.screenshot({ path: 'test-results/obby-coop.png' });
  await page.locator('.cv-close').click();

  // Verify Turso /api/worlds/room GET returns cleanly
  const apiRes = await page.request.get(`/api/worlds/room?room=${roomCode}`);
  expect(apiRes.ok()).toBe(true);
  const apiData = await apiRes.json();
  console.log('COOP GET:', apiRes.status(), JSON.stringify(apiData));
  expect(Array.isArray(apiData.players)).toBe(true);
  if (!apiData.localOnly) {
    expect(apiData.players.some((p: { name: string }) => p.name === 'Bob')).toBe(true);
  }

  // Verify fresh /world/christmas-village?room=<code> URL keeps ?room= intact without stripping
  await expect(page).toHaveURL(new RegExp(`room=${roomCode}`));

  // 4) Check top bar stays on one clean row with no horizontal overflow on desktop
  const topbarBox = await page.locator('.cv-topbar').evaluate(el => ({
    h: el.getBoundingClientRect().height,
    overflow: el.scrollWidth > el.clientWidth + 2,
  }));
  expect(topbarBox.overflow).toBe(false);
  expect(topbarBox.h).toBeLessThanOrEqual(58);

  expect(errors).toEqual([]);
});
