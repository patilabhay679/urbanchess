import { Chess, type Square, type Color, type PieceSymbol } from 'chess.js';
import {
  getLegalMoves,
  makeMove,
  getGameStatus,
  placePiece,
  resetBoard,
  clearBoard,
  setTurn,
  validateFen,
  getPieceFromFen,
  type Side,
} from '$lib/utils/chess';
import { runObjective, runNatural, runFollowUps, cancelAnalysis, type AnalysisResult, type AnalysisSection, type CandidateMove } from '$lib/engine/engineAnalyzer';

let analysisSession = 0;

export class GameStore {
  fen = $state('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  turn = $state<Side>('w');
  selectedSquare = $state<Square | null>(null);
  legalMoves = $state<Square[]>([]);
  lastMove = $state<{ from: Square; to: Square; color: Side } | null>(null);
  editPiece = $state<{ color: Color; symbol: PieceSymbol } | null>(null);
  eyedropperMode = $state(false);
  boardFlipped = $state(false);
  engineThinking = $state(false);
  status = $state('White to move');
  isCheck = $state(false);
  isCheckmate = $state(false);
  isDraw = $state(false);
  editHistory = $state<string[]>([]);
  history = $state<string[]>([]);
  historyIndex = $state(0);
  engineCandidates = $state<AnalysisResult | null>(null);
  hoveredCandidate = $state<CandidateMove | null>(null);
  previewMove = $state<{ from: Square; to: Square; color: Side } | null>(null);
  prevPreviewMove = $state<{ from: Square; to: Square; color: Side } | null>(null);
  previewFen = $state<string | null>(null);
  previewTurn = $state<Side | null>(null);
  mouseOverBoard = $state(false);
  editMode = $state(true); // Start in edit mode so users can easily set up positions

  // Last move highlight settings
  lastMoveHighlightEnabled = $state(false);
  lastMoveMineColor = $state('#5b8def');
  lastMoveOpponentColor = $state('#ef5b5b');
  autoPreviewEnabled = $state(false);
  previewTiming = $state(500);
  playPvTiming = $state(1000);

  private pvPlaybackTimer: ReturnType<typeof setTimeout> | null = null;
  private hoverBlocked = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.history = [this.fen];
      // Load settings from localStorage
      const saved = localStorage.getItem('urbanchess-settings');
        if (saved) {
          try {
            const settings = JSON.parse(saved);
            if (settings.lastMoveHighlightEnabled !== undefined) this.lastMoveHighlightEnabled = settings.lastMoveHighlightEnabled;
            if (settings.lastMoveMineColor) this.lastMoveMineColor = settings.lastMoveMineColor;
            if (settings.lastMoveOpponentColor) this.lastMoveOpponentColor = settings.lastMoveOpponentColor;
            if (settings.autoPreviewEnabled !== undefined) this.autoPreviewEnabled = settings.autoPreviewEnabled;
            if (settings.previewTiming !== undefined) this.previewTiming = settings.previewTiming;
            if (settings.playPvTiming !== undefined) this.playPvTiming = settings.playPvTiming;
          } catch {}
        }
    }
  }

  saveSettings() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('urbanchess-settings', JSON.stringify({
        lastMoveHighlightEnabled: this.lastMoveHighlightEnabled,
        lastMoveMineColor: this.lastMoveMineColor,
        lastMoveOpponentColor: this.lastMoveOpponentColor,
        autoPreviewEnabled: this.autoPreviewEnabled,
        previewTiming: this.previewTiming,
        playPvTiming: this.playPvTiming,
      }));
    }
  }

  setLastMoveHighlightEnabled(enabled: boolean) {
    this.lastMoveHighlightEnabled = enabled;
    this.saveSettings();
  }

  setLastMoveMineColor(color: string) {
    this.lastMoveMineColor = color;
    this.saveSettings();
  }

  setLastMoveOpponentColor(color: string) {
    this.lastMoveOpponentColor = color;
    this.saveSettings();
  }

  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  toggleEditMode() {
    if (this.editMode) {
      const result = validateFen(this.fen);
      if (!result.valid) {
        alert(`Cannot exit edit mode: ${result.reason}`);
        return;
      }
      this.editMode = false;
      this.analyzeCurrentPosition();
    } else {
      this.editMode = true;
      this.engineCandidates = null;
      this.engineThinking = false;
      this.clearPreview();
    }
  }

  setEditMode(mode: boolean) {
    if (mode && !this.editMode) {
      this.editMode = true;
      this.engineCandidates = null;
      this.engineThinking = false;
      this.clearPreview();
    } else if (!mode && this.editMode) {
      const result = validateFen(this.fen);
      if (!result.valid) {
        alert(`Cannot exit edit mode: ${result.reason}`);
        return;
      }
      this.editMode = false;
    }
  }

  async selectSquare(square: Square) {
    if (this.previewFen) {
      this.clearPreview();
    }

    if (this.editMode) {
      if (this.eyedropperMode) {
        const piece = getPieceFromFen(this.fen, square);
        if (piece) {
          this.eyedropperMode = false;
          this.editPiece = { color: piece.color, symbol: piece.type };
        }
        return;
      }
      if (this.editPiece) {
        this.editHistory = [...this.editHistory, this.fen];
        try {
          const newFen = placePiece(this.fen, square, this.editPiece);
          // Validate the FEN before setting it
          const validation = validateFen(newFen);
          if (validation.valid) {
            this.fen = newFen;
          } else {
            // Revert the edit history since we didn't actually change anything
            this.editHistory = this.editHistory.slice(0, -1);
            console.warn('Invalid position:', validation.reason);
          }
        } catch (e) {
          // Revert the edit history since we didn't actually change anything
          this.editHistory = this.editHistory.slice(0, -1);
          console.warn('Failed to place piece:', e);
        }
        return;
      }
    }

    if (this.selectedSquare === square) {
      this.selectedSquare = null;
      this.legalMoves = [];
      return;
    }

    if (this.selectedSquare) {
      if (this.legalMoves.includes(square)) {
        await this.applyMove(this.selectedSquare, square);
        this.selectedSquare = null;
        this.legalMoves = [];
        return;
      }
    }

    const moves = getLegalMoves(this.fen, square);
    if (moves.length > 0) {
      this.selectedSquare = square;
      this.legalMoves = moves;
    } else {
      this.selectedSquare = null;
      this.legalMoves = [];
    }
  }

  private async applyMove(from: Square, to: Square) {
    const piece = new Chess(this.fen).get(from);
    const promotion = piece?.type === 'p' && (to[1] === '1' || to[1] === '8') ? 'q' : undefined;
    const result = makeMove(this.fen, from, to, promotion);
    if (result.success) {
      const status = getGameStatus(result.newFen);
      this.lastMove = { from, to, color: this.turn };
      this.fen = result.newFen;
      this.turn = status.turn;
      this.status = status.status;
      this.isCheck = status.isCheck;
      this.isCheckmate = status.isCheckmate;
      this.isDraw = status.isDraw;

      this.history = this.history.slice(0, this.historyIndex + 1);
      this.history.push(result.newFen);
      this.historyIndex = this.history.length - 1;

      this.analyzeCurrentPosition();
    }
  }

  async analyzeCurrentPosition() {
    if (this.editMode) return;
    cancelAnalysis();
    const session = ++analysisSession;
    this.engineCandidates = null;
    this.engineThinking = true;
    
    const sections: AnalysisSection[] = [];
    let topMove = '';
    
    try {
      const fenToAnalyze = this.fen;
      
      // Step 1: Run objective (500ms)
      const objective = await runObjective(fenToAnalyze);
      if (session !== analysisSession) return;
      
      if (objective) {
        topMove = objective.move;
        sections.push({ label: 'Top', candidates: [objective] });
        if (this.autoPreviewEnabled) {
          this.hoverPreviewMove(objective);
          this.hoverBlocked = true;
          setTimeout(() => { this.hoverBlocked = false; }, 300);
        }
        // Update UI progressively
        this.engineCandidates = { sections: [...sections], topMove, searchTimeMs: 0 };
      }

      // Step 2: Run natural (1000ms, multiPV 10)
      const excludeMoves = objective ? [objective.move] : [];
      const natural = await runNatural(fenToAnalyze, excludeMoves);
      if (session !== analysisSession) return;
      
      if (natural.length > 0) {
        sections.push({ label: 'Natural', candidates: natural });
        // Update UI progressively
        this.engineCandidates = { sections: [...sections], topMove, searchTimeMs: 0 };
      }

      // Step 3: Calculate RR for natural moves (reuses same results, no new search)
      const withRR = await runFollowUps(fenToAnalyze, natural);
      if (session !== analysisSession) return;

      // Filter: only show moves where opponent's 2nd best eval (RR) is better than objective
      const objectivePawnScore = objective?.scoreType === 'mate' ? null : (objective?.score ?? 0) / 100;
      
      const filteredRR = withRR.filter(c => {
        if (c.riskReward === undefined) return false;
        // Always keep mate candidates
        if (c.scoreType === 'mate') return true;
        // Don't filter if objective is a mate
        if (objectivePawnScore === null) return true;
        // Only keep if RR (opponent's 2nd best eval) is better than objective score
        return c.riskReward > objectivePawnScore;
      });

      // Sort by RR descending, then by eval descending
      filteredRR.sort((a, b) => {
        const rrA = a.riskReward ?? 0;
        const rrB = b.riskReward ?? 0;
        if (rrA !== rrB) return rrB - rrA;
        return b.score - a.score;
      });

      if (filteredRR.length > 0) {
        sections.push({ label: 'Tactical', candidates: filteredRR });
      }
      
      this.engineCandidates = {
        sections,
        topMove,
        searchTimeMs: 0,
      };
    } catch (e) {
      console.warn('Analysis failed:', e);
    } finally {
      if (session === analysisSession) {
        this.engineThinking = false;
      }
    }
  }

  hoverPreviewMove(candidate: CandidateMove) {
    if (this.hoverBlocked) return;
    this.hoveredCandidate = candidate;
    this.cancelPVTimers();
    
    const baseFen = this.previewFen ?? this.fen;
    const uciMove = candidate.move;
    const from = uciMove.substring(0, 2) as Square;
    const to = uciMove.substring(2, 4) as Square;
    const chess = new Chess(baseFen);
    const piece = chess.get(from);
    if (!piece) return;

    const promotion = piece.type === 'p' && (to[1] === '1' || to[1] === '8') ? 'q' : undefined;
    const result = makeMove(baseFen, from, to, promotion);
    if (!result.success) return;

    // Apply move 1 (mine) immediately
    this.previewFen = baseFen;
    this.previewTurn = this.turn;
    this.fen = result.newFen;
    this.previewMove = { from, to, color: this.turn };

    // Always show move 2 after 500ms
    if (candidate.pv.length > 1) {
      const pv2 = candidate.pv[1];
      const from2 = pv2.substring(0, 2) as Square;
      const to2 = pv2.substring(2, 4) as Square;
      const chess2 = new Chess(result.newFen);
      const piece2 = chess2.get(from2);
      if (piece2) {
        const promo2 = piece2.type === 'p' && (to2[1] === '1' || to2[1] === '8') ? 'q' : undefined;
        const result2 = makeMove(result.newFen, from2, to2, promo2);
        if (result2.success) {
          this.pvPlaybackTimer = setTimeout(() => {
            this.prevPreviewMove = this.previewMove;
            this.fen = result2.newFen;
            this.previewMove = { from: from2, to: to2, color: this.turn === 'w' ? 'b' : 'w' };
          }, this.previewTiming);
        }
      }
    }
  }

  playFullPV(candidate: CandidateMove) {
    this.hoveredCandidate = candidate;
    this.cancelPVTimers();
    this.prevPreviewMove = null;
    
    const baseFen = this.previewFen ?? this.fen;
    const uciMove = candidate.move;
    const from = uciMove.substring(0, 2) as Square;
    const to = uciMove.substring(2, 4) as Square;
    const chess = new Chess(baseFen);
    const piece = chess.get(from);
    if (!piece) return;

    const promotion = piece.type === 'p' && (to[1] === '1' || to[1] === '8') ? 'q' : undefined;
    const result = makeMove(baseFen, from, to, promotion);
    if (!result.success) return;

    // Apply move 1 immediately
    this.previewFen = baseFen;
    this.previewTurn = this.turn;
    this.fen = result.newFen;
    this.previewMove = { from, to, color: this.turn };

    // Play up to 8 moves total (4 each side) with same timing
    const maxMoves = Math.min(candidate.pv.length, 8);
    let pvIndex = 1;
    let currentFen = this.fen;
    let moveColor: Side = this.turn === 'w' ? 'b' : 'w';
    
    const step = () => {
      if (pvIndex >= maxMoves) return;
      
      const pvUci = candidate.pv[pvIndex];
      const pvFrom = pvUci.substring(0, 2) as Square;
      const pvTo = pvUci.substring(2, 4) as Square;
      const pvChess = new Chess(currentFen);
      const pvPiece = pvChess.get(pvFrom);
      if (!pvPiece) return;

      const pvPromo = pvPiece.type === 'p' && (pvTo[1] === '1' || pvTo[1] === '8') ? 'q' : undefined;
      const pvResult = makeMove(currentFen, pvFrom, pvTo, pvPromo);
      if (pvResult.success) {
        currentFen = pvResult.newFen;
        this.fen = currentFen;
        this.previewMove = { from: pvFrom, to: pvTo, color: moveColor };
        moveColor = moveColor === 'w' ? 'b' : 'w';
        pvIndex++;
        this.pvPlaybackTimer = setTimeout(step, this.playPvTiming);
      }
    };

    this.pvPlaybackTimer = setTimeout(step, this.playPvTiming);
  }

  private cancelPVTimers() {
    if (this.pvPlaybackTimer) {
      clearTimeout(this.pvPlaybackTimer);
      this.pvPlaybackTimer = null;
    }
  }

  clearPreview() {
    this.cancelPVTimers();
    this.hoveredCandidate = null;
    if (this.previewFen) {
      this.fen = this.previewFen;
    }
    this.previewFen = null;
    this.previewTurn = null;
    this.prevPreviewMove = null;
    this.previewMove = null;
  }

  async playCandidateMove(uciMove: string) {
    this.clearPreview();
    const from = uciMove.substring(0, 2) as Square;
    const to = uciMove.substring(2, 4) as Square;
    const promotion = uciMove.length > 4 ? (uciMove[4] as PieceSymbol) : undefined;
    const result = makeMove(this.fen, from, to, promotion);
    if (result.success) {
      const status = getGameStatus(result.newFen);
      this.lastMove = { from, to, color: this.turn };
      this.fen = result.newFen;
      this.turn = status.turn;
      this.status = status.status;
      this.isCheck = status.isCheck;
      this.isCheckmate = status.isCheckmate;
      this.isDraw = status.isDraw;

      this.history = this.history.slice(0, this.historyIndex + 1);
      this.history.push(result.newFen);
      this.historyIndex = this.history.length - 1;
    }
    this.analyzeCurrentPosition();
  }

  goBack() {
    if (this.historyIndex <= 0) return;
    this.historyIndex--;
    this.fen = this.history[this.historyIndex];
    const status = getGameStatus(this.fen);
    this.turn = status.turn;
    this.status = status.status;
    this.isCheck = status.isCheck;
    this.isCheckmate = status.isCheckmate;
    this.isDraw = status.isDraw;
    this.selectedSquare = null;
    this.legalMoves = [];
    this.lastMove = this.historyIndex > 0
      ? this.findLastMove(this.history[this.historyIndex - 1], this.fen)
      : null;
    this.analyzeCurrentPosition();
  }

  goForward() {
    if (this.historyIndex >= this.history.length - 1) return;
    this.historyIndex++;
    this.fen = this.history[this.historyIndex];
    const status = getGameStatus(this.fen);
    this.turn = status.turn;
    this.status = status.status;
    this.isCheck = status.isCheck;
    this.isCheckmate = status.isCheckmate;
    this.isDraw = status.isDraw;
    this.selectedSquare = null;
    this.legalMoves = [];
    if (this.historyIndex > 0) {
      const prevFen = this.history[this.historyIndex - 1];
      this.lastMove = this.findLastMove(prevFen, this.fen);
    } else {
      this.lastMove = null;
    }
    this.analyzeCurrentPosition();
  }

  private findLastMove(prevFen: string, newFen: string): { from: Square; to: Square; color: Side } | null {
    const prev = new Chess(prevFen);
    for (const move of prev.moves({ verbose: true })) {
      const test = new Chess(prevFen);
      test.move(move);
      if (test.fen() === newFen) {
        return { from: move.from as Square, to: move.to as Square, color: move.color as Side };
      }
    }
    return null;
  }

  setTurnToMove(side: Side) {
    const newFen = setTurn(this.fen, side);
    this.fen = newFen;
    this.turn = side;
    this.analyzeCurrentPosition();
  }

  flipBoard() { this.boardFlipped = !this.boardFlipped; }

  resetGame() {
    const newFen = resetBoard();
    this.fen = newFen;
    this.turn = 'w';
    this.boardFlipped = false;
    this.status = 'White to move';
    this.selectedSquare = null;
    this.legalMoves = [];
    this.lastMove = null;
    this.engineThinking = false;
    this.isCheck = false;
    this.isCheckmate = false;
    this.isDraw = false;
    this.engineCandidates = null;
    this.previewFen = null;
    this.previewTurn = null;
    this.prevPreviewMove = null;
    this.previewMove = null;
    this.editHistory = [];
    this.editMode = true;
    this.engineCandidates = null;
    this.engineThinking = false;
    this.clearPreview();
    this.history = [newFen];
    this.historyIndex = 0;
  }

  clearAllPieces() {
    const newFen = clearBoard();
    this.fen = newFen;
    this.selectedSquare = null;
    this.legalMoves = [];
    this.lastMove = null;
    this.editHistory = [];
    this.editMode = true;
    this.engineCandidates = null;
    this.engineThinking = false;
    this.clearPreview();
  }

  undoEdit() {
    if (this.editHistory.length > 0) {
      this.fen = this.editHistory[this.editHistory.length - 1];
      this.editHistory = this.editHistory.slice(0, -1);
    }
  }

  loadCustomFen(fen: string, triggerAnalysis = false): boolean {
    const chess = new Chess();
    try {
      chess.load(fen);
      this.fen = fen;
      const parts = fen.split(' ');
      this.turn = (parts[1] || 'w') as Side;
      this.boardFlipped = this.turn === 'b';
      this.editHistory = [];
      const status = getGameStatus(fen);
      this.status = status.status;
      this.isCheck = status.isCheck;
      this.isCheckmate = status.isCheckmate;
      this.isDraw = status.isDraw;
      if (triggerAnalysis) {
        this.analyzeCurrentPosition();
      }
      return true;
    } catch {
      return false;
    }
  }

  setEditPiece(piece: { color: Color; symbol: PieceSymbol } | null) {
    this.editPiece = piece;
    if (piece) this.eyedropperMode = false;
  }

  toggleEyedropperMode() {
    this.eyedropperMode = !this.eyedropperMode;
    if (this.eyedropperMode) this.editPiece = null;
  }

  clearSquare(square: Square) {
    if (!this.editMode) return;
    this.editHistory = [...this.editHistory, this.fen];
    this.fen = placePiece(this.fen, square, null);
  }
}
