import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, RotateCcw } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import GameLayout from "../components/GameLayout";

type Phase = "ready" | "show" | "hide" | "result";

function genProblem(level: number) {
  const ops = ["+", "-", "×"] as const;
  const scale = Math.min(Math.floor(level / 4) + 1, 5);
  const op = ops[Math.min(Math.floor(level / 4), 2)];
  let a: number;
  let b: number;
  let answer: number;
  if (op === "+") {
    a = Math.floor(Math.random() * 30 * scale) + 5;
    b = Math.floor(Math.random() * 30 * scale) + 5;
    answer = a + b;
  } else if (op === "-") {
    a = Math.floor(Math.random() * 40 * scale) + 20;
    b = Math.floor(Math.random() * a * 0.8) + 1;
    answer = a - b;
  } else {
    a = Math.floor(Math.random() * 12 * scale) + 1;
    b = Math.floor(Math.random() * 12) + 1;
    answer = a * b;
  }
  return { expr: `${a} ${op} ${b}`, answer };
}

interface Props {
  onBack: () => void;
}

export default function MemoryMath({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [problem, setProblem] = useState(() => genProblem(1));
  const [userInput, setUserInput] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [countdown, setCountdown] = useState(3);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [lastResult, setLastResult] = useState<"correct" | "wrong" | null>(
    null,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const showTime = Math.max(4000 - level * 150, 1500);

  useEffect(() => {
    if (phase === "show") {
      setCountdown(Math.ceil(showTime / 1000));
      const intervalId = setInterval(() => setCountdown((c) => c - 1), 1000);
      const timerId = setTimeout(() => {
        clearInterval(intervalId);
        setPhase("hide");
        setTimeout(() => inputRef.current?.focus(), 100);
      }, showTime);
      return () => {
        clearTimeout(timerId);
        clearInterval(intervalId);
      };
    }
  }, [phase, showTime]);

  const start = () => {
    setProblem(genProblem(level));
    setUserInput("");
    setLastResult(null);
    setPhase("show");
  };

  const submit = () => {
    const val = Number.parseInt(userInput, 10);
    const correct = val === problem.answer;
    setLastResult(correct ? "correct" : "wrong");
    setPhase("result");
    if (correct) {
      const ns = streak + 1;
      setScore((s) => s + 10 + Math.floor(ns / 3) * 5 + level);
      setStreak(ns);
      setLevel((l) => l + 1);
    } else {
      setStreak(0);
      const nl = lives - 1;
      setLives(nl);
      if (nl <= 0) setGameOver(true);
    }
  };

  const reset = () => {
    setPhase("ready");
    setScore(0);
    setStreak(0);
    setLevel(1);
    setLives(3);
    setGameOver(false);
    setUserInput("");
    setLastResult(null);
  };

  return (
    <GameLayout
      title="Memory Math"
      gameName="memory-math"
      onBack={onBack}
      score={score}
    >
      <div className="max-w-md mx-auto flex flex-col items-center gap-6 pt-4">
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
                i < lives ? "❤️" : "🖤",
              ).join("")}
            </div>
            <div className="text-xs text-muted-foreground uppercase">Lives</div>
          </div>
        </div>

        {gameOver ? (
          <div
            className="gaming-card p-8 text-center space-y-4 w-full"
            data-ocid="memmath.panel"
          >
            <div className="text-4xl">🧠</div>
            <h2 className="font-display text-2xl font-bold uppercase">
              Game Over
            </h2>
            <p className="text-muted-foreground">
              Final Score: <span className="neon-text font-bold">{score}</span>
            </p>
            <Button
              onClick={reset}
              className="play-btn"
              data-ocid="memmath.primary_button"
            >
              <RotateCcw className="w-4 h-4 mr-2" /> Play Again
            </Button>
          </div>
        ) : phase === "ready" ? (
          <div
            className="gaming-card p-8 text-center space-y-4 w-full"
            data-ocid="memmath.panel"
          >
            <Eye className="w-12 h-12 text-primary mx-auto" />
            <h2 className="font-display text-xl font-bold uppercase">
              Memory Math
            </h2>
            <p className="text-muted-foreground text-sm">
              A math expression will appear for {(showTime / 1000).toFixed(1)}s
              — memorize the numbers, then solve it!
            </p>
            <Button
              onClick={start}
              className="play-btn"
              data-ocid="memmath.primary_button"
            >
              Start Round
            </Button>
          </div>
        ) : phase === "show" ? (
          <div
            className="gaming-card p-10 text-center w-full"
            data-ocid="memmath.panel"
          >
            <div className="text-xs text-primary uppercase tracking-widest mb-2 animate-pulse">
              Memorize! ({countdown}s)
            </div>
            <div className="text-5xl font-display font-bold my-6">
              {problem.expr}
            </div>
            <div className="text-muted-foreground text-sm flex items-center justify-center gap-1">
              <Eye className="w-4 h-4" /> Remember this!
            </div>
          </div>
        ) : phase === "hide" ? (
          <div
            className="gaming-card p-8 text-center w-full space-y-5"
            data-ocid="memmath.panel"
          >
            <div className="text-xs text-muted-foreground uppercase tracking-widest flex items-center justify-center gap-1">
              <EyeOff className="w-4 h-4" /> What was the answer?
            </div>
            <div className="text-4xl font-display font-bold my-2">? = ?</div>
            <Input
              ref={inputRef}
              type="number"
              placeholder="Type your answer"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && userInput && submit()}
              className="text-center text-2xl h-14 bg-input border-border"
              data-ocid="memmath.input"
            />
            <Button
              onClick={submit}
              disabled={!userInput}
              className="play-btn w-full"
              data-ocid="memmath.submit_button"
            >
              Submit Answer
            </Button>
          </div>
        ) : (
          <div
            className="gaming-card p-8 text-center w-full space-y-4"
            data-ocid="memmath.panel"
          >
            <div
              className={`text-5xl font-display font-bold ${
                lastResult === "correct" ? "neon-text" : "text-destructive"
              }`}
              data-ocid={
                lastResult === "correct"
                  ? "memmath.success_state"
                  : "memmath.error_state"
              }
            >
              {lastResult === "correct" ? "✓ Correct!" : "✗ Wrong!"}
            </div>
            <p className="text-muted-foreground">
              Expression:{" "}
              <span className="text-foreground font-mono">{problem.expr}</span>
            </p>
            <p className="text-muted-foreground">
              Answer:{" "}
              <span className="neon-text font-bold">{problem.answer}</span>
              {lastResult === "wrong" && (
                <>
                  {" "}
                  | You said:{" "}
                  <span className="text-destructive font-bold">
                    {userInput}
                  </span>
                </>
              )}
            </p>
            <Button
              onClick={start}
              className="play-btn"
              data-ocid="memmath.primary_button"
            >
              Next Round
            </Button>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
