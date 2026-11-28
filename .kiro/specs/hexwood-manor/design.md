# Hexwood Manor — Design

## Architecture
Three layers, no framework, no build step:

```
index.html   — static shell: HUD, room container, journal, footer
styles.css   — all visuals (fog, bats, flicker); no image assets
app.js       — DOM wiring only: renders state, handles clicks, runs the clock
audio.js     — synthesized WebAudio sounds (no audio files)
game.js      — PURE game logic: a state machine with zero DOM access
test/        — Node tests importing game.js directly
```

Separating `game.js` from the DOM is the key design decision: the same file
is loaded by the browser (`<script>`) and by Node (`require`), so the full
game can be tested headlessly with `node test/test-game.js`.

## State Machine
One plain object, created by `createGame()`:

| Field | Meaning |
|---|---|
| `room` | `foyer` \| `library` \| `kitchen` \| `attic` |
| `timeLeft` | seconds until midnight (starts 780) |
| `dread` | mistakes since the last scare (0–2) |
| `candlesLit` | candles lit in order (foyer progress) |
| `bookFound` | the Raven has been found |
| `brew` | ingredients added in order (kitchen progress) |
| `sigils` | collected sigils (`moon`, `pumpkin`) |
| `sigilPresses` | gate presses in order (attic progress) |
| `won` / `lost` | terminal flags |
| `scares`, `moves` | scoring inputs |
| `log` | journal lines (max 40) |

Every action function (`lightCandle`, `chooseBook`, `addIngredient`,
`pressSigil`, `tick`) returns `{ ok, ... }` and never throws on bad input:
unknown ids, wrong rooms, duplicate actions, and post-game actions are all
rejected with an error string. Wrong puzzle moves reset that puzzle's
progress and add dread; the third dread triggers a scare (-60s).

## Puzzle Chain (clue economy)
Each room's solution hands the player the next room's clue, so the game
teaches itself without a tutorial:
- Foyer riddle -> Library door
- Library book -> Moon Sigil + brew recipe -> Kitchen
- Kitchen brew -> Pumpkin Sigil -> Attic
- Attic poem (found in the book) -> gate order -> Escape

The Bat Sigil is deliberately uncollectable: it is carved on the gate, so
the final puzzle is about *order*, not inventory.

## UI
- One room visible at a time; a progress pill row shows the journey.
- HUD: countdown (pulses red under 2:00), dread ghosts, sigils, best score.
- Journal: a running story log, newest first — the game's narration.
- Cards are the interaction primitive (candles, books, ingredients, sigils).
- CSS-only art: radial-gradient fog, keyframed bats, flickering flames.
  Nothing to download, nothing to break offline.
- Google Fonts "Creepster" for the title with a Georgia serif fallback.

## Audio
`audio.js` synthesizes everything with oscillators and filtered noise:
chime (unlock), click, low drone (wrong), noise burst + dissonance (scare),
thunder (random, every ~30s), win arpeggio, lose descent. AudioContext is
created on the first user gesture; a mute toggle lives in the HUD.

## Testing
`test/test-game.js` — 18 assertions with Node's built-in `assert`:
- happy path per room + full playthrough win
- negative controls: wrong candle order, duplicate candle, unknown id,
  wrong-room actions, wrong book, wrong ingredient, tampered sigil state,
  wrong gate order, actions after game over, timer expiry, score rules.

## Hosting
GitHub Pages (branch `main`, root). No server code, no secrets, no cost.
