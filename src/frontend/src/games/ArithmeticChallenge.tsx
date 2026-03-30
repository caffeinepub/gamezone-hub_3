import { Button } from "@/components/ui/button";
import { RotateCcw, Zap } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import GameLayout from "../components/GameLayout";

type Op = "+" | "-" | "×" | "÷";

function generate(level: number) {
  const ops: Op[] =
    level < 5
      ? ["+", "-"]
      : level < 15
        ? ["+", "-", "×"]
        : ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a: number;
  let b: number;
  let answer: number;
  const scale = Math.min(1 + Math.floor(level / 5), 5);
  if (op === "+") {
    a = Math.floor(Math.random() * 20 * scale) + 1;
    b = Math.floor(Math.random() * 20 * scale) + 1;
    answer = a + b;
  } else if (op === "-") {
    a = Math.floor(Math.random() * 20 * scale) + 10;
    b = Math.floor(Math.random() * a) + 1;
    answer = a - b;
  } else if (op === "×") {
    a = Math.floor(Math.random() * 10 * scale) + 1;
    b = Math.floor(Math.random() * 10) + 1;
    answer = a * b;
  } else {
    b = Math.floor(Math.random() * 9) + 2;
    answer = Math.floor(Math.random() * 12 * scale) + 1;
    a = b * answer;
  }
  const wrong = new Set<number>();
  while (wrong.size < 3) {
    const delta = Math.floor(Math.random() * 10 * scale) + 1;
    const w = answer + (Math.random() > 0.5 ? delta : -delta);
    if (w !== answer) wrong.add(w);
  }
  const options = [answer, ...wrong].sort(() => Math.random() - 0.5);
  return { question: `${a} ${op} ${b}`, answer, options };
}

interface Props {
  onBack: () => void;
}

export default function ArithmeticChallenge({ onBack }: Props) {
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [problem, setProblem] = useState(() => generate(1));
  const [selected, setSelected] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);

  const nextProblem = useCallback(() => {
    setSelected(null);
    setIsCorrect(null);
    setProblem(generate(level));
  }, [level]);

  const handleAnswer = (opt: number) => {
    if (selected !== null || gameOver) return;
    setSelected(opt);
    const correct = opt === problem.answer;
    setIsCorrect(correct);
    if (correct) {
      const newStreak = streak + 1;
      const bonus = Math.floor(newStreak / 3);
      setScore((s) => s + 10 + bonus * 5);
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      setLevel((l) => l + 1);
      setTimeout(nextProblem, 700);
    } else {
      setStreak(0);
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) {
        setGameOver(true);
      } else {
        setTimeout(nextProblem, 1000);
      }
    }
  };

  const reset = () => {
    setScore(0);
    setStreak(0);
    setLevel(1);
    setLives(3);
    setGameOver(false);
    setSelected(null);
    setIsCorrect(null);
    setProblem(generate(1));
  };

  return (
    <GameLayout
      title="Arithmetic"
      gameName="arithmetic"
      onBack={onBack}
      score={score}
    >
      <div className="max-w-md mx-auto flex flex-col items-center gap-6 pt-4">
        {/* Stats */}
        <div className="flex gap-4 w-full justify-center">
          <div className="gaming-card px-4 py-3 text-center">
            <div className="text-2xl font-bold neon-text">{score}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Score
            </div>
          </div>
          <div className="gaming-card px-4 py-3 text-center">
            <div className="text-2xl font-bold text-orange-400 flex items-center gap-1">
              <Zap className="w-5 h-5" />
              {streak}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Streak
            </div>
          </div>
          <div className="gaming-card px-4 py-3 text-center">
            <div className="text-2xl font-bold text-rose-400">
              {Array.from({ length: 3 }, (_, i) =>
                i < lives ? "❤️" : "🖤",
              ).join("")}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              Lives
            </div>
          </div>
        </div>

        {gameOver ? (
          <div
            className="gaming-card p-8 text-center space-y-4 w-full"
            data-ocid="arithmetic.panel"
          >
            <div className="text-4xl">💀</div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide">
              Game Over
            </h2>
            <p className="text-muted-foreground">
              Final Score: <span className="neon-text font-bold">{score}</span>
            </p>
            <p className="text-muted-foreground">
              Best Streak:{" "}
              <span className="text-orange-400 font-bold">{bestStreak}</span>
            </p>
            <Button
              onClick={reset}
              className="play-btn mt-2"
              data-ocid="arithmetic.primary_button"
            >
              <RotateCcw className="w-4 h-4 mr-2" /> Play Again
            </Button>
          </div>
        ) : (
          <>
            {/* Question */}
            <div
              className="gaming-card p-8 text-center w-full"
              data-ocid="arithmetic.card"
            >
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">
                Level {level}
              </div>
              <div className="text-5xl font-display font-bold my-4">
                {problem.question} = ?
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3 w-full">
              {problem.options.map((opt, i) => {
                const isSelected = selected === opt;
                const isAnswer = opt === problem.answer;
                let cls =
                  "gaming-card p-5 text-center text-2xl font-bold cursor-pointer transition-all hover:scale-105 ";
                if (selected !== null) {
                  if (isAnswer)
                    cls += "bg-primary/30 border-primary scale-105 ";
                  else if (isSelected)
                    cls += "bg-destructive/30 border-destructive ";
                  else cls += "opacity-50 ";
                } else {
                  cls += "hover:border-primary ";
                }
                return (
                  <button
                    // biome-ignore lint/suspicious/noArrayIndexKey: option positions are stable
                    key={i}
                    type="button"
                    className={cls}
                    onClick={() => handleAnswer(opt)}
                    data-ocid={`arithmetic.item.${i + 1}`}
                  >
                    {opt}
                    {selected !== null && isAnswer && " ✓"}
                    {isSelected && !isAnswer && " ✗"}
                  </button>
                );
              })}
            </div>

            {isCorrect !== null && (
              <div
                className={`text-lg font-bold ${isCorrect ? "neon-text" : "text-destructive"}`}
                data-ocid={
                  isCorrect
                    ? "arithmetic.success_state"
                    : "arithmetic.error_state"
                }
              >
                {isCorrect
                  ? `+${10 + Math.floor(streak / 3) * 5} pts! 🎯`
                  : "Wrong! -1 ❤️"}
              </div>
            )}
          </>
        )}
      </div>
    </GameLayout>
  );
}
