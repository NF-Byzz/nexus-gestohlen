// =====================================================================
//  KAPITEL 3 – EPOCHE 2: DIE KAMIN-TAVERNE (Kartenspiel-Ära)
//  Pack-Opening (goldener Sockgoth), Kartenduell gegen Timo,
//  Krippenparian, TrumpfHS und der Barden-Hai (alles Parodien, eigene Texte)
// =====================================================================
window.DATA = window.DATA || {};

// ---------------------------------------------------------------------
//  KARTEN: mana, atk, hp, effekt ('spott' | 'ansturm' | 'ziehen' | 'bloodlust' | 'flamme')
//  bild = Figur/NPC-ID für das Porträt (oder 'sockgoth')
//  seltenheit: gewoehnlich | selten | episch | legendaer
// ---------------------------------------------------------------------
DATA.karten = {
  patze: { name: 'Patze', bild: 'patze', mana: 1, atk: 2, hp: 1, effekt: 'ansturm', seltenheit: 'selten', text: 'Ansturm. Geht sofort all in.' },
  julia: { name: 'Julia', bild: 'julia', mana: 2, atk: 1, hp: 4, effekt: 'spott', seltenheit: 'selten', text: 'Spott. Schläft dabei.' },
  david: { name: 'David', bild: 'david', mana: 3, atk: 2, hp: 3, effekt: 'ziehen', seltenheit: 'episch', text: 'Kampfschrei: Zieh eine Karte. (Statistik.)' },
  marian: { name: 'Marian', bild: 'marian', mana: 3, atk: 3, hp: 3, effekt: 'bloodlust', seltenheit: 'episch', text: 'Kampfschrei: Deine Diener +1 Angriff. Bloodlust!' },
  felix: { name: 'Felix', bild: 'felix', mana: 5, atk: 4, hp: 5, effekt: 'flamme', seltenheit: 'legendaer', text: 'Kampfschrei: 2 Schaden an alle feindlichen Diener.' },
  sockgoth: { name: 'Sockgoth', bild: 'sockgoth', mana: 4, atk: 5, hp: 5, effekt: 'spott', seltenheit: 'legendaer', text: 'Spott. Der Glitschige. Riecht nach Fuß.', spruch: 'SOCKGOTH! Es wird glitschig.' },
  // Timos Karten
  feeder: { name: 'Feeder-Minion', bild: 'feeder', mana: 1, atk: 1, hp: 1, seltenheit: 'gewoehnlich', text: 'Läuft freiwillig in den Turm.' },
  timokarte: { name: 'Timo', bild: 'timo', mana: 2, atk: 1, hp: 3, seltenheit: 'gewoehnlich', text: 'Fragt, was Spott ist.', spruch: '„Was macht die Karte?“' },
  lebensdieb: { name: 'Lebensdieb', bild: 'eisenminion', mana: 2, atk: 2, hp: 2, seltenheit: 'gewoehnlich', text: 'Klingt gefährlich. Ist es nicht.' },
  tryhard: { name: 'Tryhard', bild: 'tryhard', mana: 3, atk: 3, hp: 2, seltenheit: 'gewoehnlich', text: 'Hat einen Coach.' },
  coachkarte: { name: 'Coach Timo', bild: 'coachtimo', mana: 4, atk: 3, hp: 4, effekt: 'spott', seltenheit: 'selten', text: 'Spott. Kostet 200 € pro Runde.', spruch: '„Das macht 200 Euro!“' },
};

// Pack-Opening (manipuliert: im 4. Pack kommt garantiert der goldene Sockgoth)
DATA.packs = {
  taverne: {
    pool: ['feeder', 'feeder', 'lebensdieb', 'tryhard', 'timokarte', 'patze', 'julia', 'david', 'marian'],
    legendaer: 'sockgoth',
    goldenImPack: 4,
    start: 'Krippenparian hat dir einen Stapel Packs gegeben. Irgendwo da drin wartet der goldene Sockgoth.',
    staub: ['Staub.', 'Mehr Staub.', 'Wieder ein Feeder-Minion. Klassiker.', 'Krippenparian: „Typisches RNG, Leute.“'],
    timo: ['Timo: „Ich hab auch ein Pack geöffnet. Nur graue Karten. Sind die selten?“', 'Timo: „Kann man Staub essen?“', 'Timo: „Ich hab jetzt 40.000 Staub. Was mach ich damit?“'],
    legendaerText: 'GOLDEN LEGENDARY!!! SOCKGOTH DER GLITSCHIGE!!! Die ganze Taverne schreit.',
    fertig: 'Sockgoth ist in deinem Deck. Er riecht. Aber er ist golden.',
  },
};

// Kartenduell gegen Timo
DATA.duelle = {
  timo: {
    gegnerName: 'Timo',
    leben: 15,
    maxMana: 6,
    spielerDeck: ['patze', 'patze', 'julia', 'julia', 'david', 'david', 'marian', 'marian', 'felix'],
    gegnerDeck: ['feeder', 'feeder', 'feeder', 'timokarte', 'timokarte', 'lebensdieb', 'lebensdieb', 'tryhard', 'tryhard', 'coachkarte'],
    timoVerwirrt: 0.35,   // Chance, dass Timo in einer Aktion nichts tut, sondern etwas fragt
    timoSprueche: [
      'Timo: „Muss ich jetzt was machen?“',
      'Timo: „Was ist Mana? Ist das wie Manna?“',
      'Timo: „Ich warte, bis du einen Fehler machst. Taktik.“',
      'Timo: „Darf ich eine Karte zurücklegen?“',
    ],
    start: 'Timo: „Ich hab ein Deck gebaut! Lauter Karten, die ich nicht verstehe.“',
    heldenkraftText: 'Face is the place! 2 Schaden ins Gesicht.',
    gegnerZug: 'Timo ist dran. Er denkt nach. Hörbar.',
    deinZug: 'Du bist dran.',
    sieg: 'Timo: „Ich hab verloren? Ich dachte, ich gewinne, wenn ich Karten habe.“',
    niederlage: 'Gegen Timo verloren. Arena-Bilanz: legendär schlecht.',
  },
};

Object.assign(DATA.npcs, {
  krippenparian: { name: 'Krippenparian', vorlage: 'mensch', frisur: ['lang', 'sehrlang', 'bart'],
    farben: { h: '#3a2a1a', s: '#f1c9a5', e: '#1a1020', t: '#4a2a6a', p: '#2a2a34', b: '#1a1a1a', v: '#3a2a1a' },
    barks: ['Hey Guys, Krippenparian hier.', 'Typisches RNG.', 'Heute: Arena. Wieder.'] },
  trumpfhs: { name: 'TrumpfHS', vorlage: 'mensch', frisur: ['kurz'],
    farben: { h: '#c8a050', s: '#f1c9a5', e: '#1a1020', t: '#c83a3a', p: '#2a2a44', b: '#1a1a1a' },
    barks: ['VALUE!', 'Budget-Deck für nur 40.000 Staub!', 'Das ist so viel Value, Leute!'] },
  bardenhai: { name: 'Barden-Hai', vorlage: 'minion',
    farben: { c: '#6a8aa8', e: '#ffffff', m: '#f4f4f4', t: '#2a7a4a', p: '#2a4a3a', b: '#1a1a2a', r: '#5a7a98', w: '#8aaac8' },
    barks: ['♪ Staub, Staub, grauer Staub ♪', '♪ Oh Sockgoth, du Glitschiger ♪', '♪ Face is the place ♪'] },
});

Object.assign(DATA.items, {
  fragment2: {
    name: 'Erinnerungs-Fragment: Die Taverne',
    info: 'Goldener Sockgoth, Arena-Niederlagenserien und Face is the place.',
    timo: '„Da steht Sockgoth drauf. Ist das ein Pokemon?“',
    icon: ['...cc...', '..cwwc..', '.cwccwc.', 'cwccccwc', '.cwccwc.', '..cwwc..', '...cc...'],
    farben: { c: '#ffb04a', w: '#fff0c8' },
  },
});

DATA.quests.k3q2 = {
  titel: 'Die Kamin-Taverne',
  schritte: [
    'Hol dir bei Krippenparian ein paar Packs.',
    'Fordere Timo zum Kartenduell heraus.',
  ],
};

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

  k3_kripp: {
    start: [
      { wennFlag: 'sockgoth_gezogen', go: 'danach' },
      { s: 'krippenparian', t: 'Hey Guys, Krippenparian hier. Heute öffnen wir Packs. Viele Packs. Zu viele Packs.' },
      { s: 'krippenparian', t: 'Ich hab 50 übrig. Mach du mal auf. Irgendwo da drin ist der goldene Sockgoth. Angeblich.' },
      { s: 'player', t: {
        david: 'Die Wahrscheinlichkeit ist minimal. Ich mach es trotzdem.',
        marian: 'Loot-Truhen! Endlich was, das ich kenne.',
        julia: 'Ich mach nur eins auf und schlaf dann.',
        patze: 'Ich öffne alle. All in.',
      } },
      { quest: 'k3q2', schritt: 0 },
      { aktion: 'packopening', danach: 'k3_pack_fertig' },
    ],
    danach: [{ s: 'krippenparian', t: ['Golden Sockgoth. Unglaublich. Wirklich, das hab ich noch nie gesehen. Also, heute.', 'Arena-Update: 0 Siege, 3 Niederlagen. Typisches RNG.', 'Hey Guys. ... Das war\'s eigentlich schon.'] }],
  },
  k3_pack_fertig: {
    start: [
      { s: 'krippenparian', t: 'Golden ... SOCKGOTH?! Leute, clippt das! CLIPPT DAS!' },
      { s: 'player', t: { default: 'Er ist wunderschön. Und glitschig.', david: 'Die Wahrscheinlichkeit dafür ist ... egal, er ist golden.' } },
      { quest: 'k3q2', schritt: 1 },
      { s: 'krippenparian', t: 'Timo sitzt am Tisch hinten und wartet auf ein Duell. Er kennt die Regeln nicht. Perfekter Gegner.' },
    ],
  },

  k3_trumpf: {
    start: [
      { s: 'trumpfhs', t: ['HEY! Willkommen zu meinem Budget-Deck! Kostet nur 40.000 Staub. Für Anfänger!', 'VALUE! Siehst du das? DAS ist Value!', 'Das ist das beste Deck der Welt. Bis zum nächsten Video.'] },
      { wennFigur: 'david', s: 'player', t: '... Nein. Bitte nicht. Nicht der.' },
      { wennNichtFigur: 'david', s: 'david', t: '*von hinten* Nein. Bitte nicht. Nicht der.' },
    ],
  },

  // Der Barden-Hai singt (eigene Lieder)
  k3_bardenhai: {
    start: [
      { s: 'bardenhai', t: 'Ein Lied! Für die Nudelfüßler!', wahl: [
        { t: 'Das Staub-Lied', go: 'staub' },
        { t: 'Die Sockgoth-Ballade', go: 'sockgoth' },
        { t: 'Der Arena-Blues', go: 'arena' },
      ] },
    ],
    staub: [
      { s: 'bardenhai', t: '♪ Ich öffne Packs seit Jahr und Tag, und alles, was ich ziehen mag ... ♪' },
      { s: 'bardenhai', t: '♪ ... ist Staub, ist Staub, ist grauer Staub – mein Konto leer, mein Herz ist taub! ♪' },
    ],
    sockgoth: [
      { s: 'bardenhai', t: '♪ Oh Sockgoth, du Glitschiger, kein Legendary ist witziger ... ♪' },
      { s: 'bardenhai', t: '♪ ... du riechst nach Fuß und Keller, doch golden strahlst du heller! ♪' },
      { s: 'erzaehler', t: 'Die Karten über dem Barden-Hai tanzen mit.' },
    ],
    arena: [
      { s: 'bardenhai', t: '♪ Face is the place, so sagt mein Bauch, mein Board ist leer, mein Gegner auch ... ♪' },
      { s: 'bardenhai', t: '♪ ... null Siege, drei Niederlagen – die Arena kann ich nicht ertragen! ♪' },
      { s: 'player', t: { default: 'Das ist ... unsere Geschichte.', patze: 'Das Lied ist über mich. Ich weiß es.' } },
    ],
  },

  k3_david_taverne: {
    start: [{ s: 'david', t: ['Nicht der. Bitte. Ich hab seine Decks nachgerechnet. „Value“ ist eine Lüge.', 'Ich sitze extra weit weg von ihm. Rein statistisch nicht weit genug.', 'Budget-Deck für 40.000 Staub. Ich kann nicht mehr.'] }],
  },
  k3_timo_duell: {
    start: [
      { wennFlag: 'duell_timo_gewonnen', go: 'danach' },
      { wennNichtFlag: 'sockgoth_gezogen', go: 'vorher' },
      { s: 'timo', t: 'Ein Duell? Ich hab ein Deck! Ich weiß nicht, was drin ist, aber es ist ein Deck!' },
      { s: 'erzaehler', t: 'KARTENDUELL: W/S wechselt zwischen Hand und Brett, A/D wählt, E spielt Karten aus oder greift an, Q = „Face is the place“. Spott-Diener müssen zuerst fallen.' },
      { aktion: 'kartenduell', duell: 'timo', sieg: 'k3_duell_sieg', niederlage: 'k3_duell_niederlage' },
    ],
    vorher: [{ s: 'timo', t: 'Ich will ein Duell! Aber erst brauchst du Karten. Krippenparian hat welche. Glaub ich.' }],
    danach: [{ s: 'timo', t: ['Revanche? Nein? Okay. Ich übe Spott.', 'Ich hab jetzt verstanden, was Mana ist. Glaub ich. Nein.'] }],
  },
  k3_duell_niederlage: {
    start: [
      { zaehle: 'duellNiederlagen' },
      { s: 'timo', t: 'Ich hab GEWONNEN?! Wie? Ich hab nur Karten gelegt!' },
      { s: 'krippenparian', t: 'Gegen Timo verloren. Arena-Bilanz: 0 zu viele. Typisches RNG, Leute.' },
      { s: 'erzaehler', t: '(Sprich Timo nochmal an für eine Revanche.)' },
    ],
  },
  k3_duell_sieg: {
    start: [
      { s: 'timo', t: 'Ich hab verloren. Aber es hat Spaß gemacht. Was war nochmal Spott?' },
      { s: 'krippenparian', t: 'GG! Leute, das war ... ein Kartenspiel. Danke fürs Zuschauen.' },
      { gib: 'fragment2' },
      { quest: 'k3q2', fertig: true },
      { s: 'erzaehler', t: 'Das Erinnerungs-Fragment der Taverne leuchtet. Es zieht ... in eine Welt aus Klötzchen.' },
      { aktion: 'zeitreise', zu: 'k3_kloetzchen', spawn: 'start' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_taverne: {
    name: 'Die Kamin-Taverne',
    thema: 'taverne',
    beimBetreten: 'k3_taverne_intro',
    spawns: { start: { x: 3 } },
    karte: ['', '', '', '', '', '', '', '', '', '', '', '#'.repeat(48), '='.repeat(48)],
    objekte: [
      { typ: 'schild', x: 5, text: 'DIE KAMIN-TAVERNE. Zieh dir einen Stuhl ans Feuer. Und öffne Packs. Viele Packs.' },
      { typ: 'deko', art: 'tisch', x: 9 },
      { typ: 'npc', id: 'krippenparian', x: 11, dialog: 'k3_kripp', blick: -1 },
      { typ: 'deko', art: 'kamin', x: 17 },
      { typ: 'npc', id: 'trumpfhs', x: 22, dialog: 'k3_trumpf', blick: 1 },
      { typ: 'npc', id: 'david', x: 25, dialog: 'k3_david_taverne', blick: -1, ohneSpieler: true },
      { typ: 'deko', art: 'tanzkarten', x: 31 },
      { typ: 'npc', id: 'bardenhai', x: 31, dialog: 'k3_bardenhai', blick: 1 },
      { typ: 'deko', art: 'tisch', x: 38 },
      { typ: 'npc', id: 'timo', x: 40, dialog: 'k3_timo_duell', blick: -1 },
      { typ: 'deko', art: 'tisch', x: 44 },
    ],
  },
});
