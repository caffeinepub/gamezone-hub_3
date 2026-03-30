import { Gamepad2, Github } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useState } from "react";
import ArithmeticChallenge from "./games/ArithmeticChallenge";
import Chess from "./games/Chess";
import Game2048 from "./games/Game2048";
import MemoryCards from "./games/MemoryCards";
import MemoryMath from "./games/MemoryMath";
import Minesweeper from "./games/Minesweeper";
import NumberPuzzles from "./games/NumberPuzzles";
import TicTacToe from "./games/TicTacToe";

type GamePage =
  | "hub"
  | "chess"
  | "arithmetic"
  | "number-puzzles"
  | "memory-math"
  | "tictactoe"
  | "memory-cards"
  | "2048"
  | "minesweeper";

const GAMES: {
  id: GamePage;
  title: string;
  desc: string;
  emoji: string;
  color: string;
}[] = [
  {
    id: "chess",
    title: "Chess",
    desc: "Strategic battle vs AI or a friend. Full rules including castling & en passant.",
    emoji: "\u265f\ufe0f",
    color: "from-teal-500/20 to-cyan-500/10",
  },
  {
    id: "tictactoe",
    title: "Tic-Tac-Toe",
    desc: "Classic 3\u00d73 grid. Outsmart the unbeatable AI or challenge a friend.",
    emoji: "\u274c",
    color: "from-purple-500/20 to-pink-500/10",
  },
  {
    id: "arithmetic",
    title: "Arithmetic",
    desc: "Fast-paced math challenges. Pick the right answer before losing all lives!",
    emoji: "\u2795",
    color: "from-blue-500/20 to-indigo-500/10",
  },
  {
    id: "number-puzzles",
    title: "Number Puzzles",
    desc: "Find the missing number in sequences. Arithmetic, geometric, and more!",
    emoji: "\ud83d\udd22",
    color: "from-emerald-500/20 to-teal-500/10",
  },
  {
    id: "memory-math",
    title: "Memory Math",
    desc: "Memorize an equation, then solve it from memory. How sharp is your mind?",
    emoji: "\ud83e\udde0",
    color: "from-orange-500/20 to-yellow-500/10",
  },
  {
    id: "memory-cards",
    title: "Memory Cards",
    desc: "Flip cards to find matching pairs. Set the record with fewest moves!",
    emoji: "\ud83c\udccf",
    color: "from-pink-500/20 to-rose-500/10",
  },
  {
    id: "2048",
    title: "2048",
    desc: "Slide tiles to merge numbers and reach the legendary 2048 tile!",
    emoji: "\ud83c\udfb2",
    color: "from-yellow-500/20 to-orange-500/10",
  },
  {
    id: "minesweeper",
    title: "Minesweeper",
    desc: "Clear the minefield without triggering a single bomb. Good luck!",
    emoji: "\ud83d\udca3",
    color: "from-red-500/20 to-rose-500/10",
  },
];

export default function App() {
  const [currentGame, setCurrentGame] = useState<GamePage>("hub");

  const goBack = () => setCurrentGame("hub");

  if (currentGame === "chess") return <Chess onBack={goBack} />;
  if (currentGame === "tictactoe") return <TicTacToe onBack={goBack} />;
  if (currentGame === "arithmetic")
    return <ArithmeticChallenge onBack={goBack} />;
  if (currentGame === "number-puzzles")
    return <NumberPuzzles onBack={goBack} />;
  if (currentGame === "memory-math") return <MemoryMath onBack={goBack} />;
  if (currentGame === "memory-cards") return <MemoryCards onBack={goBack} />;
  if (currentGame === "2048") return <Game2048 onBack={goBack} />;
  if (currentGame === "minesweeper") return <Minesweeper onBack={goBack} />;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Gamepad2
              className="w-6 h-6"
              style={{ color: "oklch(0.80 0.13 178)" }}
            />
            <span className="font-display font-bold text-xl tracking-tight">
              <span className="neon-text">Game</span>
              <span className="gradient-text">Zone</span>
              <span className="text-muted-foreground font-normal ml-1 text-sm">
                HUB
              </span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a
              href="#games"
              className="hover:text-foreground transition-colors"
            >
              Games
            </a>
            <a
              href="#games"
              className="hover:text-foreground transition-colors"
            >
              Leaderboard
            </a>
          </nav>
          <a
            href="https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="w-4 h-4" /> Built with caffeine.ai
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-gaming-hub.dim_1400x500.jpg')",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.11 0.015 252 / 0.5), oklch(0.11 0.015 252))",
          }}
        />
        <div className="relative max-w-4xl mx-auto px-4 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1 className="font-display font-extrabold text-5xl md:text-7xl tracking-tight uppercase leading-tight">
              <span className="neon-text">Play.</span>{" "}
              <span className="gradient-text">Think.</span>{" "}
              <span className="text-foreground">Win.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
              8 games in one hub — chess, math puzzles, arcade classics and
              more. No sign-up required.
            </p>
            <div className="flex gap-4 justify-center mt-8 flex-wrap">
              <a
                href="#games"
                className="play-btn text-sm"
                data-ocid="hub.primary_button"
              >
                Explore Games
              </a>
              <button
                type="button"
                onClick={() => setCurrentGame("chess")}
                className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium hover:border-primary transition-colors"
                data-ocid="hub.secondary_button"
              >
                Play Chess Now
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Games Grid */}
      <section
        id="games"
        className="flex-1 max-w-7xl mx-auto w-full px-4 py-16"
      >
        <div className="text-center mb-12">
          <h2 className="font-display font-bold text-3xl uppercase tracking-widest">
            <span className="text-muted-foreground">DISCOVER </span>
            <span className="neon-text">POPULAR GAMES</span>
          </h2>
          <div
            className="w-16 h-0.5 mx-auto mt-3"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.80 0.13 178), oklch(0.58 0.22 272))",
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {GAMES.map((game, i) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
            >
              <div className="gaming-card flex flex-col h-full overflow-hidden group hover:border-primary/60 hover:shadow-neon transition-all duration-300">
                {/* Icon area */}
                <div
                  className={`bg-gradient-to-br ${game.color} p-6 flex items-center justify-center h-28`}
                >
                  <span className="text-5xl group-hover:scale-110 transition-transform duration-300">
                    {game.emoji}
                  </span>
                </div>
                {/* Content */}
                <div className="p-4 flex flex-col flex-1 gap-3">
                  <h3 className="font-display font-bold text-sm uppercase tracking-wider text-foreground">
                    {game.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                    {game.desc}
                  </p>
                  <button
                    type="button"
                    className="play-btn text-xs mt-auto w-full"
                    onClick={() => setCurrentGame(game.id)}
                    data-ocid="hub.primary_button"
                  >
                    PLAY NOW
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Gamepad2
                className="w-5 h-5"
                style={{ color: "oklch(0.80 0.13 178)" }}
              />
              <span className="font-display font-bold neon-text">
                GameZone Hub
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your one-stop destination for browser games. No login, no
              downloads.
            </p>
          </div>
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-wider mb-3">
              Games
            </h4>
            <ul className="space-y-1.5">
              {GAMES.slice(0, 4).map((g) => (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() => setCurrentGame(g.id)}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    data-ocid="hub.link"
                  >
                    {g.emoji} {g.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-display font-bold text-sm uppercase tracking-wider mb-3">
              More Games
            </h4>
            <ul className="space-y-1.5">
              {GAMES.slice(4).map((g) => (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() => setCurrentGame(g.id)}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    data-ocid="hub.link"
                  >
                    {g.emoji} {g.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <p className="text-center text-xs text-muted-foreground py-4">
            &copy; {new Date().getFullYear()}. Built with \u2764\ufe0f using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      <AnimatePresence />
    </div>
  );
}
