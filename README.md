# #13 Number Guessing (Beginner)

Built by MITHAIGHAR TOUFIQ

Guess the secret number with difficulty levels, hints, scoring and a persistent best score.

## Features
- Three levels: Easy 1-50 (10 attempts), Medium 1-100 (8), Hard 1-500 (10)
- Too-high/too-low feedback plus hot/warm/cool/cold distance hints
- Visual range bar: green zone shows where the number can still be, markers show past guesses
- Input validation (whole number, in range, no repeat guesses — repeats do not waste attempts)
- Score rewards bigger ranges and fewer guesses; best score per level and total wins persist in localStorage

## How to run
Double-click `index.html`. Works offline via `file://`.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, localStorage.

## Honest limitations
- Single player against the computer; no multiplayer or leaderboard beyond this device.
- The secret number uses Math.random, which is fine for a game but not for anything security-related.
