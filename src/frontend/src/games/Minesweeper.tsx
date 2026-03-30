import { Button } from "@/components/ui/button";
import { Eye, Flag, RotateCcw } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import GameLayout from "../components/GameLayout";

type Difficulty = "easy" | "medium" | "hard";
type GameStatus = "idle" | "playing" | "won" | "lost";

interface Cell {
  isMine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

const CONFIGS = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
} as const;

function createBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      revealed: false,
      flagged: false,
      adj: 0,
    })),
  );
}

function placeMines(
  board: Cell[][],
  rows: number,
  cols: number,
  mines: number,
  safeR: number,
  safeC: number,
): Cell[][] {
  const b = board.map((r) => r.map((c) => ({ ...c })));
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (b[r][c].isMine) continue;
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    b[r][c].isMine = true;
    placed++;
  }
  // Calculate adjacency
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (b[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && b[nr][nc].isMine)
            count++;
        }
      b[r][c].adj = count;
    }
  return b;
}

function floodReveal(
  board: Cell[][],
  rows: number,
  cols: number,
  startR: number,
  startC: number,
): Cell[][] {
  const b = board.map((r) => r.map((c) => ({ ...c })));
  const stack = [[startR, startC]];
  while (stack.length) {
    const sq = stack.pop()!;
    const [r, c] = sq;
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    if (b[r][c].revealed || b[r][c].flagged || b[r][c].isMine) continue;
    b[r][c].revealed = true;
    if (b[r][c].adj === 0) {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if (dr !== 0 || dc !== 0) stack.push([r + dr, c + dc]);
    }
  }
  return b;
}

const ADJ_COLORS = [
  "",
  "text-blue-400",
  "text-green-400",
  "text-red-400",
  "text-purple-400",
  "text-rose-600",
  "text-cyan-400",
  "text-foreground",
  "text-muted-foreground",
];

interface Props {
  onBack: () => void;
}

export default function Minesweeper({ onBack }: Props) {
  const [diff, setDiff] = useState<Difficulty>("easy");
  const [board, setBoard] = useState<Cell[][]>(() => createBoard(9, 9));
  const [status, setStatus] = useState<GameStatus>("idle");
  const [flags, setFlags] = useState(0);
  const [time, setTime] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialized = useRef(false);

  const cfg = CONFIGS[diff];

  useEffect(() => {
    if (status === "playing" && !timerRef.current) {
      timerRef.current = setInterval(() => setTime((t) => t + 1), 1000);
    }
    if ((status === "won" || status === "lost") && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [status]);

  const reset = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const { rows, cols } = CONFIGS[diff];
    setBoard(createBoard(rows, cols));
    setStatus("idle");
    setFlags(0);
    setTime(0);
    initialized.current = false;
  }, [diff]);

  useEffect(() => {
    reset();
  }, [reset]);

  const handleClick = useCallback(
    (r: number, c: number) => {
      if (status === "won" || status === "lost") return;
      if (board[r][c].flagged || board[r][c].revealed) return;

      let b = board;
      if (!initialized.current) {
        b = placeMines(board, cfg.rows, cfg.cols, cfg.mines, r, c);
        initialized.current = true;
        setStatus("playing");
      }

      if (b[r][c].isMine) {
        // Reveal all mines
        const revealed = b.map((row) =>
          row.map((cell) => (cell.isMine ? { ...cell, revealed: true } : cell)),
        );
        setBoard(revealed);
        setStatus("lost");
        return;
      }

      const newBoard = floodReveal(b, cfg.rows, cfg.cols, r, c);
      setBoard(newBoard);

      const unrevealed = newBoard
        .flat()
        .filter((cell) => !cell.revealed && !cell.isMine).length;
      if (unrevealed === 0) setStatus("won");
    },
    [board, status, cfg],
  );

  const handleRightClick = useCallback(
    (e: React.MouseEvent, r: number, c: number) => {
      e.preventDefault();
      if (status === "won" || status === "lost" || board[r][c].revealed) return;
      setBoard((prev) => {
        const b = prev.map((row) => row.map((cell) => ({ ...cell })));
        b[r][c].flagged = !b[r][c].flagged;
        setFlags((f) => f + (b[r][c].flagged ? 1 : -1));
        return b;
      });
    },
    [board, status],
  );

  const cellSize =
    diff === "hard"
      ? "w-7 h-7 text-xs"
      : diff === "medium"
        ? "w-8 h-8 text-sm"
        : "w-9 h-9 text-sm";

  return (
    <GameLayout
      title="Minesweeper"
      gameName="minesweeper"
      onBack={onBack}
      score={status === "won" ? Math.max(0, 1000 - time * 5) : 0}
    >
      <div className="flex flex-col items-center gap-4 pt-4">
        {/* Difficulty selector */}
        <div className="flex gap-2 p-1 bg-muted rounded-xl">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDiff(d)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                diff === d
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={"minesweeper.tab"}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Status bar */}
        <div className="flex items-center gap-6 gaming-card px-6 py-3">
          <div className="flex items-center gap-1.5">
            <Flag className="w-4 h-4 text-rose-400" />
            <span className="font-bold">{cfg.mines - flags}</span>
          </div>
          <div
            className={`font-display font-bold uppercase tracking-wider text-sm ${
              status === "won"
                ? "neon-text"
                : status === "lost"
                  ? "text-destructive"
                  : "text-muted-foreground"
            }`}
            data-ocid={
              status === "won"
                ? "minesweeper.success_state"
                : status === "lost"
                  ? "minesweeper.error_state"
                  : "minesweeper.panel"
            }
          >
            {status === "idle"
              ? "Click to Start"
              : status === "won"
                ? "You Win! 🎉"
                : status === "lost"
                  ? "Game Over 💥"
                  : "Playing"}
          </div>
          <div className="flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-primary" />
            <span className="font-bold font-mono">
              {String(time).padStart(3, "0")}
            </span>
          </div>
        </div>

        {/* Board */}
        <div className="overflow-auto max-w-full">
          <div
            className="inline-grid gap-0.5 bg-muted/30 rounded-xl p-1.5"
            style={{ gridTemplateColumns: `repeat(${cfg.cols}, auto)` }}
            data-ocid="minesweeper.table"
          >
            {board.map((row, r) =>
              row.map((cell, c) => {
                let bg = "bg-card hover:bg-muted cursor-pointer ";
                if (cell.revealed) {
                  bg = cell.isMine
                    ? "bg-destructive/40 "
                    : "bg-muted/40 cursor-default ";
                }
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: stable r-c key
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={`${cellSize} rounded flex items-center justify-center font-bold border border-border/30 transition-colors ${bg}`}
                    onClick={() => handleClick(r, c)}
                    onContextMenu={(e) => handleRightClick(e, r, c)}
                    data-ocid={`minesweeper.item.${r * cfg.cols + c + 1}`}
                  >
                    {cell.revealed ? (
                      cell.isMine ? (
                        "💥"
                      ) : cell.adj > 0 ? (
                        <span className={ADJ_COLORS[cell.adj]}>{cell.adj}</span>
                      ) : (
                        ""
                      )
                    ) : cell.flagged ? (
                      "🚩"
                    ) : (
                      ""
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <Button
          onClick={reset}
          variant="outline"
          className="gap-2 border-border hover:border-primary"
          data-ocid="minesweeper.secondary_button"
        >
          <RotateCcw className="w-4 h-4" /> New Game
        </Button>
      </div>
    </GameLayout>
  );
}
