// =====================================================================
//  ARCADE, BESTWERTE UND TROPHÄEN
//  Mechanik: engine/arcade.js. Hier stehen Modi, Texte und Trophäen.
// =====================================================================
window.DATA = window.DATA || {};
DATA.arcade = {
  // Adresse für Herausforderungs-Links, wenn das Spiel lokal läuft
  webseite: 'https://nf-byzz.github.io/nexus-gestohlen/',
  modi: {
    rush: { name: 'Boss-Rush', einheit: 'zeit', info: 'Grinch-Baron, Felix und Elo-Hell-Wächter am Stück. Die Uhr läuft. Wer stirbt, verliert Zeit und Würde.', satz: 'Boss-Rush in {w}' },
    feet: { name: 'Watch your feet!', einheit: 's', hoch: true, info: 'Swirlies und Geschenke ohne Ende, immer schneller. Drei Herzen. Marian hört zu und notiert.', satz: '{w} überlebt bei „Watch your feet!“' },
    smite: { name: 'Smite-Profi', einheit: 'Smites', hoch: true, info: 'Triff den grünen Bereich. Er wird kleiner, der Balken schneller. Drei Fehlversuche, dann gehört der Drache den anderen.', satz: '{w} beim Smite-Profi' },
    leiter: { name: 'Nudel-Leiter', einheit: 'Punkte', hoch: true, info: 'Sieben Schneeball-Duelle hintereinander. Am Ende wartet ein Fragezeichen.', satz: '{w} in der Nudel-Leiter' },
  },
  // Boss-Rush: Reihenfolge. boss = Schlüssel aus den Boss-Daten, kapitel = welche Q-Fähigkeiten gelten
  rush: [
    { gebiet: 'baron', kapitel: 'k1', boss: 'boss', intro: { name: 'GRINCH-BARON', titel: 'Boss 1 von 3', farbe: '#2a7a3a', spruch: '„Schon wieder ihr?!“' } },
    { kapitel: 'k1', felix: true, intro: { name: 'FELIX (MID)', titel: 'Boss 2 von 3', farbe: '#7a3ad0', bild: 'felix', spruch: '„?“' } },
    { gebiet: 'k2_diamant', kapitel: 'k2', boss: 'eloboss', intro: { name: 'ELO-HELL-WÄCHTER', titel: 'Boss 3 von 3', farbe: '#a02a3a', spruch: '„Ihr seid alle Eisen. uninstall.“' } },
  ],
  todSpruch: ['Respawn! Die Uhr läuft weiter.', 'Report wegen Intens. Weiter!', 'Das war Lag. Bestimmt.', 'Grauer Bildschirm. Kennst du ja.'],

  // id: { name, text (wie man sie bekommt), geheim }
  trophaeen: {
    k1: { name: 'Nexus zurück', text: 'Kapitel 1 durchgespielt' },
    k2: { name: 'Nie wieder Eisen', text: 'Kapitel 2 durchgespielt' },
    k3: { name: 'Frohes neues Meta', text: 'Kapitel 3 durchgespielt' },
    vier: { name: 'Fünf-Stack minus eins', text: 'Kapitel 1 mit allen vier Figuren geschafft' },
    eier1: { name: 'Nudel-Archäologe', text: 'Alle Easter Eggs in Kapitel 1' },
    eier2: { name: 'Hat Vision gekauft', text: 'Alle Easter Eggs in Kapitel 2' },
    eier3: { name: 'Hat nichts Besseres vor', text: 'Alle Easter Eggs in Kapitel 3' },
    busch: { name: 'Taktisch unsichtbar', text: '10 Sekunden im Busch gestanden' },
    ff: { name: 'Abstimmung gescheitert', text: 'Fünfmal /ff versucht' },
    rush: { name: 'Raid Night', text: 'Boss-Rush geschafft' },
    rushClean: { name: 'Marian ist stolz', text: 'Boss-Rush ohne einen einzigen Tod' },
    feet: { name: 'Watched his feet', text: '45 Sekunden bei „Watch your feet!“' },
    smite: { name: 'Jungle Diff', text: '12 Smites beim Smite-Profi' },
    duell: { name: 'Couch-Duo', text: 'Schneeballschlacht mit 2 Menschen' },
    lobby: { name: 'Volle Lobby', text: 'Schneeballschlacht mit 3 oder 4 Menschen' },
    penta: { name: 'PENTAKILL', text: 'Fünf K.o. in einer Schneeball-Partie' },
    sturz: { name: 'Vom Abgrund gegankt', text: 'In einer Partie viermal runtergefallen' },
    leiter: { name: 'Mid Diff (für dich)', text: 'Die Nudel-Leiter bezwungen' },
    herausforderung: { name: '1v1 me bro', text: 'Die Herausforderung eines Freundes geschlagen' },
  },
};

// Kurztext auf der Kapitel-Karte im Titelbild, solange es keinen Spielstand gibt
DATA.titelText = {
  k1: 'Der Nexus ist weg. An Heiligabend. Und ihr wart alle AFK.',
  k2: 'Neue Saison. Ihr startet in Eisen. Alle. Auch Felix.',
  k3: 'Ein Böller, ein Zeitstrudel und jedes Spiel, das ihr je gespielt habt.',
};

// Zwei Boss-Varianten für die Arcade (Grundlage: Grinch-Baron)
DATA.arcadeFeet = JSON.parse(JSON.stringify(DATA.boss));
Object.assign(DATA.arcadeFeet, { name: 'WATCH YOUR FEET!', phasen: null });
DATA.arcadeFeet.fuesse.dauer = 99999;
DATA.arcadeSmite = JSON.parse(JSON.stringify(DATA.boss));
Object.assign(DATA.arcadeSmite, { name: 'SMITE-PROFI', phasen: null });
Object.assign(DATA.arcadeSmite.smite, { treffer: 9999, hpStart: 100, tempo: Array.from({ length: 80 }, (_, i) => 0.75 + i * 0.075) });
