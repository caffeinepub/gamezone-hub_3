import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ScoreEntry {
    player: string;
    score: bigint;
}
export interface Game {
    scores: Array<ScoreEntry>;
    name: string;
}
export interface backendInterface {
    addGame(gameName: string): Promise<void>;
    addScore(gameName: string, playerName: string, score: bigint): Promise<void>;
    getAllGames(): Promise<Array<Game>>;
    getGame(gameName: string): Promise<Game>;
    getTopScores(gameName: string): Promise<Array<ScoreEntry>>;
}
