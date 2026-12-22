// =====================================================================
//  KAPITEL 3 – BOSSMUSIK (eigene 8-Bit-Kompositionen, wechseln mit der Phase)
//   duell, duell_ernst, goetter/goetter2 (Taverne) · brueder/brueder_wut (Hanamura)
//   kern/kern_wut (Sturm-Nexus) · tftkampf (Karussell) · gott1–3 (Patch-Gott)
//  Liegt in musik/eigene/lieder8bit.js ein Eintrag „gods“, spielt der Patch-Gott-Kampf diesen.
//  Alle Stimmen eines Stücks sind gleich lang, damit nichts auseinanderläuft.
// =====================================================================
window.DATA = window.DATA || {};
(() => {
const mal = (s, n) => Array(n).fill(s).join(' ');
// Bass-Muster: Grundtöne → je 4 Schläge in Achteln (oktavierend) oder galoppierend
const bass = (toene, art = 'okt') => toene.split(' ').map(t => { const n = t.slice(0, -1), o = +t.slice(-1); return art === 'okt' ? mal(`${n}${o}:0.5 ${n}${o + 1}:0.5`, 4) : art === 'gal' ? mal(`${n}${o}:0.5 ${n}${o}:0.25 ${n}${o}:0.25`, 4) : `${n}${o}:4`; }).join(' ');
const KICK = { ruhig: 'C4:1 -:1 C4:1 -:1', marsch: 'C4:1 C4:0.5 C4:0.5 C4:1 C4:0.5 C4:0.5', rock: 'C4:0.5 -:0.5 C4:0.25 C4:0.25 C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4:0.5', stampf: 'C4:1.5 C4:0.5 C4:2' };
const v = (welle, lautstaerke, noten) => ({ welle, lautstaerke, noten });
const M = (name, bpm, takte, ...stimmen) => { DATA.musik[name] = { bpm, takte, stimmen }; };

M('duell', 118, 8,
  v('square', 0.04, 'D5:0.5 F5:0.5 A5:1 G5:0.5 F5:0.5 E5:1 F5:0.5 E5:0.5 D5:1 A4:2 Bb4:0.5 D5:0.5 F5:1 E5:0.5 D5:0.5 C5:1 D5:2 A4:2 D5:0.5 F5:0.5 A5:1 C6:0.5 Bb5:0.5 A5:1 G5:0.5 F5:0.5 G5:1 E5:2 F5:0.5 E5:0.5 D5:1 E5:0.5 D5:0.5 C#5:1 D5:4'),
  v('triangle', 0.09, 'D3:1 A3:1 F3:1 A3:1 D3:1 A3:1 F3:1 A3:1 Bb2:1 F3:1 D3:1 F3:1 D3:1 A3:1 F3:1 A3:1 D3:1 A3:1 F3:1 A3:1 C3:1 G3:1 E3:1 G3:1 A2:1 E3:1 C#3:1 E3:1 D3:1 A3:1 D3:2'),
  v('rauschen', 0.04, mal('C4:1 C4:0.5 C4:0.5 C4:1 C4:1', 8)));
M('duell_ernst', 138, 8,
  v('square', 0.042, 'A4:0.5 C5:0.5 E5:1 D5:0.5 C5:0.5 B4:1 C5:0.5 D5:0.5 E5:1 A5:2 G5:0.5 F5:0.5 E5:1 F5:0.5 E5:0.5 D5:1 E5:3 -:1 A4:0.5 C5:0.5 E5:1 A5:0.5 G5:0.5 F5:1 E5:0.5 F5:0.5 G5:1 C6:2 B5:0.5 A5:0.5 G#5:1 B5:0.5 A5:0.5 E5:1 A5:4'),
  v('triangle', 0.09, bass('A2 F2 D2 E2 A2 C2 E2 A2')),
  v('square', 0.012, mal('A4:0.25 C5:0.25 E5:0.25 C5:0.25', 4) + ' ' + mal('A4:0.25 C5:0.25 F5:0.25 C5:0.25', 4) + ' ' + mal('A4:0.25 D5:0.25 F5:0.25 D5:0.25', 4) + ' ' + mal('G#4:0.25 B4:0.25 E5:0.25 B4:0.25', 4) + ' ' + mal('A4:0.25 C5:0.25 E5:0.25 C5:0.25', 4) + ' ' + mal('G4:0.25 C5:0.25 E5:0.25 C5:0.25', 4) + ' ' + mal('G#4:0.25 B4:0.25 E5:0.25 B4:0.25', 4) + ' ' + mal('A4:0.25 C5:0.25 E5:0.25 C5:0.25', 4)),
  v('rauschen', 0.05, mal(KICK.marsch, 8)));
M('goetter', 84, 8,
  v('sawtooth', 0.028, 'C4:3 Db4:1 C4:2 G3:2 Ab3:3 G3:1 F#3:4 C4:3 Db4:1 Eb4:2 Db4:2 C4:2 B3:2 C4:4'),
  v('sine', 0.09, bass('C2 C2 Ab1 F#1 C2 Eb2 G1 C2', 'lang')),
  v('sine', 0.035, 'G5:0.5 -:1.5 Gb5:0.5 -:1.5 -:4 Eb5:0.5 -:1.5 D5:0.5 -:1.5 -:4 G5:0.5 -:1.5 Ab5:0.5 -:1.5 -:4 Gb5:0.5 -:1.5 F5:0.5 -:1.5 -:4'),
  v('rauschen', 0.05, mal(KICK.stampf, 8)));
M('goetter2', 152, 8,
  v('sawtooth', 0.034, 'C5:0.5 C5:0.5 Eb5:0.5 C5:0.5 Gb5:1 F5:1 Eb5:0.5 Db5:0.5 C5:1 G4:2 Ab4:0.5 Ab4:0.5 C5:0.5 Ab4:0.5 Eb5:1 Db5:1 C5:1 B4:1 C5:2 C5:0.5 Eb5:0.5 Gb5:0.5 A5:0.5 Ab5:1 G5:1 F5:0.5 Eb5:0.5 Db5:1 C5:2 Db5:1 C5:1 B4:1 Ab4:1 C5:4'),
  v('square', 0.035, bass('C2 C2 Ab1 G1 C2 F2 Db2 C2', 'gal')),
  v('rauschen', 0.07, mal(KICK.rock, 8)));

// Hanamura: pentatonisch, Wechsel zwischen Klinge (schnell) und Pfeil (lang)
M('brueder', 144, 8,
  v('square', 0.045, 'A4:0.5 Bb4:0.5 D5:1 E5:1 D5:1 Bb4:0.5 A4:0.5 F4:1 A4:2 D5:0.5 E5:0.5 F5:1 A5:1 F5:1 E5:4 A5:1 Bb5:0.5 A5:0.5 F5:1 E5:1 D5:0.5 E5:0.5 D5:0.5 Bb4:0.5 A4:2 F4:0.5 A4:0.5 Bb4:1 D5:1 E5:1 D5:4'),
  v('triangle', 0.1, bass('D2 F2 Bb1 A1 D2 F2 Bb1 D2')),
  v('sine', 0.04, 'A5:4 -:4 F5:4 E5:4 A5:4 -:4 D5:4 A4:4'),
  v('rauschen', 0.06, mal('C4:1 C4:0.5 C4:0.5 -:0.5 C4:0.5 C4:1', 8)));
M('brueder_wut', 172, 8,
  v('sawtooth', 0.04, 'D5:0.5 D5:0.5 E5:0.5 F5:0.5 A5:1 F5:1 E5:0.5 F5:0.5 E5:0.5 D5:0.5 Bb4:2 Bb4:0.5 D5:0.5 E5:0.5 F5:0.5 A5:1 Bb5:1 A5:3 G5:1 D6:1 C6:0.5 Bb5:0.5 A5:1 F5:1 G5:0.5 A5:0.5 F5:0.5 E5:0.5 D5:2 E5:0.5 F5:0.5 E5:0.5 C#5:0.5 A4:1 C#5:1 D5:4'),
  v('square', 0.04, bass('D2 Bb1 G1 A1 D2 Bb1 A1 D2', 'gal')),
  v('rauschen', 0.08, mal(KICK.rock, 8)));

M('kern', 132, 8,
  v('square', 0.042, 'E5:1.5 G5:0.5 B5:1 A5:1 G5:1 F#5:1 E5:2 D5:1.5 F#5:0.5 A5:1 G5:1 F#5:4 E5:1.5 G5:0.5 B5:1 D6:1 C6:1 B5:1 A5:2 G5:1 A5:1 F#5:1 D#5:1 E5:4'),
  v('triangle', 0.1, bass('E2 C2 D2 B1 E2 A1 B1 E2')),
  v('sine', 0.035, 'B4:4 C5:4 A4:4 B4:4 B4:4 C5:4 B4:4 B4:4'),
  v('rauschen', 0.06, mal(KICK.marsch, 8)));
M('kern_wut', 164, 8,
  v('sawtooth', 0.038, 'E5:0.5 E5:0.5 G5:0.5 B5:0.5 E6:1 D6:1 C6:0.5 B5:0.5 A5:0.5 G5:0.5 F#5:2 G5:0.5 A5:0.5 B5:0.5 G5:0.5 D6:1 C6:1 B5:4 E6:1 D6:0.5 C6:0.5 B5:1 G5:1 A5:0.5 B5:0.5 C6:0.5 A5:0.5 F#5:2 G5:0.5 F#5:0.5 E5:0.5 D#5:0.5 F#5:1 B4:1 E5:4'),
  v('square', 0.04, bass('E2 C2 G1 B1 E2 A1 B1 E2', 'gal')),
  v('rauschen', 0.08, mal(KICK.rock, 8)));

M('tftkampf', 146, 8,
  v('square', 0.042, 'C5:0.5 E5:0.5 G5:1 C6:1 G5:1 A5:0.5 G5:0.5 F5:1 E5:2 D5:0.5 F5:0.5 A5:1 D6:1 A5:1 B5:1 A5:1 G5:2 C5:0.5 E5:0.5 G5:1 C6:1 E6:1 D6:0.5 C6:0.5 B5:1 A5:2 F5:0.5 A5:0.5 G5:1 B4:1 D5:1 C5:4'),
  v('triangle', 0.1, bass('C2 F2 D2 G2 C2 A1 G1 C2')),
  v('rauschen', 0.06, mal(KICK.marsch, 8)));

// Der Patch-Gott: eine Hymne in drei Stufen (schreitend → marschierend → alles)
const HYMNE = 'D5:2 F5:1 A5:1 G5:1.5 F5:0.5 E5:2 F5:2 C5:1 F5:1 A5:3 -:1 Bb5:2 A5:1 G5:1 F5:1.5 G5:0.5 A5:2 G5:1 F5:1 E5:1 C#5:1 D5:3 -:1';
const REFRAIN = 'A5:1 D6:2 C6:0.5 D6:0.5 E6:1.5 D6:0.5 C6:2 A5:1 C6:2 Bb5:0.5 A5:0.5 G5:3 -:1 A5:1 D6:2 E6:0.5 F6:0.5 E6:1.5 D6:0.5 A5:2 Bb5:1 A5:1 G5:1 C#6:1 D6:3 -:1';
const FLAECHE = 'F4:4 C5:4 A4:4 C5:4 D5:4 C5:4 A4:4 A4:4', FL2 = 'A4:4 G4:4 F4:4 D4:4 A4:4 C5:4 G4:4 F4:4';
M('gott1', 92, 16,
  v('square', 0.045, HYMNE + ' ' + REFRAIN), v('triangle', 0.1, bass('D2 C2 F2 F2 Bb1 F2 A1 D2 D2 C2 F2 G2 D2 A1 G1 D2', 'lang')),
  v('sine', 0.045, FLAECHE + ' ' + FL2), v('rauschen', 0.08, mal(KICK.stampf, 16)));
M('gott2', 122, 16,
  v('square', 0.045, REFRAIN + ' ' + HYMNE), v('triangle', 0.1, bass('D2 C2 F2 G2 D2 A1 G1 D2 D2 C2 F2 F2 Bb1 F2 A1 D2')),
  v('sine', 0.04, FL2 + ' ' + FLAECHE), v('rauschen', 0.07, mal(KICK.marsch, 16)));
M('gott3', 150, 16,
  v('sawtooth', 0.036, REFRAIN + ' ' + HYMNE), v('square', 0.036, bass('D2 C2 F2 G2 D2 A1 G1 D2 D2 C2 F2 F2 Bb1 F2 A1 D2', 'gal')),
  v('triangle', 0.05, REFRAIN.replace(/([A-G][#b]?)(\d)/g, (_, n, o) => n + (o - 1)) + ' ' + HYMNE.replace(/([A-G][#b]?)(\d)/g, (_, n, o) => n + (o - 1))), v('rauschen', 0.09, mal(KICK.rock, 16)));

// Vom Nutzer umgewandeltes Stück hat Vorrang (siehe musik/eigene/LIESMICH.txt)
const gods = (DATA.lieder8bit || {}).gods;
if (gods) ['gott1', 'gott2', 'gott3'].forEach((n, i) => { DATA.musik[n] = { bpm: gods.bpm * [1, 1.04, 1.1][i], stimmen: gods.stimmen }; });
})();
