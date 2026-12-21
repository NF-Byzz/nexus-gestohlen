// =====================================================================
//  KAPITEL 2 – LIGA SILBER: „Raid in Silber“
//  Marian, Lilo (Hund), Michael („Na du Vogel, zeig mir mal die Eurotaste“),
//  Samyang mit Spiegelei, Raid-Korridor mit Swirlies
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  raidminion: { name: 'Raid-Minion', vorlage: 'minion',
    farben: { c: '#c4d0e0', e: '#fff6c0', m: '#2a3448', t: '#6a7a94', p: '#3a4458', b: '#1a1a2a', r: '#6a3a8e', w: '#e8e0f4' },
    barks: ['Wann ist Pull?', 'Ich brauch einen Flask.', 'Wer ist Tank?', 'Was ist ein Raid?'] },
  michael: { name: 'Michael', vorlage: 'mensch', frisur: ['kurz', 'brille'],
    farben: { h: '#dcdce2', s: '#f1c9a5', e: '#1a1020', t: '#4a6a8a', p: '#3a3a48', b: '#2a1e1e', g: '#2a2a30', L: '#d8ecff' },
    barks: ['Na du Vogel!', 'Wo ist denn die Eurotaste?', 'Ich will nur 50 € überweisen.'] },
});

Object.assign(DATA.items, {
  monster: {
    name: 'Monster White',
    info: 'Marians Treibstoff. 0 Zucker, 100 % Raid-Laune. Hatte Lilo im Maul.',
    timo: '„Monster? Ist da ein Monster drin? Darf man das trinken?“',
    icon: ['..kk..', '.wwww.', '.wkkw.', '.wkww.', '.wwkw.', '.wkkw.', '.wwww.', '.wwww.'],
    farben: { k: '#2a2a30', w: '#f4f4f8' },
  },
  samyang: {
    name: 'Samyang Chicken Ramen',
    info: 'Extrem scharf. Marian isst das täglich. Lag oben auf der Plattform.',
    timo: '„Sam-Yang. Ist das ein Champion?“',
    icon: ['rrrrrrrr', 'rkkkkkkr', 'rkyyyykr', 'rkyrrykr', 'rkyyyykr', 'rkkkkkkr', 'rrrrrrrr'],
    farben: { r: '#e03a2a', k: '#1a1a1a', y: '#ffd24a' },
  },
  ei: {
    name: 'Ei von Michael',
    info: 'Dank für die Eurotaste. „Für Marians komisches Nudelzeug.“',
    timo: '„Ein Ei. Ist das ein Item? Was macht das? Schlüpft da was?“',
    icon: ['..ww..', '.wwww.', 'wwwwww', 'wwwwww', 'wwwwww', '.wwww.'],
    farben: { w: '#f4ead8' },
  },
  samyang_ei: {
    name: 'Samyang mit Spiegelei',
    info: 'Raid-Buff-Food. +100 % Schärfe, +50 % Tränen, +10 % Marian.',
    timo: '„Warum weint Marian, wenn er das isst? Ist das traurig?“',
    icon: ['..........', '..wwwww...', '.wwyyyww..', 'rrwwywwrrr', 'rrrrrrrrrr', '.bbbbbbbb.', '..bbbbbb..'],
    farben: { w: '#f8f4ea', y: '#ffc030', r: '#e05a2a', b: '#d8d8e0' },
  },
});

DATA.quests.k2q3 = {
  titel: 'Raid in Silber',
  schritte: [
    'Finde Marian und seinen Silber-Raid.',
    'Besorg Monster White (Lilo hat es!), Samyang (oben) und ein Ei – dann am Lagerfeuer kochen.',
    'Bring Marian das Monster White und das Buff-Food.',
  ],
};
DATA.quests.k2q3e = { titel: 'Die Eurotaste', schritte: ['Zeig Michael die Eurotaste. Die riesige Tastatur steht neben der Tür.'] };
DATA.quests.k2p3 = { titel: 'Promo nach Gold', schritte: ['Überleb den Raid-Korridor und sprich mit dem Promo-Wächter (100 LP).'] };

// Eurotaste: erst AltGr, dann E
DATA.raetsel.eurotaste = { reihenfolge: ['altgr', 'e'], flag: 'eurotaste_ok', dialogRichtig: 'k2_euro_richtig', dialogFalsch: 'k2_euro_falsch' };

DATA.rezepte.samyang = {
  zutaten: ['samyang', 'ei'],
  ergebnis: 'samyang_ei',
  flag: 'samyang_gekocht',
  dialog: 'k2_samyang_gekocht',
  fehltText: 'Ein Lagerfeuer mit Kochtopf. Für Marians Raid-Buff-Food fehlt noch:',
};

Object.assign(DATA.dialoge, {
  k2_silber_intro: {
    start: [
      { s: 'erzaehler', t: 'SILBER IV. Alles glänzt. Irgendwo ruft jemand „Raid-Abend ist PFLICHT“.' },
      { quest: 'k2q3', schritt: 0 },
    ],
  },

  k2_raidminion: {
    start: [{ s: 'raidminion', t: ['Wann ist Pull? Ich warte seit drei Stunden.', 'Marian hat gesagt, ich bin Heiler. Es gibt keine Heiler.', 'Ich hab meinen Flask vergessen. Ist das schlimm?', 'Was ist ein Raid? Ich dachte, das ist Ranked.'] }],
  },

  // --- Marian ---
  k2_marian: {
    start: [
      { wennFlag: 'marian_k2_ok', go: 'danach' },
      { wennItem: ['monster', 'samyang_ei'], go: 'abgabe' },
      { wennFlag: 'marian_k2_gesprochen', go: 'warten' },
      { s: 'erzaehler', t: 'Marian steht vor drei Silber-Minions. Er hat ein Whiteboard. Darauf steht: RAID-ABEND SILBER – PFLICHT.' },
      { s: 'marian', t: {
        default: 'Okay Leute, Silber-Raid! Wir brauchen Tank, Heiler, DPS ... Es gibt keine Heiler? Egal, wir improvisieren.',
        marian: 'Bip. Raid-Abend. Pflicht. Ich bin Marian (Bot). Ich habe auch keinen Raid. Bip.',
      } },
      { s: 'player', t: {
        david: 'Marian, das sind drei Minions. Mathematisch ist das kein Raid.',
        marian: 'Ich raide mit mir selbst. Endlich jemand, der die Calls versteht.',
        julia: 'Kann ich der Heiler sein? Ich heile durch Schlaf.',
        patze: 'Ich geh einfach all in und der Raid ist vorbei.',
      } },
      { s: 'marian', t: 'Problem: Ich kann nicht pullen. Lilo hat mein Monster White geklaut. Und ohne Buff-Food kein Pull. Ich brauch Samyang. Mit Spiegelei.' },
      { s: 'marian', t: 'Die Samyang hab ich beim letzten Pull da oben verloren. Ein Ei hab ich nicht. ... Papa hat immer Eier.' },
      { setze: 'marian_k2_gesprochen' },
      { effekt: 'staub', bei: 30 },
      { s: 'erzaehler', t: 'Irgendwo fliegt eine Tür auf.' },
      { quest: 'k2q3', schritt: 1 },
    ],
    warten: [
      { s: 'marian', t: ['Ohne Monster White kein Raid.', 'Lilo ist schnell! Treib sie in die Ecke!', 'Monster White hat 0 Zucker. Also gesund. Also mehr davon.', 'Hast du Papa gesehen? Er sucht seit 2009 die Eurotaste.'] },
    ],
    abgabe: [
      { s: 'marian', t: 'MONSTER WHITE! Und SAMYANG MIT SPIEGELEI! Raid-Buff aktiv!' },
      { nimm: ['monster', 'samyang_ei'] },
      { s: 'erzaehler', t: 'Marian isst die Samyang in 40 Sekunden. Sein Gesicht wird rot. Er weint ein bisschen. Er ist sehr glücklich.' },
      { s: 'marian', t: 'Okay. BLOODLUST ON PULL! Wir gehen durch den Raid-Korridor zur Promo. Und: WATCH YOUR FEET!' },
      { setze: 'marian_k2_ok' },
      { quest: 'k2q3', fertig: true },
      { quest: 'k2p3', schritt: 0 },
    ],
    danach: [{ s: 'marian', t: ['Watch your feet im Korridor!', 'Scharf. So scharf. So gut.', 'Lilo, aus! ... Sie hört nicht.'] }],
  },

  // --- Lilo ---
  k2_lilo: {
    start: [
      { s: 'erzaehler', t: 'Erwischt! Lilo lässt das Monster White fallen. Freiwillig. Fast.' },
      { s: 'player', t: {
        david: 'Rein statistisch war sie 2,3-mal schneller als ich.',
        marian: 'LILO! Das war MEIN Monster! ... Okay, du bist trotzdem eine Gute.',
        julia: 'Lilo! Wollen wir zusammen ein Nickerchen machen? Nein? Okay.',
        patze: 'Gute Hündin. Geht auch immer all in.',
      } },
    ],
  },

  // --- Michael & die Eurotaste ---
  k2_michael: {
    start: [
      { wennFlag: 'eurotaste_ok', go: 'danach' },
      { wennFlag: 'michael_gesprochen', go: 'nochmal' },
      { s: 'michael', t: 'NA DU VOGEL! Zeig mir mal die Eurotaste!' },
      { s: 'player', t: {
        david: 'Ich ... bin nicht Marian. Aber ich helfe gern.',
        marian: 'PAPA! Ich bin im RAID!',
        julia: 'Ich bin nicht Marian. Ich bin auch nicht ganz wach.',
        patze: 'Ich bin Patze. Aber für die Eurotaste: gern.',
      } },
      { s: 'michael', t: 'Ich will einen Euro-Betrag ins Internet schreiben. Auf meiner Tastatur ist keine Eurotaste! Die haben die geklaut!' },
      { s: 'michael', t: 'Da drüben steht eine riesige Tastatur. Drück die richtigen Tasten. In der richtigen Reihenfolge, du Vogel.' },
      { setze: 'michael_gesprochen' },
      { quest: 'k2q3e', schritt: 0 },
    ],
    nochmal: [{ s: 'michael', t: ['Na, du Vogel? Schon gefunden?', 'Es muss eine Taste MIT einer anderen Taste sein. Hab ich mal gehört.', 'Nicht Strg. Strg ist zum Kopieren. Ich will nichts kopieren.'] }],
    danach: [{ s: 'michael', t: ['Na du Vogel! ... Ich wollte nur nochmal Hallo sagen.', 'Ich hab jetzt 50 € überwiesen. An wen, weiß ich nicht.', 'Marian! Die Eurotaste gibt es doch!'] }],
  },
  k2_euro_richtig: {
    start: [
      { s: 'erzaehler', t: 'Du drückst AltGr ... und E. Auf einem riesigen Bildschirm erscheint: €' },
      { effekt: 'glanz', bei: 'michael' },
      { s: 'michael', t: 'DA IST ER JA! Der Euro! Du bist ja doch kein Vogel. Also, ein kleines bisschen.' },
      { s: 'michael', t: 'Hier, nimm ein Ei. Für Marians komisches Nudelzeug. Er isst das jeden Tag. Jeden. Tag.' },
      { gib: 'ei' },
      { quest: 'k2q3e', fertig: true },
    ],
  },
  k2_euro_falsch: {
    start: [
      { zaehle: 'eurotasteFehler' },
      { s: 'michael', t: ['Nee, das ist doch kein Euro, du Vogel!', 'Das ist ein Dollar. Wir sind in Europa, du Vogel.', 'Jetzt hast du Strg gedrückt. Ich will nichts kopieren!', 'Da kommt nur ein großes E. Ich will kein E. Ich will einen EURO.'] },
    ],
  },

  k2_samyang_gekocht: {
    start: [
      { s: 'erzaehler', t: 'Du kochst die Samyang und haust ein Spiegelei drauf. Allein der Dampf brennt in den Augen.' },
      { s: 'player', t: {
        david: 'Die Schärfe liegt rein rechnerisch bei 8.706 Scoville. Ich verzichte.',
        marian: 'Das ist das schönste Item im ganzen Spiel. Nach Monster White.',
        julia: 'Ich rieche das und bin plötzlich hellwach. Gefährlich.',
        patze: 'Das ist mein Feierabend-Essen. Ab heute.',
      } },
      { quest: 'k2q3', schritt: 2 },
    ],
  },

  // --- Promo nach Gold ---
  k2_promo_silber: {
    start: [
      { wennFlag: 'promo_silber', go: 'danach' },
      { wennNichtFlag: 'marian_k2_ok', go: 'ohne' },
      { wennNichtLP: 100, go: 'zuwenig' },
      { s: 'promowaechter', t: 'Du hast den Raid-Korridor überlebt? Respekt. Letzte Prüfung: Was ruft man vor dem Pull?', wahl: [
        { t: 'ff15!', go: 'f' },
        { t: 'Was ist ein Pull?', go: 'f2' },
        { t: 'BLOODLUST ON PULL!', go: 'ok' },
      ] },
    ],
    f: [{ zaehle: 'promoFehler' }, { s: 'promowaechter', t: 'Falsch. Marian weint gerade irgendwo.', go: 'start' }],
    f2: [{ zaehle: 'promoFehler' }, { s: 'promowaechter', t: 'Das hat Timo auch gefragt. Falsch.', go: 'start' }],
    ok: [
      { s: 'marian', t: { default: '*ruft von hinten* DAS IST MEIN SPIELER!', marian: '*ruft* Bip! Das ist ... ich! Bip!' } },
      { setze: 'promo_silber' },
      { quest: 'k2p3', fertig: true },
      { aufstieg: true },
      { s: 'promowaechter', t: 'Willkommen in {liga} IV. Achtung: In Gold ist alles golden. Sogar der Schnee.' },
    ],
    ohne: [{ s: 'promowaechter', t: 'Ohne Raidleader keine Promo. Der steht hinten und hat kein Monster White.' }],
    zuwenig: [{ s: 'promowaechter', t: 'Du hast {lp} LP. Ich brauche 100. Raid-Regeln.' }],
    danach: [{ s: 'promowaechter', t: 'Gold ist da lang. Nimm Sonnenbrille mit.' }],
  },
});

Object.assign(DATA.gebiete, {
  k2_silber: {
    name: 'Silber IV – Raid-Abend',
    thema: 'silber',
    beimBetreten: 'k2_silber_intro',
    spawns: { links: { x: 3 }, rechts: { x: 77 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '.........................PPP',
      '',
      '',
      '........PPP...........PPP.....................PP...................PPP',
      '',
      '',
      '################################################################################',
      '================================================================================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'k2_bronze', spawn: 'rechts' },
      { typ: 'schild', x: 4, text: 'SILBER IV. Raid-Abend: PFLICHT. Unterschrift: Marian.' },
      { typ: 'kristall', x: 9, y: 8 },
      { typ: 'npc', id: 'marian', x: 12, dialog: 'k2_marian', blick: 1 },
      { typ: 'npc', id: 'raidminion', x: 14, dialog: 'k2_raidminion', blick: -1 },
      { typ: 'npc', id: 'raidminion', x: 16, dialog: 'k2_raidminion', blick: -1 },
      { typ: 'npc', id: 'raidminion', x: 18, dialog: 'k2_raidminion', blick: -1 },
      { typ: 'kristall', x: 23, y: 8 },
      { typ: 'kristall', x: 25, y: 5 },
      { typ: 'item', item: 'samyang', x: 27, y: 5, flag: 'samyang_gefunden' },
      { typ: 'deko', art: 'tuer', x: 30 },
      { typ: 'npc', id: 'michael', x: 31, dialog: 'k2_michael', blick: 1, wenn: 'marian_k2_gesprochen' },
      // Die riesige Tastatur (Reihenfolge-Rätsel „eurotaste“)
      { typ: 'taste', raetsel: 'eurotaste', id: 'strg', label: 'Strg', name: 'Strg', x: 33 },
      { typ: 'taste', raetsel: 'eurotaste', id: 'alt', label: 'Alt', name: 'Alt', x: 35 },
      { typ: 'taste', raetsel: 'eurotaste', id: 'altgr', label: 'AltGr', name: 'AltGr', x: 37 },
      { typ: 'taste', raetsel: 'eurotaste', id: 'shift', label: 'Shift', name: 'Shift', x: 39 },
      { typ: 'taste', raetsel: 'eurotaste', id: 'q', label: 'Q', name: 'Q', x: 41 },
      { typ: 'taste', raetsel: 'eurotaste', id: 'w', label: 'W', name: 'W', x: 43 },
      { typ: 'taste', raetsel: 'eurotaste', id: 'e', label: 'E', name: 'E', x: 45 },
      { typ: 'kristall', x: 47, y: 8 },
      // Lilo rennt hier herum und hat das Monster White
      { typ: 'hund', id: 'lilo', x: 54, von: 49, bis: 60, tempo: 45, flag: 'lilo_gefangen', item: 'monster', traegt: 'monster', lp: 10, dialog: 'k2_lilo' },
      { typ: 'kristall', x: 56 },
      { typ: 'rezept', rezept: 'samyang', art: 'lagerfeuer', x: 62 },
      // Raid-Korridor: Swirlies von Spalte 64 bis 72
      { typ: 'schild', x: 63, text: 'RAID-KORRIDOR. Marian sagt: WATCH YOUR FEET. Springen hilft.' },
      { typ: 'swirlies', x: 64, breite: 9, rueck: 62 },
      { typ: 'kristall', x: 68, y: 8 },
      { typ: 'npc', id: 'promowaechter', x: 74, dialog: 'k2_promo_silber', blick: -1 },
      { typ: 'tor', x: 76, flag: 'promo_silber', text: 'PROMO-TOR nach Gold. Erst Raid, dann Promo.' },
      { typ: 'ausgang', x: 79, zu: 'k2_gold', spawn: 'links' },
    ],
  },
});
