// =====================================================================
//  QUESTS + RÄTSEL
//  Eine Quest hat Schritte (0, 1, 2 ...). In den Dialogen wird mit
//  { quest: 'q0', schritt: 1 } weitergeschaltet bzw. { quest: 'q0', fertig: true }.
// =====================================================================
window.DATA = window.DATA || {};

DATA.quests = {
  q0: {
    titel: 'Erst mal kaufen',
    schritte: [
      'Finde heraus, warum der Shop zu hat.',
      'Beantworte Timos Fragen. Geduldig. Bitte.',
      'Hol dir deine Belohnung beim Shop-Elfen.',
      'Zeig dem Türsteher-Minion am Tor deinen Ward.',
    ],
  },
  q1: {
    titel: 'Wo ist Top?',
    schritte: [
      'Geh auf die Toplane und rede mit Patze.',
      'Schalte die eingefrorenen Türme in der richtigen Reihenfolge an. (Steht irgendwo was?)',
      'Sag Patze, dass die Türme wieder laufen.',
    ],
  },
  q2: {
    titel: 'Jungle Diff',
    schritte: [
      'Geh in den Jungle und finde David.',
      'Clear die richtigen Camps (siehe Davids Routen-Notiz im Inventar).',
      'Koche Marillenknödel am Lagerfeuer: Wintermarille, Topfenteig, Butterbrösel.',
      'Bring David die Marillenknödel.',
    ],
  },
  q3: {
    titel: 'AFK im Bot',
    schritte: [
      'Geh auf die Botlane und schau, was da los ist.',
      'Besorg echte Kaffeebohnen. Marian hat bestimmt welche. (Watch your feet!)',
      'Brau am Lagerfeuer echten Kaffee: Davids Becher + Raid-Kaffeebohnen.',
      'Gib Julia den echten Kaffee.',
    ],
  },
  q9: {
    titel: 'ff15?',
    schritte: [
      'Folge dem Grinch-Baron in seine Grube.',
      'Stell dich dem Grinch-Baron.',
    ],
  },
};

// ---------------------------------------------------------------------
//  Reihenfolge-Rätsel: Objekte vom typ 'turm' mit raetsel: 'tuerme'
//  müssen in genau dieser Reihenfolge angeschaltet werden.
// ---------------------------------------------------------------------
DATA.raetsel = {
  tuerme: {
    reihenfolge: ['stern', 'kugel', 'glocke'],
    flag: 'tuerme_geloest',        // wird gesetzt, wenn gelöst
    dialogRichtig: 'tuerme_richtig',
    dialogFalsch: 'tuerme_falsch',
  },

  // XP-Rätsel: Objekte vom typ 'camp' mit raetsel: 'route' und xp-Wert.
  // Lösung (einzige!): Glühwein-Golem 45 + Krampus-Kröte 30 + Wichtel-Wölfe 25 = 100
  route: {
    typ: 'xp',
    ziel: 100,                              // genau so viele XP
    anzahl: 3,                              // aus genau so vielen Camps
    erstes: ['golem_rot', 'golem_blau'],    // damit muss man anfangen
    flag: 'route_geloest',
    dialogRichtig: 'route_richtig',
    dialogStart: 'route_start',             // nicht mit Buff angefangen
    dialogZuViel: 'route_zuviel',
    dialogZuWenig: 'route_zuwenig',
  },
};

// ---------------------------------------------------------------------
//  REZEPTE: Objekte vom typ 'rezept' (z. B. Lagerfeuer)
// ---------------------------------------------------------------------
DATA.rezepte = {
  knoedel: {
    zutaten: ['marille', 'topfenteig', 'broesel'],
    ergebnis: 'knoedel',
    flag: 'knoedel_gekocht',
    dialog: 'knoedel_gekocht',
    fehltText: 'Ein Lagerfeuer mit Kochtopf. Für Marillenknödel fehlt noch:',
  },
  kaffee: {
    zutaten: ['decaf', 'kaffeebohnen'],
    ergebnis: 'kaffee',
    flag: 'kaffee_gekocht',
    dialog: 'kaffee_gekocht',
    fehltText: 'Ein Lagerfeuer mit Wasserkessel. Für echten Kaffee fehlt noch:',
  },
};
