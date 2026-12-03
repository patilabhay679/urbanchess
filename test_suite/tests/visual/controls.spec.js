import { test, expect } from '../../lib/test-fixtures.js';

test.describe('Player Configuration', () => {
	test('player toggles work - set both to human', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Default: White = Engine, Black = Human
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await expect(whiteBtns.first()).not.toHaveClass(/active/);
		await expect(whiteBtns.nth(1)).toHaveClass(/active/);
		console.log('   ✓ Default: White = Engine');

		// Click White Player button
		await whiteBtns.first().click();
		await page.waitForTimeout(200);

		// Verify White is now Player
		await expect(whiteBtns.first()).toHaveClass(/active/);
		console.log('   ✓ White changed to Player');

		await page.screenshots.take('01-white-player-human');
	});

	test('set both players to engine', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set White to engine (already default, but click to confirm)
		const whiteRow = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteRow.nth(1).click(); // White = Engine
		await page.waitForTimeout(200);

		// Set Black to engine
		const blackRow = page.locator('.player-row').nth(1).locator('.toggle-group button');
		await blackRow.nth(1).click(); // Black = Engine
		await page.waitForTimeout(200);

		// Both should now be engine
		await expect(whiteRow.nth(1)).toHaveClass(/active/);
		await expect(blackRow.nth(1)).toHaveClass(/active/);
		console.log('   ✓ Both players set to Engine');

		await page.screenshots.take('02-both-engine');
	});

	test('side to move toggle in play mode', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Default: White to move
		const sideBtns = page.locator('.toggle-group.full button');
		await expect(sideBtns.first()).toHaveClass(/active/);
		console.log('   ✓ White to move is active by default');

		// Click Black to move
		await sideBtns.nth(1).click();
		await page.waitForTimeout(200);

		// Verify Black is now active
		await expect(sideBtns.nth(1)).toHaveClass(/active/);
		console.log('   ✓ Black to move is now active');

		// Verify status text updated
		const statusBox = page.locator('.status-box');
		await expect(statusBox).toContainText('Black');
		console.log('   ✓ Status text updated');

		await page.screenshots.take('03-black-to-move');
	});

	test('flip board reverses orientation', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Verify initial orientation - rank 8 at top
		const firstRankLabel = page.locator('.rank-label').first();
		await expect(firstRankLabel).toHaveText('8');
		console.log('   ✓ Rank 8 is at top initially');

		// Click Flip Board
		await page.locator('button:has-text("Flip Board")').click();
		await page.waitForTimeout(300);

		// Verify rank 1 is now at top
		const newFirstRankLabel = page.locator('.rank-label').first();
		await expect(newFirstRankLabel).toHaveText('1');
		console.log('   ✓ Board flipped - Rank 1 now at top');

		// Verify file labels reversed
		const firstFileLabel = page.locator('.file-label').first();
		await expect(firstFileLabel).toHaveText('h');
		console.log('   ✓ File "h" now on left');

		await page.screenshots.take('04-board-flipped');

		// Flip back
		await page.locator('button:has-text("Flip Board")').click();
		await page.waitForTimeout(300);

		const restoredFirstRankLabel = page.locator('.rank-label').first();
		await expect(restoredFirstRankLabel).toHaveText('8');
		console.log('   ✓ Board restored to original orientation');

		await page.screenshots.take('05-board-unflipped');
	});

	test('new game resets everything', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set white to human to prevent auto-move
		const whiteRow = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteRow.first().click(); // White = Player
		await page.waitForTimeout(200);

		// Set black to human too
		const blackRow = page.locator('.player-row').nth(1).locator('.toggle-group button');
		await blackRow.first().click(); // Black = Player
		await page.waitForTimeout(200);

		// Make a move: e2 to e4
		await page.locator('[aria-label="e2 white p"]').click();
		await page.waitForTimeout(200);
		await page.locator('[aria-label="e4"]').click();
		await page.waitForTimeout(500);

		// Click New Game
		await page.locator('button:has-text("New Game")').click();
		await page.waitForTimeout(1000);

		// Verify status reset
		const statusBox = page.locator('.status-box');
		await expect(statusBox).toContainText('White to move');
		console.log('   ✓ Status reset to "White to move"');

		// Verify board reset to 32 pieces
		const svgs = page.locator('svg[viewBox="0 0 45 45"]');
		await expect(svgs).toHaveCount(32);
		console.log('   ✓ Board reset to 32 pieces');

		await page.screenshots.take('06-new-game-reset');
	});
});
