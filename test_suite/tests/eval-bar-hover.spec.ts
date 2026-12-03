import { test } from '@playwright/test';

test('eval bar updates on hover', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('http://localhost:5173');
  await page.waitForLoadState('networkidle');
  
  await page.locator('input[aria-label="FEN string input"]').fill('r4rk1/1pq1bppp/1nppbn2/p7/P1PPpP2/1QN1P3/1P1B2PP/1K1R1BNR w - - 1 11');
  await page.locator('input[aria-label="FEN string input"]').press('Enter');
  await page.waitForTimeout(500);
  await page.locator('.collapsible-header').click();
  await page.waitForTimeout(15000);

  // Get initial white portion height
  const initialWhiteHeight = await page.locator('.eval-bar .white-portion').evaluate(el => getComputedStyle(el).height);
  console.log(`Initial white portion: ${initialWhiteHeight}`);

  // Hover over row 1
  await page.locator('tbody tr:first-child').hover();
  await page.waitForTimeout(1000);
  const row1WhiteHeight = await page.locator('.eval-bar .white-portion').evaluate(el => getComputedStyle(el).height);
  console.log(`Row 1 white portion: ${row1WhiteHeight}`);

  // Hover over row 5
  await page.locator('tbody tr:nth-child(5)').hover();
  await page.waitForTimeout(1000);
  const row5WhiteHeight = await page.locator('.eval-bar .white-portion').evaluate(el => getComputedStyle(el).height);
  console.log(`Row 5 white portion: ${row5WhiteHeight}`);

  // Move mouse away
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1000);
  const finalWhiteHeight = await page.locator('.eval-bar .white-portion').evaluate(el => getComputedStyle(el).height);
  console.log(`After unhover white portion: ${finalWhiteHeight}`);

  await page.screenshot({ path: 'eval-bar-hover.png', fullPage: false });
});
