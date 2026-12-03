import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('Page error:', msg.text());
  });
  
  console.log('Navigating to chess app...');
  await page.goto('http://localhost:5173', { timeout: 10000 });
  console.log('Page loaded');
  await page.waitForTimeout(1000);
  
  // The Edit Position section is expanded by default, so no need to click
  console.log('Edit Position section is expanded by default');
  
  // Load a Black-to-move position
  const blackPosition = '8/k1P3p1/pp6/5P2/8/6P1/P6q/2rQ1K2 b - - 2 30';
  
  const fenInput = await page.locator('input[placeholder="Paste FEN here..."]');
  await fenInput.fill(blackPosition);
  await page.locator('button:has-text("Load")').click();
  
  console.log('Position loaded, waiting for analysis...');
  await page.waitForTimeout(10000);
  
  await page.screenshot({ path: 'test-results/tactical-black-to-move.png', fullPage: true });
  console.log('Screenshot saved');
  
  const badges = await page.locator('.risk-reward').count();
  console.log(`Risk-reward badges found: ${badges}`);
  
  const candidateMoves = await page.locator('.move-uci').allTextContents();
  console.log('Candidate moves:', candidateMoves);
  
  const sources = await page.locator('.source-tag').allTextContents();
  console.log('Sources:', sources);
  
  await browser.close();
})();
