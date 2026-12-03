import { test, expect } from '@playwright/test';

test.describe('Engine 500ms Raw Output Analysis', () => {
  test('should capture raw engine output with 500ms search time', async ({ page }) => {
    test.setTimeout(60000);
    
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');

    const iterations = 3;
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`ENGINE RAW OUTPUT ANALYSIS - 500ms Search Time`);
    console.log(`${'='.repeat(80)}\n`);

    for (let i = 1; i <= iterations; i++) {
      console.log(`\n${'-'.repeat(80)}`);
      console.log(`RUN ${i} of ${iterations}`);
      console.log(`${'-'.repeat(80)}\n`);

      const result = await page.evaluate(async (iterationNum) => {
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
              // Set MultiPV to 1 for single best line
              worker.postMessage('setoption name MultiPV value 1');
              worker.postMessage('setoption name Slow Mover value 100');
              
              // Set starting position
              worker.postMessage('position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
              
              // Start 500ms search
              worker.postMessage('go movetime 500');
              return;
            }
            
            // Capture all info lines
            if (line.startsWith('info')) {
              infoLines.push(line);
            }
            
            // Capture final bestmove
            if (line.startsWith('bestmove')) {
              const match = line.match(/bestmove\s+(\S+)/);
              bestMove = match ? match[1] : '';
              worker.terminate();
              
              resolve({ infoLines, bestMove, iterationNum });
            }
          };
          
          worker.postMessage('uci');
        });
      }, i);

      console.log(`Iteration ${result.iterationNum}:`);
      console.log(`Final bestmove: ${result.bestMove}`);
      console.log(`Total info lines captured: ${result.infoLines.length}`);
      console.log(`\nDepth progression:\n`);
      
      // Parse and display info lines
      result.infoLines.forEach((line) => {
        // Parse depth
        const depthMatch = line.match(/depth\s+(\d+)/);
        if (!depthMatch) return;
        const depth = parseInt(depthMatch[1]);
        
        // Parse score (cp or mate)
        let scoreStr = '';
        if (line.includes('score cp')) {
          const cpMatch = line.match(/score cp\s+([+-]?\d+)/);
          if (cpMatch) {
            const cp = parseInt(cpMatch[1]);
            scoreStr = (cp > 0 ? `+${(cp/100).toFixed(2)}` : `${(cp/100).toFixed(2)}`);
          }
        } else if (line.includes('score mate')) {
          const mateMatch = line.match(/score mate\s+([+-]?\d+)/);
          if (mateMatch) {
            scoreStr = `M${mateMatch[1]}`;
          }
        }
        
        // Parse PV (everything after "pv ")
        const pvIdx = line.indexOf(' pv ');
        if (pvIdx === -1) return;
        const pvMoves = line.substring(pvIdx + 4).trim().split(/\s+/);
        
        // Check for bounds (lowerbound/upperbound)
        const boundMatch = line.match(/\s+(lowerbound|upperbound)\s+/);
        const bound = boundMatch ? ` [${boundMatch[1]}]` : '';
        
        console.log(`  depth ${depth.toString().padStart(2)}: ${scoreStr.padStart(7)}${bound}, ${pvMoves.length.toString().padStart(2)} moves: ${pvMoves.slice(0, 10).join(' ')}${pvMoves.length > 10 ? '...' : ''}`);
      });

      // Show last 3 info lines in full
      console.log(`\nLast 3 info lines (raw):`);
      result.infoLines.slice(-3).forEach(line => {
        console.log(`  ${line}`);
      });

      console.log('');
    }

    console.log(`${'='.repeat(80)}`);
    console.log(`Analysis complete - ${iterations} iterations finished`);
    console.log(`${'='.repeat(80)}\n`);

    // Just verify the test ran
    expect(true).toBe(true);
  });
});
