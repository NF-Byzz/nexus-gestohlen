// =====================================================================
//  KAPITEL 3 – EPOCHE 2: DIE KAMIN-TAVERNE (Kartenspiel-Ära)
//  Pack-Opening (goldener Soggoth), Kartenduell gegen Timo,
//  Krippenparian, TrumpfHS und der Barden-Hai (alles Parodien, eigene Texte)
// =====================================================================
window.DATA = window.DATA || {};

// Karten, Packs, Duelle und die Dialoge dazu: data/kapitel3/karten.js

Object.assign(DATA.npcs, {
  krippenparian: { name: 'Krippenparian', vorlage: 'mensch', frisur: ['lang', 'sehrlang', 'bart'],
    farben: { h: '#3a2a1a', s: '#f1c9a5', e: '#1a1020', t: '#4a2a6a', p: '#2a2a34', b: '#1a1a1a', v: '#3a2a1a' },
    barks: ['Hey Guys, Krippenparian hier.', 'Typisches RNG.', 'Heute: Arena. Wieder.'] },
  trumpfhs: { name: 'TrumpfHS', vorlage: 'mensch', frisur: ['kurz'],
    farben: { h: '#c8a050', s: '#f1c9a5', e: '#1a1020', t: '#c83a3a', p: '#2a2a44', b: '#1a1a1a' },
    barks: ['VALUE!', 'Budget-Deck für nur 40.000 Staub!', 'Das ist so viel Value, Leute!'] },
  bardenhai: { name: 'Barden-Hai', vorlage: 'minion',
    farben: { c: '#6a8aa8', e: '#ffffff', m: '#f4f4f4', t: '#2a7a4a', p: '#2a4a3a', b: '#1a1a2a', r: '#5a7a98', w: '#8aaac8' },
    barks: ['♪ Staub, Staub, grauer Staub ♪', '♪ Oh Soggoth, du Glitschiger ♪', '♪ Face is the place ♪'] },
});

Object.assign(DATA.items, {
  fragment2: {
    name: 'Erinnerungs-Fragment: Die Taverne',
    info: 'Goldener Soggoth, Arena-Niederlagenserien und Face is the place.',
    timo: '„Da steht Sockgoth drauf. Wegen der Socken?“',
    icon: ['...cc...', '..cwwc..', '.cwccwc.', 'cwccccwc', '.cwccwc.', '..cwwc..', '...cc...'],
    farben: { c: '#ffb04a', w: '#fff0c8' },
  },
});

Object.assign(DATA.dialoge, {
  k3_taverne_intro: {
    start: [
      { s: 'erzaehler', t: 'Eine gemütliche Taverne. Ein Kamin. Karten auf jedem Tisch. Irgendwo öffnet jemand sein 400. Pack.' },
      { s: 'player', t: {
        david: 'Die Kartenspiel-Ära. Ich hab hier mehr Staub als Lebenszeit.',
        marian: 'Das war die Zeit vor WoW. Also ... zwischen zwei WoW-Phasen.',
        julia: 'Ein Kamin. Ein Sessel. Ich bin zu Hause.',
        patze: 'Face is the place. Das war meine ganze Strategie.',
      } },
      { quest: 'k3q2', schritt: 0 },
    ],
  },

  k3_david_taverne: {
    start: [{ s: 'david', t: ['Nicht der. Bitte. Ich hab seine Decks nachgerechnet. „Value“ ist eine Lüge.', 'Ich sitze extra weit weg von ihm. Rein statistisch nicht weit genug.', 'Budget-Deck für 40.000 Staub. Ich kann nicht mehr.'] }],
  },
  k3_duell_niederlage: {
    start: [
      { zaehle: 'duellNiederlagen' },
      { s: 'timo', t: 'Ich hab GEWONNEN?! Wie? Ich hab nur Karten gelegt!' },
      { s: 'krippenparian', t: 'Gegen Timo verloren. Arena-Bilanz: 0 zu viele. Typisches RNG, Leute.' },
      { s: 'erzaehler', t: '(Sprich Timo nochmal an für eine Revanche.)' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_taverne: {
    name: 'Die Kamin-Taverne',
    thema: 'taverne',
    beimBetreten: 'k3_taverne_intro',
    spawns: { start: { x: 3 } },
    karte: ['', '', '', '', '', '', '', '', '', '', '', '#'.repeat(67), '='.repeat(67)],
    objekte: [
      { typ: 'schild', x: 5, text: 'DIE KAMIN-TAVERNE. Zieh dir einen Stuhl ans Feuer. Und öffne Packs. Viele Packs.' },
      { typ: 'npc', id: 'krippenparian', x: 11, dialog: 'k3_kripp', blick: -1 },
      { typ: 'deko', art: 'kamin', x: 18 },
      { typ: 'npc', id: 'trumpfhs', x: 40, dialog: 'k3_trumpf', blick: 1 },
      { typ: 'npc', id: 'david', x: 26, dialog: 'k3_david_taverne', blick: -1, ohneSpieler: true },
      { typ: 'deko', art: 'tanzkarten', x: 51 },
      { typ: 'npc', id: 'bardenhai', x: 51, dialog: 'k3_bardenhai', blick: 1 },
      { typ: 'npc', id: 'timo', x: 61, dialog: 'k3_timo_duell', blick: -1 },
      { typ: 'deko', art: 'tisch', x: 60 },
    ],
  },
});
