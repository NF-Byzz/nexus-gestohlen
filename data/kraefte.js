// =====================================================================
//  FÄHIGKEITEN PRO KAPITEL (Taste Q)
//  Kapitel 1 nutzt die Fähigkeit aus data/figuren.js. Für k2 und k3 gilt diese Tabelle.
//  typ: Mechanik in engine/kraefte.js, cd: Abklingzeit in Sekunden
//  Fehlt ein Eintrag, gilt automatisch wieder die Fähigkeit aus Kapitel 1.
// =====================================================================
window.DATA = window.DATA || {};
DATA.kraefte = {
  k2: {
    david: { typ: 'espresso', cd: 11, name: 'Echter Espresso', info: '5 s schneller und höher springen. Danach: Absturz.', ruf: ['Das ... war KEIN Decaf.', 'ICH KANN FARBEN HÖREN!', 'Mein Puls ist eine Primzahl!'], crash: ['Oh nein. Es lässt nach.', 'Nie wieder. Bis gleich.', '*zitter*'] },
    marian: { typ: 'heldensprung', cd: 5, name: 'Heldensprung', info: 'Weiter Satz nach vorn mit Schockwelle bei der Landung.', ruf: ['ICH TANKE DAS!', 'Main-Tank kommt rein!', 'PULL!'] },
    julia: { typ: 'katzensprung', cd: 1.3, name: 'Katzensprung', info: 'Am Boden: hoher Sprung. In der Luft: Doppelsprung.', ruf: ['Miau.', '*hüpf*', 'Ich bin gar nicht müde. *gähn*'] },
    patze: { typ: 'splitpush', cd: 5, name: 'Splitpush-TP', info: '1. Mal: Fahne aufstellen. 2. Mal: zur Fahne teleportieren.', ruf: ['TP ist da. Kommt keiner? Gut.', 'Bin wieder Top.', 'Welcher Fight?'], setzen: ['Hier ist jetzt Top.', 'Fahne steht. Ich komm wieder.'] },
  },
  k3: {
    david: { typ: 'rueckrechnung', cd: 7, name: 'Rückrechnung', info: 'Spult dich 3 Sekunden zurück. Auch die Herzen.', ruf: ['Umkehrfunktion. Einfach.', 'Ich subtrahiere diesen Fehler.', 'Nochmal von vorn. q.e.d.'] },
    marian: { typ: 'gottesschild', cd: 12, name: 'Gottesschild', info: '3 s unverwundbar. Geschosse zerplatzen an dir.', ruf: ['BUBBLE!', 'Ich steh in den Swirlies. MIT ABSICHT.', 'Heiler, Pause!'] },
    julia: { typ: 'schlafwandeln', cd: 9, name: 'Schlafwandeln', info: '2,6 s schlafend schweben (WASD), dabei unverwundbar.', ruf: ['z z Z ...', '*träumt vom Fliegen*', 'Nur ... fünf ... Minuten ...'] },
    patze: { typ: 'boeller', cd: 4, name: 'ALL-IN-Böller', info: 'Sprengt dich in die Luft. Räumt Geschosse weg und trifft Gegner.', ruf: ['ALL IN!', 'Der war noch von letztem Jahr!', 'Das ist KEIN Wohnzimmer-Böller!'] },
  },
  hinweis: 'NEUES KAPITEL, NEUE FÄHIGKEIT! [Q] ',
};
