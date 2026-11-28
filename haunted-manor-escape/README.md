# 🎃 Hexwood Manor — Escape the Haunted Mansion

A Halloween escape-room game. You are trapped in Hexwood Manor on Halloween
night. Solve four haunted rooms, outwit the ghost, and escape before midnight
strikes — you have thirteen minutes.

**Play it now:** https://reinaldyalt.github.io/haunted-manor-escape/

## The rooms

| Room | Puzzle |
|---|---|
| 🕯️ The Foyer | Light four candles in the order the portrait's riddle demands |
| 📚 The Whispering Library | Find the book the ghost whispers about, claim the Moon Sigil |
| 🧪 The Witch's Kitchen | Brew the potion in the recipe's order, claim the Pumpkin Sigil |
| 🦇 The Attic Gate | Press the three sigils in the ghost's poem order — and run |

Every room hands you the clue for the next one. Wrong moves feed the dread:
three mistakes summon the ghost and cost you 60 seconds.

## How to play

No install, no account, no build step. Just open the game:

- **Online:** https://reinaldyalt.github.io/haunted-manor-escape/
- **Locally:** open `index.html` in any browser, or serve the folder:
  `python3 -m http.server` then visit http://localhost:8000

Click the cards to interact. The journal narrates the story. Your best score
is saved in your browser (localStorage).

## How it is built

Vanilla HTML + CSS + JavaScript — zero dependencies, zero backend, zero cost.
All art is CSS (fog, flickering candles, flying bats) and all audio is
synthesized with WebAudio, so there are no assets to download or break.

The game logic lives in `game.js` as a pure state machine with no DOM
access, which means the exact same file runs in the browser and under Node
for testing:

```
index.html   shell: HUD, room, journal
styles.css   all visuals
game.js      pure game logic (browser + Node)
app.js       DOM wiring, clock, best score
audio.js     synthesized Halloween sounds
test/        18 tests, Node built-in assert
```

```bash
npm test          # run the game-logic suite (18 tests, no dependencies)
```

## Built with Kiro

This project was built with **Kiro CLI** (free tier) using spec-driven
development — the full workflow lives in [`.kiro/`](.kiro/):

- **Specs** (`.kiro/specs/hexwood-manor/`): `requirements.md`,
  `design.md`, and `tasks.md` were written first; every feature traces back
  to a requirement, and every task is checked off as it lands.
- **Steering** (`.kiro/steering/`): `product.md` (experience principles),
  `tech.md` (the pure-logic rule, zero-dependency rule), and `structure.md`
  (where each new room goes).
- **Hooks** (`.kiro/hooks/hooks.json`): re-run the test suite and syntax-check
  JS on every save.
- **MCP** (`.kiro/settings/mcp.json`): a filesystem MCP server so the agent
  can read and navigate the project.

The spec-first approach is what made the pure-logic split possible: the
design doc fixed the `game.js` / `app.js` boundary before a line of code was
written, and the test suite grew alongside the rules instead of after them.

## License

MIT — see [LICENSE](LICENSE).
