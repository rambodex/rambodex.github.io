{
// This file runs three pages: /league/ has the trainers ("Road to Glory"), /total/ has "From Hero" with the daily challenge
// and the bosses, /zero/ has "To Zero", where the total has to stay under the weakest Pokémon of a region.
// All use the pictures in /league/ and the same saved progress.
const PAGE = document.documentElement.dataset.page || 'league', TOTAL = PAGE === 'total', LOW = PAGE === 'zero', AT = '../league/';
// ---------- game data ----------
const REGIONS = {
  kanto:  {name: 'Kanto',  color: '#c62828', from: 1,   to: 151, legends: true,  row: 0},
  johto:  {name: 'Johto',  color: '#9a6200', from: 152, to: 251, legends: true,  row: 1},
  hoenn:  {name: 'Hoenn',  color: '#08714a', from: 252, to: 386, legends: false, row: 2},
  sinnoh: {name: 'Sinnoh', color: '#3d5c9f', from: 387, to: 493, legends: false, row: 3},
};
// To win, the six stats together must be higher than the boss's total.
// Each row: Pokédex number, total, picture, Mega form or not.
// Bosses with their own index: Pokédex number, total, picture, Mega. The index is part of saved progress, friend links and the
// daily challenge, so never change the order here. SHOWN picks the three on the page
// (Rambo's list): a starter, a strong one and the hardest one.
const BOSSES = {
  kanto:  [[6, 534, 0], [149, 600, 1], [150, 680, 2]],
  johto:  [[248, 600, 3], [249, 680, 4], [248, 700, 5, true]],
  hoenn:  [[376, 600, 6], [384, 680, 7], [384, 780, 8, true]],
  sinnoh: [[445, 600, 9], [487, 680, 10], [493, 720, 11]],
};
const SHOWN = {kanto: [0, 1, 2], johto: [1157, 1245, 2], hoenn: [1254, 0, 2], sinnoh: [1392, 0, 2]};
const BIG = {157: 12, 254: 13, 392: 14, 245: 15}; // the big pictures of those without an own index
const TYPE = {Rock: '#94602c', Water: '#1c6fc4', Electric: '#a17800', Grass: '#3a7d2c', Poison: '#8d3bb0', Psychic: '#c0397c', Fire: '#c9401c', Ground: '#8a6531', Ice: '#2a83a0', Fighting: '#a5382c', Ghost: '#65479c', Dragon: '#4a4cc9', Champion: '#3950b8', Flying: '#4d74b8', Bug: '#66801a', Normal: '#7a6b5e', Steel: '#557086', Dark: '#4f4257'};
const mon = n => DEX[n - 1];
const bst = n => mon(n).slice(2).reduce((a, b) => a + b, 0);
const region = n => Object.keys(REGIONS).find(r => n >= REGIONS[r].from && n <= REGIONS[r].to);
// Sprite styles. A game only has the Pokémon known at the time, so newer ones use the next style that has them.
const STYLES = [['g1', 'Gen 1', 151], ['g2', 'Gen 2', 251], ['g3', 'Gen 3', 386], ['g4', 'Gen 4', 493], ['g5', 'Gen 5', 493], ['3d', '3D', 493]];
const styleFor = (n, want = save.style) => STYLES.slice(Math.max(0, STYLES.findIndex(x => x[0] === want))).find(x => x[2] >= n)[0];
const sheet = (n, want) => { const st = styleFor(n, want); return AT + (st === '3d' ? '' : st + '/') + region(n) + '.webp'; };
// A boss is one of BOSSES, or any Pokémon of the region: then the index is 1000 + its Pokédex number.
const bossRow = (r, i) => BOSSES[r][i] || [i - 1000, bst(i - 1000), BIG[i - 1000] ?? -1];
// The weakest Pokémon of each region is the opponent of the kind "low", with the index 0. "odds": 1 in ... tries works with the best picks.
const LOWEST = {kanto: {n: 10, odds: 90}, johto: {n: 191, odds: 135}, hoenn: {n: 298, odds: 90}, sinnoh: {n: 401, odds: 325}};
const foeRow = (r, kind, i) => kind === 'low' ? [LOWEST[r].n, bst(LOWEST[r].n), -1] : bossRow(r, i);
const PAGE_OF = {league: 'league', boss: 'total', low: 'zero'}; // the page of each kind of battle
const bossIndex = (r, n) => { const i = BOSSES[r].findIndex(b => b[0] === n && !b[3]); return i < 0 ? 1000 + n : i; };
// Gen 1 had no shiny Pokémon, so that style borrows the Gen 2 picture.
const SHINY = 4096; // one in ...
// 3D shinies come twelve to a file, so a file is small and loads at once.
const shinySheet = n => styleFor(n) === '3d' ? `${AT}shiny/3d/${Math.floor((n - 1) / 12)}.webp` : sheet(n).replace(AT, AT + 'shiny/').replace('g1/', 'g2/');
const shinyStyle = n => styleFor(n) === '3d' ? `background-image:url(${shinySheet(n)});background-size:1200% 100%;background-position:${(n - 1) % 12 * 100 / 11}% 0` : monStyle(n).replace(sheet(n), shinySheet(n));
const goalOf = (r, kind, i) => kind === 'league' ? TEAMS[r][i][2].reduce((a, n) => a + bst(n), 0) : foeRow(r, kind, i)[1];

// ---------- saved progress, on this device ----------
const KEY = 'rdx-league'; // the rdx prefix puts it into Rambodex's save codes and "delete everything"
let save;
const load = () => {
  save = {region: 'kanto', sound: true, style: '3d', rec: {}, shiny: {}};
  try { save = {...save, ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch {}
  save.sound = RBX.sound; // one switch for the whole site
};
load();
// Daily wins, for the trainer card. A win from before this counter existed is counted when the page opens.
const countDaily = () => { if (save.daily?.done === 'win' && !save.daily.counted) { save.daily.counted = true; save.days = (save.days || 0) + 1; } };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const recKey = (r, kind, i) => `${r}.${kind}.${i}`;
const rec = (r, kind, i) => save.rec[recKey(r, kind, i)] || {tries: 0, wins: 0, best: 0};

// ---------- English and German ----------
const TXT = {
  en: {
    start: 'Rambodex start page', title: 'Road to Glory', region: 'Region', sound: 'Sound', langs: 'Language',
    gym: n => `Gym ${n}`, elite: 'Elite Four', champ: 'Champion', complete: r => `${r} complete!`, goal: 'Goal', beat: 'Boss', battle: 'Battle', rematch: 'Rematch',
    best: 'Best', newBest: 'New best score!',
    daily: 'Daily challenge', dailySub: 'Same cards for everyone. 3 hearts a day.', dailyOn: n => `Pick ${n} of 6 is waiting for you.`, dailyDone: (a, b, w) => w ? `Beaten: ${a} of ${b}.` : `Not beaten. Best try: ${a} of ${b}.`, hearts: n => n === 1 ? '1 heart left' : `${n} hearts left`, sameCards: 'The same cards come again.', onTry: n => ` on try ${n} of 3`, soon: x => `Next one in ${x}.`, play: 'Play', goOn: 'Continue', see: 'Result',
    shinies: 'Shinies', inDex: 'in your Pokédex', newDex: n => `${n} new in your Pokédex.`,
    resume: (n, k) => `Continue: ${n}, ${k} of 6`,
    how: 'How to play', gotIt: 'Got it', shiny: 'Shiny',
    guide: (r, leg) => [
      ['Pick your opponent', 'Start with the first gym leader. Every trainer is harder than the last.'],
      ['Keep one Pokémon', `Six Pokémon spin. Tap one to keep it, and the rest spin again until you have six. The ${r} League has only ${r} Pokémon, ${leg ? 'legendaries included' : 'without legendaries'}.`],
      ['Fill your Pokédex', 'Win the battle and your six Pokémon land in your Pokédex. A small Poké Ball marks the ones you already have.'],
      ['Reach the goal', 'Each Pokémon adds all its base stats together. You see the number only after you pick, so go for the strongest.'],
      ['Look out for shinies', 'Any Pokémon can be shiny, with a chance of 1 in 4096. The stats stay the same.'],
    ],
    guideTotal: r => [
      ['Pick a boss', 'Play the daily challenge with 3 hearts, take on a boss, or choose any Pokémon you want to beat.'],
      ['Keep one Pokémon', `Six Pokémon from ${r} spin. Tap one to keep it, and the rest spin again until you have six.`],
      ['Each card is one stat', 'A card counts only for the stat written on it. So put a fast Pokémon in Speed and a strong one in Attack.'],
      ['Beat the total', 'Your six stats together must be higher than the boss’s total.'],
      ['Fill your Pokédex', 'Win and your six Pokémon land in your Pokédex. Any of them can be shiny, with a chance of 1 in 4096.'],
    ],
    sprites: 'Sprites', league: r => `${r} League`, beaten: n => `${n} of 13 beaten`, isBeaten: 'beaten', total: 'From Hero',
    totalRules: r => `Every card is one stat: HP, Attack, Defense and so on. Build one Pokémon from six and beat the boss’s total. Any ${r} Pokémon can appear here.`,
    any: 'Choose any Pokémon', anySub: (r, n) => `All ${n} from ${r}`, other: 'Choose another', pickTitle: 'Who do you want to beat?', find: 'Search by name or number', strong: 'Strongest first', order: 'Pokédex order', none: 'No Pokémon found.', nBeaten: (n, all) => `${n} of ${all} beaten`,
    saved: 'Progress is saved on this device. Fan-made game, not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company.', legal: 'Legal notice', privacy: 'Privacy', reset: 'Reset my progress', bosses: r => `${r} bosses`,
    back: 'Back to all trainers', team: n => `${n}’s team`, tries: n => `Try ${n}`, bossRules: 'Beat its total with one stat from each Pokémon.', you: 'You',
    spinning: 'Spinning', kept: 'kept', keepThis: 'keep this one', result: 'Result', pick: n => `Pick ${n} of 6`,
    overGoal: d => `You did it, ${d} over the goal.`, overBoss: d => `You did it, ${d} over the boss.`, exact: 'You did it, exactly on the goal!', close: 'So close! ', short: d => `${d} short.`, tie: 'A tie. You needed one more point!',
    next: n => `Next: ${n}`, again: 'Try again', all: 'All trainers', allBoss: 'All bosses', backBoss: 'Back to all bosses', victory: 'Victory!', reached: 'Goal reached! Finish your team.', keep1: 'Keep one. The others spin again.', keepStat: 'Keep one in its stat. The others spin again.', need: (n, a) => `${n} to go, about ${a} per pick.`, lost: 'Not enough',
    share: 'Share', shareTitle: 'Share your result', save: 'Save picture', copy: 'Copy text and link', copied: 'Copied!', copyFail: 'Copying did not work here.', close2: 'Close', hold: 'Or press and hold the picture to save it.', making: 'Making your picture…', failed: 'The picture could not be made. Please try again.',
    can: n => `Can you beat ${n}?`, iBeat: n => `I beat ${n}!`, almost: n => `${n} beat me`,
    stat: ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'], mega: 'Mega ',
    badge: n => `${n} Badge`, gotBadge: n => `You earned the ${n}!`, won: n => `${n} is beaten.`, champOf: r => `You are the ${r} champion!`,
    dare: 'Challenge a friend', dareBack: 'Send your score', friend: 'Friend', dareCopied: 'Link copied', dareText: (n, s) => `I got ${s} against ${n}. You get the same cards. Can you beat me?`, dareManual: 'Copy this link and send it to your friend:',
    vsTitle: 'Your friend challenges you!', vsScore: s => `Your friend got <b>${s}</b>.`, vsRule: league => league ? 'Six Pokémon spin and you keep one. Do that six times and get the highest total. You both get the same cards.' : 'Every card counts for one stat. Keep six Pokémon and get the highest total. You both get the same cards.', vsGo: 'Take the challenge', vsNo: 'Not now',
    vsWin: d => `You beat your friend by ${d}!`, vsLose: d => `Your friend is ${d} ahead.`, vsTie: 'You and your friend are tied!', vsFree: 'You know these cards already, so this try is just for fun.',
    low: { // texts of the page /zero/ that differ
      total: 'To Zero', beat: 'Stay under', bossRules: 'Build something even weaker.', allBoss: 'All regions', backBoss: 'Back to all regions',
      rules: 'Every card is one stat. Build the weakest Pokémon you can from six, with a total below the weakest Pokémon of the region. This one is very hard on purpose.', under: n => `Under ${n}`, tried: n => n === 1 ? '1 try' : `${n} tries`, odds: n => `Chance: 1 in ${n}`, oddsTxt: 'The chances are for perfect picks. Your lowest total is saved, so you can see how close you got.',
      overBoss: d => `You did it, ${d} under!`, short: d => `${d} too many.`, tie: 'A tie. One point less and you had it!', need: (n, a) => `${n} left to spend, about ${a} per pick.`, reached: 'Over the limit. Finish for your best score.', keepStat: 'Keep the lowest one. The others spin again.', lost: 'Too strong',
      can: n => `Can you go below ${n}?`, iBeat: n => `Weaker than ${n}!`, almost: n => `${n} is still weaker`, won: n => `You built something weaker than ${n}!`,
      dareText: (n, s) => `I got down to ${s}, and ${n} is the limit. You get the same cards. Can you go lower?`, vsRule: () => 'Every card counts for one stat. Keep six Pokémon and get the lowest total. You both get the same cards.',
      guideTotal: () => [
        ['Pick a region', 'Each region has one goal: its weakest Pokémon. Your total has to be lower.'],
        ['Keep one Pokémon', 'Six Pokémon of the region spin. Tap one to keep it, and the rest spin again until you have six.'],
        ['Each card is one stat', 'A card counts only for the stat written on it. So look for a slow Pokémon for Speed and a frail one for HP.'],
        ['Stay low', 'Add up as little as you can. Every point counts. The chance under each Pokémon is for perfect picks, so real tries win less often.'],
        ['Fill your Pokédex', 'Win and your six Pokémon land in your Pokédex. Any of them can be shiny, with a chance of 1 in 4096.'],
      ],
    },
  },
  de: {
    start: 'Rambodex-Startseite', title: 'Road to Glory', region: 'Region', sound: 'Ton', langs: 'Sprache',
    gym: n => `Arena ${n}`, elite: 'Top Vier', champ: 'Champ', complete: r => `${r} geschafft!`, goal: 'Ziel', beat: 'Boss', battle: 'Kämpfen', rematch: 'Nochmal',
    best: 'Rekord', newBest: 'Neuer Rekord!',
    daily: 'Tages-Challenge', dailySub: 'Dieselben Karten für alle. 3 Herzen pro Tag.', dailyOn: n => `Wahl ${n} von 6 wartet auf dich.`, dailyDone: (a, b, w) => w ? `Besiegt: ${a} von ${b}.` : `Nicht besiegt. Bester Versuch: ${a} von ${b}.`, hearts: n => n === 1 ? 'Noch 1 Herz' : `Noch ${n} Herzen`, sameCards: 'Es kommen dieselben Karten.', onTry: n => ` im ${n}. von 3 Versuchen`, soon: x => `Die nächste kommt in ${x}.`, play: 'Spielen', goOn: 'Weiter', see: 'Ergebnis',
    shinies: 'Shinys', inDex: 'in deinem Pokédex', newDex: n => `${n} neu in deinem Pokédex.`,
    resume: (n, k) => `Weiter: ${n}, ${k} von 6`,
    how: 'So geht’s', gotIt: 'Alles klar', shiny: 'Shiny',
    guide: (r, leg) => [
      ['Such dir einen Gegner aus', 'Fang mit der ersten Arena an. Jeder Trainer ist schwerer als der davor.'],
      ['Behalte ein Pokémon', `Sechs Pokémon drehen sich. Tippe auf eins, um es zu behalten. Der Rest dreht sich neu, bis du sechs hast. In der ${r}-Liga gibt es nur Pokémon aus ${r}, ${leg ? 'auch legendäre' : 'aber keine legendären'}.`],
      ['Fülle deinen Pokédex', 'Gewinne den Kampf, dann landen deine sechs Pokémon in deinem Pokédex. Ein kleiner Pokéball zeigt, welche du schon hast.'],
      ['Erreiche das Ziel', 'Bei jedem Pokémon zählen alle Basiswerte zusammen. Die Zahl siehst du erst nach deiner Wahl, also nimm das stärkste.'],
      ['Halte Ausschau nach Shinys', 'Jedes Pokémon kann ein Shiny sein, mit einer Chance von 1 zu 4096. Die Werte bleiben gleich.'],
    ],
    guideTotal: r => [
      ['Such dir einen Boss aus', 'Spiel die Tages-Challenge mit 3 Herzen, nimm einen Boss oder wähle ein beliebiges Pokémon, das du schlagen willst.'],
      ['Behalte ein Pokémon', `Sechs Pokémon aus ${r} drehen sich. Tippe auf eins, um es zu behalten. Der Rest dreht sich neu, bis du sechs hast.`],
      ['Jede Karte ist ein Wert', 'Eine Karte zählt nur für den Wert, der darauf steht. Nimm also ein schnelles Pokémon für Initiative und ein starkes für Angriff.'],
      ['Schlage den Gesamtwert', 'Deine sechs Werte zusammen müssen über dem Gesamtwert des Bosses liegen.'],
      ['Fülle deinen Pokédex', 'Gewinne, dann landen deine sechs Pokémon in deinem Pokédex. Jedes davon kann ein Shiny sein, mit einer Chance von 1 zu 4096.'],
    ],
    sprites: 'Sprites', league: r => `${r}-Liga`, beaten: n => `${n} von 13 besiegt`, isBeaten: 'besiegt', total: 'From Hero',
    totalRules: r => `Jede Karte steht für einen Wert: KP, Angriff, Verteidigung und so weiter. Baue aus sechs Pokémon eins zusammen und schlage den Gesamtwert des Bosses. Hier kann jedes Pokémon aus ${r} vorkommen.`,
    any: 'Beliebiges Pokémon wählen', anySub: (r, n) => `Alle ${n} aus ${r}`, other: 'Anderes wählen', pickTitle: 'Wen willst du schlagen?', find: 'Name oder Nummer suchen', strong: 'Stärkste zuerst', order: 'Pokédex-Folge', none: 'Kein Pokémon gefunden.', nBeaten: (n, all) => `${n} von ${all} besiegt`,
    saved: 'Dein Fortschritt wird auf diesem Gerät gespeichert. Fanprojekt, nicht verbunden mit Nintendo, Creatures, GAME FREAK oder The Pokémon Company.', legal: 'Impressum', privacy: 'Datenschutz', reset: 'Fortschritt zurücksetzen', bosses: r => `Bosse aus ${r}`,
    back: 'Zurück zu allen Trainern', team: n => (/[sxzß]$/.test(n) ? `${n}’` : `${n}s`) + ' Team', tries: n => `Versuch ${n}`, bossRules: 'Schlage seinen Gesamtwert mit je einem Wert pro Pokémon.', you: 'Du',
    spinning: 'Dreht sich', kept: 'behalten', keepThis: 'dieses behalten', result: 'Ergebnis', pick: n => `Wahl ${n} von 6`,
    overGoal: d => `Geschafft, ${d} über dem Ziel!`, overBoss: d => `Geschafft, ${d} über dem Boss!`, exact: 'Geschafft, genau das Ziel getroffen!', close: 'Ganz knapp! ', short: d => `Dir fehlen ${d}.`, tie: 'Gleichstand. Dir fehlt ein einziger Punkt!',
    next: n => `Weiter: ${n}`, again: 'Nochmal', all: 'Alle Trainer', allBoss: 'Alle Bosse', backBoss: 'Zurück zu allen Bossen', victory: 'Sieg!', reached: 'Ziel erreicht! Mach dein Team noch voll.', keep1: 'Behalte eins. Die anderen drehen sich neu.', keepStat: 'Behalte eins für seinen Wert. Die anderen drehen sich neu.', need: (n, a) => `Noch ${n}, etwa ${a} pro Wahl.`, lost: 'Nicht genug',
    share: 'Teilen', shareTitle: 'Teile dein Ergebnis', save: 'Bild speichern', copy: 'Text und Link kopieren', copied: 'Kopiert!', copyFail: 'Kopieren klappt hier nicht.', close2: 'Schließen', hold: 'Oder halte das Bild gedrückt, um es zu speichern.', making: 'Dein Bild wird erstellt…', failed: 'Das Bild konnte nicht erstellt werden. Versuch es bitte nochmal.',
    can: n => `Schaffst du ${n}?`, iBeat: n => `${n} besiegt!`, almost: n => `${n} war stärker`,
    stat: ['KP', 'Angriff', 'Verteid.', 'Sp.-Ang.', 'Sp.-Vert.', 'Initiative'], mega: 'Mega-',
    badge: n => n, gotBadge: n => `Du hast den ${n} gewonnen!`, won: n => `${n} ist besiegt.`, champOf: r => `Du bist der Champ von ${r}!`,
    dare: 'Freund herausfordern', dareBack: 'Ergebnis schicken', friend: 'Freund', dareCopied: 'Link kopiert', dareText: (n, s) => `Ich habe ${s} gegen ${n} geschafft. Du bekommst dieselben Karten. Schlägst du mich?`, dareManual: 'Kopiere diesen Link und schick ihn deinem Freund:',
    vsTitle: 'Dein Freund fordert dich heraus!', vsScore: s => `Dein Freund hat <b>${s}</b> geschafft.`, vsRule: league => league ? 'Sechs Pokémon drehen sich und du behältst eins. Das machst du sechsmal und holst den höchsten Gesamtwert. Ihr bekommt beide dieselben Karten.' : 'Jede Karte zählt für einen Wert. Behalte sechs Pokémon und hol den höchsten Gesamtwert. Ihr bekommt beide dieselben Karten.', vsGo: 'Herausforderung annehmen', vsNo: 'Jetzt nicht',
    vsWin: d => `Du liegst ${d} vor deinem Freund!`, vsLose: d => `Dein Freund liegt ${d} vorne.`, vsTie: 'Gleichstand mit deinem Freund!', vsFree: 'Du kennst diese Karten schon, also zählt dieser Versuch nur zum Spaß.',
    low: {
      total: 'To Zero', beat: 'Bleib unter', bossRules: 'Baue etwas noch Schwächeres.', allBoss: 'Alle Regionen', backBoss: 'Zurück zu allen Regionen',
      rules: 'Jede Karte steht für einen Wert. Baue aus sechs Pokémon das schwächste, das du schaffst. Sein Gesamtwert muss unter dem schwächsten Pokémon der Region liegen. Das ist mit Absicht sehr schwer.', under: n => `Unter ${n}`, tried: n => n === 1 ? '1 Versuch' : `${n} Versuche`, odds: n => `Chance: 1 zu ${n}`, oddsTxt: 'Die Chancen gelten für perfekte Entscheidungen. Dein tiefster Gesamtwert wird gespeichert, damit du siehst, wie nah du dran warst.',
      overBoss: d => `Geschafft, ${d} darunter!`, short: d => `${d} zu viel.`, tie: 'Gleichstand. Ein Punkt weniger hätte gereicht!', need: (n, a) => `Noch ${n} übrig, etwa ${a} pro Wahl.`, reached: 'Über der Grenze. Spiel zu Ende für deinen Bestwert.', keepStat: 'Behalte das schwächste. Die anderen drehen sich neu.', lost: 'Zu stark',
      can: n => `Kommst du unter ${n}?`, iBeat: n => `Schwächer als ${n}!`, almost: n => `${n} ist noch schwächer`, won: n => `Du hast etwas Schwächeres als ${n} gebaut!`,
      dareText: (n, s) => `Ich bin auf ${s} runtergekommen, die Grenze ist ${n}. Du bekommst dieselben Karten. Kommst du tiefer?`, vsRule: () => 'Jede Karte zählt für einen Wert. Behalte sechs Pokémon und hol den niedrigsten Gesamtwert. Ihr bekommt beide dieselben Karten.',
      guideTotal: () => [
        ['Such dir eine Region aus', 'Jede Region hat ein Ziel: ihr schwächstes Pokémon. Dein Gesamtwert muss darunter liegen.'],
        ['Behalte ein Pokémon', 'Sechs Pokémon der Region drehen sich. Tippe auf eins, um es zu behalten. Der Rest dreht sich neu, bis du sechs hast.'],
        ['Jede Karte ist ein Wert', 'Eine Karte zählt nur für den Wert, der darauf steht. Such also ein langsames Pokémon für Initiative und ein zerbrechliches für KP.'],
        ['Bleib unten', 'Sammle so wenig Punkte wie möglich. Jeder Punkt zählt. Die Chance unter jedem Pokémon gilt für perfekte Entscheidungen, echte Versuche klappen also seltener.'],
        ['Fülle deinen Pokédex', 'Gewinne, dann landen deine sechs Pokémon in deinem Pokédex. Jedes davon kann ein Shiny sein, mit einer Chance von 1 zu 4096.'],
      ],
    },
  },
};
const TYPE_DE = {Rock: 'Gestein', Water: 'Wasser', Electric: 'Elektro', Grass: 'Pflanze', Poison: 'Gift', Psychic: 'Psycho', Fire: 'Feuer', Ground: 'Boden', Ice: 'Eis', Fighting: 'Kampf', Ghost: 'Geist', Dragon: 'Drache', Flying: 'Flug', Bug: 'Käfer', Normal: 'Normal', Steel: 'Stahl', Dark: 'Unlicht'};
let lang = RBX.lang;
if (LOW) for (const l in TXT) Object.assign(TXT[l], TXT[l].low);
const t = () => TXT[lang];
const monName = n => lang === 'de' ? DEX_DE[n - 1] : mon(n)[1];
const foeName = (r, kind, i) => { if (kind === 'league') return lang === 'de' ? TEAMS_DE[r][i] : TEAMS[r][i][0]; const b = foeRow(r, kind, i); return (b[3] ? t().mega : '') + monName(b[0]); };
const badgeName = (r, i) => t().badge((lang === 'de' ? BADGES_DE : BADGES)[r][i]);
const typeName = ty => lang === 'de' ? TYPE_DE[ty] : ty;

// ---------- drawing helpers ----------
const app = document.getElementById('app'), live = document.getElementById('live');
const $ = (s, el = app) => el.querySelector(s);
const cell = (i, cols, rows) => `${i % cols * 100 / (cols - 1)}% ${Math.floor(i / cols) * 100 / (rows - 1)}%`;
const monStyle = (n, want) => { const r = region(n); return `${styleFor(n, want) === '3d' ? '' : 'image-rendering:pixelated;'}background-image:url(${sheet(n, want)});background-size:1200% 1300%;background-position:${cell(n - REGIONS[r].from, 12, 13)}`; };
const trainer = (r, i) => `<span class="px" style="background-position:${cell(REGIONS[r].row * 13 + i, 13, 4)}"></span>`;
const prize = (r, i) => i < 8 ? `<span class="badge" style="background-image:url(${AT}badges.webp);background-size:800% 400%;background-position:${cell(REGIONS[r].row * 8 + i, 8, 4)}"></span>` : '<span class="medal"></span>';
const bossArt = ([n, , i, mega]) => i < 0 || (!mega && styleFor(n) !== '3d') ? `<span class="boss" style="${monStyle(n)}"></span>` : `<span class="boss" style="background-image:url(${AT}bosses-2.webp);background-size:400% 400%;background-position:${cell(i, 4, 4)}"></span>`;
const ICON = {
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.5 2 12 2 8a5.3 5.3 0 0 1 10-2.4A5.3 5.3 0 0 1 22 8c0 4-3 7.5-10 13z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  on: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>',
  off: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/></svg>',
};
const soundBtn = () => `<button class="icon" id="sound" aria-pressed="${save.sound}" aria-label="${t().sound}">${save.sound ? ICON.on : ICON.off}</button>`;

// ---------- smooth changes ----------
const calmly = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const sheets = new Map(), loaded = new Set();
const need = url => { if (!sheets.has(url)) sheets.set(url, new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => { loaded.add(url); ok(); }; im.src = url; })); return sheets.get(url); };
// Pictures that are still loading stay invisible and then fade in, instead of popping up.
const fadeIn = root => root.querySelectorAll('.mon,.boss,.px,.badge').forEach(el => {
  const url = el.classList.contains('px') ? AT + 'trainers.png' : (el.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1];
  if (!url || loaded.has(url)) return;
  el.classList.add('wait'); need(url).then(() => el.classList.remove('wait'));
});
// A still copy of the old screen fades out over the new one.
function ghost() {
  document.querySelector('.ghost')?.remove();
  if (calmly() || document.hidden || !app.querySelector('.home,.fight')) return;
  const g = document.createElement('div'), copy = app.firstElementChild.cloneNode(true);
  copy.querySelector('.cheer')?.remove(); copy.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); copy.style.marginTop = -scrollY + 'px';
  g.className = 'ghost'; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.style.setProperty('--c', getComputedStyle(document.documentElement).getPropertyValue('--c')); g.append(copy);
  document.body.append(g); g.addEventListener('animationend', e => { if (e.target === g) g.remove(); }); setTimeout(() => g.remove(), 900);
}
const enter = () => { fadeIn(app); if (!calmly()) app.firstElementChild.classList.add('enter'); };
const shut = d => { if (calmly()) return d.close(); if (d.classList.contains('bye')) return; d.classList.add('bye'); setTimeout(() => d.close(), 170); };
document.addEventListener('cancel', e => { if (e.target.matches?.('dialog:not(.rb-dlg)')) { e.preventDefault(); shut(e.target); } }, true);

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
// The sound of a win: the badge rushes in, lands with a thud, and a fanfare follows. The champion's is longer.
const slide = (from, to, len, when, type, vol) => {
  if (!save.sound) return;
  try {
    ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + len * .7); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + len);
  } catch {}
};
const fanfare = big => {
  const at = calmly() ? 0 : .5;
  if (at) { slide(180, 1400, .5, 0, 'triangle', .05); slide(170, 45, .3, .47, 'sine', .3); }
  [[523, 0, .12], [523, .13, .12], [523, .26, .12], [698, .39, .34], [659, .75, .16], [784, .92, .16], [1047, 1.09, .7]].concat(big ? [[880, 1.8, .16], [988, 1.97, .16], [1175, 2.14, .16], [1319, 2.31, .9]] : [])
    .forEach(([f, w, len]) => { beep(f, len, at + w, 'square', .035); beep(f / 2, len, at + w, 'triangle', .07); beep(f * 1.26, len, at + w, 'triangle', .03); });
};
const tune = notes => notes.forEach((f, i) => beep(f, .16, i * .11));

// ---------- home ----------
let game = null, timers = [];
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

const bestOf = (r, kind, i) => { const b = rec(r, kind, i).best; return b ? `<small>${t().best} ${b}</small>` : ''; };
function dailyCard() {
  const L = t(), d = daily(), mine = myDaily(d), left = HEARTS - mine.lost.length, mins = Math.ceil((new Date(new Date().setHours(24, 0, 0, 0)) - Date.now()) / 6e4);
  const sub = mine.done ? L.dailyDone(mine.done === 'win' ? mine.total : Math.max(...mine.lost), goalOf(d.r, 'boss', d.i), mine.done === 'win') + ' ' + L.soon(mins > 60 ? Math.round(mins / 60) + ' h' : mins + ' min')
    : mine.p.length && !mine.retry ? L.dailyOn(mine.p.length + 1) : mine.lost.length ? L.sameCards : L.dailySub;
  return `<button class="daily${mine.done ? ' over' : ''}" id="daily" style="--t:${REGIONS[d.r].color}">${bossArt(bossRow(d.r, d.i))}<span><b>${L.daily}</b><i>${foeName(d.r, 'boss', d.i)}, ${REGIONS[d.r].name}</i>${heartRow(left)}<small>${sub}</small></span><em>${mine.done ? L.see : mine.p.length || mine.lost.length ? L.goOn : L.play}</em></button>`;
}
function leagueHome(r, tabs) {
  const L = t(), R = REGIONS[r], T = TEAMS[r], won = T.map((_, i) => rec(r, 'league', i).wins > 0), n = won.filter(Boolean).length;
  const next = won.indexOf(false), h = next < 0 ? 12 : next, type = T[h][1], name = foeName(r, 'league', h), role = i => i < 8 ? L.gym(i + 1) : i < 12 ? L.elite : L.champ;
  return `${tabs}
  <div class="cols"><div>
    <section class="hero">${trainer(r, h)}<div>
      <p>${next < 0 ? L.complete(R.name) : role(h) + (type === 'Champion' ? '' : ', ' + typeName(type))}</p>
      <h2>${name}</h2><p>${L.goal} <b>${goalOf(r, 'league', h)}</b></p>
      <button class="btn" id="play" data-kind="league" data-i="${h}">${next < 0 ? L.rematch : L.battle}</button></div></section>
    <div class="two"><button class="btn alt" id="shinies">${ICON.star}${L.shinies} ${Object.keys(save.shiny).length}</button></div>
  </div><div>
    <div class="sec"><h2>${L.league(R.name)}</h2><p>${L.beaten(n)}</p></div>
    <div class="grid">${T.map(([, ty], i) => { const nm = foeName(r, 'league', i), g = goalOf(r, 'league', i); return `<button class="tr${won[i] ? ' won' : ''}" id="t${i}" data-kind="league" data-i="${i}" style="--t:${TYPE[ty]}" aria-label="${nm}, ${L.goal} ${g}${won[i] ? ', ' + L.isBeaten : ''}"><span class="top">${trainer(r, i)}${prize(r, i)}</span><span class="nm">${nm}<b>${g}</b>${bestOf(r, 'league', i)}</span></button>`; }).join('')}</div>
  </div></div>`;
}
function totalHome(r, tabs) {
  const L = t(), R = REGIONS[r];
  return `${dailyCard()}
  <p class="note rule">${L.totalRules(R.name)}</p>
  ${tabs}
  <div class="sec"><h2>${L.bosses(R.name)}</h2></div>
  <div class="bosses">${SHOWN[r].map(i => [bossRow(r, i), i]).map(([b, i], k) => `<button class="bs${rec(r, 'boss', i).wins ? ' won' : ''}" id="b${k}" data-kind="boss" data-i="${i}"><span class="top">${bossArt(b)}</span><span class="nm">${foeName(r, 'boss', i)}<b>${b[1]}</b>${bestOf(r, 'boss', i)}</span></button>`).join('')}</div>
  <button class="btn any" id="any">${L.any}<small>${L.anySub(R.name, R.to - R.from + 1)}</small></button>`;
}
function lowHome() {
  const L = t();
  return `<p class="note rule">${L.rules}</p>
  <div class="lows">${Object.keys(REGIONS).map(r => { const q = rec(r, 'low', 0), [n, goal] = foeRow(r, 'low', 0); return `<button class="bs${q.wins ? ' won' : ''}" id="w-${r}" data-kind="low" data-i="0" data-in="${r}" style="--deep:color-mix(in oklab,${REGIONS[r].color},#0d0b1c 45%);--dark:color-mix(in oklab,${REGIONS[r].color},#0d0b1c 70%)"><span class="top">${bossArt([n, goal, -1])}</span><span class="nm"><i>${REGIONS[r].name}</i>${monName(n)}<b>${L.under(goal)}</b><small>${L.odds(LOWEST[r].odds)}</small><small>${q.best ? `${L.best} ${q.best}, ` : ''}${q.tries ? L.tried(q.tries) : '&nbsp;'}</small></span></button>`; }).join('')}</div>
  <p class="note">${L.oddsTxt}</p>`;
}
let homeDay = '', homeY = 0; // where the player was in the list
document.addEventListener('visibilitychange', () => { if (!document.hidden && !game && homeDay !== today() && !document.querySelector('dialog')) home(); }); // a new day has started
// Another page may have saved something since: read it again before this page writes its own copy back.
addEventListener('storage', e => { if (e.key === KEY) { load(); if (!game && !document.querySelector('dialog')) home(); } });
addEventListener('pageshow', e => { if (e.persisted) { load(); if (!game) home(); } });

function home() {
  homeDay = today(); const back = !!game; ghost();
  if (game && !game.daily) paused = !game.done && game.total ? game : null;
  clearTimers(); game = null;
  const r = save.region, R = REGIONS[r];
  document.documentElement.style.setProperty('--c', LOW ? '#7a3c1d' : R.color);
  const L = t();
  const resumeBtn = paused ? `<button class="btn resume" id="resume">${L.resume(foeName(paused.r, paused.kind, paused.i), paused.cards.filter(c => c.kept).length + 1)}</button>` : '';
  const tabs = `<nav class="tabs" aria-label="${L.region}">${Object.keys(REGIONS).map(k => `<button id="tab-${k}" data-region="${k}" aria-pressed="${k === r}">${REGIONS[k].name}</button>`).join('')}</nav>`;
  document.documentElement.lang = lang;
  app.innerHTML = `<div class="home${PAGE === 'league' ? '' : ' tot'}">
  <header class="rb-bar">${RBX.bar(PAGE)}</header>
  ${resumeBtn}${LOW ? lowHome() : TOTAL ? totalHome(r, tabs) : leagueHome(r, tabs)}
  <footer><p>${L.saved} <a href="../quiz/#legal">${L.legal}</a> · <a href="../quiz/#privacy">${L.privacy}</a></p><button id="reset">${L.reset}</button></footer></div>`;
  if (back) { enter(); window.scrollTo(0, homeY); } else fadeIn(app);
  need(sheet(R.to)); if (TOTAL) setTimeout(() => need(sheet(REGIONS[daily().r].to)), 1500); // so battles start at once
}

// ---------- battle ----------
const pool = g => {
  const R = REGIONS[g.r], kept = g.cards.filter(c => c.kept).map(c => c.n), out = [];
  for (let n = R.from; n <= R.to; n++) if (!kept.includes(n) && (g.kind !== 'league' || R.legends || !LEGENDS.includes(n))) out.push(n);
  return out;
};
const value = (g, c, i) => g.kind === 'league' ? bst(c.n) : mon(c.n)[2 + i];

// ---------- daily challenge ----------
// Everything comes from the date, so all players get the same opponent and the same cards. Changing this code changes the day's cards.
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const seeded = str => {
  let a = 2166136261; for (const ch of str) a = Math.imul(a ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), a | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
};
// "ban" leaves Pokémon out. The cards of one turn: slot k always gets the k-th card; a Pokémon you already have is replaced by the next spare one.
const deal = (key, turn, r, kept, open, ban = []) => {
  const {from, to} = REGIONS[r], a = Array.from({length: to - from + 1}, (_, k) => from + k).filter(n => !ban.includes(n)), rnd = seeded(key + '/' + turn);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const spare = a.slice(6).filter(n => !kept.includes(n));
  return open.map(k => kept.includes(a[k]) ? spare.shift() : a[k]);
};
// Plays the day's cards with a simple rule and returns the total.
const playOut = (key, r, score) => {
  const kept = [], open = [0, 1, 2, 3, 4, 5]; let total = 0;
  for (let turn = 1; turn <= 6; turn++) {
    const c = deal(key, turn, r, kept, open), p = c.map((n, j) => score(mon(n)[2 + open[j]], open[j])), k = p.indexOf(Math.max(...p));
    kept.push(c[k]); total += mon(c[k])[2 + open[k]]; open.splice(k, 1);
  }
  return total;
};
let dayCache;
const daily = (day = today()) => {
  if (dayCache?.day === day) return dayCache;
  for (let salt = 0; ; salt++) {
    const key = `rambodex-total-${day}-${salt}`, rnd = seeded(key), r = Object.keys(REGIONS)[Math.floor(rnd() * 4)], {from, to} = REGIONS[r], all = DEX.slice(from - 1, to);
    const obvious = playOut(key, r, v => v); // always keep the highest number
    const clever = playOut(key, r, (v, k) => all.filter(d => d[2 + k] < v).length); // keep the card that is best for its stat
    // The boss sits between the two: the obvious way loses, the clever one wins.
    const can = [...BOSSES[r].map((b, i) => [i, b[1]]), ...all.filter(d => bossIndex(r, d[0]) >= 1000).map(d => [1000 + d[0], bst(d[0])])].filter(([, goal]) => goal >= obvious && goal < clever && goal >= 480);
    if (can.length) return dayCache = {day, key, r, i: can[Math.floor(rnd() * can.length)][0]};
  }
};
// Three hearts a day: a lost game costs one, and every try has the same cards.
const HEARTS = 3;
const myDaily = d => save.daily?.key === d.key && save.daily.lost ? save.daily : {key: d.key, p: [], lost: []};
const heartRow = left => `<span class="hearts" role="img" aria-label="${t().hearts(left)}">${Array.from({length: HEARTS}, (_, i) => `<span${i < left ? '' : ' class="gone"'}>${ICON.heart}</span>`).join('')}</span>`;
function startDaily() {
  clearTimers();
  const d = daily(), mine = myDaily(d), R = REGIONS[d.r];
  if (mine.retry) { mine.p = []; mine.retry = false; }
  game = {r: d.r, kind: 'boss', i: d.i, daily: d, mine, goal: goalOf(d.r, 'boss', d.i), total: 0, done: mine.done || null, turn: mine.p.length, tries: 1, seen: !!mine.done, cards: Array.from({length: 6}, () => ({n: R.from, kept: false, spin: true}))};
  mine.p.forEach(([k, n, shiny]) => { game.cards[k] = {n, kept: true, spin: false, shiny: !!shiny}; game.total += value(game, game.cards[k], k); });
  fight();
  if (!game.done) whenReady(R);
}
// wait for the picture sheet, so nothing spins empty
const whenReady = R => { const g = game, u = sheet(R.to); if (!loaded.has(u)) $('.cards').classList.add('hold'); need(u).then(() => { if (game === g) { $('.cards').classList.remove('hold'); spin(); } }); };

// Every battle has a seed that decides its cards, so a friend can get the same ones (see "challenge a friend").
// "vs" is a friend's challenge: {seed, score}. Only the first try with known cards counts for badges, records and the Pokédex.
function start(kind, i, vs) {
  clearTimers(); paused = null;
  const r = save.region, seed = vs?.seed || Math.random().toString(36).slice(2, 9).padEnd(7, '0'), known = save.seeds?.[seed] || 0;
  game = {r, kind, i, seed, vs, free: known > 0, goal: goalOf(r, kind, i), total: 0, round: 1, done: null, counted: false, tries: (vs ? known : rec(r, kind, i).tries) + 1, cards: Array.from({length: 6}, () => ({n: REGIONS[r].from, kept: false, spin: true}))};
  fight();
  whenReady(REGIONS[r]);
}

// Remembers the cards a player has seen in a challenge, the newest 80.
const sawSeed = seed => { const old = save.seeds || {}, n = (old[seed] || 0) + 1; delete old[seed]; save.seeds = Object.fromEntries([...Object.entries(old), [seed, n]].slice(-80)); };

const dayName = day => new Date(day + 'T12:00').toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-US', {day: 'numeric', month: 'short'});

// Leaving a battle goes back in the browser's history, so the back button of a phone does the same.
let paused = null, afterwards = null, leaving = false; // leaving: a second tap must not go back twice
function leave(then) { if (leaving) return; afterwards = then || null; if (history.state?.fight) { leaving = true; history.back(); } else left(); }
function left() { if (game) home(); const f = afterwards; afterwards = null; f?.(); }
addEventListener('popstate', () => { leaving = false; if (!history.state?.fight) { document.querySelectorAll('dialog').forEach(d => d.close()); left(); } });
// An unfinished battle goes on where it was; only cards that were still spinning spin again.
function resume() {
  clearTimers(); game = paused; paused = null; const g = game, mid = g.cards.some(c => c.spin), open = g.cards.findIndex(c => !c.kept);
  g.turn = (g.turn || 0) + 1; fight();
  if (mid) whenReady(REGIONS[g.r]); else if (g.cards.filter(c => !c.kept).length === 1) later(() => { if (game === g) keep(open); }, 650);
}

function fight() {
  if (!history.state?.fight) history.pushState({fight: 1}, '');
  if ($('.home')) homeY = scrollY;
  ghost();
  const g = game, league = g.kind === 'league', foe = league ? TEAMS[g.r][g.i] : foeRow(g.r, g.kind, g.i);
  document.documentElement.style.setProperty('--c', league ? TYPE[foe[1]] : REGIONS[g.r].color);
  app.innerHTML = `<div class="fight">
  <header class="bar"><button class="icon" id="back" aria-label="${league ? t().back : t().backBoss}">${ICON.back}</button><p id="round"></p>${soundBtn()}</header>
  <section class="foe">${league ? trainer(g.r, g.i) : bossArt(foe)}<section><h2>${league ? t().team(foeName(g.r, g.kind, g.i)) : foeName(g.r, g.kind, g.i)}<small>${g.daily ? dayName(g.daily.day) : t().tries(g.tries)}</small></h2>
  ${league ? `<div class="minis">${foe[2].map(n => `<span class="mon" role="img" aria-label="${monName(n)}" style="${monStyle(n)}"></span>`).join('')}</div>` : `<p>${t().bossRules}</p>`}</section></section>
  <div class="arena"><div class="cards">${g.cards.map((c, k) => `<button class="card" id="c${k}" data-card="${k}">${league ? '' : `<span class="slot">${t().stat[k]}</span>`}<span class="art"><span class="mon"></span><span class="tag">${ICON.star}${t().shiny}</span><span class="dexball"></span></span><span class="nm"></span></button>`).join('')}</div></div>
  <section class="score"><div class="nums"><p><span>${t().you}</span><b class="big" id="you"></b></p>${g.vs ? `<p class="rival"><span>${t().friend}</span><b>${g.vs.score}</b></p>` : ''}<p><span>${league ? t().goal : t().beat}</span><b class="big gold">${g.goal}</b></p></div>
  <div class="track"><i></i>${g.vs ? `<u style="left:${Math.min(99, g.vs.score / g.goal * 100)}%"></u>` : ''}</div><p class="say" id="say"></p><div class="acts" hidden></div></section></div>`;
  window.scrollTo(0, 0);
  enter(); paint();
}

function paintCard(k) {
  const g = game, c = g.cards[k], el = $('#c' + k);
  el.classList.toggle('spin', c.spin); el.classList.toggle('kept', c.kept);
  const shiny = !!c.shiny && !c.spin;
  el.classList.toggle('shiny', shiny);
  g.have ||= RBX.nums(); el.classList.toggle('have', !c.spin && !!g.have?.has(c.n)); // the small Poké Ball: already in the Pokédex
  $('.mon', el).style.cssText = shiny ? shinyStyle(c.n) : monStyle(c.n);
  const v = c.kept ? value(g, c, k) : 0;
  $('.nm', el).innerHTML = c.spin ? '&nbsp;' : `<span>${monName(c.n)}</span>${c.kept ? `<b>${v}</b>` : ''}`;
  el.setAttribute('aria-label', c.spin ? t().spinning : (g.kind !== 'league' ? t().stat[k] + ': ' : '') + monName(c.n) + (shiny ? ', ' + t().shiny : '') + (c.kept ? `, ${t().kept}, ${v}` : ', ' + t().keepThis) + (el.classList.contains('have') ? ', ' + t().inDex : ''));
  el.setAttribute('aria-disabled', c.kept || c.spin || !!g.done);
}

function paint() {
  const g = game, L = t(), league = g.kind === 'league', left = g.cards.filter(c => !c.kept).length;
  g.cards.forEach((_, k) => paintCard(k));
  $('#you').textContent = g.total;
  $('#round').innerHTML = (g.done ? L.result : L.pick(Math.min(6, 7 - left))) + (g.daily ? heartRow(HEARTS - g.mine.lost.length) : '');
  const tr = $('.track'); tr.firstElementChild.style.width = Math.min(100, g.total / g.goal * 100) + '%';
  tr.className = 'track ' + (g.done || (LOW && g.total >= g.goal ? 'lose' : ''));
  const need = g.goal - g.total + (g.kind === 'boss' ? 1 : LOW ? -1 : 0), say = $('#say');
  if (g.done) {
    const d = Math.abs(g.total - g.goal);
    say.textContent = g.done === 'win' ? (d ? (league ? L.overGoal(d) : L.overBoss(d)) : L.exact) : d ? (d <= (league ? 60 : LOW ? 15 : 25) ? L.close : '') + L.short(d) : L.tie;
    if (g.fresh) say.innerHTML += `<br><span class="dexnew">${L.newDex(g.fresh)}</span>`;
    if (g.vs) { const d = (g.total - g.vs.score) * (LOW ? -1 : 1); say.innerHTML += `<br><span class="duel">${d > 0 ? L.vsWin(d) : d < 0 ? L.vsLose(-d) : L.vsTie}</span>`; if (g.free) say.innerHTML += `<br><small>${L.vsFree}</small>`; }
    if (g.record) say.innerHTML += ` <b class="rec">${L.newBest}</b>`;
    const acts = $('.acts'), all = league ? L.all : L.allBoss, next = g.done === 'win' && league && g.i < 12 ? g.i + 1 : null;
    acts.hidden = false;
    if (g.daily && !g.mine.done) { say.textContent += ` ${L.hearts(HEARTS - g.mine.lost.length)}.`; acts.innerHTML = `<button class="btn" id="daily">${L.again}</button><button class="btn alt" id="back2">${all}</button>`; }
    else if (g.daily) acts.innerHTML = `<button class="btn" id="share">${L.share}</button><button class="btn alt" id="back2">${all}</button>`;
    else if (g.vs) acts.innerHTML = `<button class="btn" id="dare">${L.dareBack}</button><button class="btn alt" id="vsAgain">${L.again}</button><button class="btn alt" id="share">${L.share}</button><button class="btn alt" id="back2">${all}</button>`;
    else acts.innerHTML = (next !== null ? `<button class="btn" id="next" data-kind="league" data-i="${next}">${L.next(foeName(g.r, 'league', next))}</button>` : `<button class="btn" id="again" data-kind="${g.kind}" data-i="${g.i}">${L.again}</button>`) + `<button class="btn dare" id="dare">${L.dare}</button><button class="btn alt" id="share">${L.share}</button>${g.i >= 1000 && !SHOWN[g.r].includes(g.i) ? `<button class="btn alt" id="other">${L.other}</button>` : `<button class="btn alt" id="back2">${all}</button>`}`;
    acts.classList.toggle('four', acts.children.length === 4);
    if (g.done === 'win' && !g.seen && !g.cheered) { g.cheered = true; cheer(g); }
  } else if (LOW ? need < 0 : need <= 0) say.textContent = L.reached;
  else if (left === 6) say.textContent = league ? L.keep1 : L.keepStat;
  else say.textContent = L.need(need, LOW ? Math.floor(need / left) : Math.ceil(need / left));
}

// Drawn for the big moment: a star medal for the Elite Four, a trophy for the champion.
const MEDAL = '<svg class="award" viewBox="0 0 120 120" aria-hidden="true"><path d="M34 4h22l10 34H46zM86 4H64L54 38h20z" fill="#cf313b" stroke="#17132b" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="74" r="40" fill="#ffd23e" stroke="#17132b" stroke-width="5"/><circle cx="60" cy="74" r="30" fill="#e0a400"/><path d="M60 50l7.300 15.500 16.900 2.100-12.400 11.700 3.200 16.800-15-8.200-15 8.200 3.200-16.800-12.400-11.700 16.900-2.100z" fill="#fff3b8"/></svg>';
const TROPHY = '<svg class="award" viewBox="0 0 120 120" aria-hidden="true"><g stroke="#17132b" stroke-width="5" stroke-linejoin="round"><path d="M31 20H9c0 24 9 36 29 38M89 20h22c0 24-9 36-29 38" fill="none" stroke-width="15"/><path d="M31 20H9c0 24 9 36 29 38M89 20h22c0 24-9 36-29 38" fill="none" stroke="#e0a400" stroke-width="6"/><path d="M52 70h16v24H52z" fill="#e0a400"/><path d="M29 6h62v32c0 24-13 38-31 38S29 62 29 38z" fill="#ffd23e"/><path d="M34 92h52v20H34z" fill="#4a3fb5"/></g><path d="M38 14h9v26c0 9 2 16 6 21-10-4-15-13-15-25z" fill="#fff3b8"/><path d="M64 22l4.500 9.300 10.200 1.300-7.500 7.100 1.900 10.100-9.100-4.900-9.100 4.900 1.900-10.100-7.500-7.100 10.200-1.300z" fill="#e0a400"/></svg>';
// The big moment after a win: the badge flies in and lands, then the winning team shows again. A tap ends it early.
function cheer(g) {
  const L = t(), league = g.kind === 'league', gym = league && g.i < 8, champ = LOW || (league && g.i === 12), calm = calmly();
  const line = gym && g.first ? L.gotBadge(badgeName(g.r, g.i)) : champ && league ? L.champOf(REGIONS[g.r].name) : L.won(foeName(g.r, g.kind, g.i));
  const bits = calm ? '' : Array.from({length: champ ? 34 : 20}, (_, k, n = champ ? 34 : 20) => `<s style="--a:${Math.round(k / n * 360 + Math.random() * 14)}deg;--d:${90 + Math.round(Math.random() * 130)}px;--w:${(Math.random() * .15).toFixed(2)}s;--h:${['#ffd23e', '#fff', '#5ee787', '#6fc3ff', '#ff7a90'][k % 5]}"></s>`).join('');
  $('.fight').insertAdjacentHTML('beforeend', `<div class="cheer${champ ? ' champ' : ''}"><div><span class="fly">${bits}<i class="rays"></i><i class="ring"></i>${gym ? prize(g.r, g.i) : league && champ ? TROPHY : league ? MEDAL : bossArt(foeRow(g.r, g.kind, g.i))}</span><h2>${L.victory}</h2><p>${line}</p></div></div>`);
  const el = $('.cheer'), end = () => { if (!el.isConnected || el.classList.contains('bye')) return; el.classList.add('bye'); setTimeout(() => el.remove(), calm ? 0 : 260); };
  el.onclick = end; later(end, champ ? 4600 : g.first ? 3400 : 2600);
}

function spin() {
  const g = game, turn = g.turn = (g.turn || 0) + 1, open = g.cards.map((c, k) => k).filter(k => !g.cards[k].kept), list = pool(g), had = g.cards.filter(c => c.kept).map(c => c.n), land = deal(g.daily ? g.daily.key : 'vs-' + g.seed, had.length + 1, g.r, had, open, g.kind === 'league' && !REGIONS[g.r].legends ? LEGENDS : []);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  open.forEach((k, j) => {
    const c = g.cards[k]; c.spin = true; c.target = land[j]; c.shiny = Math.random() < 1 / SHINY; c.wait = c.shiny;
    if (c.shiny) { const im = new Image(), mine = f => () => { if (g.turn === turn) f(); }; im.onload = mine(() => { c.wait = false; }); im.onerror = mine(() => { c.wait = c.shiny = false; }); im.src = shinySheet(c.target); } // keep spinning until the picture is here
    $('#c' + k).classList.remove('land', 'new');
    const stop = calm ? 600 : 1000 + j * 150, t0 = Date.now();
    const tick = () => {
      if (game !== g || g.turn !== turn) return;
      const ran = Date.now() - t0;
      if (ran >= stop && !(c.wait && ran < stop + 1500)) {
        c.spin = false; c.n = c.target; paintCard(k); $('#c' + k).classList.add('land'); if (c.shiny) { sparkle(); save.shiny[c.n] = (save.shiny[c.n] || 0) + 1; store(); RBX.refresh(); } else beep(300 + j * 40, .05);
        if (!g.cards.some(x => x.spin)) {
          live.textContent = open.map(q => (g.kind !== 'league' ? t().stat[q] + ' ' : '') + monName(g.cards[q].n) + (g.cards[q].shiny ? ' (' + t().shiny + ')' : '')).join(', ');
          if (open.length === 1) later(() => { if (game === g && g.turn === turn) keep(open[0]); }, calm ? 200 : 650);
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
  if (g.done || c.kept || c.spin) return; // the others may still be spinning: they start again
  c.kept = true; g.total += value(g, c, k);
  if (g.daily) { g.mine.p.push([k, c.n, c.shiny ? 1 : 0]); save.daily = g.mine; store(); }
  else if (!g.counted) { g.counted = true; if (g.vs) sawSeed(g.seed); if (!g.free) { const q = rec(g.r, g.kind, g.i); save.rec[recKey(g.r, g.kind, g.i)] = {...q, tries: q.tries + 1}; } store(); }
  $('#c' + k).classList.add('new'); beep(660, .08); beep(880, .1, .07);
  if (g.cards.every(x => x.kept)) {
    g.done = (g.kind === 'league' ? g.total >= g.goal : LOW ? g.total < g.goal : g.total > g.goal) ? 'win' : 'lose';
    if (g.done === 'win' && !g.free) g.cards.forEach(x => { if (RBX.add(mon(x.n)[1].replace('’', "'"), x.n)) g.fresh = (g.fresh || 0) + 1; g.have?.add(x.n); }); // only a win puts the team into the Pokédex
    if (g.daily) {
      if (g.done === 'win') { g.mine.done = 'win'; g.mine.total = g.total; countDaily(); }
      else { g.mine.lost.push(g.total); if (g.mine.lost.length >= HEARTS) g.mine.done = 'lose'; else g.mine.retry = true; }
      store(); RBX.refresh();
    }
    else if (!g.free) {
      const q = rec(g.r, g.kind, g.i); g.first = !q.wins; const better = LOW ? Math.min : Math.max, best = q.best ? better(q.best, g.total) : g.total; g.record = q.best > 0 && best !== q.best; // in To Zero the lowest total is the best
      save.rec[recKey(g.r, g.kind, g.i)] = {...q, wins: q.wins + (g.done === 'win'), best}; store(); RBX.refresh();
    }
    if (g.done === 'win') fanfare(LOW || (g.kind === 'league' && g.i === 12)); else tune([392, 330, 262]);
    if (!g.free && !LOW) RBX.did({g: g.kind === 'league' ? 'l' : 't', win: +(g.done === 'win'), r: g.r, by: g.total - g.goal, ...(g.kind === 'league' ? {ty: [...new Set(g.cards.flatMap(x => [...MON_TYPES[x.n - 1]]))].join('')} : {foe: bossRow(g.r, g.i)[0], v: g.cards.map((x, k) => value(g, x, k)), day: +!!g.daily})});
    paint(); live.textContent = `${g.done === 'win' ? t().victory : t().lost + '.'} ${g.total} / ${g.goal}`;
  } else { paint(); spin(); }
}

// Our own shiny sound: a quick glittering run up, then two soft echoes.
const sparkle = () => [0, .42, .7].forEach((at, e) => [1760, 2217, 2637, 3520, 2960, 4435].forEach((f, i) => beep(f, .3, at + i * .055, i % 2 ? 'sine' : 'triangle', .09 / (1 + e * 1.4))));

// ---------- how to play ----------
const GUIDE = {league: 'guide', total: 'guideTotal', zero: 'guideLow'}[PAGE];
function openGuide() {
  if (document.getElementById('guide')) return;
  const L = t(), r = save.region, R = REGIONS[r], n = {kanto: 130, johto: 249, hoenn: 376, sinnoh: 445}[r];
  const one = `<span class="mon" style="${monStyle(n)}"></span>`, pics = PAGE !== 'league' ? [bossArt(LOW ? foeRow(r, 'low', 0) : bossRow(r, SHOWN[r][1])), one, '<b>1</b>', LOW ? '<b>−</b>' : '<b>+</b>', '<span class="dexball"></span>'] : [trainer(r, 0), one, '<span class="dexball"></span>', '<b>+</b>', `<span class="mon" style="${shinyStyle(n)}"></span>`];
  const d = document.createElement('dialog'); d.id = 'guide'; d.setAttribute('aria-labelledby', 'guideT');
  d.innerHTML = `<h2 id="guideT">${L.how}</h2><ol>${(PAGE !== 'league' ? L.guideTotal(R.name) : L.guide(R.name, R.legends)).map(([h, p], i) => `<li><span class="gp" aria-hidden="true">${pics[i]}</span><div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol><button class="btn" id="shutGuide" autofocus>${L.gotIt}</button>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.id === 'shutGuide') shut(d); });
  d.addEventListener('close', () => { d.remove(); save[GUIDE] = true; store(); $('#how')?.focus({preventScroll: true}); });
  document.body.append(d); fadeIn(d); d.showModal(); $('ol', d).scrollTop = 0;
}

// ---------- choose any Pokémon ----------
// The list shows no totals: they would give away the value of every card in the league.
let pickSort = 'strong';
function openPicker() {
  if (document.getElementById('picker')) return;
  const L = t(), r = save.region, {from, to} = REGIONS[r], all = Array.from({length: to - from + 1}, (_, k) => from + k);
  const plain = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const won = n => rec(r, 'boss', bossIndex(r, n)).wins > 0;
  const d = document.createElement('dialog'); d.id = 'picker'; d.className = 'box'; d.setAttribute('aria-labelledby', 'pickT');
  d.innerHTML = `<div class="phead"><h2 id="pickT">${L.pickTitle}</h2><button class="icon" id="shutPick" aria-label="${L.close2}">${ICON.close}</button>
  <input id="find" type="search" placeholder="${L.find}" aria-label="${L.find}" autocomplete="off" spellcheck="false" enterkeyhint="search">
  <div class="sorts"><button data-sort="strong">${L.strong}</button><button data-sort="order">${L.order}</button></div></div>
  <p class="pcount">${L.nBeaten(all.filter(won).length, all.length)}</p><div class="plist"></div>`;
  const list = $('.plist', d), find = $('#find', d);
  const fill = () => {
    const q = plain(find.value.trim()), hit = all.filter(n => !q || (/^\d+$/.test(q) ? String(n).startsWith(String(+q)) : plain(mon(n)[1]).includes(q) || plain(DEX_DE[n - 1]).includes(q)));
    if (pickSort === 'strong') hit.sort((a, b) => bst(b) - bst(a) || a - b);
    list.innerHTML = hit.map(n => `<button class="pk${won(n) ? ' won' : ''}" data-n="${n}"${won(n) ? ` aria-label="${monName(n)}, ${L.isBeaten}"` : ''}><span class="mon" style="${monStyle(n)}"></span>${monName(n)}</button>`).join('') || `<p>${L.none}</p>`;
    d.querySelectorAll('[data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === pickSort));
    fadeIn(list); list.scrollTop = 0;
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target === d || b?.id === 'shutPick') return shut(d);
    if (b?.dataset.sort) { pickSort = b.dataset.sort; fill(); }
    if (b?.dataset.n) { shut(d); start('boss', bossIndex(r, +b.dataset.n)); }
  });
  d.addEventListener('close', () => { d.remove(); $('#any')?.focus({preventScroll: true}); });
  find.addEventListener('input', fill);
  document.body.append(d); fill(); d.showModal(); $('#shutPick', d).focus({preventScroll: true});
}

// ---------- share picture ----------
const LINK = `https://rambodex.com/${PAGE}/`;
const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const css = v => { const p = document.createElement('i'); p.style.color = v; app.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };

async function picture(g) {
  const league = g.kind === 'league', foe = foeName(g.r, g.kind, g.i), b = league ? null : foeRow(g.r, g.kind, g.i), L = t();
  const color = league ? TYPE[TEAMS[g.r][g.i][1]] : REGIONS[g.r].color, deep = css(`color-mix(in srgb, ${color}, #0d0b1c 72%)`);
  const flat = b && (b[2] < 0 || (!b[3] && styleFor(b[0]) !== '3d')), sheets = {};
  const need = [...new Set([...(g.daily ? [] : g.cards.map(c => c.shiny ? shinySheet(c.n) : sheet(c.n))), league ? AT + 'trainers.png' : flat ? sheet(b[0]) : AT + 'bosses-2.webp', ...(league && g.i < 8 ? [AT + 'badges.webp'] : [])])];
  await Promise.all([...need.map(async u => { sheets[u] = await loadImg(u); }), document.fonts.load('40px "Titan One"'), document.fonts.load('700 30px Rubik')]);
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), box = (X, Y, w, h, rad, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(X, Y, w, h, rad); x.fill(); };
  const text = (str, X, Y, size, fill = '#fff', align = 'left', max = 1000, font = '"Titan One"') => {
    do { x.font = `${font === '"Titan One"' ? '' : '700 '}${size}px ${font}`; } while (x.measureText(str).width > max && (size -= 2) > 14);
    x.fillStyle = fill; x.textAlign = align; x.fillText(str, X, Y);
  };
  const part = (u, cols, rows, i, X, Y, size, soft) => {
    const im = sheets[u], w = im.width / cols, h = im.height / rows; x.imageSmoothingEnabled = soft; x.imageSmoothingQuality = 'high';
    x.drawImage(im, i % cols * w, Math.floor(i / cols) * h, w, h, X, Y, size, size);
  };
  const monAt = (n, X, Y, size, shiny) => shiny && styleFor(n) === '3d' ? part(shinySheet(n), 12, 1, (n - 1) % 12, X, Y, size, true) : part(shiny ? shinySheet(n) : sheet(n), 12, 13, n - REGIONS[region(n)].from, X, Y, size, styleFor(n) === '3d');
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < H; y += 48) x.fillRect(0, y, W, 24);
  // opponent
  box(40, 40, 1000, 330, 36, deep);
  if (league) part(AT + 'trainers.png', 13, 4, REGIONS[g.r].row * 13 + g.i, 62, 62, 300, false);
  else if (flat) monAt(b[0], 72, 65, 280); else part(AT + 'bosses-2.webp', 4, 4, b[2], 72, 65, 280, true);
  text(g.daily ? `${L.daily}, ${dayName(g.daily.day)}` : league ? L.title : L.total, 390, 118, 34, 'rgba(255,255,255,.85)', 'left', g.daily ? 430 : 600, 'Rubik');
  if (g.daily) for (let i = 0; i < HEARTS; i++) { x.save(); x.translate(846 + i * 56, 82); x.scale(2.1, 2.1); x.fillStyle = i < HEARTS - g.mine.lost.length ? '#ff5470' : 'rgba(255,255,255,.22)'; x.fill(new Path2D(ICON.heart.match(/ d="([^"]+)/)[1])); x.restore(); }
  text(g.done === 'win' ? L.iBeat(foe) : L.almost(foe), 390, 196, 66, '#fff', 'left', g.done === 'win' && league && g.i < 8 ? 500 : 620);
  if (g.done === 'win' && league && g.i < 8) part(AT + 'badges.webp', 8, 4, REGIONS[g.r].row * 8 + g.i, 905, 66, 112, true);
  text(String(g.total), 390, 330, 104, g.done === 'win' ? '#5ee787' : '#fff', 'left', 330);
  text(`${league ? L.goal : L.beat} ${g.goal}`, 1008, 328, 50, '#ffd23e', 'right', 300);
  // the six picks
  g.cards.forEach((c, k) => {
    const X = 40 + k % 3 * 340, Y = 400 + Math.floor(k / 3) * 330;
    box(X, Y, 320, 310, 28, '#ffd23e'); box(X + 7, Y + 7, 306, 236, 22, '#fff');
    if (g.daily) { // no names: friends may still have to play these cards
      text(L.stat[k], X + 160, Y + 58, 34, '#17132b', 'center', 290, 'Rubik'); text('?', X + 160, Y + 205, 150, color, 'center'); if (c.shiny) { box(X + 200, Y + 192, 104, 42, 12, '#17132b'); text(L.shiny, X + 252, Y + 222, 26, '#ffd23e', 'center', 96, 'Rubik'); }
      text(String(value(g, c, k)), X + 160, Y + 292, 42, '#17132b', 'center'); return;
    }
    if (c.shiny) box(X + 7, Y + 7, 306, 236, 22, '#fff0b8');
    monAt(c.n, X + 52, Y + 17, 216, c.shiny);
    if (c.shiny) { box(X + 16, Y + 192, 104, 42, 12, '#17132b'); text(L.shiny, X + 68, Y + 222, 26, '#ffd23e', 'center', 96, 'Rubik'); }
    if (!league) { x.font = '700 24px Rubik'; const w = x.measureText(L.stat[k]).width + 28; box(X + 16, Y + 16, w, 40, 12, '#17132b'); text(L.stat[k], X + 30, Y + 45, 24, '#fff', 'left', 200, 'Rubik'); }
    const v = String(value(g, c, k)); text(v, X + 302, Y + 291, 38, '#17132b', 'right', 90);
    x.font = '38px "Titan One"'; text(monName(c.n), X + 18, Y + 289, 29, '#17132b', 'left', 274 - x.measureText(v).width, 'Rubik');
  });
  // question and address
  box(40, 1070, 1000, 240, 36, deep);
  text(L.can(foe), 540, 1178, 78, '#fff', 'center', 930);
  text(LINK.slice(8, -1), 540, 1262, 46, '#ffd23e', 'center', 900);
  return new Promise((ok, no) => cv.toBlob(f => f ? ok(f) : no(new Error('no picture')), 'image/png'));
}

async function openShare() {
  const g = game; if (!g?.done || document.getElementById('sheet')) return;
  const L = t(), foe = foeName(g.r, g.kind, g.i), msg = `${g.daily ? `${L.daily}, ${dayName(g.daily.day)}: ` : ''}${g.done === 'win' ? (g.daily ? L.iBeat(foe).replace('!', L.onTry(g.mine.lost.length + 1) + '!') : L.iBeat(foe)) + ' ' : ''}${L.can(foe)}`;
  const d = document.createElement('dialog'); d.id = 'sheet'; d.setAttribute('aria-label', L.shareTitle);
  d.innerHTML = `<h2>${L.shareTitle}</h2><div class="shot"><p>${L.making}</p></div><div class="sact"></div><p class="snote" role="status"></p><button class="btn alt" id="shutShare">${L.close2}</button>`;
  document.body.append(d); d.showModal();
  let url = ''; d.addEventListener('close', () => { if (url) URL.revokeObjectURL(url); d.remove(); $('#share')?.focus({preventScroll: true}); });
  $('#shutShare', d).onclick = () => shut(d); d.onclick = e => { if (e.target === d) shut(d); };
  const acts = $('.sact', d), note = $('.snote', d);
  const button = (label, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; acts.append(b); };
  const copy = () => navigator.clipboard.writeText(`${msg} ${LINK}`).then(() => { note.textContent = L.copied; }, () => { note.textContent = L.copyFail; });
  try {
    const file = new File([await picture(g)], {league: 'road-to-glory', total: 'from-hero', zero: 'to-zero'}[PAGE] + '.png', {type: 'image/png'});
    if (!d.isConnected) return;
    url = URL.createObjectURL(file);
    const im = new Image(); im.src = url; im.alt = `${msg} ${g.total} / ${g.goal}`; $('.shot', d).replaceChildren(im);
    const framed = window.self !== window.top; // sharing and saving are switched off inside another page
    const data = {files: [file], text: `${msg} ${LINK}`};
    if (!framed && navigator.canShare?.(data)) button(L.share, '', () => navigator.share(data).catch(() => {}));
    if (!framed) button(L.save, acts.children.length ? 'alt' : '', () => { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); });
    note.textContent = L.hold;
  } catch { $('.shot', d).innerHTML = `<p>${L.failed}</p>`; }
  button(L.copy, 'alt', copy);
}

// ---------- challenge a friend ----------
// The link holds the opponent, the seed of the cards and the score: #vs=kanto.league.0.k3x9a2b.3010
const VS = /^#vs=(kanto|johto|hoenn|sinnoh)\.(league|boss|low)\.(\d{1,4})\.([a-z0-9]{4,12})\.(\d{1,4})$/;
const readVs = hash => {
  const m = hash.match(VS); if (!m) return null;
  const v = {r: m[1], kind: m[2], i: +m[3], seed: m[4], score: +m[5]}, {from, to} = REGIONS[v.r];
  const real = v.kind === 'low' ? v.i === 0 : v.kind === 'league' ? v.i <= 12 : v.i <= 2 || (v.i - 1000 >= from && v.i - 1000 <= to && bossIndex(v.r, v.i - 1000) === v.i);
  return real ? v : null;
};
async function dare(b) {
  const g = game; if (!g?.done || g.daily) return;
  const L = t(), url = `${LINK}#vs=${g.r}.${g.kind}.${g.i}.${g.seed}.${g.total}`, text = L.dareText(foeName(g.r, g.kind, g.i), g.total);
  if (!save.seeds?.[g.seed]) { sawSeed(g.seed); store(); } // you know these cards now
  if (window.self === window.top && navigator.share) try { return await navigator.share({text, url}); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); const old = b.textContent; b.textContent = L.dareCopied; setTimeout(() => { b.textContent = old; }, 2500); }
  catch {
    const d = document.createElement('dialog'); d.id = 'dareBox'; d.className = 'vs'; d.setAttribute('aria-label', L.dare);
    d.innerHTML = `<h2>${L.dare}</h2><p>${L.dareManual}</p><textarea readonly rows="4">${text} ${url}</textarea><button class="btn alt" id="shutDare">${L.close2}</button>`;
    d.onclick = e => { if (e.target === d || e.target.id === 'shutDare') shut(d); }; d.addEventListener('close', () => { d.remove(); b.focus({preventScroll: true}); });
    document.body.append(d); d.showModal(); $('textarea', d).select();
  }
}
function openVs(v) {
  document.querySelectorAll('dialog').forEach(d => d.close());
  save.region = v.r; store(); home();
  const L = t(), league = v.kind === 'league', d = document.createElement('dialog'); d.id = 'vs'; d.className = 'vs'; d.setAttribute('aria-labelledby', 'vsT');
  d.innerHTML = `<h2 id="vsT">${L.vsTitle}</h2><div class="who">${league ? trainer(v.r, v.i) : bossArt(foeRow(v.r, v.kind, v.i))}<p><b>${foeName(v.r, v.kind, v.i)}</b>${league ? L.goal : L.beat} ${goalOf(v.r, v.kind, v.i)}</p></div><p class="fs">${L.vsScore(v.score)}</p><p>${L.vsRule(league)}</p>${save.seeds?.[v.seed] ? `<p>${L.vsFree}</p>` : ''}<button class="btn" id="vsGo" autofocus>${L.vsGo}</button><button class="btn alt" id="vsNo">${L.vsNo}</button>`;
  d.onclick = e => { if (e.target === d || e.target.id === 'vsNo') shut(d); if (e.target.id === 'vsGo') { d.close(); start(v.kind, v.i, {seed: v.seed, score: v.score}); } };
  d.addEventListener('close', () => d.remove());
  document.body.append(d); fadeIn(d); d.showModal();
}
// Links to a challenge, or to one Pokémon from the daily tasks (#beat=25). They also work while the page is open.
function follow(hash) {
  const vs = readVs(hash), n = +(hash.match(/^#beat=(\d{1,3})$/) || [])[1];
  if (vs && PAGE_OF[vs.kind] !== PAGE) { location.replace(`../${PAGE_OF[vs.kind]}/${hash}`); return true; }
  if (vs) { openVs(vs); return true; }
  if (TOTAL && n >= 1 && n <= 493) { RBX.close(); save.region = region(n); store(); home(); start('boss', bossIndex(region(n), n)); return true; }
  return false;
}
addEventListener('hashchange', () => {
  const h = location.hash; if (!h) return;
  history.replaceState(history.state, '', location.pathname + location.search);
  const go = () => { if (follow(h) || !(h.slice(1) in REGIONS)) return; save.region = h.slice(1); store(); home(); window.scrollTo(0, 0); };
  if (game) leave(go); else go();
});

// ---------- input ----------
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.card) return keep(+b.dataset.card);
  if (b.dataset.in) { save.region = b.dataset.in; store(); }
  if (b.dataset.kind) return start(b.dataset.kind, +b.dataset.i);
  if (b.dataset.region) { save.region = b.dataset.region; store(); home(); $('#tab-' + save.region).focus({preventScroll: true}); return; }
  if (b.id === 'share') return openShare();
  if (b.id === 'dare') return dare(b);
  if (b.id === 'vsAgain') return start(game.kind, game.i, game.vs);
  if (b.id === 'any') return openPicker();
  if (b.id === 'shinies') return RBX.show('shinies');
  if (b.id === 'daily') return startDaily();
  if (b.id === 'other') return leave(openPicker);
  if (b.id === 'resume') return resume();
  if (b.id === 'back' || b.id === 'back2') return leave();
  if (b.id === 'sound') { save.sound = !save.sound; RBX.setSound(save.sound); store(); b.outerHTML = soundBtn(); $('#sound').focus({preventScroll: true}); beep(660); return; }
  if (b.id === 'reset') return RBX.show('data');
});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !game || document.getElementById('sheet')) return;
  if (e.key >= '1' && e.key <= '6') keep(+e.key - 1);
  if (e.key === 'Escape') leave();
});

// The shared bar, settings and trainer card (shell.js) call these.
Object.assign(RBX.on, {
  how: openGuide,
  ...(PAGE !== 'league' ? {} : {region: r => { save.region = r; store(); home(); window.scrollTo(0, 0); }}),
  change: (k, v) => {
    if (k === 'lang') lang = v;
    if (k === 'style') { save.style = v; store(); }
    if (k === 'sound') { save.sound = v === '1'; store(); beep(660); }
    if (k === 'lang' || k === 'style') home();
  },
});
countDaily(); store();

// ---------- start ----------
const link = location.hash;
if (location.hash.slice(1) in REGIONS) { save.region = location.hash.slice(1); store(); }
if (location.hash || history.state) history.replaceState(null, '', location.pathname + location.search);
// Wait a moment for the lettering and the trainers, so the first screen appears in one piece.
Promise.race([Promise.all([need(LOW ? sheet(1) : AT + (TOTAL ? 'bosses-2.webp' : 'trainers.png')), document.fonts?.load('20px "Titan One"'), document.fonts?.load('700 16px Rubik')]), new Promise(ok => setTimeout(ok, 1500))]).catch(() => {}).then(() => {
home();
if (!calmly()) app.firstElementChild.classList.add('first');
if (follow(link)) return;
if (!save[GUIDE] && !(TOTAL && save.daily) && !Object.keys(save.rec).some(k => k.includes({league: '.league.', total: '.boss.', zero: '.low.'}[PAGE]))) openGuide(); // first visit
});
}
