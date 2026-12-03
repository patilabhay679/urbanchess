import { test, expect } from '@playwright/test';

test.describe('Screenshot Engine Room', () => {
  test('take screenshot of engine room', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    await page.waitForTimeout(5000);

    await page.screenshot({
      path: '/tmp/engine-room-screenshot.png',
      fullPage: false,
    });

    console.log('Screenshot saved to /tmp/engine-room-screenshot.png');
  });
});
