# Hexwood Manor — Tasks

Spec-driven task list. Checked items are done; the list is the record of
how the project was built, in order.

- [x] 1. Scaffold the project
  - [x] 1.1 Create repo layout: `index.html`, `styles.css`, `game.js`,
        `app.js`, `audio.js`, `test/`, `.kiro/`
  - [x] 1.2 MIT license, `.gitignore` (must NOT ignore `.kiro`), `package.json`
- [x] 2. Game logic (`game.js`, pure, no DOM)
  - [x] 2.1 State machine: `createGame`, rooms, `tick`, `score`, `formatTime`
  - [x] 2.2 Foyer candle puzzle with riddle order + reset on wrong order
  - [x] 2.3 Library book puzzle: the Raven -> Moon Sigil + brew recipe
  - [x] 2.4 Kitchen brew puzzle: newt -> frog -> bat, reset on wrong ingredient
  - [x] 2.5 Attic sigil gate: moon -> pumpkin -> bat; bat is the gate's own
  - [x] 2.6 Dread system: 3 mistakes -> ghost scare (-60s), timer expiry loses
- [x] 3. Tests (`test/test-game.js`, Node built-in assert, no dependencies)
  - [x] 3.1 Happy path per room + full playthrough win
  - [x] 3.2 Negative controls for every puzzle + tampered-state control
  - [x] 3.3 Clock, scare, score, and post-game guards
  - [x] 3.4 Run `npm test` — 18/18 passing
- [x] 4. Haunted UI (Costume Contest)
  - [x] 4.1 Layout: HUD (timer, dread, sigils, best), progress pills, journal
  - [x] 4.2 CSS art: fog drift, flying bats, candle flicker, pumpkin glow
  - [x] 4.3 Room cards: candles, books, ingredients, sigils
  - [x] 4.4 Win/lose screens with score + localStorage best score
- [x] 5. Synthesized audio (`audio.js`, WebAudio only, no files)
  - [x] 5.1 Chime, click, wrong drone, scare, thunder, win/lose motifs
  - [x] 5.2 Mute toggle; AudioContext created on first gesture
- [x] 6. Verification
  - [x] 6.1 `node --check` on every JS file
  - [x] 6.2 Serve locally, confirm all assets return HTTP 200
  - [x] 6.3 Full playthrough via tests (headless proof the game is winnable)
- [ ] 7. Publish
  - [ ] 7.1 Push to public GitHub repo `reinaldyalt/haunted-manor-escape`
  - [ ] 7.2 Enable GitHub Pages (main branch, root) for the working app URL
  - [ ] 7.3 Record a <3 min demo video, upload to YouTube (public)
  - [ ] 7.4 Submit on Devpost (browser step): repo URL, app URL, video,
        description, category (Costume Contest), Kiro write-up
