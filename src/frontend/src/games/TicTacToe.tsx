import { Button } from "@/components/ui/button";
import { Bot, RotateCcw, User } from "lucide-react";
import React, { useState, useEffect, useCallback, useRef } from "react";
import GameLayout from "../components/GameLayout";

type Cell = "X" | "O" | null;
type Board = Cell[];
type Mode = "vs-ai" | "pass-play";

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Board): { winner: Cell; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return null;
}

function minimax(board: Board, isMaximizing: boolean, depth: number): number {
  const result = checkWinner(board);
  if (result?.winner === "O") return 10 - depth;
  if (result?.winner === "X") return depth - 10;
  if (!board.includes(null)) return 0;

  if (isMaximizing) {
    let best = Number.NEGATIVE_INFINITY;
    board.forEach((cell, i) => {
      if (!cell) {
        board[i] = "O";
        best = Math.max(best, minimax(board, false, depth + 1));
        board[i] = null;
      }
    });
    return best;
  }
  let best = Number.POSITIVE_INFINITY;
  board.forEach((cell, i) => {
    if (!cell) {
      board[i] = "X";
      best = Math.min(best, minimax(board, true, depth + 1));
      board[i] = null;
    }
  });
  return best;
}

function getBestMove(board: Board): number {
  let bestVal = Number.NEGATIVE_INFINITY;
  let bestMove = -1;
  board.forEach((cell, i) => {
    if (!cell) {
      board[i] = "O";
      const val = minimax(board, false, 0);
      board[i] = null;
      if (val > bestVal) {
        bestVal = val;
        bestMove = i;
      }
    }
  });
  return bestMove;
}

const scoreKey = "tz_scores";
function loadScores() {
  try {
    return JSON.parse(
      localStorage.getItem(scoreKey) || '{"X":0,"O":0,"draws":0}',
    );
  } catch {
    return { X: 0, O: 0, draws: 0 };
  }
}

interface Props {
  onBack: () => void;
}

export default function TicTacToe({ onBack }: Props) {
  const [mode, setMode] = useState<Mode>("vs-ai");
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState(loadScores);
  const [isThinking, setIsThinking] = useState(false);
  const scoresRef = useRef(scores);
  scoresRef.current = scores;

  const winResult = checkWinner(board);
  const isDraw = !winResult && !board.includes(null);
  const gameOver = !!winResult || isDraw;

  const saveScores = useCallback((s: typeof scores) => {
    setScores(s);
    localStorage.setItem(scoreKey, JSON.stringify(s));
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only trigger on win/draw change
  useEffect(() => {
    if (winResult) {
      const cur = scoresRef.current;
      const updated = {
        ...cur,
        [winResult.winner!]: cur[winResult.winner!] + 1,
      };
      saveScores(updated);
    } else if (isDraw) {
      const cur = scoresRef.current;
      saveScores({ ...cur, draws: cur.draws + 1 });
    }
  }, [winResult?.winner, isDraw, saveScores]);

  useEffect(() => {
    if (mode === "vs-ai" && !xIsNext && !gameOver) {
      setIsThinking(true);
      const timer = setTimeout(() => {
        const move = getBestMove([...board]);
        if (move !== -1) {
          const next = [...board];
          next[move] = "O";
          setBoard(next);
          setXIsNext(true);
        }
        setIsThinking(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [board, xIsNext, mode, gameOver]);

  const handleClick = (i: number) => {
    if (board[i] || gameOver || isThinking) return;
    if (mode === "vs-ai" && !xIsNext) return;
    const next = [...board];
    next[i] = xIsNext ? "X" : "O";
    setBoard(next);
    setXIsNext(!xIsNext);
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  };

  const statusMsg = isThinking
    ? "AI is thinking..."
    : winResult
      ? mode === "vs-ai"
        ? winResult.winner === "X"
          ? "You Win! \ud83c\udf89"
          : "AI Wins!"
        : `Player ${winResult.winner} Wins! \ud83c\udf89`
      : isDraw
        ? "It's a Draw!"
        : mode === "vs-ai"
          ? xIsNext
            ? "Your turn (X)"
            : "AI's turn (O)"
          : `Player ${xIsNext ? "X" : "O"}'s turn`;

  return (
    <GameLayout
      title="Tic-Tac-Toe"
      gameName="tictactoe"
      onBack={onBack}
      score={scores.X}
    >
      <div className="max-w-md mx-auto flex flex-col items-center gap-6 pt-4">
        <div className="flex gap-2 p-1 bg-muted rounded-xl">
          {(["vs-ai", "pass-play"] as Mode[]).map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => {
                setMode(m);
                reset();
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === m
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="tictactoe.tab"
            >
              {m === "vs-ai" ? (
                <>
                  <Bot className="w-4 h-4" /> vs AI
                </>
              ) : (
                <>
                  <User className="w-4 h-4" /> 2 Players
                </>
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-6 text-center">
          <div className="gaming-card px-5 py-3">
            <div className="text-2xl font-bold text-blue-400">{scores.X}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              {mode === "vs-ai" ? "You" : "X"}
            </div>
          </div>
          <div className="gaming-card px-5 py-3">
            <div className="text-2xl font-bold text-muted-foreground">
              {scores.draws}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Draws
            </div>
          </div>
          <div className="gaming-card px-5 py-3">
            <div className="text-2xl font-bold text-rose-400">{scores.O}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              {mode === "vs-ai" ? "AI" : "O"}
            </div>
          </div>
        </div>

        <div
          className="text-center font-medium text-lg"
          data-ocid="tictactoe.panel"
        >
          {isThinking ? (
            <span
              className="text-muted-foreground animate-pulse"
              data-ocid="tictactoe.loading_state"
            >
              {statusMsg}
            </span>
          ) : winResult || isDraw ? (
            <span
              className="neon-text font-bold text-xl"
              data-ocid="tictactoe.success_state"
            >
              {statusMsg}
            </span>
          ) : (
            <span className="text-foreground">{statusMsg}</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 w-64">
          {board.map((cell, i) => {
            const isWinCell = winResult?.line.includes(i);
            return (
              <button
                // biome-ignore lint/suspicious/noArrayIndexKey: board positions are stable
                key={i}
                type="button"
                onClick={() => handleClick(i)}
                disabled={!!cell || gameOver || isThinking}
                className={`aspect-square rounded-xl text-5xl font-bold transition-all duration-200 flex items-center justify-center
                  ${isWinCell ? "bg-primary/30 border-2 border-primary scale-105" : "gaming-card hover:border-primary/50"}
                  ${!cell && !gameOver && !isThinking ? "hover:scale-105 cursor-pointer" : "cursor-default"}
                `}
                data-ocid={`tictactoe.item.${i + 1}`}
              >
                <span
                  className={cell === "X" ? "text-blue-400" : "text-rose-400"}
                >
                  {cell}
                </span>
              </button>
            );
          })}
        </div>

        <Button
          onClick={reset}
          variant="outline"
          className="gap-2 border-border hover:border-primary"
          data-ocid="tictactoe.secondary_button"
        >
          <RotateCcw className="w-4 h-4" /> New Game
        </Button>
      </div>
    </GameLayout>
  );
}
