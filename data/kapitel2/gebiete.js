// =====================================================================
//  KAPITEL 2: RANKED-RESET – Gebiete (eine Liga = ein Gebiet)
//  Gleiches Format wie data/gebiete.js. Neu:
//    kristall { x, y, lp }   LP-Kristall (Berühren = einsammeln)
//    deko art 'zaun'          Patzes Gartenzaun
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.gebiete, {

  // ------------------------------------------------------------------
  k2_eisen: {
    name: 'Eisen IV – Die Elo-Hölle',
    thema: 'eisen',
    beimBetreten: 'k2_intro',
    spawns: { start: { x: 3 }, rechts: { x: 69 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '...........................PP...........PP....................PP',
      '',
      '',
      '..........PPP..........PPP...........PP....................PPP',
      '',
      '',
      '##############...#############...#############...#######################',
      '==============...=============...=============...=======================',
    ],
    objekte: [
      { typ: 'schild', x: 5, text: 'ELO-HÖLLE – EISEN IV. Willkommen. Hier ist jeder schuld außer dir.' },
      { typ: 'npc', id: 'feeder', x: 8, dialog: 'k2_feeder', blick: 1 },
      { typ: 'kristall', x: 11, y: 8 },
      { typ: 'schild', x: 13, text: 'Achtung: FEED-GRUBE. Wer reinfällt, verliert 10 LP. Und Würde.' },
      { typ: 'kristall', x: 15, y: 9 },
      { typ: 'deko', art: 'laterne', x: 18 },
      { typ: 'npc', id: 'nele', x: 20, dialog: 'k2_nele', blick: 1 },
      { typ: 'kristall', x: 24, y: 8 },
      { typ: 'kristall', x: 27, y: 5 },
      { typ: 'kristall', x: 31, y: 9 },
      { typ: 'deko', art: 'shop', x: 35, label: 'EISEN-SHOP' },
      { typ: 'npc', id: 'shopelf', x: 35, dialog: 'k2_shop', blick: 1 },
      { typ: 'item', item: 'bier', x: 40, y: 5, flag: 'bier_gefunden', dialog: 'k2_bier' },
      { typ: 'npc', id: 'timo', x: 43, dialog: 'k2_timo', blick: -1 },
      { typ: 'kristall', x: 47, y: 9 },
      { typ: 'npc', id: 'feeder', x: 50, dialog: 'k2_feeder', blick: -1 },
      { typ: 'deko', art: 'zaun', x: 53 },
      { typ: 'npc', id: 'patze', x: 55, dialog: 'k2_patze', blick: -1 },
      { typ: 'deko', art: 'zaun', x: 57 },
      { typ: 'kristall', x: 58 },
      { typ: 'npc', id: 'smurf', x: 60, y: 8, dialog: 'k2_smurf_eisen', blick: -1, wennNicht: 'smurf_eisen' },
      { typ: 'kristall', x: 62, y: 5 },
      { typ: 'npc', id: 'promowaechter', x: 65, dialog: 'k2_promo_eisen', blick: -1 },
      { typ: 'tor', x: 67, flag: 'promo_eisen', text: 'PROMO-TOR nach Bronze. Öffnet sich nach bestandener Promo. Sprich mit dem Promo-Wächter.' },
      { typ: 'ausgang', x: 71, zu: 'k2_bronze', spawn: 'links' },
    ],
  },

  // ------------------------------------------------------------------
  // Platzhalter: Bronze wird als Nächstes gebaut
  k2_bronze: {
    name: 'Bronze IV',
    thema: 'nacht',
    beimBetreten: 'k2_bronze_bald',
    spawns: { links: { x: 3 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '##############################',
      '==============================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'k2_eisen', spawn: 'rechts' },
      { typ: 'schild', x: 8, text: 'BRONZE IV – Baustelle. Hier entsteht: Der Bunker. Julia schläft schon mal vor.' },
    ],
  },
});
