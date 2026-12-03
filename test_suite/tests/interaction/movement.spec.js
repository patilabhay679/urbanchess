import { test, expect } from '../../lib/test-fixtures.js';

test.describe('Piece Movement', () => {
	test('clicking a piece shows legal moves', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Click e2 pawn
		const e2 = page.locator('[aria-label="e2 white p"]');
		await e2.click();
		await page.waitForTimeout(300);

		// Verify square is selected
		await expect(e2).toHaveClass(/selected/);
		console.log('   ✓ e2 pawn selected');

		// Verify legal move indicators appear
		const e3 = page.locator('[aria-label="e3"]');
		const e4 = page.locator('[aria-label="e4"]');

		// Should have move indicators (dot or ring)
		const hasDotOrRing = async (el) => {
			const dot = el.locator('.legal-dot');
			const ring = el.locator('.legal-ring');
			return (await dot.count() > 0) || (await ring.count() > 0);
		};

		const e3HasMove = await hasDotOrRing(e3);
		const e4HasMove = await hasDotOrRing(e4);
		expect(e3HasMove || e4HasMove).toBeTruthy();
		console.log('   ✓ Legal move indicators visible');

		await page.screenshots.take('01-legal-moves-shown');

		// Click same square to deselect
		await e2.click();
		await page.waitForTimeout(200);

		// Verify no more legal move indicators
		const legalDots = page.locator('.legal-dot');
		const legalRings = page.locator('.legal-ring');
		await expect(legalDots).toHaveCount(0);
		await expect(legalRings).toHaveCount(0);
		console.log('   ✓ Deselected - no more indicators');

		await page.screenshots.take('02-deselected');
	});

	test('clicking empty square with no piece deselects', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Click e2 pawn
		await page.locator('[aria-label="e2 white p"]').click();
		await page.waitForTimeout(200);

		// Click empty square e5
		await page.locator('[aria-label="e5"]').click();
		await page.waitForTimeout(200);

		// e2 should no longer be selected
		const e2 = page.locator('[aria-label="e2 white p"]');
		await expect(e2).not.toHaveClass(/selected/);
		console.log('   ✓ Clicking empty square deselects');

		await page.screenshots.take('03-empty-click-deselects');
	});

	test('white pawn moves from e2 to e4', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set black to human so engine doesn't move
		const blackBtns = page.locator('.player-row').nth(1).locator('.toggle-group button');
		await blackBtns.first().click(); // Set black to human
		await page.waitForTimeout(200);

		// Click e2
		await page.locator('[aria-label="e2 white p"]').click();
		await page.waitForTimeout(200);

		// Click e4 (legal move)
		await page.locator('[aria-label="e4"]').click();
		await page.waitForTimeout(500);

		// Verify pawn moved
		const e2 = page.locator('[aria-label="e2 white p"]');
		await expect(e2).toHaveCount(0);
		console.log('   ✓ Pawn removed from e2');

		const e4 = page.locator('[aria-label="e4 white p"]');
		await expect(e4).toBeVisible();
		console.log('   ✓ Pawn now at e4');

		// Verify status shows Black to move
		const statusBox = page.locator('.status-box');
		await expect(statusBox).toContainText('Black');
		console.log('   ✓ Status shows Black to move');

		await page.screenshots.take('04-pawn-moved-to-e4');
	});

	test('last move highlighting', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set both to human
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteBtns.first().click(); // White = Player
		await page.waitForTimeout(200);
		const blackBtns = page.locator('.player-row').nth(1).locator('.toggle-group button');
		await blackBtns.first().click(); // Black = Player
		await page.waitForTimeout(200);

		// Move e2 to e4
		await page.locator('[aria-label="e2 white p"]').click();
		await page.waitForTimeout(200);
		await page.locator('[aria-label="e4"]').click();
		await page.waitForTimeout(500);

		// Verify last-move class on e2 (now empty) and e4 (has pawn)
		const e2 = page.locator('[aria-label="e2"]');
		const e4 = page.locator('[aria-label="e4 white p"]');
		await expect(e2).toHaveClass(/last-move/);
		await expect(e4).toHaveClass(/last-move/);
		console.log('   ✓ Last move squares highlighted');

		await page.screenshots.take('05-last-move-highlight');
	});

	test('knight legal moves shown correctly', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Click g1 knight
		const g1 = page.locator('[aria-label="g1 white n"]');
		await g1.click();
		await page.waitForTimeout(300);

		// Verify legal move indicators
		const legalDots = page.locator('.legal-dot');
		const legalRings = page.locator('.legal-ring');
		const count = (await legalDots.count()) + (await legalRings.count());

		expect(count).toBeGreaterThanOrEqual(2);
		console.log(`   ✓ Knight shows ${count} legal move indicators`);

		await page.screenshots.take('06-knight-legal-moves');

		// Deselect
		await g1.click();
		await page.waitForTimeout(200);
	});

	test('cannot move opponent pieces in play mode', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Try clicking a black pawn (should not select since it's white's turn)
		const a7 = page.locator('[aria-label="a7 black p"]');
		await a7.click();
		await page.waitForTimeout(300);

		// Should not be selected
		await expect(a7).not.toHaveClass(/selected/);
		console.log('   ✓ Cannot select opponent piece');

		// No legal move indicators should appear
		const legalDots = page.locator('.legal-dot');
		await expect(legalDots).toHaveCount(0);
		console.log('   ✓ No legal moves shown for opponent piece');

		await page.screenshots.take('07-opponent-piece-cant-select');
	});
});
