// =====================================================================
//  SCHNEEBALLSCHLACHT – Arena-Modus für 1 bis 4 Spieler an einem Bildschirm
//  Mechanik: engine/schneeball.js. Hier stehen Figuren, Arenen und Sprüche.
// =====================================================================
window.DATA = window.DATA || {};
DATA.schnee = {
  regeln: {
    leben: 3, munition: 3, laden: 0.95, duckLaden: 0.38,      // Schneebälle: Anzahl, Sekunden pro Ball, beim Ducken schneller
    frostMax: 4, eisZeit: 3.4, blizzardAb: 70, geschenkTakt: 7,
  },
  farben: ['#ff5a5a', '#5aa8ff', '#6ae07a', '#ffd24a'],
  // Spielbare Figuren. kraft = Mechanik, cd = Abklingzeit in Sekunden
  figuren: {
    david: { kraft: 'decaf', cd: 10, name: 'Decaf', info: 'Taut 1 Frost auf. Boost: 0 %.', ruf: ['*schlürf*', 'Decaaaaaff!', 'Warm. Aber nicht wach.'], ko: ['Q.e.d.', 'Statistisch war das klar.', 'Jungle Diff. Und Mathe Diff.'] },
    marian: { kraft: 'schild', cd: 10, name: 'Gottesschild', info: 'Wirft Schneebälle zurück.', ruf: ['BUBBLE!', 'Ich tanke das!'], ko: ['WATCH YOUR FEET!', 'Care with swirlies!', 'Loot? Wo ist mein Loot?'] },
    julia: { kraft: 'attach', cd: 9, name: 'Attach', info: 'Springt auf den Kopf vom Nächsten und kratzt.', ruf: ['Miau.', 'Trag mich!'], ko: ['*gähn* ... oh, gewonnen?', 'Kann ich jetzt schlafen?'] },
    patze: { kraft: 'boeller', cd: 6, name: 'ALL-IN-Böller', info: 'Sprengt dich hoch und alle anderen weg.', ruf: ['ALL IN!', 'Feuer frei!'], ko: ['Top Diff.', 'Fight? DIESER Fight!', 'All in lohnt sich doch.'] },
    timo: { kraft: 'frage', cd: 7, name: 'Kurze Frage', info: 'Der Nächste muss erst nachdenken.', ruf: ['Kurze Frage!', 'Was heißt „gg“?', 'Ist das hier Mid?'], ko: ['Hab ich gewonnen? Wogegen?', 'Das war Absicht. Glaub ich.'] },
    nele: { kraft: 'tilda', cd: 6, name: 'Tilda brüllt', info: 'Schallwelle fegt alles um dich weg.', ruf: ['WAAAAAH!', 'Tilda, all in!'], ko: ['Tilda lacht.', 'Mama macht das schon.'] },
    felix: { kraft: 'blink', cd: 4.5, name: 'Mid Diff', info: 'Teleport nach vorn plus Extrawurf.', ruf: ['?', 'Mid diff.'], ko: ['gg ez', '?', 'Outplayed.'] },
    raphael: { kraft: 'block', cd: 5, name: 'Blockwand', info: 'Eiswand. Zerspringt in fünf Schneebälle.', ruf: ['Aus Obsidian!', 'Das hält!'], ko: ['Für Emolgo!', 'DAS sprengt keiner mehr!'] },
  },
  fragen: ['Was heißt „gg“?', 'Ist das hier Mid?', 'Wofür ist der Brunnen?', 'Wer ist „ADC“?', 'Darf ich den Buff?', 'Wo sieht man die Uhr?'],

  // 24 × 13 Kacheln. '#' Boden, '=' Erde, 'P' Plattform (runter: ducken + springen), 'X' Stein
  //  extra: 'kanone' | 'eisloch' | 'zapfen' | 'aufzug' | 'wind'   rutsch: Eisboden
  arenen: [
    { id: 'dorf', name: 'Am Brunnen', thema: 'dorf', karte: ['', '', '', '', '', '..........PPPP..........', '', '', '...PPPP..........PPPP...', '', '', '########################', '========================'] },
    { id: 'front', name: 'Toplane', thema: 'front', extra: 'kanone', hinweis: 'Achtung, Kanonen-Minion!', karte: ['', '', '', '', '...PPP............PPP...', '', '', '........PPPPPPPP........', '', '', '', '#########......#########', '=========......========='] },
    { id: 'fluss', name: 'Gefrorener Fluss', thema: 'fluss', rutsch: true, extra: 'eisloch', hinweis: 'Rutschig! Und das Eis bricht.', karte: ['', '', '', '', '', '......PPPP....PPPP......', '', '', '..PPP..............PPP..', '', '', '########################', '========================'] },
    { id: 'hoehle', name: 'Baron-Grube', thema: 'grube', extra: 'zapfen', hinweis: 'Watch your head!', karte: ['', '', '', '', '', '.........PPPPPP.........', '', '', '....PPP..........PPP....', '', '', '..####################..', '..====================..'] },
    { id: 'stadion', name: 'Finalstadion', thema: 'diamant', extra: 'aufzug', hinweis: 'Die Plattformen fahren.', karte: ['', '', '', '', '', '', '', '', '.......PPP....PPP.......', '', '', '.....##############.....', '.....==============.....'] },
    { id: 'hanamura', name: 'Hanamura', thema: 'eskorte', extra: 'wind', hinweis: 'Der Wind dreht.', karte: ['', '', '', '', '.......PPP....PPP.......', '', '', '', '..PPPP....PPPP....PPPP..', '', '', '#######...####...#######', '=======...====...======='] },
  ],

  geschenke: {
    riese: { name: 'RIESENSCHNEEBALL', farbe: '#cfe8ff' }, drei: { name: 'DREIFACHWURF', farbe: '#ffd24a' }, gluehwein: { name: 'GLÜHWEIN', farbe: '#ff5a6a' },
    schnell: { name: 'DAUERFEUER', farbe: '#8aff8a' }, knoedel: { name: 'ZIEL-KNÖDEL', farbe: '#ffa04a' },
  },

  bots: [{ name: 'Timo-Niveau', wert: 0 }, { name: 'Gold IV', wert: 1 }, { name: 'Smurf', wert: 2 }],
  spruecheKO: ['{a} macht {b} zu Crushed Ice.', '{b} stand im Swirly. Von {a}.', '{a} hat {b} ausgeknockt. Diff.', '{b} hat geintet. {a} sagt danke.', '{a}: 1. {b}: Eiswürfel.', '{b} braucht jetzt einen Glühwein.'],
  spruecheSturz: ['{b} wurde vom Abgrund gegankt.', '{b}: „Das war Lag.“', '{b} hat die Schwerkraft unterschätzt.', '{b} macht jetzt Bodenlane.'],
  ehren: [
    { id: 'treffer', name: 'Scharfschütze', text: n => n + ' Treffer' }, { id: 'eis', name: 'Eiswürfel des Abends', text: n => n + '× Schneemann' },
    { id: 'sturz', name: 'Vom Abgrund gegankt', text: n => n + '× runtergefallen' }, { id: 'geschenk', name: 'Loot-Goblin', text: n => n + ' Geschenke' }, { id: 'daneben', name: 'Hat Vision gesucht', text: n => n + '× daneben' },
  ],

  // Solo: Nudel-Leiter. Jeder Gegner wartet in seiner Arena.
  leiter: [
    { gegner: ['timo'], stufe: 0, arena: 'dorf', spruch: 'Hallo! Ist das ein Spiel? Welche Taste wirft?' },
    { gegner: ['julia'], stufe: 1, arena: 'fluss', spruch: '*gähn* Mach schnell. Mein Bett wird kalt.' },
    { gegner: ['raphael'], stufe: 1, arena: 'hanamura', spruch: 'Das ist für Emolgo. Ich vergesse nichts.' },
    { gegner: ['nele', 'marian'], stufe: 1, arena: 'hoehle', spruch: 'Zwei gegen einen? Nein. DREI. Tilda zählt mit.' },
    { gegner: ['patze'], stufe: 2, arena: 'front', spruch: 'Endlich ein Fight auf der Toplane!' },
    { gegner: ['david'], stufe: 2, arena: 'stadion', spruch: 'Ich habe deine Wurfkurven berechnet. Alle.' },
    { gegner: ['felix'], stufe: 3, arena: 'hoehle', spruch: '?', boss: true },
  ],
};
