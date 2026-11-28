# Tech Steering

## Stack
- Vanilla HTML + CSS + JavaScript. No framework, no bundler, no build step.
- Node.js (v22+) only for running the tests — not required to play.
- Zero runtime dependencies. Google Fonts is the only external request and
  degrades gracefully to system serif.

## Rules
- `game.js` is PURE logic: no `document`, no `window`, no `localStorage`.
  It must load in Node (`require`) and in the browser (`<script>`) unchanged.
- `app.js` owns the DOM. It never implements game rules — it only calls
  `game.js` functions and renders their `{ ok, ... }` results.
- `audio.js` owns all sound. Synthesized WebAudio only; no audio files.
- Every game rule change must land with a test in `test/test-game.js`,
  including a negative control (the wrong move must fail safely).
- `npm test` must stay green: `node test/test-game.js`.
- No secrets, no API keys, no backend. The repo is safe to publish as-is.

## Commands
- `npm test` — run the game-logic test suite (18 tests).
- `python3 -m http.server` — serve locally and open http://localhost:8000.
- `node --check <file>` — syntax-check a JS file.
