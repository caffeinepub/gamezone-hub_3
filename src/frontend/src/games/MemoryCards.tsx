import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import GameLayout from "../components/GameLayout";

const EMOJIS = ["🎮", "♟️", "🎯", "🎲", "🏆", "🎸", "🚀", "💎"];

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function newDeck(): Card[] {
  return [...EMOJIS, ...EMOJIS]
    .sort(() => Math.random() - 0.5)
    .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
}

const localKey = "memory_cards_best";

interface Props {
  onBack: () => void;
}

export default function MemoryCards({ onBack }: Props) {
  const [cards, setCards] = useState<Card[]>(newDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);
  const [best, setBest] = useState(() => {
    const v = localStorage.getItem(localKey);
    return v ? Number.parseInt(v) : 0;
  });

  const matched = cards.filter((c) => c.matched).length / 2;
  const total = EMOJIS.length;

  useEffect(() => {
    if (matched === total && total > 0) {
      setWon(true);
      const finalMoves = moves + (flipped.length === 2 ? 1 : 0);
      const newBest = best === 0 || finalMoves < best ? finalMoves : best;
      setBest(newBest);
      localStorage.setItem(localKey, String(newBest));
    }
  }, [matched, total, moves, flipped.length, best]);

  const handleFlip = useCallback(
    (id: number) => {
      if (locked || won) return;
      const card = cards.find((c) => c.id === id);
      if (!card || card.flipped || card.matched || flipped.length >= 2) return;

      const newFlipped = [...flipped, id];
      setCards((prev) =>
        prev.map((c) => (c.id === id ? { ...c, flipped: true } : c)),
      );
      setFlipped(newFlipped);

      if (newFlipped.length === 2) {
        setMoves((m) => m + 1);
        const [a, b] = newFlipped.map(
          (fid) => cards.find((c) => c.id === fid)!,
        );
        if (a.emoji === b.emoji) {
          setCards((prev) =>
            prev.map((c) =>
              newFlipped.includes(c.id) ? { ...c, matched: true } : c,
            ),
          );
          setFlipped([]);
        } else {
          setLocked(true);
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                newFlipped.includes(c.id) ? { ...c, flipped: false } : c,
              ),
            );
            setFlipped([]);
            setLocked(false);
          }, 900);
        }
      }
    },
    [cards, flipped, locked, won],
  );

  const reset = () => {
    setCards(newDeck());
    setFlipped([]);
    setMoves(0);
    setLocked(false);
    setWon(false);
  };

  return (
    <GameLayout
      title="Memory Cards"
      gameName="memory-cards"
      onBack={onBack}
      score={moves}
      higherIsBetter={false}
    >
      <div className="max-w-lg mx-auto flex flex-col items-center gap-5 pt-4">
        <div className="flex gap-4">
          <div className="gaming-card px-5 py-3 text-center">
            <div className="text-2xl font-bold neon-text">{moves}</div>
            <div className="text-xs text-muted-foreground uppercase">Moves</div>
          </div>
          <div className="gaming-card px-5 py-3 text-center">
            <div className="text-2xl font-bold text-purple-400">
              {matched}/{total}
            </div>
            <div className="text-xs text-muted-foreground uppercase">
              Matched
            </div>
          </div>
          <div className="gaming-card px-5 py-3 text-center">
            <div className="text-2xl font-bold text-yellow-400">
              {best || "—"}
            </div>
            <div className="text-xs text-muted-foreground uppercase">Best</div>
          </div>
        </div>

        {won && (
          <div
            className="gaming-card p-5 text-center w-full"
            data-ocid="memcards.success_state"
          >
            <div className="text-3xl mb-1">🏆</div>
            <div className="neon-text font-display font-bold text-xl uppercase">
              Completed in {moves} moves!
            </div>
            {moves === best && (
              <div className="text-yellow-400 text-sm mt-1">New best! 🎉</div>
            )}
          </div>
        )}

        <div
          className="grid grid-cols-4 gap-2 w-full"
          data-ocid="memcards.table"
        >
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleFlip(card.id)}
              disabled={card.flipped || card.matched || locked}
              className={`aspect-square rounded-xl text-3xl flex items-center justify-center font-bold transition-all duration-300 ${
                card.matched
                  ? "bg-primary/20 border border-primary/50 scale-95"
                  : card.flipped
                    ? "bg-card border border-primary"
                    : "gaming-card hover:border-primary/60 hover:scale-105 cursor-pointer"
              }`}
              data-ocid={`memcards.item.${i + 1}`}
            >
              {card.flipped || card.matched ? card.emoji : ""}
            </button>
          ))}
        </div>

        <Button
          onClick={reset}
          variant="outline"
          className="gap-2 border-border hover:border-primary"
          data-ocid="memcards.secondary_button"
        >
          <RotateCcw className="w-4 h-4" /> New Game
        </Button>
      </div>
    </GameLayout>
  );
}
