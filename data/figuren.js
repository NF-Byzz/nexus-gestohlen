// =====================================================================
//  FIGUREN – spielbare Charaktere + NPCs
//  Hier kannst du Namen, Farben, Frisuren, Fähigkeiten und Sprüche ändern.
// =====================================================================
window.DATA = window.DATA || {};

// Farbschlüssel der Pixel-Sprites:
//   h = Haare   s = Haut   e = Augen   t = Shirt   p = Hose   b = Schuhe
//   a = Accessoire (Headset, Katzenohren, Mütze ...)   g = Brillengestell
// Frisuren/Extras (kombinierbar, werden der Reihe nach drübergelegt):
//   'kurz', 'stachelig', 'lang', 'ohren', 'headset', 'muetze', 'brille',
//   'weihnachtsmuetze'
// Fähigkeit-Typen (Taste Q, nur Kapitel 1): 'decaf', 'bloodlust', 'attach', 'dash'. Kapitel 2 und 3: data/kraefte.js

DATA.figuren = {
  david: {
    name: 'David',
    rolle: 'Jungle',
    info: 'Mathestudent. Löst alles mit Logik. Trinkt nur Decaaaaaff.',
    // Hellbraune kurze Haare, schwarzes Shirt mit buntem Print, Kaffeebecher (Decaf!)
    frisur: ['kurz', 'print', 'kaffee'],
    farben: { h: '#9a6a40', s: '#f4cfb0', e: '#1a1020', t: '#26262c', p: '#3a3a4c', b: '#2a1e1e', x: '#a050c8', y: '#e8c84a' },
    faehigkeit: { typ: 'decaf', name: 'Decaaaaaff', info: 'Kaffee für einen Sprint-Boost. Boost: 0 %.' },
    // Sprüche, wenn man eine Weile nichts drückt
    idle: [
      'Hat jemand Marillenknödel dabei?',
      'Statistisch gesehen gewinnen wir das.',
      'Ich hol mir kurz nen Decaaaaaff.',
      'Wer hat Drache gecallt? Niemand. Wie immer.',
    ],
  },

  marian: {
    name: 'Marian',
    rolle: 'Support / TFT',
    info: 'Seit Jahren nur noch WoW. Kennt jede Raid-Ansage, aber kein einziges LoL-Item.',
    // Rückwärts-Cap, Bart, weißes Shirt (+ Raid-Headset als Gag)
    frisur: ['kurz', 'kappe_hinten', 'bart', 'headset'],
    farben: { h: '#6a4a30', s: '#f1c9a5', e: '#1a1020', t: '#ecebe4', p: '#3a3a48', b: '#2a1e1e', a: '#2a3048', v: '#5a3e28' },
    faehigkeit: { typ: 'bloodlust', name: 'Bloodlust', info: '5 Sekunden schneller. On pull!' },
    idle: [
      'Watch your feet!',
      'Care with swirlies!',
      'Wer ist hier eigentlich der Raidleader?',
      'Wann ist Pull?',
      'Fühlt sich an wie ein Dungeon. Ohne Loot.',
    ],
  },

  julia: {
    name: 'Julia',
    rolle: 'Support (Katzen-OTP)',
    info: 'Spielt seit Jahren nur die Katze, die am Teammate klebt. Schläft gern mal kommentarlos ein.',
    // Schulterlange Haare, schwarze Brille (+ Katzenohren als Gag – 'ohren' löschen, wenn unerwünscht)
    frisur: ['lang', 'brille', 'ohren'],
    farben: { h: '#4a2e24', s: '#f1c9a5', e: '#1a1020', t: '#e07aa8', p: '#4a3050', b: '#2a1e1e', a: '#f4b8d0', g: '#111114' },
    faehigkeit: { typ: 'attach', name: 'Attach', info: 'Hängt sich an einen NPC. Kein NPC da? Dann schlafen.' },
    idle: [
      '*gähn*',
      'Kann mich jemand tragen?',
      'Ich mach nur kurz die Augen zu ...',
    ],
  },

  patze: {
    name: 'Patze',
    rolle: 'Top',
    info: 'Splitpusht. Immer. Spielt nebenbei WoW. Wohnt neben David.',
    // Schlaksig, Cap, Holzfällerjacke mit Karo
    frisur: ['kappe', 'schlaksig', 'karo'],
    farben: { h: '#3a2a22', s: '#f1c9a5', e: '#1a1020', t: '#b8322e', k: '#1c1a20', p: '#34405a', b: '#3a2a1e', a: '#1e1e24' },
    faehigkeit: { typ: 'dash', name: 'Dash', info: 'Kurzer Sprint nach vorne. Raus aus dem Fight, rein in die Sidelane.' },
    idle: [
      'Ich geh mal kurz top.',
      'Fight? Welcher Fight?',
      'Nur noch eine Welle.',
      'David, ich hör dich durch die Wand.',
    ],
  },
};

// ---------------------------------------------------------------------
//  NPCs (nicht spielbar). vorlage: 'mensch' | 'minion' | 'boss'
//  barks = Sprechblasen, wenn man in der Nähe steht
// ---------------------------------------------------------------------
DATA.npcs = {
  timo: {
    name: 'Timo',
    vorlage: 'mensch',
    frisur: ['muetze'],
    farben: { h: '#8a5a32', s: '#f1c9a5', e: '#1a1020', t: '#e0862a', p: '#4a3a2a', b: '#2a1e1e', a: '#2f8a3a' },
    barks: [
      'Psst! {player}! Kurze Frage!',
      'Was heißt nochmal „gg“?',
      'Ist das hier Mid?',
      'Wofür ist der Brunnen?',
    ],
  },
  shopelf: {
    name: 'Shop-Elf',
    vorlage: 'minion',
    farben: { c: '#7ab4ec', e: '#fff6c0', m: '#1a2a4a', t: '#2f8a3a', p: '#24402a', b: '#1a1a2a', r: '#d02a2a', w: '#f4f4f4' },
    barks: ['Shop ist zu!', 'Bitte nicht klopfen.'],
  },
  tuersteher: {
    name: 'Türsteher-Minion',
    vorlage: 'minion',
    farben: { c: '#7ab4ec', e: '#fff6c0', m: '#1a2a4a', t: '#3a5ab8', p: '#2a3050', b: '#1a1a2a', r: '#d02a2a', w: '#f4f4f4' },
    barks: ['Vision wins games.', 'Kein Ward, kein Eintritt.'],
  },
  nele: {
    name: 'Nele',
    vorlage: 'mensch',
    // Lange Haare, schwarzes Stirnband, schwarzer Rolli, Jeans-Latzhose, Tilda auf dem Arm
    frisur: ['lang', 'sehrlang', 'stirnband', 'latzhose', 'baby'],
    farben: { h: '#6a4228', s: '#f1c9a5', e: '#1a1020', t: '#1c1a22', p: '#5a80b4', l: '#6a92c4', b: '#2a1e1e', a: '#121216', u: '#cbb79c' },
    barks: ['Tilda, nicht den Ward essen!', 'Hat jemand Marian gesehen?', 'Frohe Weihnachten!'],
  },
  tilda: {
    name: 'Tilda',
    vorlage: 'keins',   // hat kein eigenes Sprite, sitzt bei Nele auf dem Arm
  },
  // Der wahre Endboss (geheime Phase). Mid-Main mit drei Mains.
  felix: {
    name: 'Felix',
    vorlage: 'mensch',
    frisur: ['felix', 'mantel'],
    farben: { h: '#0e0c14', s: '#e6d2c6', e: '#1a1020', i: '#f090ff', t: '#2e2040', p: '#24203a', b: '#120e18' },
    barks: ['?', 'Mid diff.', 'gg ez', 'Ich hab den Grinch nur gesteuert.'],
  },
  grinchbaron: {
    name: 'Grinch-Baron',
    vorlage: 'boss',
    barks: ['HO HO ... GRRR.', 'Komm doch her, Eisen 4.'],
  },
};
