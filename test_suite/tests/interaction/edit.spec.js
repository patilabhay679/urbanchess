import { test, expect } from '../../lib/test-fixtures.js';

test.describe('Edit Mode Interaction', () => {
	test('right-click removes a piece', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Right-click on a piece to remove it
		const e2 = page.locator('[aria-label="e2 white p"]');
		await e2.click({ button: 'right' });
		await page.waitForTimeout(300);

		// Piece should be removed
		const pieceAtE2 = page.locator('[aria-label="e2 white p"]');
		await expect(pieceAtE2).toHaveCount(0);
		console.log('   ✓ Piece removed by right-click');

		await page.screenshots.take('01-right-click-remove');
	});

	test('select piece then place on empty square', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set white to human to prevent auto-move
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteBtns.first().click(); // White = Player
		await page.waitForTimeout(200);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Select white queen from palette
		const whiteQueenBtn = page.locator('.piece-btn').nth(1);
		await whiteQueenBtn.click();
		await page.waitForTimeout(200);

		// Verify button is active
		await expect(whiteQueenBtn).toHaveClass(/active/);
		console.log('   ✓ White queen selected from palette');

		// Click on empty square e5 to place (e4 might conflict with existing pieces)
		await page.locator('[aria-label="e5"]').click();
		await page.waitForTimeout(300);

		// Verify queen placed
		const queenAtE5 = page.locator('[aria-label="e5 white q"]');
		await expect(queenAtE5).toBeVisible();
		console.log('   ✓ White queen placed on e5');

		await page.screenshots.take('02-place-piece');
	});

	test('undo edit reverts last action', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Remove a piece (right-click)
		const a2 = page.locator('[aria-label="a2 white p"]');
		await a2.click({ button: 'right' });
		await page.waitForTimeout(300);

		// Verify removed
		const pieceAtA2 = page.locator('[aria-label="a2 white p"]');
		await expect(pieceAtA2).toHaveCount(0);
		console.log('   ✓ Piece removed');

		// Undo
		await page.locator('button:has-text("Undo")').click();
		await page.waitForTimeout(300);

		// Verify piece restored
		await expect(pieceAtA2).toBeVisible();
		console.log('   ✓ Undo restored piece');

		await page.screenshots.take('03-undo-restore');
	});

	test('clear board removes all pieces', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set white to human to prevent auto-move
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteBtns.first().click(); // White = Player
		await page.waitForTimeout(200);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Verify pieces exist
		let svgs = page.locator('svg[viewBox="0 0 45 45"]');
		await expect(svgs).toHaveCount(32);
		console.log('   ✓ 32 pieces before clear');

		// Clear board
		await page.locator('button:has-text("Clear Board")').click();
		await page.waitForTimeout(300);

		// Verify only 2 kings remain (valid FEN requires kings)
		svgs = page.locator('svg[viewBox="0 0 45 45"]');
		await expect(svgs).toHaveCount(2);
		console.log('   ✓ Board cleared - 2 kings remain');

		await page.screenshots.take('04-clear-board');
	});

	test('current FEN displayed in edit mode', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Verify current FEN is shown
		const currentFen = page.locator('.current-fen');
		await expect(currentFen).toBeVisible();
		const fenText = await currentFen.textContent();
		expect(fenText).toContain('Current:');
		expect(fenText).toContain('/');
		console.log('   ✓ Current FEN displayed');
		console.log(`     ${fenText}`);

		await page.screenshots.take('05-current-fen');
	});
});
