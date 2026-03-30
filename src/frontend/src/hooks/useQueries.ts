import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ScoreEntry } from "../backend.d.ts";
import { useActor } from "./useActor";

export function useTopScores(gameName: string) {
  const { actor, isFetching } = useActor();
  return useQuery<ScoreEntry[]>({
    queryKey: ["scores", gameName],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopScores(gameName);
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useAddScore() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      gameName,
      playerName,
      score,
    }: {
      gameName: string;
      playerName: string;
      score: number;
    }) => {
      if (!actor) throw new Error("No actor");
      await actor.addScore(gameName, playerName, BigInt(score));
    },
    onSuccess: (_, { gameName }) => {
      queryClient.invalidateQueries({ queryKey: ["scores", gameName] });
    },
  });
}
