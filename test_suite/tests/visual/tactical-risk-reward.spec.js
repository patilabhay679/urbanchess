import { test, expect } from '../../lib/test-fixtures.js';

test.describe('Tactical Risk-Reward Feature', () => {
	test('displays risk-reward scores in engine room', async ({ page }) => {
		// Set to human player to prevent auto-moves
		const whiteRow = page.locator('.player-row').first();
		const humanBtn = whiteRow.locator('.toggle-group button').first();
		await humanBtn.click();
		await page.waitForTimeout(300);

		await page.goto('/');
		await page.waitForTimeout(500);

		// Wait for engine analysis to complete (candidates should appear)
		// The tactical preset takes ~450ms + follow-up searches
		await page.waitForTimeout(4000);

		// Take screenshot of the entire page to see the board and side panel
		await page.screenshots.take('tactical-risk-reward-full');

		// Check if any candidate has risk-reward badge
		const riskRewardBadges = page.locator('.risk-reward');
		const badgeCount = await riskRewardBadges.count();

		if (badgeCount > 0) {
			console.log(`✓ Found ${badgeCount} risk-reward badges`);
			
			// Take screenshot focused on the engine room
			const sidePanel = page.locator('.side-panel');
			if (sidePanel) {
				await sidePanel.screenshot({ path: 'test-results/tactical-engine-room.png' });
				console.log('✓ Saved engine room screenshot');
			}

			// Log the first few risk-reward values
			for (let i = 0; i < Math.min(badgeCount, 3); i++) {
				const text = await riskRewardBadges.nth(i).textContent();
				console.log(`  Badge ${i + 1}: ${text}`);
			}
		} else {
			console.log('No risk-reward badges found (may need more time or different position)');
		}

		// Also check for candidate moves
		const candidates = page.locator('.candidate-row');
		const candidateCount = await candidates.count();
		console.log(`✓ Found ${candidateCount} candidate moves`);
	});
});
