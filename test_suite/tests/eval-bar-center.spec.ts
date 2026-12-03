import { test } from '@playwright/test';

test('eval bar center alignment at 0.0', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('http://localhost:5173');
  await page.waitForLoadState('networkidle');

  // Position close to 0.0 eval — starting position is roughly equal
  const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  await page.locator('input[aria-label="FEN string input"]').fill(fen);
  await page.locator('input[aria-label="FEN string input"]').press('Enter');
  await page.waitForTimeout(500);
  await page.locator('.collapsible-header').click();
  await page.waitForTimeout(15000);

  const alignment = await page.evaluate(() => {
    const bar = document.querySelector('.eval-bar')!;
    const board = document.querySelector('.board')!;
    const barRect = bar.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();

    // Bar's 50% point in viewport Y
    const barMidpoint = barRect.top + barRect.height / 2;

    // Board grid: 8 rows of equal height. Center is between row 4 and 5.
    // The board grid area is the first 8 rows (excluding file labels at bottom).
    const sqHeight = boardRect.height * 8 / 9; // rough: grid is 8/9 of total (8 rows + 1 file label row)
    // Actually let's compute from the CSS: grid-template-rows: repeat(8, var(--sq)) 24px
    // The file labels row is 24px at the bottom.
    const gridHeight = boardRect.height - 24; // 8 squares
    const gridTop = boardRect.top;
    const boardCenter = gridTop + gridHeight / 2;

    return {
      barMidpoint,
      boardCenter,
      diff: barMidpoint - boardCenter,
      barHeight: barRect.height,
      boardHeight: boardRect.height,
      gridHeight,
    };
  });

  console.log('Alignment:', alignment);
  await page.screenshot({ path: 'eval-bar-center.png', fullPage: false });
});
