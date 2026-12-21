// =====================================================================
//  KAPITEL 3 – EPOCHE 6: DAS KARUSSELL (Auto-Schach, Double Up)
//  Mechanik in engine/karussell.js:
//   1) Karussell-Runde: Pfannenwender schnappen (Draufsicht, WASD)
//   2) Double Up mit Felix/Marian: kaufen, würfeln, 3 gleiche = 2 Sterne, 4 Kämpfe
//  Streamer Duettgesang: Headset, Tanktop, Hantel, Flachwitze.
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  duettgesang: { name: 'Duettgesang', vorlage: 'mensch', frisur: ['kurz', 'headset'],
    farben: { h: '#1a1a1a', s: '#f0d0a8', e: '#1a1020', t: '#f4f4f4', p: '#2a2a3a', b: '#1a1a1a', j: '#2a2a2a' },
    barks: ['Danke für den Sub! *Curl*', 'Was ist grün und klopft? Ein Klopfsalat.', 'Für alle E-Girls, E-Boys und E-Bikes: viel Glück!', 'Monat sieben? Sieben Curls!'] },
});

Object.assign(DATA.items, {
  pfannenwender: {
    name: 'Goldener Pfannenwender',
    info: 'Vom Karussell geschnappt. Gibt im Double Up einen Platz mehr auf dem Brett. Brät auch Spiegeleier.',
    timo: '„Kann man damit Samyang umrühren? Für Marian?“',
    icon: ['....yy..', '...yyyy.', '...yyyy.', '....yy..', '...b....', '..b.....', '.b......', 'b.......'],
    farben: { y: '#ffd24a', b: '#8a5a32' },
  },
  fragment6: {
    name: 'Erinnerungs-Fragment: Das Karussell',
    info: 'Platz 1 im Double Up. Ein Pfannenwender. Und ein Streamer, der seither Curls für dich macht.',
    timo: '„Ich bin auch mal Karussell gefahren. Mir wurde schlecht.“',
    icon: ['...yy...', '..yppy..', '.yppppy.', 'yppyyppy', '.yppppy.', '..yppy..', '...yy...'],
    farben: { y: '#ffd24a', p: '#ff6a9a' },
  },
});

DATA.quests.k3q6 = {
  titel: 'Das Karussell',
  schritte: [
    'Schnapp dir auf dem Karussell den goldenen Pfannenwender.',
    'Gewinne mit deinem Double-Up-Partner alle vier Runden am Brett.',
  ],
};

// ---------------------------------------------------------------------
//  Zahlen und Texte für engine/karussell.js
// ---------------------------------------------------------------------
DATA.tft = {
  dialogOhnePfanne: 'k3_tft_ohne_pfanne',
  dialogSchonPfanne: 'k3_tft_schon_pfanne',

  karussell: {
    drehtempo: 0.32,              // Umdrehungsgeschwindigkeit
    duTempo: 92,                  // dein Lauftempo
    duFreiNach: 2.0,              // so lange wartest du hinter der Schranke
    schrankeText: 'Schranke! Wer oben steht, darf zuletzt.',
    ziel: 'Schnapp dir den GOLDENEN PFANNENWENDER (P). Alles andere ist Müll.',
    gegenstaende: [
      { id: 'pfanne', name: 'Goldener Pfannenwender', icon: 'P' },
      { id: 'schwert', name: 'Rostiges Schwert', icon: '†' },
      { id: 'bogen', name: 'Krummer Bogen', icon: ')' },
      { id: 'guertel', name: 'Riesengürtel', icon: 'O' },
      { id: 'traene', name: 'Krokodilsträne', icon: 'v' },
      { id: 'weste', name: 'Kettenweste', icon: '#' },
      { id: 'mantel', name: 'Zaubermantel', icon: 'M' },
      { id: 'stab', name: 'Zauberstab', icon: '/' },
      { id: 'handschuh', name: 'Ein Handschuh (einzeln)', icon: 'H' },
    ],
    bots: [
      { name: 'Duettgesang', farbe: '#f4f4f4', tempo: 40, will: 'pfanne', abgelenkt: true },   // macht zwischendurch Curls
      { name: 'Reroller', farbe: '#ff6a6a', tempo: 44 },
      { name: 'Hyper-Roller', farbe: '#ff9a3a', tempo: 36, will: 'pfanne' },
      { name: 'Lobby-Bot', farbe: '#8a8ab8', tempo: 30 },
    ],
    textSieg: 'DER GOLDENE PFANNENWENDER! Ein Platz mehr auf dem Brett.',
    textFalsch: 'Du hast ... {ding}. Nicht den Pfannenwender. Nochmal?',
    textVerloren: 'Duettgesang hat den Pfannenwender. Er macht vor Freude 20 Curls. Nochmal!',
    dialogSieg: 'k3_karussell_sieg',
    dialogNiederlage: 'k3_karussell_niederlage',
  },

  // Einheiten: kosten 1–3. bild = Figur/NPC-Sprite. 3 gleiche (1★) werden zu einer 2★, 3×2★ = 3★.
  einheiten: [
    { id: 'timo', name: 'Timo', kosten: 1, bild: 'timo' },
    { id: 'decaff', name: 'Decaff-David', kosten: 1, bild: 'david' },
    { id: 'schlaf', name: 'Schlaf-Julia', kosten: 1, bild: 'julia' },
    { id: 'monster', name: 'Monster-Marian', kosten: 2, bild: 'marian' },
    { id: 'bier', name: 'Feierabend-Patze', kosten: 2, bild: 'patze' },
    { id: 'klinge', name: 'Bruder Klinge', kosten: 2, bild: 'ninjabruder' },
    { id: 'prophet', name: 'Prophet Felix', kosten: 3, bild: 'felix' },
    { id: 'kraehe', name: 'Krähenkönig', kosten: 3, bild: 'kraehenkoenig' },
  ],

  shop: {
    startGold: 10, einkommen: 5, maxZins: 2, rerollKosten: 2, teamLeben: 20, schadenNiederlage: 8,
    gegner: [
      { name: 'Lobby-Bot', staerke: 9, sieg: 'Piep. Bot verloren. Piep.', niederlage: 'Piep. Piep. Ihr habt gegen einen Bot verloren.' },
      { name: 'Die Reroller', staerke: 17, sieg: 'Wir hätten noch einmal würfeln sollen.', niederlage: 'Einmal noch gewürfelt und zack.' },
      { name: 'Hyper-Roller', staerke: 27, sieg: '87 Mal gewürfelt. Kein Sieg. Unfassbar.', niederlage: 'Würfeln ist ein Lebensstil.' },
      { name: 'Duettgesang & Hantel', staerke: 40, sieg: 'Verloren?! ... Das sind 50 Curls Strafe.', niederlage: 'Chat, habt ihr das gesehen? Bizeps diff.' },
    ],
    partnerStart: ['No pivot, no scout. Wir spielen, was kommt.', 'Kauf, was billig ist. Denken ist für Gold-Spieler.', 'Ich hab eine Monster White. Wir sind unbesiegbar.'],
    partnerStern: ['{einheit} hat jetzt {n} Sterne! So spielt man.', 'Zack, {n} Sterne. Kein Scouten nötig.', '{einheit} {n} Sterne. Ich hab es gewusst. Ohne nachzudenken.'],
    partnerReroll: ['Würfeln? Na gut. Aber nicht pivoten.', 'Noch ein Wurf und David kündigt die Freundschaft.'],
    partnerSieg: ['Gewonnen! No pivot, no scout!', 'Siehst du? Scouten ist überbewertet.', 'Das war Double-Up-Master-Niveau.'],
    partnerNiederlage: ['Okay, vielleicht hätten wir scouten sollen. Einmal.', 'Egal. No pivot. Wir ziehen das durch.', 'Tut weh. Aber wir bleiben bei der Comp.'],
    partnerGeschenk: 'Ich schick dir 2 Gold rüber. Double Up, Baby.',
    davidReroll: ['REROLL?! Ich hasse Reroller. Ich hasse es.', 'Jeder Wurf ist ein kleiner Verrat an der Mathematik.', 'Ich schau weg. Ich kann das nicht mitansehen.'],
    textPlatz1: 'Platz 1! Duettgesang macht Curls zu euren Ehren.',
    textRaus: 'Teamleben weg. Nochmal ans Brett!',
    dialogSieg: 'k3_tft_sieg',
    dialogNiederlage: 'k3_tft_niederlage',
  },
};

Object.assign(DATA.dialoge, {
  k3_karussell_intro: {
    start: [
      { s: 'erzaehler', t: 'Eine schwebende Arena über den Wolken. In der Mitte dreht sich ein Karussell. Kleine Figuren hüpfen umher. Irgendwo ruft jemand: „NO PIVOT, NO SCOUT!“' },
      { s: 'player', t: {
        david: 'Das Karussell. Hier sind die Reroller zu Hause. Ich spüre es.',
        marian: 'Endlich! Double Up! Felix, wo bist du? Wir sind Master!',
        julia: 'Ein Karussell. Kann man sich da hinlegen und mitdrehen?',
        patze: 'Ich geh auf jedes Karussell all in.',
      } },
      { s: 'erzaehler', t: 'ERST: Am Karussell den goldenen Pfannenwender schnappen. DANN: Am Brett mit deinem Double-Up-Partner vier Runden gewinnen.' },
      { quest: 'k3q6', schritt: 0 },
    ],
  },
  k3_felix_tft: {
    start: [
      { wennFlag: 'tft_gewonnen', s: 'felix', t: 'Ich hab es vorhergesehen. Platz 1. Ich sehe vieles vorher. Nur nicht, wann ich ins Bett gehe.', ende: true },
      { s: 'felix', t: 'Ich bin der Prophet. Ich habe die Nudelfüßler erfunden. Den Namen jedenfalls. Und ich habe dieses Karussell vorhergesehen.' },
      { wennFigur: 'marian', s: 'felix', t: 'Marian. Double Up. Wie immer. No pivot, no scout – das ist DEIN Spruch. Ich halt mich dran.', ende: true },
      { s: 'felix', t: 'Marian und ich sind Double-Up-Master. Heute spielt Marian mit dir. Ich schaue zu. Prophetisch.' },
    ],
  },
  k3_marian_tft: {
    start: [
      { s: 'marian', t: [
        'No pivot, no scout. Wir spielen, was kommt. Punkt.',
        'Scouten? Warum soll ich wissen, was die anderen spielen? Die wissen ja auch nicht, was ich spiele. Ich auch nicht.',
        'Ich hab eine Monster White aufgemacht. Ab jetzt nur noch Platz 1.',
        'Wenn Tilda groß ist, bring ich ihr Double Up bei. Sie geht eh schon all in.',
      ] },
    ],
  },
  k3_david_tft: {
    start: [
      { s: 'david', t: [
        'Siehst du die Leute da? Die würfeln. Seit drei Stunden. Ich halte das nicht aus.',
        'Wahrscheinlichkeitsrechnung, Semester 47: Würfeln ist keine Strategie. Würfeln ist Hoffnung.',
        'Ich spiel nur, was im Shop ist. Wie ein ehrlicher Mensch.',
        'Wenn du würfelst, sag mir Bescheid. Dann schau ich weg.',
      ] },
    ],
  },
  k3_duett: {
    start: [
      { s: 'duettgesang', t: 'Yo yo yo, willkommen im Stream! Für alle E-Girls, E-Boys, E-Bikes und E-Scooter: viel Glück heute!' },
      { s: 'duettgesang', t: [
        'Flachwitz des Tages: Was ist grün und klopft an die Tür? ... Ein Klopfsalat. *Curl*',
        'Was macht ein Pirat am Computer? Er drückt die Enter-Taste. ENTERT. Versteht ihr? *Curl*',
        'Warum können Geister so schlecht lügen? Man kann durch sie hindurchsehen. *Curl*',
        'Treffen sich zwei Magneten. Sagt der eine: „Was soll ich anziehen?“ *Curl*',
      ] },
      { s: 'duettgesang', t: 'Und jetzt: Danke für die Subs! Ein Curl pro Monat. Monat 14? Oh nein. ... *Curl* *Curl* *Curl* ...' },
      { s: 'player', t: {
        david: 'Diese Witze sind ... rein mathematisch flach. Steigung null.',
        marian: 'Haha. Klopfsalat. Den erzähl ich Nele.',
        julia: 'Die Witze sind so flach, ich schlaf gleich ein.',
        patze: 'Ich mach mit. *Curl mit Bierflasche*',
      } },
    ],
  },
  k3_karussell_sieg: {
    start: [
      { s: 'felix', t: 'Der goldene Pfannenwender! Prophezeit. Natürlich.' },
      { s: 'duettgesang', t: 'Chat, er hat MEINEN Pfannenwender! Okay. Das sind 10 Curls Frust. *Curl*' },
      { quest: 'k3q6', schritt: 1 },
      { s: 'erzaehler', t: 'Jetzt ans Brett (rechts). Double Up! A/D wählen, E kaufen, R würfeln, S fürs Brett. Drei gleiche Einheiten = 2 Sterne.' },
    ],
  },
  k3_karussell_niederlage: {
    start: [{ s: 'erzaehler', t: 'Kein Pfannenwender. Das Karussell dreht sich weiter. Nochmal mit E am Karussell!' }],
  },
  k3_tft_ohne_pfanne: {
    start: [{ s: 'marian', t: 'Ohne Pfannenwender setzen wir uns nicht ans Brett. Erst Karussell!' }],
  },
  k3_tft_schon_pfanne: {
    start: [{ s: 'erzaehler', t: 'Du hast den Pfannenwender schon. Ab ans Brett!' }],
  },
  k3_tft_niederlage: {
    start: [
      { s: 'marian', t: 'Platz 8. ... Wir hätten scouten sollen. NEIN. Hätten wir nicht. Nochmal!' },
      { wennNichtFigur: 'david', s: 'david', t: 'Habt ihr gewürfelt? Ihr habt gewürfelt, oder?' },
    ],
  },
  k3_tft_sieg: {
    start: [
      { s: 'erzaehler', t: 'PLATZ 1. Konfetti fällt aus dem Himmel. Duettgesang lässt die Hantel fallen.' },
      { s: 'duettgesang', t: 'Chat ... sie haben gewonnen. Gegen MICH. ... Respekt. Ehrenrunde: 50 Curls. Für euch.' },
      { s: 'marian', t: 'NO PIVOT! NO SCOUT! DOUBLE UP MASTER!' },
      { s: 'felix', t: 'Wie vorhergesagt. Ich habe nur nicht vorhergesagt, dass es so laut wird.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Und das alles fast ohne Würfeln. Ich bin ... stolz.' },
      { s: 'duettgesang', t: 'Letzter Flachwitz für heute: Was macht ein Keks unter einem Baum? Krümel. ... Bye!' },
      { s: 'erzaehler', t: 'Auf dem Brett liegt ein Erinnerungs-Fragment. Das sechste.' },
      { gib: 'fragment6' },
      { quest: 'k3q6', fertig: true },
      { s: 'erzaehler', t: 'Sechs Fragmente. Die Zeit zieht dich zurück. Zurück zur Silvesterparty. Zurück zum großen Knall ...' },
      { aktion: 'zeitreise', zu: 'k3_finale', spawn: 'start' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_karussell: {
    name: 'Das Karussell',
    thema: 'karussell',
    beimBetreten: 'k3_karussell_intro',
    spawns: { start: { x: 2 } },
    karte: [
      '...........................................................X',
      '...........................................................X',
      '...........................................................X',
      '...........................................................X',
      '...........................................................X',
      '...........................................................X',
      '...........................................................X',
      '...........................................................X',
      '..................................................####.....X',
      '...........................................................X',
      '...........................................................X',
      '############################################################',
      '============================================================',
    ],
    objekte: [
      { typ: 'schild', x: 1, text: 'DAS KARUSSELL. Regel 1: Kein Scouten. Regel 2: Kein Pivoten. Regel 3: Marian hat diese Regeln geschrieben.' },
      { typ: 'npc', id: 'felix', x: 8, dialog: 'k3_felix_tft', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'marian', x: 11, dialog: 'k3_marian_tft', blick: -1, ohneSpieler: true },
      { typ: 'npc', id: 'david', x: 15, dialog: 'k3_david_tft', blick: 1, ohneSpieler: true },
      { typ: 'aktion', aktion: 'karussell', art: 'karussell', name: 'Karussell', x: 23 },
      { typ: 'npc', id: 'duettgesang', x: 33, dialog: 'k3_duett', blick: -1 },
      { typ: 'deko', art: 'hantel', x: 33 },
      { typ: 'aktion', aktion: 'tftshop', art: 'brett', name: 'Brett (Double Up)', x: 42 },
      { typ: 'deko', art: 'laterne', x: 47 },
      { typ: 'schild', x: 52, y: 8, text: 'Hier oben scoutet niemand. Versprochen.' },
    ],
  },
});

// Verspielter Jahrmarkt-Walzer im 4/4-Gewand
DATA.musik.karussell = { bpm: 132, stimmen: [
  { welle: 'square', lautstaerke: 0.04, noten: 'C5:1 E5:1 G5:1 E5:1 F5:1 A5:1 C6:2 B4:1 D5:1 G5:1 D5:1 E5:1 G5:1 C6:2 A4:1 C5:1 F5:1 C5:1 D5:1 F5:1 A5:2 G4:1 B4:1 D5:1 F5:1 E5:2 C5:2' },
  { welle: 'triangle', lautstaerke: 0.08, noten: 'C3:2 G3:2 F3:2 C3:2 G2:2 D3:2 C3:2 G3:2 F2:2 C3:2 D3:2 A2:2 G2:2 D3:2 C3:4' },
  { welle: 'sine', lautstaerke: 0.03, noten: 'E4:4 A4:4 D4:4 G4:4 C4:4 F4:4 B3:4 E4:4' },
] };
DATA.musikGebiet.k3_karussell = 'karussell';
