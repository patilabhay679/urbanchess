import { test as base, expect } from '@playwright/test';
import { ScreenshotHelper } from '../modules/screenshots.js';

// Extend Playwright's test with screenshot support and logging
export const test = base.extend({
	page: async ({ page }, use, testInfo) => {
		const testFile = testInfo.titlePath[0].split('/').pop().replace('.spec.js', '');
		const screenshots = new ScreenshotHelper(page, testFile);

		page.screenshots = screenshots;

		const errors = [];
		page.on('pageerror', err => {
			errors.push(err.message);
			console.error(`   ❌ Page error: ${err.message}`);
		});
		page.on('console', msg => {
			if (msg.type() === 'error') {
				errors.push(msg.text());
				console.error(`   ❌ Console error: ${msg.text()}`);
			}
		});

		await use(page);

		// Always take a final screenshot
		const finalScreenshotPath = `test-results/${testFile}-${testInfo.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-final.png`;
		await page.screenshot({ path: finalScreenshotPath, fullPage: true });
		console.log(`\n📸 Final screenshot: ${finalScreenshotPath}`);

		if (errors.length > 0) {
			console.error(`\n⚠ ${errors.length} error(s) captured during test`);
		}
	},
});

export { expect };
