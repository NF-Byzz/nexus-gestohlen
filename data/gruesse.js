// =====================================================================
//  PERSÖNLICHE WEIHNACHTSGRÜSSE
//  Erscheinen im Abspann als Grußkarte – an die Person, deren Figur
//  gespielt wurde. Leer lassen ('') = es kommt der allgemeine Gruß.
//  Zeilenumbruch mit \n.
// =====================================================================
window.DATA = window.DATA || {};

DATA.gruesse = {
  aktiv: false,          // true = Grußkarte im Abspann anzeigen
  absender: 'Felix',

  // Allgemeiner Gruß (falls für eine Figur nichts eingetragen ist)
  alle: 'Frohe Weihnachten! Danke, dass du mit mir durch jede Runde gehst – egal ob wir gewinnen, feeden oder ff15 drücken. Auf ein neues Jahr voller Games, Gags und (etwas) weniger Tilt!',

  david: '',
  marian: '',
  julia: '',
  patze: '',
};
