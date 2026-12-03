<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import ChessBoard from '$lib/components/ChessBoard.svelte';
  import SidePanel from '$lib/components/SidePanel.svelte';
  import AdUnit from '$lib/components/AdUnit.svelte';
  import EvalBar from '$lib/components/EvalBar.svelte';
  import { GameStore } from '$lib/stores/gameStore.svelte';
  import { AD_CONFIG } from '$lib/config/ads';

  const game = new GameStore();

  let keyHandler: ((e: KeyboardEvent) => void) | undefined;

  onMount(() => {
    keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        game.goBack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        game.goForward();
      }
    };
    document.addEventListener('keydown', keyHandler);
  });

  onDestroy(() => {
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
    }
  });
</script>

<div class="app">
  <div class="ad-area">
    <AdUnit
      slot={AD_CONFIG.slots.leftSkyscraper}
      format="vertical"
      style="width:160px;height:600px;"
    />
  </div>
  <div class="board-area">
    <EvalBar
      score={game.engineCandidates?.sections[0]?.candidates[0]?.score ?? null}
      scoreType={game.engineCandidates?.sections[0]?.candidates[0]?.scoreType ?? null}
      flipped={game.boardFlipped}
      hoveredCandidate={game.hoveredCandidate}
      turn={game.turn}
      previewTurn={game.previewTurn}
    />
    <ChessBoard store={game} />
  </div>
  <div class="panel-area">
    <SidePanel store={game} />
  </div>
  <div class="ad-area">
    <AdUnit
      slot={AD_CONFIG.slots.rightSkyscraper}
      format="vertical"
      style="width:160px;height:600px;"
    />
  </div>
</div>

<div class="mobile-ad">
  <AdUnit
    slot={AD_CONFIG.slots.bottomBanner}
    format="horizontal"
    style="width:100%;min-height:90px;"
  />
</div>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    background: #121212;
    font-family: 'Urbanist', sans-serif;
    overflow-x: hidden;
  }

  .app {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    gap: 20px;
    padding: 16px 16px 16px 16px;
    min-height: 100vh;
    box-sizing: border-box;
  }

  .ad-area {
    flex-shrink: 0;
    width: 160px;
  }

  .board-area {
    flex-shrink: 0;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    gap: 4px;
  }

  .panel-area {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
  }

  :global(.side-panel) {
    flex: 1;
  }

  .mobile-ad {
    display: none;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    padding: 8px 16px;
    box-sizing: border-box;
  }

  @media (max-width: 1400px) {
    .ad-area {
      display: none;
    }
  }

  @media (max-width: 1000px) {
    .app {
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 16px;
    }

    .board-area {
      flex: unset;
      width: 100%;
      max-width: 560px;
    }

    .panel-area {
      width: 100%;
      max-width: 420px;
    }

    .ad-area {
      display: none;
    }

    .mobile-ad {
      display: block;
    }
  }
</style>
