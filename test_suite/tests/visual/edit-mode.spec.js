import { test, expect } from '../../lib/test-fixtures.js';

test.describe('Edit Mode Visual', () => {
	test('edit mode toggle shows piece palette', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Click Edit Position button
		const editBtn = page.locator('button:has-text("Edit Position")');
		await editBtn.click();
		await page.waitForTimeout(500);

		// Verify panel header changed
		const panelHeader = page.locator('.panel-header h2');
		await expect(panelHeader).toContainText('Custom Position');
		console.log('   ✓ Panel shows "Custom Position"');

		// Verify piece palette exists
		const piecePalette = page.locator('.piece-palette');
		await expect(piecePalette).toBeVisible();
		console.log('   ✓ Piece palette visible');

		// Verify piece buttons exist (12 pieces + eraser = 13)
		const pieceBtns = page.locator('.piece-btn');
		await expect(pieceBtns).toHaveCount(13);
		console.log('   ✓ 13 piece buttons (12 pieces + eraser)');

		// Verify FEN input exists
		const fenInput = page.locator('input[placeholder="Paste FEN here..."]');
		await expect(fenInput).toBeVisible();
		console.log('   ✓ FEN input visible');

		// Verify action buttons
		await expect(page.locator('button:has-text("Undo")')).toBeVisible();
		await expect(page.locator('button:has-text("Clear Board")')).toBeVisible();
		await expect(page.locator('button:has-text("Play from Here")')).toBeVisible();
		console.log('   ✓ Edit mode action buttons visible');

		await page.screenshots.take('01-edit-mode-panel');
	});

	test('selecting a piece highlights it', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Click white queen button
		const whiteQueenBtn = page.locator('.piece-btn').nth(1); // white q
		await whiteQueenBtn.click();
		await page.waitForTimeout(200);

		// Verify it's active
		const activeBtn = page.locator('.piece-btn.active');
		await expect(activeBtn).toHaveCount(1);
		console.log('   ✓ Selected piece highlighted');

		await page.screenshots.take('02-piece-selected');
	});

	test('clear board works', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(2000);

		// Set white to human to prevent auto-move
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteBtns.first().click(); // White = Player
		await page.waitForTimeout(300);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Click Clear Board
		await page.locator('button:has-text("Clear Board")').click();
		await page.waitForTimeout(300);

		// Verify only 2 kings remain (clear board keeps kings for valid FEN)
		const svgs = page.locator('svg[viewBox="0 0 45 45"]');
		await expect(svgs).toHaveCount(2);
		console.log('   ✓ Board cleared - only 2 kings remain');

		await page.screenshots.take('03-cleared-board');
	});

	test('play from here button returns to play mode', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Click Play from Here
		await page.locator('button:has-text("Play from Here")').click();
		await page.waitForTimeout(500);

		// Verify panel header changed back
		const panelHeader = page.locator('.panel-header h2');
		await expect(panelHeader).toContainText('Game');
		console.log('   ✓ Returned to Game mode');

		await page.screenshots.take('04-back-to-play-mode');
	});

	test('FEN load shows error for invalid input', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Type invalid FEN
		const fenInput = page.locator('input[placeholder="Paste FEN here..."]');
		await fenInput.fill('not-a-fen');

		// Click Load
		await page.locator('.fen-input-row button:has-text("Load")').click();
		await page.waitForTimeout(300);

		// Verify error message
		const errorMsg = page.locator('.error-msg');
		await expect(errorMsg).toBeVisible();
		await expect(errorMsg).toContainText('Invalid FEN');
		console.log('   ✓ Error shown for invalid FEN');

		await page.screenshots.take('05-invalid-fen-error');
	});

	test('FEN load works for valid input', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(300);

		// Type valid FEN (starting position)
		const fenInput = page.locator('input[placeholder="Paste FEN here..."]');
		await fenInput.fill('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');

		// Click Load
		await page.locator('.fen-input-row button:has-text("Load")').click();
		await page.waitForTimeout(300);

		// Verify no error message
		const errorMsg = page.locator('.error-msg');
		await expect(errorMsg).not.toBeVisible();
		console.log('   ✓ Valid FEN accepted');

		// Verify pieces are on board
		const svgs = page.locator('svg[viewBox="0 0 45 45"]');
		await expect(svgs).toHaveCount(32);
		console.log('   ✓ 32 pieces rendered from FEN');

		await page.screenshots.take('06-valid-fen-loaded');
	});

	test('side to move toggle works in edit mode', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Set white to human to prevent auto-move
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteBtns.first().click(); // White = Player
		await page.waitForTimeout(200);

		// Enter edit mode
		await page.locator('button:has-text("Edit Position")').click();
		await page.waitForTimeout(500);

		// Verify White is active (since it's white's turn and engine didn't move)
		const whiteBtn = page.locator('.toggle-group.full button').first();
		await expect(whiteBtn).toHaveClass(/active/);
		console.log('   ✓ White is active by default');

		// Click Black
		const blackBtn = page.locator('.toggle-group.full button').nth(1);
		await blackBtn.click();
		await page.waitForTimeout(200);

		// Verify Black is now active
		await expect(blackBtn).toHaveClass(/active/);
		console.log('   ✓ Black is now active');

		await page.screenshots.take('07-side-to-move-toggle');
	});
});
