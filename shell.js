// The top bar, the settings, the help button and the trainer card: the same on every page.
// Everything opens in one window with a back button, so a player never loses the page they are on.
// RBX.on.change(name, value) tells the page about a new setting; RBX.on.how and RBX.on.region answer in place.
const RBX = (() => {
  const root = new URL('.', document.currentScript.src).pathname, here = location.pathname.slice(root.length);
  const up = /^(league|total|zero|quiz)\//.test(here) ? '../' : '';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const on = {};
  const TXT = {
    en: {home: 'Rambodex start page', card: 'Trainer card', how: 'How to play', settings: 'Settings', close: 'Close', league: 'Road to Glory', total: 'From Hero', zero: 'To Zero', quiz: 'Daily quizzes',
      tasks: 'Today’s tasks', tasksTxt: 'Three small tasks a day. New ones come at midnight.', taskDone: 'Task done!', taskOpen: n => `${n} of 3 done`, tasksDone: 'All 3 tasks done!', taskRow: n => `All tasks done ${n} days in a row`, taskBest: n => n === 1 ? 'All tasks done on 1 day so far' : `All tasks done on ${n} days so far`,
      task: {type: x => `Win a battle with a ${x} Pokémon on your team.`, two: 'Beat 2 trainers.', region: x => `Beat a trainer in ${x}.`, daily: 'Play today’s daily challenge.', foe: x => `Beat ${x}.`, stat: x => `Finish a battle with 100 or more on your ${x} card.`, mode: x => `Solve “${x}”.`, any: 'Solve any 2 quizzes.', run: 'Get 5 in a row in “Higher or Lower”.'},
      lang: 'Language', look: 'Look', light: 'Light', dark: 'Dark', sound: 'Sound', on: 'On', off: 'Off', sprites: 'Pokémon sprites in the battles', spritesTxt: 'Pokémon that are too new for a style use the next one that has them.', samsung: '<b>Do the colors look too dark?</b> That is the dark mode of Samsung’s browser. Open the browser’s menu (three dots or lines) and tap “Light sites”, the entry with the sun.', samsungHere: 'Then pick Light or Dark here.', samsungHome: 'Then pick Light or Dark in the Rambodex settings.', gotIt: 'Got it',
      install: 'Install the app', installSub: 'Free, opens in full screen', installed: 'Installed! Open Rambodex from your home screen.', steps: {
        ios: ['Tap Share, the square with the arrow. If you don’t see it, tap the three dots first.', 'Scroll down and tap “Add to Home Screen”.', 'Tap “Add”.'],
        samsung: ['Open the browser’s menu (three dots or lines).', 'Tap “Add page to”.', 'Tap “Home screen” and confirm.'],
        other: ['Open the browser’s menu (three dots).', 'Tap “Install app” or “Add to Home screen”.', 'Confirm with “Install” or “Add”.'],
        inapp: ['Tap the three dots at the top of the screen.', 'Tap “Open in browser” or “Open in external browser”.', 'Tap “Install the app” there again.']},
      inappTxt: 'You are in the built-in browser of another app, like TikTok or Instagram. It can’t install apps, so open Rambodex in your normal browser first.', copyLink: 'Copy the link instead', linkCopied: 'Copied. Now paste it into your browser.', linkManual: 'Type rambodex.com into your browser.',
      bring: 'Bring your progress', bringIos: 'On the iPhone the app starts with empty progress. Copy your save code here, then load it in the app: Settings, Your data.', bringInapp: 'Your progress stays in this browser. Copy your save code here, then load it in your normal browser: Settings, Your data.', back: 'Back', quizset: 'Quiz settings', quizsetSub: 'Difficulty, hints, timer and more', data: 'Your data', dataSub: 'Move to another phone, or delete', loading: 'Loading…', failed: 'That did not load. Check your connection and try again.',
      tier: 'Difficulty', tiers: {poke: ['Poké Ball', 'Beginner. Hints after 3 wrong guesses, 15 tries in Dex Number.'], great: ['Great Ball', 'Standard. Optional hints after 5 wrong guesses, 10 tries in Dex Number.'], ultra: ['Ultra Ball', 'Expert. No hints and no name list, so type the full name. 8 guesses, stat numbers hidden.']}, own: 'Each ball keeps its own streaks and stats.',
      hints: 'Hint button', noHints: 'Hint button (not in Ultra Ball)', timer: 'Timer', vib: 'Vibration', cb: 'Colour-blind friendly colours', stream: 'Stream mode: bigger, answers hidden, chat timer',
      move: 'Move to another phone', move1: 'On this phone: copy your save code and send it to yourself.', copy: 'Copy save code', copied: 'Copied. Now send it to yourself.', manual: 'Copy the code above.', move2: 'On the new phone: paste the code here. It replaces the progress there.', paste: 'Paste your save code', load: 'Load save code', sure: 'Tap again to replace the progress on this phone', bad: 'That code doesn’t look right. Copy the whole code and try again.', loaded: 'Progress loaded!',
      del: 'Delete', delQuiz: 'Delete quiz progress', delLeague: 'Delete progress in the battles', delAll: 'Delete everything', delSure: 'Tap again to delete', deleted: 'Deleted.',
      colors: 'Card color', colorsTxt: 'Reach milestones in the battles and the quizzes to unlock colors. Keep going, and a card gets a silver and then a gold picture. Tap a card to use it.', unlocked: (a, b) => `${a} of ${b} unlocked`, newOne: 'New', newColor: n => `New card color: ${n}`, newLevel: (n, l) => `${n} is now ${l}`, levels: ['Bronze', 'Silver', 'Gold'], forLevel: 'For', special: 'Special',
      all: 'All', won: 'Earned', open: 'Missing', earned: d => `Earned ${d}`, noBadge: 'No badges yet. Solve a quiz to earn your first one.', allBadges: 'You have every badge!',
      caught: (a, b) => `${a} of ${b} caught`, dexTxt: 'Pokémon you guess in the quizzes or win a battle with land here.', gen: 'Gen', found: (a, b) => `${a} of ${b} found`, noShiny: 'No shiny yet. Any Pokémon that spins in a battle can be one, with a chance of 1 in 4096.', unknown: 'not found yet',
      streak: 'Streak', today: 'Today', badges: 'Badges', dex: 'Pokédex', trainers: 'Trainers', bosses: 'Bosses', wins: 'Daily wins', shinies: 'Shinies', gym: (r, n) => `${r}: ${n} of 8 gym badges`, toLeague: 'Play Road to Glory', toTotal: 'Play From Hero', toZero: 'Play To Zero', toQuiz: 'Play the quizzes',
      howTotal: 'Each card counts for one stat. Build one Pokémon from six and beat the boss’s total. There is a daily challenge with 3 hearts, and you can take on any Pokémon you like.',
      howZero: 'From Hero upside down: build the weakest Pokémon you can. Stay below Caterpie and the weakest Pokémon of the other regions. This is the hardest one.',
      howLeague: 'Pick a gym leader. Six Pokémon spin, you keep one, and the rest spin again until you have a team of six. Reach the goal to win the badge.', howQuiz: 'Guess the Pokémon of the day in 7 modes. Every guess gives you new clues. New puzzles come at midnight.'},
    de: {home: 'Rambodex-Startseite', card: 'Trainerpass', how: 'So geht’s', settings: 'Einstellungen', close: 'Schließen', league: 'Road to Glory', total: 'From Hero', zero: 'To Zero', quiz: 'Tägliche Rätsel',
      tasks: 'Aufgaben heute', tasksTxt: 'Drei kleine Aufgaben am Tag. Um Mitternacht kommen neue.', taskDone: 'Aufgabe geschafft!', taskOpen: n => `${n} von 3 geschafft`, tasksDone: 'Alle 3 Aufgaben geschafft!', taskRow: n => `Alle Aufgaben geschafft: ${n} Tage in Folge`, taskBest: n => n === 1 ? 'Bisher an 1 Tag alle Aufgaben geschafft' : `Bisher an ${n} Tagen alle Aufgaben geschafft`,
      task: {type: x => `Gewinne einen Kampf mit einem ${x}-Pokémon im Team.`, two: 'Besiege 2 Trainer.', region: x => `Besiege einen Trainer in ${x}.`, daily: 'Spiel die Challenge des Tages.', foe: x => `Besiege ${x}.`, stat: x => `Beende einen Kampf mit 100 oder mehr auf der Karte „${x}“.`, mode: x => `Löse „${x}“.`, any: 'Löse 2 beliebige Rätsel.', run: 'Schaff 5 in Folge bei „Höher oder Tiefer“.'},
      lang: 'Sprache', look: 'Aussehen', light: 'Hell', dark: 'Dunkel', sound: 'Ton', on: 'An', off: 'Aus', sprites: 'Pokémon-Sprites in den Kämpfen', spritesTxt: 'Pokémon, die für einen Stil zu neu sind, nehmen den nächsten passenden.', samsung: '<b>Sind die Farben zu dunkel?</b> Das macht der Dunkelmodus vom Samsung-Browser. Öffne das Menü vom Browser (drei Punkte oder Striche) und tippe auf „Helle Seiten“, den Eintrag mit der Sonne.', samsungHere: 'Danach kannst du hier Hell oder Dunkel wählen.', samsungHome: 'Danach kannst du in den Rambodex-Einstellungen Hell oder Dunkel wählen.', gotIt: 'Alles klar',
      install: 'App installieren', installSub: 'Gratis, mit Vollbild', installed: 'Installiert! Öffne Rambodex über deinen Startbildschirm.', steps: {
        ios: ['Tippe auf Teilen, das Quadrat mit dem Pfeil. Wenn du es nicht siehst, tippe zuerst auf die drei Punkte.', 'Scrolle nach unten und tippe auf „Zum Home-Bildschirm“.', 'Tippe auf „Hinzufügen“.'],
        samsung: ['Öffne das Menü vom Browser (drei Punkte oder Striche).', 'Tippe auf „Seite hinzufügen zu“.', 'Tippe auf „Startbildschirm“ und bestätige.'],
        other: ['Öffne das Menü vom Browser (drei Punkte).', 'Tippe auf „App installieren“ oder „Zum Startbildschirm hinzufügen“.', 'Bestätige mit „Installieren“ oder „Hinzufügen“.'],
        inapp: ['Tippe oben auf die drei Punkte.', 'Tippe auf „Im Browser öffnen“ oder „Im externen Browser öffnen“.', 'Tippe dort nochmal auf „App installieren“.']},
      inappTxt: 'Du bist im eingebauten Browser einer anderen App, zum Beispiel TikTok oder Instagram. Er kann keine Apps installieren. Öffne Rambodex deshalb zuerst in deinem normalen Browser.', copyLink: 'Stattdessen Link kopieren', linkCopied: 'Kopiert. Füge ihn jetzt in deinen Browser ein.', linkManual: 'Gib rambodex.com in deinen Browser ein.',
      bring: 'Fortschritt mitnehmen', bringIos: 'Auf dem iPhone startet die App ohne deinen Fortschritt. Kopiere hier deinen Speichercode und lade ihn dann in der App: Einstellungen, Deine Daten.', bringInapp: 'Dein Fortschritt bleibt in diesem Browser. Kopiere hier deinen Speichercode und lade ihn dann in deinem normalen Browser: Einstellungen, Deine Daten.', back: 'Zurück', quizset: 'Rätsel-Einstellungen', quizsetSub: 'Schwierigkeit, Hinweise, Timer und mehr', data: 'Deine Daten', dataSub: 'Auf ein anderes Handy übertragen oder löschen', loading: 'Lädt…', failed: 'Das konnte nicht geladen werden. Prüf deine Verbindung und versuch es nochmal.',
      tier: 'Schwierigkeit', tiers: {poke: ['Pokéball', 'Einsteiger. Hinweise ab 3 falschen Tipps, 15 Versuche bei Pokédex-Nummer.'], great: ['Superball', 'Standard. Hinweise optional ab 5 falschen Tipps, 10 Versuche bei Pokédex-Nummer.'], ultra: ['Hyperball', 'Profi. Keine Hinweise und keine Namensliste, gib also den vollen Namen ein. 8 Tipps, Statuswerte ohne Zahlen.']}, own: 'Jeder Ball hat eigene Serien und Statistiken.',
      hints: 'Hinweis-Knopf', noHints: 'Hinweis-Knopf (nicht im Hyperball)', timer: 'Timer', vib: 'Vibration', cb: 'Farbenblind-freundliche Farben', stream: 'Streamer-Modus: größer, Lösung verdeckt, Chat-Timer',
      move: 'Auf ein anderes Handy übertragen', move1: 'Auf diesem Handy: Kopiere deinen Speichercode und schick ihn dir selbst.', copy: 'Speichercode kopieren', copied: 'Kopiert. Schick ihn dir jetzt selbst.', manual: 'Kopiere den Code oben.', move2: 'Auf dem neuen Handy: Füge den Code hier ein. Er ersetzt den Fortschritt dort.', paste: 'Speichercode einfügen', load: 'Speichercode laden', sure: 'Nochmal tippen, um den Fortschritt hier zu ersetzen', bad: 'Der Code scheint nicht zu stimmen. Kopiere den ganzen Code und versuch es nochmal.', loaded: 'Fortschritt geladen!',
      del: 'Löschen', delQuiz: 'Rätsel-Fortschritt löschen', delLeague: 'Fortschritt aus den Kämpfen löschen', delAll: 'Alles löschen', delSure: 'Nochmal tippen zum Löschen', deleted: 'Gelöscht.',
      colors: 'Kartenfarbe', colorsTxt: 'Erreiche Meilensteine in den Kämpfen und den Rätseln, um Farben freizuschalten. Mach weiter, und eine Karte bekommt erst ein silbernes und dann ein goldenes Bild. Tippe auf eine Karte, um sie zu nehmen.', unlocked: (a, b) => `${a} von ${b} freigeschaltet`, newOne: 'Neu', newColor: n => `Neue Kartenfarbe: ${n}`, newLevel: (n, l) => `${n} ist jetzt ${l}`, levels: ['Bronze', 'Silber', 'Gold'], forLevel: 'Für', special: 'Besondere',
      all: 'Alle', won: 'Verdient', open: 'Fehlen', earned: d => `Verdient am ${d}`, noBadge: 'Noch keine Abzeichen. Löse ein Rätsel für dein erstes.', allBadges: 'Du hast alle Abzeichen!',
      caught: (a, b) => `${a} von ${b} gefangen`, dexTxt: 'Pokémon, die du in den Rätseln errätst oder mit denen du einen Kampf gewinnst, landen hier.', gen: 'Gen', found: (a, b) => `${a} von ${b} gefunden`, noShiny: 'Noch kein Shiny. Jedes Pokémon, das sich in einem Kampf dreht, kann eins sein, mit einer Chance von 1 zu 4096.', unknown: 'noch nicht gefunden',
      streak: 'Serie', today: 'Heute', badges: 'Abzeichen', dex: 'Pokédex', trainers: 'Trainer', bosses: 'Bosse', wins: 'Tagessiege', shinies: 'Shinys', gym: (r, n) => `${r}: ${n} von 8 Orden`, toLeague: 'Zu „Road to Glory“', toTotal: 'Zu „From Hero“', toZero: 'Zu „To Zero“', toQuiz: 'Zu den Rätseln',
      howTotal: 'Jede Karte zählt für einen Wert. Baue aus sechs Pokémon eins zusammen und schlage den Gesamtwert vom Boss. Jeden Tag gibt es eine Challenge mit 3 Herzen, und du kannst jedes Pokémon herausfordern.',
      howZero: '„From Hero“ andersrum: Baue das schwächste Pokémon, das du schaffst. Bleib unter Raupy und den schwächsten Pokémon der anderen Regionen. Das ist der schwerste Modus.',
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
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>',
    how: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8.500a4 4 0 1 1 5.800 3.600c-1.300.7-1.800 1.300-1.800 2.900M12 19.500v.1" stroke-width="2.800"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    app: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M4.500 19.500h15"/></svg>',
    tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.700 4.700L19 7.500"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  // ---------- colors of the trainer card ----------
  // Each color has levels: bronze, silver and gold. A level is [need, en, de], need(progress) lists [reached, goal] pairs, and all of
  // them have to be full. The first level unlocks the color. Red and Master have no levels.
  // Everything counts from the saved progress, so milestones from before this feature count too.
  const stripes = (a, b) => `repeating-linear-gradient(115deg,${a} 0 16px,${b} 16px 32px)`;
  const trainers = (r, R) => [
    [p => [[p[r], 13]], `Beat all 13 ${R} trainers.`, `Besiege alle 13 Trainer in ${R}.`],
    [p => [[p.boss[r], 2]], `Beat 2 of the 3 ${R} bosses in “From Hero”.`, `Besiege 2 der 3 Bosse aus ${R} in „From Hero“.`],
    [p => [[p.champ[r], 3]], `Beat the ${R} champion 3 times.`, `Besiege den Champ von ${R} 3-mal.`]];
  const catching = (r, R, steps) => steps.map((n, i) => [p => [[p.dex[r], n]], `Catch ${i === 2 ? 'all ' : ''}${n} ${R} Pokémon.`, `Fang ${i === 2 ? 'alle ' : ''}${n} Pokémon aus ${R}.`]);
  const CARDS = [
    {id: 'red', bg: '#cf313b', en: 'Rambodex red', de: 'Rambodex-Rot', lv: [[() => [], 'Everyone starts with this one.', 'Damit fangen alle an.']]},
    {id: 'kanto', group: 'trainers', bg: '#4a3fb5', en: 'Kanto indigo', de: 'Kanto-Indigo', lv: trainers('kanto', 'Kanto')},
    {id: 'johto', group: 'trainers', bg: '#8c5a00', en: 'Johto amber', de: 'Johto-Bernstein', lv: trainers('johto', 'Johto')},
    {id: 'hoenn', group: 'trainers', bg: '#08714a', en: 'Hoenn emerald', de: 'Hoenn-Smaragd', lv: trainers('hoenn', 'Hoenn')},
    {id: 'sinnoh', group: 'trainers', bg: '#23679b', en: 'Sinnoh sapphire', de: 'Sinnoh-Saphir', lv: trainers('sinnoh', 'Sinnoh')},
    // The Pokédex colors are named after a rare Pokémon of the region and have soft stripes, so they don't look like the trainer colors.
    {id: 'dex1', group: 'dex', bg: stripes('#b23a78', '#a02f69'), en: 'Mew pink', de: 'Mew-Rosa', lv: catching('kanto', 'Kanto', [50, 100, 151])},
    {id: 'dex2', group: 'dex', bg: stripes('#d3dbe6', '#bfcad9'), ink: '#1b2a4a', en: 'Lugia silver', de: 'Lugia-Silber', lv: catching('johto', 'Johto', [35, 70, 100])},
    {id: 'dex3', group: 'dex', bg: stripes('#ffd84f', '#f7c62b'), ink: '#3a2a00', en: 'Jirachi yellow', de: 'Jirachi-Gelb', lv: catching('hoenn', 'Hoenn', [45, 90, 135])},
    {id: 'dex4', group: 'dex', bg: stripes('#b4ecc0', '#96dba8'), ink: '#10391f', en: 'Shaymin mint', de: 'Shaymin-Minze', lv: catching('sinnoh', 'Sinnoh', [35, 70, 107])},
    {id: 'collector', group: 'dex', bg: 'linear-gradient(100deg,#4a3fb5 0 25%,#8c5a00 25% 50%,#08714a 50% 75%,#23679b 75%)', en: 'Collector', de: 'Sammler', lv: [100, 250, 493].map((n, i) => [p => [[p.dex.all, n]], `Catch ${i === 2 ? 'all ' : ''}${n} Pokémon from Kanto to Sinnoh.`, `Fang ${i === 2 ? 'alle ' : ''}${n} Pokémon von Kanto bis Sinnoh.`])},
    {id: 'flame', group: 'special', bg: 'linear-gradient(100deg,#a3240f,#c04a00)', en: 'Quiz flame', de: 'Rätsel-Flamme', lv: [7, 30, 100].map(n => [p => [[p.streak, n]], `Reach a ${n}-day streak in a quiz.`, `Schaff eine ${n}-Tage-Serie in einem Rätsel.`])},
    {id: 'shiny', group: 'special', bg: 'linear-gradient(100deg,#0c6b73,#6a45b8 50%,#b02f74)', en: 'Shiny', de: 'Shiny', lv: [1, 3, 5].map(n => [p => [[p.shiny, n]], n === 1 ? 'Find a shiny Pokémon in a battle.' : `Find ${n} shiny Pokémon in battles.`, n === 1 ? 'Finde ein Shiny in einem Kampf.' : `Finde ${n} Shinys in Kämpfen.`])},
    {id: 'master', group: 'special', bg: 'linear-gradient(100deg,#17132b,#3b2a63 55%,#17132b)', ink: '#ffd23e', en: 'Master', de: 'Meister', lv: [[p => [[p.trainers, 52], [p.badges, 25]], 'Beat all 52 trainers and earn 25 quiz badges.', 'Besiege alle 52 Trainer und verdiene 25 Rätsel-Abzeichen.']]},
  ];
  // Read past the quiz archive, which keeps its own scores: localStorage[key] is always the real progress.
  const raw = (k, d) => { try { return JSON.parse(localStorage[k]) ?? d; } catch { return d; } };
  // The numbers of all caught Pokémon; a form such as Alolan Raichu counts for its Pokémon. Without dex.js the list is not known yet: null.
  const caughtNums = () => {
    const got = raw('rdx-caught', {}), D = window.RBX_DEX, nums = new Set();
    if (!Object.keys(got).length) return nums;
    if (!D) return null;
    D.en.forEach((n, i) => { if (got[n]) nums.add(i + 1); }); D.forms.forEach(([n, num]) => { if (got[n]) nums.add(+num); });
    return nums;
  };
  // How many are caught in each region. The last count is kept for the moment before dex.js has loaded.
  const dexCount = () => {
    const nums = caughtNums(); if (!nums) return {all: 0, kanto: 0, johto: 0, hoenn: 0, sinnoh: 0, ...raw('rdx-dexn', {})};
    const c = Object.fromEntries(Object.entries(REG).map(([r, [a, b]]) => [r, [...nums].filter(n => n >= a && n <= b).length])); c.all = c.kanto + c.johto + c.hoenn + c.sinnoh;
    if (nums.size) { set('rdx-dexn', JSON.stringify(c)); set('rdx-caught-n', String(nums.size)); }
    return c;
  };
  const progress = () => {
    const l = leagueStats(), ends = ['', '-poke', '-ultra'];
    const quiz = ['pkdl-stats', 'rdx-sil', 'rdx-entry', 'rdx-stats', 'rdx-ability', 'rdx-dex'].flatMap(k => ends.map(e => raw(k + e, {}))), hilo = ends.map(e => raw('rdx-hilo' + e, {}));
    return {dex: dexCount(), ...Object.fromEntries(l.regions.map(x => [x.r, x.won.size])), boss: l.boss, champ: l.champ, trainers: l.trainers, shiny: Object.values(raw(LEAGUE, {}).shiny || {}).reduce((a, n) => a + n, 0), badges: Object.keys(raw('rdx-badges', {})).length,
      streak: Math.max(0, ...quiz.map(s => Math.max(s.best || 0, s.streak || 0)), ...hilo.map(s => s.streak || 0))}; // "best" of Higher or Lower is a score, not a streak
  };
  // level: 0 is locked. next: the goal that comes next, if there is one. got: what the player has reached, "kanto-2" is Kanto silver.
  const colorState = () => {
    const p = progress(), {on: want, seen = ['red']} = raw('rdx-card', {}), full = ([need]) => need(p).every(([a, b]) => a >= b);
    const list = CARDS.map(c => {
      let level = 0; while (level < c.lv.length && full(c.lv[level])) level++;
      const got = Array.from({length: level}, (_, i) => c.id + (i ? '-' + (i + 1) : '')), next = c.lv[level], say = next || c.lv.at(-1);
      return {...c, level, got, open: level > 0, steps: c.lv.length > 1, left: next ? next[0](p) : [], text: say[lang === 'de' ? 2 : 1], isNew: got.some(x => !seen.includes(x))};
    });
    return {list, now: list.find(c => c.id === want && c.open) || list[0], fresh: list.some(c => c.isNew), got: list.flatMap(c => c.got)};
  };
  // The picture of a color shows how it was earned (cards/, 960 x 360), a locked one shows its first level.
  const art = c => `background-image:url(${root}cards/${c.id}${c.steps ? '-' + (c.level || 1) : ''}.webp)`;
  const parts = c => c.left.length ? `<span class="rb-part"><span>${c.left.map(([a, b]) => `<u><s style="width:${Math.min(100, a / b * 100)}%"></s></u>`).join('')}</span>${c.left.map(([a, b]) => `${Math.min(a, b)}/${b}`).join(' + ')}</span>` : '';
  const metal = c => c.steps && c.level ? `<em class="lv${c.level}">${t().levels[c.level - 1]}</em>` : '';
  const goal = c => (c.steps && c.level && c.left.length ? `<b>${t().forLevel} ${t().levels[c.level]}:</b> ` : '') + c.text;
  const paintColor = (el, c) => { el.style.setProperty('--cb', c.bg); el.style.setProperty('--ci', c.ink || '#fff'); };
  let known = null;
  // Colors the button in the bar and marks news. With "live", a color that was reached just now is announced.
  function refresh(live) {
    if (!window.RBX_DEX && Object.keys(raw('rdx-caught', {})).length) fetchList('RBX_DEX').then(() => refresh(live), () => {});
    const {list, now, fresh, got} = colorState();
    document.querySelectorAll('#rbCard').forEach(b => { paintColor(b, now); b.classList.toggle('news', fresh); });
    const just = live && known ? got.filter(x => !known.includes(x)).at(-1) : null;
    known = got;
    if (just) toast(list.find(c => c.got.includes(just)));
  }
  function toast(c) {
    document.querySelector('.rb-toast')?.remove();
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rb-toast'; b.setAttribute('role', 'status'); b.innerHTML = `<i style="${art(c)}"></i><span>${c.level > 1 ? t().newLevel(c[lang], t().levels[c.level - 1]) : t().newColor(c[lang])}</span>`;
    paintColor(b, c); b.onclick = () => { b.remove(); show('card'); show('colors'); };
    document.body.append(b); setTimeout(() => b.remove(), 6000);
  }

  // ---------- the bar ----------
  const buttons = () => `<div class="rb-btns"><button type="button" id="rbCard" aria-label="${t().card}">${ICON.card}</button><button type="button" id="how" aria-label="${t().how}">${ICON.how}</button><button type="button" id="rbSet" aria-label="${t().settings}">${ICON.set}</button></div>`;
  const brand = sub => `<h1 class="brand"><a href="${up || './'}" aria-label="${t().home}"><span class="lens" aria-hidden="true"></span><span>RAMBODEX${sub ? `<small>${t()[sub]}</small>` : ''}</span></a></h1>`;
  const bar = sub => { queueMicrotask(() => refresh()); return brand(sub) + buttons(); };
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.rb-btns button'); if (!b) return;
    if (b.id === 'rbCard') show('card'); else if (b.id === 'rbSet') show('settings'); else if (on.how) on.how(); else show('how');
  });

  // ---------- the window ----------
  // One window with a stack of views: a view opened from another one lies on top, and "back" returns to it.
  const VIEWS = {}, OPENER = {card: 'rbCard', settings: 'rbSet', tasks: 'tasks', how: 'how', shinies: 'shinies'};
  let win = null, stack = [];
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function shut() {
    const d = win; if (!d || d.classList.contains('bye')) return;
    if (calm()) return d.close();
    d.classList.add('bye'); setTimeout(() => d.close(), 170);
  }
  function show(id) {
    if (win?.classList.contains('bye')) win.close();
    if (win) { stack.at(-1).at = win.scrollTop; stack.push({id}); return paint('next'); }
    const d = win = document.createElement('dialog'); d.className = 'rb-dlg'; d.setAttribute('aria-labelledby', 'rbT'); stack = [{id}];
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.rb-x')) shut(); else if (e.target.closest('.rb-back')) back(); else { const b = e.target.closest('button[data-view]'); if (b) show(b.dataset.view); } });
    d.addEventListener('cancel', e => { if (e.target !== d) return; e.preventDefault(); back(); }); // Escape, and the back button on Android
    d.addEventListener('close', () => { d.remove(); if (win === d) { win = null; stack = []; } if (!document.querySelector('dialog[open]') && document.activeElement === document.body) document.getElementById(OPENER[id])?.focus({preventScroll: true}); });
    document.body.append(d); paint(); d.showModal(); d.querySelector('.rb-x').focus({preventScroll: true}); d.scrollTop = 0;
  }
  function back() { if (stack.length < 2) return shut(); stack.pop(); paint('prev'); }
  function paint(move) {
    const d = win, me = stack.at(-1), L = t(), deep = stack.length > 1;
    d.id = 'rb-' + me.id; d.classList.toggle('own', stack[0].id === 'card'); paintColor(d, colorState().now);
    d.innerHTML = `<div class="rb-top">${deep ? `<button type="button" class="rb-back" aria-label="${L.back}">${ICON.back}</button>` : ''}<h2 id="rbT">${L[me.id]}</h2><button type="button" class="rb-x" aria-label="${L.close}">${ICON.close}</button></div><div class="rb-in${move ? ' ' + move : ''}"></div>`;
    const box = d.querySelector('.rb-in'); VIEWS[me.id](box);
    if (move) { d.querySelector(move === 'prev' && !deep ? '.rb-x' : '.rb-back').focus({preventScroll: true}); d.scrollTop = move === 'prev' ? me.at || 0 : 0; }
  }
  // Lists that only some players open are loaded when they are needed.
  const files = {};
  const fetchList = name => files[name] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = root + (name === 'RBX_DEX' ? 'dex.js' : 'badges.js'); s.onload = ok; s.onerror = () => { s.remove(); delete files[name]; no(); }; document.head.append(s); });
  const load = (name, box, then) => {
    if (window[name]) return then();
    const me = stack.at(-1); box.innerHTML = `<p class="rb-wait">${t().loading}</p>`;
    fetchList(name).then(() => { if (win && stack.at(-1) === me) then(); }, () => { if (win && stack.at(-1) === me) box.innerHTML = `<p class="rb-wait">${t().failed}</p>`; });
  };
  const nav = (view, sub) => `<button type="button" class="rb-nav" data-view="${view}"><span>${t()[view]}<small>${sub}</small></span>${ICON.go}</button>`;

  // ---------- settings ----------
  const STYLES = [['g1', 'Gen 1'], ['g2', 'Gen 2'], ['g3', 'Gen 3'], ['g4', 'Gen 4'], ['g5', 'Gen 5'], ['3d', '3D']];
  const change = (k, v) => {
    if (k === 'lang') { lang = v; set('pkdl-lang', v); document.documentElement.lang = v; }
    if (k === 'theme') { document.documentElement.dataset.theme = v; set('pkdl-theme', v); }
    if (k === 'sound') set('rdx-sound', v);
    if (k === 'tier') set('rdx-tier', v);
    if (k === 'hints') set('rdx-hints-' + tierNow(), v);
    if (['timer', 'vib', 'stream'].includes(k)) set('rdx-' + k, v);
    if (k === 'cb') set('pkdl-cb', v);
    if (k === 'style') set(LEAGUE, JSON.stringify({...read(LEAGUE, {}), style: v}));
    on.change?.(k, v);
  };
  const seg = (k, label, list, val) => `<div class="rb-row"><span id="rb-l-${k}">${label}</span><div class="rb-seg" role="group" aria-labelledby="rb-l-${k}">${list.map(([v, x, more = '']) => `<button type="button" data-set="${k}" data-v="${v}" aria-pressed="${v === val}"${more}>${x}</button>`).join('')}</div></div>`;
  // Samsung's browser recolors every page in its dark mode and gives no sign of it, so all its users get the tip.
  const SAMSUNG = /SamsungBrowser/.test(navigator.userAgent);
  // The same tip on the start page, until it is closed. Deleting everything brings it back.
  const tip = box => {
    if (!SAMSUNG || get('rdx-tip') || APP()) return box.replaceChildren();
    box.innerHTML = `<div class="rb-tip"><p>${t().samsung} ${t().samsungHome}</p><button type="button">${t().gotIt}</button></div>`;
    box.querySelector('button').onclick = () => { set('rdx-tip', '1'); box.replaceChildren(); };
  };

  // ---------- install ----------
  const APP = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
  const phone = () => {
    const ua = navigator.userAgent;
    if (/Instagram|FBAN|FBAV|FB_IAB|musical_ly|Bytedance|TikTok|Snapchat|Twitter|Line\//i.test(ua)) return 'inapp';
    if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    return SAMSUNG ? 'samsung' : /Android/.test(ua) ? 'other' : '';
  };
  let ask = null; // ask: the browser's own install window, if it offers one
  // The button on the start page. A computer only gets it if its browser can install. "rdx-inst" is the last time we know
  // the app was there. It runs out after 30 days, because a page is not told when the app is removed.
  const install = box => {
    const first = !box.dataset.on; if (first) box.dataset.on = '1';
    const paintInstall = () => {
      if (box.dataset.on === 'done') { box.innerHTML = `<p class="rb-tip" role="status">${t().installed}</p>`; return; }
      if (APP() || Date.now() - (+get('rdx-inst') || 0) < 2592e6 || !(ask || phone())) return box.replaceChildren();
      box.innerHTML = `<button type="button" class="rb-app">${ICON.app}<span>${t().install}<small>${t().installSub}</small></span></button>`;
      box.firstChild.onclick = async () => {
        if (!ask) return show('install');
        const a = ask; ask = null; a.prompt();
        const res = await a.userChoice.catch(() => null);
        if (res?.outcome === 'accepted') yes(); else paintInstall();
      };
    };
    const yes = () => { set('rdx-inst', Date.now()); box.dataset.on = 'done'; paintInstall(); };
    if (first) {
      if (APP()) set('rdx-inst', Date.now());
      addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; try { localStorage.removeItem('rdx-inst'); } catch {} box.dataset.on = '1'; paintInstall(); });
      addEventListener('appinstalled', yes);
    }
    paintInstall();
  };
  VIEWS.install = box => {
    const L = t(), kind = phone() || 'other', played = leagueStats().trainers || leagueStats().bosses || Object.keys(read('rdx-caught', {})).length;
    box.innerHTML = `${kind === 'inapp' ? `<p style="margin-top:14px">${L.inappTxt}</p>` : ''}<ol class="rb-steps">${L.steps[kind].map(x => `<li>${x}</li>`).join('')}</ol>`
      + (kind === 'inapp' ? `<button type="button" class="rb-go alt" id="rbLink">${L.copyLink}</button><p class="rb-say" role="status"></p>` : '')
      + (played && (kind === 'ios' || kind === 'inapp') ? `<h3>${L.bring}</h3><p>${kind === 'ios' ? L.bringIos : L.bringInapp}</p>${nav('data', L.dataSub)}` : '');
    const b = box.querySelector('#rbLink');
    if (b) b.onclick = async () => { let say = L.linkCopied; try { await navigator.clipboard.writeText('https://rambodex.com/'); } catch { say = L.linkManual; } box.querySelector('.rb-say').textContent = say; };
  };
  VIEWS.settings = box => {
    const L = t(), style = read(LEAGUE, {}).style || '3d';
    box.innerHTML = seg('lang', L.lang, [['en', 'English', ' lang="en"'], ['de', 'Deutsch', ' lang="de"']], lang)
      + seg('theme', L.look, [['light', L.light], ['dark', L.dark]], theme())
      + (SAMSUNG ? `<p class="rb-tip">${L.samsung} ${L.samsungHere}</p>` : '')
      + seg('sound', L.sound, [['1', L.on], ['0', L.off]], get('rdx-sound') || '1')
      + `<h3 id="rb-l-style">${L.sprites}</h3><div class="rb-styles" role="group" aria-labelledby="rb-l-style">${STYLES.map(([v, x], i) => `<button type="button" data-set="style" data-v="${v}" aria-pressed="${v === style}"><i style="background-position:${i * 20}% 0"></i>${x}</button>`).join('')}</div><p style="margin-top:8px">${L.spritesTxt}</p>`
      + nav('quizset', L.quizsetSub) + nav('data', L.dataSub);
    box.onclick = pick;
  };
  function pick(e) {
    const b = e.target.closest('[data-set]'); if (!b) return;
    const {set: k, v} = b.dataset; change(k, v);
    if (k === 'lang' || k === 'tier') { const at = win.scrollTop; paint(); win.scrollTop = at; win.querySelector(`[data-set=${k}][data-v=${v}]`).focus({preventScroll: true}); }
    else win.querySelectorAll(`[data-set=${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b));
  }
  const tierNow = () => ['poke', 'ultra'].includes(get('rdx-tier')) ? get('rdx-tier') : 'great';
  VIEWS.quizset = box => {
    const L = t(), tier = tierNow(), hints = get('rdx-hints-' + tier);
    const sw = (k, on, label, off) => `<label class="rb-row rb-sw"><span>${label}</span><input type="checkbox" role="switch" data-k="${k}"${on ? ' checked' : ''}${off ? ' disabled' : ''}></label>`;
    box.innerHTML = `<h3 id="rb-l-tier">${L.tier}</h3><div class="rb-seg wide" role="group" aria-labelledby="rb-l-tier">${Object.keys(L.tiers).map(k => `<button type="button" data-set="tier" data-v="${k}" aria-pressed="${k === tier}"><i class="rb-ball ${k}"></i>${L.tiers[k][0]}</button>`).join('')}</div><p style="margin-top:8px">${L.tiers[tier][1]} ${L.own}</p>`
      + sw('hints', tier !== 'ultra' && (hints === null ? tier === 'poke' : hints === '1'), tier === 'ultra' ? L.noHints : L.hints, tier === 'ultra')
      + sw('timer', get('rdx-timer') === '1', L.timer) + ('vibrate' in navigator ? sw('vib', get('rdx-vib') !== '0', L.vib) : '')
      + sw('cb', get('pkdl-cb') === '1', L.cb) + sw('stream', get('rdx-stream') === '1', L.stream);
    box.onclick = pick;
    box.onchange = e => { const k = e.target.dataset.k; if (k) change(k, e.target.checked ? '1' : '0'); };
  };

  // ---------- your data ----------
  const OPTIONS = /^(pkdl-(lang|theme|cb|help)|rdx-(sound|tasks|timer|vib|tier|stream|tut|gens|inst-off|inst|tip|card|days|seed|dseed|hints-\w+))$/;
  const keys = () => Object.keys(localStorage).filter(k => /^(pkdl|rdx)/.test(k));
  const b64 = u => { let s = ''; u.forEach(c => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = x => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - x.length % 4) % 4)), c => c.charCodeAt(0));
  const pipe = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
  const moves = k => /^(pkdl|rdx)/.test(k) && !['pkdl-help', 'rdx-tut', 'rdx-tip', 'rdx-inst'].includes(k);
  async function makeCode() {
    const raw = new TextEncoder().encode(JSON.stringify(Object.fromEntries(keys().filter(moves).map(k => [k, get(k)]))));
    try { return 'RDX1-' + b64(await pipe(raw, CompressionStream)); } catch { return 'RDX0-' + b64(raw); }
  }
  async function readCode(code) {
    code = code.replace(/\s+/g, ''); const body = unb64(code.slice(5));
    if (!/^RDX[01]-/.test(code)) throw 0;
    const d = JSON.parse(new TextDecoder().decode(code[3] === '1' ? await pipe(body, DecompressionStream) : body));
    if (!d || typeof d !== 'object') throw 0;
    return d;
  }
  // A page keeps its progress in memory, so it has to start again after a change from here.
  const restart = () => setTimeout(() => { history.replaceState(null, '', location.pathname + location.search); location.reload(); }, 900);
  VIEWS.data = box => {
    const L = t();
    box.innerHTML = `<h3>${L.move}</h3><p>${L.move1}</p><textarea class="rb-code" id="rbOut" readonly hidden aria-label="${L.copy}"></textarea><button type="button" class="rb-go" id="rbCopy">${L.copy}</button><p class="rb-gap">${L.move2}</p><textarea class="rb-code" id="rbIn" placeholder="${L.paste}" aria-label="${L.paste}" autocomplete="off" spellcheck="false"></textarea><button type="button" class="rb-go alt" id="rbLoad">${L.load}</button><p class="rb-say" role="status"></p>
      <h3>${L.del}</h3>${['delQuiz', 'delLeague', 'delAll'].map(k => `<button type="button" class="rb-go alt bad" data-del="${k}">${L[k]}</button>`).join('')}`;
    const $ = s => box.querySelector(s), say = x => { $('.rb-say').textContent = x; };
    let armed = null, timer;
    const twice = (b, text, normal) => { if (armed === b) { clearTimeout(timer); armed = null; b.textContent = normal; return true; } if (armed) armed.textContent = armed.dataset.was; armed = b; b.dataset.was = normal; b.textContent = text; clearTimeout(timer); timer = setTimeout(() => { b.textContent = normal; armed = null; }, 5000); return false; };
    $('#rbCopy').onclick = async () => {
      const code = await makeCode();
      try { await navigator.clipboard.writeText(code); say(L.copied); } catch { const o = $('#rbOut'); o.hidden = false; o.value = code; o.focus(); o.select(); say(L.manual); }
    };
    $('#rbLoad').onclick = async e => {
      const b = e.currentTarget; let d; try { d = await readCode($('#rbIn').value); } catch { return say(L.bad); }
      say(''); if (!twice(b, L.sure, L.load)) return;
      for (const k in d) if (moves(k) && typeof d[k] === 'string') set(k, d[k]);
      set('rdx-tut', '1'); set('pkdl-help', '1'); say(L.loaded); restart();
    };
    box.onclick = e => {
      const b = e.target.closest('[data-del]'); if (!b || !twice(b, L.delSure, L[b.dataset.del])) return;
      const what = b.dataset.del;
      if (what === 'delLeague') { const {region, style, guide, guideTotal, guideLow} = read(LEAGUE, {}); set(LEAGUE, JSON.stringify({region, style, guide, guideTotal, guideLow})); }
      else keys().filter(k => what === 'delAll' || (k !== LEAGUE && !OPTIONS.test(k))).forEach(k => localStorage.removeItem(k));
      try { sessionStorage.removeItem('rdx-arch'); } catch {}
      b.textContent = L.deleted; restart();
    };
  };

  // ---------- trainer card ----------
  const day = back => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const quizStats = () => {
    const end = {poke: '-poke', great: '', ultra: '-ultra'}[tierNow()], all = ['pkdl-stats', 'rdx-sil', 'rdx-hilo', 'rdx-entry', 'rdx-stats', 'rdx-ability', 'rdx-dex'].map(k => read(k + end, {}) || {});
    const caught = Object.keys(read('rdx-caught', {})).length;
    return {today: all.filter(s => s.last === day(0)).length, streak: Math.max(0, ...all.filter(s => s.last === day(0) || s.last === day(1)).map(s => s.streak || 0)), badges: Object.keys(read('rdx-badges', {})).length, dex: caught ? +get('rdx-caught-n') || caught : 0};
  };
  const NAMES = {kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh'};
  // From 1000 on: Typhlosion, Suicune, Sceptile and Infernape. Before them there were others, such as Lugia; those wins still count.
  const leagueStats = () => {
    const s = read(LEAGUE, {}), won = Object.keys(s.rec || {}).filter(k => s.rec[k].wins > 0), d = s.daily;
    const regions = Object.keys(NAMES).map(r => ({r, name: NAMES[r], won: new Set(won.filter(k => k.startsWith(r + '.league.')).map(k => +k.split('.')[2]))}));
    const wins = (r, k) => s.rec?.[`${r}.${k}`]?.wins || 0, per = f => Object.fromEntries(Object.keys(NAMES).map(r => [r, f(r)]));
    return {regions, boss: per(r => [0, 1, 2, ...{kanto: [], johto: [1157, 1245], hoenn: [1254], sinnoh: [1392]}[r]].filter(i => wins(r, 'boss.' + i)).length), champ: per(r => wins(r, 'league.12')), trainers: regions.reduce((a, x) => a + x.won.size, 0), bosses: won.filter(k => k.includes('.boss.')).length, wins: (s.days || 0) + (d?.done === 'win' && !d.counted ? 1 : 0), shinies: Object.keys(s.shiny || {}).length};
  };
  VIEWS.card = box => {
    const L = t(), q = quizStats(), s = leagueStats(), tile = (n, x) => `<div class="rb-tile"><b>${n}</b>${x}</div>`, open = (view, n) => `<button type="button" class="rb-tile" data-view="${view}"><b>${n}</b><span>${L[view]}${ICON.go}</span></button>`;
    const inLeague = here.startsWith('league/'), c = colorState();
    box.innerHTML = `<button type="button" class="rb-color" data-view="colors"><i style="${art(c.now)}"></i><span>${c.now[lang]}${metal(c.now)}${c.now.steps ? `<small>${goal(c.now)}</small>${parts(c.now)}` : ''}<small>${L.colors}: ${L.unlocked(c.list.filter(x => x.group && x.open).length, c.list.length - 1)}</small></span>${c.fresh ? `<em>${L.newOne}</em>` : ''}${ICON.go}</button><h3>${L.league}</h3>${s.regions.map((x, row) => {
      const n = [...x.won].filter(i => i < 8).length, inner = `${x.name}<span role="img" aria-label="${L.gym(x.name, n)}">${Array.from({length: 8}, (_, i) => `<i${x.won.has(i) ? '' : ' class="no"'} style="background-position:${i * 100 / 7}% ${row * 100 / 3}%"></i>`).join('')}</span><em>${x.won.size}/13</em>${ICON.go}`;
      return on.region ? `<button type="button" class="rb-reg" data-reg="${x.r}">${inner}</button>` : `<a class="rb-reg" href="${up}league/#${x.r}">${inner}</a>`;
    }).join('')}
      <div class="rb-tiles">${tile(s.trainers + '/52', L.trainers)}${tile(s.bosses, L.bosses)}${tile(s.wins, L.wins)}${open('shinies', s.shinies)}</div>
      ${inLeague ? '' : `<a class="rb-go" href="${up}league/">${L.toLeague}</a>`}
      ${here.startsWith('total/') ? '' : `<a class="rb-go" href="${up}total/">${L.toTotal}</a>`}
      ${here.startsWith('zero/') ? '' : `<a class="rb-go" href="${up}zero/">${L.toZero}</a>`}
      <h3>${L.quiz}</h3><div class="rb-tiles">${tile(q.streak, L.streak)}${tile(q.today + '/7', L.today)}${open('badges', q.badges)}${open('dex', q.dex)}</div>
      ${here.startsWith('quiz/') ? '' : `<a class="rb-go" href="${up}quiz/">${L.toQuiz}</a>`}`;
    box.onclick = e => { const b = e.target.closest('[data-reg]'); if (b) { shut(); on.region(b.dataset.reg); } };
  };

  VIEWS.colors = box => load('RBX_DEX', box, () => {
    const L = t(), {list, now, got} = colorState();
    const tile = c => `<button type="button"${['red', 'collector', 'master'].includes(c.id) ? ' class="wide"' : ''} data-color="${c.id}" aria-pressed="${c === now}"${c.open ? '' : ' aria-disabled="true"'}><i style="${art(c)}">${c.open ? '' : ICON.lock}${c.isNew ? `<em>${L.newOne}</em>` : ''}</i><b>${c[lang]}${metal(c)}</b><small>${goal(c)}</small>${parts(c)}</button>`;
    const group = g => `<div class="rb-colors">${list.filter(c => c.group === g).map(tile).join('')}</div>`;
    box.innerHTML = `<p style="margin-top:14px">${L.colorsTxt}</p>${group()}<h3>${L.trainers}</h3>${group('trainers')}<h3>${L.dex}</h3>${group('dex')}<h3>${L.special}</h3>${group('special')}`;
    const keep = id => { set('rdx-card', JSON.stringify({on: id, seen: got})); refresh(); };
    keep(now.id);
    box.onclick = e => {
      const b = e.target.closest('[data-color]'); if (!b) return;
      const c = list.find(x => x.id === b.dataset.color);
      if (!c.open) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
      keep(c.id); paintColor(win, c); box.querySelectorAll('[data-color]').forEach(x => x.setAttribute('aria-pressed', x === b));
    };
  });

  // ---------- badges, Pokédex, shinies ----------
  const tabs = (list, now, label) => `<div class="rb-tabs" role="group" aria-label="${label}">${list.map(([v, x]) => `<button type="button" data-tab="${v}" aria-pressed="${String(v) === String(now)}">${x}</button>`).join('')}</div>`;
  // Changing a tab repaints the list and keeps the focus on the tab.
  const onTab = (box, fill) => { box.onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; fill(b.dataset.tab); box.querySelector(`[data-tab="${b.dataset.tab}"]`).focus({preventScroll: true}); }; };
  VIEWS.badges = box => load('RBX_BADGES', box, () => {
    const L = t(), {list, icons} = window.RBX_BADGES, got = read('rdx-badges', {}), when = read('rdx-badge-ts', {});
    const date = id => { const p = String(got[id]).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }, time = id => when[id] || +date(id) || 0;
    const have = list.filter(b => got[b[0]]).sort((a, b) => time(b[0]) - time(a[0])), miss = list.filter(b => !got[b[0]]);
    const pix = name => `<svg viewBox="0 0 10 10" aria-hidden="true">${icons[name].split('/').map((r, y) => [...r].map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>` : '').join('')).join('')}</svg>`;
    const fill = f => {
      const show = f === 'won' ? have : f === 'open' ? miss : [...have, ...miss], g = lang === 'de' ? 5 : 3;
      box.innerHTML = tabs([['all', `${L.all} ${list.length}`], ['won', `${L.won} ${have.length}`], ['open', `${L.open} ${miss.length}`]], f, L.badges)
        + (show.length ? `<div class="rb-badges">${show.map(b => `<div class="rb-badge${got[b[0]] ? '' : ' no'}"><i style="background:${b[2]}">${got[b[0]] ? pix(b[1]) : '?'}</i><b>${b[g]}</b><small>${b[g + 1]}</small>${got[b[0]] && +date(b[0]) ? `<em>${L.earned(date(b[0]).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', {day: 'numeric', month: 'short', year: 'numeric'}))}</em>` : ''}</div>`).join('')}</div>` : `<p class="rb-wait">${f === 'won' ? L.noBadge : L.allBadges}</p>`);
    };
    fill('all'); onTab(box, fill);
  });
  const quizSprite = (i, shiny) => `background-image:url(${root}spr/${shiny ? 'sh' : 's'}${Math.floor(i / 200)}.webp);background-size:2000% 1000%;background-position:${i % 20 * 100 / 19}% ${Math.floor(i % 200 / 20) * 100 / 9}%`;
  VIEWS.dex = box => load('RBX_DEX', box, () => {
    const L = t(), D = window.RBX_DEX, names = lang === 'de' ? D.de : D.en, caught = read('rdx-caught', {}), have = new Map();
    D.en.forEach((n, i) => { if (caught[n]) have.set(i + 1, {shiny: caught[n].s ? i : -1}); });
    D.forms.forEach(([n, num], k) => { if (!caught[n]) return; const o = have.get(+num) || {shiny: -1}; if (caught[n].s) o.shiny = D.en.length + k; have.set(+num, o); });
    const fill = g => {
      const from = D.gens.slice(0, g - 1).reduce((a, x) => a + x, 1), nums = Array.from({length: D.gens[g - 1]}, (_, k) => from + k);
      box.innerHTML = `<p>${L.dexTxt}</p>${tabs(D.gens.map((_, k) => [k + 1, k + 1]), g, L.gen)}<h3 class="rb-count">${L.gen} ${g}: ${L.caught(nums.filter(n => have.has(n)).length, nums.length)}</h3><div class="rb-mons">${nums.map(n => { const o = have.get(n); return `<div class="rb-mon${o ? '' : ' no'}"><i style="${quizSprite(o && o.shiny >= 0 ? o.shiny : n - 1, o && o.shiny >= 0)}"></i>${o ? names[n - 1] : '#' + n}${o && o.shiny >= 0 ? `<small>${ICON.star}Shiny</small>` : ''}</div>`; }).join('')}</div>`;
    };
    const first = [...have.keys()][0]; let g = 1; if (first) { let sum = 0; g = D.gens.findIndex(x => (sum += x) >= first) + 1; }
    fill(g); onTab(box, x => fill(+x));
  });
  // The League's own pictures, in the sprite style the player chose.
  const REG = {kanto: [1, 151], johto: [152, 251], hoenn: [252, 386], sinnoh: [387, 493]}, LAST = {g1: 151, g2: 251, g3: 386, g4: 493, g5: 493, '3d': 493};
  const leagueSprite = (n, shiny) => {
    const want = read(LEAGUE, {}).style || '3d', ids = Object.keys(LAST), st = ids.slice(Math.max(0, ids.indexOf(want))).find(x => LAST[x] >= n), r = Object.keys(REG).find(x => n <= REG[x][1]), base = root + 'league/';
    if (st === '3d' && shiny) return `background-image:url(${base}shiny/3d/${Math.floor((n - 1) / 12)}.webp);background-size:1200% 100%;background-position:${(n - 1) % 12 * 100 / 11}% 0`;
    const i = n - REG[r][0], dir = st === '3d' ? '' : (shiny ? `shiny/${st === 'g1' ? 'g2' : st}/` : st + '/');
    return `${st === '3d' ? '' : 'image-rendering:pixelated;'}background-image:url(${base}${dir}${r}.webp);background-size:1200% 1300%;background-position:${i % 12 * 100 / 11}% ${Math.floor(i / 12) * 100 / 12}%`;
  };
  VIEWS.shinies = box => load('RBX_DEX', box, () => {
    const L = t(), names = lang === 'de' ? window.RBX_DEX.de : window.RBX_DEX.en, s = read(LEAGUE, {}), got = s.shiny || {}, count = Object.keys(got).length, regionOf = n => Object.keys(REG).find(r => n <= REG[r][1]);
    const fill = r => {
      const all = Array.from({length: REG[r][1] - REG[r][0] + 1}, (_, k) => REG[r][0] + k), have = all.filter(n => got[n]), miss = all.filter(n => !got[n]);
      box.innerHTML = `${count ? '' : `<p>${L.noShiny}</p>`}${tabs(Object.entries(NAMES), r, L.league)}<h3 class="rb-count">${NAMES[r]}: ${L.found(have.length, all.length)}</h3><div class="rb-mons">${have.map(n => `<div class="rb-mon"><i style="${leagueSprite(n, true)}"></i>${names[n - 1]}${got[n] > 1 ? ` ×${got[n]}` : ''}</div>`).join('')}${miss.map(n => `<div class="rb-mon no" role="img" aria-label="${names[n - 1]}, ${L.unknown}"><i style="${leagueSprite(n)}"></i>#${n}</div>`).join('')}</div>`;
    };
    let r = s.region in REG ? s.region : 'kanto'; if (count && !Object.keys(got).some(n => regionOf(+n) === r)) r = regionOf(+Object.keys(got)[0]);
    fill(r); onTab(box, fill);
  });

  // ---------- three tasks a day ----------
  // One task for each game, the same for everyone, chosen by the date. The games report what happened with RBX.did():
  // {g: 'l', win, r, ty} for the League, {g: 't', win, foe, v, day} for From Hero, {g: 'q', m, s} for the quizzes.
  // Progress is counted from today's reports, so nothing has to be stored for each task.
  const TYPES = [['W', 'Water', 'Wasser'], ['N', 'Normal', 'Normal'], ['G', 'Grass', 'Pflanzen'], ['Y', 'Flying', 'Flug'], ['B', 'Bug', 'Käfer'], ['D', 'Ground', 'Boden'], ['S', 'Psychic', 'Psycho'], ['F', 'Fire', 'Feuer'], ['P', 'Poison', 'Gift']];
  const FOES = [[26, 'Raichu'], [93, 'Haunter', 'Alpollo'], [94, 'Gengar'], [105, 'Marowak', 'Knogga'], [123, 'Scyther', 'Sichlor'], [184, 'Azumarill'], [214, 'Heracross', 'Skaraborn'], [215, 'Sneasel', 'Sniebel'], [217, 'Ursaring'], [229, 'Houndoom', 'Hundemon'], [286, 'Breloom', 'Kapilz'], [319, 'Sharpedo', 'Tohaido'], [335, 'Zangoose', 'Sengo'], [359, 'Absol'], [417, 'Pachirisu'], [419, 'Floatzel', 'Bojelin'], [452, 'Drapion', 'Piondragi']];
  const STATS = [[0, 'HP', 'KP'], [1, 'Attack', 'Angriff'], [5, 'Speed', 'Initiative']];
  const QUIZ = [['classic', 'Classic', 'Klassisch'], ['sil', 'Who’s That Pokémon?', 'Wer ist das Pokémon?'], ['entry', 'Pokédex Entry', 'Pokédex-Eintrag'], ['stats', 'Stat Guess', 'Statuswerte'], ['dex', 'Dex Number', 'Pokédex-Nummer']];
  const say = x => lang === 'de' && x[2] || x[1];
  const tasksNow = () => {
    const d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), T = t().task, pick = (list, k) => list[(Math.floor(n / 3) * 7 + k * 5) % list.length];
    const saved = raw('rdx-tasks', {}), log = saved.day === day(0) ? saved.log || [] : [], count = f => log.filter(f).length;
    const ty = pick(TYPES, 0), r = pick(Object.keys(NAMES), 1), foe = pick(FOES, 2), st = pick(STATS, 3), q = pick(QUIZ, 4);
    const won = g => e => e.g === g && e.win;
    const league = [
      {text: T.type(say(ty)), have: count(e => won('l')(e) && e.ty.includes(ty[0])), need: 1, href: 'league/'},
      {text: T.two, have: count(won('l')), need: 2, href: 'league/'},
      {text: T.region(NAMES[r]), have: count(e => won('l')(e) && e.r === r), need: 1, href: 'league/#' + r}];
    const total = [
      {text: T.daily, have: count(e => e.g === 't' && e.day), need: 1, href: 'total/'},
      {text: T.foe(say(foe)), have: count(e => won('t')(e) && e.foe === foe[0]), need: 1, href: 'total/#beat=' + foe[0]},
      {text: T.stat(say(st)), have: count(e => e.g === 't' && e.v[st[0]] >= 100), need: 1, href: 'total/'}];
    const quiz = [
      {text: T.any, have: count(e => e.g === 'q' && e.m !== 'hilo'), need: 2, href: 'quiz/'},
      {text: T.run, have: Math.max(0, ...log.filter(e => e.g === 'q' && e.m === 'hilo').map(e => e.s)), need: 5, href: 'quiz/#hilo'},
      {text: T.mode(say(q)), have: count(e => e.g === 'q' && e.m === q[0]), need: 1, href: 'quiz/#' + q[0]}];
    const list = [['league', league[n % 3]], ['total', total[(n + 1) % 3]], ['quiz', quiz[(n + 2) % 3]]].map(([game, x]) => ({game, ...x, have: Math.min(x.have, x.need), done: x.have >= x.need}));
    return {list, done: list.filter(x => x.done).length, saved, log};
  };
  function did(e) {
    const a = tasksNow(), save = {day: day(0), log: [...a.log, e].slice(-60), row: a.saved.row || 0, last: a.saved.last, days: a.saved.days || 0};
    set('rdx-tasks', JSON.stringify(save));
    const b = tasksNow(); if (b.done === a.done) return;
    if (b.done === 3) { save.row = save.last === day(1) ? save.row + 1 : 1; save.last = day(0); save.days++; set('rdx-tasks', JSON.stringify(save)); }
    const tell = () => {
      if (document.querySelector('.rb-toast,.cheer')) return setTimeout(tell, 400); // one thing after the other
      const x = document.createElement('button'); x.type = 'button'; x.className = 'rb-toast task'; x.setAttribute('role', 'status');
      x.innerHTML = `<i>${ICON.tick}</i><span>${b.done === 3 ? t().tasksDone : t().taskDone}<small>${b.done === 3 ? (save.row > 1 ? t().taskRow(save.row) : t().taskBest(save.days)) : t().taskOpen(b.done)}</small></span>`;
      x.onclick = () => { x.remove(); show('tasks'); }; document.body.append(x); setTimeout(() => x.remove(), 6000);
    };
    setTimeout(tell, 900);
  }
  const dots = list => list.map(x => `<i class="rb-dot${x.done ? ' on' : ''}">${x.done ? ICON.tick : ''}</i>`).join('');
  const tasks = box => { const {list, done} = tasksNow(); box.innerHTML = `<span>${t().tasks}</span><span class="rb-dots" role="img" aria-label="${t().taskOpen(done)}">${dots(list)}</span>${ICON.go}`; };
  VIEWS.tasks = box => {
    const L = t(), {list, done, saved} = tasksNow(), row = saved.last === day(0) || saved.last === day(1) ? saved.row : 0;
    box.innerHTML = `<p style="margin-top:14px">${L.tasksTxt}</p>${list.map(x => `<a class="rb-task${x.done ? ' done' : ''}" href="${up}${x.href}">${dots([x])}<span><small>${L[x.game]}</small>${x.text}</span>${x.need > 1 ? `<b>${x.have}/${x.need}</b>` : ''}${ICON.go}</a>`).join('')}${done === 3 ? `<p class="rb-allset">${L.tasksDone}</p>` : ''}${row > 1 ? `<p>${L.taskRow(row)}</p>` : saved.days ? `<p>${L.taskBest(saved.days)}</p>` : ''}`;
    box.onclick = e => { if (e.target.closest('a')) shut(); };
  };

  // ---------- help on the start page ----------
  VIEWS.how = box => { const L = t(); box.innerHTML = `<h3>${L.league}</h3><p>${L.howLeague}</p><a class="rb-go" href="${up}league/">${L.toLeague}</a><h3>${L.total}</h3><p>${L.howTotal}</p><a class="rb-go" href="${up}total/">${L.toTotal}</a><h3>${L.zero}</h3><p>${L.howZero}</p><a class="rb-go" href="${up}zero/">${L.toZero}</a><h3>${L.quiz}</h3><p>${L.howQuiz}</p><a class="rb-go" href="${up}quiz/">${L.toQuiz}</a>`; };

  // The team of a won League battle also counts as caught. Says if it is a new one.
  const add = (name, n) => {
    const got = raw('rdx-caught', {}), nums = caughtNums(); if (got[name] || nums?.has(n)) return false;
    got[name] = {d: day(0), l: 1}; set('rdx-caught', JSON.stringify(got)); return true;
  };
  return {on, bar, tip, tasks, did, install, show, add, nums: caughtNums, refresh: () => refresh(true), close: shut, get open() { return win && !win.classList.contains('bye') ? stack.at(-1).id : ''; }, get lang() { return lang; }, get sound() { return get('rdx-sound') !== '0'; }, setSound: v => set('rdx-sound', v ? '1' : '0')};
})();
