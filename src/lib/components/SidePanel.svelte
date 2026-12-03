<script lang="ts">
  import type { GameStore } from '$lib/stores/gameStore.svelte';
  import type { Color, PieceSymbol } from 'chess.js';
  import ChessPiece from './ChessPiece.svelte';
  import MoveComparison from './MoveComparison.svelte';

  interface Props {
    store: GameStore;
  }

  let { store }: Props = $props();

  let fenInput = $state('');
  let fenError = $state('');
  let analysisExpanded = $state(true); // Start expanded so users can easily load custom positions
  let settingsExpanded = $state(false);
  let fenCopied = $state(false);

  const pieceOptions: { color: Color; symbol: PieceSymbol }[] = [
    { color: 'w', symbol: 'k' },
    { color: 'w', symbol: 'q' },
    { color: 'w', symbol: 'b' },
    { color: 'w', symbol: 'n' },
    { color: 'w', symbol: 'r' },
    { color: 'w', symbol: 'p' },
    { color: 'b', symbol: 'k' },
    { color: 'b', symbol: 'q' },
    { color: 'b', symbol: 'b' },
    { color: 'b', symbol: 'n' },
    { color: 'b', symbol: 'r' },
    { color: 'b', symbol: 'p' },
  ];

  const paletteItems = [
    ...pieceOptions.slice(0, 6),
    null,
    ...pieceOptions.slice(6),
  ];

  function selectPiece(color: Color, symbol: PieceSymbol) {
    if (store.editPiece?.color === color && store.editPiece?.symbol === symbol) {
      store.setEditPiece(null);
    } else {
      store.setEditPiece({ color, symbol });
    }
  }

  function handleLoadFen() {
    const success = store.loadCustomFen(fenInput);
    if (success) {
      fenError = '';
      fenInput = '';
      analysisExpanded = true;
    } else {
      fenError = 'Invalid FEN string';
    }
  }

  function isPieceSelected(color: Color, symbol: PieceSymbol): boolean {
    return store.editPiece?.color === color && store.editPiece?.symbol === symbol;
  }

  function handleHeaderExpand() {
    analysisExpanded = !analysisExpanded;
    store.setEditMode(analysisExpanded);
    if (!analysisExpanded) {
      store.analyzeCurrentPosition();
    }
  }

  function handleSettingsExpand() {
    settingsExpanded = !settingsExpanded;
  }

  function handleCopyFen() {
    navigator.clipboard.writeText(store.fen).then(() => {
      fenCopied = true;
      setTimeout(() => {
        fenCopied = false;
      }, 1000);
    });
  }
</script>

<div class="side-panel">
  <div class="nav-row">
    <button class="nav-btn" onclick={() => store.goBack()} disabled={store.historyIndex <= 0}>← Back</button>
    <span class="nav-info">{store.historyIndex + 1} / {store.history.length}</span>
    <button class="nav-btn" onclick={() => store.goForward()} disabled={store.historyIndex >= store.history.length - 1}>Next →</button>
  </div>

  <div class="section">
    <h3>Side to Move</h3>
    <div class="toggle-group full">
      <button class:active={store.turn === 'w'} onclick={() => store.setTurnToMove('w')} aria-pressed={store.turn === 'w'}>White</button>
      <button class:active={store.turn === 'b'} onclick={() => store.setTurnToMove('b')} aria-pressed={store.turn === 'b'}>Black</button>
    </div>
  </div>

  <div class="divider"></div>

  <div class="section">
    <h3 class="collapsible-header" onclick={handleHeaderExpand}>
      <span class="header-left">
        <span class="header-text">{analysisExpanded ? 'Analyze Position' : 'Edit Position'}</span>
        <button class="edit-icon-btn" class:expanded={analysisExpanded} type="button" tabindex="-1">
          {#if analysisExpanded}
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          {:else}
            <svg viewBox="0 0 512 512" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0 C1.26 -0 2.52 -0.01 3.82 -0.01 C7.24 -0.02 10.66 -0.02 14.08 -0.01 C17.68 -0 21.28 -0.01 24.88 -0.01 C30.93 -0.02 36.97 -0.01 43.02 -0 C49.98 0.01 56.94 0.01 63.9 -0.01 C69.9 -0.01 75.91 -0.02 81.92 -0.01 C85.49 -0.01 89.07 -0.01 92.64 -0.01 C96.63 -0.02 100.62 -0.01 104.61 0 C105.77 -0 106.93 -0.01 108.13 -0.01 C123.83 0.07 137.14 2.95 148.83 14.06 C159.45 25.94 160.95 39.09 160.96 54.35 C160.97 55.66 160.97 56.96 160.98 58.31 C160.99 61.89 161 65.46 161 69.04 C161.01 71.27 161.01 73.51 161.01 75.75 C161.03 82.77 161.04 89.79 161.04 96.82 C161.05 104.89 161.06 112.97 161.09 121.04 C161.11 127.3 161.12 133.56 161.13 139.83 C161.13 143.56 161.13 147.29 161.15 151.02 C161.17 155.19 161.17 159.35 161.16 163.52 C161.17 164.74 161.18 165.96 161.19 167.21 C161.12 181.26 157.98 194.05 148.24 204.51 C136.81 215.34 124.27 217.56 109.13 217.53 C107.75 217.54 106.38 217.54 105.01 217.55 C101.3 217.56 97.59 217.56 93.88 217.56 C90.78 217.56 87.67 217.56 84.56 217.57 C77.23 217.58 69.9 217.58 62.56 217.57 C55.02 217.57 47.48 217.58 39.93 217.6 C33.44 217.62 26.94 217.63 20.45 217.62 C16.58 217.62 12.7 217.62 8.83 217.64 C5.19 217.65 1.55 217.65 -2.1 217.63 C-4.05 217.63 -6.01 217.64 -7.97 217.65 C-21.54 217.57 -33.37 214.23 -43.57 204.98 C-51.7 196.39 -56.3 185.2 -56.34 173.42 C-56.34 172.26 -56.35 171.09 -56.36 169.89 C-56.36 167.98 -56.36 167.98 -56.36 166.03 C-56.36 164.67 -56.37 163.31 -56.37 161.95 C-56.39 158.26 -56.39 154.57 -56.4 150.88 C-56.4 148.57 -56.4 146.26 -56.41 143.95 C-56.42 136.7 -56.43 129.46 -56.44 122.22 C-56.44 113.89 -56.46 105.55 -56.49 97.22 C-56.51 90.76 -56.52 84.31 -56.52 77.85 C-56.52 74 -56.53 70.15 -56.55 66.3 C-56.56 62.67 -56.56 59.05 -56.55 55.42 C-56.55 53.47 -56.57 51.53 -56.58 49.58 C-56.51 34.89 -52.9 23.61 -43.13 12.51 C-31.13 1.33 -15.64 -0.05 0 0 Z " fill="currentColor" transform="translate(339.197265625,26.7412109375)"/>
              <path d="M0 0 C1.38 -0.01 2.76 -0.01 4.14 -0.02 C7.86 -0.04 11.59 -0.04 15.32 -0.04 C17.66 -0.05 19.99 -0.05 22.33 -0.05 C30.49 -0.07 38.66 -0.08 46.82 -0.08 C54.4 -0.08 61.98 -0.1 69.56 -0.13 C76.1 -0.16 82.63 -0.17 89.16 -0.17 C93.05 -0.17 96.94 -0.17 100.84 -0.19 C104.5 -0.21 108.16 -0.21 111.83 -0.2 C113.79 -0.2 115.76 -0.21 117.72 -0.23 C131.66 -0.13 143.04 3.55 153.26 13.17 C163.48 24.05 165.56 35.81 165.55 50.21 C165.56 51.62 165.57 53.03 165.57 54.44 C165.59 58.25 165.6 62.07 165.6 65.88 C165.6 68.27 165.6 70.66 165.61 73.05 C165.63 81.41 165.64 89.76 165.63 98.11 C165.63 105.87 165.65 113.63 165.69 121.39 C165.71 128.07 165.72 134.75 165.72 141.44 C165.72 145.42 165.73 149.4 165.75 153.38 C165.77 157.13 165.77 160.88 165.75 164.63 C165.75 166.65 165.77 168.66 165.78 170.67 C165.69 184.4 161.98 194.09 152.7 204.04 C139.78 215.97 126.16 217.61 109.06 217.55 C107.81 217.55 106.56 217.56 105.28 217.56 C101.89 217.57 98.51 217.57 95.12 217.56 C91.55 217.55 87.99 217.56 84.42 217.56 C78.43 217.57 72.44 217.56 66.45 217.55 C59.56 217.54 52.67 217.54 45.79 217.55 C39.83 217.56 33.88 217.57 27.93 217.56 C24.39 217.56 20.85 217.56 17.32 217.56 C13.37 217.57 9.42 217.56 5.47 217.55 C4.32 217.55 3.17 217.56 1.99 217.56 C-12.76 217.49 -26.98 215.55 -38.15 205.03 C-48.54 193.62 -51.35 181.89 -51.27 166.73 C-51.28 165.31 -51.29 163.89 -51.3 162.47 C-51.32 158.66 -51.32 154.84 -51.31 151.02 C-51.3 147.82 -51.31 144.61 -51.32 141.41 C-51.33 133.85 -51.33 126.28 -51.31 118.72 C-51.3 110.95 -51.31 103.18 -51.34 95.41 C-51.37 88.71 -51.38 82.01 -51.37 75.3 C-51.37 71.32 -51.37 67.33 -51.39 63.34 C-51.41 59.58 -51.4 55.83 -51.38 52.08 C-51.37 50.06 -51.39 48.05 -51.4 46.04 C-51.26 32.18 -46.67 21.48 -37.08 11.58 C-26.39 1.64 -14.02 -0.01 0 0 Z " fill="currentColor" transform="translate(63.737060546875,267.70947265625)"/>
              <path d="M0 0 C4.3 3.05 7.47 7.12 8.79 12.27 C9.66 19.08 8.37 24.43 4.79 30.27 C1.44 34.2 -2.23 37.77 -5.96 41.33 C-6.96 42.3 -7.95 43.27 -8.94 44.24 C-11.35 46.6 -13.78 48.94 -16.21 51.27 C-15.49 51.27 -14.78 51.27 -14.04 51.27 C3.45 51.29 20.94 51.33 38.42 51.4 C46.88 51.44 55.34 51.46 63.79 51.47 C71.17 51.47 78.54 51.49 85.91 51.53 C89.82 51.55 93.72 51.56 97.62 51.56 C101.3 51.55 104.98 51.56 108.66 51.6 C110.64 51.61 112.62 51.6 114.6 51.58 C122.3 51.68 128.42 52.7 134.79 57.27 C139.02 61.86 140.59 66.61 140.93 72.81 C140.59 78.8 138.14 84.15 133.79 88.27 C126.49 92.86 119.23 92.85 110.82 92.82 C109.43 92.82 108.04 92.83 106.65 92.85 C102.9 92.87 99.15 92.88 95.4 92.88 C91.48 92.88 87.55 92.91 83.62 92.93 C76.19 92.97 68.77 92.99 61.34 93 C52.88 93.02 44.42 93.06 35.96 93.1 C18.57 93.18 1.18 93.23 -16.21 93.27 C-15.6 93.85 -14.98 94.44 -14.35 95.04 C-12.04 97.24 -9.74 99.46 -7.46 101.69 C-6.47 102.65 -5.48 103.6 -4.48 104.54 C2.62 111.28 8.11 117.41 9.1 127.44 C8.33 133.85 7.23 138.33 2.11 142.7 C-3.31 146.81 -8.34 148.14 -15.21 147.27 C-21.62 145.21 -26.23 141.98 -30.89 137.22 C-31.8 136.33 -31.8 136.33 -32.72 135.41 C-34.69 133.46 -36.63 131.5 -38.58 129.53 C-39.95 128.16 -41.33 126.79 -42.7 125.42 C-45.56 122.56 -48.42 119.69 -51.27 116.81 C-54.92 113.13 -58.59 109.46 -62.26 105.81 C-65.09 102.98 -67.92 100.15 -70.74 97.32 C-72.09 95.96 -73.44 94.61 -74.79 93.26 C-76.68 91.38 -78.56 89.48 -80.44 87.58 C-81.27 86.75 -81.27 86.75 -82.13 85.91 C-85.96 81.98 -88.05 78.46 -88.33 72.93 C-88.25 72.21 -88.17 71.5 -88.09 70.77 C-88.02 70.06 -87.96 69.35 -87.89 68.61 C-86.19 62.77 -81.69 58.44 -77.48 54.24 C-76.92 53.67 -76.36 53.1 -75.78 52.51 C-73.94 50.64 -72.08 48.78 -70.23 46.92 C-68.93 45.61 -67.64 44.31 -66.34 43 C-63.63 40.28 -60.92 37.55 -58.2 34.83 C-54.73 31.35 -51.27 27.86 -47.82 24.37 C-45.15 21.67 -42.47 18.98 -39.79 16.29 C-38.51 15.01 -37.24 13.73 -35.97 12.44 C-25.92 2.24 -14.82 -8.35 0 0 Z " fill="currentColor" transform="translate(100.2109375,63.73046875)"/>
              <path d="M0 0 C2.41 1.76 4.46 3.78 6.55 5.91 C7.45 6.79 7.45 6.79 8.37 7.7 C10.34 9.65 12.29 11.61 14.24 13.57 C15.61 14.94 16.98 16.31 18.35 17.67 C21.22 20.53 24.08 23.4 26.93 26.28 C30.57 29.95 34.24 33.6 37.92 37.25 C40.75 40.06 43.57 42.89 46.39 45.72 C47.74 47.07 49.09 48.42 50.45 49.76 C52.34 51.65 54.22 53.54 56.09 55.45 C56.93 56.27 56.93 56.27 57.78 57.1 C61.89 61.33 64.81 66.03 65.1 72.06 C64.49 79.88 59.42 84.88 54.17 90.14 C53.59 90.72 53.02 91.3 52.43 91.9 C50.55 93.81 48.66 95.71 46.77 97.61 C45.45 98.93 44.12 100.26 42.8 101.59 C40.04 104.37 37.27 107.15 34.5 109.92 C30.96 113.47 27.44 117.03 23.92 120.6 C21.2 123.34 18.47 126.08 15.73 128.82 C14.43 130.13 13.13 131.44 11.84 132.75 C10.02 134.6 8.19 136.42 6.35 138.25 C5.83 138.79 5.3 139.33 4.76 139.89 C-0 144.56 -5.35 147.07 -12.06 147.38 C-19.05 146.71 -23.45 144.31 -28 139 C-31.59 134.26 -32.34 129.47 -31.77 123.68 C-29.95 115.21 -23.94 109.88 -18 104 C-16.1 102.1 -14.19 100.19 -12.29 98.29 C-11.78 97.78 -11.27 97.27 -10.75 96.75 C-9.5 95.5 -8.25 94.25 -7 93 C-7.72 93 -8.44 93 -9.18 93 C-26.7 92.96 -44.22 92.9 -61.74 92.82 C-70.21 92.78 -78.68 92.74 -87.15 92.73 C-94.54 92.72 -101.93 92.69 -109.31 92.65 C-113.22 92.62 -117.13 92.61 -121.04 92.61 C-124.73 92.61 -128.41 92.59 -132.09 92.56 C-134.08 92.55 -136.07 92.55 -138.06 92.56 C-146.11 92.47 -151.83 91.68 -158.06 86.18 C-158.51 85.61 -158.97 85.03 -159.44 84.44 C-159.91 83.86 -160.38 83.28 -160.87 82.68 C-164.15 77.8 -163.4 71.62 -163 66 C-161.29 60.57 -157.64 57.14 -153 54 C-149.22 52.21 -146.22 51.74 -142.05 51.72 C-140.85 51.71 -139.66 51.7 -138.43 51.69 C-137.13 51.69 -135.83 51.68 -134.49 51.68 C-133.1 51.67 -131.71 51.66 -130.32 51.65 C-126.55 51.62 -122.79 51.61 -119.02 51.6 C-115.08 51.58 -111.14 51.55 -107.21 51.53 C-99.75 51.48 -92.3 51.44 -84.84 51.41 C-76.35 51.37 -67.86 51.32 -59.38 51.27 C-41.92 51.17 -24.46 51.08 -7 51 C-7.83 50.18 -7.83 50.18 -8.68 49.35 C-11.21 46.86 -13.73 44.37 -16.25 41.88 C-17.12 41.02 -18 40.16 -18.89 39.28 C-31.07 27.2 -31.07 27.2 -31.31 17.31 C-31.24 10.22 -29.64 5.64 -24.62 0.62 C-16.49 -4.41 -8.34 -4.16 0 0 Z " fill="currentColor" transform="translate(435,304)"/>
            </svg>
          {/if}
        </button>
      </span>
    </h3>
    {#if analysisExpanded}
      <div class="fen-subsection">
        <h3>FEN String</h3>
        <input type="text" bind:value={fenInput} placeholder="Paste FEN and press Enter..." class:fen-error={!!fenError} aria-label="FEN string input" onkeydown={(e) => { if (e.key === 'Enter') handleLoadFen(); }} />
        {#if fenError}
          <p class="error-msg">{fenError}</p>
        {/if}
        <div class="fen-display-row">
          <p class="current-fen">{store.fen}</p>
          <button class="copy-fen-btn" onclick={handleCopyFen} title="Copy FEN" aria-label="Copy FEN to clipboard">
            {#if fenCopied}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            {:else}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
            {/if}
          </button>
        </div>
      </div>
      <p class="hint">Click a piece, then click a square to place. Use the dropper to pick from board. Right-click to remove.</p>
      <div class="piece-palette">
        {#each pieceOptions.slice(0, 6) as piece}
          <button
            class="piece-btn"
            class:active={isPieceSelected(piece.color, piece.symbol)}
            onclick={() => selectPiece(piece.color, piece.symbol)}
            title="White {piece.symbol.toUpperCase()}"
            aria-pressed={isPieceSelected(piece.color, piece.symbol)}
          >
            <ChessPiece color={piece.color} symbol={piece.symbol} />
          </button>
        {/each}
        <button class="piece-btn flip-btn" onclick={() => store.flipBoard()} title="Flip Board" aria-label="Flip board">
          <svg viewBox="0 0 512 512" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M191.88,319.63c1-.03,2.01-.06,3.05-.09c6.38,.96,10.8,5.86,15.32,10.15c1.15,1.07,2.3,2.15,3.45,3.22c.56,.53,1.12,1.06,1.7,1.6c2.2,2.05,4.43,4.05,6.66,6.05c3.67,3.29,7.31,6.61,10.94,9.94c3.65,3.35,7.31,6.69,11,10c4.21,3.78,8.38,7.59,12.54,11.41c3.14,2.88,6.29,5.75,9.46,8.59c4.21,3.78,8.38,7.59,12.54,11.41c3.14,2.88,6.29,5.75,9.46,8.59c4.21,3.78,8.38,7.59,12.54,11.41c3.14,2.88,6.29,5.75,9.46,8.59c4.21,3.78,8.38,7.59,12.54,11.41c3.14,2.88,6.29,5.75,9.46,8.59c4.21,3.78,8.38,7.59,12.54,11.41c3.14,2.88,6.29,5.75,9.46,8.59c4.2,3.77,8.37,7.57,12.52,11.4c4.07,3.75,8.23,7.41,12.42,11.03c4.19,4.21,5.86,8.14,6.06,14.07c-.87,4.89-2.22,8.74-6.06,12c-4.1,2.79-5.93,3.13-10.85,3.13c-1.27,.01-2.54,.01-3.85,.02c-1.42,0-2.84,0-4.26,0c-1.5,0-3,0-4.5,.01c-4.13,.01-8.26,.01-12.4,.01c-4.45,.01-8.9,.02-13.36,.03c-10.76,.02-21.52,.03-32.28,.04c-5.06,0-10.13,.01-15.19,.01c-16.83,.02-33.66,.03-50.48,.04c-4.37,0-8.74,0-13.11,.01c-.54,0-.54,0-3.29,0c-17.6,0-35.19,.03-52.79,.06c-18.06,.04-36.11,.05-54.17,.06c-10.14,0-20.28,.01-30.43,.03c-8.63,.03-17.27,.03-25.9,.02c-4.41,0-8.82,0-13.23,.02c-4.03,.02-8.07,.02-12.1,0c-1.46,0-2.92,0-4.38,.02c-1.98,.01-3.97,0-5.95-.02c-.55,.01-.55,.01-3.34,.01c-4.96-.8-8.06-3.43-11.45-7C-.72,500.44-.97,495.48,0,490c2.83-5.27,6.88-8.97,11.25-12.94c.68-.62,1.35-1.24,2.05-1.88c3.82-3.51,7.69-6.97,11.62-10.35c3.45-3.03,6.8-6.17,10.16-9.29c4.1-3.79,8.23-7.54,12.39-11.26c2.86-2.58,5.7-5.18,8.53-7.78c4.45-4.09,8.94-8.15,13.44-12.19c2.87-2.59,5.71-5.2,8.56-7.81c4.45-4.09,8.94-8.15,13.44-12.19c2.87-2.59,5.71-5.2,8.56-7.81c4.45-4.09,8.94-8.15,13.44-12.19c2.87-2.59,5.71-5.2,8.56-7.81c4.45-4.09,8.94-8.15,13.44-12.19c2.87-2.59,5.71-5.2,8.56-7.81c4.45-4.09,8.94-8.15,13.44-12.19c2.87-2.59,5.71-5.2,8.56-7.81c1.01-.93,2.02-1.85,3.03-2.78c1.94-1.78,3.88-3.56,5.81-5.35c.44-.4,.44-.4,2.66-2.43c.77-.72,1.55-1.43,2.34-2.16c4-3.3,6.85-4.09,12.04-4.15Z" fill="currentColor"/>
            <path d="M16.41-.5c1.27-.01,2.55-.02,3.86-.03c1.41,0,2.82,.01,4.23,.02c1.5,0,3-.01,4.51-.02c4.12-.01,8.25-.01,12.37,.01c4.45,.01,8.9-.01,13.35-.02c8.72-.02,17.43-.01,26.15,0c7.08,.01,14.17,.01,21.25,0c1.01,0,2.02,0,3.05,0c2.05,0,4.1,0,6.14,0c19.2-.01,38.4,0,57.6,.02c16.48,.02,32.96,.02,49.44,0c19.13-.02,38.26-.03,57.39-.02c2.04,0,4.08,0,6.12,0c.5,.01,.5,.01,3.04,.01c7.08,0,14.15-.01,21.23-.02c8.62-.01,17.24,0,25.86,.02c4.4,.01,8.8,.01,13.2,0c4.03-.01,8.05-.01,12.08,.02c1.46,0,2.92,0,4.37-.01c1.98-.01,3.96,0,5.94,.02c1.1,0,2.2,0,3.34,0c4.95,.81,8.05,3.43,11.45,7c2.34,5.06,2.59,10.02,1.62,15.5c-2.98,5.66-7.6,9.66-12.25,13.94c-.73,.67-1.45,1.35-2.2,2.05c-4.16,3.87-8.39,7.64-12.68,11.37c-2.8,2.45-5.52,4.98-8.24,7.52c-4.67,4.32-9.37,8.6-14.1,12.84c-2.86,2.58-5.7,5.18-8.53,7.78c-4.45,4.09-8.94,8.15-13.44,12.19c-2.87,2.59-5.71,5.2-8.56,7.81c-4.45,4.09-8.94,8.15-13.44,12.19c-2.87,2.59-5.71,5.2-8.56,7.81c-4.45,4.09-8.94,8.15-13.44,12.19c-2.87,2.59-5.71,5.2-8.56,7.81c-4.45,4.09-8.94,8.15-13.44,12.19c-2.87,2.59-5.71,5.2-8.56,7.81c-4.45,4.09-8.93,8.15-13.44,12.18c-1.84,1.67-3.68,3.35-5.5,5.04c-18.74,17.4-18.74,17.4-26.81,17.59c-1.03,.04-2.05,.08-3.11,.12c-6.43-.88-10.85-5.81-15.39-10.12c-1.15-1.07-2.3-2.15-3.45-3.22c-.56-.53-1.12-1.06-1.7-1.6c-2.2-2.05-4.43-4.05-6.66-6.05c-3.67-3.29-7.31-6.61-10.94-9.94c-3.65-3.35-7.31-6.69-11-10c-4.21-3.78-8.38-7.59-12.54-11.41c-3.14-2.88-6.29-5.75-9.46-8.59c-4.21-3.78-8.38-7.59-12.54-11.41c-3.14-2.88-6.29-5.75-9.46-8.59c-4.21-3.78-8.38-7.59-12.54-11.41c-3.14-2.88-6.29-5.75-9.46-8.59c-4.21-3.78-8.38-7.59-12.54-11.41c-3.14-2.88-6.29-5.75-9.46-8.59c-4.21-3.78-8.38-7.59-12.54-11.41c-3.14-2.88-6.29-5.75-9.46-8.59c-4.2-3.77-8.37-7.57-12.52-11.4c-4.07-3.75-8.23-7.41-12.42-11.03C1.03,25.02-.43,21.78-.44,16.06C-.29,10.9,.34,7.86,4,4C8.27,.7,11.01-.5,16.41-.5ZM59,32c5.58,6.7,5.58,6.7,8.5,9.13c3.71,3.16,7.3,6.43,10.88,9.75c4.66,4.32,9.36,8.6,14.09,12.84c2.86,2.58,5.7,5.18,8.53,7.78c3.65,3.35,7.31,6.69,11,10c4.21,3.78,8.38,7.59,12.54,11.41c3.14,2.88,6.29" fill="#000000"/>
            <path d="M442,82c27.17,12.69,47.98,57.6,57.79,84.34c3.68,10.39,6.8,20.9,9.21,31.66c.17,.71,.33,1.42,.5,2.15c5.31,23.83,5.04,53.09-.5,76.85c-.2,.89-.4,1.78-.6,2.69C500.39,314.88,484.59,347.6,461,375c1.56,3.74,3.86,6.09,6.73,8.92c.47,.48,.95,.95,1.44,1.44c1.04,1.03,2.08,2.05,3.12,3.08c1.64,1.61,3.28,3.24,4.91,4.86c3.47,3.45,6.95,6.89,10.43,10.33c4.03,3.98,8.07,7.98,12.09,11.98c1.62,1.6,3.24,3.2,4.86,4.8c.99,.97,1.97,1.95,2.95,2.93c.87,.85,1.73,1.71,2.62,2.59C512,428,512,428,512,430c-42.67,0-85.33,0-128,0c0-43,0-86,0-129c4.14,3.55,8.01,6.88,11.8,10.72c.44,.44,.44,.44,2.65,2.67c.92,.93,1.84,1.86,2.79,2.82c.97,.98,1.94,1.96,2.91,2.93c4.1,4.13,8.2,8.26,12.28,12.39c2.52,2.54,5.04,5.08,7.56,7.61c.95,.96,1.91,1.93,2.86,2.89c1.33,1.35,2.66,2.69,3.99,4.03c.76,.76,1.52,1.52,2.3,2.31C435,351,435,351,437,351c1.75-2.06,3.35-4.12,4.94-6.31c.48-.67,.97-1.34,1.47-2.03C457.56,322.74,468.06,300.7,474,277c.21-.81,.42-1.62,.64-2.45c6.08-24.29,5.77-52.38-.64-76.55c-.21-.8-.42-1.59-.63-2.41C464.11,161.48,445.56,130.4,420,106c4.27-6.09,9.06-11.31,14.38-16.5c.73-.73,1.47-1.45,2.23-2.2c1.79-1.77,3.59-3.54,5.39-5.3Z" fill="currentColor"/>
            <path d="M287,224c21.67,0,43.33,0,65,0c0,21.33,0,42.67,0,64c-21.67,0-43.33,0-65,0c0-21.33,0-42.67,0-64Z" fill="currentColor"/>
            <path d="M192,224c21.33,0,42.67,0,64,0c0,21.33,0,42.67,0,64c-21.33,0-42.67,0-64,0c0-21.33,0-42.67,0-64Z" fill="currentColor"/>
            <path d="M96,224c21.33,0,42.67,0,64,0c0,21.33,0,42.67,0,64c-21.33,0-42.67,0-64,0c0-21.33,0-42.67,0-64Z" fill="currentColor"/>
            <path d="M0,224c21.33,0,42.67,0,64,0c0,21.33,0,42.67,0,64c-21.33,0-42.67,0-64,0c0-21.33,0-42.67,0-64Z" fill="currentColor"/>
          </svg>
        </button>
        {#each pieceOptions.slice(6) as piece}
          <button
            class="piece-btn black"
            class:active={isPieceSelected(piece.color, piece.symbol)}
            onclick={() => selectPiece(piece.color, piece.symbol)}
            title="Black {piece.symbol.toUpperCase()}"
            aria-pressed={isPieceSelected(piece.color, piece.symbol)}
          >
            <ChessPiece color={piece.color} symbol={piece.symbol} />
          </button>
        {/each}
        <button class="piece-btn eraser" class:active={store.eyedropperMode} onclick={() => store.toggleEyedropperMode()} title="Pick piece from board" aria-pressed={store.eyedropperMode}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m2 22 1-1h3l9-9"/>
            <path d="M3 21v-3l9-9"/>
            <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9"/>
          </svg>
        </button>
      </div>

      <div class="actions">
        <button onclick={() => store.clearAllPieces()}>Clear Board</button>
        <button onclick={() => store.resetGame()} class="secondary">Reset</button>
      </div>
    {/if}
  </div>

  <div class="settings-section">
    <h3 class="collapsible-header" onclick={handleSettingsExpand}>
      <span class="header-left">
        <span class="header-text">Settings</span>
        <button class="edit-icon-btn" class:expanded={settingsExpanded} type="button" tabindex="-1">
          {#if settingsExpanded}
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          {:else}
            <svg viewBox="0 0 512 512" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0 C1.26 -0 2.52 -0.01 3.82 -0.01 C7.24 -0.02 10.66 -0.02 14.08 -0.01 C17.68 -0 21.28 -0.01 24.88 -0.01 C30.93 -0.02 36.97 -0.01 43.02 -0 C49.98 0.01 56.94 0.01 63.9 -0.01 C69.9 -0.01 75.91 -0.02 81.92 -0.01 C85.49 -0.01 89.07 -0.01 92.64 -0.01 C96.63 -0.02 100.62 -0.01 104.61 0 C105.77 -0 106.93 -0.01 108.13 -0.01 C123.83 0.07 137.14 2.95 148.83 14.06 C159.45 25.94 160.95 39.09 160.96 54.35 C160.97 55.66 160.97 56.96 160.98 58.31 C160.99 61.89 161 65.46 161 69.04 C161.01 71.27 161.01 73.51 161.01 75.75 C161.03 82.77 161.04 89.79 161.04 96.82 C161.05 104.89 161.06 112.97 161.09 121.04 C161.11 127.3 161.12 133.56 161.13 139.83 C161.13 143.56 161.13 147.29 161.15 151.02 C161.17 155.19 161.17 159.35 161.16 163.52 C161.17 164.74 161.18 165.96 161.19 167.21 C161.12 181.26 157.98 194.05 148.24 204.51 C136.81 215.34 124.27 217.56 109.13 217.53 C107.75 217.54 106.38 217.54 105.01 217.55 C101.3 217.56 97.59 217.56 93.88 217.56 C90.78 217.56 87.67 217.56 84.56 217.57 C77.23 217.58 69.9 217.58 62.56 217.57 C55.02 217.57 47.48 217.58 39.93 217.6 C33.44 217.62 26.94 217.63 20.45 217.62 C16.58 217.62 12.7 217.62 8.83 217.64 C5.19 217.65 1.55 217.65 -2.1 217.63 C-4.05 217.63 -6.01 217.64 -7.97 217.65 C-21.54 217.57 -33.37 214.23 -43.57 204.98 C-51.7 196.39 -56.3 185.2 -56.34 173.42 C-56.34 172.26 -56.35 171.09 -56.36 169.89 C-56.36 167.98 -56.36 167.98 -56.36 166.03 C-56.36 164.67 -56.37 163.31 -56.37 161.95 C-56.39 158.26 -56.39 154.57 -56.4 150.88 C-56.4 148.57 -56.4 146.26 -56.41 143.95 C-56.42 136.7 -56.43 129.46 -56.44 122.22 C-56.44 113.89 -56.46 105.55 -56.49 97.22 C-56.51 90.76 -56.52 84.31 -56.52 77.85 C-56.52 74 -56.53 70.15 -56.55 66.3 C-56.56 62.67 -56.56 59.05 -56.55 55.42 C-56.55 53.47 -56.57 51.53 -56.58 49.58 C-56.51 34.89 -52.9 23.61 -43.13 12.51 C-31.13 1.33 -15.64 -0.05 0 0 Z" fill="currentColor" transform="translate(339.197265625,26.7412109375)"/>
              <path d="M0 0 C1.38 -0.01 2.76 -0.01 4.14 -0.02 C7.86 -0.04 11.59 -0.04 15.32 -0.04 C17.66 -0.05 19.99 -0.05 22.33 -0.05 C30.49 -0.07 38.66 -0.08 46.82 -0.08 C54.4 -0.08 61.98 -0.1 69.56 -0.13 C76.1 -0.16 82.63 -0.17 89.16 -0.17 C93.05 -0.17 96.94 -0.17 100.84 -0.19 C104.5 -0.21 108.16 -0.21 111.83 -0.2 C113.79 -0.2 115.76 -0.21 117.72 -0.23 C131.66 -0.13 143.04 3.55 153.26 13.17 C163.48 24.05 165.56 35.81 165.55 50.21 C165.56 51.62 165.57 53.03 165.57 54.44 C165.59 58.25 165.6 62.07 165.6 65.88 C165.6 68.27 165.6 70.66 165.61 73.05 C165.63 81.41 165.64 89.76 165.63 98.11 C165.63 105.87 165.65 113.63 165.69 121.39 C165.71 128.07 165.72 134.75 165.72 141.44 C165.72 145.42 165.73 149.4 165.75 153.38 C165.77 157.13 165.77 160.88 165.75 164.63 C165.75 166.65 165.77 168.66 165.78 170.67 C165.69 184.4 161.98 194.09 152.7 204.04 C139.78 215.97 126.16 217.61 109.06 217.55 C107.81 217.55 106.56 217.56 105.28 217.56 C101.89 217.57 98.51 217.57 95.12 217.56 C91.55 217.55 87.99 217.56 84.42 217.56 C78.43 217.57 72.44 217.56 66.45 217.55 C59.56 217.54 52.67 217.54 45.79 217.55 C39.83 217.56 33.88 217.57 27.93 217.56 C24.39 217.56 20.85 217.56 17.32 217.56 C13.37 217.57 9.42 217.56 5.47 217.55 C4.32 217.55 3.17 217.56 1.99 217.56 C-12.76 217.49 -26.98 215.55 -38.15 205.03 C-48.54 193.62 -51.35 181.89 -51.27 166.73 C-51.28 165.31 -51.29 163.89 -51.3 162.47 C-51.32 158.66 -51.32 154.84 -51.31 151.02 C-51.3 147.82 -51.31 144.61 -51.32 141.41 C-51.33 133.85 -51.33 126.28 -51.31 118.72 C-51.3 110.95 -51.31 103.18 -51.34 95.41 C-51.37 88.71 -51.38 82.01 -51.37 75.3 C-51.37 71.32 -51.37 67.33 -51.39 63.34 C-51.41 59.58 -51.4 55.83 -51.38 52.08 C-51.37 50.06 -51.39 48.05 -51.4 46.04 C-51.26 32.18 -46.67 21.48 -37.08 11.58 C-26.39 1.64 -14.02 -0.01 0 0 Z" fill="currentColor" transform="translate(63.737060546875,267.70947265625)"/>
              <path d="M0 0 C4.3 3.05 7.47 7.12 8.79 12.27 C9.66 19.08 8.37 24.43 4.79 30.27 C1.44 34.2 -2.23 37.77 -5.96 41.33 C-6.96 42.3 -7.95 43.27 -8.94 44.24 C-11.35 46.6 -13.78 48.94 -16.21 51.27 C-15.49 51.27 -14.78 51.27 -14.04 51.27 C3.45 51.29 20.94 51.33 38.42 51.4 C46.88 51.44 55.34 51.46 63.79 51.47 C71.17 51.47 78.54 51.49 85.91 51.53 C89.82 51.55 93.72 51.56 97.62 51.56 C101.3 51.55 104.98 51.56 108.66 51.6 C110.64 51.61 112.62 51.6 114.6 51.58 C122.3 51.68 128.42 52.7 134.79 57.27 C139.02 61.86 140.59 66.61 140.93 72.81 C140.59 78.8 138.14 84.15 133.79 88.27 C126.49 92.86 119.23 92.85 110.82 92.82 C109.43 92.82 108.04 92.83 106.65 92.85 C102.9 92.87 99.15 92.88 95.4 92.88 C91.48 92.88 87.55 92.91 83.62 92.93 C76.19 92.97 68.77 92.99 61.34 93 C52.88 93.02 44.42 93.06 35.96 93.1 C18.57 93.18 1.18 93.23 -16.21 93.27 C-15.6 93.85 -14.98 94.44 -14.35 95.04 C-12.04 97.24 -9.74 99.46 -7.46 101.69 C-6.47 102.65 -5.48 103.6 -4.48 104.54 C2.62 111.28 8.11 117.41 9.1 127.44 C8.33 133.85 7.23 138.33 2.11 142.7 C-3.31 146.81 -8.34 148.14 -15.21 147.27 C-21.62 145.21 -26.23 141.98 -30.89 137.22 C-31.8 136.33 -31.8 136.33 -32.72 135.41 C-34.69 133.46 -36.63 131.5 -38.58 129.53 C-39.95 128.16 -41.33 126.79 -42.7 125.42 C-45.56 122.56 -48.42 119.69 -51.27 116.81 C-54.92 113.13 -58.59 109.46 -62.26 105.81 C-65.09 102.98 -67.92 100.15 -70.74 97.32 C-72.09 95.96 -73.44 94.61 -74.79 93.26 C-76.68 91.38 -78.56 89.48 -80.44 87.58 C-81.27 86.75 -81.27 86.75 -82.13 85.91 C-85.96 81.98 -88.05 78.46 -88.33 72.93 C-88.25 72.21 -88.17 71.5 -88.09 70.77 C-88.02 70.06 -87.96 69.35 -87.89 68.61 C-86.19 62.77 -81.69 58.44 -77.48 54.24 C-76.92 53.67 -76.36 53.1 -75.78 52.51 C-73.94 50.64 -72.08 48.78 -70.23 46.92 C-68.93 45.61 -67.64 44.31 -66.34 43 C-63.63 40.28 -60.92 37.55 -58.2 34.83 C-54.73 31.35 -51.27 27.86 -47.82 24.37 C-45.15 21.67 -42.47 18.98 -39.79 16.29 C-38.51 15.01 -37.24 13.73 -35.97 12.44 C-25.92 2.24 -14.82 -8.35 0 0 Z" fill="currentColor" transform="translate(100.2109375,63.73046875)"/>
              <path d="M0 0 C2.41 1.76 4.46 3.78 6.55 5.91 C7.45 6.79 7.45 6.79 8.37 7.7 C10.34 9.65 12.29 11.61 14.24 13.57 C15.61 14.94 16.98 16.31 18.35 17.67 C21.22 20.53 24.08 23.4 26.93 26.28 C30.57 29.95 34.24 33.6 37.92 37.25 C40.75 40.06 43.57 42.89 46.39 45.72 C47.74 47.07 49.09 48.42 50.45 49.76 C52.34 51.65 54.22 53.54 56.09 55.45 C56.93 56.27 56.93 56.27 57.78 57.1 C61.89 61.33 64.81 66.03 65.1 72.06 C64.49 79.88 59.42 84.88 54.17 90.14 C53.59 90.72 53.02 91.3 52.43 91.9 C50.55 93.81 48.66 95.71 46.77 97.61 C45.45 98.93 44.12 100.26 42.8 101.59 C40.04 104.37 37.27 107.15 34.5 109.92 C30.96 113.47 27.44 117.03 23.92 120.6 C21.2 123.34 18.47 126.08 15.73 128.82 C14.43 130.13 13.13 131.44 11.84 132.75 C10.02 134.6 8.19 136.42 6.35 138.25 C5.83 138.79 5.3 139.33 4.76 139.89 C-0 144.56 -5.35 147.07 -12.06 147.38 C-19.05 146.71 -23.45 144.31 -28 139 C-31.59 134.26 -32.34 129.47 -31.77 123.68 C-29.95 115.21 -23.94 109.88 -18 104 C-16.1 102.1 -14.19 100.19 -12.29 98.29 C-11.78 97.78 -11.27 97.27 -10.75 96.75 C-9.5 95.5 -8.25 94.25 -7 93 C-7.72 93 -8.44 93 -9.18 93 C-26.7 92.96 -44.22 92.9 -61.74 92.82 C-70.21 92.78 -78.68 92.74 -87.15 92.73 C-94.54 92.72 -101.93 92.69 -109.31 92.65 C-113.22 92.62 -117.13 92.61 -121.04 92.61 C-124.73 92.61 -128.41 92.59 -132.09 92.56 C-134.08 92.55 -136.07 92.55 -138.06 92.56 C-146.11 92.47 -151.83 91.68 -158.06 86.18 C-158.51 85.61 -158.97 85.03 -159.44 84.44 C-159.91 83.86 -160.38 83.28 -160.87 82.68 C-164.15 77.8 -163.4 71.62 -163 66 C-161.29 60.57 -157.64 57.14 -153 54 C-149.22 52.21 -146.22 51.74 -142.05 51.72 C-140.85 51.71 -139.66 51.7 -138.43 51.69 C-137.13 51.69 -135.83 51.68 -134.49 51.68 C-133.1 51.67 -131.71 51.66 -130.32 51.65 C-126.55 51.62 -122.79 51.61 -119.02 51.6 C-115.08 51.58 -111.14 51.55 -107.21 51.53 C-99.75 51.48 -92.3 51.44 -84.84 51.41 C-76.35 51.37 -67.86 51.32 -59.38 51.27 C-41.92 51.17 -24.46 51.08 -7 51 C-7.83 50.18 -7.83 50.18 -8.68 49.35 C-11.21 46.86 -13.73 44.37 -16.25 41.88 C-17.12 41.02 -18 40.16 -18.89 39.28 C-31.07 27.2 -31.07 27.2 -31.31 17.31 C-31.24 10.22 -29.64 5.64 -24.62 0.62 C-16.49 -4.41 -8.34 -4.16 0 0 Z" fill="currentColor" transform="translate(435,304)"/>
            </svg>
          {/if}
        </button>
      </span>
    </h3>
    {#if settingsExpanded}
      <div class="setting-row">
        <label class="toggle-label">
          <span>Show last move</span>
          <label class="toggle-switch">
            <input type="checkbox" bind:checked={store.lastMoveHighlightEnabled} onchange={() => store.saveSettings()}>
            <span class="toggle-slider"></span>
          </label>
        </label>
      </div>
      {#if store.lastMoveHighlightEnabled}
        <div class="setting-row">
          <label class="color-label">
            <span>Mine color</span>
            <input type="color" bind:value={store.lastMoveMineColor} oninput={() => store.saveSettings()} class="color-input">
          </label>
        </div>
        <div class="setting-row">
          <label class="color-label">
            <span>Opponent color</span>
            <input type="color" bind:value={store.lastMoveOpponentColor} oninput={() => store.saveSettings()} class="color-input">
          </label>
        </div>
      {/if}
      <div class="setting-row">
        <label class="toggle-label">
          <span>Auto-preview objective move</span>
          <label class="toggle-switch">
            <input type="checkbox" bind:checked={store.autoPreviewEnabled} onchange={() => store.saveSettings()}>
            <span class="toggle-slider"></span>
          </label>
        </label>
      </div>
      <div class="setting-row">
        <label class="select-label">
          <span>Preview delay</span>
          <select bind:value={store.previewTiming} onchange={() => store.saveSettings()} class="timing-select">
            {#each [250, 500, 750, 1000, 1250, 1500, 1750, 2000] as ms}
              <option value={ms}>{ms}ms</option>
            {/each}
          </select>
        </label>
      </div>
      <div class="setting-row">
        <label class="select-label">
          <span>PV playback delay</span>
          <select bind:value={store.playPvTiming} onchange={() => store.saveSettings()} class="timing-select">
            {#each [250, 500, 750, 1000, 1250, 1500, 1750, 2000] as ms}
              <option value={ms}>{ms}ms</option>
            {/each}
          </select>
        </label>
      </div>
    {/if}
  </div>

  <div class="divider"></div>

  <div class="engine-section">
    <h2 class="engine-title">Engine Room</h2>
    <p class="engine-tip">Auto-analyzes after every move. Hover candidates to preview on board.</p>

    {#if store.engineCandidates || store.engineThinking}
      <div class="engine-scroll">
        <MoveComparison
          sections={store.engineCandidates?.sections ?? []}
          fen={store.previewFen ?? store.fen}
          selectable={true}
          loading={store.engineThinking}
          onSelect={(move) => store.playCandidateMove(move)}
          onHover={(c) => store.hoverPreviewMove(c)}
          onHoverEnd={() => store.clearPreview()}
          onPlayPV={(c) => store.playFullPV(c)}
        />
      </div>
    {/if}

    {#if !store.engineCandidates && !store.engineThinking}
      <div class="empty-state">
        <p class="empty-title">Loading engine...</p>
        <p class="empty-desc">Stockfish is starting up. Analysis will appear momentarily.</p>
      </div>
    {/if}
  </div>
</div>

<style>
  .side-panel {
    width: 320px;
    background: #1e1e1e;
    color: #e0e0e0;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 100vh;
    overflow-y: auto;
  }

  .nav-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .nav-btn {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid #444;
    background: #2a2a2a;
    color: #e0e0e0;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    transition: all 0.15s;
  }

  .nav-btn:hover:not(:disabled) {
    background: #3a3a3a;
    border-color: #666;
  }

  .nav-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .nav-info {
    font-size: 12px;
    color: #888;
    min-width: 40px;
    text-align: center;
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .section h3 {
    margin: 0;
    font-size: 13px;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .collapsible-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
    padding: 4px 0;
    border-radius: 4px;
    margin: 0;
  }

  .collapsible-header:hover {
    color: #aaa;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    flex: 1;
  }

  .edit-icon-btn {
    background: transparent;
    border: none;
    padding: 4px;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
    color: #888;
  }

  .edit-icon-btn:hover {
    background: #3a3a3a;
    color: #aaa;
  }

  .edit-icon-btn.expanded {
    color: #f90;
  }

  .header-text {
    font-size: 13px;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .fen-subsection {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
  }

  .fen-subsection h3 {
    margin: 0;
    font-size: 13px;
    color: #888;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .divider {
    height: 1px;
    background: #333;
  }

  .toggle-group {
    display: flex;
    gap: 0;
  }

  .toggle-group.full {
    width: 100%;
  }

  .toggle-group button {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid #444;
    background: #2a2a2a;
    color: #ccc;
    cursor: pointer;
    font-size: 13px;
    transition: all 0.15s;
  }

  .toggle-group button:first-child {
    border-radius: 4px 0 0 4px;
  }

  .toggle-group button:last-child {
    border-radius: 0 4px 4px 0;
  }

  .toggle-group button.active {
    background: #4a9;
    color: #fff;
    border-color: #4a9;
  }

  .toggle-group button:hover:not(.active) {
    background: #3a3a3a;
  }

  .piece-palette {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 5px;
  }

  .piece-btn {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #555;
    background: #2a2a2a;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s;
    padding: 4px;
    color: #e0e0e0;
  }

  .piece-btn svg {
    width: 100%;
    height: 100%;
  }

  .piece-btn:hover:not(:disabled) {
    background: #3a3a3a;
    border-color: #888;
  }

  .piece-btn.active {
    border-color: #4a9;
    background: #3a5a4a;
    box-shadow: 0 0 8px rgba(68, 170, 153, 0.4);
  }

  .piece-btn.black {
    background: #f5f5f5;
    border-color: #ccc;
  }

  .piece-btn.black:hover:not(:disabled) {
    background: #ffffff;
    border-color: #ccc;
  }

  .piece-btn.black.active {
    border-color: #4a9;
    background: #d8f0e8;
    box-shadow: 0 0 8px rgba(68, 170, 153, 0.4);
  }

  .piece-btn:disabled {
    cursor: not-allowed;
  }

  .piece-btn.eraser {
    color: #888;
  }

  .piece-btn.eraser.active {
    color: #f90;
    border-color: #f90;
    background: rgba(255, 153, 0, 0.1);
  }

  .piece-btn.eraser svg {
    width: 18px;
    height: 18px;
  }

  .piece-btn.flip-btn {
    color: #aaa;
    border-color: #666;
    background: #2a2a2a;
  }

  .piece-btn.flip-btn:hover {
    color: #fff;
    border-color: #888;
    background: #3a3a3a;
  }

  .piece-btn.flip-btn svg {
    width: 18px;
    height: 18px;
  }

  .fen-display-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .copy-fen-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid #555;
    border-radius: 4px;
    background: #2a2a2a;
    color: #888;
    cursor: pointer;
    flex-shrink: 0;
  }

  .copy-fen-btn:hover {
    border-color: #888;
    color: #ccc;
  }

  .copy-fen-btn svg {
    width: 12px;
    height: 12px;
  }

  .hint {
    font-size: 12px;
    color: #777;
    margin: 0;
    line-height: 1.4;
  }

  .fen-subsection input {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #444;
    border-radius: 4px;
    background: #2a2a2a;
    color: #e0e0e0;
    font-size: 12px;
    font-family: monospace;
    outline: none;
    box-sizing: border-box;
  }

  .fen-subsection input:focus {
    border-color: #4a9;
  }

  .fen-subsection input.fen-error {
    border-color: #e44;
  }

  .error-msg {
    color: #e44;
    font-size: 12px;
    margin: 0;
  }

  .current-fen {
    font-size: 11px;
    color: #666;
    font-family: monospace;
    word-break: break-all;
    margin: 0;
    line-height: 1.4;
  }

  .engine-section {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .engine-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: #f90;
    letter-spacing: 0.3px;
  }

  .engine-tip {
    font-size: 10px;
    color: #666;
    margin: 0;
    line-height: 1.3;
  }

  .engine-scroll {
    flex: 1;
    max-height: 700px;
    min-height: 300px;
    overflow-y: auto;
    overflow-x: auto;
  }

  .empty-state {
    text-align: center;
    padding: 8px 4px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.02);
  }

  .empty-title {
    font-size: 13px;
    font-weight: 600;
    color: #888;
    margin: 0 0 2px;
  }

  .empty-desc {
    font-size: 11px;
    color: #666;
    margin: 0;
    line-height: 1.4;
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
  }

  .actions button {
    padding: 8px 6px;
    border: 1px solid #444;
    background: #2a2a2a;
    color: #e0e0e0;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    transition: all 0.15s;
    text-align: center;
  }

  .actions button:hover:not(:disabled) {
    background: #3a3a3a;
    border-color: #666;
  }

  .actions button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .actions button.secondary {
    border-color: #666;
  }

  .settings-section {
    padding: 4px 0;
  }

  .setting-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
    padding: 0 4px;
  }

  .toggle-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #ccc;
    cursor: pointer;
    width: 100%;
    justify-content: space-between;
  }

  .toggle-switch {
    position: relative;
    display: inline-block;
    width: 36px;
    height: 20px;
  }

  .toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .toggle-slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: #444;
    border-radius: 20px;
    transition: 0.2s;
  }

  .toggle-slider::before {
    content: '';
    position: absolute;
    height: 14px;
    width: 14px;
    left: 3px;
    bottom: 3px;
    background: #ccc;
    border-radius: 50%;
    transition: 0.2s;
  }

  .toggle-switch input:checked + .toggle-slider {
    background: #5b8def;
  }

  .toggle-switch input:checked + .toggle-slider::before {
    transform: translateX(16px);
  }

  .color-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #ccc;
    width: 100%;
    justify-content: space-between;
  }

  .color-input {
    width: 36px;
    height: 24px;
    border: 1px solid #444;
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
    padding: 0;
  }

  .select-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #ccc;
    width: 100%;
    justify-content: space-between;
  }

  .timing-select {
    width: 80px;
    padding: 4px 6px;
    border: 1px solid #444;
    border-radius: 4px;
    background: #2a2a2a;
    color: #ccc;
    font-size: 13px;
    cursor: pointer;
  }
</style>
