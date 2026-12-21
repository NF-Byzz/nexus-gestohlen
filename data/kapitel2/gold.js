// =====================================================================
//  KAPITEL 2 – LIGA GOLD: „Semester 47“
//  David, Boulderwand, der Mann mit der Tüte, Palatschinken mit Nutella,
//  Escape-Room-Promo mit Zahlenschloss
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  tuetenmann: { name: 'Mann mit Tüte', vorlage: 'mensch', frisur: ['kurz'],
    farben: { h: '#3a2a1a', s: '#f1c9a5', e: '#1a1020', t: '#c8b080', p: '#4a4a58', b: '#2a1e1e' },
    barks: ['55 Palatschinken!', '100 Decafs! ... Nein, 155!', 'Und eine Tüte für die Tüte!', '55 Marillenknödel!'] },
});

const SEITE_ICON = { icon: ['wwwwww', 'wkwwww', 'wkwkww', 'wkwkwk', 'wkkkkk', 'wwwwww'], farben: { w: '#f4f0e0', k: '#3a5ab8' } };
Object.assign(DATA.items, {
  seite1: Object.assign({ name: 'Statistik-Seite 1', info: 'Titel: „Warum wir eigentlich Diamant sind“. 14 Diagramme.', timo: '„Da sind Striche drauf. Sind das Noten?“' }, SEITE_ICON),
  seite2: Object.assign({ name: 'Statistik-Seite 2', info: 'Eine Kurve, die nach oben geht. Daneben steht „hoffentlich“.', timo: '„Das ist eine Rutsche, oder?“' }, SEITE_ICON),
  seite3: Object.assign({ name: 'Statistik-Seite 3', info: 'Fazit: „Jungle diff war nie meine Schuld.“ Unterschrift: David, Semester 47.', timo: '„Semester 47? Ist David alt?“' }, SEITE_ICON),
  palatschinkenteig: {
    name: 'Palatschinkenteig', info: 'Hing in einer Schüssel oben an der Wand. Gold-Logik.',
    timo: '„Palat-Schinken. Ist da Schinken drin?“',
    icon: ['........', '.wwwwww.', 'wyyyyyyw', 'wyyyyyyw', '.wwwwww.', '..wwww..'],
    farben: { w: '#e8e8f0', y: '#f4e0a0' },
  },
  nutella: {
    name: 'Nutella', info: 'Vom Mann mit der Tüte. „Ich hab eh noch 54.“',
    timo: '„Nuss-Ella. Wer ist Ella?“',
    icon: ['.wwww.', '.rrrr.', 'bbbbbb', 'bwwwwb', 'bbbbbb', 'bbbbbb'],
    farben: { w: '#f4f4f4', r: '#d02a2a', b: '#5a3418' },
  },
  palatschinken: {
    name: 'Palatschinken mit Nutella', info: 'Davids Lieblingsessen. Gerollt. Warm. Gefährlich lecker.',
    timo: '„Sind das Pfannkuchen? Warum sagt David Palatschinken?“',
    icon: ['..........', '.yyyyyyyy.', 'ybbybbybby', '.yyyyyyyy.', 'wwwwwwwwww', '.wwwwwwww.'],
    farben: { y: '#f0c070', b: '#5a3418', w: '#f4f4f4' },
  },
});

DATA.quests.k2q4 = {
  titel: 'Semester 47',
  schritte: [
    'Finde David.',
    'Hol Davids drei Statistik-Seiten von der Boulderwand.',
    'Mach David Palatschinken mit Nutella (Teig liegt oben, Nutella hat der Mann mit der Tüte).',
  ],
};
DATA.quests.k2p4 = { titel: 'Promo nach Platin', schritte: ['Mit 100 LP zum Promo-Wächter: ESCAPE ROOM! Drei Hinweise sind im Level versteckt.'] };

DATA.rezepte.palatschinken = {
  zutaten: ['palatschinkenteig', 'nutella'],
  ergebnis: 'palatschinken',
  flag: 'palatschinken_gekocht',
  dialog: 'k2_palatschinken_gekocht',
  fehltText: 'Eine Pfanne über dem Feuer. Für Palatschinken mit Nutella fehlt noch:',
};

// Zahlenschloss des Escape Rooms (Code: Lanes 3, Teamgröße 5, Semester 47 → 7)
DATA.schloesser = DATA.schloesser || {};
DATA.schloesser.escape = {
  code: '357',
  flag: 'escape_offen',
  dialogRichtig: 'k2_escape_richtig',
  titel: 'ESCAPE ROOM',
  hinweis: 'Drei Hinweise sind im Gold-Level versteckt. (Schilder lesen!)',
  falsch: ['Falsch. David seufzt.', 'Nope. David rechnet es dir vor. Leider zu schnell.', 'Falsch. Der Mann mit der Tüte bestellt 55 Hinweise.'],
};

Object.assign(DATA.dialoge, {
  k2_gold_intro: {
    start: [
      { s: 'erzaehler', t: 'GOLD IV. Alles ist golden. Der Schnee. Die Bäume. Sogar die Feed-Grube.' },
      { quest: 'k2q4', schritt: 0 },
    ],
  },

  // --- David ---
  k2_david: {
    start: [
      { wennFlag: 'david_k2_ok', go: 'danach' },
      { wennItem: 'palatschinken', go: 'abgabe' },
      { wennItem: ['seite1', 'seite2', 'seite3'], go: 'seiten' },
      { wennFlag: 'david_k2_gesprochen', go: 'warten' },
      { s: 'erzaehler', t: 'David sitzt auf einem Stein. Vor ihm: ein Decaaaaaff und eine leere Mappe.' },
      { s: 'david', t: {
        default: 'Semester 47. Ich hatte die perfekte Statistik, warum wir eigentlich Diamant sind. Dann kam ein Windstoß.',
        david: 'Bip. Semester 47. Ich bin David (Bot). Meine Statistik ist weggeflogen. Wie deine. Bip.',
      } },
      { s: 'david', t: 'Die Seiten hängen oben an der Boulderwand. Ich würde ja selbst hoch, ich boulder ja gern. Aber ich hab gerade ... Kaffee.' },
      { s: 'player', t: {
        david: 'Ich hol meine eigenen Seiten. Das ist rekursiv. Ich mag das.',
        marian: 'Klettern? Ist das wie ein Jump-Puzzle in einem Raid?',
        julia: 'Bouldern ... ist das Hinlegen an einer Wand?',
        patze: 'Ich geh all in die Wand hoch.',
      } },
      { setze: 'david_k2_gesprochen' },
      { quest: 'k2q4', schritt: 1 },
    ],
    warten: [
      { s: 'david', t: ['Bouldern ist wie Mathe. Nur senkrecht.', 'Der Mann mit der Tüte ruft mir seit Semester 3 seine Bestellung hinterher.', 'Decaaaaaff?', 'Die oberste Seite ist ganz oben. Das ist ... logisch.'] },
    ],
    seiten: [
      { s: 'david', t: 'Meine Seiten! ... Okay, laut meiner Statistik sind wir Diamant. Laut Realität Gold. Ich vertraue der Statistik.' },
      { nimm: ['seite1', 'seite2', 'seite3'] },
      { s: 'david', t: 'Nach so viel Mathe brauch ich Palatschinken. Mit Nutella. Ohne geh ich in keinen Escape Room.' },
      { quest: 'k2q4', schritt: 2 },
    ],
    abgabe: [
      { s: 'david', t: 'PALATSCHINKEN! MIT NUTELLA!' },
      { nimm: 'palatschinken' },
      { s: 'erzaehler', t: 'David isst fünf Palatschinken. Dann rechnet er nach. Dann isst er noch einen.' },
      { s: 'david', t: 'Jetzt bin ich bereit für den Escape Room. Ich LIEBE Escape Rooms. Hinweise lesen, Code knacken, raus.' },
      { setze: 'david_k2_ok' },
      { quest: 'k2q4', fertig: true },
      { quest: 'k2p4', schritt: 0 },
    ],
    danach: [{ s: 'david', t: ['Tipp: Lies alle Schilder. Escape Rooms belohnen Leser.', 'Semester 47. Merk dir die Zahl. Einfach so.', 'Ich hätte gern noch einen Palatschinken. Rein statistisch.'] }],
  },

  // --- Der Mann mit der Tüte ---
  k2_tuete: {
    start: [
      { wennFlag: 'nutella_erhalten', go: 'danach' },
      { s: 'tuetenmann', t: 'Ich hätte gern: 55 Palatschinken. 55 Nutella. 55 Marillenknödel. 55 Decafs.' },
      { s: 'tuetenmann', t: '100 Monster White. 100 Samyang. 100 Feierabendbier. 100 LP-Kristalle. 100 Kontrollwächter.' },
      { s: 'tuetenmann', t: '55 Spiegeleier. 55 Patzes. 155 Timos. Und ... ein Glas Nutella.' },
      { s: 'player', t: {
        david: 'Er macht das seit Semester 3. Jeden Tag. Ich weiß nicht mal, wie er heißt.',
        marian: 'Das ist die längste Raid-Einkaufsliste, die ich je gehört habe.',
        julia: 'Ich bin bei „55 Decafs“ eingeschlafen. Was hab ich verpasst?',
        patze: 'Das ist eine sehr spezifische Bestellung.',
      } },
      { s: 'tuetenmann', t: 'Weißt du was? Das Nutella brauch ich gar nicht. Hier. Ich hab eh noch 54.' },
      { gib: 'nutella' },
      { setze: 'nutella_erhalten' },
      { lp: 10 },
    ],
    danach: [{ s: 'tuetenmann', t: ['55 Palatschinken!', '100 Decafs! ... Nein, 155!', 'Und eine Tüte für die Tüte.', 'Hat jemand 155 Timos gesehen?'] }],
  },

  k2_palatschinken_gekocht: {
    start: [
      { s: 'erzaehler', t: 'Du backst dünne Palatschinken, streichst Nutella drauf und rollst sie ein. Es riecht nach Sonntag.' },
      { s: 'player', t: {
        david: 'Das ist das zweitbeste Item im ganzen Spiel. Nach Marillenknödeln.',
        marian: 'Kann man da auch ein Spiegelei drauf machen?',
        julia: 'Ich hab einen gegessen. Nur einen. Okay, drei.',
        patze: 'Das ist mein Feierabend-Essen. Ab morgen.',
      } },
    ],
  },

  // --- Escape-Room-Promo ---
  k2_promo_gold: {
    start: [
      { wennFlag: 'promo_gold', go: 'danach' },
      { wennFlag: 'gold_promo_start', go: 'laeuft' },
      { wennNichtFlag: 'david_k2_ok', go: 'ohne' },
      { wennNichtLP: 100, go: 'zuwenig' },
      { s: 'promowaechter', t: 'GOLD-PROMO: ESCAPE ROOM! Hinter der Tür liegt Platin. Der Code ist ... irgendwo in diesem Level.' },
      { s: 'david', t: { default: 'Endlich. Mein Element. Lies die Schilder, ich hab sie heimlich beschriftet.', david: 'Bip. Escape Room. Mein Element. Bip.' } },
      { setze: 'gold_promo_start' },
      { effekt: 'staub', bei: 62 },
    ],
    laeuft: [{ s: 'promowaechter', t: 'Der Code ist dreistellig. Steht alles auf Schildern. Ich verrate nichts. Ich darf nicht.' }],
    ohne: [{ s: 'promowaechter', t: 'Ohne euren Rätsel-Experten keine Promo. Der sitzt hinten und hat Hunger.' }],
    zuwenig: [{ s: 'promowaechter', t: 'Du hast {lp} LP. Für den Escape Room brauchst du 100.' }],
    danach: [{ s: 'promowaechter', t: 'Platin ist da lang. Pass auf: Dort ist ein verdächtiger Neuling unterwegs.' }],
  },
  k2_escape_richtig: {
    start: [
      { s: 'erzaehler', t: '*KLICK* Die Tür springt auf.' },
      { s: 'david', t: { default: '357. Lanes, Teamgröße, Semester. Wunderschön.', david: 'Bip. 357. Wunderschön. Bip.' } },
      { setze: 'promo_gold' },
      { quest: 'k2p4', fertig: true },
      { aufstieg: true },
      { s: 'promowaechter', t: 'Willkommen in {liga} IV. Escape Room: bestanden. Escape aus der Elo-Hölle: fast.' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k2_gold: {
    name: 'Gold IV – Semester 47',
    thema: 'gold',
    beimBetreten: 'k2_gold_intro',
    spawns: { links: { x: 3 }, rechts: { x: 66 } },
    karte: [
      '',
      '',
      '......................PP',
      '',
      '',
      '...................PP....PP..................PPP',
      '',
      '',
      '...........PPP........PP...........PPP....PP',
      '',
      '',
      '################################...###################################',
      '================================...===================================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'k2_silber', spawn: 'rechts' },
      { typ: 'schild', x: 4, text: 'GOLD IV. Hier gewinnt jeder 50 % seiner Spiele. Genau 50 %.' },
      { typ: 'npc', id: 'david', x: 8, dialog: 'k2_david', blick: 1 },
      { typ: 'kristall', x: 12, y: 8 },
      { typ: 'schild', x: 15, text: 'ESCAPE-HINWEIS 1 von 3: Die erste Ziffer ist die Anzahl der Lanes auf der Kluft.' },
      // Boulderwand mit Davids Seiten
      { typ: 'deko', art: 'boulderwand', x: 22, hoehe: 176 },
      { typ: 'item', item: 'seite3', x: 19, y: 5, flag: 'seite3_gefunden' },
      { typ: 'item', item: 'seite2', x: 22, y: 2, flag: 'seite2_gefunden' },
      { typ: 'kristall', x: 23, y: 2 },
      { typ: 'item', item: 'seite1', x: 26, y: 5, flag: 'seite1_gefunden' },
      { typ: 'kristall', x: 29 },
      { typ: 'kristall', x: 33, y: 9 },
      { typ: 'kristall', x: 36, y: 8 },
      { typ: 'schild', x: 38, text: 'ESCAPE-HINWEIS 2 von 3: Die zweite Ziffer ist die Anzahl der Spieler in einem Team.' },
      { typ: 'npc', id: 'tuetenmann', x: 40, dialog: 'k2_tuete', blick: -1 },
      { typ: 'kristall', x: 43, y: 8 },
      { typ: 'item', item: 'palatschinkenteig', x: 46, y: 5, flag: 'teig_gefunden' },
      { typ: 'kristall', x: 50 },
      { typ: 'rezept', rezept: 'palatschinken', art: 'lagerfeuer', x: 52 },
      { typ: 'schild', x: 55, text: 'ESCAPE-HINWEIS 3 von 3: Die dritte Ziffer ist die letzte Ziffer von Davids aktuellem Semester.' },
      { typ: 'kristall', x: 57 },
      { typ: 'npc', id: 'promowaechter', x: 59, dialog: 'k2_promo_gold', blick: -1 },
      { typ: 'schloss', schloss: 'escape', name: 'Escape-Room-Tür', x: 62, wenn: 'gold_promo_start' },
      { typ: 'tor', x: 64, flag: 'promo_gold', text: 'PROMO-TOR nach Platin. Nur über den Escape Room.' },
      { typ: 'ausgang', x: 69, zu: 'k2_platin', spawn: 'links' },
    ],
  },
});
