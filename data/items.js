// =====================================================================
//  ITEMS – alles, was ins Inventar kann
//  name  = Anzeigename
//  info  = Beschreibung im Inventar (\n = neue Zeile)
//  timo  = was Timo dazu sagt, wenn er es „vorliest“
//  icon  = Pixel-Bild (jede Zeile gleich lang, '.' = durchsichtig)
//  farben = welcher Buchstabe welche Farbe hat
// =====================================================================
window.DATA = window.DATA || {};

DATA.items = {
  ward: {
    name: 'Kontrollwächter',
    info: 'Ein Control Ward. Gibt Vision. Vision wins games.',
    timo: '„Kontroll-Wächter ... ist das sowas wie das Ordnungsamt?“',
    icon: [
      '....yy....',
      '...yrry...',
      '...yrry...',
      '....yy....',
      '....kk....',
      '....kk....',
      '....kk....',
      '...kkkk...',
      '..kkkkkk..',
    ],
    farben: { y: '#ffd24a', r: '#e0303a', k: '#7a4e2a' },
  },

  chatlog: {
    name: 'Ausgedruckter Chat-Log',
    info: '[All] Grinch-Baron: Die GLOCKE läutet nie als Erste!\n[All] Grinch-Baron: Der STERN leuchtet immer DIREKT vor der KUGEL.\n[Team] Timo: was ist ein turm',
    timo: '„Chat ... Protokoll? Muss ich das lesen? Lies du.“',
    icon: [
      'pppppppp',
      'pddddddp',
      'pppppppp',
      'pdddddpp',
      'pppppppp',
      'pddddddp',
      'pppppppp',
      'pdddpppp',
      'pppppppp',
    ],
    farben: { p: '#f4ecd0', d: '#6a6a8a' },
  },

  notiz: {
    name: 'Davids Routen-Notiz',
    info: 'EXAKT 100 XP aus GENAU 3 Camps.\nMehr = ineffizient. Weniger = Feeden.\nIMMER mit einem Buff anfangen.\n(Die XP stehen über den Camps.)',
    timo: '„Da steht Mathe drauf. Ich les das nicht.“',
    icon: [
      'pppppppp',
      'pkkpkkkp',
      'pppppppp',
      'pkkkpkkp',
      'pppppppp',
      'pkpkkkpp',
      'ppppprrp',
      'pppppprp',
      'pppppppp',
    ],
    farben: { p: '#f4ecd0', k: '#3a5ab8', r: '#d02a2a' },
  },

  marille: {
    name: 'Wintermarille',
    info: 'Wächst nur im Jungle. Nur im Winter. Botanisch fragwürdig.',
    timo: '„Marille ... ist das eine Aprikose mit Akzent?“',
    icon: [
      '....g.....',
      '...gg.....',
      '..oooo....',
      '.oooyoo...',
      '.ooooooo..',
      '.ooooooo..',
      '..ooooo...',
      '...ooo....',
    ],
    farben: { g: '#3c7a3a', o: '#f08a2a', y: '#ffd27a' },
  },

  topfenteig: {
    name: 'Topfenteig',
    info: 'Von der Krampus-Kröte gedroppt. Frag nicht, wo sie ihn hatte.',
    timo: '„Topfen-Teig. Wie Topfpflanze? Kann man den gießen?“',
    icon: [
      '..........',
      '...tttt...',
      '..tttttt..',
      '.ttwttttt.',
      '.tttttttt.',
      '.tttttttt.',
      '..tttttt..',
      'bbbbbbbbbb',
    ],
    farben: { t: '#f4e8c8', w: '#ffffff', b: '#8a6a4a' },
  },

  broesel: {
    name: 'Butterbrösel',
    info: 'Timo hatte sie „für Notfälle“ dabei. Er weiß nicht, was ein Notfall ist.',
    timo: '„Das sind meine! ... Ach, hab ich dir ja gegeben.“',
    icon: [
      '..........',
      '.bbbbbbbb.',
      '.bybybyyb.',
      '.byybyyyb.',
      '.bybyyyyb.',
      '.byyybyyb.',
      '.bbbbbbbb.',
    ],
    farben: { b: '#c8a46a', y: '#e8c46a' },
  },

  knoedel: {
    name: 'Marillenknödel',
    info: 'Frisch gekocht, in Butterbröseln gewälzt. Das stärkste Item im Spiel.',
    timo: '„Marillen-Knödel. Gibt das Attack Damage?“',
    icon: [
      '..........',
      '...bbbb...',
      '..bbybbb..',
      '.bbbbbbyb.',
      '.bybbbbbb.',
      '.bbbbybbb.',
      '..bbbbbb..',
      'wwwwwwwwww',
      '.wwwwwwww.',
    ],
    farben: { b: '#d8a85a', y: '#f0d090', w: '#f4f4f4' },
  },

  smite: {
    name: 'Zerschmettern',
    info: 'Davids Smite. Macht viel Schaden an Monstern. Ideal gegen Barone, Drachen und Grinche.',
    timo: '„Zer-schmettern. Wie Schmettern beim Volleyball? Was macht das nochmal?“',
    icon: [
      '....yy....',
      '...yyy....',
      '..yyy.....',
      '.yyyyyyy..',
      '....yyy...',
      '...yyy....',
      '..yy......',
      '.y........',
    ],
    farben: { y: '#ffd24a' },
  },

  decaf: {
    name: 'Davids Decaaaaaff',
    info: 'In Davids Lieblingsbecher. „Für Julia. Der weckt Tote“, sagt David. Er wirkt sofort. Nicht.',
    timo: '„De-kaff. Ist das Kaffee ohne Kaffee? Warum?“',
    icon: [
      '.s..s.....',
      '..s..s....',
      'wwwwwww...',
      'wkkkkkwww.',
      'wwwwwww.w.',
      'wwwwwwwww.',
      'wwwwwww...',
      '.wwwww....',
    ],
    farben: { w: '#f4f0e8', k: '#8a5a3a', s: '#c8d0e0' },
  },

  kaffeebohnen: {
    name: 'Raid-Kaffeebohnen',
    info: 'Pflicht-Consumable aus Marians Raid-Tasche. +10 % Wachheit. Stackt nicht mit Schlaf.',
    timo: '„Bohnen? Für Chili? Gibt es hier Chili?“',
    icon: [
      '..........',
      '..bb..bb..',
      '.bdbb.bdb.',
      '.bdbb.bdb.',
      '..bb..bb..',
      '....bb....',
      '...bdbb...',
      '....bb....',
    ],
    farben: { b: '#6a3e22', d: '#2a160c' },
  },

  kaffee: {
    name: 'Echter Kaffee',
    info: 'Frisch gebrüht, mit Koffein, in Davids Decaf-Becher. David darf es nie erfahren.',
    timo: '„Kaffee MIT Kaffee? Krass. Kann ich auch einen?“',
    icon: [
      '.s.s.s....',
      's.s.s.....',
      'wwwwwww...',
      'wddddd www',
      'wwwwwww..w',
      'wwwwwwwwww',
      'wwwwwww...',
      '.wwwww....',
    ],
    farben: { w: '#f4f0e8', d: '#2a160c', s: '#e8e8f0' },
  },

  tprune: {
    name: 'Patzes Teleport-Rune',
    info: 'Patze hat sie dir gegeben, „weil er eh Flash auf D hat“. Er kommt trotzdem zu spät.',
    timo: '„Teleportations-Rune. Kann man damit nach Hause?“',
    icon: [
      '...bbbb...',
      '..bccccb..',
      '.bccwwccb.',
      '.bcwccwcb.',
      '.bcwccwcb.',
      '.bccwwccb.',
      '..bccccb..',
      '...bbbb...',
    ],
    farben: { b: '#2a4ab0', c: '#5aa0ff', w: '#e8f4ff' },
  },
};
