<script lang="ts">
  import { Chess, type Square } from 'chess.js';
  import type { CandidateMove, AnalysisSection } from '$lib/engine/engineAnalyzer';

  interface Props {
    sections: AnalysisSection[];
    fen: string;
    selectable?: boolean;
    loading?: boolean;
    onSelect?: (move: string) => void;
    onHover?: (candidate: CandidateMove) => void;
    onHoverEnd?: () => void;
    onPlayPV?: (candidate: CandidateMove) => void;
  }

  let { sections, fen, selectable = false, loading = false, onSelect, onHover, onHoverEnd, onPlayPV }: Props = $props();

  function uciToSAN(fenStr: string, uci: string): string {
    try {
      const chess = new Chess(fenStr);
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      const move = chess.move({ from, to, promotion });
      return move ? move.san : uci;
    } catch {
      return uci;
    }
  }

  function formatEval(score: number, scoreType: string): { text: string; cls: string } {
    if (scoreType === 'mate') {
      return { text: `M${score > 0 ? '+' : ''}${score}`, cls: 'mate' };
    }
    const cp = score / 100;
    const cls = cp > 0.1 ? 'positive' : cp < -0.1 ? 'negative' : 'neutral';
    return { text: `${cp > 0 ? '+' : ''}${cp.toFixed(1)}`, cls };
  }

  function formatPV(pv: string[], pvFen: string): string {
    if (pv.length === 0) return '';
    try {
      const chess = new Chess(pvFen);
      const sans: string[] = [];
      for (let i = 0; i < pv.length; i++) {
        const uci = pv[i];
        const from = uci.slice(0, 2);
        const to = uci.slice(2, 4);
        const promotion = uci.length > 4 ? uci[4] : undefined;
        const m = chess.move({ from, to, promotion });
        if (!m) {
          break;
        }
        sans.push(m.san);
      }
      return sans.join(' ');
    } catch {
      return pv.join(' ');
    }
  }

  function showRR(label: string): boolean {
    return label === 'Tactical';
  }
</script>

<div class="comparison-panel">
  {#if sections.length > 0 || loading}
    {#each sections as section}
      <div class="section">
        <div class="section-header">{section.label}</div>
        <table class="move-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Move</th>
              <th>Eval</th>
              <th>Dep</th>
              {#if showRR(section.label)}
                <th>RR</th>
              {/if}
              <th>PV</th>
            </tr>
          </thead>
          <tbody>
            {#each section.candidates as c, i}
              {@const rank = i + 1}
              {@const evalInfo = formatEval(c.score, c.scoreType)}
              {@const san = uciToSAN(fen, c.move)}
              <tr
                class:first={rank === 1 && section.label === 'Top'}
                class:selectable={selectable}
                onclick={() => selectable && onSelect?.(c.move)}
                onmouseenter={() => onHover?.(c)}
                onmouseleave={() => onHoverEnd?.()}
              >
                <td class="col-rank">{rank}</td>
                <td class="col-move">{c.move}[{san}]</td>
                <td class="col-eval"><span class="eval {evalInfo.cls}">{evalInfo.text}</span></td>
                <td class="col-depth">{c.depth}</td>
                {#if showRR(section.label)}
                  <td class="col-rr">{c.riskReward !== undefined ? (c.riskReward > 0 ? '+' + c.riskReward.toFixed(1) : c.riskReward.toFixed(1)) : ''}</td>
                {/if}
                <td
                  class="col-pv"
                  onmouseenter={(e) => { e.stopPropagation(); onPlayPV?.(c); }}
                  onmouseleave={(e) => { e.stopPropagation(); onHoverEnd?.(); }}
                >{formatPV(c.pv, fen)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/each}
    {#if loading}
      <div class="loading-section">
        <div class="loading-inner">
          <div class="spinner"></div>
          <span class="loading-text">Analyzing...</span>
        </div>
      </div>
    {/if}
  {/if}
</div>

<style>
  .comparison-panel {
    background: #1a1a1a;
    border: 1px solid #333;
    border-radius: 6px;
    padding: 4px;
  }

  .section {
    margin-bottom: 4px;
  }

  .section:last-child {
    margin-bottom: 0;
  }

  .section-header {
    font-size: 9px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
    padding: 2px 6px 4px;
  }

  .move-table {
    border-collapse: collapse;
    font-size: 11px;
  }

  .move-table thead th {
    font-size: 9px;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
    text-align: left;
    padding: 4px 6px;
    border-bottom: 1px solid #333;
    white-space: nowrap;
  }

  .move-table tbody td {
    padding: 3px 6px;
    border-bottom: 1px solid #2a2a2a;
    white-space: nowrap;
  }

  .move-table tbody tr:first-child {
    background: rgba(255, 153, 0, 0.03);
  }

  .move-table tbody tr.selectable {
    cursor: pointer;
  }

  .move-table tbody tr.selectable:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  .move-table tbody tr.selectable:active {
    background: rgba(255, 153, 0, 0.1);
  }

  .col-rank {
    color: #666;
    font-weight: 600;
  }

  .col-move {
    font-family: monospace;
    font-size: 12px;
    color: #e0e0e0;
    font-weight: 600;
  }

  .col-eval {
    font-family: monospace;
    font-size: 12px;
    font-weight: 700;
  }

  .col-depth {
    font-family: monospace;
    font-size: 11px;
    color: #666;
  }

  .col-rr {
    font-family: monospace;
    font-size: 11px;
    color: #f90;
    font-weight: 600;
  }

  .col-pv {
    font-family: monospace;
    font-size: 10px;
    color: #888;
    cursor: pointer;
  }

  .col-pv:hover {
    color: #ccc;
  }

  .eval.positive { color: #4a9; }
  .eval.negative { color: #e44; }
  .eval.neutral { color: #888; }
  .eval.mate { color: #f90; }

  .loading-section {
    padding: 8px;
    text-align: center;
  }

  .loading-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .spinner {
    width: 12px;
    height: 12px;
    border: 2px solid #333;
    border-top-color: #f90;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-text {
    font-size: 11px;
    color: #666;
    font-style: italic;
  }
</style>
