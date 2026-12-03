<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { GameStore } from '$lib/stores/gameStore.svelte';
  import ChessPiece from './ChessPiece.svelte';
  import { getPieceFromFen, type Side } from '$lib/utils/chess';
  import type { Square, Color, PieceSymbol } from 'chess.js';
  import { Chess } from 'chess.js';
  import { getLegalMoves, placePiece, movePiece } from '$lib/utils/chess';

  interface Props {
    store: GameStore;
  }

  let { store }: Props = $props();

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  function getOrderedRanks(): string[] {
    return store.boardFlipped ? [...ranks].reverse() : ranks;
  }

  function getOrderedFiles(): string[] {
    return store.boardFlipped ? [...files].reverse() : files;
  }

  function isLight(file: string, rank: string): boolean {
    const fi = file.charCodeAt(0) - 97;
    const ri = parseInt(rank);
    return (fi + ri) % 2 === 0;
  }

  function isSelected(square: Square): boolean {
    return store.selectedSquare === square;
  }

  function isLegalMove(square: Square): boolean {
    return store.legalMoves.includes(square);
  }

  function isPreviewSquare(square: Square): boolean {
    if (store.previewMove && (store.previewMove.from === square || store.previewMove.to === square)) return true;
    if (store.prevPreviewMove && (store.prevPreviewMove.from === square || store.prevPreviewMove.to === square)) return true;
    return false;
  }

  function getPreviewColor(square: Square): Side | null {
    if (store.previewMove && (store.previewMove.from === square || store.previewMove.to === square)) {
      return store.previewMove.color;
    }
    if (store.prevPreviewMove && (store.prevPreviewMove.from === square || store.prevPreviewMove.to === square)) {
      return store.prevPreviewMove.color;
    }
    return null;
  }

  function isMySideMove(square: Square): boolean {
    const mySide = store.boardFlipped ? 'b' : 'w';
    const color = getPreviewColor(square);
    return color === mySide;
  }

  function isResponseMove(square: Square): boolean {
    return store.prevPreviewMove !== null && 
           store.previewMove !== null &&
           (store.previewMove.from === square || store.previewMove.to === square);
  }

  function isLastMoveSquare(square: Square): boolean {
    if (!store.lastMove) return false;
    return store.lastMove.from === square || store.lastMove.to === square;
  }

  function isLastMoveMySide(square: Square): boolean {
    if (!store.lastMove) return false;
    const mySide = store.boardFlipped ? 'b' : 'w';
    return store.lastMove.color === mySide;
  }

  function getLastMoveColor(square: Square): string | null {
    if (!store.lastMoveHighlightEnabled || !isLastMoveSquare(square)) return null;
    const color = isLastMoveMySide(square)
      ? store.hexToRgba(store.lastMoveMineColor, 0.95)
      : store.hexToRgba(store.lastMoveOpponentColor, 0.95);
    return color;
  }

  function getPiece(square: Square) {
    return getPieceFromFen(store.fen, square);
  }

  // --- Drag: fully non-reactive to avoid hangs ---
  let dragFrom: Square | null = null;
  let dragColor: Color = 'w';
  let dragSymbol: PieceSymbol = 'p';
  let dragMoved = false;
  let ghostEl: HTMLDivElement | null = null;
  let dragSrcPieceEl: HTMLElement | null = null;
  let ghostVisible = $state(false);
  let dragMovedState = $state(false);
  const DRAG_THRESHOLD = 8;

  function getSquareFromPoint(x: number, y: number): Square | null {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const squareEl = (el as HTMLElement).closest('.square');
    if (!squareEl) return null;
    const label = squareEl.getAttribute('data-square');
    return label ? (label as Square) : null;
  }

  function hideSourcePiece() {
    if (!dragFrom) return;
    const sq = document.querySelector(`.square[data-square="${dragFrom}"]`);
    if (sq) {
      const pw = sq.querySelector('.piece-wrapper') as HTMLElement | null;
      if (pw) {
        pw.style.opacity = '0';
        pw.style.pointerEvents = 'none';
        dragSrcPieceEl = pw;
      }
    }
  }

  function showSourcePiece() {
    if (dragSrcPieceEl) {
      dragSrcPieceEl.style.opacity = '';
      dragSrcPieceEl.style.pointerEvents = '';
      dragSrcPieceEl = null;
    }
  }

  function updateGhostPos(x: number, y: number) {
    if (ghostEl) {
      ghostEl.style.left = `${x}px`;
      ghostEl.style.top = `${y}px`;
    }
  }

  function handlePieceMouseDown(e: MouseEvent, square: Square) {
    if (store.previewFen) {
      store.clearPreview();
    }

    const piece = getPiece(square);
    if (!piece) return;

    if (store.editMode) {
      // edit mode: allow dragging any piece
    } else {
      // play mode: only drag pieces of the current turn
      if (piece.color !== store.turn) return;
      const moves = getLegalMoves(store.fen, square);
      if (moves.length === 0) return;
    }

    if (store.editMode && store.eyedropperMode) {
      e.stopPropagation();
      e.preventDefault();
      store.selectSquare(square);
      return;
    }

    e.stopPropagation();
    e.preventDefault();

    dragFrom = square;
    dragColor = piece.color;
    dragSymbol = piece.type;
    dragMoved = false;

    if (!store.editMode) {
      const moves = getLegalMoves(store.fen, square);
      store.legalMoves = moves;
      store.selectedSquare = square;
    }
  }

  function handleSquareClick(square: Square) {
    if (dragMovedState) return;
    if (store.editPiece) {
      store.selectSquare(square);
    } else {
      store.selectSquare(square);
    }
  }

  function handleRightClick(e: MouseEvent, square: Square) {
    e.preventDefault();
    const piece = getPiece(square);
    if (piece && piece.type === 'k') return;
    store.clearSquare(square);
  }

  let cleanupHandlers: (() => void) | undefined;

  onMount(() => {
    const onMove = (e: MouseEvent) => {
      if (dragFrom === null) return;
      if (!dragMoved && Math.abs(e.movementX) + Math.abs(e.movementY) > DRAG_THRESHOLD) {
        dragMoved = true;
        dragMovedState = true;
        ghostVisible = true;
        hideSourcePiece();
      }
      if (dragMoved) {
        updateGhostPos(e.clientX, e.clientY);
      }
    };

    const onUp = (e: MouseEvent) => {
      if (dragFrom === null) return;
      const from = dragFrom;
      const color = dragColor;
      const symbol = dragSymbol;
      const moved = dragMoved;

      if (moved) {
        const targetSquare = getSquareFromPoint(e.clientX, e.clientY);

        if (store.editMode) {
          if (targetSquare && targetSquare !== from) {
            store.editHistory = [...store.editHistory, store.fen];
            store.fen = movePiece(store.fen, from, targetSquare, { color, symbol });
          }
        } else {
          if (targetSquare && store.legalMoves.includes(targetSquare) && targetSquare !== from) {
            store.selectSquare(targetSquare);
          }
          store.selectedSquare = null;
          store.legalMoves = [];
        }
      }

      showSourcePiece();
      dragFrom = null;
      dragMoved = false;
      dragMovedState = false;
      ghostVisible = false;
      if (ghostEl) {
        ghostEl.style.left = '-999px';
        ghostEl.style.top = '-999px';
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    cleanupHandlers = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  });

  onDestroy(() => {
    cleanupHandlers?.();
  });
</script>

  <div class="board-container" 
       onmouseenter={() => { store.mouseOverBoard = true; store.clearPreview(); }}
       onmouseleave={() => { store.mouseOverBoard = false; }}
       onmousemove={() => { if (store.mouseOverBoard) store.clearPreview(); }}>
    <div class="board" role="grid" aria-label="Chess board">
      {#each getOrderedRanks() as rank (rank)}
        <div class="rank-label">{rank}</div>
        {#each getOrderedFiles() as file (file)}
          {@const square = `${file}${rank}` as Square}
          {@const piece = getPiece(square)}
          <div
            class="square"
            class:light={isLight(file, rank)}
            class:dark={!isLight(file, rank)}
            class:preview-mine={isPreviewSquare(square) && isMySideMove(square)}
            class:preview-opponent={isPreviewSquare(square) && !isMySideMove(square)}
            class:response={isResponseMove(square)}
            class:last-move-mine={store.lastMoveHighlightEnabled && isLastMoveSquare(square) && isLastMoveMySide(square)}
            class:last-move-opponent={store.lastMoveHighlightEnabled && isLastMoveSquare(square) && !isLastMoveMySide(square)}
            style:background-color={getLastMoveColor(square) ?? undefined}
            class:setup={!!store.editPiece}
            data-square={square}
            role="gridcell"
            tabindex="0"
            aria-label="{square}{piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}"
            onmousedown={() => handleSquareClick(square)}
            oncontextmenu={(e) => handleRightClick(e, square)}
          >
            {#if piece}
              <div
                class="piece-wrapper"
                onmousedown={(e) => handlePieceMouseDown(e, square)}
              >
                {#key piece.color + piece.type}
                  <ChessPiece color={piece.color} symbol={piece.type} />
                {/key}
              </div>
            {/if}
          </div>
        {/each}
      {/each}
      <div class="file-labels">
        {#each getOrderedFiles() as file (file)}
          <span class="file-label">{file}</span>
        {/each}
      </div>
    </div>

  {#if ghostVisible}
    <div
      class="drag-ghost"
      bind:this={ghostEl}
      style="left:-999px;top:-999px;"
    >
      <ChessPiece color={dragColor} symbol={dragSymbol} />
    </div>
  {/if}
</div>

<style>
  .board-container {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 4px;
    position: relative;
  }

  .board {
    --sq: min(120px, calc((100vh - 96px) / 8));
    display: grid;
    grid-template-columns: 24px repeat(8, var(--sq));
    grid-template-rows: repeat(8, var(--sq)) 24px;
    border: 3px solid #1a1a1a;
    border-radius: 4px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5);
  }

  .rank-label {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    font-size: 13px;
    color: #aaa;
    font-weight: 600;
    user-select: none;
  }

  .file-labels {
    grid-column: 2 / -1;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }

  .file-label {
    font-size: 13px;
    color: #aaa;
    font-weight: 600;
    user-select: none;
  }

  .square {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.12s;
  }

  .square.light {
    background-color: #eeeed2;
  }

  .square.dark {
    background-color: #769656;
  }

  .square:hover {
    filter: brightness(1.1);
  }

  .square.preview-mine {
    background-color: rgba(91, 141, 239, 0.95) !important;
  }

  .square.preview-opponent {
    background-color: rgba(239, 91, 91, 0.95) !important;
  }

  .square.preview-mine.response {
    background-color: rgba(160, 186, 239, 0.95) !important;
  }

  .square.preview-opponent.response {
    background-color: rgba(239, 186, 160, 0.95) !important;
  }
  .tp {
    box-shadow: inset 0 0 0 2px rgba(91, 141, 239, 0.6), inset 0 0 0 1px rgba(0, 0, 0, 0.15);
    box-shadow: inset 0 0 0 2px rgba(239, 91, 91, 0.6), inset 0 0 0 1px rgba(0, 0, 0, 0.15);
    box-shadow: inset 0 0 0 2px rgba(160, 186, 239, 0.35), inset 0 0 0 1px rgba(0, 0, 0, 0.15);
    box-shadow: inset 0 0 0 2px rgba(239 186, 160, 0.35), inset 0 0 0 1px rgba(0, 0, 0, 0.15);


  }
  .square.setup {
    cursor: crosshair;
  }

  .piece-wrapper {
    width: 90%;
    height: 90%;
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    inset: 0;
    margin: auto;
    cursor: grab;
  }

  .piece-wrapper:active {
    cursor: grabbing;
  }

  .drag-ghost {
    position: fixed;
    width: var(--sq, 100px);
    height: var(--sq, 100px);
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 9999;
    filter: drop-shadow(0 4px 8px rgba(0,0,0,0.5));
    opacity: 0.9;
  }
</style>
