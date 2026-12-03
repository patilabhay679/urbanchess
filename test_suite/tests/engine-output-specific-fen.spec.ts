import { test, expect } from '@playwright/test';

test.describe('Engine Raw Output for Specific FEN', () => {
  test('should capture raw engine output for r1bq1rk1/ppp2ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R1BQ1RK1 w - - 3 8', async ({ page }) => {
    test.setTimeout(30000);
    
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    const fen = 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R1BQ1RK1 w - - 3 8';
    
    const result = await page.evaluate(async (targetFen) => {
      return new Promise((resolve) => {
        const worker = new Worker('/engine/rizzstock/rizzstock.js');
        const infoLines: string[] = [];
        let bestMove = '';
        
        worker.onmessage = (e: MessageEvent) => {
          const line = typeof e.data === 'string' ? e.data : String(e.data);
          
          if (line === 'uciok') {
            worker.postMessage('isready');
            return;
          }
          
          if (line === 'readyok') {
            worker.postMessage('setoption name MultiPV value 1');
            worker.postMessage('setoption name Slow Mover value 100');
            worker.postMessage(`position fen ${targetFen}`);
            worker.postMessage('go movetime 1000');
            return;
          }
          
          if (line.startsWith('info')) {
            infoLines.push(line);
          }
          
          if (line.startsWith('bestmove')) {
            bestMove = line;
            worker.terminate();
            resolve({ infoLines, bestMove });
          }
        };
        
        worker.postMessage('uci');
      });
    }, fen);

    console.log(`\nFEN: ${fen}\n`);
    result.infoLines.forEach(line => console.log(line));
    console.log(result.bestMove);

    expect(result.bestMove).toBeTruthy();
  });
});
