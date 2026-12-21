// =====================================================================
//  MUSIK & STIMMEN
//  Melodien als Text: 'NOTE:SCHLÄGE'  z. B. 'E5:1' = E in Oktave 5, 1 Schlag
//  '-:1' = 1 Schlag Pause.  Halbtöne: 'F#4', 'Bb3'.
//  welle: 'square' (8-Bit), 'triangle' (weich), 'sawtooth' (scharf)
// =====================================================================
window.DATA = window.DATA || {};

DATA.musik = {
  // Titel + Abspann: Jingle Bells (gemeinfrei, 1857)
  titel: {
    bpm: 150,
    stimmen: [
      { welle: 'square', lautstaerke: 0.05, noten:
        'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4 ' +
        'F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
        'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4 ' +
        'F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 G5:1 G5:1 F5:1 D5:1 C5:4' },
      { welle: 'triangle', lautstaerke: 0.09, noten:
        'C3:2 G2:2 C3:2 G2:2 C3:2 E3:2 C3:2 G2:2 ' +
        'F2:2 C3:2 C3:2 G2:2 D3:2 G2:2 G2:2 B2:2 ' +
        'C3:2 G2:2 C3:2 G2:2 C3:2 E3:2 C3:2 G2:2 ' +
        'F2:2 C3:2 C3:2 G2:2 G2:2 G2:2 C3:4' },
    ],
  },

  // Auf den Lanes: eigene, fröhliche Schleife
  lane: {
    bpm: 112,
    stimmen: [
      { welle: 'square', lautstaerke: 0.035, noten:
        'C5:0.5 E5:0.5 G5:0.5 E5:0.5 F5:0.5 A5:0.5 G5:1 ' +
        'E5:0.5 G5:0.5 C6:0.5 G5:0.5 F5:0.5 E5:0.5 D5:1 ' +
        'C5:0.5 E5:0.5 G5:0.5 E5:0.5 F5:0.5 A5:0.5 C6:0.5 A5:0.5 ' +
        'G5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:2 ' +
        'A4:0.5 C5:0.5 F5:0.5 C5:0.5 G4:0.5 B4:0.5 D5:1 ' +
        'E5:0.5 D5:0.5 C5:0.5 B4:0.5 C5:1 -:1' },
      { welle: 'triangle', lautstaerke: 0.08, noten:
        'C3:1 G2:1 F2:1 G2:1 C3:1 G2:1 G2:1 B2:1 C3:1 G2:1 F2:1 A2:1 G2:1 G2:1 C3:2 ' +
        'F2:1 A2:1 G2:1 B2:1 C3:1 G2:1 C3:2' },
    ],
  },

  // Jungle: etwas geheimnisvoller
  jungle: {
    bpm: 100,
    stimmen: [
      { welle: 'square', lautstaerke: 0.03, noten:
        'A4:0.5 C5:0.5 E5:1 D5:0.5 C5:0.5 B4:1 A4:0.5 B4:0.5 C5:0.5 E5:0.5 D5:2 ' +
        'F4:0.5 A4:0.5 C5:1 B4:0.5 A4:0.5 G4:1 A4:0.5 C5:0.5 B4:0.5 G#4:0.5 A4:2' },
      { welle: 'triangle', lautstaerke: 0.08, noten:
        'A2:2 A2:2 G2:2 G2:2 F2:2 F2:2 E2:2 A2:2' },
    ],
  },

  // Grinch-Baron
  boss: {
    bpm: 150,
    stimmen: [
      { welle: 'square', lautstaerke: 0.035, noten:
        'A4:0.5 A4:0.5 C5:0.5 A4:0.5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 ' +
        'A4:0.5 A4:0.5 C5:0.5 E5:0.5 G5:1 F5:0.5 E5:0.5 ' +
        'F5:0.5 F5:0.5 E5:0.5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 ' +
        'C5:0.5 B4:0.5 A4:0.5 G#4:0.5 A4:2' },
      { welle: 'sawtooth', lautstaerke: 0.035, noten:
        'A2:0.5 A2:0.5 A3:0.5 A2:0.5 A2:0.5 A2:0.5 A3:0.5 A2:0.5 ' +
        'F2:0.5 F2:0.5 F3:0.5 F2:0.5 G2:0.5 G2:0.5 G3:0.5 G2:0.5 ' +
        'D2:0.5 D2:0.5 D3:0.5 D2:0.5 E2:0.5 E2:0.5 E3:0.5 E2:0.5 ' +
        'A2:0.5 A2:0.5 A3:0.5 A2:0.5 E2:1 A2:1' },
    ],
  },

  // Felix (geheime Phase): düster und schnell
  felix: {
    bpm: 168,
    stimmen: [
      { welle: 'square', lautstaerke: 0.035, noten:
        'E5:0.5 G5:0.5 B5:0.5 E6:0.5 D6:0.5 B5:0.5 G5:0.5 F#5:0.5 ' +
        'E5:0.5 G5:0.5 B5:0.5 C6:1 B5:0.5 A5:0.5 G5:0.5 ' +
        'C5:0.5 E5:0.5 G5:0.5 C6:0.5 B5:0.5 G5:0.5 E5:0.5 D#5:0.5 ' +
        'E5:1 B4:1 E5:2' },
      { welle: 'sawtooth', lautstaerke: 0.04, noten:
        'E2:0.5 E3:0.5 E2:0.5 E3:0.5 E2:0.5 E3:0.5 E2:0.5 E3:0.5 ' +
        'C2:0.5 C3:0.5 C2:0.5 C3:0.5 D2:0.5 D3:0.5 D2:0.5 D3:0.5 ' +
        'A1:0.5 A2:0.5 A1:0.5 A2:0.5 B1:0.5 B2:0.5 B1:0.5 B2:0.5 ' +
        'E2:0.5 E3:0.5 E2:0.5 E3:0.5 E2:1 -:1' },
    ],
  },
};

// Kapitel 2: Techno im Bunker
DATA.musik.techno = {
  bpm: 128,
  stimmen: [
    { welle: 'triangle', lautstaerke: 0.16, noten: 'C2:0.25 -:0.75 '.repeat(16) },
    { welle: 'sawtooth', lautstaerke: 0.035, noten: '-:0.5 A2:0.5 '.repeat(8) + '-:0.5 F2:0.5 '.repeat(4) + '-:0.5 G2:0.5 '.repeat(4) },
    { welle: 'square', lautstaerke: 0.022, noten:
      'A4:0.25 C5:0.25 E5:0.25 A5:0.25 '.repeat(8) + 'F4:0.25 A4:0.25 C5:0.25 F5:0.25 '.repeat(4) + 'G4:0.25 B4:0.25 D5:0.25 G5:0.25 '.repeat(4) },
  ],
};

// Welche Musik in welchem Gebiet läuft (Rest: 'lane')
DATA.musikGebiet = { basis: 'lane', toplane: 'lane', jungle: 'jungle', botlane: 'lane', baron: 'jungle' };

// Tonhöhe des Dialog-Gebrabbels pro Sprecher (Hz). 0 = stumm.
DATA.stimmen = {
  default: 480,
  erzaehler: 0, schild: 0,
  david: 520, marian: 400, julia: 640, patze: 360,
  timo: 880, nele: 600, tilda: 1100,
  shopelf: 760, tuersteher: 700,
  grinchbaron: 150, felix: 230,
};
