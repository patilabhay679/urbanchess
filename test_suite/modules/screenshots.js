export class ScreenshotHelper {
	constructor(page, testFile) {
		this.page = page;
		this.testFile = testFile;
		this.counter = 1;
	}

	async take(name) {
		const paddedNum = String(this.counter).padStart(2, '0');
		const filename = `test-results/${this.testFile}-${paddedNum}-${name}.png`;
		await this.page.screenshot({ path: filename, fullPage: true });
		console.log(`   📸 Screenshot: ${filename}`);
		this.counter++;
		return filename;
	}

	async takeElement(selector, name) {
		const paddedNum = String(this.counter).padStart(2, '0');
		const filename = `test-results/${this.testFile}-${paddedNum}-${name}.png`;
		const el = this.page.locator(selector);
		await el.screenshot({ path: filename });
		console.log(`   📸 Element screenshot: ${filename}`);
		this.counter++;
		return filename;
	}

	reset() {
		this.counter = 1;
	}
}
