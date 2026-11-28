// Hexwood Manor — pure game logic (no DOM). Works in the browser and in Node.
// A state machine for a four-room Halloween escape game.
// Rooms: Foyer -> Library -> Kitchen -> Attic -> Escape.

const CANDLE_ORDER = ['elder', 'young', 'twin-north', 'twin-south'];
const CANDLE_NAMES = {
  'elder': 'Elder Candle',
  'young': 'Young Candle',
  'twin-north': 'Twin Candle (North)',
  'twin-south': 'Twin Candle (South)',
};

const BOOKS = ['the-raven', 'dracula', 'frankenstein', 'sleepy-hollow', 'carmilla'];
const BOOK_NAMES = {
  'the-raven': 'The Raven',
  'dracula': 'Dracula',
  'frankenstein': 'Frankenstein',
  'sleepy-hollow': 'The Legend of Sleepy Hollow',
  'carmilla': 'Carmilla',
};
const CORRECT_BOOK = 'the-raven';

const INGREDIENTS = ['eye-of-newt', 'toe-of-frog', 'wool-of-bat', 'scale-of-dragon'];
const INGREDIENT_NAMES = {
  'eye-of-newt': 'Eye of Newt',
  'toe-of-frog': 'Toe of Frog',
  'wool-of-bat': 'Wool of Bat',
  'scale-of-dragon': 'Scale of Dragon',
};
const BREW_ORDER = ['eye-of-newt', 'toe-of-frog', 'wool-of-bat'];

const SIGILS = ['moon', 'pumpkin', 'bat'];
const SIGIL_ORDER = ['moon', 'pumpkin', 'bat'];
const SIGIL_NAMES = { 'moon': 'Moon Sigil', 'pumpkin': 'Pumpkin Sigil', 'bat': 'Bat Sigil' };

const START_TIME = 780; // 13:00 — thirteen minutes to escape before midnight
const DREAD_LIMIT = 3;  // three mistakes summon the ghost: -60 seconds
const SCARE_PENALTY = 60;

function createGame() {
  return {
    room: 'foyer',
    timeLeft: START_TIME,
    dread: 0,
    candlesLit: [],
    bookFound: false,
    brew: [],
    sigils: [],        // sigils collected: 'moon' (library), 'pumpkin' (kitchen)
    sigilPresses: [],  // attic combination attempts
    won: false,
    lost: false,
    scares: 0,
    moves: 0,
    log: [],
  };
}

function _log(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

function _addDread(state, reason) {
  state.dread += 1;
  _log(state, reason + ' The dread grows... (' + state.dread + '/' + DREAD_LIMIT + ')');
  if (state.dread >= DREAD_LIMIT) {
    state.dread = 0;
    state.scares += 1;
    state.timeLeft = Math.max(0, state.timeLeft - SCARE_PENALTY);
    _log(state, 'The ghost shrieks! You lose 60 seconds.');
    if (state.timeLeft <= 0) {
      state.lost = true;
      _log(state, 'Midnight strikes. The manor keeps you forever.');
    }
    return true; // a scare happened
  }
  return false;
}

function _requireRoom(state, room) {
  if (state.won || state.lost) return { ok: false, error: 'The game is over.' };
  if (state.room !== room) {
    return { ok: false, error: 'You are not in that room yet.' };
  }
  return null;
}

// --- Foyer: light the four candles in the riddle's order ---
// Riddle: "Light the eldest first, then the youngest, then the twins — north before south."
function lightCandle(state, candleId) {
  const err = _requireRoom(state, 'foyer');
  if (err) return err;
  if (!CANDLE_ORDER.includes(candleId)) return { ok: false, error: 'No such candle.' };
  if (state.candlesLit.includes(candleId)) return { ok: false, error: 'That candle is already lit.' };
  state.moves += 1;
  const expected = CANDLE_ORDER[state.candlesLit.length];
  if (candleId !== expected) {
    state.candlesLit = [];
    const scare = _addDread(state, 'A cold wind blows out every candle.');
    return { ok: false, error: 'Wrong order — the flames die.', reset: true, scare };
  }
  state.candlesLit.push(candleId);
  _log(state, CANDLE_NAMES[candleId] + ' flickers to life. (' + state.candlesLit.length + '/4)');
  if (state.candlesLit.length === CANDLE_ORDER.length) {
    state.room = 'library';
    _log(state, 'The portrait swings aside. The Library door creaks open...');
    return { ok: true, message: 'All candles burn! The Library is open.', unlocked: 'library' };
  }
  return { ok: true, message: CANDLE_NAMES[candleId] + ' is lit.' };
}

// --- Library: pick the book the ghost whispers about ---
// Clue: "I hide where the raven nests."
function chooseBook(state, bookId) {
  const err = _requireRoom(state, 'library');
  if (err) return err;
  if (!BOOKS.includes(bookId)) return { ok: false, error: 'No such book.' };
  if (state.bookFound) return { ok: false, error: 'You already found the whispering book.' };
  state.moves += 1;
  if (bookId !== CORRECT_BOOK) {
    const scare = _addDread(state, 'The pages hiss and slam shut. "' + BOOK_NAMES[bookId] + '" is not the one.');
    return { ok: false, error: 'The wrong book.', scare };
  }
  state.bookFound = true;
  state.sigils.push('moon');
  state.room = 'kitchen';
  _log(state, '"The Raven" falls open. The Moon Sigil glows inside — and a recipe is scribbled in the margin: newt, then frog, then bat.');
  return {
    ok: true,
    message: 'The Raven! You gain the Moon Sigil and a recipe: newt, frog, bat.',
    sigil: 'moon',
    clue: 'Brew order: Eye of Newt, Toe of Frog, Wool of Bat.',
    unlocked: 'kitchen',
  };
}

// --- Kitchen: brew the potion in the recipe's order ---
function addIngredient(state, ingredientId) {
  const err = _requireRoom(state, 'kitchen');
  if (err) return err;
  if (!INGREDIENTS.includes(ingredientId)) return { ok: false, error: 'No such ingredient.' };
  state.moves += 1;
  const expected = BREW_ORDER[state.brew.length];
  if (ingredientId !== expected) {
    state.brew = [];
    const scare = _addDread(state, 'The cauldron bubbles over in green smoke!');
    return { ok: false, error: 'Wrong ingredient — the brew is ruined.', reset: true, scare };
  }
  state.brew.push(ingredientId);
  _log(state, INGREDIENT_NAMES[ingredientId] + ' drops into the cauldron. (' + state.brew.length + '/3)');
  if (state.brew.length === BREW_ORDER.length) {
    state.sigils.push('pumpkin');
    state.room = 'attic';
    _log(state, 'The potion turns gold. The Pumpkin Sigil rises from the steam — the Attic stairs appear.');
    return { ok: true, message: 'The potion is perfect! You gain the Pumpkin Sigil.', sigil: 'pumpkin', unlocked: 'attic' };
  }
  return { ok: true, message: INGREDIENT_NAMES[ingredientId] + ' added.' };
}

// --- Attic: press the three sigils in the ghost's poem order ---
// Poem (found in The Raven): "Moon wakes, Pumpkin grins, Bat takes flight."
// Moon and Pumpkin must be collected in earlier rooms. The Bat Sigil is
// carved on the gate itself, so it needs no collecting — it is the gate's own.
function pressSigil(state, sigilId) {
  const err = _requireRoom(state, 'attic');
  if (err) return err;
  if (!SIGILS.includes(sigilId)) return { ok: false, error: 'No such sigil.' };
  if (sigilId !== 'bat' && !state.sigils.includes(sigilId)) return { ok: false, error: 'You have not collected that sigil yet.' };
  state.moves += 1;
  const expected = SIGIL_ORDER[state.sigilPresses.length];
  if (sigilId !== expected) {
    state.sigilPresses = [];
    const scare = _addDread(state, 'The gate groans and the sigils go dark.');
    return { ok: false, error: 'Wrong order — the gate resets.', reset: true, scare };
  }
  state.sigilPresses.push(sigilId);
  _log(state, SIGIL_NAMES[sigilId] + ' burns bright. (' + state.sigilPresses.length + '/3)');
  if (state.sigilPresses.length === SIGIL_ORDER.length) {
    state.won = true;
    _log(state, 'The gate swings open. Cold night air — you are free!');
    return { ok: true, message: 'The gate opens! You escaped Hexwood Manor!', won: true };
  }
  return { ok: true, message: SIGIL_NAMES[sigilId] + ' accepted.' };
}

// --- Clock ---
function tick(state, seconds) {
  if (state.won || state.lost) return state;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft <= 0) {
    state.lost = true;
    _log(state, 'Midnight strikes. The manor keeps you forever.');
  }
  return state;
}

function score(state) {
  // Score rewards fast escapes and few mistakes.
  if (!state.won) return 0;
  return state.timeLeft * 10 - state.scares * 500 - state.moves * 5;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

const ROOMS = ['foyer', 'library', 'kitchen', 'attic'];
const ROOM_NAMES = {
  'foyer': 'The Foyer',
  'library': 'The Whispering Library',
  'kitchen': 'The Witch\'s Kitchen',
  'attic': 'The Attic Gate',
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createGame, lightCandle, chooseBook, addIngredient, pressSigil, tick, score,
    formatTime, CANDLE_ORDER, CANDLE_NAMES, BOOKS, BOOK_NAMES, CORRECT_BOOK,
    INGREDIENTS, INGREDIENT_NAMES, BREW_ORDER, SIGILS, SIGIL_ORDER, SIGIL_NAMES,
    START_TIME, DREAD_LIMIT, SCARE_PENALTY, ROOMS, ROOM_NAMES,
  };
}
