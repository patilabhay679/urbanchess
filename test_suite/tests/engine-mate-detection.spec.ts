import { test, expect } from '@playwright/test';

test.describe('Engine Mate Detection', () => {
  test('should detect mate-in-2 for 6k1/6pp/5p2/3RbP2/Pr1Np1P1/3bP2P/K7/2R5', async ({ page }) => {
    test.setTimeout(30000);

    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    const fenInput = await page.locator('input[aria-label="FEN string input"]');
    await fenInput.fill('6k1/6pp/5p2/3RbP2/Pr1Np1P1/3bP2P/K7/2R5 w - - 0 32');
    await fenInput.press('Enter');
    await page.waitForTimeout(500);

    await page.locator('.collapsible-header').click();
    await page.waitForSelector('tbody tr', { timeout: 15000 });
    await page.waitForTimeout(3000);

    const firstRow = await page.locator('tbody tr').first();
    const moveCell = await firstRow.locator('.col-move').textContent();
    const evalCell = await firstRow.locator('.col-eval').textContent();

    console.log(`Top move: ${moveCell}, Eval: ${evalCell}`);
    expect(moveCell).toContain('c1c8');
    expect(evalCell).toContain('M');
  });
});
