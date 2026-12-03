import { test, expect } from '@playwright/test';

test.describe('Last move coloring validation', () => {
  test('e4 and e5 should show correct colors', async ({ page }) => {
    test.setTimeout(60000);
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    // Start from initial position
    const initialFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    await page.locator('input[aria-label="FEN string input"]').fill(initialFen);
    await page.locator('input[aria-label="FEN string input"]').press('Enter');
    await page.waitForTimeout(1000);

    // Switch to play mode by toggling edit mode off
    console.log('Switching to play mode...');
    const editIcon = page.locator('.edit-icon-btn');
    if (await editIcon.getAttribute('class').then(c => c?.includes('expanded'))) {
      await editIcon.click();
      await page.waitForTimeout(500);
    }

    // Wait for engine to analyze
    console.log('Waiting for white engine analysis...');
    await page.waitForTimeout(8000);

    // Click the objective move (should be e4)
    console.log('Clicking white objective move (e2 -> e4)...');
    
    // Click e2 to select
    await page.locator('[data-square="e2"]').click();
    await page.waitForTimeout(200);
    
    // Check if e2 is selected (should show legal moves)
    const e2AfterClick = await page.locator('[data-square="e2"]').getAttribute('class');
    console.log('After clicking e2:', e2AfterClick);
    
    // Click e4 to move
    await page.locator('[data-square="e4"]').click();
    await page.waitForTimeout(1000);

    // Check e4 move colors
    const e2ClassesAfterE4 = await page.locator('[data-square="e2"]').getAttribute('class');
    const e4ClassesAfterE4 = await page.locator('[data-square="e4"]').getAttribute('class');

    console.log('After e4:');
    console.log('  e2 classes:', e2ClassesAfterE4);
    console.log('  e4 classes:', e4ClassesAfterE4);

    // Take screenshot after e4
    await page.screenshot({ path: 'test-results/e4-move-colors.png', fullPage: false });
    console.log('Screenshot saved: test-results/e4-move-colors.png');

    // Verify white's move shows blue (last-move-mine)
    if (!e2ClassesAfterE4?.includes('last-move-mine')) {
      console.log('BUG: e2 does not have last-move-mine class');
      console.log('Expected: last-move-mine (blue for white move)');
      console.log('Actual:', e2ClassesAfterE4);
    }
    
    expect(e2ClassesAfterE4).toContain('last-move-mine');
    expect(e4ClassesAfterE4).toContain('last-move-mine');
    expect(e2ClassesAfterE4).not.toContain('last-move-opponent');
    expect(e4ClassesAfterE4).not.toContain('last-move-opponent');

    // Wait for black engine analysis
    console.log('Waiting for black engine analysis...');
    await page.waitForTimeout(8000);

    // Click the objective move (should be e5)
    console.log('Clicking black objective move (e7 -> e5)...');
    
    // Click e7 to select
    await page.locator('[data-square="e7"]').click();
    await page.waitForTimeout(200);
    
    // Click e5 to move
    await page.locator('[data-square="e5"]').click();
    await page.waitForTimeout(1000);

    // Check e5 move colors
    const e7ClassesAfterE5 = await page.locator('[data-square="e7"]').getAttribute('class');
    const e5ClassesAfterE5 = await page.locator('[data-square="e5"]').getAttribute('class');

    console.log('After e5:');
    console.log('  e7 classes:', e7ClassesAfterE5);
    console.log('  e5 classes:', e5ClassesAfterE5);

    // Take final screenshot after e5
    await page.screenshot({ path: 'test-results/e5-move-colors.png', fullPage: false });
    console.log('Screenshot saved: test-results/e5-move-colors.png');

    // Verify black's move shows red (last-move-opponent)
    if (!e7ClassesAfterE5?.includes('last-move-opponent')) {
      console.log('BUG: e7 does not have last-move-opponent class');
      console.log('Expected: last-move-opponent (red for black move)');
      console.log('Actual:', e7ClassesAfterE5);
    }

    expect(e7ClassesAfterE5).toContain('last-move-opponent');
    expect(e5ClassesAfterE5).toContain('last-move-opponent');
    expect(e7ClassesAfterE5).not.toContain('last-move-mine');
    expect(e5ClassesAfterE5).not.toContain('last-move-mine');

    console.log('Color validation test completed!');
  });
});
