import { test, expect } from '@playwright/test';

test.use({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
});

test('pinching the scene or a dialog preserves zoom and the current interaction', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#action')).toBeEnabled();
  const client = await context.newCDPSession(page);
  async function pinch(x, y) {
    const send = (type, touchPoints) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints });
    await send('touchStart', [
      { x: x - 15, y, id: 1 },
      { x: x + 15, y, id: 2 },
    ]);
    for (const spread of [35, 65, 95]) {
      await send('touchMove', [
        { x: x - spread, y, id: 1 },
        { x: x + spread, y, id: 2 },
      ]);
    }
    await send('touchEnd', []);
    expect(await page.evaluate(() => visualViewport.scale)).toBe(1);
  }
  await pinch(195, 410);
  await expect(page.locator('#app')).toHaveAttribute('data-state', 'paper');
  await page.locator('#help').tap();
  await pinch(195, 420);
  await expect(page.locator('#details')).toBeVisible();
  // Safari also emits cancelable native gesture events on the top-layer dialog.
  const canceled = await page
    .locator('#details')
    .evaluate((dialog) =>
      ['gesturestart', 'gesturechange', 'gestureend'].every(
        (type) =>
          !dialog.dispatchEvent(
            new Event(type, { bubbles: true, cancelable: true }),
          ),
      ),
    );
  expect(canceled).toBe(true);
  await page.locator('#close').tap();
  await expect(page.locator('#details')).toBeHidden();
  await page.locator('#menu-toggle').tap();
  await page.locator('#skip').tap();
  await page.locator('#menu-toggle').tap();
  await page.locator('[data-item="Projects"]').tap();
  await pinch(195, 420);
  await expect(page.locator('#app')).toHaveAttribute('data-focus', 'Projects');
  await page.locator('#back-room').tap();
  await expect(page.locator('#app')).toHaveAttribute('data-focus', '');
});
