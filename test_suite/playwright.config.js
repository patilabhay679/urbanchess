import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	workers: 1,
	retries: 0,
	timeout: 30000,
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
		viewport: { width: 1280, height: 800 },
		headless: true,
		launchOptions: {
			args: ['--disable-gpu'],
		},
	},
	webServer: {
		command: 'cd .. && npm run dev',
		port: 5173,
		reuseExistingServer: true,
		timeout: 15000,
	},
});
