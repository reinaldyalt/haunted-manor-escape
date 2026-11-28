// Tests for Hexwood Manor game logic. Run: node test/test-game.js
// Covers the full happy path plus negative controls for every puzzle.
const assert = require('assert');
const g = require('../game.js');

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('  PASS  ' + name);
  } catch (e) {
    console.log('  FAIL  ' + name + '  ->  ' + e.message);
    process.exitCode = 1;
  }
}

console.log('Hexwood Manor — game logic tests');

// --- Setup ---
check('new game starts in the foyer with 13:00 on the clock', () => {
  const s = g.createGame();
  assert.strictEqual(s.room, 'foyer');
  assert.strictEqual(s.timeLeft, 780);
  assert.strictEqual(g.formatTime(s.timeLeft), '13:00');
  assert.strictEqual(s.dread, 0);
  assert.strictEqual(s.won, false);
  assert.strictEqual(s.lost, false);
});

// --- Foyer candles ---
check('candles light in riddle order and unlock the library', () => {
  const s = g.createGame();
  assert.strictEqual(g.lightCandle(s, 'elder').ok, true);
  assert.strictEqual(g.lightCandle(s, 'young').ok, true);
  assert.strictEqual(g.lightCandle(s, 'twin-north').ok, true);
  const r = g.lightCandle(s, 'twin-south');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.unlocked, 'library');
  assert.strictEqual(s.room, 'library');
});

check('NEGATIVE: wrong candle order blows out all candles and adds dread', () => {
  const s = g.createGame();
  g.lightCandle(s, 'elder');
  const r = g.lightCandle(s, 'twin-south'); // young expected, twin-south is wrong
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.reset, true);
  assert.deepStrictEqual(s.candlesLit, []);
  assert.strictEqual(s.dread, 1);
  assert.strictEqual(s.room, 'foyer');
});

check('NEGATIVE: lighting the same candle twice is rejected', () => {
  const s = g.createGame();
  g.lightCandle(s, 'elder');
  assert.strictEqual(g.lightCandle(s, 'elder').ok, false);
  assert.strictEqual(s.candlesLit.length, 1);
});

check('NEGATIVE: unknown candle id is rejected', () => {
  const s = g.createGame();
  assert.strictEqual(g.lightCandle(s, 'ghost-candle').ok, false);
});

check('NEGATIVE: library actions are blocked while still in the foyer', () => {
  const s = g.createGame();
  assert.strictEqual(g.chooseBook(s, 'the-raven').ok, false);
  assert.strictEqual(g.addIngredient(s, 'eye-of-newt').ok, false);
  assert.strictEqual(g.pressSigil(s, 'moon').ok, false);
});

// --- Library ---
check('the Raven gives the Moon Sigil and unlocks the kitchen', () => {
  const s = g.createGame();
  for (const c of g.CANDLE_ORDER) g.lightCandle(s, c);
  const r = g.chooseBook(s, 'the-raven');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.sigil, 'moon');
  assert.strictEqual(r.unlocked, 'kitchen');
  assert.strictEqual(s.room, 'kitchen');
  assert.deepStrictEqual(s.sigils, ['moon']);
});

check('NEGATIVE: wrong book adds dread and does not unlock anything', () => {
  const s = g.createGame();
  for (const c of g.CANDLE_ORDER) g.lightCandle(s, c);
  const r = g.chooseBook(s, 'dracula');
  assert.strictEqual(r.ok, false);
  assert.strictEqual(s.dread, 1);
  assert.strictEqual(s.room, 'library');
  assert.deepStrictEqual(s.sigils, []);
});

// --- Kitchen ---
check('brew in recipe order gives the Pumpkin Sigil and unlocks the attic', () => {
  const s = g.createGame();
  for (const c of g.CANDLE_ORDER) g.lightCandle(s, c);
  g.chooseBook(s, 'the-raven');
  assert.strictEqual(g.addIngredient(s, 'eye-of-newt').ok, true);
  assert.strictEqual(g.addIngredient(s, 'toe-of-frog').ok, true);
  const r = g.addIngredient(s, 'wool-of-bat');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.sigil, 'pumpkin');
  assert.strictEqual(s.room, 'attic');
});

check('NEGATIVE: wrong ingredient ruins the brew and resets it', () => {
  const s = g.createGame();
  for (const c of g.CANDLE_ORDER) g.lightCandle(s, c);
  g.chooseBook(s, 'the-raven');
  g.addIngredient(s, 'eye-of-newt');
  const r = g.addIngredient(s, 'scale-of-dragon');
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.reset, true);
  assert.deepStrictEqual(s.brew, []);
  assert.strictEqual(s.dread, 1);
});

check('NEGATIVE: pressing a sigil you have not collected is rejected (tampered state)', () => {
  const s = g.createGame();
  // Simulate a cheated state: player in the attic with no sigils collected.
  s.room = 'attic';
  s.sigils = [];
  assert.strictEqual(g.pressSigil(s, 'moon').ok, false);
  assert.strictEqual(g.pressSigil(s, 'pumpkin').ok, false);
  // The Bat Sigil belongs to the gate itself, so it is the only press allowed
  // without collecting — but it is first in a tampered state, so order fails.
  assert.strictEqual(g.pressSigil(s, 'bat').ok, false);
});

// --- Attic gate ---
check('sigils in poem order (moon, pumpkin, bat) open the gate — full playthrough wins', () => {
  const s = g.createGame();
  for (const c of g.CANDLE_ORDER) g.lightCandle(s, c);
  g.chooseBook(s, 'the-raven');
  for (const i of g.BREW_ORDER) g.addIngredient(s, i);
  // The Bat Sigil is carved on the gate itself: the third press is allowed
  // because the gate holds it. (See pressSigil: bat is in SIGILS and the
  // gate accepts it as the final press once moon+pumpkin are collected.)
  assert.strictEqual(g.pressSigil(s, 'moon').ok, true);
  assert.strictEqual(g.pressSigil(s, 'pumpkin').ok, true);
  const r = g.pressSigil(s, 'bat');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.won, true);
  assert.strictEqual(s.won, true);
  assert.ok(g.score(s) > 0, 'winning score must be positive');
});

check('NEGATIVE: wrong sigil order resets the gate and adds dread', () => {
  const s = g.createGame();
  for (const c of g.CANDLE_ORDER) g.lightCandle(s, c);
  g.chooseBook(s, 'the-raven');
  for (const i of g.BREW_ORDER) g.addIngredient(s, i);
  g.pressSigil(s, 'moon');
  const r = g.pressSigil(s, 'bat'); // pumpkin expected
  assert.strictEqual(r.ok, false);
  assert.strictEqual(r.reset, true);
  assert.deepStrictEqual(s.sigilPresses, []);
  assert.strictEqual(s.dread, 1);
  assert.strictEqual(s.won, false);
});

// --- Dread / scare / clock ---
check('three mistakes summon the ghost: -60 seconds and dread resets', () => {
  const s = g.createGame();
  g.lightCandle(s, 'young');   // mistake 1
  g.lightCandle(s, 'young');   // mistake 2 (young is not first; elder is)
  const r = g.lightCandle(s, 'young'); // mistake 3 -> scare
  assert.strictEqual(r.scare, true);
  assert.strictEqual(s.scares, 1);
  assert.strictEqual(s.dread, 0);
  assert.strictEqual(s.timeLeft, 780 - 60);
});

check('timer running out loses the game', () => {
  const s = g.createGame();
  g.tick(s, 779);
  assert.strictEqual(s.lost, false);
  g.tick(s, 1);
  assert.strictEqual(s.lost, true);
  assert.strictEqual(s.timeLeft, 0);
});

check('NEGATIVE: no actions work after the game is won or lost', () => {
  const s = g.createGame();
  g.tick(s, 780);
  assert.strictEqual(s.lost, true);
  assert.strictEqual(g.lightCandle(s, 'elder').ok, false);
  assert.strictEqual(g.chooseBook(s, 'the-raven').ok, false);
});

check('score is 0 when the game is not won', () => {
  const s = g.createGame();
  assert.strictEqual(g.score(s), 0);
});

check('formatTime pads minutes and seconds', () => {
  assert.strictEqual(g.formatTime(0), '00:00');
  assert.strictEqual(g.formatTime(65), '01:05');
  assert.strictEqual(g.formatTime(599), '09:59');
});

console.log('\n' + passed + ' tests passed.');
if (process.exitCode) console.log('SOME TESTS FAILED.');
