<script lang="ts">
  import type { CandidateMove } from '$lib/engine/engineAnalyzer';

  interface Props {
    score: number | null;
    scoreType: string | null;
    flipped: boolean;
    hoveredCandidate: CandidateMove | null;
    turn: 'w' | 'b';
    previewTurn: 'w' | 'b' | null;
  }

  let { score, scoreType, flipped, hoveredCandidate, turn, previewTurn }: Props = $props();

  function getWhitePercent(): number {
    const displayScore = hoveredCandidate?.score ?? score;
    const displayScoreType = hoveredCandidate?.scoreType ?? scoreType;

    if (displayScore === null) return 50;
    if (displayScoreType === 'mate') {
      const baseTurn = previewTurn ?? turn;
      const whiteWins = baseTurn === 'b' ? displayScore < 0 : displayScore > 0;
      return whiteWins ? 95 : 5;
    }

    let evalScore = displayScore;
    const baseTurn = previewTurn ?? turn;
    if (baseTurn === 'b') evalScore = -evalScore;

    const clamped = Math.max(-1000, Math.min(1000, evalScore));
    return 50 + (clamped / 1000) * 50;
  }

  let whitePct = $derived(getWhitePercent());
  let displayOrder = $derived(flipped ? 'column-reverse' : 'column');
</script>

<div class="eval-bar-container">
  <div class="eval-bar" style="flex-direction: {displayOrder}">
    <div class="black-portion" style="height: {100 - whitePct}%"></div>
    <div class="white-portion" style="height: {whitePct}%"></div>
  </div>
</div>

<style>
  .eval-bar-container {
    display: flex;
    align-items: flex-start;
    flex-shrink: 0;
    margin-top: 7px;
  }

  .eval-bar {
    width: 14px;
    height: min(960px, calc(100vh - 96px));
    position: relative;
    background: #1a1a1a;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .white-portion {
    background: #f0f0f0;
    transition: height 0.5s ease;
    width: 100%;
    flex-shrink: 0;
  }

  .black-portion {
    background: #2a2a2a;
    transition: height 0.5s ease;
    width: 100%;
    flex-shrink: 0;
  }
</style>
