# Chess Coach — Static Edition

This edition has **no Python, pip, Flask, Termux package installation, or local server**. It is a static website made from HTML, CSS and JavaScript.

## Run it

1. Extract the ZIP.
2. Upload the files (`index.html`, `style.css`, `app.js`) to a static host such as GitHub Pages, Cloudflare Pages, or Netlify.
3. Open the HTTPS website on your phone.
4. Expand **Gemini API key settings**, paste your key from Google AI Studio, then tap **Use key**.

You can also open `index.html` locally, but browser security rules and CDN worker loading may prevent Stockfish from starting. HTTPS hosting is recommended.

## Features in this starter

- Mobile-responsive chessboard.
- Play as White against Stockfish, with fixed difficulty presets.
- Undo, flip board, move history and PGN copy/import.
- Gemini coach with current FEN and move history as context.
- Coach avoids revealing the engine's best move during a live game unless asked.

## Important limitations

- Automated move-by-move centipawn-loss scoring and mistake classification are **not implemented yet**. The Analyze button explains this rather than pretending to provide a full report.
- Stockfish loads from jsDelivr and requires an internet connection. If the browser blocks the worker script, host the project over HTTPS and check browser console errors.
- Gemini is called directly from the browser. Your API key is visible to anyone who can inspect the page/network activity. Do not put a personal key into a public website. This static version is best for private personal use. A backend is needed to protect a key on a public site.
- Third-party libraries are loaded from CDNs, so internet access is required.

## Files

- `index.html` — app structure
- `style.css` — responsive styling
- `app.js` — chessboard, Stockfish connection and Gemini chat
