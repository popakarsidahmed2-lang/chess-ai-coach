# Chess Coach static fix
This version fixes the chess rules library loading: chess.js 1.4.0 is imported as an ES module from jsDelivr. Replace the old repository files with these four files, then commit and push. No Python, pip, Flask or Termux server is required.

Internet is required. Stockfish loads separately in a web worker and may be blocked by some browser/CDN restrictions. Gemini key is sent directly from browser and is not secret; do not use a personal key on a public site. Automatic per-move blunder classification is not implemented yet.
