# GameZone Hub

## Current State
New project, no existing application files.

## Requested Changes (Diff)

### Add
- Game hub homepage with a grid of all available games
- Chess game: play vs AI (3 difficulty levels) and pass-and-play vs a friend on same device
- Math games: Arithmetic Challenges (fast +/-/×/÷), Number Puzzles (sequences, missing numbers), Memory-based Math (remember and solve sequences)
- Tic-Tac-Toe: vs AI and vs friend (pass-and-play)
- Memory Card Matching game
- 2048-style number sliding puzzle
- Minesweeper
- Local high scores stored in browser (localStorage), no login required
- Navigation back to hub from any game

### Modify
N/A (new project)

### Remove
- Timed quizzes (explicitly excluded by user)

## Implementation Plan
1. Backend: store and retrieve high scores per game (simple key-value, no auth)
2. Frontend hub: responsive card grid showing all 7 games
3. Chess: implement board with move validation, AI (minimax with depth limits per difficulty), pass-and-play mode toggle
4. Arithmetic Challenges: random equations, score tracking
5. Number Puzzles: sequence/missing number puzzles with increasing difficulty
6. Memory Math: show a math expression briefly, then solve from memory
7. Tic-Tac-Toe: 3x3 board, minimax AI, pass-and-play mode
8. Memory Card Matching: flip card pairs, track moves and time
9. 2048: sliding tile puzzle with number merging
10. Minesweeper: classic grid with mine detection
11. All games save high scores to localStorage
