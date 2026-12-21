// =====================================================================
//  GEBIETE (Levels)
//
//  karte: 13 Zeilen, jedes Zeichen = 1 Kachel (16×16 Pixel)
//    '.' Luft   '#' Boden mit Schnee   '=' Erde   'X' Steinblock
//    'P' Holzplattform (von unten durchspringbar)
//  Kürzere Zeilen werden automatisch mit Luft aufgefüllt.
//
//  objekte: x = Kachel-Spalte. y (optional) = Kachel-Zeile, auf der das
//  Objekt steht (ohne y: automatisch auf dem Boden).
//    wenn / wennNicht: Objekt nur sichtbar, wenn Flag (nicht) gesetzt ist
//
//  Objekt-Typen:
//    npc      { id, dialog, blick, liegtBis } Figur zum Anquatschen (liegtBis: liegt am Boden bis Flag)
//    schild   { text, art }                Lesbares Schild (art: 'schild', 'brunnen', 'schneemann')
//    deko     { art }                      'tanne', 'shop', 'laterne', 'geschenk', 'gegnerturm', 'nexus'
//    item     { item, flag, dialog }       Aufhebbarer Gegenstand
//    turm     { raetsel, id, name, symbol } Rätsel-Turm (symbol: 'stern', 'glocke', 'kugel')
//    tor      { flag, text }               Blockiert, bis das Flag gesetzt ist
//    ausgang  { zu, spawn }                Führt in ein anderes Gebiet
//    boss     { id, dialog }
//    camp     { raetsel, id, art, name, xp } Jungle-Camp fürs XP-Rätsel
//    rezept   { rezept, art }              Kochstelle (siehe DATA.rezepte)
//    swirlies { x, breite, rueck, flagAus } Boden-Swirlies von x bis x+breite;
//                                          Treffer → zurück auf Spalte rueck. Springen weicht aus!
// =====================================================================
window.DATA = window.DATA || {};

DATA.gebiete = {

  // ------------------------------------------------------------------
  basis: {
    name: 'Basis – Am Brunnen',
    thema: 'nacht',
    beimBetreten: 'intro',
    spawns: { start: { x: 6 }, rechts: { x: 46 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '..........................PPP',
      '',
      '',
      '.....................PPPP',
      '',
      '',
      '##################################################',
      '==================================================',
    ],
    objekte: [
      { typ: 'schild', art: 'brunnen', x: 3, text: 'Der Brunnen. Heilt alles. Außer Tilt.' },
      { typ: 'schild', x: 9, text: 'Willkommen auf der Kluft! Heute: Heiligabend-Edition. Bitte nicht feeden, die Weihnachtsgans ist schon fett genug.' },
      { typ: 'deko', art: 'tanne', x: 12 },
      { typ: 'deko', art: 'shop', x: 16, label: 'SHOP' },
      { typ: 'npc', id: 'shopelf', x: 16, dialog: 'shopelf', blick: 1 },
      { typ: 'npc', id: 'timo', x: 19, dialog: 'timo', blick: -1, wennNicht: 'timo_quiz_fertig' },
      { typ: 'deko', art: 'laterne', x: 21 },
      { typ: 'deko', art: 'geschenk', x: 27, y: 5 },
      { typ: 'schild', x: 28, y: 5, text: 'Jump-Spot gefunden! +0 LP. Aber Respekt.' },
      { typ: 'npc', id: 'nele', x: 30, dialog: 'nele', blick: -1 },
      { typ: 'deko', art: 'tanne', x: 33 },
      { typ: 'schild', art: 'schneemann', x: 36, text: 'Ein Schneemann mit einem Ward auf dem Kopf. Er sieht alles. Er urteilt nicht. Doch, tut er.' },
      { typ: 'npc', id: 'timo', x: 39, dialog: 'timo', blick: 1, wenn: 'timo_quiz_fertig' },
      { typ: 'deko', art: 'laterne', x: 41 },
      { typ: 'npc', id: 'tuersteher', x: 43, dialog: 'tuersteher', blick: -1 },
      { typ: 'tor', x: 45, flag: 'tor_basis_offen', text: 'Ein Inhibitor-Tor. Respawnt nicht, ist einfach zu. Frag mal den Minion daneben.' },
      { typ: 'ausgang', x: 49, zu: 'toplane', spawn: 'links' },
    ],
  },

  // ------------------------------------------------------------------
  toplane: {
    name: 'Toplane',
    thema: 'nacht',
    beimBetreten: 'toplane_ankunft',
    spawns: { links: { x: 3 }, rechts: { x: 78 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '.......PPPP.............................PP',
      '',
      '',
      '#######################################....#########################################',
      '=======================================....=========================================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'basis', spawn: 'rechts' },
      { typ: 'schild', x: 5, text: 'TOPLANE. Hier wohnen Leute, die keinen Teamfight wollen. Bitte nicht stören, es wird gesplitpusht.' },
      { typ: 'item', item: 'chatlog', x: 9, y: 8, flag: 'chatlog_gefunden', dialog: 'chatlog_lesen' },
      { typ: 'turm', raetsel: 'tuerme', id: 'glocke', symbol: 'glocke', name: 'Glocken-Turm', x: 15 },
      { typ: 'npc', id: 'timo', x: 21, dialog: 'timo_top', blick: -1 },
      { typ: 'turm', raetsel: 'tuerme', id: 'kugel', symbol: 'kugel', name: 'Kugel-Turm', x: 30 },
      { typ: 'deko', art: 'tanne', x: 36 },
      { typ: 'deko', art: 'tanne', x: 48 },
      { typ: 'turm', raetsel: 'tuerme', id: 'stern', symbol: 'stern', name: 'Stern-Turm', x: 56 },
      { typ: 'deko', art: 'laterne', x: 63 },
      { typ: 'npc', id: 'patze', x: 70, dialog: 'patze', blick: 1 },
      { typ: 'deko', art: 'gegnerturm', x: 75 },
      { typ: 'schild', x: 77, text: 'Weiter in den Jungle. Achtung: Dort wohnt ein hungriger Mathestudent.' },
      { typ: 'tor', x: 80, flag: 'patze_ok', text: 'Ein Inhibitor-Tor. Patze muss erst mitkommen. (Er sagt „gleich“.)' },
      { typ: 'ausgang', x: 83, zu: 'jungle', spawn: 'links' },
    ],
  },

  // ------------------------------------------------------------------
  jungle: {
    name: 'Jungle',
    thema: 'jungle',
    beimBetreten: 'jungle_ankunft',
    spawns: { links: { x: 3 }, rechts: { x: 86 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '...................................PPPP',
      '',
      '',
      '...............................PPP',
      '',
      '',
      '################################################################...#######################',
      '================================================================...=======================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'toplane', spawn: 'rechts' },
      { typ: 'schild', x: 5, text: 'JUNGLE. Hier gibt es keine Lanes, nur Gefühle. Und Wölfe mit Mützen.' },
      { typ: 'deko', art: 'tanne', x: 8 },
      { typ: 'npc', id: 'timo', x: 12, dialog: 'timo_jungle', blick: -1 },
      // Camps fürs XP-Rätsel (xp-Werte = Teil des Rätsels, siehe quests.js)
      { typ: 'camp', raetsel: 'route', id: 'golem_blau', art: 'golem_blau', name: 'Frost-Golem (Blau-Buff)', xp: 40, x: 18 },
      { typ: 'deko', art: 'tanne', x: 22 },
      { typ: 'camp', raetsel: 'route', id: 'woelfe', art: 'woelfe', name: 'Wichtel-Wölfe', xp: 25, x: 26 },
      { typ: 'deko', art: 'marillenbaum', x: 36, y: 5 },
      { typ: 'item', item: 'marille', x: 37, y: 5, flag: 'marille_gefunden' },
      { typ: 'camp', raetsel: 'route', id: 'kroete', art: 'kroete', name: 'Krampus-Kröte', xp: 30, x: 44 },
      { typ: 'npc', id: 'david', x: 51, dialog: 'david', blick: 1, liegtBis: 'david_ok' },
      { typ: 'rezept', rezept: 'knoedel', art: 'lagerfeuer', x: 54 },
      { typ: 'camp', raetsel: 'route', id: 'raptoren', art: 'raptoren', name: 'Lebkuchen-Raptoren', xp: 20, x: 60 },
      { typ: 'camp', raetsel: 'route', id: 'golem_rot', art: 'golem_rot', name: 'Glühwein-Golem (Rot-Buff)', xp: 45, x: 71 },
      { typ: 'deko', art: 'tanne', x: 76 },
      { typ: 'schild', x: 80, text: 'Hier geht es zur Botlane. Achtung: Dort wird geschlafen und geraidet.' },
      { typ: 'tor', x: 84, flag: 'david_ok', text: 'Ein Inhibitor-Tor. David muss erst aufstehen. Er liegt noch.' },
      { typ: 'ausgang', x: 89, zu: 'botlane', spawn: 'links' },
    ],
  },

  // ------------------------------------------------------------------
  botlane: {
    name: 'Botlane',
    thema: 'nacht',
    beimBetreten: 'botlane_ankunft',
    spawns: { links: { x: 3 }, rechts: { x: 54 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '..............................PP....PP',
      '',
      '',
      '##########################################################',
      '==========================================================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'jungle', spawn: 'rechts' },
      { typ: 'schild', x: 4, text: 'BOTLANE. Hier spielen immer zwei zusammen. Theoretisch.' },
      { typ: 'npc', id: 'timo', x: 7, dialog: 'timo_bot', blick: 1 },
      { typ: 'rezept', rezept: 'kaffee', art: 'lagerfeuer', x: 11 },
      { typ: 'npc', id: 'julia', x: 16, dialog: 'julia', blick: 1, liegtBis: 'julia_wach', barks: ['zzz', 'zzz ... Kaffee ... zzz', '*schnarch*'] },
      { typ: 'deko', art: 'tanne', x: 20 },
      // Swirly-Zone: Spalte 24 bis 41. Wer getroffen wird, landet wieder bei Spalte 22.
      { typ: 'swirlies', x: 24, breite: 18, rueck: 22, flagAus: 'swirlies_aus' },
      { typ: 'deko', art: 'laterne', x: 43 },
      { typ: 'npc', id: 'marian', x: 46, dialog: 'marian', blick: -1 },
      { typ: 'deko', art: 'tanne', x: 49 },
      { typ: 'tor', x: 52, flag: 'julia_wach', text: 'Ein Inhibitor-Tor. Erst muss Julia wach sein. Das kann dauern.' },
      { typ: 'ausgang', x: 57, zu: 'baron', spawn: 'links' },
    ],
  },

  // ------------------------------------------------------------------
  baron: {
    name: 'Baron-Grube',
    thema: 'grube',
    beimBetreten: 'grube_ankunft',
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
      { typ: 'ausgang', x: 0, zu: 'botlane', spawn: 'rechts' },
      { typ: 'schild', x: 6, text: 'BARON-GRUBE. Betreten auf eigene Gefahr. Smite-Duelle werden nicht erstattet.' },
      { typ: 'deko', art: 'geschenk', x: 12 },
      { typ: 'deko', art: 'geschenk', x: 13 },
      { typ: 'deko', art: 'nexus', x: 26 },
      { typ: 'boss', id: 'grinchbaron', x: 21, dialog: 'boss', wennNicht: 'felix_raus' },
      { typ: 'deko', art: 'baronhuelle', x: 21, wenn: 'felix_raus' },
      // Felix steht da, sobald er aus dem Baron gestiegen ist (im Kampf zeichnet ihn die Boss-Engine)
      { typ: 'npc', id: 'felix', x: 19, dialog: 'felix_danach', blick: -1, wenn: 'felix_raus', wennNicht: 'felix_kampf' },
      // Das Team taucht in Phase 3 auf (ohneSpieler: die eigene Figur wird nicht doppelt gezeigt)
      { typ: 'npc', id: 'marian', x: 5, dialog: 'marian', blick: 1, wenn: 'boss_team', ohneSpieler: true },
      { typ: 'npc', id: 'david', x: 7, dialog: 'david', blick: 1, wenn: 'boss_team', ohneSpieler: true },
      { typ: 'npc', id: 'julia', x: 9, dialog: 'julia', blick: 1, wenn: 'boss_team', ohneSpieler: true },
      { typ: 'npc', id: 'timo', x: 11, dialog: 'timo_grube', blick: 1, wenn: 'boss_team' },
      { typ: 'npc', id: 'patze', x: 3, dialog: 'patze', blick: 1, wenn: 'boss_besiegt', ohneSpieler: true },
    ],
  },
};
