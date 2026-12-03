import { test, expect } from '../../lib/test-fixtures.js';

test.describe('Chess Board Visual', () => {
	test.setTimeout(60000);

	test('initial board renders correctly', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(1000);
		await page.screenshots.take('01-initial-board');

		const board = page.locator('[role="grid"]');
		await expect(board).toBeVisible();
		console.log('   ✓ Board grid rendered');

		const squares = page.locator('[role="gridcell"]');
		await expect(squares).toHaveCount(64);
		console.log('   ✓ 64 squares present');

		const svgs = page.locator('svg[viewBox="0 0 45 45"]');
		await expect(svgs).toHaveCount(32);
		console.log('   ✓ 32 pieces rendered');

		const rankLabels = page.locator('.rank-label');
		await expect(rankLabels).toHaveCount(8);
		console.log('   ✓ Rank labels present');

		const fileLabels = page.locator('.file-label');
		await expect(fileLabels).toHaveCount(8);
		console.log('   ✓ File labels present');
	});

	test('board colors alternate correctly', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		const a1 = page.locator('[aria-label="a1 white r"]');
		await expect(a1).toHaveClass(/dark/);
		console.log('   ✓ a1 is dark');

		const a8 = page.locator('[aria-label="a8 black r"]');
		await expect(a8).toHaveClass(/light/);
		console.log('   ✓ a8 is light');

		const e4 = page.locator('[aria-label="e4"]');
		await expect(e4).toHaveClass(/light/);
		console.log('   ✓ e4 is light');

		const d4 = page.locator('[aria-label="d4"]');
		await expect(d4).toHaveClass(/dark/);
		console.log('   ✓ d4 is dark');

		await page.screenshots.take('02-color-check');
	});

	test('white pieces have correct fill color', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		const whitePawn = page.locator('[aria-label="a2 white p"] svg');
		const fill = await whitePawn.locator('g').getAttribute('fill');
		expect(fill).toBe('#ffffff');
		console.log('   ✓ White pieces have white fill');

		const blackPawn = page.locator('[aria-label="a7 black p"] svg');
		const blackFill = await blackPawn.locator('g').getAttribute('fill');
		expect(blackFill).toBe('#222222');
		console.log('   ✓ Black pieces have dark fill');

		await page.screenshots.take('03-piece-colors');
	});

	test('side panel shows setup state', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(500);

		// Start button should be visible and say "Start"
		const startBtn = page.locator('.start-btn');
		await expect(startBtn).toBeVisible();
		await expect(startBtn).toContainText('Start');
		console.log('   ✓ Start button visible');

		// Status should say "Setup position"
		const statusText = await page.locator('.side-panel').textContent();
		expect(statusText).toContain('Setup position');
		console.log('   ✓ Setup status shown');

		// Piece palette visible
		const piecePalette = page.locator('.piece-palette');
		await expect(piecePalette).toBeVisible();
		console.log('   ✓ Piece palette visible');

		// FEN input visible
		const fenInput = page.locator('input[placeholder="Paste FEN here..."]');
		await expect(fenInput).toBeVisible();
		console.log('   ✓ FEN input visible');

		// Player toggles visible
		await expect(page.locator('.player-row').first()).toBeVisible();
		console.log('   ✓ Player config visible');

		await page.screenshots.take('04-setup-panel');
	});

	test('full page layout', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(1000);

		const app = page.locator('.app');
		const computedStyle = await app.evaluate(el => window.getComputedStyle(el).display);
		expect(computedStyle).toBe('flex');
		console.log('   ✓ Layout uses flexbox');

		const bodyBg = await page.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
		expect(bodyBg).toBe('rgb(18, 18, 18)');
		console.log('   ✓ Dark background (#121212)');

		await page.screenshots.take('05-full-layout');
	});

	test('start button begins game', async ({ page }) => {
		await page.goto('/');
		await page.waitForTimeout(2000);

		// Set both players to human for testing
		const whiteBtns = page.locator('.player-row').first().locator('.toggle-group button');
		await whiteBtns.first().click();
		await page.waitForTimeout(200);
		const blackBtns = page.locator('.player-row').nth(1).locator('.toggle-group button');
		await blackBtns.first().click();
		await page.waitForTimeout(200);

		// Click Start
		const startBtn = page.locator('.start-btn');
		await startBtn.click();
		await page.waitForTimeout(500);

		// Button should now say "Stop"
		await expect(startBtn).toContainText('Stop');
		console.log('   ✓ Button changed to Stop');

		// Status should show "White to move"
		const statusBox = page.locator('.status-box');
		await expect(statusBox).toBeVisible();
		await expect(statusBox).toContainText('White to move');
		console.log('   ✓ Status shows White to move');

		// Piece palette should be locked (disabled)
		const pieceBtns = page.locator('.piece-btn');
		const firstBtn = pieceBtns.first();
		await expect(firstBtn).toBeDisabled();
		console.log('   ✓ Piece palette locked');

		// FEN input should be disabled
		const fenInput = page.locator('input[placeholder="Paste FEN here..."]');
		await expect(fenInput).toBeDisabled();
		console.log('   ✓ FEN input locked');

		await page.screenshots.take('06-game-started');

		// Click Stop to go back to setup
		await startBtn.click();
		await page.waitForTimeout(500);
		await expect(startBtn).toContainText('Start');
		console.log('   ✓ Stopped - back to setup');

		await page.screenshots.take('07-game-stopped');
	});
});
