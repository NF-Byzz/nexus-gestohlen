// =====================================================================
//  KAPITEL 3 – EPOCHE 5: DER STURM-NEXUS (Helden-Moba)
//  Mechanik in engine/sturm.js:
//   - Team-XP (Kugeln, Söldnerlager, Tribute) → Team-Stufe → Talentwahl auf 1/4/7/10
//   - Z = Reittier (pro Figur ein eigenes)
//   - Tribute: Am leuchtenden Schrein stillstehen, schneller sein als die Reroller
//   - 3 Tribute → der Krähenkönig verflucht den gegnerischen Kern → Kern-Kampf
//  David ist hier der begeisterte Guide.
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  // Der Krähenkönig: schwarzer Mantel, Kapuze, verlangt Tribute (Parodie, keine echte Figur)
  kraehenkoenig: { name: 'Der Krähenkönig', vorlage: 'mensch', frisur: ['muetze', 'mantel'],
    farben: { h: '#1a1a22', s: '#c8c0d8', e: '#d890ff', t: '#1a1424', p: '#1a1424', b: '#0a0a10', a: '#2a1a3a' },
    barks: ['Krah. Tribute.', 'Drei. Nicht zwei. DREI.', 'Ich bin ein Lore-Element.'] },
});

Object.assign(DATA.items, {
  fragment5: {
    name: 'Erinnerungs-Fragment: Der Sturm-Nexus',
    info: 'Ein explodierender Kern, ein Einhorn der Integrale und ein David, der vor Glück weint.',
    timo: '„Sturm? Ich hab einen Regenschirm dabei. Seit 2019.“',
    icon: ['...pp...', '..pwwp..', '.pwppwp.', 'pwppppwp', '.pwppwp.', '..pwwp..', '...pp...'],
    farben: { p: '#9a6ae8', w: '#e0c8ff' },
  },
});

DATA.quests.k3q5 = {
  titel: 'Der Sturm-Nexus',
  schritte: [
    'Hol dir 3 Tribute für den Krähenkönig, bevor die Reroller es tun. Z = Reittier!',
    'Der Kern ist verflucht! Ganz rechts: Kern zerschlagen (E). Achtung, Pings fallen vom Himmel!',
  ],
};

Object.assign(DATA.dialoge, {
  k3_sturm_intro: {
    start: [
      { s: 'erzaehler', t: 'Ein violetter Himmel, Blitze über einem uralten Schlachtfeld. Ein Krähenschrei. Irgendwo sagt jemand begeistert: „Endlich.“' },
      { wennNichtFigur: 'david', go: 'guide' },
      { s: 'player', t: 'DER STURM-NEXUS! Ich erklär euch alles! ... Oh. Ich bin allein. Egal. Ich erklär es mir selbst. Mit Freude.', go: 'regeln' },
    ],
    guide: [
      { s: 'david', t: 'DER STURM-NEXUS!!! Das beste Spiel, das je gemacht wurde! Ich hab hier 2.000 Stunden. Mindestens.' },
      { s: 'player', t: {
        marian: 'Ist das das Spiel, von dem du seit fünf Jahren jeden Abend redest?',
        julia: 'David, es ist Silvester. Wir sind in einer Zeitschleife. Und du strahlst.',
        patze: 'Okay. Erklär. Aber kurz. Ich hab noch Bier.',
        default: 'Erklär.',
      } },
      { s: 'david', t: 'Kurz? KURZ?! ... Okay. Ich versuch es.', go: 'regeln' },
    ],
    regeln: [
      { s: 'erzaehler', t: 'TEAM-XP: Ihr levelt zusammen. Erfahrungskugeln, Söldnerlager und Tribute geben XP. Auf Stufe 1, 4, 7 und 10 wählst du ein Talent.' },
      { s: 'erzaehler', t: 'Z = REITTIER. Kurz stillstehen zum Beschwören, dann bist du viel schneller. Treffer werfen dich ab.' },
      { s: 'erzaehler', t: 'TRIBUTE: Leuchtet ein Schrein, lauf hin und bleib STILL stehen. Die Gegner kanalisieren auch – der untere rote Balken zeigt, wie weit sie sind.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Keine Items! Kein Last-Hitting! Niemand feedet allein – wir feeden ZUSAMMEN. Das ist Teamwork!' },
      { s: 'kraehenkoenig', t: 'Krah. Bringt mir drei Tribute. Dann verfluche ich euren Feind. Das ist die Lore. Fragt nicht nach.' },
      { s: 'erzaehler', t: 'Das gegnerische Team heißt „Die Reroller“. Sie rollen ihre Talente so lange neu, bis es passt.' },
      { s: 'player', t: {
        david: 'REROLLER. Ausgerechnet. Ich hasse Reroller. Das wird persönlich.',
        marian: 'Reroller ... David guckt gerade sehr böse.',
        julia: 'David guckt, als hätte jemand seinen Decaff ausgetrunken.',
        patze: 'Ich roll nie neu. Ich geh all in. Mit dem, was ich hab.',
      } },
      { quest: 'k3q5', schritt: 0 },
    ],
  },
  k3_sturm_david: {
    start: [
      { s: 'david', t: [
        'Z drücken! Reittier! Jeder hat eins! Warum? Weil es GEIL ist!',
        'Wusstest du, dass man hier keine Items kaufen muss? Nie wieder Buildpfad-Diskussionen!',
        'Ich hab für die Talente eine Tabelle. In Excel. Mit bedingter Formatierung.',
        'Wenn die Reroller den Tribut holen, nehm ich das persönlich. Ganz persönlich.',
        'Ich trink jetzt einen Decaff. Auf das beste Spiel der Welt.',
      ] },
    ],
  },
  k3_sturm_koenig: {
    start: [
      { s: 'kraehenkoenig', t: ['Krah. Tribute. Drei Stück.', 'Ich zähle mit. Ich bin eine Krähe. Ich kann bis drei.', 'Die Reroller haben mir auch schon Tribute gebracht. Ich nehme alles.'] },
    ],
  },
  k3_sturm_fluch: {
    start: [
      { s: 'kraehenkoenig', t: 'KRAH! Drei Tribute! Ich verfluche den Kern der Reroller! Sein Schild ist weg!' },
      { s: 'erzaehler', t: 'Ganz rechts flackert der gegnerische Kern. Ungeschützt.' },
      { s: 'player', t: {
        david: 'Jetzt. JETZT. Das ist der Moment, für den ich lebe.',
        marian: 'Raid-Call: Alle auf den Kern!',
        julia: 'Ich bin wach. Ich bin SO wach.',
        patze: 'Feierabend für den Kern.',
      } },
      { quest: 'k3q5', schritt: 1 },
    ],
  },
  k3_sturm_kern: {
    start: [
      { s: 'erzaehler', t: 'Der Kern summt. Die Reroller spammen Pings: „?“ „?!“ „…“. Und die Pings FALLEN VOM HIMMEL.' },
      { s: 'erzaehler', t: 'E = Kern schlagen. Violette Kugeln: drüberspringen oder durch die Lücke. Rote Markierung am Boden: weg da!' },
    ],
  },
  k3_sturm_sieg: {
    start: [
      { s: 'erzaehler', t: 'Der Kern zerspringt in tausend violette Splitter. SIEG.' },
      { wennNichtFigur: 'david', s: 'david', t: 'WIR HABEN GEWONNEN!!! Gegen REROLLER!!! Das ist der schönste Tag meines Lebens! ... Nach dem Tag, an dem ich Decaff entdeckt hab.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Bitte. Bitte spielt das nächste Woche wieder mit mir. Oder heute. Oder jetzt sofort nochmal.' },
      { s: 'player', t: {
        david: 'Ich weine nicht. Das ist Decaff. In meinen Augen. ... Bester Moment. Bestes Spiel.',
        marian: 'Okay, David. Eine Runde nächste Woche. Eine.',
        julia: 'Das war tatsächlich ... schön? Sag ihm nicht, dass ich das gesagt hab.',
        patze: 'Gutes Spiel. Ich hab nur geritten. Auf einem Rasenmäher.',
      } },
      { s: 'erzaehler', t: 'In den Splittern liegt ein Erinnerungs-Fragment.' },
      { gib: 'fragment5' },
      { quest: 'k3q5', fertig: true },
      { aktion: 'riss' },
      { s: 'erzaehler', t: 'Vor den Trümmern des Kerns flackert ein Zeitriss. David will noch bleiben. Natürlich will er das.' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_sturm: {
    name: 'Der Sturm-Nexus',
    thema: 'sturm',
    beimBetreten: 'k3_sturm_intro',
    spawns: { start: { x: 3 } },
    // ---------- Einstellungen für engine/sturm.js ----------
    sturm: {
      xpProStufe: 36,                 // XP pro Team-Stufe (Stufe 10 = 324 XP)
      xpKugel: 10, xpLager: 40, xpTribut: 70, xpTrostpreis: 15,
      lagerDauer: 3, lagerSpruch: 'Söldner rekrutiert! Sie laufen in die Lane und sterben sofort. Klassiker.',
      beschwoerDauer: 0.6,            // Reittier beschwören (Sekunden stillstehen)
      schreine: [22, 48, 74],         // Spalten der Tribut-Schreine
      reihenfolge: [1, 0, 2, 1, 2, 0],
      pause: 4, kanalDauer: 2.5, gegnerZeit: 9,
      tributText: 'Ein Schrein leuchtet! Der Krähenkönig will einen Tribut!',
      gegnerTributTexte: ['Die Reroller holen den Tribut. Natürlich nach drei Rerolls.', 'Tribut verloren. Die Reroller jubeln im Allchat.', 'Die Reroller waren schneller. David schreit leise.'],
      fluchGegnerText: 'Die Reroller haben 3 Tribute! Fluch auf euch – aber der Krähenkönig hat Mitleid. Neustart: 0 : 0.',
      arenaLinks: 82,
      kern: { x: 91, hp: 26, ringAlle: 2.6, pingAlle: 3.0, pings: ['?', '?!', '…', '!'] },
      todText: 'Tot. Respawn. Die Reroller pingen „?“',
      dialogFluch: 'k3_sturm_fluch', dialogKern: 'k3_sturm_kern', dialogSieg: 'k3_sturm_sieg',
      reittiere: {
        david: { name: 'Einhorn der Integrale', art: 'einhorn' },
        marian: { name: 'Lilo (Reittier-Edition)', art: 'hund' },
        julia: { name: 'Bass-Box auf Rädern', art: 'boxe' },
        patze: { name: 'Rasenmäher-Traktor', art: 'traktor' },
      },
      heroische: {
        david: { name: 'Beweis durch Widerspruch', ruf: 'Angenommen, du existierst. WIDERSPRUCH!' },
        marian: { name: 'Lilo, fass!', ruf: 'LILO! FASS! ... braves Mädchen.' },
        julia: { name: 'Bunker-Rave', ruf: 'Licht aus. Bass an. Kern weg.' },
        patze: { name: 'Feierabendbier', ruf: 'Prost. Und tschüss, Kern.' },
      },
      // Talente: auf jeder Stufe zwei Möglichkeiten (id 'a' oder 'b')
      talente: [
        { stufe: 1, text: 'Deine erste Wahl. David hat dazu eine Meinung.', wahl: [
          { id: 'a', name: 'Blitz-Beschwörung', info: 'Reittier sofort, ohne Stillstehen.', david: '„Solide. Die Wahl der Vernunft.“' },
          { id: 'b', name: 'Turbo-Reittier', info: 'Reittier deutlich schneller.', david: '„Ja! JA! Geschwindigkeit!“' },
        ] },
        { stufe: 4, text: 'Stufe 4. Jetzt wird es taktisch.', wahl: [
          { id: 'a', name: 'Tribut-Profi', info: 'Tribute fast doppelt so schnell kanalisieren.', david: '„Objective-Play. Ich bin stolz.“' },
          { id: 'b', name: 'Kugel-Magnet', info: 'Erfahrungskugeln fliegen von weiter weg zu dir.', david: '„XP ist Leben.“' },
        ] },
        { stufe: 7, text: 'Stufe 7. Für den Kern-Kampf.', wahl: [
          { id: 'a', name: 'Dicke Haut', info: 'Ein Herz mehr im Kern-Kampf.', david: '„Überleben ist auch Schaden. Irgendwie.“' },
          { id: 'b', name: 'Kern-Brecher', info: 'Schläge gegen den Kern machen doppelten Schaden.', david: '„Gierig. Gefällt mir.“' },
        ] },
        { stufe: 10, text: 'STUFE 10! Deine Heroische. Zünden mit R am Kern.', wahl: [
          { id: 'a', name: 'Heroische', figuren: { david: 'Beweis durch Widerspruch', marian: 'Lilo, fass!', julia: 'Bunker-Rave', patze: 'Feierabendbier' },
            info: 'Großer Schaden am Kern, räumt alle Geschosse weg. Alle 12 Sekunden.', david: '„Die richtige Wahl.“' },
          { id: 'b', name: 'Reroll', info: 'Würfelt die Heroische neu. Ergebnis: dieselbe Heroische.', david: '„... Reroll? REROLL?! Raus.“' },
        ] },
      ],
    },
    karte: [
      '...............................................................................................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '..............................####..........................####...............................X',
      '...............................................................................................X',
      '...............................................................................................X',
      '################################################################################################',
      '================================================================================================',
    ],
    objekte: [
      { typ: 'schild', x: 1, text: 'DER STURM-NEXUS. Zwei Lanes? Drei? Egal. Hier ist eine. Bitte nicht mit David über Map-Pools reden.' },
      { typ: 'npc', id: 'david', x: 6, dialog: 'k3_sturm_david', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'kraehenkoenig', x: 10, dialog: 'k3_sturm_koenig', blick: -1 },
      { typ: 'kugel', nr: 1, x: 16 }, { typ: 'kugel', nr: 2, x: 31, y: 8 }, { typ: 'kugel', nr: 3, x: 32, y: 8 },
      { typ: 'lager', nr: 1, x: 38 },
      { typ: 'kugel', nr: 4, x: 44 }, { typ: 'kugel', nr: 5, x: 55 },
      { typ: 'kugel', nr: 6, x: 61, y: 8 }, { typ: 'kugel', nr: 7, x: 62, y: 8 },
      { typ: 'lager', nr: 2, x: 67 },
      { typ: 'kugel', nr: 8, x: 79 },
      { typ: 'schild', x: 77, text: 'GEGNERISCHER KERN. Geschützt, solange er nicht verflucht ist. Der Krähenkönig hilft. Gegen Tribute.' },
    ],
  },
});

// Episch, treibend, ein bisschen Sturm
DATA.musik.sturm = { bpm: 120, stimmen: [
  { welle: 'sawtooth', lautstaerke: 0.035, noten: 'D5:1 F5:1 A5:2 G5:1 F5:1 E5:2 D5:1 E5:1 F5:1 A5:1 C6:4 A#5:1 A5:1 G5:2 F5:1 G5:1 A5:2 G5:1 F5:1 E5:1 C5:1 D5:4' },
  { welle: 'triangle', lautstaerke: 0.08, noten: 'D2:2 D3:2 D2:2 D3:2 F2:2 F3:2 C2:2 C3:2 A#1:2 A#2:2 C2:2 C3:2 A1:2 A2:2 D2:2 D3:2' },
  { welle: 'sine', lautstaerke: 0.04, noten: 'A4:4 A4:4 A4:4 G4:4 F4:4 E4:4 E4:4 F4:4' },
] };
DATA.musikGebiet.k3_sturm = 'sturm';
