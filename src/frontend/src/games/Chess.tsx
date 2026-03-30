import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Bot, RotateCcw, User } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import GameLayout from "../components/GameLayout";

type Color = "w" | "b";
type PieceType = "P" | "N" | "B" | "R" | "Q" | "K";
type Cell = string | null; // e.g. "wP", "bK"
type Board = Cell[][];
type Square = [number, number];
type Difficulty = "easy" | "medium" | "hard";
type Mode = "vs-ai" | "pass-play";

interface CastlingRights {
  wKS: boolean;
  wQS: boolean;
  bKS: boolean;
  bQS: boolean;
}
interface Move {
  from: Square;
  to: Square;
  promotion?: PieceType;
  isEnPassant?: boolean;
  isCastle?: boolean;
}
interface GameState {
  board: Board;
  turn: Color;
  castling: CastlingRights;
  enPassant: Square | null;
}

const INITIAL_BOARD: Board = [
  ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
  ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
  ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
];

const INITIAL_STATE: GameState = {
  board: INITIAL_BOARD,
  turn: "w",
  castling: { wKS: true, wQS: true, bKS: true, bQS: true },
  enPassant: null,
};

const gc = (p: Cell): Color | null => (p ? (p[0] as Color) : null);
const gt = (p: Cell): PieceType | null => (p ? (p[1] as PieceType) : null);
const ib = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

const PIECE_SYMBOLS: Record<string, string> = {
  wK: "\u2654",
  wQ: "\u2655",
  wR: "\u2656",
  wB: "\u2657",
  wN: "\u2658",
  wP: "\u2659",
  bK: "\u265A",
  bQ: "\u265B",
  bR: "\u265C",
  bB: "\u265D",
  bN: "\u265E",
  bP: "\u265F",
};

function isAttacked(board: Board, sq: Square, by: Color): boolean {
  const [r, c] = sq;
  // Pawns
  const pd = by === "w" ? 1 : -1;
  for (const dc of [-1, 1]) {
    const nr = r + pd;
    const nc = c + dc;
    if (ib(nr, nc) && board[nr][nc] === `${by}P`) return true;
  }
  // Knights
  for (const [dr, dc] of [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ]) {
    const nr = r + dr;
    const nc = c + dc;
    if (ib(nr, nc) && board[nr][nc] === `${by}N`) return true;
  }
  // Diagonals (bishop/queen)
  for (const [dr, dc] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ]) {
    for (let i = 1; i < 8; i++) {
      const nr = r + dr * i;
      const nc = c + dc * i;
      if (!ib(nr, nc)) break;
      const p = board[nr][nc];
      if (p) {
        if (p === `${by}B` || p === `${by}Q`) return true;
        break;
      }
    }
  }
  // Straights (rook/queen)
  for (const [dr, dc] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    for (let i = 1; i < 8; i++) {
      const nr = r + dr * i;
      const nc = c + dc * i;
      if (!ib(nr, nc)) break;
      const p = board[nr][nc];
      if (p) {
        if (p === `${by}R` || p === `${by}Q`) return true;
        break;
      }
    }
  }
  // King
  for (const [dr, dc] of [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ]) {
    const nr = r + dr;
    const nc = c + dc;
    if (ib(nr, nc) && board[nr][nc] === `${by}K`) return true;
  }
  return false;
}

function pseudoMoves(
  board: Board,
  from: Square,
  ep: Square | null,
  castling: CastlingRights,
): Move[] {
  const [r, c] = from;
  const piece = board[r][c];
  if (!piece) return [];
  const color = gc(piece)!;
  const type = gt(piece)!;
  const enemy = color === "w" ? "b" : "w";
  const moves: Move[] = [];
  const add = (
    tr: number,
    tc: number,
    promo?: PieceType,
    isEP?: boolean,
    isCastle?: boolean,
  ) =>
    moves.push({
      from,
      to: [tr, tc],
      promotion: promo,
      isEnPassant: isEP,
      isCastle,
    });

  if (type === "P") {
    const dir = color === "w" ? -1 : 1;
    const startR = color === "w" ? 6 : 1;
    const promoR = color === "w" ? 0 : 7;
    const nr = r + dir;
    if (ib(nr, c) && !board[nr][c]) {
      if (nr === promoR)
        for (const p of ["Q", "R", "B", "N"] as PieceType[]) add(nr, c, p);
      else {
        add(nr, c);
        if (r === startR && !board[r + 2 * dir][c]) add(r + 2 * dir, c);
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (ib(nr, nc)) {
        if (gc(board[nr][nc]) === enemy) {
          if (nr === promoR)
            for (const p of ["Q", "R", "B", "N"] as PieceType[]) add(nr, nc, p);
          else add(nr, nc);
        }
        if (ep && ep[0] === nr && ep[1] === nc) add(nr, nc, undefined, true);
      }
    }
  } else if (type === "N") {
    for (const [dr, dc] of [
      [-2, -1],
      [-2, 1],
      [-1, -2],
      [-1, 2],
      [1, -2],
      [1, 2],
      [2, -1],
      [2, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (ib(nr, nc) && gc(board[nr][nc]) !== color) add(nr, nc);
    }
  } else if (type === "B" || type === "R" || type === "Q") {
    const dirs =
      type === "B"
        ? [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
          ]
        : type === "R"
          ? [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ]
          : [
              [-1, -1],
              [-1, 1],
              [1, -1],
              [1, 1],
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ];
    for (const [dr, dc] of dirs) {
      for (let i = 1; i < 8; i++) {
        const nr = r + dr * i;
        const nc = c + dc * i;
        if (!ib(nr, nc)) break;
        if (gc(board[nr][nc]) === color) break;
        add(nr, nc);
        if (board[nr][nc]) break;
      }
    }
  } else if (type === "K") {
    for (const [dr, dc] of [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (ib(nr, nc) && gc(board[nr][nc]) !== color) add(nr, nc);
    }
    const kr = color === "w" ? 7 : 0;
    if (r === kr && c === 4) {
      if (
        castling[`${color}KS` as keyof CastlingRights] &&
        !board[kr][5] &&
        !board[kr][6] &&
        !isAttacked(board, [kr, 4], enemy) &&
        !isAttacked(board, [kr, 5], enemy) &&
        !isAttacked(board, [kr, 6], enemy)
      )
        add(kr, 6, undefined, undefined, true);
      if (
        castling[`${color}QS` as keyof CastlingRights] &&
        !board[kr][3] &&
        !board[kr][2] &&
        !board[kr][1] &&
        !isAttacked(board, [kr, 4], enemy) &&
        !isAttacked(board, [kr, 3], enemy) &&
        !isAttacked(board, [kr, 2], enemy)
      )
        add(kr, 2, undefined, undefined, true);
    }
  }
  return moves;
}

function applyMove(state: GameState, mv: Move): GameState {
  const { from, to, promotion, isEnPassant, isCastle } = mv;
  const [fr, fc] = from;
  const [tr, tc] = to;
  const board = state.board.map((r) => [...r]);
  const piece = board[fr][fc]!;
  const color = gc(piece)!;
  const castling = { ...state.castling };

  if (piece === "wK") {
    castling.wKS = false;
    castling.wQS = false;
  }
  if (piece === "bK") {
    castling.bKS = false;
    castling.bQS = false;
  }
  if (fr === 7 && fc === 7) castling.wKS = false;
  if (fr === 7 && fc === 0) castling.wQS = false;
  if (fr === 0 && fc === 7) castling.bKS = false;
  if (fr === 0 && fc === 0) castling.bQS = false;
  if (tr === 7 && tc === 7) castling.wKS = false;
  if (tr === 7 && tc === 0) castling.wQS = false;
  if (tr === 0 && tc === 7) castling.bKS = false;
  if (tr === 0 && tc === 0) castling.bQS = false;

  let enPassant: Square | null = null;
  if (piece[1] === "P" && Math.abs(fr - tr) === 2)
    enPassant = [(fr + tr) / 2, fc];

  board[tr][tc] = promotion ? `${color}${promotion}` : piece;
  board[fr][fc] = null;
  if (isEnPassant) board[fr][tc] = null;
  if (isCastle) {
    const rookRow = color === "w" ? 7 : 0;
    if (tc === 6) {
      board[rookRow][5] = board[rookRow][7];
      board[rookRow][7] = null;
    } else {
      board[rookRow][3] = board[rookRow][0];
      board[rookRow][0] = null;
    }
  }
  return { board, turn: color === "w" ? "b" : "w", castling, enPassant };
}

function findKing(board: Board, color: Color): Square | null {
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) if (board[r][c] === `${color}K`) return [r, c];
  return null;
}

function legalMoves(state: GameState, from: Square): Move[] {
  const piece = state.board[from[0]][from[1]];
  if (!piece || gc(piece) !== state.turn) return [];
  return pseudoMoves(state.board, from, state.enPassant, state.castling).filter(
    (mv) => {
      const ns = applyMove(state, mv);
      const kp = findKing(ns.board, state.turn);
      return kp ? !isAttacked(ns.board, kp, ns.turn) : false;
    },
  );
}

function allLegalMoves(state: GameState): Move[] {
  const moves: Move[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (gc(state.board[r][c]) === state.turn)
        moves.push(...legalMoves(state, [r, c]));
  return moves;
}

const PV = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
const PAWN_T = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];
const KNIGHT_T = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

function evaluate(board: Board): number {
  let score = 0;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const col = gc(p)!;
      const type = gt(p)!;
      const tr = col === "w" ? r : 7 - r;
      let pos = 0;
      if (type === "P") pos = PAWN_T[tr][c];
      if (type === "N") pos = KNIGHT_T[tr][c];
      score += (col === "w" ? 1 : -1) * (PV[type] + pos);
    }
  return score;
}

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  max: boolean,
): number {
  if (depth === 0) return evaluate(state.board);
  const moves = allLegalMoves(state);
  if (!moves.length) {
    const kp = findKing(state.board, state.turn);
    const enemy = state.turn === "w" ? "b" : "w";
    if (kp && isAttacked(state.board, kp, enemy)) return max ? -999999 : 999999;
    return 0;
  }
  if (max) {
    let best = Number.NEGATIVE_INFINITY;
    for (const mv of moves) {
      best = Math.max(
        best,
        minimax(applyMove(state, mv), depth - 1, alpha, beta, false),
      );
      // biome-ignore lint/style/noParameterAssign: alpha-beta pruning
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Number.POSITIVE_INFINITY;
  for (const mv of moves) {
    best = Math.min(
      best,
      minimax(applyMove(state, mv), depth - 1, alpha, beta, true),
    );
    // biome-ignore lint/style/noParameterAssign: alpha-beta pruning
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function getBestMove(state: GameState, depth: number): Move | null {
  const moves = allLegalMoves(state);
  if (!moves.length) return null;
  const max = state.turn === "w";
  let bestScore = max ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  let bestMove = moves[0];
  // Randomize order a bit to avoid repetition
  moves.sort(() => Math.random() - 0.5);
  for (const mv of moves) {
    const score = minimax(
      applyMove(state, mv),
      depth - 1,
      Number.NEGATIVE_INFINITY,
      Number.POSITIVE_INFINITY,
      !max,
    );
    if (max ? score > bestScore : score < bestScore) {
      bestScore = score;
      bestMove = mv;
    }
  }
  return bestMove;
}

const DEPTH: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

interface Props {
  onBack: () => void;
}

export default function Chess({ onBack }: Props) {
  const [mode, setMode] = useState<Mode>("vs-ai");
  const [diff, setDiff] = useState<Difficulty>("medium");
  const [gs, setGs] = useState<GameState>({
    ...INITIAL_STATE,
    board: INITIAL_BOARD.map((r) => [...r]),
  });
  const [selected, setSelected] = useState<Square | null>(null);
  const [legalSqs, setLegalSqs] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<[Square, Square] | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [promoSquare, setPromoSquare] = useState<{
    from: Square;
    to: Square;
  } | null>(null);
  const [gameResult, setGameResult] = useState<string | null>(null);
  const [capturedW, setCapturedW] = useState<string[]>([]);
  const [capturedB, setCapturedB] = useState<string[]>([]);
  const aiColor: Color = "b";

  const checkGameOver = useCallback((state: GameState) => {
    const moves = allLegalMoves(state);
    if (!moves.length) {
      const kp = findKing(state.board, state.turn);
      const enemy = state.turn === "w" ? "b" : "w";
      if (kp && isAttacked(state.board, kp, enemy)) {
        setGameResult(
          state.turn === "w"
            ? "Black wins by checkmate!"
            : "White wins by checkmate!",
        );
      } else {
        setGameResult("Stalemate - Draw!");
      }
    }
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: AI effect
  useEffect(() => {
    if (mode === "vs-ai" && gs.turn === aiColor && !gameResult && !isThinking) {
      setIsThinking(true);
      setTimeout(() => {
        const mv = getBestMove(gs, DEPTH[diff]);
        if (mv) {
          const target = gs.board[mv.to[0]][mv.to[1]];
          if (target) setCapturedW((p) => [...p, target]);
          const ns = applyMove(gs, mv);
          setGs(ns);
          setLastMove([mv.from, mv.to]);
          setSelected(null);
          setLegalSqs([]);
          checkGameOver(ns);
        }
        setIsThinking(false);
      }, 100);
    }
  }, [gs, mode, diff, gameResult, isThinking, aiColor, checkGameOver]);

  const handleSquareClick = (r: number, c: number) => {
    if (gameResult || isThinking) return;
    if (mode === "vs-ai" && gs.turn === aiColor) return;

    const clickedPiece = gs.board[r][c];

    if (selected) {
      const mv = legalSqs.find(([lr, lc]) => lr === r && lc === c)
        ? legalMoves(gs, selected).find((m) => m.to[0] === r && m.to[1] === c)
        : null;

      if (mv) {
        if (mv.promotion && gc(gs.board[selected[0]][selected[1]]) !== "b") {
          // Human pawn promotion - check if it's a promotion move
          const promotions = legalMoves(gs, selected).filter(
            (m) => m.to[0] === r && m.to[1] === c,
          );
          if (promotions.length > 1) {
            setPromoSquare({ from: selected, to: [r, c] });
            return;
          }
        }
        const target = gs.board[r][c];
        const movedPiece = gs.board[selected[0]][selected[1]];
        if (target) {
          if (gc(target) === "w") setCapturedB((p) => [...p, target]);
          else setCapturedW((p) => [...p, target]);
        }
        if (mv.isEnPassant && movedPiece) {
          const ep = gc(movedPiece) === "w" ? "bP" : "wP";
          if (gc(movedPiece) === "w") setCapturedB((p) => [...p, ep]);
          else setCapturedW((p) => [...p, ep]);
        }
        const ns = applyMove(gs, mv);
        setGs(ns);
        setLastMove([selected, [r, c]]);
        setSelected(null);
        setLegalSqs([]);
        checkGameOver(ns);
        return;
      }
    }

    if (clickedPiece && gc(clickedPiece) === gs.turn) {
      setSelected([r, c]);
      setLegalSqs(legalMoves(gs, [r, c]).map((m) => m.to));
    } else {
      setSelected(null);
      setLegalSqs([]);
    }
  };

  const handlePromotion = (p: PieceType) => {
    if (!promoSquare) return;
    const mv = legalMoves(gs, promoSquare.from).find(
      (m) =>
        m.to[0] === promoSquare.to[0] &&
        m.to[1] === promoSquare.to[1] &&
        m.promotion === p,
    );
    if (mv) {
      const target = gs.board[mv.to[0]][mv.to[1]];
      if (target) {
        if (gc(target) === "w") setCapturedB((pcs) => [...pcs, target]);
        else setCapturedW((pcs) => [...pcs, target]);
      }
      const ns = applyMove(gs, mv);
      setGs(ns);
      setLastMove([promoSquare.from, promoSquare.to]);
      checkGameOver(ns);
    }
    setPromoSquare(null);
    setSelected(null);
    setLegalSqs([]);
  };

  const reset = () => {
    setGs({ ...INITIAL_STATE, board: INITIAL_BOARD.map((r) => [...r]) });
    setSelected(null);
    setLegalSqs([]);
    setLastMove(null);
    setGameResult(null);
    setCapturedW([]);
    setCapturedB([]);
    setIsThinking(false);
    setPromoSquare(null);
  };

  const kp = findKing(gs.board, gs.turn);
  const enemy = gs.turn === "w" ? "b" : "w";
  const inCheck = kp ? isAttacked(gs.board, kp, enemy) : false;

  const turnLabel = gameResult
    ? gameResult
    : isThinking
      ? "AI is thinking..."
      : mode === "vs-ai"
        ? gs.turn === aiColor
          ? "AI's turn"
          : "Your turn (White)"
        : `${gs.turn === "w" ? "White" : "Black"}'s turn${inCheck ? " — CHECK!" : ""}`;

  return (
    <GameLayout title="Chess" gameName="chess" onBack={onBack}>
      <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-6 pt-2">
        {/* Sidebar */}
        <div className="flex flex-col gap-4 lg:w-56">
          {/* Mode/Difficulty */}
          <div className="gaming-card p-4 space-y-3">
            <div className="text-xs text-muted-foreground uppercase tracking-widest">
              Mode
            </div>
            <div className="flex gap-2">
              {(["vs-ai", "pass-play"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    reset();
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    mode === m
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid="chess.tab"
                >
                  {m === "vs-ai" ? (
                    <span className="flex items-center justify-center gap-1">
                      <Bot className="w-3 h-3" />
                      AI
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-1">
                      <User className="w-3 h-3" />
                      2P
                    </span>
                  )}
                </button>
              ))}
            </div>
            {mode === "vs-ai" && (
              <>
                <div className="text-xs text-muted-foreground uppercase tracking-widest">
                  Difficulty
                </div>
                <div className="flex gap-1">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setDiff(d);
                        reset();
                      }}
                      className={`flex-1 py-1 rounded-lg text-xs capitalize transition-all ${
                        diff === d
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                      data-ocid="chess.tab"
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Status */}
          <div
            className={`gaming-card p-4 text-center ${
              gameResult
                ? "border-primary"
                : isThinking
                  ? ""
                  : inCheck
                    ? "border-destructive"
                    : ""
            }`}
            data-ocid="chess.panel"
          >
            <div
              className={`text-sm font-medium ${
                gameResult
                  ? "neon-text"
                  : inCheck && !gameResult
                    ? "text-destructive"
                    : isThinking
                      ? "text-muted-foreground animate-pulse"
                      : "text-foreground"
              }`}
            >
              {turnLabel}
            </div>
          </div>

          {/* Captured pieces */}
          <div className="gaming-card p-3 space-y-2">
            <div className="text-xs text-muted-foreground uppercase tracking-widest">
              Captured
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground text-xs">
                White took:{" "}
              </span>
              {capturedW.map((p, idx) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: captured pieces
                <span key={`w-${idx}`} className="text-xs">
                  {PIECE_SYMBOLS[p] || p}
                </span>
              ))}
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground text-xs">
                Black took:{" "}
              </span>
              {capturedB.map((p, idx) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: captured pieces
                <span key={`b-${idx}`} className="text-xs">
                  {PIECE_SYMBOLS[p] || p}
                </span>
              ))}
            </div>
          </div>

          <Button
            onClick={reset}
            variant="outline"
            className="gap-2 border-border hover:border-primary"
            data-ocid="chess.secondary_button"
          >
            <RotateCcw className="w-4 h-4" /> New Game
          </Button>
        </div>

        {/* Board */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex text-xs text-muted-foreground w-full pl-6">
            {"abcdefgh".split("").map((f) => (
              <div key={f} className="flex-1 text-center">
                {f}
              </div>
            ))}
          </div>
          <div className="flex">
            <div className="flex flex-col text-xs text-muted-foreground w-6 justify-around">
              {[8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                <div key={n} className="text-center">
                  {n}
                </div>
              ))}
            </div>
            <div
              className="grid grid-cols-8 border border-border rounded-xl overflow-hidden"
              data-ocid="chess.canvas_target"
            >
              {gs.board.map((row, r) =>
                row.map((piece, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const isSelected = selected?.[0] === r && selected?.[1] === c;
                  const isLegalTarget = legalSqs.some(
                    ([lr, lc]) => lr === r && lc === c,
                  );
                  const isLastFrom =
                    lastMove?.[0][0] === r && lastMove?.[0][1] === c;
                  const isLastTo =
                    lastMove?.[1][0] === r && lastMove?.[1][1] === c;
                  const isKingCheck = inCheck && piece === `${gs.turn}K`;
                  let bg = isLight ? "chess-square-light" : "chess-square-dark";
                  if (isSelected) bg = "chess-square-selected";
                  else if (isKingCheck) bg = "chess-square-check";
                  else if (isLastFrom || isLastTo) bg = "chess-square-lastmove";
                  const hasMine =
                    isLegalTarget && piece && gc(piece) !== gs.turn;
                  return (
                    // biome-ignore lint/suspicious/noArrayIndexKey: stable r-c composite
                    <button
                      key={`${r}-${c}`}
                      className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center relative cursor-pointer select-none transition-colors ${bg}`}
                      type="button"
                      onClick={() => handleSquareClick(r, c)}
                      data-ocid={`chess.item.${r * 8 + c + 1}`}
                    >
                      {isLegalTarget && !hasMine && (
                        <div className="chess-square-legal absolute inset-0 flex items-center justify-center">
                          <div className="w-3 h-3 rounded-full bg-primary/50" />
                        </div>
                      )}
                      {isLegalTarget && hasMine && (
                        <div className="absolute inset-0 rounded-none border-2 border-primary/60" />
                      )}
                      {piece && (
                        <span
                          className={`text-2xl sm:text-3xl z-10 leading-none select-none ${
                            gc(piece) === "w"
                              ? "drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]"
                              : ""
                          }`}
                          style={{
                            textShadow:
                              gc(piece) === "b"
                                ? "0 1px 2px rgba(0,0,0,0.5)"
                                : "0 1px 2px rgba(0,0,0,0.9)",
                          }}
                        >
                          {PIECE_SYMBOLS[piece] || piece}
                        </span>
                      )}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Promotion Dialog */}
      <Dialog open={!!promoSquare} onOpenChange={() => setPromoSquare(null)}>
        <DialogContent
          className="bg-card border-border max-w-xs"
          data-ocid="chess.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display uppercase neon-text">
              Choose Promotion
            </DialogTitle>
          </DialogHeader>
          <div className="flex gap-3 justify-center">
            {(["Q", "R", "B", "N"] as PieceType[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handlePromotion(p)}
                className="gaming-card p-3 text-4xl hover:border-primary hover:scale-110 transition-all"
                data-ocid="chess.confirm_button"
              >
                {PIECE_SYMBOLS[`${gs.turn}${p}`]}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </GameLayout>
  );
}
