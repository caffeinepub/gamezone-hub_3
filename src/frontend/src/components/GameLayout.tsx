import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Loader2, Trophy } from "lucide-react";
import type React from "react";
import { useState } from "react";
import type { ScoreEntry } from "../backend.d.ts";
import { useAddScore, useTopScores } from "../hooks/useQueries";

interface GameLayoutProps {
  title: string;
  gameName: string;
  onBack: () => void;
  children: React.ReactNode;
  score?: number | null;
  higherIsBetter?: boolean;
}

export default function GameLayout({
  title,
  gameName,
  onBack,
  children,
  score = null,
  higherIsBetter = true,
}: GameLayoutProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const { data: scores = [] } = useTopScores(gameName);
  const { mutate: addScore, isPending } = useAddScore();

  const handleSubmit = () => {
    if (!playerName.trim() || score === null) return;
    addScore(
      { gameName, playerName: playerName.trim(), score },
      {
        onSuccess: () => {
          setShowSubmit(false);
          setShowLeaderboard(true);
          setPlayerName("");
        },
      },
    );
  };

  const sortedScores = [...scores].sort((a, b) =>
    higherIsBetter
      ? Number(b.score) - Number(a.score)
      : Number(a.score) - Number(b.score),
  ) as ScoreEntry[];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Button
            variant="ghost"
            className="gap-1 text-muted-foreground hover:text-foreground"
            onClick={onBack}
            data-ocid="game.link"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Hub
          </Button>
          <h1 className="font-display font-bold text-lg tracking-widest uppercase neon-text">
            {title}
          </h1>
          <div className="flex items-center gap-2">
            {score !== null && (
              <button
                type="button"
                className="text-sm text-muted-foreground hover:text-primary transition-colors px-3 py-1 rounded-lg border border-border hover:border-primary"
                onClick={() => setShowSubmit(true)}
                data-ocid="game.open_modal_button"
              >
                Submit Score: {score}
              </button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLeaderboard(true)}
              data-ocid="game.secondary_button"
            >
              <Trophy className="w-4 h-4 mr-1" /> Leaderboard
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4">{children}</main>

      <Dialog open={showSubmit} onOpenChange={setShowSubmit}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="game.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-wide neon-text">
              Submit Your Score
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Your score:{" "}
              <span className="text-foreground font-bold">{score}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Input
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="bg-input border-border"
              data-ocid="game.input"
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="ghost"
                onClick={() => setShowSubmit(false)}
                data-ocid="game.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isPending || !playerName.trim()}
                className="play-btn"
                data-ocid="game.submit_button"
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showLeaderboard} onOpenChange={setShowLeaderboard}>
        <DialogContent
          className="bg-card border-border max-w-sm"
          data-ocid="leaderboard.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-wide flex items-center gap-2 neon-text">
              <Trophy className="w-5 h-5" /> Top Scores
            </DialogTitle>
          </DialogHeader>
          {sortedScores.length === 0 ? (
            <p
              className="text-muted-foreground text-center py-6"
              data-ocid="leaderboard.empty_state"
            >
              No scores yet. Be the first!
            </p>
          ) : (
            <div className="space-y-2" data-ocid="leaderboard.list">
              {sortedScores.slice(0, 10).map((entry, i) => (
                <div
                  key={`${entry.player}-${i}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50"
                  data-ocid={`leaderboard.item.${i + 1}`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold text-sm w-5 ${
                        i === 0
                          ? "text-yellow-400"
                          : i === 1
                            ? "text-gray-400"
                            : i === 2
                              ? "text-amber-600"
                              : "text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="font-medium">{entry.player}</span>
                  </div>
                  <span className="font-bold neon-text">
                    {String(entry.score)}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Button
            variant="ghost"
            onClick={() => setShowLeaderboard(false)}
            className="mt-2"
            data-ocid="leaderboard.close_button"
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
