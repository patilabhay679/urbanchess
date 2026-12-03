import { test, expect } from '@playwright/test';

test.describe('Engine Analysis - Progressive PV Display', () => {
  test('should show full PV for objective move after analysis completes', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    // Exit edit mode to trigger analysis
    const header = page.locator('.collapsible-header');
    await header.click();
    await page.waitForTimeout(100);
    await header.click();

    // Wait for full analysis to complete (objective + tactical + follow-ups)
    await page.waitForTimeout(8000);

    // Get all PV lines from the UI
    const pvLines = await page.locator('.pv-line').allTextContents();

    // Verify we have candidates
    expect(pvLines.length).toBeGreaterThan(0);

    // The objective PV (first one) should show at least 2 moves
    // Note: PV depth can vary depending on engine search time
    const objPv = pvLines[0] || '';
    const objPvMoves = objPv.split(/\s+/).filter(m => m.length > 0);
    
    expect(objPvMoves.length).toBeGreaterThanOrEqual(2);
    
    // Verify the objective move is e2e4 (starting from initial position)
    const firstCandidate = await page.locator('.candidate-row').first();
    const moveUci = await firstCandidate.locator('.move-uci').textContent();
    expect(moveUci?.trim()).toBe('e2e4');
    
    // Verify the source tag shows "Objective"
    const sourceTag = await firstCandidate.locator('.source-tag').textContent();
    expect(sourceTag?.trim()).toBe('Objective');
  });

  test('should show tactical moves with full PVs after objective', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    // Exit edit mode to trigger analysis
    const header = page.locator('.collapsible-header');
    await header.click();
    await page.waitForTimeout(100);
    await header.click();

    // Wait for full analysis
    await page.waitForTimeout(8000);

    // Count candidate rows
    const candidateCount = await page.locator('.candidate-row').count();
    
    // Should have objective + 9 tactical moves = 10 total
    expect(candidateCount).toBe(10);

    // Check that tactical moves have source tag "Tactical"
    const tacticalCandidates = await page.locator('.source-tag:has-text("Tactical")').count();
    expect(tacticalCandidates).toBe(9);
  });
});
