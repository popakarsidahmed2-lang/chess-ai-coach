# Chess Coach

A mobile-first browser chess trainer hosted with GitHub Pages.

## Open the app

https://popakarsidahmed2-lang.github.io/chess-ai-coach/

## Features

- Play White against a Stockfish-powered Black opponent with four search-depth presets.
- Legal move input, move history, undo, board flip, and new game.
- Import PGN, analyze each half-move, and inspect the position before a move.
- Gemini coach chat with the current FEN, move list, and engine evaluation.
- Voice input for speaking questions to the coach, plus spoken coach replies (where browser speech recognition is available).
- Separate analysis board with step-by-step move navigation, engine-best alternative squares highlighted, and automatic spoken explanations after each step.
- Gemini-generated expressive TTS voice for review narration, with device speech synthesis as a fallback.
- Move labels: Best, Excellent, Good, Inaccuracy, Mistake, and Blunder, with an engine-based explanation and suggested alternative.
- Saves the current game, coach chat, and Gemini key in the current browser's local storage.

## How to use

1. Open the website in a modern browser with an internet connection.
2. Open **Gemini API key**, paste your Google AI Studio key, and press **Use key** once on that device.
3. Play a game or paste a PGN and press **Analyze game**.
4. Switch to **Analysis** when you want the engine suggestion shown.
5. In the coach panel, tap **Talk** to dictate a question; the coach will speak its reply. You can also use **Read last reply**.
6. In Game Review, leave **Speak explanations during analysis** enabled to hear each move explained as it is analyzed. Use **Pause voice** or **Stop voice** as needed.

The key and saved game/chat stay in that browser on that device. Clearing site data or switching browsers/devices removes that local copy.

## Important security note

This is a static GitHub Pages app. Gemini requests are made directly from the browser, so a key entered here is not a server-side secret. It is stored in local storage and sent to Google's API from the browser. Do not share the device/browser profile or use a key with sensitive billing access. For a public multi-user release, move Gemini calls to a private backend and keep the key in a server environment variable.

## Technical notes

- Chess rules: chess.js 1.4.0 via jsDelivr ES module.
- Engine: Stockfish.js 19.0.2 lite single-threaded WASM build, loaded by a same-origin worker bootstrap; its matching JavaScript and WASM files are fetched from unpkg.
- Coach: Gemini API model `gemini-3.5-flash-lite`.
- Hosting: GitHub Pages; no Termux server or Python runtime is needed for the hosted app.

The engine's first load downloads its JavaScript worker and approximately 1.8 MB WASM file from unpkg. The same-origin `stockfish-worker.js` bootstrap passes the exact WASM URL using the worker URL hash, following Stockfish.js's browser loader convention. The initial load may take longer on a slow mobile connection; allow up to one minute before the app reports a startup timeout.

Move classifications are approximate engine-based labels at fixed search depths, not official Chess.com/Lichess ratings. Brilliant/Great labels are intentionally not assigned automatically because those require more than a simple evaluation-loss threshold. Review narration prefers Gemini 3.8 Flash TTS with an expressive coach delivery and falls back to the device/browser speech synthesizer if TTS is unavailable. Microphone recognition support varies by browser and may use an online recognition service; text chat remains available as a fallback. Longer PGNs take longer because each move is analyzed separately, and spoken review adds the time needed to read each explanation.
