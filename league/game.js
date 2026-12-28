{
// ---------- game data ----------
const REGIONS = {
  kanto:  {name: 'Kanto',  color: '#c62828', from: 1,   to: 151, legends: true,  row: 0},
  johto:  {name: 'Johto',  color: '#9a6200', from: 152, to: 251, legends: true,  row: 1},
  hoenn:  {name: 'Hoenn',  color: '#08714a', from: 252, to: 386, legends: false, row: 2},
  sinnoh: {name: 'Sinnoh', color: '#3d5c9f', from: 387, to: 493, legends: false, row: 3},
};
// To win, the six stats together must be higher than the boss's total.
const BOSSES = {
  kanto:  [['Charizard', 534, 0], ['Dragonite', 600, 1], ['Mewtwo', 680, 2]],
  johto:  [['Tyranitar', 600, 3], ['Lugia', 680, 4], ['Mega Tyranitar', 700, 5]],
  hoenn:  [['Metagross', 600, 6], ['Rayquaza', 680, 7], ['Mega Rayquaza', 780, 8]],
  sinnoh: [['Garchomp', 600, 9], ['Giratina', 680, 10], ['Arceus', 720, 11]],
};
const TYPE = {Rock: '#94602c', Water: '#1c6fc4', Electric: '#a17800', Grass: '#3a7d2c', Poison: '#8d3bb0', Psychic: '#c0397c', Fire: '#c9401c', Ground: '#8a6531', Ice: '#2a83a0', Fighting: '#a5382c', Ghost: '#65479c', Dragon: '#4a4cc9', Champion: '#3950b8', Flying: '#4d74b8', Bug: '#66801a', Normal: '#7a6b5e', Steel: '#557086', Dark: '#4f4257'};
const STAT = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
const mon = n => DEX[n - 1];
const bst = n => mon(n).slice(2).reduce((a, b) => a + b, 0);
const region = n => Object.keys(REGIONS).find(r => n >= REGIONS[r].from && n <= REGIONS[r].to);
// Sprite styles. A game only has the Pokémon known at the time, so newer ones use the next style that has them.
const STYLES = [['g1', 'Gen 1', 151], ['g2', 'Gen 2', 251], ['g3', 'Gen 3', 386], ['g4', 'Gen 4', 493], ['g5', 'Gen 5', 493], ['3d', '3D', 493]];
const styleFor = (n, want = save.style) => STYLES.slice(Math.max(0, STYLES.findIndex(x => x[0] === want))).find(x => x[2] >= n)[0];
const sheet = (n, want) => { const st = styleFor(n, want); return (st === '3d' ? '' : st + '/') + region(n) + '.webp'; };
const goalOf = (r, kind, i) => kind === 'league' ? TEAMS[r][i][2].reduce((a, n) => a + bst(n), 0) : BOSSES[r][i][1];

// ---------- saved progress, on this device ----------
const KEY = 'rdx-league'; // the rdx prefix puts it into Rambodex's save codes and "delete everything"
let save = {region: 'kanto', sound: true, style: '3d', rec: {}};
try { save = {...save, ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const recKey = (r, kind, i) => `${r}.${kind}.${i}`;
const rec = (r, kind, i) => save.rec[recKey(r, kind, i)] || {tries: 0, wins: 0, best: 0};

// ---------- drawing helpers ----------
const app = document.getElementById('app'), live = document.getElementById('live');
const $ = (s, el = app) => el.querySelector(s);
const cell = (i, cols, rows) => `${i % cols * 100 / (cols - 1)}% ${Math.floor(i / cols) * 100 / (rows - 1)}%`;
const monStyle = (n, want) => { const r = region(n); return `${styleFor(n, want) === '3d' ? '' : 'image-rendering:pixelated;'}background-image:url(${sheet(n, want)});background-size:1200% 1300%;background-position:${cell(n - REGIONS[r].from, 12, 13)}`; };
const trainer = (r, i) => `<span class="px" style="background-position:${cell(REGIONS[r].row * 13 + i, 13, 4)}"></span>`;
const prize = (r, i) => i < 8 ? `<span class="badge" style="background-image:url(badges.webp);background-size:800% 400%;background-position:${cell(REGIONS[r].row * 8 + i, 8, 4)}"></span>` : '<span class="medal"></span>';
const bossArt = ([name, , i]) => DEX.some(d => d[1] === name) && styleFor(DEX.find(d => d[1] === name)[0]) !== '3d' ? `<span class="boss" style="${monStyle(DEX.find(d => d[1] === name)[0])}"></span>` : `<span class="boss" style="background-image:url(bosses.webp);background-size:400% 300%;background-position:${cell(i, 4, 3)}"></span>`;
const poss = n => n + '’s';
const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  on: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>',
  off: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/></svg>',
};
const soundBtn = () => `<button class="icon" id="sound" aria-pressed="${save.sound}" aria-label="Sound">${save.sound ? ICON.on : ICON.off}</button>`;

// ---------- sound ----------
let ac;
const beep = (f, t = .06, when = 0, type = 'square', vol = .04) => {
  if (!save.sound) return;
  try {
    ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + when;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + t);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + t);
  } catch {}
};
const tune = notes => notes.forEach((f, i) => beep(f, .16, i * .11));

// ---------- home ----------
let game = null, timers = [];
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

function home() {
  clearTimers(); game = null;
  const r = save.region, R = REGIONS[r], T = TEAMS[r];
  document.documentElement.style.setProperty('--c', R.color);
  const won = T.map((_, i) => rec(r, 'league', i).wins > 0), n = won.filter(Boolean).length;
  const next = won.indexOf(false), h = next < 0 ? 12 : next, [name, type] = T[h];
  const face = {kanto: 25, johto: 249, hoenn: 384, sinnoh: 448}[r], styles = STYLES.filter(x => x[2] >= R.to), now = styleFor(R.to);
  const role = i => i < 8 ? `Gym ${i + 1}` : i < 12 ? 'Elite Four' : 'Champion';
  app.innerHTML = `<div class="home">
  <header class="bar"><a class="icon" id="home" href="../" aria-label="Rambodex start page">${ICON.back}</a><h1>Pokémon League</h1>${soundBtn()}</header>
  <nav class="tabs" aria-label="Region">${Object.keys(REGIONS).map(k => `<button id="tab-${k}" data-region="${k}" aria-pressed="${k === r}">${REGIONS[k].name}</button>`).join('')}</nav>
  <div class="cols"><div>
    <section class="hero">${trainer(r, h)}<div>
      <p>${next < 0 ? `${R.name} complete!` : role(h) + (type === 'Champion' ? '' : ', ' + type)}</p>
      <h2>${name}</h2><p>Goal <b>${goalOf(r, 'league', h)}</b></p>
      <button class="btn" id="play" data-kind="league" data-i="${h}">${next < 0 ? 'Rematch' : 'Battle'}</button></div></section>
    <p class="note">Six Pokémon spin. Keep one, and the rest spin again. When your six base stat totals add up to the goal, you win. Only ${R.name} Pokémon appear${R.legends ? ', legendaries included' : ', without legendaries'}.</p>
    <div class="sec look"><h2>Sprites</h2></div>
    <div class="styles" role="group" aria-label="Sprite generation" style="--n:${styles.length}">${styles.map(([id, label]) => `<button id="s-${id}" data-style="${id}" aria-pressed="${id === now}"><span class="mon" style="${monStyle(face, id)}"></span>${label}</button>`).join('')}</div>
  </div><div>
    <div class="sec"><h2>${R.name} League</h2><p>${n} of 13 beaten</p></div>
    <div class="grid">${T.map(([nm, ty], i) => `<button class="tr${won[i] ? ' won' : ''}" id="t${i}" data-kind="league" data-i="${i}" style="--t:${TYPE[ty]}" aria-label="${nm}, goal ${goalOf(r, 'league', i)}${won[i] ? ', beaten' : ''}"><span class="top">${trainer(r, i)}${prize(r, i)}</span><span class="nm">${nm}<b>${goalOf(r, 'league', i)}</b></span></button>`).join('')}</div>
  </div><div>
    <div class="sec"><h2>Beat the total</h2></div>
    <div class="bosses">${BOSSES[r].map(([nm, g, a], i) => `<button class="bs${rec(r, 'boss', i).wins ? ' won' : ''}" id="b${i}" data-kind="boss" data-i="${i}"><span class="top">${bossArt([nm, g, a])}</span><span class="nm">${nm}<b>${g}</b></span></button>`).join('')}</div>
    <p class="note">Every card is one stat: HP, Attack, Defense and so on. Build one Pokémon from six and beat the boss’s total. Any ${R.name} Pokémon can appear here.</p>
  </div></div>
  <footer><p>Progress is saved on this device. Fan-made game, not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company. <a href="../quiz/#legal">Legal notice</a> · <a href="../quiz/#privacy">Privacy</a></p><button id="reset">Reset my progress</button></footer></div>`;
}

// ---------- battle ----------
const pool = g => {
  const R = REGIONS[g.r], kept = g.cards.filter(c => c.kept).map(c => c.n), out = [];
  for (let n = R.from; n <= R.to; n++) if (!kept.includes(n) && (g.kind === 'boss' || R.legends || !LEGENDS.includes(n))) out.push(n);
  return out;
};
const draw = (list, k) => { const a = [...list], out = []; while (k--) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; };
const value = (g, c, i) => g.kind === 'league' ? bst(c.n) : mon(c.n)[2 + i];

function start(kind, i) {
  clearTimers();
  const r = save.region;
  game = {r, kind, i, goal: goalOf(r, kind, i), total: 0, round: 1, done: null, counted: false, tries: rec(r, kind, i).tries + 1, cards: Array.from({length: 6}, () => ({n: REGIONS[r].from, kept: false, spin: true}))};
  fight();
  // wait for the picture sheet, so nothing spins empty
  const im = new Image(); let gone = false; const go = () => { if (!gone && game) { gone = true; spin(); } };
  im.onload = im.onerror = go; im.src = sheet(REGIONS[r].to);
}

function fight() {
  const g = game, league = g.kind === 'league', foe = league ? TEAMS[g.r][g.i] : BOSSES[g.r][g.i];
  document.documentElement.style.setProperty('--c', league ? TYPE[foe[1]] : REGIONS[g.r].color);
  app.innerHTML = `<div class="fight">
  <header class="bar"><button class="icon" id="back" aria-label="Back to all trainers">${ICON.back}</button><p id="round"></p>${soundBtn()}</header>
  <section class="foe">${league ? trainer(g.r, g.i) : bossArt(foe)}<section><h2>${league ? poss(foe[0]) + ' team' : foe[0]}<small>Try ${g.tries}</small></h2>
  ${league ? `<div class="minis">${foe[2].map(n => `<span class="mon" role="img" aria-label="${mon(n)[1]}" style="${monStyle(n)}"></span>`).join('')}</div>` : '<p>Beat its total with one stat from each Pokémon.</p>'}</section></section>
  <div class="arena"><div class="cards">${g.cards.map((c, k) => `<button class="card" id="c${k}" data-card="${k}">${league ? '' : `<span class="slot">${STAT[k]}</span>`}<span class="art"><span class="mon"></span></span><span class="nm"></span></button>`).join('')}</div></div>
  <section class="score"><div class="nums"><p><span>You</span><b class="big" id="you"></b></p><p><span>${league ? 'Goal' : 'Beat'}</span><b class="big gold">${g.goal}</b></p></div>
  <div class="track"><i></i></div><p class="say" id="say"></p><div class="acts" hidden></div></section></div>`;
  window.scrollTo(0, 0);
  paint();
}

function paintCard(k) {
  const g = game, c = g.cards[k], el = $('#c' + k);
  el.classList.toggle('spin', c.spin); el.classList.toggle('kept', c.kept);
  $('.mon', el).style.cssText = monStyle(c.n);
  const v = c.kept ? value(g, c, k) : 0;
  $('.nm', el).innerHTML = c.spin ? '&nbsp;' : `<span>${mon(c.n)[1]}</span>${c.kept ? `<b>${v}</b>` : ''}`;
  el.setAttribute('aria-label', c.spin ? 'Spinning' : (g.kind === 'boss' ? STAT[k] + ': ' : '') + mon(c.n)[1] + (c.kept ? `, kept, ${v}` : ', keep this one'));
  el.setAttribute('aria-disabled', c.kept || c.spin || !!g.done);
}

function paint() {
  const g = game, left = g.cards.filter(c => !c.kept).length;
  g.cards.forEach((_, k) => paintCard(k));
  $('#you').textContent = g.total;
  $('#round').textContent = g.done ? 'Result' : `Pick ${Math.min(6, 7 - left)} of 6`;
  const tr = $('.track'); tr.firstElementChild.style.width = Math.min(100, g.total / g.goal * 100) + '%';
  tr.className = 'track ' + (g.done || '');
  const need = g.goal - g.total + (g.kind === 'boss' ? 1 : 0), say = $('#say');
  if (g.done) {
    const d = Math.abs(g.total - g.goal);
    say.textContent = g.done === 'win' ? (d ? `You did it, ${d} over ${g.kind === 'league' ? 'the goal' : 'the boss'}.` : 'You did it, exactly on the goal!') : d ? `${d <= (g.kind === 'league' ? 60 : 25) ? 'So close! ' : ''}${d} short.` : 'A tie. You needed one more point!';
    const acts = $('.acts'); acts.hidden = false;
    const next = g.done === 'win' && g.kind === 'league' && g.i < 12 ? g.i + 1 : null;
    acts.innerHTML = next !== null ? `<button class="btn" id="next" data-kind="league" data-i="${next}">Next: ${TEAMS[g.r][next][0]}</button><button class="btn alt" id="back2">All trainers</button>` : `<button class="btn" id="again" data-kind="${g.kind}" data-i="${g.i}">Try again</button><button class="btn alt" id="back2">All trainers</button>`;
    if (g.done === 'win' && !$('.prize')) { $('.arena').insertAdjacentHTML('beforeend', `<div class="prize">${g.kind === 'league' ? prize(g.r, g.i) : '<span class="medal"></span>'}<h2>Victory!</h2></div>`); later(() => $('.prize')?.remove(), 2600); } // then show the winning team again
  } else if (g.total >= g.goal + (g.kind === 'boss' ? 1 : 0)) say.textContent = 'Goal reached! Finish your team.';
  else if (left === 6) say.textContent = g.kind === 'league' ? 'Keep one. The others spin again.' : 'Keep one in its stat. The others spin again.';
  else say.textContent = `${need} to go, about ${Math.ceil(need / left)} per pick.`;
}

function spin() {
  const g = game, open = g.cards.map((c, k) => k).filter(k => !g.cards[k].kept), list = pool(g), land = draw(list, open.length);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  open.forEach((k, j) => {
    const c = g.cards[k]; c.spin = true; c.target = land[j]; $('#c' + k).classList.remove('land', 'new');
    const stop = calm ? 250 : 1000 + j * 150, t0 = Date.now();
    const tick = () => {
      if (game !== g) return;
      if (Date.now() - t0 >= stop) {
        c.spin = false; c.n = c.target; paintCard(k); $('#c' + k).classList.add('land'); beep(300 + j * 40, .05);
        if (!g.cards.some(x => x.spin)) {
          live.textContent = open.map(q => (g.kind === 'boss' ? STAT[q] + ' ' : '') + mon(g.cards[q].n)[1]).join(', ');
          if (open.length === 1) later(() => { if (game === g) keep(open[0]); }, calm ? 200 : 650);
        }
        return;
      }
      if (!calm) c.n = list[Math.floor(Math.random() * list.length)];
      paintCard(k); later(tick, 75);
    };
    tick();
  });
}

function keep(k) {
  const g = game, c = g.cards[k];
  if (g.done || c.kept || g.cards.some(x => x.spin)) return;
  c.kept = true; g.total += value(g, c, k);
  if (!g.counted) { g.counted = true; const q = rec(g.r, g.kind, g.i); save.rec[recKey(g.r, g.kind, g.i)] = {...q, tries: q.tries + 1}; store(); }
  $('#c' + k).classList.add('new'); beep(660, .08); beep(880, .1, .07);
  if (g.cards.every(x => x.kept)) {
    g.done = (g.kind === 'league' ? g.total >= g.goal : g.total > g.goal) ? 'win' : 'lose';
    const q = rec(g.r, g.kind, g.i);
    save.rec[recKey(g.r, g.kind, g.i)] = {...q, wins: q.wins + (g.done === 'win'), best: Math.max(q.best, g.total)}; store();
    tune(g.done === 'win' ? [523, 659, 784, 1047, 784, 1047] : [392, 330, 262]);
    paint(); live.textContent = `${g.done === 'win' ? 'Victory' : 'Not enough'}. ${g.total} of ${g.goal}.`;
  } else { paint(); spin(); }
}

// ---------- input ----------
let resetArmed = 0;
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.card) return keep(+b.dataset.card);
  if (b.dataset.kind) return start(b.dataset.kind, +b.dataset.i);
  if (b.dataset.region) { save.region = b.dataset.region; store(); home(); $('#tab-' + save.region).focus({preventScroll: true}); return; }
  if (b.dataset.style) { save.style = b.dataset.style; store(); home(); $('#s-' + save.style).focus({preventScroll: true}); return; }
  if (b.id === 'back' || b.id === 'back2') return home();
  if (b.id === 'sound') { save.sound = !save.sound; store(); b.outerHTML = soundBtn(); $('#sound').focus({preventScroll: true}); beep(660); return; }
  if (b.id === 'reset') {
    if (Date.now() - resetArmed < 5000) { save.rec = {}; store(); resetArmed = 0; home(); window.scrollTo(0, 0); }
    else { resetArmed = Date.now(); b.textContent = 'Tap again to delete everything'; }
  }
});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !game) return;
  if (e.key >= '1' && e.key <= '6') keep(+e.key - 1);
  if (e.key === 'Escape') home();
});

// ---------- start ----------
home();
}
