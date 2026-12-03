import { test, expect } from '@playwright/test';

test.describe('Screenshot Engine Room with candidates', () => {
  test('take screenshot after analysis completes', async ({ page }) => {
    test.setTimeout(30000);
    
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    // Click "Analyze Position" header to trigger analysis
    await page.locator('.collapsible-header').click();
    
    // Wait for candidates to appear (move comparison table)
    await page.waitForSelector('.table-row', { timeout: 15000 });
    
    // Wait a bit more for full analysis
    await page.waitForTimeout(2000);

    await page.screenshot({
      path: '/tmp/engine-room-candidates.png',
      fullPage: false,
    });

    console.log('Screenshot saved to /tmp/engine-room-candidates.png');
  });
});
