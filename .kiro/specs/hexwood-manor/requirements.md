# Hexwood Manor — Requirements

## Overview
Hexwood Manor is a Halloween escape-room game that runs entirely in the browser.
The player is trapped in a haunted manor on Halloween night and has thirteen
minutes (until midnight) to solve four rooms and escape.

## Goals
- A complete, playable game with zero installation: open `index.html` or visit
  the GitHub Pages URL.
- Four rooms, each with one riddle-driven puzzle, chained so progress in one
  room unlocks the next.
- A polished, spooky interface worthy of the Costume Contest category: fog,
  flickering candles, flying bats, synthesized Halloween audio, no image assets.
- Deterministic, testable game logic separated from the DOM.

## Functional Requirements

### REQ-1: Four rooms, sequential unlock
- The game starts in the Foyer. Solving a room unlocks the next:
  Foyer -> Library -> Kitchen -> Attic -> Escape.
- Actions for a room other than the current one are rejected.

### REQ-2: Foyer — candle riddle
- Four candles: Elder (tallest), Young (shortest), Twin North, Twin South.
- The portrait's riddle gives the order: eldest, youngest, twins north then south.
- Lighting a candle out of order blows out all candles and adds 1 dread.

### REQ-3: Library — whispering book
- Five books; the ghost's clue ("I hide where the raven nests") points to
  "The Raven".
- The correct book grants the Moon Sigil and reveals the brew recipe
  (newt, frog, bat). A wrong book adds 1 dread.

### REQ-4: Kitchen — potion brew
- Four ingredients; the correct brew order is Eye of Newt, Toe of Frog,
  Wool of Bat.
- A wrong ingredient ruins the brew (reset) and adds 1 dread.
- A correct brew grants the Pumpkin Sigil and unlocks the Attic.

### REQ-5: Attic — sigil gate
- The gate poem gives the press order: Moon, Pumpkin, Bat.
- Moon and Pumpkin must have been collected; the Bat Sigil is carved on the
  gate itself and needs no collecting.
- A wrong press resets the gate and adds 1 dread.
- Pressing all three in order wins the game.

### REQ-6: Clock, dread, and scoring
- The game starts with 13:00 on the clock, ticking down once per second.
- Reaching 00:00 loses the game.
- At 3 dread the ghost appears: -60 seconds and dread resets to 0.
- Score (on win only) = timeLeft * 10 - scares * 500 - moves * 5.
- Best score persists in localStorage.

### REQ-7: Atmosphere
- Animated fog, flying bats, flickering candle glow.
- Synthesized WebAudio sounds (no audio files): success chime, wrong-answer
  drone, ghost scare, thunder, win/lose motifs. Mute toggle in the HUD.

### REQ-8: No build step, no backend, no cost
- Static HTML/CSS/JS only; zero dependencies at runtime (Google Fonts is
  optional and degrades to system serif).
- Runs from `file://`, any static host, or GitHub Pages.

## Acceptance Criteria
- `npm test` passes: full happy-path playthrough wins; every puzzle has a
  negative control (wrong order / wrong choice / tampered state) that fails
  safely; timer expiry loses; no action works after win/loss.
- The game is playable start to finish in a browser with no console errors.
- The repository root contains this `.kiro` directory (specs, steering, hooks).
