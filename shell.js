// The top bar, the settings, the help button and the trainer card: the same on every page.
// A page can set RBX.on.<name> to answer in place; without it, the shell links to the page that can.
const RBX = (() => {
  const root = new URL('.', document.currentScript.src).pathname, here = location.pathname.slice(root.length);
  const up = /^(league|quiz)\//.test(here) ? '../' : '';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const on = {};
  const TXT = {
    en: {home: 'Rambodex start page', card: 'Trainer card', how: 'How to play', settings: 'Settings', close: 'Close', league: 'Pokémon League', quiz: 'Daily quizzes',
      lang: 'Language', look: 'Look', light: 'Light', dark: 'Dark', sound: 'Sound', on: 'On', off: 'Off', sprites: 'Pokémon sprites in the League', spritesTxt: 'Pokémon that are too new for a style use the next one that has them.', more: 'Quiz difficulty, hints and your data',
      streak: 'Streak', today: 'Today', badges: 'Badges', dex: 'Pokédex', trainers: 'Trainers', bosses: 'Bosses', wins: 'Daily wins', shinies: 'Shinies', gym: (r, n) => `${r}: ${n} of 8 gym badges`, toLeague: 'Play the League', toQuiz: 'Play the quizzes',
      howLeague: 'Pick a gym leader. Six Pokémon spin, you keep one, and the rest spin again until you have a team of six. Reach the goal to win the badge.', howQuiz: 'Guess the Pokémon of the day in 7 modes. Every guess gives you new clues. New puzzles come at midnight.'},
    de: {home: 'Rambodex-Startseite', card: 'Trainerpass', how: 'So geht’s', settings: 'Einstellungen', close: 'Schließen', league: 'Pokémon-Liga', quiz: 'Tägliche Rätsel',
      lang: 'Sprache', look: 'Aussehen', light: 'Hell', dark: 'Dunkel', sound: 'Ton', on: 'An', off: 'Aus', sprites: 'Pokémon-Sprites in der Liga', spritesTxt: 'Pokémon, die für einen Stil zu neu sind, nehmen den nächsten passenden.', more: 'Rätsel-Schwierigkeit, Hinweise und deine Daten',
      streak: 'Serie', today: 'Heute', badges: 'Abzeichen', dex: 'Pokédex', trainers: 'Trainer', bosses: 'Bosse', wins: 'Tagessiege', shinies: 'Shinys', gym: (r, n) => `${r}: ${n} von 8 Orden`, toLeague: 'Zur Liga', toQuiz: 'Zu den Rätseln',
      howLeague: 'Such dir einen Arenaleiter aus. Sechs Pokémon drehen sich, du behältst eins, und der Rest dreht sich neu, bis dein Team aus sechs steht. Erreiche das Ziel und hol dir den Orden.', howQuiz: 'Errate das Pokémon des Tages in 7 Modi. Jeder Tipp gibt dir neue Hinweise. Neue Rätsel gibt es um Mitternacht.'},
  };
  let lang = get('pkdl-lang') || ((navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en');
  if (!TXT[lang]) lang = 'en';
  const t = () => TXT[lang];
  const LEAGUE = 'rdx-league';
  // The League and the quizzes used to have a sound switch each. Now there is one, and "off" in the League stays off.
  if (get('rdx-sound') === null) set('rdx-sound', read(LEAGUE, {}).sound === false ? '0' : '1');
  const theme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  { const saved = get('pkdl-theme'); if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved; }

  const ICON = {
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.5c0 3.5 1.5 5 4 5M17 6h3.500c0 3.500-1.500 5-4 5M12 14v4M8 20.500h8"/></svg>',
    set: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.200"/><path d="M12 2.800l1 2.800 2.300 1 2.700-1.300 1.700 1.700L18.400 9.700l1 2.300 2.800 1v0l-2.800 1-1 2.300 1.300 2.700-1.700 1.700-2.700-1.300-2.300 1-1 2.800-1-2.800-2.300-1-2.700 1.300-1.700-1.700 1.300-2.700-1-2.300-2.800-1 2.800-1 1-2.300L4.300 7 6 5.300l2.700 1.300 2.300-1z"/></svg>',
    how: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8.500a4 4 0 1 1 5.800 3.600c-1.300.7-1.800 1.300-1.800 2.900M12 19.500v.1" stroke-width="2.800"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  // ---------- the bar ----------
  const buttons = () => `<div class="rb-btns"><button type="button" id="rbCard" aria-label="${t().card}">${ICON.card}</button><button type="button" id="how" aria-label="${t().how}">${ICON.how}</button><button type="button" id="rbSet" aria-label="${t().settings}">${ICON.set}</button></div>`;
  const brand = sub => `<h1 class="brand"><a href="${up || './'}" aria-label="${t().home}"><span class="lens" aria-hidden="true"></span><span>RAMBODEX${sub ? `<small>${t()[sub]}</small>` : ''}</span></a></h1>`;
  const bar = sub => brand(sub) + buttons();
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.rb-btns button'); if (!b) return;
    if (b.id === 'rbCard') openCard(); else if (b.id === 'rbSet') openSettings(); else (on.how || openHow)();
  });

  // ---------- windows ----------
  let now = null;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function shut(d = now?.d) {
    if (!d || d.classList.contains('bye')) return;
    if (calm()) return d.close();
    d.classList.add('bye'); setTimeout(() => d.close(), 170);
  }
  function open(id, title, fill, opener) {
    if (now) { if (now.id === id && !now.d.classList.contains('bye')) return; now.d.close(); }
    const d = document.createElement('dialog'); d.className = 'rb-dlg'; d.id = 'rb-' + id; d.setAttribute('aria-labelledby', 'rbT');
    const me = now = {id, d, paint() { d.innerHTML = `<div class="rb-top"><h2 id="rbT">${title()}</h2><button type="button" class="rb-x" aria-label="${t().close}">${ICON.close}</button></div><div class="rb-in"></div>`; fill(d.querySelector('.rb-in')); }};
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.rb-x')) shut(d); });
    d.addEventListener('cancel', e => { e.preventDefault(); shut(d); });
    d.addEventListener('close', () => { on.leave?.(d); d.remove(); if (now === me) now = null; if (!document.querySelector('dialog[open]') && document.activeElement === document.body) document.getElementById(opener)?.focus({preventScroll: true}); });
    me.paint(); document.body.append(d); d.showModal(); d.querySelector('.rb-x').focus({preventScroll: true}); d.scrollTop = 0;
  }
  // A link to another page, or a button when this page can do it itself.
  const go = (name, href, cls, inner) => on[name] ? `<button type="button" class="${cls}" data-go="${name}">${inner}</button>` : href ? `<a class="${cls}" href="${up + href}">${inner}</a>` : `<div class="${cls}">${inner}</div>`;
  const wire = box => box.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { const f = on[b.dataset.go]; shut(); f(); } });

  // ---------- settings ----------
  const STYLES = [['g1', 'Gen 1'], ['g2', 'Gen 2'], ['g3', 'Gen 3'], ['g4', 'Gen 4'], ['g5', 'Gen 5'], ['3d', '3D']];
  const change = (k, v) => {
    if (k === 'lang') { lang = v; set('pkdl-lang', v); document.documentElement.lang = v; }
    if (k === 'theme') { document.documentElement.dataset.theme = v; set('pkdl-theme', v); }
    if (k === 'sound') set('rdx-sound', v);
    if (k === 'style') set(LEAGUE, JSON.stringify({...read(LEAGUE, {}), style: v}));
    on.change?.(k, v);
  };
  const seg = (k, label, list, val) => `<div class="rb-row"><span id="rb-l-${k}">${label}</span><div class="rb-seg" role="group" aria-labelledby="rb-l-${k}">${list.map(([v, x, more = '']) => `<button type="button" data-set="${k}" data-v="${v}" aria-pressed="${v === val}"${more}>${x}</button>`).join('')}</div></div>`;
  function openSettings() {
    open('settings', () => t().settings, box => {
      const L = t(), style = read(LEAGUE, {}).style || '3d';
      box.innerHTML = seg('lang', L.lang, [['en', 'English', ' lang="en"'], ['de', 'Deutsch', ' lang="de"']], lang)
        + seg('theme', L.look, [['light', L.light], ['dark', L.dark]], theme())
        + seg('sound', L.sound, [['1', L.on], ['0', L.off]], get('rdx-sound') || '1')
        + `<h3 id="rb-l-style">${L.sprites}</h3><div class="rb-styles" role="group" aria-labelledby="rb-l-style">${STYLES.map(([v, x], i) => `<button type="button" data-set="style" data-v="${v}" aria-pressed="${v === style}"><i style="background-position:${i * 20}% 0"></i>${x}</button>`).join('')}</div><p style="margin-top:8px">${L.spritesTxt}</p>`
        + (on.settings ? '' : `<a class="rb-go alt" href="${up}quiz/#settings">${L.more}</a>`);
      on.settings?.(box);
      box.onclick = e => {
        const b = e.target.closest('[data-set]'); if (!b) return;
        const {set: k, v} = b.dataset; change(k, v);
        if (k === 'lang') { on.leave?.(now.d); now.paint(); now.d.querySelector(`[data-set=lang][data-v=${v}]`).focus({preventScroll: true}); }
        else box.querySelectorAll(`[data-set=${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
      };
    }, 'rbSet');
  }

  // ---------- trainer card ----------
  const day = back => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const quizStats = () => {
    const tier = get('rdx-tier'), end = tier === 'poke' || tier === 'ultra' ? '-' + tier : '', all = ['pkdl-stats', 'rdx-sil', 'rdx-hilo', 'rdx-entry', 'rdx-stats', 'rdx-ability', 'rdx-dex'].map(k => read(k + end, {}) || {});
    const caught = Object.keys(read('rdx-caught', {})).length;
    return {today: all.filter(s => s.last === day(0)).length, streak: Math.max(0, ...all.filter(s => s.last === day(0) || s.last === day(1)).map(s => s.streak || 0)), badges: Object.keys(read('rdx-badges', {})).length, dex: caught ? +get('rdx-caught-n') || caught : 0};
  };
  const leagueStats = () => {
    const s = read(LEAGUE, {}), won = Object.keys(s.rec || {}).filter(k => s.rec[k].wins > 0), d = s.daily;
    const regions = ['kanto', 'johto', 'hoenn', 'sinnoh'].map(r => ({r, name: r[0].toUpperCase() + r.slice(1), won: new Set(won.filter(k => k.startsWith(r + '.league.')).map(k => +k.split('.')[2]))}));
    return {regions, trainers: regions.reduce((a, x) => a + x.won.size, 0), bosses: won.filter(k => k.includes('.boss.')).length, wins: (s.days || 0) + (d?.done === 'win' && !d.counted ? 1 : 0), shinies: Object.keys(s.shiny || {}).length};
  };
  function openCard() {
    open('card', () => t().card, box => {
      const L = t(), q = quizStats(), s = leagueStats(), tile = (n, x) => `<b>${n}</b>${x}`;
      box.innerHTML = `<h3>${L.league}</h3>${s.regions.map((x, row) => { const n = [...x.won].filter(i => i < 8).length; return `<div class="rb-reg">${x.name}<span role="img" aria-label="${L.gym(x.name, n)}">${Array.from({length: 8}, (_, i) => `<i${x.won.has(i) ? '' : ' class="no"'} style="background-position:${i * 100 / 7}% ${row * 100 / 3}%"></i>`).join('')}</span><em>${x.won.size}/13</em></div>`; }).join('')}
        <div class="rb-tiles"><div class="rb-tile">${tile(s.trainers + '/52', L.trainers)}</div><div class="rb-tile">${tile(s.bosses, L.bosses)}</div><div class="rb-tile">${tile(s.wins, L.wins)}</div>${go('shinies', 'league/#shinies', 'rb-tile', tile(s.shinies, L.shinies))}</div>
        ${here.startsWith('league/') ? '' : `<a class="rb-go" href="${up}league/">${L.toLeague}</a>`}
        <h3>${L.quiz}</h3><div class="rb-tiles"><div class="rb-tile">${tile(q.streak, L.streak)}</div><div class="rb-tile">${tile(q.today + '/7', L.today)}</div>${go('badges', 'quiz/#badges', 'rb-tile', tile(q.badges, L.badges))}${go('dex', 'quiz/#pokedex', 'rb-tile', tile(q.dex, L.dex))}</div>
        ${here.startsWith('quiz/') ? '' : `<a class="rb-go" href="${up}quiz/">${L.toQuiz}</a>`}`;
      wire(box);
    }, 'rbCard');
  }

  // ---------- help on the start page ----------
  function openHow() {
    open('how', () => t().how, box => { const L = t(); box.innerHTML = `<h3>${L.league}</h3><p>${L.howLeague}</p><a class="rb-go" href="${up}league/">${L.toLeague}</a><h3>${L.quiz}</h3><p>${L.howQuiz}</p><a class="rb-go" href="${up}quiz/">${L.toQuiz}</a>`; }, 'how');
  }

  return {on, bar, openSettings, openCard, close: () => shut(), get open() { return now && !now.d.classList.contains('bye') ? now.id : ''; }, get lang() { return lang; }, get sound() { return get('rdx-sound') !== '0'; }, setSound: v => set('rdx-sound', v ? '1' : '0')};
})();
