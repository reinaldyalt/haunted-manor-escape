// Hexwood Manor — DOM wiring. Pure game logic lives in game.js.
let state = createGame();
let timerId = null;
let thunderId = null;

const $ = (id) => document.getElementById(id);

const ROOM_COPY = {
  foyer: {
    title: '🕯️ The Foyer',
    flavor: 'Rain hammers the windows. A portrait watches you. Four candles stand on the mantel — and the front door has vanished behind brick.',
    clue: '<b>Riddle of the Portrait:</b> “Light the eldest first, then the youngest, then the twins — north before south.” Get it wrong and a cold wind blows them all out.',
  },
  library: {
    title: '📚 The Whispering Library',
    flavor: 'Thousands of books mutter in the dark. One of them is whispering your name — and it knows the way out.',
    clue: '<b>The Ghost Whispers:</b> “I hide where the raven nests.” Choose the right book. The wrong one slams shut and feeds the dread.',
  },
  kitchen: {
    title: '🧪 The Witch’s Kitchen',
    flavor: 'A cauldron bubbles over a green fire. Something in the margin of the book you carry says: newt, then frog, then bat.',
    clue: '<b>Recipe (from The Raven):</b> Eye of Newt, then Toe of Frog, then Wool of Bat. One wrong ingredient and the brew is ruined.',
  },
  attic: {
    title: '🦇 The Attic Gate',
    flavor: 'Three stone sigils guard the only way out. The poem in the book said: “Moon wakes, Pumpkin grins, Bat takes flight.”',
    clue: '<b>The Gate Poem:</b> “Moon wakes, Pumpkin grins, Bat takes flight.” Press the sigils in that order — the Bat is carved on the gate itself.',
  },
};

const CANDLE_CARDS = [
  { id: 'elder', glyph: '🕯️', name: 'Elder Candle', sub: 'Tall, bent, dripping wax' },
  { id: 'young', glyph: '🕯️', name: 'Young Candle', sub: 'Short, fresh, barely burned' },
  { id: 'twin-north', glyph: '🕯️', name: 'Twin Candle — North', sub: 'Left twin of the pair' },
  { id: 'twin-south', glyph: '🕯️', name: 'Twin Candle — South', sub: 'Right twin of the pair' },
];

const BOOK_CARDS = [
  { id: 'the-raven', glyph: '📖', name: 'The Raven', sub: 'Poe — “Quoth the raven…”' },
  { id: 'dracula', glyph: '📖', name: 'Dracula', sub: 'Stoker — the count’s tale' },
  { id: 'frankenstein', glyph: '📖', name: 'Frankenstein', sub: 'Shelley — the modern Prometheus' },
  { id: 'sleepy-hollow', glyph: '📖', name: 'The Legend of Sleepy Hollow', sub: 'Irving — the headless horseman' },
  { id: 'carmilla', glyph: '📖', name: 'Carmilla', sub: 'Le Fanu — the vampire’s kiss' },
];

const INGREDIENT_CARDS = [
  { id: 'eye-of-newt', glyph: '👁️', name: 'Eye of Newt', sub: 'It blinks. Do not ask.' },
  { id: 'toe-of-frog', glyph: '🐸', name: 'Toe of Frog', sub: 'Still hopping, somehow' },
  { id: 'wool-of-bat', glyph: '🦇', name: 'Wool of Bat', sub: 'Soft, dark, faintly warm' },
  { id: 'scale-of-dragon', glyph: '🐉', name: 'Scale of Dragon', sub: 'Smells of smoke and lies' },
];

const SIGIL_CARDS = [
  { id: 'moon', glyph: '🌙', name: 'Moon Sigil', sub: 'Found in the Library' },
  { id: 'pumpkin', glyph: '🎃', name: 'Pumpkin Sigil', sub: 'Brewed in the Kitchen' },
  { id: 'bat', glyph: '🦇', name: 'Bat Sigil', sub: 'Carved on the gate' },
];

function bestScore() {
  try {
    const raw = localStorage.getItem('hexwood-best');
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function saveBest() {
  const s = score(state);
  const prev = bestScore();
  if (!prev || s > prev.score) {
    try {
      localStorage.setItem('hexwood-best', JSON.stringify({ score: s, timeLeft: state.timeLeft, date: new Date().toISOString().slice(0, 10) }));
    } catch (e) { /* storage unavailable — ignore */ }
    return true;
  }
  return false;
}

function render() {
  // HUD
  $('timer').textContent = formatTime(state.timeLeft);
  $('timer').classList.toggle('low', state.timeLeft <= 120 && !state.won);
  $('dread').innerHTML = [1, 2, 3].map((i) =>
    '<span class="dread-ghost' + (i <= state.dread ? ' on' : '') + '">👻</span>').join('');
  $('sigils').textContent = state.sigils.length + ' / 2';
  const best = bestScore();
  $('best').textContent = best ? String(best.score) : '—';

  // Progress steps
  const order = ['foyer', 'library', 'kitchen', 'attic'];
  $('progress').innerHTML = order.map((r) => {
    const idx = order.indexOf(state.room);
    const cls = order.indexOf(r) < idx || state.won ? 'done' : (r === state.room ? 'now' : '');
    return '<span class="step ' + cls + '">' + ROOM_NAMES[r] + '</span>';
  }).join('') + '<span class="step ' + (state.won ? 'done' : '') + '">Escape</span>';

  // Inventory
  const inv = [];
  inv.push('<span class="inv' + (state.sigils.includes('moon') ? ' have' : '') + '">🌙 Moon Sigil</span>');
  inv.push('<span class="inv' + (state.sigils.includes('pumpkin') ? ' have' : '') + '">🎃 Pumpkin Sigil</span>');
  inv.push('<span class="inv' + (state.bookFound ? ' have' : '') + '">📖 The Raven (recipe inside)</span>');
  $('inventory').innerHTML = inv.join('');

  // Journal (newest first)
  $('log').innerHTML = state.log.slice().reverse().map((l) => '<p>' + escapeHtml(l) + '</p>').join('') ||
    '<p>You push open the manor door. It slams shut behind you.</p>';

  // Room / end screens
  if (state.won) return renderEnd(true);
  if (state.lost) return renderEnd(false);
  renderRoom();
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cardHtml(card, extra, disabled) {
  return '<button class="card' + (extra || '') + '" data-id="' + card.id + '"' + (disabled ? ' disabled' : '') + '>' +
    '<span class="glyph">' + card.glyph + '</span>' + escapeHtml(card.name) +
    '<span class="sub">' + escapeHtml(card.sub) + '</span></button>';
}

function renderRoom() {
  const copy = ROOM_COPY[state.room];
  let body = '<h2>' + copy.title + '</h2><p class="flavor">' + copy.flavor + '</p>' +
    '<div class="clue">' + copy.clue + '</div>';

  if (state.room === 'foyer') {
    body += '<div class="grid">' + CANDLE_CARDS.map((c) =>
      cardHtml(c, state.candlesLit.includes(c.id) ? ' lit' : '', state.candlesLit.includes(c.id))
    ).join('') + '</div>';
    body += '<p style="color:var(--muted);font-size:14px;margin:14px 0 0;">Candles lit: ' + state.candlesLit.length + ' / 4</p>';
  } else if (state.room === 'library') {
    body += '<div class="grid">' + BOOK_CARDS.map((b) =>
      cardHtml(b, '', state.bookFound)).join('') + '</div>';
  } else if (state.room === 'kitchen') {
    body += '<div class="grid">' + INGREDIENT_CARDS.map((i) =>
      cardHtml(i, state.brew.includes(i.id) ? ' picked' : '')).join('') + '</div>';
    body += '<p style="color:var(--muted);font-size:14px;margin:14px 0 0;">Brew: ' +
      (state.brew.length ? state.brew.map((x) => INGREDIENT_NAMES[x]).join(' → ') : 'empty cauldron') + '</p>';
  } else if (state.room === 'attic') {
    body += '<div class="grid">' + SIGIL_CARDS.map((s) => {
      const disabled = (s.id !== 'bat' && !state.sigils.includes(s.id)) || state.sigilPresses.includes(s.id);
      return cardHtml(s, state.sigilPresses.includes(s.id) ? ' lit' : '', disabled);
    }).join('') + '</div>';
    body += '<p style="color:var(--muted);font-size:14px;margin:14px 0 0;">Gate: ' + state.sigilPresses.length + ' / 3 sigils pressed</p>';
  }

  $('room').innerHTML = body;
  $('room').querySelectorAll('.card').forEach((el) => {
    el.addEventListener('click', () => onCard(el.dataset.id));
  });
}

function renderEnd(won) {
  const s = score(state);
  let html;
  if (won) {
    const isBest = saveBest();
    html = '<div class="end"><div class="big">🎃</div><h2>You escaped!</h2>' +
      '<p>The gate swings open and cold night air rushes in. Dawn is still hours away, ' +
      'but you are out — and Hexwood Manor will have to find someone else to keep.</p>' +
      '<p class="score">Score: ' + s + ' &nbsp;•&nbsp; Time left: ' + formatTime(state.timeLeft) +
      ' &nbsp;•&nbsp; Moves: ' + state.moves + '</p>' +
      (isBest ? '<p>🏆 New best score!</p>' : '') +
      '<p><button class="primary" onclick="restart()">Play again</button></p></div>';
  } else {
    html = '<div class="end"><div class="big">👻</div><h2>Midnight strikes.</h2>' +
      '<p>The last candle gutters out. Somewhere above you, the ghost laughs — ' +
      'the manor keeps you for one more Halloween.</p>' +
      '<p><button class="primary" onclick="restart()">Try again</button></p></div>';
  }
  $('room').innerHTML = html;
}

function onCard(id) {
  Sounds.unlockAudio();
  let result;
  if (state.room === 'foyer') result = lightCandle(state, id);
  else if (state.room === 'library') result = chooseBook(state, id);
  else if (state.room === 'kitchen') result = addIngredient(state, id);
  else if (state.room === 'attic') result = pressSigil(state, id);
  else return;

  if (!result.ok) {
    if (result.error && result.error.includes('not in that room')) return;
    Sounds.wrong();
    if (result.scare) Sounds.scare();
  } else {
    if (result.unlocked || result.won) Sounds.unlock();
    else Sounds.click();
    if (result.won) Sounds.win();
  }
  render();
  if (state.lost) Sounds.lose();
}

function restart() {
  state = createGame();
  startClock();
  render();
}

function startClock() {
  if (timerId) clearInterval(timerId);
  if (thunderId) clearInterval(thunderId);
  timerId = setInterval(() => {
    tick(state, 1);
    render();
    if (state.won || state.lost) {
      clearInterval(timerId);
      clearInterval(thunderId);
      if (state.lost) Sounds.lose();
    }
  }, 1000);
  thunderId = setInterval(() => {
    if (!state.won && !state.lost && Math.random() < 0.6) Sounds.thunder();
  }, 30000);
}

$('mute-btn').addEventListener('click', () => {
  Sounds.unlockAudio();
  const m = Sounds.toggleMute();
  $('mute-btn').textContent = m ? '🔇 Sound: off' : '🔊 Sound: on';
});

$('restart-btn').addEventListener('click', restart);

// First paint
render();
startClock();
