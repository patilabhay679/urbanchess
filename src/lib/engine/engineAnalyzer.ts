import { Chess, type Square } from 'chess.js';

export interface CandidateMove {
  move: string;
  score: number;
  scoreType: 'cp' | 'mate';
  pv: string[];
  depth: number;
  multipv: number;
  source: string;
  riskReward?: number;
  isObjective?: boolean;
}

export interface AnalysisSection {
  label: string;
  candidates: CandidateMove[];
}

export interface AnalysisResult {
  sections: AnalysisSection[];
  topMove: string;
  searchTimeMs: number;
}

interface TuningPreset {
  multiPV: number;
  searchTimeMs: number;
  slowMover: number;
  moveOverhead: number;
  label: string;
}

const PRESETS: TuningPreset[] = [
  { multiPV: 1, searchTimeMs: 500, slowMover: 100, moveOverhead: 0, label: 'Objective' },
  { multiPV: 20, searchTimeMs: 2000, slowMover: 100, moveOverhead: 0, label: 'Combined' },
];

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

let worker: Worker | null = null;
let workerReady = false;
let initPromise: Promise<void> | null = null;
let analysisCancelled = false;
let lastMultiPV = 0;
let lastSlowMover = 0;
let lastMoveOverhead = -1;
let engineName = 'rizzstock';

function createWorker(): Worker {
  return new Worker(`/engine/${engineName}/${engineName}.js`);
}

async function ensureWorker(): Promise<void> {
  if (workerReady && worker) return;
  if (initPromise) return initPromise;

  initPromise = new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      console.error('[Engine] Worker initialization timed out');
      resolve();
    }, 10000);

    try {
      worker = createWorker();
      workerReady = false;

      worker.onmessage = (e: MessageEvent) => {
        const line = typeof e.data === 'string' ? e.data : String(e.data);
        if (line === 'uciok' || line.includes('uciok')) {
          worker!.postMessage('isready');
          return;
        }
        if (line === 'readyok' || line.includes('readyok')) {
          clearTimeout(timeout);
          workerReady = true;
          resolve();
        }
      };

      worker.onerror = (e) => {
        console.error('[Engine] Worker error:', e);
        clearTimeout(timeout);
        resolve();
      };

      worker.postMessage('uci');
    } catch (e) {
      console.error('[Engine] Worker creation failed:', e);
      clearTimeout(timeout);
      resolve();
    }
  });

  return initPromise;
}

interface InfoLineData {
  multipv: number;
  move: string;
  score: number;
  scoreType: 'cp' | 'mate';
  pv: string[];
  depth: number;
}

function parseInfoLine(line: string): InfoLineData | null {
  if (!line.startsWith('info') || !line.includes('multipv')) return null;
  if (line.includes('lowerbound') || line.includes('upperbound')) return null;

  const parts = line.split(' ');
  const result: Partial<InfoLineData> = {};

  const depthIdx = parts.indexOf('depth');
  if (depthIdx >= 0 && parts[depthIdx + 1]) result.depth = parseInt(parts[depthIdx + 1]);

  const multipvIdx = parts.indexOf('multipv');
  if (multipvIdx >= 0 && parts[multipvIdx + 1]) result.multipv = parseInt(parts[multipvIdx + 1]);

  const scoreIdx = parts.indexOf('score');
  if (scoreIdx >= 0) {
    const scoreType = parts[scoreIdx + 1];
    const scoreVal = parseInt(parts[scoreIdx + 2]);
    if (scoreType === 'cp' && !isNaN(scoreVal)) {
      result.score = scoreVal;
      result.scoreType = 'cp';
    } else if (scoreType === 'mate' && !isNaN(scoreVal)) {
      result.score = scoreVal;
      result.scoreType = 'mate';
    }
  }

  const pvIdx = parts.indexOf('pv');
  if (pvIdx >= 0) {
    result.pv = parts.slice(pvIdx + 1);
    result.move = result.pv[0] || '';
  }

  if (result.multipv === undefined || result.move === undefined) return null;

  return {
    multipv: result.multipv!,
    move: result.move!,
    score: result.score ?? 0,
    scoreType: result.scoreType ?? 'cp',
    pv: result.pv ?? [],
    depth: result.depth ?? 0,
  };
}

async function runPresetSearch(
  fen: string,
  preset: TuningPreset,
): Promise<InfoLineData[]> {
  await ensureWorker();
  if (!workerReady || !worker) return [];

  const results: Map<number, InfoLineData> = new Map();

  if (lastMultiPV !== preset.multiPV) {
    worker.postMessage(`setoption name MultiPV value ${preset.multiPV}`);
    lastMultiPV = preset.multiPV;
  }
  if (lastSlowMover !== preset.slowMover) {
    worker.postMessage(`setoption name Slow Mover value ${preset.slowMover}`);
    lastSlowMover = preset.slowMover;
  }
  if (lastMoveOverhead !== preset.moveOverhead) {
    worker.postMessage(`setoption name Move Overhead value ${preset.moveOverhead}`);
    lastMoveOverhead = preset.moveOverhead;
  }

  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      worker!.removeEventListener('message', onMessage);
      worker!.postMessage('stop');
      resolve();
    }, preset.searchTimeMs + 2000);

    const onMessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);

      if (line.startsWith('bestmove')) {
        clearTimeout(timeout);
        worker!.removeEventListener('message', onMessage);
        resolve();
        return;
      }

      const parsed = parseInfoLine(line);
      if (parsed) {
        const existing = results.get(parsed.multipv);
        if (!existing || shouldReplace(existing, parsed)) {
          results.set(parsed.multipv, parsed);
        }
      }
    };

    worker!.addEventListener('message', onMessage);
    worker!.postMessage('stop');
    worker!.postMessage(`position fen ${fen}`);
    worker!.postMessage(`go movetime ${preset.searchTimeMs}`);
  });

  return Array.from(results.values()).sort((a, b) => a.multipv - b.multipv);
}

function shouldReplace(existing: InfoLineData, incoming: InfoLineData): boolean {
  if (incoming.scoreType === 'mate' && existing.scoreType !== 'mate') return true;
  if (incoming.scoreType !== 'mate' && existing.scoreType === 'mate') return false;
  if (incoming.pv.length > existing.pv.length) return true;
  if (incoming.pv.length === existing.pv.length && incoming.depth >= existing.depth) return true;
  return false;
}

async function runFollowUpSearch(fen: string): Promise<InfoLineData[]> {
  await ensureWorker();
  if (!workerReady || !worker) return [];

  const results: Map<number, InfoLineData> = new Map();
  const followUpPreset = { multiPV: 3, searchTimeMs: 100, slowMover: 100, moveOverhead: 0, label: 'FollowUp' };

  if (lastMultiPV !== followUpPreset.multiPV) {
    worker.postMessage(`setoption name MultiPV value ${followUpPreset.multiPV}`);
    lastMultiPV = followUpPreset.multiPV;
    await new Promise(r => setTimeout(r, 100));
  }

  return new Promise<InfoLineData[]>((resolve) => {
    const timeout = setTimeout(() => {
      cleanup();
      worker!.postMessage('stop');
      resolve(Array.from(results.values()).sort((a, b) => a.multipv - b.multipv));
    }, 500);

    const onMessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);

      if (line.startsWith('bestmove')) {
        cleanup();
        resolve(Array.from(results.values()).sort((a, b) => a.multipv - b.multipv));
        return;
      }

      const parsed = parseInfoLine(line);
      if (parsed) {
        const existing = results.get(parsed.multipv);
        if (!existing || shouldReplace(existing, parsed)) {
          results.set(parsed.multipv, parsed);
        }
      }
    };

    const cleanup = () => {
      clearTimeout(timeout);
      worker!.removeEventListener('message', onMessage);
    };

    worker!.addEventListener('message', onMessage);
    worker!.postMessage('stop');
    worker!.postMessage(`position fen ${fen}`);
    worker!.postMessage(`go movetime ${followUpPreset.searchTimeMs}`);
  });
}

function isTradeMove(fen: string, move: string): boolean {
  const chess = new Chess(fen);
  try {
    const result = chess.move({ from: move.slice(0, 2) as Square, to: move.slice(2, 4) as Square });
    if (!result || !result.captured) return false;
    const attackerValue = PIECE_VALUES[result.piece] ?? 0;
    const capturedValue = PIECE_VALUES[result.captured] ?? 0;
    return capturedValue >= attackerValue - 1;
  } catch {
    return false;
  }
}

function isQueenTrade(fen: string, move: string): boolean {
  const chess = new Chess(fen);
  try {
    const result = chess.move({ from: move.slice(0, 2) as Square, to: move.slice(2, 4) as Square });
    if (!result) return false;
    return result.piece === 'q' || result.captured === 'q';
  } catch {
    return false;
  }
}

function preservesPawnTension(fen: string, move: string): boolean {
  const chess = new Chess(fen);
  try {
    const from = move.slice(0, 2) as Square;
    const to = move.slice(2, 4) as Square;
    const piece = chess.get(from);
    if (piece?.type !== 'p') return false;
    const toFile = to.charCodeAt(0) - 97;
    const adjacentFiles = [toFile - 1, toFile + 1];
    const targetRank = 8 - (parseInt(to[1]) - 1);
    for (const af of adjacentFiles) {
      if (af < 0 || af > 7) continue;
      const adjSquare = `${String.fromCharCode(97 + af)}${targetRank}` as Square;
      const adjPiece = chess.get(adjSquare);
      if (adjPiece && adjPiece.type === 'p' && adjPiece.color !== piece.color) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

function createsAttack(fen: string, move: string): boolean {
  const chess = new Chess(fen);
  try {
    const beforeMoves = chess.moves();
    chess.move({ from: move.slice(0, 2) as Square, to: move.slice(2, 4) as Square });
    const afterMoves = chess.moves({ verbose: true });
    const attacksBefore = beforeMoves.length;
    const capturesAfter = afterMoves.filter(m => m.captured).length;
    return capturesAfter > attacksBefore * 0.15;
  } catch {
    return false;
  }
}

export function computeMoveTags(fen: string, move: string): string[] {
  const tags: string[] = [];
  try {
    const chess = new Chess(fen);
    const from = move.slice(0, 2);
    const to = move.slice(2, 4);
    const piece = chess.get(from as any);
    if (!piece) return tags;

    const toFile = to.charCodeAt(0) - 97;
    const targetRank = 8 - (parseInt(to[1]) - 1);
    for (const af of [toFile - 1, toFile + 1]) {
      if (af < 0 || af > 7) continue;
      const adjSquare = `${String.fromCharCode(97 + af)}${targetRank}`;
      const adjPiece = chess.get(adjSquare as any);
      if (adjPiece && adjPiece.type === 'p' && adjPiece.color !== piece.color) {
        tags.push('pawn tension');
        break;
      }
    }

    const beforeMoves = chess.moves();
    chess.move({ from: from as any, to: to as any });
    const afterCaptures = chess.moves({ verbose: true }).filter(m => m.captured).length;
    if (afterCaptures >= 2 && afterCaptures > beforeMoves.length * 0.1) tags.push('creates attacks');

    const result = new Chess(fen).move({ from: from as any, to: to as any });
    if (result?.captured) tags.push('capture');
    if (isQueenTrade(fen, move)) tags.push('queen trade');
    else if (isTradeMove(fen, move)) tags.push('trade');
  } catch { /* ignore */ }
  return tags;
}

export function cancelAnalysis(): void {
  analysisCancelled = true;
  if (worker) {
    worker.terminate();
    worker = null;
    workerReady = false;
    initPromise = null;
  }
}

export async function runObjective(fen: string): Promise<CandidateMove | null> {
  cancelAnalysis();
  await new Promise(r => setTimeout(r, 10));
  analysisCancelled = false;

  const preset = PRESETS[0];
  const results = await runPresetSearch(fen, preset);
  
  if (analysisCancelled || results.length === 0) return null;
  
  const r = results[0];
  return {
    move: r.move,
    score: r.score,
    scoreType: r.scoreType,
    pv: r.pv,
    depth: r.depth,
    multipv: r.multipv,
    source: 'Objective',
    isObjective: true,
  };
}

export async function runNatural(fen: string, excludeMoves: string[]): Promise<CandidateMove[]> {
  if (analysisCancelled) return [];
  
  const preset = PRESETS[1];
  const results = await runPresetSearch(fen, preset);
  
  if (analysisCancelled) return [];
  
  const excludeSet = new Set(excludeMoves);
  const moveMap = new Map<string, InfoLineData>();
  
  for (const r of results) {
    if (excludeSet.has(r.move)) continue;
    const existing = moveMap.get(r.move);
    if (!existing || r.depth > existing.depth) {
      moveMap.set(r.move, r);
    }
  }

  const natural: CandidateMove[] = Array.from(moveMap.values()).map(r => ({
    move: r.move,
    score: r.score,
    scoreType: r.scoreType,
    pv: r.pv,
    depth: r.depth,
    multipv: r.multipv,
    source: 'Natural',
    isObjective: false,
  }));

  natural.sort((a, b) => {
    // Mate moves always come first
    if (a.scoreType === 'mate' && b.scoreType !== 'mate') return -1;
    if (a.scoreType !== 'mate' && b.scoreType === 'mate') return 1;
    // Both are mate or both are cp: sort by score descending
    return b.score - a.score;
  });
  return natural;
}

export async function runFollowUps(fen: string, tactical: CandidateMove[]): Promise<CandidateMove[]> {
  if (analysisCancelled || tactical.length === 0) return tactical;
  
  return new Promise<CandidateMove[]>((resolve) => {
    const globalTimeout = setTimeout(() => {
      const withRR = tactical.map(c => c.riskReward !== undefined ? c : { ...c, riskReward: 0 });
      withRR.sort((a, b) => (b.riskReward ?? 0) - (a.riskReward ?? 0));
      resolve(withRR);
    }, 8000);

    const tacticalWithRiskReward: CandidateMove[] = [];
    let searchIndex = 0;

    const runNextFollowUp = async () => {
      if (analysisCancelled) {
        clearTimeout(globalTimeout);
        resolve(tacticalWithRiskReward);
        return;
      }
      
      if (searchIndex >= tactical.length) {
        clearTimeout(globalTimeout);
        tacticalWithRiskReward.sort((a, b) => (b.riskReward ?? 0) - (a.riskReward ?? 0));
        resolve(tacticalWithRiskReward);
        return;
      }

      const t = tactical[searchIndex];
      searchIndex++;

      try {
        const chess = new Chess(fen);
        chess.move({ from: t.move.slice(0, 2) as Square, to: t.move.slice(2, 4) as Square });
        const followUpFen = chess.fen();
        const followUpResults = await runFollowUpSearch(followUpFen);

        if (followUpResults.length > 0) {
          const opponentEvals = followUpResults.map(r => -r.score);
          const secondBestEval = opponentEvals[1] ?? opponentEvals[0] ?? 0;
          const riskReward = Math.round(secondBestEval / 10) / 10;
          tacticalWithRiskReward.push({ ...t, riskReward });
        } else {
          tacticalWithRiskReward.push({ ...t, riskReward: 0 });
        }
      } catch {
        tacticalWithRiskReward.push({ ...t, riskReward: 0 });
      }

      runNextFollowUp();
    };

    runNextFollowUp();
  });
}

export async function analyzeCandidates(fen: string): Promise<AnalysisResult> {
  const objective = await runObjective(fen);
  if (analysisCancelled) return { sections: [], topMove: '', searchTimeMs: 0 };
  
  const natural = await runNatural(fen, objective ? [objective.move] : []);
  if (analysisCancelled) return { 
    sections: objective ? [{ label: 'Top', candidates: [objective] }] : [], 
    topMove: objective?.move ?? '', 
    searchTimeMs: 0 
  };
  
  const allExcluded = [objective?.move ?? '', ...natural.map(n => n.move)];
  
  const withRR = await runFollowUps(fen, natural);
  
  const sections: AnalysisSection[] = [];
  if (objective) sections.push({ label: 'Top', candidates: [objective] });
  sections.push({ label: 'Natural', candidates: natural });
  sections.push({ label: 'Tactical', candidates: withRR });
  
  return {
    sections,
    topMove: objective?.move ?? '',
    searchTimeMs: PRESETS[0].searchTimeMs + PRESETS[1].searchTimeMs,
  };
}

export function terminateWorker(): void {
  if (worker) {
    worker.terminate();
    worker = null;
    workerReady = false;
    initPromise = null;
    lastMultiPV = 0;
    lastSlowMover = 0;
    lastMoveOverhead = -1;
  }
}

export function switchEngine(name: string): void {
  engineName = name;
  terminateWorker();
}

export function getEngineName(): string {
  return engineName;
}

export { PRESETS };
