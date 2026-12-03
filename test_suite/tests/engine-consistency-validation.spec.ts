import { test, expect } from '@playwright/test';

test.describe('Engine Analysis Consistency Test', () => {
  test('should validate engine returns consistent results with 1000ms search', async ({ page }) => {
    test.setTimeout(60000);
    
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    const results = await page.evaluate(async () => {
      const iterations = 10;
      const searchTimeMs = 1000;
      const results: Array<{
        bestMove: string;
        depth: number;
        pvLength: number;
        score: number;
      }> = [];

      for (let i = 0; i < iterations; i++) {
        const worker = new Worker('/engine/rizzstock/rizzstock.js');
        
        const result = await new Promise<{bestMove: string; depth: number; pvLength: number; score: number}>((resolve) => {
          let bestMove = '';
          let depth = 0;
          let pvLength = 0;
          let score = 0;
          
          worker.onmessage = (e: MessageEvent) => {
            const line = typeof e.data === 'string' ? e.data : String(e.data);
            
            if (line === 'uciok' || line.includes('uciok')) {
              worker.postMessage('isready');
              return;
            }
            
            if (line === 'readyok' || line.includes('readyok')) {
              worker.postMessage('setoption name MultiPV value 1');
              worker.postMessage('setoption name Slow Mover value 100');
              worker.postMessage('position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
              worker.postMessage(`go movetime ${searchTimeMs}`);
              return;
            }

            if (line.startsWith('info') && line.includes('multipv')) {
              const depthMatch = line.match(/depth (\d+)/);
              const scoreMatch = line.match(/score cp (-?\d+)/);
              const pvMatch = line.match(/ pv (.+)/);
              
              if (depthMatch) depth = parseInt(depthMatch[1]);
              if (scoreMatch) score = parseInt(scoreMatch[1]);
              if (pvMatch) {
                const pv = pvMatch[1].trim();
                pvLength = pv.split(/\s+/).filter(m => m.length > 0).length;
              }
            }

            if (line.startsWith('bestmove')) {
              const moveMatch = line.match(/bestmove (\w+)/);
              if (moveMatch) bestMove = moveMatch[1];
              
              worker.terminate();
              resolve({ bestMove, depth, pvLength, score });
            }
          };

          worker.postMessage('uci');
        });

        results.push(result);
      }

      return results;
    });

    // Analyze results
    const bestMoves = results.map(r => r.bestMove);
    const depths = results.map(r => r.depth);
    const pvLengths = results.map(r => r.pvLength);
    const scores = results.map(r => r.score);

    const bestMoveConsistency = bestMoves.filter(m => m === 'e2e4').length;
    const avgDepth = depths.reduce((a, b) => a + b, 0) / depths.length;
    const minDepth = Math.min(...depths);
    const avgPvLength = pvLengths.reduce((a, b) => a + b, 0) / pvLengths.length;
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    console.log('\n=== Engine Consistency Results (10 iterations, 1000ms) ===');
    console.log(`Best move consistency: ${bestMoveConsistency}/10 (should be e2e4)`);
    console.log(`Depth: min=${minDepth}, avg=${avgDepth.toFixed(1)}`);
    console.log(`Score: avg=${avgScore.toFixed(0)} cp (range: ${Math.min(...scores)}-${Math.max(...scores)})`);
    console.log('\nDetailed results:');
    results.forEach((r, i) => {
      console.log(`  Run ${i + 1}: move=${r.bestMove}, depth=${r.depth}, score=${r.score}cp`);
    });

    // Validate consistency of what actually matters
    expect(bestMoveConsistency).toBe(10); // All should pick e2e4
    expect(minDepth).toBeGreaterThanOrEqual(15); // Minimum depth should be 15+
    expect(Math.abs(avgScore - 33)).toBeLessThan(10); // Score should be around +0.33 (within 10cp)
  });
});
