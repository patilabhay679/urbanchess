import { test, expect } from '@playwright/test';

test.describe('Screenshot table alignment', () => {
  test('take screenshot with specific FEN', async ({ page }) => {
    test.setTimeout(30000);

    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    // Load FEN
    const fenInput = await page.locator('input[aria-label="FEN string input"]');
    await fenInput.fill('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    await fenInput.press('Enter');

    // Wait for board to update
    await page.waitForTimeout(500);

    // Click "Analyze Position" header to trigger analysis
    await page.locator('.collapsible-header').click();

    // Wait for candidates to appear
    await page.waitForSelector('tbody tr', { timeout: 15000 });
    await page.waitForTimeout(2000);

    await page.screenshot({
      path: '/tmp/engine-table-alignment.png',
      fullPage: false,
    });

    console.log('Screenshot saved to /tmp/engine-table-alignment.png');
  });
});
