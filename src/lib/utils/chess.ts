import { Chess, type Square, type Color, type PieceSymbol } from 'chess.js';

export type Side = 'w' | 'b';
export type Mode = 'play' | 'edit';

export interface GameState {
  fen: string;
  turn: Side;
  mode: Mode;
  selectedSquare: Square | null;
  legalMoves: Square[];
  lastMove: { from: Square; to: Square; color: Side } | null;
  editPiece: { color: Color; symbol: PieceSymbol } | null;
  boardFlipped: boolean;
  engineThinking: boolean;
  status: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
}

export function createInitialStore() {
  const chess = new Chess();

  return {
    fen: chess.fen(),
    turn: chess.turn() as Side,
    mode: 'play' as Mode,
    selectedSquare: null as Square | null,
    legalMoves: [] as Square[],
    lastMove: null as { from: Square; to: Square; color: Side } | null,
    editPiece: null as { color: Color; symbol: PieceSymbol } | null,
    boardFlipped: false,
    engineThinking: false,
    status: 'White to move',
    isCheck: false,
    isCheckmate: false,
    isDraw: false
  };
}

export function loadFEN(fen: string): { valid: boolean; error?: string } {
  const chess = new Chess();
  try {
    chess.load(fen);
    return { valid: true };
  } catch {
    return { valid: false, error: 'Invalid FEN string' };
  }
}

export function getLegalMoves(fen: string, square: Square): Square[] {
  try {
    const chess = new Chess(fen);
    const moves = chess.moves({ square, verbose: true });
    return moves.map((m) => m.to as Square);
  } catch {
    return [];
  }
}

export function makeMove(fen: string, from: Square, to: Square, promotion?: PieceSymbol): { newFen: string; success: boolean } {
  try {
    const chess = new Chess(fen);
    const result = chess.move({ from, to, promotion: promotion || undefined });
    if (result) {
      return { newFen: chess.fen(), success: true };
    }
    return { newFen: fen, success: false };
  } catch {
    return { newFen: fen, success: false };
  }
}

export function getGameStatus(fen: string): { status: string; isCheck: boolean; isCheckmate: boolean; isDraw: boolean; turn: Side } {
  try {
    const chess = new Chess(fen);
    const turn = chess.turn() as Side;
    const inCheck = chess.inCheck();
    const isMate = chess.isCheckmate();
    const isDraw = chess.isDraw();

    let status = '';
    if (isMate) {
      status = `Checkmate! ${turn === 'w' ? 'Black' : 'White'} wins`;
    } else if (isDraw) {
      if (chess.isStalemate()) status = 'Stalemate - Draw';
      else if (chess.isThreefoldRepetition()) status = 'Threefold repetition - Draw';
      else if (chess.isInsufficientMaterial()) status = 'Insufficient material - Draw';
      else status = 'Draw';
    } else {
      const color = turn === 'w' ? 'White' : 'Black';
      status = `${color} to move${inCheck ? ' (Check!)' : ''}`;
    }

    return { status, isCheck: inCheck, isCheckmate: isMate, isDraw, turn };
  } catch {
    return { status: 'Invalid position', isCheck: false, isCheckmate: false, isDraw: false, turn: 'w' };
  }
}

export function placePiece(fen: string, square: Square, piece: { color: Color; symbol: PieceSymbol } | null): string {
  try {
    const chess = new Chess(fen);
    if (piece === null) {
      chess.remove(square);
    } else {
      chess.put({ type: piece.symbol, color: piece.color }, square);
    }
    return chess.fen();
  } catch {
    return fen;
  }
}

export function movePiece(fen: string, from: Square, to: Square, piece: { color: Color; symbol: PieceSymbol }): string {
  try {
    const chess = new Chess(fen);
    chess.remove(from);
    chess.put({ type: piece.symbol, color: piece.color }, to);
    return chess.fen();
  } catch {
    return fen;
  }
}

export function resetBoard(): string {
  return new Chess().fen();
}

export function clearBoard(): string {
  return '4k3/8/8/8/8/8/8/4K3 w - - 0 1';
}

export function setTurn(fen: string, turn: Side): string {
  try {
    const parts = fen.split(' ');
    parts[1] = turn;
    const chess = new Chess(parts.join(' '));
    return chess.fen();
  } catch {
    return fen;
  }
}

export function validateFen(fen: string): { valid: boolean; reason?: string } {
  try {
    const chess = new Chess(fen);

    const board = chess.board().flat();
    const whiteKing = board.find(p => p && p.type === 'k' && p.color === 'w');
    const blackKing = board.find(p => p && p.type === 'k' && p.color === 'b');

    if (!whiteKing) {
      return { valid: false, reason: 'White king is missing' };
    }
    if (!blackKing) {
      return { valid: false, reason: 'Black king is missing' };
    }

    const pieceCounts: Record<string, number> = {};
    for (const p of board) {
      if (p) {
        const key = `${p.color}${p.type}`;
        pieceCounts[key] = (pieceCounts[key] || 0) + 1;
      }
    }

    const maxCounts: Record<string, number> = {
      wp: 8, bp: 8,
      wn: 10, bn: 10,
      wb: 10, bb: 10,
      wr: 10, br: 10,
      wq: 9, bq: 9,
      wk: 1, bk: 1,
    };

    for (const [key, count] of Object.entries(pieceCounts)) {
      const max = maxCounts[key];
      if (max !== undefined && count > max) {
        const name = key[1] === 'p' ? 'pawns' : key[1] === 'n' ? 'knights' : key[1] === 'b' ? 'bishops' : key[1] === 'r' ? 'rooks' : key[1] === 'q' ? 'queens' : 'kings';
        const color = key[0] === 'w' ? 'White' : 'Black';
        return { valid: false, reason: `${color} has too many ${name} (${count})` };
      }
    }

    return { valid: true };
  } catch (e) {
    const msg = (e instanceof Error ? e.message : String(e)) || '';
    if (msg.includes('Invalid FEN')) return { valid: false, reason: 'Invalid FEN format' };
    if (msg.includes('Too many')) return { valid: false, reason: msg };
    if (msg.includes('Bad')) return { valid: false, reason: msg };
    if (msg.includes('kings')) return { valid: false, reason: msg };
    if (msg.includes('pawns')) return { valid: false, reason: msg };
    return { valid: false, reason: msg || 'Invalid position' };
  }
}

export function getPieceFromFen(fen: string, square: Square): { color: Color; type: PieceSymbol } | null {
  try {
    const chess = new Chess(fen);
    const piece = chess.get(square);
    if (!piece) return null;
    return { color: piece.color as Color, type: piece.type as PieceSymbol };
  } catch {
    const [boardStr] = fen.split(' ');
    if (!boardStr) return null;
    const ranks = boardStr.split('/');
    if (ranks.length !== 8) return null;
    const ri = 8 - parseInt(square[1]);
    const fi = square.charCodeAt(0) - 97;
    if (ri < 0 || ri >= 8 || fi < 0 || fi >= 8) return null;
    const rank = ranks[ri];
    let idx = 0;
    for (let i = 0; i < rank.length; i++) {
      const ch = rank[i];
      if (ch >= '1' && ch <= '8') {
        idx += parseInt(ch);
      } else {
        if (idx === fi) {
          const color = ch === ch.toUpperCase() ? 'w' : 'b';
          return { color: color as Color, type: ch.toLowerCase() as PieceSymbol };
        }
        idx++;
      }
    }
    return null;
  }
}
