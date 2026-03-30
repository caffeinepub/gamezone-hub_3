import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import React, { useState, useCallback } from "react";
import GameLayout from "../components/GameLayout";

type Puzzle = {
  sequence: (number | null)[];
  answer: number;
  options: number[];
  hint: string;
};

function makePuzzle(level: number): Puzzle {
  const type = level % 5;
  let seq: number[];
  let answer: number;
  let hint: string;

  if (type <= 1) {
    const start = Math.floor(Math.random() * 10 * Math.min(level, 5)) + 1;
    const diff = Math.floor(Math.random() * (3 + Math.floor(level / 3))) + 1;
    seq = Array.from({ length: 5 }, (_, i) => start + diff * i);
    hint = `Arithmetic: +${diff} each step`;
  } else if (type === 2) {
    const ratio = Math.floor(Math.random() * 3) + 2;
    const start = Math.floor(Math.random() * 5) + 1;
    seq = Array.from({ length: 5 }, (_, i) => start * ratio ** i);
    hint = `Geometric: \u00d7${ratio} each step`;
  } else if (type === 3) {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 5) + 1;
    seq = [a, b];
    for (let i = 2; i < 5; i++) seq.push(seq[i - 1] + seq[i - 2]);
    hint = "Each number = sum of previous two";
  } else {
    const offset = Math.floor(Math.random() * 5);
    seq = Array.from({ length: 5 }, (_, i) => (i + offset + 1) ** 2);
    hint = `Square numbers starting from ${offset + 1}\u00b2`;
  }

  const gapIdx = 2 + Math.floor(Math.random() * 2);
  answer = seq[gapIdx];
  const display = seq.map((v, i) => (i === gapIdx ? null : v)) as (
    | number
    | null
  )[];

  const wrong = new Set<number>();
  while (wrong.size < 3) {
    const delta = Math.floor(Math.random() * Math.max(answer, 5)) + 1;
    const w = answer + (Math.random() > 0.5 ? delta : -delta);
    if (w !== answer && w > 0) wrong.add(w);
  }
  const options = [answer, ...wrong].sort(() => Math.random() - 0.5);
  return { sequence: display, answer, options, hint };
}

interface Props {
  onBack: () => void;
}

export default function NumberPuzzles({ onBack }: Props) {
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState(() => makePuzzle(1));
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);

  const next = useCallback(() => {
    setSelected(null);
    setShowHint(false);
    setPuzzle(makePuzzle(level));
  }, [level]);

  const handleAnswer = (opt: number) => {
    if (selected !== null || gameOver) return;
    setSelected(opt);
    const correct = opt === puzzle.answer;
    if (correct) {
      setScore((s) => s + 10 + Math.floor(level / 3) * 5);
      setLevel((l) => l + 1);
      setTimeout(next, 900);
    } else {
      const nl = lives - 1;
      setLives(nl);
      if (nl <= 0) setGameOver(true);
      else setTimeout(next, 1000);
    }
  };

  const reset = () => {
    setScore(0);
    setLevel(1);
    setLives(3);
    setSelected(null);
    setShowHint(false);
    setGameOver(false);
    setPuzzle(makePuzzle(1));
  };

  return (
    <GameLayout
      title="Number Puzzles"
      gameName="number-puzzles"
      onBack={onBack}
      score={score}
    >
      <div className="max-w-lg mx-auto flex flex-col items-center gap-6 pt-4">
        <div className="flex gap-4">
          <div className="gaming-card px-5 py-3 text-center">
            <div className="text-2xl font-bold neon-text">{score}</div>
            <div className="text-xs text-muted-foreground uppercase">Score</div>
          </div>
          <div className="gaming-card px-5 py-3 text-center">
            <div className="text-2xl font-bold text-purple-400">Lv.{level}</div>
            <div className="text-xs text-muted-foreground uppercase">Level</div>
          </div>
          <div className="gaming-card px-5 py-3 text-center">
            <div className="text-2xl">
              {Array.from({ length: 3 }, (_, i) =>
                i < lives ? "\u2764\ufe0f" : "\ud83d\udda4",
              ).join("")}
            </div>
            <div className="text-xs text-muted-foreground uppercase">Lives</div>
          </div>
        </div>

        {gameOver ? (
          <div
            className="gaming-card p-8 text-center space-y-4 w-full"
            data-ocid="puzzles.panel"
          >
            <div className="text-4xl">\ud83e\udde9</div>
            <h2 className="font-display text-2xl font-bold uppercase">
              Game Over
            </h2>
            <p className="text-muted-foreground">
              Final Score: <span className="neon-text font-bold">{score}</span>
            </p>
            <Button
              onClick={reset}
              className="play-btn"
              data-ocid="puzzles.primary_button"
            >
              <RotateCcw className="w-4 h-4 mr-2" /> Play Again
            </Button>
          </div>
        ) : (
          <>
            <div className="gaming-card p-6 w-full" data-ocid="puzzles.card">
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-4 text-center">
                Find the missing number
              </div>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {puzzle.sequence.map((val, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: sequence positions are stable
                  <div key={i} className="flex items-center gap-3">
                    {i > 0 && (
                      <span className="text-muted-foreground">\u2192</span>
                    )}
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold ${
                        val === null
                          ? "border-2 border-dashed border-primary text-primary animate-pulse"
                          : "bg-muted"
                      }`}
                    >
                      {val === null ? "?" : val}
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-4 text-xs text-muted-foreground hover:text-primary transition-colors mx-auto block"
                onClick={() => setShowHint(!showHint)}
              >
                {showHint ? "Hide hint" : "Show hint (-5 pts)"}
              </button>
              {showHint && (
                <p className="text-center text-sm text-primary mt-2">
                  {puzzle.hint}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 w-full">
              {puzzle.options.map((opt, i) => {
                const isSelected = selected === opt;
                const isAnswer = opt === puzzle.answer;
                let cls =
                  "gaming-card p-5 text-center text-2xl font-bold cursor-pointer transition-all hover:scale-105 ";
                if (selected !== null) {
                  if (isAnswer) cls += "bg-primary/30 border-primary ";
                  else if (isSelected)
                    cls += "bg-destructive/30 border-destructive ";
                  else cls += "opacity-50 ";
                } else cls += "hover:border-primary ";
                return (
                  <button
                    // biome-ignore lint/suspicious/noArrayIndexKey: option positions are stable
                    key={i}
                    type="button"
                    className={cls}
                    onClick={() => handleAnswer(opt)}
                    data-ocid={`puzzles.item.${i + 1}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </GameLayout>
  );
}
