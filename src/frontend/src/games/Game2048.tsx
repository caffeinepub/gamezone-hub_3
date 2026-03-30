import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import GameLayout from "../components/GameLayout";

type Grid = number[][];

function emptyGrid(): Grid {
  return Array.from({ length: 4 }, () => Array(4).fill(0));
}

function addTile(grid: Grid): Grid {
  const empties: [number, number][] = [];
  grid.forEach((row, r) =>
    row.forEach((v, c) => {
      if (!v) empties.push([r, c]);
    }),
  );
  if (!empties.length) return grid;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const newGrid = grid.map((row) => [...row]);
  newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
  return newGrid;
}

function slideRow(row: number[]): { result: number[]; score: number } {
  const tiles = row.filter((x) => x !== 0);
  const result: number[] = [];
  let score = 0;
  let i = 0;
  while (i < tiles.length) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      result.push(merged);
      score += merged;
      i += 2;
    } else {
      result.push(tiles[i]);
      i++;
    }
  }
  while (result.length < 4) result.push(0);
  return { result, score };
}

function rotateRight(grid: Grid): Grid {
  return grid[0].map((_, c) => grid.map((row) => row[c]).reverse());
}

function rotateLeft(grid: Grid): Grid {
  return grid[0].map((_, c) => grid.map((row) => row[row.length - 1 - c]));
}

function move(
  grid: Grid,
  dir: "left" | "right" | "up" | "down",
): { grid: Grid; score: number; moved: boolean } {
  let g = grid;
  if (dir === "right") g = g.map((row) => [...row].reverse());
  if (dir === "up") g = rotateLeft(grid);
  if (dir === "down") g = rotateRight(grid);

  let totalScore = 0;
  let moved = false;
  const newRows = g.map((row) => {
    const { result, score } = slideRow(row);
    totalScore += score;
    if (result.some((v, i) => v !== row[i])) moved = true;
    return result;
  });

  let result = newRows;
  if (dir === "right") result = newRows.map((row) => [...row].reverse());
  if (dir === "up") result = rotateRight(newRows);
  if (dir === "down") result = rotateLeft(newRows);

  return { grid: result, score: totalScore, moved };
}

function hasMovesLeft(grid: Grid): boolean {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      if (!grid[r][c]) return true;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
    }
  return false;
}

function tileClass(v: number): string {
  if (v === 0) return "bg-muted/30";
  if (v === 2) return "tile-2";
  if (v === 4) return "tile-4";
  if (v === 8) return "tile-8";
  if (v === 16) return "tile-16";
  if (v === 32) return "tile-32";
  if (v === 64) return "tile-64";
  if (v === 128) return "tile-128";
  if (v === 256) return "tile-256";
  if (v === 512) return "tile-512";
  if (v === 1024) return "tile-1024";
  if (v === 2048) return "tile-2048";
  return "tile-big";
}

const bestKey = "game2048_best";

interface Props {
  onBack: () => void;
}

export default function Game2048({ onBack }: Props) {
  const init = () => addTile(addTile(emptyGrid()));
  const [grid, setGrid] = useState<Grid>(init);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() =>
    Number.parseInt(localStorage.getItem(bestKey) || "0"),
  );
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleMove = useCallback(
    (dir: "left" | "right" | "up" | "down") => {
      if (gameOver) return;
      setGrid((prev) => {
        const { grid: newGrid, score: gained, moved } = move(prev, dir);
        if (!moved) return prev;
        const withTile = addTile(newGrid);
        setScore((s) => {
          const ns = s + gained;
          if (ns > best) {
            setBest(ns);
            localStorage.setItem(bestKey, String(ns));
          }
          return ns;
        });
        if (withTile.flat().includes(2048) && !won) setWon(true);
        if (!hasMovesLeft(withTile)) setGameOver(true);
        return withTile;
      });
    },
    [gameOver, won, best],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, "left" | "right" | "up" | "down"> = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
      };
      if (map[e.key]) {
        e.preventDefault();
        handleMove(map[e.key]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleMove]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
      if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? "right" : "left");
      else handleMove(dy > 0 ? "down" : "up");
    }
    touchStart.current = null;
  };

  const reset = () => {
    setGrid(init());
    setScore(0);
    setGameOver(false);
    setWon(false);
  };

  return (
    <GameLayout title="2048" gameName="2048" onBack={onBack} score={score}>
      <div className="max-w-sm mx-auto flex flex-col items-center gap-4 pt-4">
        <div className="flex gap-3 w-full justify-between">
          <div className="flex gap-3">
            <div className="gaming-card px-4 py-2 text-center">
              <div className="text-xl font-bold neon-text">{score}</div>
              <div className="text-xs text-muted-foreground uppercase">
                Score
              </div>
            </div>
            <div className="gaming-card px-4 py-2 text-center">
              <div className="text-xl font-bold text-yellow-400">{best}</div>
              <div className="text-xs text-muted-foreground uppercase">
                Best
              </div>
            </div>
          </div>
          <Button
            onClick={reset}
            variant="outline"
            size="sm"
            className="gap-1 border-border hover:border-primary self-center"
            data-ocid="game2048.secondary_button"
          >
            <RotateCcw className="w-3 h-3" /> New
          </Button>
        </div>

        {won && !gameOver && (
          <div
            className="gaming-card p-3 text-center w-full"
            data-ocid="game2048.success_state"
          >
            <span className="gradient-text font-display font-bold text-lg uppercase">
              🎉 You reached 2048!
            </span>
          </div>
        )}
        {gameOver && (
          <div
            className="gaming-card p-4 text-center w-full space-y-2"
            data-ocid="game2048.panel"
          >
            <div className="font-display font-bold text-xl uppercase text-destructive">
              Game Over
            </div>
            <Button
              onClick={reset}
              className="play-btn"
              data-ocid="game2048.primary_button"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}

        <div
          className="bg-muted/30 rounded-xl p-2 w-full select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          data-ocid="game2048.canvas_target"
        >
          <div className="grid grid-cols-4 gap-2">
            {grid.flat().map((v, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable grid position
              <div
                key={i}
                className={`aspect-square rounded-lg flex items-center justify-center font-display font-bold transition-all duration-100 ${tileClass(
                  v,
                )} ${v >= 1000 ? "text-sm" : v >= 100 ? "text-base" : "text-xl"}`}
              >
                {v || ""}
              </div>
            ))}
          </div>
        </div>

        <div className="text-muted-foreground text-xs text-center">
          Use arrow keys or swipe to move tiles
        </div>

        {/* Arrow buttons for mobile */}
        <div className="grid grid-cols-3 gap-1 w-32">
          <div />
          <button
            type="button"
            onClick={() => handleMove("up")}
            className="gaming-card p-2 text-center text-muted-foreground hover:text-primary"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            onClick={() => handleMove("left")}
            className="gaming-card p-2 text-center text-muted-foreground hover:text-primary"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => handleMove("down")}
            className="gaming-card p-2 text-center text-muted-foreground hover:text-primary"
          >
            ▼
          </button>
          <button
            type="button"
            onClick={() => handleMove("right")}
            className="gaming-card p-2 text-center text-muted-foreground hover:text-primary"
          >
            ▶
          </button>
        </div>
      </div>
    </GameLayout>
  );
}
