// =====================================================================
//  BARDEN-HAI LIVE – Texte, Schwierigkeiten und Klang der Lieder
//  Mechanik: engine/konzert.js. Lieder: DATA.lieder (details.js)
//  Eigene MP3s: musik/eigene/ID.mp3 und ID_8bit.mp3, angemeldet über
//  DATA.eigeneLieder in musik/eigene/lieder8bit.js (alles nur lokal, nie im Repo)
// =====================================================================
window.DATA = window.DATA || {};
DATA.konzert = {
  dauer: 80,            // Sekunden pro Auftritt
  // abstand: kleinster Abstand zwischen zwei Noten, vorlauf: wie lange eine Note sichtbar ist
  stufen: [
    { name: 'Gemütlich', abstand: 0.55, vorlauf: 2.1, patzer: 0, lohn: 1, info: 'Niemand wird ausgebuht.' },
    { name: 'Normal', abstand: 0.34, vorlauf: 1.7, patzer: 5, lohn: 2, info: 'Das Publikum hat Ansprüche.' },
    { name: 'Krippen-Modus', abstand: 0.19, vorlauf: 1.35, patzer: 5, lohn: 3, info: 'Viele Noten. Und Timo steht im Bild.' },
  ],
  sterneAb: [0.5, 0.72, 0.88],
  jubel: ['WOOO!', 'ZUGABE!', 'Bestes Duett seit Jahren!', 'Staub! Staub! Staub!', '♪♪♪'],
  buh: ['War das Absicht?', 'Ich hör lieber den Drucker.', 'Falsche Taste, Bruder.', 'Aua, meine Ohren.'],
  timo: ['Hey, wo ist hier das Klo?', 'Spielt ihr auch was von Helene?', 'Bin ich im Bild?', 'Wer von euch ist der Hai?'],
  power: 'HAI-ALARM! DOPPELTE PUNKTE!',
  urteil: ['Der Hai tut, als kennt er dich nicht.', 'Solide! Zwei Leute haben geklatscht. Einer davon war Timo.', 'Stark! Der Gastwirt hat kurz geweint.', 'LEGENDÄR! Der Hai will mit dir auf Tour.'],
  ausgebuht: 'AUSGEBUHT! Eine Tomate trifft den Hai. Er isst sie.',
  tourAb: 3,
  tourText: 'Drei Auftritte geschafft! Der Barden-Hai hilft dir jetzt im Finale.',
  helfer: { name: 'der Barden-Hai', bild: 'bardenhai', farbe: '#7ad8ff', titel: 'BARDEN-HAI: „ZUGABE!“', spruch: '♪ Dieser Nerf ist viel zu laut! ♪', tut: 'stille', wirkung: 'Der Gott muss mitwippen. Er kann nicht anders.' },
};

// Offizielle Videos auf dem Kanal von Bard Shark (engine/leinwand.js).
// versatz: Sekunden, die das Video gegenüber den Zeiten in takte.js später dran ist.
// null = noch nicht abgeglichen: dann läuft das Video nur in der Taverne, nicht im Konzert
DATA.offiziell = {
  chugga1: { yt: 'QEFMuInCP8w', versatz: null },
  jeeves: { yt: '5fROXR-Qtbo', versatz: null },
  thrall: { yt: 't8OYDQJwRQ4', versatz: null },
  chugga2: { yt: 'wFfVDzuiWhY', versatz: null },
  naxx: { yt: 'YwgPuxSECBU', versatz: null },
  feuer: { yt: 'dCYR4JfMKMU', versatz: null },
  gnome: { yt: 'uWlwSHVBsns', versatz: null },
  azeroth: { yt: 'sx2VVLCukQM', versatz: null },
};

// Klang: 'original' oder '8bit' (nur wenn die eigenen MP3s da sind)
DATA.liedKlang = (() => { try { return localStorage.getItem('nexusGestohlen_liedklang') || 'original'; } catch (e) { return 'original'; } })();
DATA.setzeLiedKlang = k => {
  DATA.liedKlang = k; try { localStorage.setItem('nexusGestohlen_liedklang', k); } catch (e) { /* egal */ }
  for (const id in DATA.eigeneLieder || {}) if (DATA.musik['lied_' + id]) DATA.musik['lied_' + id].datei = 'musik/eigene/' + id + (k === '8bit' ? '_8bit' : '') + '.mp3';
};
DATA.setzeLiedKlang(DATA.liedKlang);

// Gespräch mit dem Barden-Hai: Auftritt, Lied aussuchen, Klang
(() => {
  const D = DATA.dialoge.k3_bardenhai, eigene = !!DATA.eigeneLieder;
  D.lieder = D.start;
  D.lieder[0].t = 'Welches soll es sein?' + (eigene ? '' : ' (Die Videos kommen von YouTube.)');
  D.start = [{ s: 'bardenhai', t: 'Die Nudelfüßler! Mein zweiter Sänger hat Halsweh. Willst du mit mir auf die Bühne?', wahl: [
    { t: '★ Auftritt spielen (Rhythmus-Spiel)', go: 'auftritt' }, { t: '♪ Lied wünschen', go: 'lieder' },
    ...(eigene ? [{ t: 'Klang umschalten: Original / 8-Bit', go: 'klang' }] : []), { t: 'Später vielleicht', go: 'spaeter' }] }];
  D.auftritt = [{ aktion: 'konzert' }];
  D.klang = [{ aktion: 'liedklang' }, { s: 'bardenhai', t: 'Umgestöpselt! Hör mal rein.' }];
  D.spaeter = [{ s: 'bardenhai', t: 'Die Bühne läuft nicht weg. Ich auch nicht. Ich hab ja nur Flossen.' }];
  D.stopp[0].lied = 'taverne';
  // Passende Musik zu den Duellen (nur mit eigenen MP3s, sonst die Musik aus bossmusik.js)
  const passt = { timo: 'chugga1', krippenparian: 'naxx', trumpfhs: 'feuer', gastwirt: 'gnome' };
  for (const d of Object.values(DATA.duelle)) if (passt[d.bild] && !d.goetter) d.lied = passt[d.bild];
})();
