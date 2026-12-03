# Urban Chess - AGENTS.md

## Project Overview

SvelteKit 5 chess game with Stockfish 19 WASM engine and 3-column layout with ad spaces.

**Stack:** SvelteKit 5, chess.js, Stockfish 19 lite-single WASM, Playwright tests.

---

## Current Layout (3-column)

```
┌──────────────────┬─────────────┬──────────┐
│   Ad Space (L)   │   Board     │ Ad Space │
│   160px sticky   │             │  (R)     │
│                  │ SidePanel   │ 160px    │
│                  │ (320px)     │ sticky   │
└──────────────────┴─────────────┴──────────┘
```

**Breakpoints:**
- `< 1400px`: ad columns hidden
- `< 1000px`: vertical stack, panel max-width 420px

---

## SidePanel Section Order (top → bottom)

1. **Nav Row** — `← Back` / `N / total` / `Next →` (hidden when `history.length <= 1`)
2. **Side to Move** — White/Black toggle
3. **Divider**
4. **Piece Palette** — 7-col grid, 12 piece buttons + edit toggle + eraser
5. **Action Buttons** — 2x2 grid: Flip Board | Undo / Clear Board | Reset
6. **FEN String** — input + Load button + current FEN display
7. **Divider**
8. **Engine Room** — title + tip + candidates list (scrollable, max-height 420px)

### Engine Room behavior
- Auto-analyzes after every move, on load, on FEN load, on reset
- **3 presets run sequentially** (Objective/Tactical/Balanced) → aggregates top 10
- `#1 candidate` auto-previewed on board (blue from/to squares)
- Hovering other candidates swaps preview; mouse leave → reverts to `#1`
- Clicking a candidate **commits** the move
- Moving cursor onto board area → clears preview entirely
- When `editMode` is ON → analysis skips, candidates clear, Engine Room shows "Loading engine..."

---

## Edit Mode

**Toggle button:** pencil icon in piece-palette grid (end of row 1, above eraser).

- **Play mode (default):** piece buttons dimmed (0.3 opacity), edit toggle stays bright
- **Edit mode:** all buttons active, click piece then click square to place, right-click to erase
- Edit toggle: `border-color: #aaa; background: #3a3a3a` (always visible), active state: orange

**CRITICAL RULE:** `analyzeCurrentPosition()` returns immediately when `editMode` is true. Never trigger analysis during position setup.

---

## Key Files

| File | Purpose |
|---|---|
| `src/routes/+page.svelte` | 3-column layout (ad | board | panel | ad), keyboard nav |
| `src/lib/components/ChessBoard.svelte` | 8x8 grid, drag-and-drop, piece rendering |
| `src/lib/components/ChessPiece.svelte` | SVG pieces with color-dependent fill/stroke |
| `src/lib/components/SidePanel.svelte` | All controls + Engine Room merged in |
| `src/lib/components/MoveComparison.svelte` | Top-10 candidate list with eval bars, PV, tags |
| `src/lib/engine/engineAnalyzer.ts` | MultiPV Stockfish worker, 3 presets, aggregation |
| `src/lib/stores/gameStore.svelte.ts` | All state + methods, single source of truth |
| `src/lib/utils/chess.ts` | chess.js wrappers, makeMove, placePiece, movePiece |
| `test_suite/` | Playwright visual + interaction tests |

---

## Critical Conventions & Pitfalls

### Reactivity
- **Drag state uses non-reactive variables** (`dragFrom`, `dragColor`, etc.) with `$state` only for `ghostVisible` and `dragMovedState`. Updating `$state` on every mousemove causes hangs.
- **Ghost position updated via direct DOM** (`ghostEl.style.left/top`), not Svelte state.
- **`{#key piece.color + piece.type}`** on ChessPiece — forces re-creation so captures don't show wrong color.

### Square coloring
```ts
function isLight(file: string, rank: string): boolean {
  const fi = file.charCodeAt(0) - 97;
  const ri = parseInt(rank);
  return (fi + ri) % 2 === 0;  // a1 is DARK
}
```
Uses file/rank strings, NOT grid indices (grid indices invert on flip).

### Each blocks must have keys
```svelte
{#each getOrderedRanks() as rank (rank)}
  {#each getOrderedFiles() as file (file)}
```
Without `(rank)` and `(file)` keys, flipping board doesn't re-render pieces correctly.

### History initialization
- `history = [startingFen]`, `historyIndex = 0` in constructor
- Nav row shows when `history.length > 1` (i.e., at least one move played)

### `placePiece` throws on duplicate kings
- `placePiece` calls `chess.put()` which throws if two kings of same color exist
- For edit-mode moves, use `movePiece()` (remove then put in one atomic operation)

### Edit mode blocks analysis
```ts
async analyzeCurrentPosition() {
  if (this.editMode) return;  // MUST be first line
  ...
}
```

---

## Build & Test Commands

```bash
npm run dev          # Dev server at localhost:5173
npm run build        # Production build
npm run check        # Type checking
npm run lint         # Prettier
```

Playwright tests in `test_suite/`:
```bash
cd test_suite && npx playwright test
```

---

## What NOT to do

- **Don't** add a depth slider — analysis is time-based (300+600+300ms), not depth-based
- **Don't** add a "Get Top Moves" button — analysis is automatic
- **Don't** add Player/Engine toggles — removed, no longer used
- **Don't** use `await` on `runEngine()` or `analyzeCurrentPosition()` in event handlers — blocks UI
- **Don't** put the edit toggle below the palette — it's inside the palette grid
- **Don't** move action buttons below FEN String — they're above it
- **Don't** use `$state` for drag x/y coordinates — causes re-render per pixel
