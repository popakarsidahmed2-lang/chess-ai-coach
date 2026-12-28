# Chess Coach

A mobile-first browser chess trainer hosted with GitHub Pages.

## Open the app

https://popakarsidahmed2-lang.github.io/chess-ai-coach/

## Features

- Play White against a Stockfish-powered Black opponent with four search-depth presets.
- Legal move input, move history, undo, board flip, and new game.
- Import PGN, analyze each half-move, and inspect the position before a move.
- Gemini coach chat with the current FEN, move list, and engine evaluation.
- Saves the current game, coach chat, and Gemini key in the current browser's local storage.

## How to use

1. Open the website in a modern browser with an internet connection.
2. Open **Gemini API key**, paste your Google AI Studio key, and press **Use key** once on that device.
3. Play a game or paste a PGN and press **Analyze game**.
4. Switch to **Analysis** when you want the engine suggestion shown.

The key and saved game/chat stay in that browser on that device. Clearing site data or switching browsers/devices removes that local copy.

## Important security note

This is a static GitHub Pages app. Gemini requests are made directly from the browser, so a key entered here is not a server-side secret. It is stored in local storage and sent to Google's API from the browser. Do not share the device/browser profile or use a key with sensitive billing access. For a public multi-user release, move Gemini calls to a private backend and keep the key in a server environment variable.

## Technical notes

- Chess rules: chess.js 1.4.0 via jsDelivr ES module.
- Engine: Stockfish 16 lite single-thread build loaded in a Web Worker from jsDelivr.
- Coach: Gemini API model `gemini-3.5-flash-lite`.
- Hosting: GitHub Pages; no Termux server or Python runtime is needed for the hosted app.

The engine needs the CDN worker script to load. Some browser/network combinations may block third-party workers; if the status says the engine is unavailable, check the network and browser's content restrictions.

Move classifications are engine estimates at fixed search depths, not official Chess.com/Lichess ratings. Longer PGNs take longer because each move is analyzed separately.
