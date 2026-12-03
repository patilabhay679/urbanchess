<script lang="ts">
  import type { Color, PieceSymbol } from 'chess.js';

  interface PieceProps {
    color: Color;
    symbol: PieceSymbol;
  }

  let { color, symbol }: PieceProps = $props();

  const pieceFile = `${color}${symbol}`;
  const src = `/pieces/${pieceFile}.svg`;
</script>

<img src={src} alt="{color === 'w' ? 'White' : 'Black'} {symbol}" style="pointer-events: none; display: block; width: 100%; height: 100%;" />