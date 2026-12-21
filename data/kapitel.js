// =====================================================================
//  KAPITEL – erscheinen im Hauptmenü zur Auswahl
//  start: in welchem Gebiet das Kapitel beginnt
//  bereit: false = im Menü sichtbar, aber noch gesperrt („kommt bald“)
//  Jedes Kapitel hat seinen eigenen Spielstand.
// =====================================================================
window.DATA = window.DATA || {};

DATA.kapitel = [
  {
    id: 'k1',
    titel: 'Kapitel 1: Nexus gestohlen',
    untertitel: 'Ein Heiligabend auf der Kluft',
    start: { gebiet: 'basis', spawn: 'start' },
    bereit: true,
  },
  {
    id: 'k2',
    titel: 'Kapitel 2: Ranked-Reset',
    untertitel: 'Neue Saison, alte Probleme',
    start: { gebiet: 'k2_eisen', spawn: 'start' },
    lp: true,            // Ranked-LP-System aktiv
    bereit: true,
  },
];
