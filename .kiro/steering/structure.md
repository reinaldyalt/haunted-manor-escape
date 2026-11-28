# Structure Steering

```
hexwood-manor-escape/
├── index.html            # Shell: HUD, room container, journal, footer
├── styles.css            # All visuals (fog, bats, flicker); no images
├── game.js               # Pure game logic (Node + browser)
├── app.js                # DOM wiring, clock, localStorage best score
├── audio.js              # Synthesized WebAudio sounds
├── test/
│   └── test-game.js      # 18 tests, Node built-in assert
├── .kiro/
│   ├── specs/hexwood-manor/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   ├── steering/
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── structure.md
│   ├── hooks/hooks.json
│   └── settings/mcp.json
├── package.json
├── LICENSE               # MIT
└── README.md
```

## Conventions
- Game rules live in exactly one place: `game.js`.
- A new room means: state fields + one action function in `game.js`,
  one card set + copy block in `app.js`, tests in `test/test-game.js`.
- Never add `.kiro/` to `.gitignore` — the hackathon requires it at the
  repo root, and judges read it to verify Kiro usage.
- Keep the repo dependency-free so GitHub Pages can serve it as-is.
