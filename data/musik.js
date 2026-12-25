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

// ---------------------------------------------------------------------
//  Eigene Musik für jedes Level (jede Stimme ist 16 bzw. 24 Schläge lang)
// ---------------------------------------------------------------------
Object.assign(DATA.musik, {
  // Kapitel 1 – Basis: gemütlicher Weihnachts-Walzer
  basis: { bpm: 96, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten: 'G4:1 C5:1 E5:1 D5:2 C5:1 A4:1 C5:1 F5:1 E5:3 F5:1 E5:1 D5:1 C5:1 B4:1 A4:1 G4:1 B4:1 D5:1 C5:3' },
    { welle: 'triangle', lautstaerke: 0.08, noten: 'C3:1 G3:1 G3:1 G2:1 G3:1 G3:1 F2:1 A3:1 A3:1 C3:1 G3:1 G3:1 F2:1 A3:1 A3:1 F2:1 A3:1 A3:1 G2:1 B3:1 B3:1 C3:1 G3:1 G3:1' },
  ] },
  // Toplane: einsam, Moll, viel Platz (wie Patze)
  toplane: { bpm: 100, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten: 'D5:1.5 E5:0.5 F5:1 A5:1 G5:2 E5:2 F5:1.5 E5:0.5 D5:1 C5:1 D5:4' },
    { welle: 'triangle', lautstaerke: 0.08, noten: 'D3:2 A2:2 C3:2 G2:2 Bb2:2 F2:2 A2:2 D3:2' },
  ] },
  // Botlane: hüpfend, gut gelaunt
  botlane: { bpm: 132, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten:
      'F5:0.5 A5:0.5 C6:0.5 A5:0.5 G5:0.5 E5:0.5 C5:1 D5:0.5 F5:0.5 A5:0.5 F5:0.5 E5:0.5 G5:0.5 C6:1 ' +
      'Bb5:0.5 A5:0.5 G5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:1 F5:1 C5:1 F5:2' },
    { welle: 'triangle', lautstaerke: 0.08, noten: 'F2:0.5 F3:0.5 '.repeat(4) + 'D2:0.5 D3:0.5 '.repeat(4) + 'Bb1:0.5 Bb2:0.5 '.repeat(4) + 'C2:0.5 C3:0.5 C2:0.5 C3:0.5 F2:2' },
  ] },
  // Baron-Grube (vor dem Kampf): unheimlich
  grube: { bpm: 80, stimmen: [
    { welle: 'square', lautstaerke: 0.025, noten: 'E4:2 F4:2 E4:2 D#4:2 E4:2 G4:2 F#4:4' },
    { welle: 'sawtooth', lautstaerke: 0.035, noten: 'E2:4 E2:4 C2:4 B1:4' },
  ] },
  // Kapitel 2 – Eisen: das „traurige Klavier“, über das sich der Eisen-Minion beschwert
  eisen: { bpm: 70, stimmen: [
    { welle: 'triangle', lautstaerke: 0.06, noten:
      'A4:0.5 C5:0.5 E5:0.5 C5:0.5 '.repeat(2) + 'F4:0.5 A4:0.5 C5:0.5 A4:0.5 '.repeat(2) +
      'G4:0.5 B4:0.5 D5:0.5 B4:0.5 '.repeat(2) + 'E4:0.5 G#4:0.5 B4:0.5 G#4:0.5 '.repeat(2) },
    { welle: 'sine', lautstaerke: 0.1, noten: 'A2:4 F2:4 G2:4 E2:4' },
    { welle: 'square', lautstaerke: 0.018, noten: 'E5:3 D5:1 C5:4 B4:3 C5:1 B4:4' },
  ] },
  // Silber: heroischer Raid-Marsch
  silber: { bpm: 110, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten: 'G4:1 G4:0.5 G4:0.5 Bb4:1 D5:1 C5:1 Bb4:0.5 A4:0.5 G4:2 F4:1 F4:0.5 F4:0.5 A4:1 C5:1 D5:2 D5:1 -:1' },
    { welle: 'sawtooth', lautstaerke: 0.03, noten:
      'G2:0.5 G2:0.5 D3:0.5 G2:0.5 '.repeat(2) + 'Eb2:0.5 Eb2:0.5 Bb2:0.5 Eb2:0.5 ' + 'F2:0.5 F2:0.5 C3:0.5 F2:0.5 '.repeat(3) + 'D2:0.5 D2:0.5 A2:0.5 D2:0.5 '.repeat(2) },
  ] },
  // Gold: strahlende Fanfare
  gold: { bpm: 120, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten:
      'D5:0.5 F#5:0.5 A5:1 F#5:0.5 A5:0.5 D6:1 B5:0.5 A5:0.5 G5:0.5 F#5:0.5 E5:2 ' +
      'E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 F#5:1 E5:0.5 D5:0.5 C#5:0.5 E5:0.5 D5:2' },
    { welle: 'triangle', lautstaerke: 0.08, noten: 'D3:1 A2:1 D3:1 A2:1 G2:1 D3:1 A2:1 E3:1 E2:1 B2:1 A2:1 E3:1 A2:1 A2:1 D3:2' },
  ] },
  // Platin: schwebende Polarlicht-Arpeggios
  platin: { bpm: 90, stimmen: [
    { welle: 'sine', lautstaerke: 0.06, noten:
      'E5:0.5 B5:0.5 G#5:0.5 B5:0.5 '.repeat(2) + 'C#5:0.5 G#5:0.5 E5:0.5 G#5:0.5 '.repeat(2) +
      'A4:0.5 E5:0.5 C#5:0.5 E5:0.5 '.repeat(2) + 'B4:0.5 F#5:0.5 D#5:0.5 F#5:0.5 '.repeat(2) },
    { welle: 'triangle', lautstaerke: 0.07, noten: 'E3:4 C#3:4 A2:4 B2:4' },
  ] },
  // Diamant (vor dem Finale): angespannt
  diamant: { bpm: 90, stimmen: [
    { welle: 'square', lautstaerke: 0.028, noten: 'B4:1 C5:1 B4:1 A#4:1 B4:2 -:2 D5:1 C5:1 B4:1 A4:1 G#4:4' },
    { welle: 'sawtooth', lautstaerke: 0.03, noten: 'B1:0.5 B2:0.5 '.repeat(8) + 'E2:0.5 E3:0.5 '.repeat(8) },
  ] },
  // Elo-Hell-Wächter: aggressiv
  eloboss: { bpm: 160, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten:
      'D5:0.5 D5:0.5 F5:0.5 D5:0.5 A5:0.5 G5:0.5 F5:0.5 E5:0.5 D5:0.5 D5:0.5 F5:0.5 A5:0.5 C6:1 A5:1 ' +
      'Bb5:0.5 A5:0.5 G5:0.5 F5:0.5 G5:0.5 F5:0.5 E5:0.5 C5:0.5 D5:1 A4:1 D5:2' },
    { welle: 'sawtooth', lautstaerke: 0.035, noten:
      'D2:0.5 D3:0.5 '.repeat(8) + 'Bb1:0.5 Bb2:0.5 '.repeat(2) + 'C2:0.5 C3:0.5 '.repeat(2) + 'A1:0.5 A2:0.5 '.repeat(4) },
    { welle: 'triangle', lautstaerke: 0.14, noten: 'C2:0.25 -:0.25 '.repeat(32) },
  ] },
});

// Kapitel 3
Object.assign(DATA.musik, {
  // Silvesterparty: Disco
  party: { bpm: 140, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten: 'C5:0.5 E5:0.5 G5:0.5 E5:0.5 F5:0.5 A5:0.5 G5:1 E5:0.5 G5:0.5 C6:0.5 G5:0.5 D6:1 C6:1 A5:0.5 G5:0.5 F5:0.5 E5:0.5 D5:0.5 E5:0.5 F5:1 G5:1 E5:1 C5:2' },
    { welle: 'triangle', lautstaerke: 0.08, noten: 'C3:0.5 C4:0.5 '.repeat(4) + 'F2:0.5 F3:0.5 '.repeat(4) + 'G2:0.5 G3:0.5 '.repeat(4) + 'C3:0.5 C4:0.5 '.repeat(4) },
    { welle: 'triangle', lautstaerke: 0.13, noten: 'C2:0.25 -:0.75 '.repeat(16) },
  ] },
  // Die Gründung: alter 8-Bit-Chiptune
  retro: { bpm: 120, stimmen: [
    { welle: 'square', lautstaerke: 0.03, noten: 'A4:0.5 C5:0.5 E5:0.5 A5:0.5 G5:1 E5:1 F5:0.5 E5:0.5 D5:0.5 C5:0.5 D5:2 C5:0.5 D5:0.5 E5:1 G5:1 A5:1 G5:0.5 E5:0.5 C5:1 A4:2' },
    { welle: 'square', lautstaerke: 0.02, noten: 'A2:1 E3:1 '.repeat(2) + 'D3:1 A2:1 '.repeat(2) + 'C3:1 G2:1 '.repeat(2) + 'E3:1 A2:1 '.repeat(2) },
  ] },
  // Kamin-Taverne: Lauten-Folk
  taverne: { bpm: 108, stimmen: [
    { welle: 'triangle', lautstaerke: 0.07, noten: 'D5:1 A4:0.5 D5:0.5 F5:1 E5:1 D5:0.5 C5:0.5 A4:3 F5:1 G5:0.5 F5:0.5 E5:1 D5:1 C5:0.5 D5:0.5 E5:1 D5:2' },
    { welle: 'sine', lautstaerke: 0.1, noten: 'D3:2 A2:2 Bb2:2 A2:2 F2:2 C3:2 A2:2 D3:2' },
  ] },
});

// Schneeballschlacht: zwei eigene, schnelle Stücke (Melodie, Begleitung, Bass, Schlagzeug)
Object.assign(DATA.musik, {
  schnee1: { bpm: 164, stimmen: [
    { welle: 'square', lautstaerke: 0.032, noten:
      'G5:0.5 E5:0.5 C5:0.5 E5:0.5 G5:1 A5:0.5 G5:0.5 F5:0.5 D5:0.5 B4:0.5 D5:0.5 F5:1 G5:0.5 F5:0.5 E5:0.5 G5:0.5 C6:1 B5:0.5 A5:0.5 G5:1 F5:0.5 E5:0.5 D5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:1 ' +
      'A5:1 A5:0.5 G5:0.5 F5:0.5 A5:0.5 C6:1 G5:1 G5:0.5 F5:0.5 E5:0.5 G5:0.5 C6:1 D6:0.5 C6:0.5 B5:0.5 A5:0.5 G5:0.5 A5:0.5 B5:0.5 G5:0.5 C6:1 G5:1 C6:1 -:1' },
    { welle: 'square', lautstaerke: 0.014, noten: '-:0.5 E4:0.5 -:0.5 G4:0.5 '.repeat(2) + '-:0.5 D4:0.5 -:0.5 F4:0.5 '.repeat(2) + '-:0.5 E4:0.5 -:0.5 G4:0.5 '.repeat(2) + '-:0.5 D4:0.5 -:0.5 F4:0.5 -:0.5 E4:0.5 -:0.5 G4:0.5 ' + '-:0.5 F4:0.5 -:0.5 A4:0.5 '.repeat(2) + '-:0.5 E4:0.5 -:0.5 G4:0.5 '.repeat(2) + '-:0.5 D4:0.5 -:0.5 F4:0.5 '.repeat(2) + '-:0.5 E4:0.5 -:0.5 G4:0.5 '.repeat(2) },
    { welle: 'triangle', lautstaerke: 0.11, noten: 'C3:1 G2:1 C3:1 G2:1 G2:1 D3:1 G2:1 B2:1 C3:1 G2:1 A2:1 E2:1 G2:1 B2:1 C3:1 G2:1 F2:1 C3:1 F2:1 A2:1 C3:1 G2:1 C3:1 E3:1 G2:1 D3:1 G2:1 B2:1 C3:1 G2:1 C3:2' },
    { welle: 'rauschen', lautstaerke: 0.05, noten: 'C4:0.5 -:0.5 C4:0.5 C4:0.5 '.repeat(16) },
  ] },
  schnee2: { bpm: 152, stimmen: [
    { welle: 'square', lautstaerke: 0.032, noten:
      'A4:0.5 E5:0.5 A5:0.5 E5:0.5 G5:0.5 E5:0.5 D5:0.5 E5:0.5 F5:0.5 C5:0.5 F5:0.5 A5:0.5 G5:1 E5:1 A4:0.5 E5:0.5 A5:0.5 B5:0.5 C6:0.5 B5:0.5 A5:0.5 G5:0.5 F5:0.5 E5:0.5 D5:0.5 F5:0.5 E5:2 ' +
      'C6:1 B5:0.5 A5:0.5 G5:1 E5:1 F5:0.5 G5:0.5 A5:0.5 F5:0.5 G5:1 D5:1 E5:0.5 F5:0.5 E5:0.5 D5:0.5 C5:0.5 D5:0.5 E5:0.5 G#5:0.5 A5:1 E5:1 A5:2' },
    { welle: 'triangle', lautstaerke: 0.11, noten: 'A2:0.5 A3:0.5 '.repeat(4) + 'F2:0.5 F3:0.5 '.repeat(2) + 'C3:0.5 C4:0.5 '.repeat(2) + 'A2:0.5 A3:0.5 '.repeat(4) + 'D3:0.5 D4:0.5 '.repeat(2) + 'E3:0.5 E4:0.5 '.repeat(2) + 'C3:0.5 C4:0.5 '.repeat(4) + 'F2:0.5 F3:0.5 '.repeat(2) + 'G2:0.5 G3:0.5 '.repeat(2) + 'A2:0.5 A3:0.5 '.repeat(2) + 'E3:0.5 E4:0.5 '.repeat(2) + 'A2:0.5 A3:0.5 '.repeat(4) },
    { welle: 'rauschen', lautstaerke: 0.06, noten: 'C4:0.5 -:0.25 C4:0.25 C4:0.5 -:0.5 '.repeat(32) },
  ] },
});

// Welche Musik in welchem Gebiet läuft (Rest: 'lane')
DATA.musikGebiet = {
  basis: 'basis', toplane: 'toplane', jungle: 'jungle', botlane: 'botlane', baron: 'grube',
};

// Tonhöhe des Dialog-Gebrabbels pro Sprecher (Hz). 0 = stumm.
DATA.stimmen = {
  default: 480,
  erzaehler: 0, schild: 0,
  david: 520, marian: 400, julia: 640, patze: 360,
  timo: 880, nele: 600, tilda: 1100,
  shopelf: 760, tuersteher: 700,
  grinchbaron: 150, felix: 230,
};
