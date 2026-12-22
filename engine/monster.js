// =====================================================================
//  MONSTER – selbst gezeichnete Pixelbilder für Karten und Auto-Schach
//  Jedes Bild ist 24×20 Pixel groß und hat 4 Animationsbilder (f = 0..3).
//   p(x, y, breite, höhe, farbe)   k(mitteX, mitteY, radius, farbe) = Kreis
//  Benutzen: Monster.bild('yeti')  → Canvas, Monster.gibt('yeti') → true/false
// =====================================================================
const Monster = (() => {
  const B = 24, H = 20, cache = {};
  const D = '#150d1c';   // dunkler Umriss / Pupille

  // Auge: weiß mit Pupille
  const auge = (p, x, y, c = '#ffffff') => { p(x, y, 2, 2, c); p(x + 1, y + 1, 1, 1, D); };
  // Mensch-Büste für Helden: Haare h, Haut s, Rüstung t, Akzent a
  function held(p, f, { h, s = '#f1c9a5', t, a, helm, bart, lang }) {
    const b = f % 2;
    p(5, 13 + b, 14, 7, t); p(3, 12 + b, 5, 5, a); p(16, 12 + b, 5, 5, a);
    p(8, 4 + b, 8, 9, s); p(7, 2 + b, 10, 4, h); if (lang) { p(6, 4 + b, 2, 10, h); p(16, 4 + b, 2, 10, h); }
    if (helm) { p(6, 2 + b, 12, 4, helm); p(6, 5 + b, 2, 6, helm); p(16, 5 + b, 2, 6, helm); }
    p(10, 7 + b, 1, 2, D); p(13, 7 + b, 1, 2, D); if (bart) p(8, 10 + b, 8, 4, bart);
    p(11, 15 + b, 3, 3, a);
  }

  const Z = {
    // ================= Kartenspiel =================
    wisp(p, k, f) { k(12, 9 + f % 2, 7, '#2a4a7a'); k(12, 9 + f % 2, 5, '#6ac8ff'); k(12, 9 + f % 2, 3, '#e8fcff'); p(9 + f, 1, 1, 3, '#6ac8ff'); p(14 - f, 16, 1, 3, '#6ac8ff'); },
    patches(p, k, f) { const b = f % 2; for (let i = 0; i < 4; i++) p(4 + i * 4, 14 + (i + f) % 2, 3, 5, '#7a3a8a'); k(12, 10 + b, 6, '#9a4aa8'); p(5, 2 + b, 14, 4, '#1a1a22'); p(8, 0 + b, 8, 3, '#1a1a22'); p(11, 2 + b, 3, 2, '#f4f4f4'); auge(p, 8, 8 + b); p(13, 8 + b, 4, 3, D); p(9, 13 + b, 6, 1, D); p(20, 6 - b, 1, 9, '#d8d8e8'); p(19, 13 - b, 3, 1, '#c8a02a'); },
    knappe(p, k, f) { held(p, f, { h: '#e8c86a', t: '#c8ccdc', a: '#ffd24a', helm: '#d8dcec' }); p(1, 3, 2, 14, '#ffd24a'); if (f === 0) p(20, 2, 2, 2, '#ffffff'); },
    huhn(p, k, f) { const b = f % 2; k(11, 12, 6, '#f4f0e4'); p(4, 9 + b, 4, 5, '#d8d0c0'); k(16, 7 - b, 4, '#f4f0e4'); p(14, 1 - b + 1, 5, 2, '#e03a3a'); p(20, 7 - b, 3, 2, '#ffa82a'); p(15, 5 - b, 4, 1, '#e03a3a'); p(17, 6 - b, 1, 2, D); p(9, 18, 1, 2, '#ffa82a'); p(13, 18, 1, 2, '#ffa82a'); },
    raider(p, k, f) { const b = f % 2; k(12, 9 + b, 7, '#3a9a5a'); p(8, 0 + b, 8, 3, '#e8902a'); auge(p, 7, 5 + b, '#ffe06a'); auge(p, 14, 5 + b, '#ffe06a'); p(7, 11 + b, 10, 3, D); for (let i = 0; i < 4; i++) p(8 + i * 2, 11 + b, 1, 1, '#ffffff'); p(5, 16, 5, 4, '#3a9a5a'); p(14, 16, 5, 4, '#3a9a5a'); p(20, 3 - b, 2, 14, '#c8c8d8'); },
    rufer(p, k, f) { const b = f % 2; k(12, 9 + b, 7, '#3a7ac8'); p(8, 0 + b, 8, 3, '#e04a7a'); auge(p, 7, 5 + b, '#ffe06a'); auge(p, 14, 5 + b, '#ffe06a'); p(8, 11 + b, 8, 4, D); p(10, 13 + b, 4, 2, '#e04a5a'); p(19, 9 - f, 1, 2, '#ffffff'); p(21, 7 - f, 1, 3, '#ffffff'); p(6, 16, 4, 4, '#3a7ac8'); p(14, 16, 4, 4, '#3a7ac8'); },
    chugger(p, k, f) { const b = f % 2; p(2, 6 + b, 15, 9, '#5aa8e0'); p(2, 2 + b, 7, 7, '#3a7ab8'); p(3, 3 + b, 5, 4, '#ffe8a0'); p(12, 1 + b, 4, 6, '#3a3a4a'); k(14, 11 + b, 3, '#bfe8ff'); for (let i = 0; i < 6; i++) p(17 + i, 17 - i, 1, i + 2, '#e8f4ff'); for (const x of [3, 8, 13]) { k(x + 1, 17, 2, '#2a2a34'); p(x + f % 3, 16, 1, 1, '#c8c8d8'); } k(17 - f, -1 + f, 2, '#e8f4ff'); },
    nervobot(p, k, f) { const b = f % 2; p(5, 5 + b, 14, 10, '#d8a83a'); p(5, 5 + b, 14, 2, '#f4d06a'); p(8, 8 + b, 3, 3, '#6affd8'); p(13, 8 + b, 3, 3, '#6affd8'); p(8, 13 + b, 8, 1, D); p(11, 1 + b, 2, 4, '#8a8a9a'); p(9, 0 + b, 6, 2, f < 2 ? '#ff5a5a' : '#ffd0d0'); p(6, 16, 4, 4, '#8a6a2a'); p(14, 16, 4, 4, '#8a6a2a'); p(1, 7 + f % 3, 4, 3, '#8a6a2a'); p(19, 9 - f % 3, 4, 3, '#8a6a2a'); },
    hamster(p, k, f) { const b = f % 2; k(8, 7, 6, '#a87a3a'); p(3, 3, 9, 1, '#6a4a22'); p(5, 1, 3, 4, '#ffd24a'); k(14, 12 + b, 6, '#c89a6a'); auge(p, 13, 9 + b); auge(p, 17, 9 + b); p(18, 13 + b, 3, 2, '#e07a7a'); p(12, 6 + b, 3, 3, '#a87a4a'); p(10, 18, 9, 2, '#6a4a32'); },
    forscher(p, k, f) { held(p, f, { h: '#c8d8c8', t: '#e8e8f0', a: '#c8c8d8', s: '#a8c8a0' }); const b = f % 2; p(6, 1 + b, 3, 3, '#c8d8c8'); p(15, 0 + b, 3, 4, '#c8d8c8'); p(19, 6, 4, 8, '#7a4ac8'); p(20, 3 + f % 2, 2, 3, '#e0b0ff'); schleim(p, f); },
    ingenieurin(p, k, f) { held(p, f, { h: '#e07ac0', t: '#6a7a4a', a: '#8a6a3a', lang: true }); const b = f % 2; p(8, 4 + b, 8, 2, '#8a6a3a'); p(9, 4 + b, 2, 2, '#9ae8ff'); p(13, 4 + b, 2, 2, '#9ae8ff'); p(20, 5 + f, 2, 9, '#b8b8c8'); p(19, 4 + f, 4, 2, '#b8b8c8'); },
    magma(p, k, f) { const b = f % 2; k(12, 11, 7, '#5a2a1a'); p(7, 9, 3, 6, '#ff7a1a'); p(14, 7, 2, 8, '#ff7a1a'); p(10, 13, 5, 2, '#ffd24a'); for (let i = 0; i < 5; i++) p(6 + i * 3, 3 - (i + f) % 3, 2, 5, i % 2 ? '#ffd24a' : '#ff5a1a'); auge(p, 9, 7, '#fff0a0'); auge(p, 14, 7, '#fff0a0'); p(1, 9 + b, 4, 8, '#5a2a1a'); p(19, 9 - b, 4, 8, '#5a2a1a'); p(2, 15 + b, 2, 2, '#ff7a1a'); p(20, 15 - b, 2, 2, '#ff7a1a'); },
    schredder(p, k, f) { const b = f % 2; p(4, 4 + b, 16, 9, '#a85a3a'); p(4, 4 + b, 16, 2, '#d87a4a'); p(8, 6 + b, 8, 4, '#1a2a2a'); p(10, 7 + b, 4, 3, '#7ac85a'); p(6, 13 + b, 4, 6, '#6a6a78'); p(14, 13 + b, 4, 6, '#6a6a78'); k(2, 11 + b, 2, '#c8c8d8'); k(22, 11 - b, 2, '#c8c8d8'); p(1, 8 + b + f % 2, 1, 7, '#ffffff'); p(22, 8 - b + f % 2, 1, 7, '#ffffff'); p(16, 0 + b, 2, 4, '#4a4a58'); },
    yeti(p, k, f) { const b = f % 2; k(12, 12 + b, 8, '#e8f0ff'); p(6, 3 + b, 12, 9, '#c8d8f4'); p(8, 5 + b, 8, 5, '#6a9ad8'); auge(p, 9, 6 + b); auge(p, 13, 6 + b); p(9, 9 + b, 6, 1, D); p(9, 9 + b, 1, 2, '#ffffff'); p(14, 9 + b, 1, 2, '#ffffff'); p(4, 1 + b, 3, 4, '#8a7a6a'); p(17, 1 + b, 3, 4, '#8a7a6a'); p(1, 9 - b, 4, 8, '#e8f0ff'); p(19, 9 + b, 4, 8, '#e8f0ff'); },
    troll(p, k, f) { held(p, f, { h: '#e0502a', s: '#5a9ab8', t: '#8a5a32', a: '#c8a06a' }); const b = f % 2; p(9, -1 + b, 6, 4, '#ff6a2a'); p(9, 11 + b, 1, 3, '#f4f0d8'); p(14, 11 + b, 1, 3, '#f4f0d8'); p(0, 7, 6, 12, '#7a4a2a'); p(1, 9, 4, 3, '#e8c84a'); p(2, 14, 2, 2, '#d03a2a'); },
    wasser(p, k, f) { const b = f % 2; k(12, 13 + b, 6, '#2a6ac8'); p(6, 4 + b, 12, 10, '#4a9ae8'); p(8, 2 + b, 8, 4, '#7ac8ff'); auge(p, 8, 6 + b); auge(p, 13, 6 + b); p(1, 7 + f % 3, 4, 5, '#4a9ae8'); p(19, 9 - f % 3, 4, 5, '#4a9ae8'); for (let i = 0; i < 4; i++) p(5 + i * 4, 17 + (i + f) % 2, 3, 3, '#7ac8ff'); p(7, 12 + b, 10, 2, '#c8a02a'); },
    ruelpser(p, k, f) { const b = f % 2; k(12, 11 + b, 8, '#6a9a3a'); k(12, 14 + b, 6, '#a8c85a'); auge(p, 7, 5 + b); auge(p, 15, 4 + b); p(6, 9 + b, 12, 4, D); p(8, 11 + b, 8, 5 + f % 3, '#8aff4a'); p(4, 12, 1, 3, '#c8ff8a'); p(19, 8 + f, 1, 2, '#c8ff8a'); },
    kunde(p, k, f) { held(p, f, { h: '#8a3a1a', s: '#d89a7a', t: '#5a4a3a', a: '#8a8a94', bart: '#a84a1a' }); const b = f % 2; p(19, 5 - b, 4, 6, '#c89a4a'); p(19, 3 - b, 4, 2, '#fff8e0'); p(23, 6 - b, 1, 3, '#c89a4a'); },
    leeroy(p, k, f) { held(p, f, { h: '#c8a04a', t: '#c83a2a', a: '#ffd24a', bart: '#c8a04a', lang: true }); const b = f % 2; p(20, 0 + b, 2, 16, '#e8e8f8'); p(18, 12 + b, 6, 2, '#ffd24a'); p(9, 10 + b, 6, 3, D); p(1, 2 + f % 2, 4, 3, '#ffd24a'); },
    oger(p, k, f) { const b = f % 2; p(3, 9 + b, 18, 11, '#c87a4a'); k(12, 7 + b, 5, '#d88a5a'); auge(p, 9, 5 + b); auge(p, 13, 5 + b); p(9, 10 + b, 6, 1, D); p(9, 8 + b, 1, 2, '#ffffff'); p(14, 8 + b, 1, 2, '#ffffff'); p(8, 14 + b, 8, 6, '#6a4a32'); k(2, 15 - b, 3, '#8a8a94'); k(22, 15 + b, 3, '#8a8a94'); },
    sylvanas(p, k, f) { held(p, f, { h: '#e8e0c0', s: '#a8b8c8', t: '#4a2a6a', a: '#2a1a3a', lang: true }); const b = f % 2; p(6, 1 + b, 12, 4, '#2a1a3a'); p(5, 3 + b, 3, 9, '#2a1a3a'); p(16, 3 + b, 3, 9, '#2a1a3a'); p(10, 7 + b, 1, 2, '#ff3a3a'); p(13, 7 + b, 1, 2, '#ff3a3a'); p(21, 2, 1, 16, '#8a5a8a'); p(20, 2, 1, 2, '#8a5a8a'); p(20, 16, 1, 2, '#8a5a8a'); },
    boom(p, k, f) { held(p, f, { h: '#c8622a', s: '#8ac86a', t: '#e8e0d0', a: '#c83a2a' }); const b = f % 2; p(8, 5 + b, 3, 3, '#ff5a3a'); p(13, 5 + b, 3, 3, '#ff5a3a'); p(4, 6 + b, 4, 2, '#8ac86a'); p(16, 6 + b, 4, 2, '#8ac86a'); p(9, 11 + b, 6, 2, '#ffffff'); k(3, 17 - b, 2, '#4a4a58'); k(21, 17 + b, 2, '#4a4a58'); p(3, 14 - b, 1, 1, '#ffd24a'); p(21, 14 + b, 1, 1, '#ffd24a'); },
    boombot(p, k, f) { const b = f % 2; k(12, 11 + b, 6, '#4a4a58'); p(10, 3 + b, 4, 3, '#c83a2a'); p(12, 0 + b, 1, 3, f < 2 ? '#ffd24a' : '#ff5a1a'); p(8, 9 + b, 3, 3, '#ff5a3a'); p(13, 9 + b, 3, 3, '#ff5a3a'); p(6, 17, 3, 3, '#6a6a78'); p(15, 17, 3, 3, '#6a6a78'); },
    ragnaros(p, k, f) { for (let i = 0; i < 8; i++) p(i * 3, 13 + (i + f) % 3, 3, 8, i % 2 ? '#ff5a1a' : '#ffa82a'); p(5, 6, 14, 9, '#8a2a0a'); k(12, 6, 5, '#ff6a1a'); for (let i = 0; i < 5; i++) p(6 + i * 3, 1 - (i + f) % 2, 2, 4, '#ffd24a'); p(9, 5, 2, 2, '#ffffff'); p(13, 5, 2, 2, '#ffffff'); p(9, 9, 6, 2, '#ffe88a'); p(19, 2 + f % 2, 5, 6, '#6a6a78'); p(21, 8 + f % 2, 2, 9, '#ffa82a'); p(1, 8 - f % 2, 4, 6, '#ff5a1a'); },
    kelthuzad(p, k, f) { const b = f % 2; p(4, 11 + b, 16, 9, '#4a3a8a'); p(3, 10 + b, 5, 5, '#7a6ac8'); p(16, 10 + b, 5, 5, '#7a6ac8'); k(12, 7 + b, 5, '#e8e4d0'); p(9, 6 + b, 2, 3, '#1a2a6a'); p(13, 6 + b, 2, 3, '#1a2a6a'); p(9, 7 + b, 1, 1, '#6ae8ff'); p(13, 7 + b, 1, 1, '#6ae8ff'); p(10, 11 + b, 4, 2, '#c8c0a0'); p(5, 1 + b, 3, 5, '#7a6ac8'); p(16, 1 + b, 3, 5, '#7a6ac8'); for (let i = 0; i < 3; i++) p(3 + i * 8, 18 - (f + i) % 4 * 2, 1, 2, '#9ae8ff'); },
    ysera(p, k, f) { const b = f % 2; for (let i = 0; i < 7; i++) { p(0 + i, 4 + i + b, 1, 9 - i, '#3aa86a'); p(23 - i, 4 + i + b, 1, 9 - i, '#3aa86a'); } p(8, 7 + b, 8, 12, '#4ac87a'); k(12, 6 + b, 5, '#6ae89a'); p(5, 0 + b, 3, 5, '#ffd24a'); p(16, 0 + b, 3, 5, '#ffd24a'); p(9, 6 + b, 2, 1, D); p(13, 6 + b, 2, 1, D); p(10, 9 + b, 4, 2, '#3aa86a'); p(11, 12 + b, 2, 7, '#ffe88a'); p(3 + f * 5, 17 - f, 1, 1, '#ffffff'); },
    todesschwinge(p, k, f) { const b = f % 2; for (let i = 0; i < 8; i++) { p(0 + i, 2 + i + b, 1, 11 - i, '#3a1a1a'); p(23 - i, 2 + i + b, 1, 11 - i, '#3a1a1a'); } p(7, 8, 10, 12, '#2a1a22'); p(9, 11, 2, 8, '#ff5a1a'); p(13, 10, 2, 8, '#ffa82a'); p(7, 2 + b, 10, 8, '#3a2a32'); p(4, 0 + b, 4, 4, '#6a5a62'); p(16, 0 + b, 4, 4, '#6a5a62'); p(8, 5 + b, 3, 2, '#ffd24a'); p(13, 5 + b, 3, 2, '#ffd24a'); p(8, 9 + b, 8, 2, '#ff5a1a'); },
    soggoth(p, k, f) {
      const w = i => (i + f) % 4 < 2 ? 0 : 1;
      for (let i = 0; i < 5; i++) { p(1 + i * 5, 14 + w(i), 3, 6, '#2a6a4a'); p(1 + i * 5 + w(i), 17, 2, 3, '#4aa87a'); }
      k(12, 9, 8, '#3a8a5a'); k(10, 7, 4, '#5ab87a'); p(0, 3 + w(1), 3, 9, '#2a6a4a'); p(21, 2 + w(3), 3, 10, '#2a6a4a'); p(1, 1 + w(1), 3, 3, '#4aa87a'); p(20, 0 + w(3), 3, 3, '#4aa87a');
      p(7, 4, 4, 4, '#ffe06a'); p(9, 5, 1, 3, D); p(14, 3, 3, 3, '#ffe06a'); p(15, 3, 1, 3, D); p(12, 7, 2, 2, '#ffe06a');
      p(6, 11, 12, 4, '#1a1020'); for (let i = 0; i < 6; i++) p(7 + i * 2, i % 2 ? 13 : 11, 1, 2, '#f4f0d8');
    },
    yogg(p, k, f) { const w = i => (i + f) % 4 < 2 ? 0 : 1; k(12, 10, 9, '#6a4a2a'); for (let i = 0; i < 6; i++) p(i * 4 + w(i), 15 + w(i + 1), 2, 5, '#8a5a8a'); p(0, 2 + w(0), 2, 9, '#8a5a8a'); p(22, 1 + w(2), 2, 10, '#8a5a8a'); for (const [x, y] of [[5, 5], [10, 2], [15, 5], [3, 10], [18, 10]]) { p(x, y, 3, 3, '#ffd24a'); p(x + 1 + (f === 2 ? 1 : 0), y + 1, 1, 1, '#c81a1a'); } p(7, 10, 10, 7, '#2a0a1a'); for (let i = 0; i < 5; i++) { p(7 + i * 2, 10, 1, 2, '#fff0d0'); p(8 + i * 2, 15, 1, 2, '#fff0d0'); } p(10, 12, 4, 3, '#c83a5a'); },
    cthun(p, k, f) { const w = i => (i + f) % 4 < 2 ? 0 : 1; for (let i = 0; i < 7; i++) p(i * 3 + 1 + w(i), 13, 2, 7, i % 2 ? '#8a3a5a' : '#6a2a4a'); for (let i = 0; i < 5; i++) p(3 + i * 4, 0 + w(i), 2, 5, '#6a2a4a'); k(12, 9, 8, '#8a3a5a'); k(12, 9, 6, '#ffb03a'); k(12, 9, 4, '#ff5a1a'); p(11 + (f === 1 ? 1 : f === 3 ? -1 : 0), 5, 2, 9, D); p(7, 5, 2, 2, '#ffffff'); for (const x of [1, 21]) { p(x, 8 + w(x), 2, 2, '#ffe06a'); } },
    schleimi(p, k, f) { const b = f % 2; p(6, 11 + b, 12, 8 - b, '#8ad84a'); p(8, 9 + b, 8, 3, '#b8ff7a'); p(9, 13, 1, 2, D); p(14, 13, 1, 2, D); },
    welpe(p, k, f) { const b = f % 2; k(12, 11, 5, '#c84a3a'); p(3, 6 + b * 2, 6, 4, '#a83a2a'); p(15, 6 + b * 2, 6, 4, '#a83a2a'); k(16, 7, 3, '#e06a4a'); p(17, 6, 1, 1, D); p(19, 8, 2, 1, '#ffa82a'); },

    // ================= Auto-Schach: Einheiten =================
    garen(p, k, f) { held(p, f, { h: '#5a3a22', t: '#3a5ab8', a: '#c8ccdc' }); p(20, 0 + f % 2, 3, 15, '#e8ecf8'); p(19, 14 + f % 2, 5, 2, '#ffd24a'); p(5, 11 + f % 2, 14, 2, '#ffd24a'); },
    warwick(p, k, f) { const b = f % 2; p(4, 9 + b, 16, 11, '#4a5a7a'); p(6, 3 + b, 11, 8, '#5a6a8e'); p(6, 0 + b, 3, 4, '#4a5a7a'); p(14, 0 + b, 3, 4, '#4a5a7a'); p(14, 7 + b, 7, 4, '#5a6a8e'); p(15, 10 + b, 6, 1, '#ffffff'); p(9, 5 + b, 2, 2, '#ff4a3a'); p(14, 5 + b, 2, 2, '#ff4a3a'); p(1, 12 - b, 4, 6, '#8a8a9a'); p(6, 14 + b, 3, 4, '#5affa0'); },
    tristana(p, k, f) { held(p, f, { h: '#f4f0ff', s: '#8a7ac8', t: '#a85a2a', a: '#c8803a' }); const b = f % 2; p(4, 5 + b, 4, 2, '#8a7ac8'); p(16, 5 + b, 4, 2, '#8a7ac8'); p(8, 2 + b, 8, 2, '#8a5a32'); p(12, 14, 12, 5, '#5a5a68'); p(22, 13, 2, 7, '#c8a02a'); },
    darius(p, k, f) { held(p, f, { h: '#2a2a32', t: '#3a3a44', a: '#a82a2a' }); const b = f % 2; p(9, 9 + b, 6, 1, '#6a4a3a'); p(12, 2 + b, 2, 3, '#e8e8f0'); p(20, 3, 2, 17, '#5a4030'); p(17, 2 + b, 7, 6, '#b8bccc'); p(17, 2 + b, 1, 6, '#ffffff'); },
    ahri(p, k, f) { for (let i = 0; i < 5; i++) p(1 + i * 5, 6 + ((i + f) % 3), 3, 12, '#fff4fa'); held(p, f, { h: '#2a2030', t: '#c83a5a', a: '#f4f0f0', lang: true }); const b = f % 2; p(7, 0 + b, 3, 3, '#2a2030'); p(14, 0 + b, 3, 3, '#2a2030'); k(20, 5 + f % 3, 2, '#7ad8ff'); },
    zed(p, k, f) { held(p, f, { h: '#2a2a32', s: '#3a3a44', t: '#2a2a32', a: '#a82a3a', helm: '#5a5a68' }); const b = f % 2; p(9, 7 + b, 2, 1, '#ff3a3a'); p(13, 7 + b, 2, 1, '#ff3a3a'); p(1, 5 - b, 1, 10, '#e8e8f8'); p(3, 6 - b, 1, 8, '#e8e8f8'); p(22, 5 + b, 1, 10, '#e8e8f8'); p(20, 6 + b, 1, 8, '#e8e8f8'); },
    lulu(p, k, f) { held(p, f, { h: '#8a4ac8', s: '#c8a8e8', t: '#b83a8a', a: '#7a3ab8', lang: true }); const b = f % 2; for (let i = 0; i < 5; i++) p(6 + i, 3 - i + b, 12 - i * 2, 1, '#c83a5a'); p(14, -1 + b, 5, 2, '#c83a5a'); p(20, 4, 1, 15, '#8a5a32'); k(20, 3, 2, '#7affa8'); k(2, 6 + f % 3, 1, '#ffe06a'); },
    blitzcrank(p, k, f) { const b = f % 2; p(5, 6 + b, 14, 10, '#d8a83a'); k(12, 5 + b, 4, '#e8c05a'); p(9, 4 + b, 2, 2, '#9ae8ff'); p(13, 4 + b, 2, 2, '#9ae8ff'); p(9, 10 + b, 6, 4, '#3a3a44'); p(10, 11 + b, 4, 2, f % 2 ? '#6affff' : '#3ac8e8'); k(2, 12 - b, 3, '#a87a2a'); k(22, 10 + b, 3, '#a87a2a'); p(7, 16, 4, 4, '#8a6a2a'); p(13, 16, 4, 4, '#8a6a2a'); p(6, 0, 2, 4, '#6a6a78'); p(16, 0, 2, 4, '#6a6a78'); },
    veigar(p, k, f) { const b = f % 2; p(5, 11 + b, 14, 9, '#4a3a9a'); for (let i = 0; i < 7; i++) p(9 - i, 0 + i + b, 6 + i * 2, 1, '#3a2a7a'); p(3, 7 + b, 18, 2, '#c8a02a'); p(7, 9 + b, 10, 5, '#1a1020'); p(9, 10 + b, 2, 2, '#ffd24a'); p(13, 10 + b, 2, 2, '#ffd24a'); p(21, 3, 1, 16, '#6a4a32'); k(21, 3, 2, f < 2 ? '#c86aff' : '#f0c8ff'); },
    rengar(p, k, f) { const b = f % 2; k(12, 8 + b, 8, '#e8e0d0'); p(7, 4 + b, 10, 9, '#c8b8a0'); p(6, 1 + b, 3, 3, '#e8e0d0'); p(15, 1 + b, 3, 3, '#e8e0d0'); p(8, 6 + b, 2, 2, '#6ad8ff'); p(14, 6 + b, 2, 2, D); p(10, 9 + b, 4, 2, '#4a3a3a'); p(9, 11 + b, 1, 2, '#ffffff'); p(14, 11 + b, 1, 2, '#ffffff'); p(5, 15, 14, 5, '#7a4a2a'); p(21, 8 - b, 2, 9, '#d8d8e8'); },
    poppy(p, k, f) { held(p, f, { h: '#e8e8f4', s: '#7a9ad8', t: '#c8a02a', a: '#5a6ab8' }); const b = f % 2; p(4, 3 + b, 3, 8, '#e8e8f4'); p(17, 3 + b, 3, 8, '#e8e8f4'); p(0, 11, 6, 8, '#c8a02a'); p(2, 13, 2, 4, '#5a6ab8'); p(21, 5, 1, 14, '#8a5a32'); p(18, 1 + b, 6, 6, '#b8a05a'); },
    volibear(p, k, f) { const b = f % 2; k(12, 11 + b, 9, '#e0ecff'); p(5, 0 + b, 4, 4, '#c0d4f0'); p(15, 0 + b, 4, 4, '#c0d4f0'); p(7, 4 + b, 10, 8, '#f4f8ff'); auge(p, 8, 5 + b, '#6ad8ff'); auge(p, 14, 5 + b, '#6ad8ff'); p(10, 8 + b, 4, 2, '#3a4a6a'); p(9, 11 + b, 6, 2, D); p(4, 14 + b, 16, 2, '#6a7ab8'); if (f === 1) { p(2, 2, 1, 4, '#ffff9a'); p(3, 5, 1, 4, '#ffff9a'); } },
    gnar(p, k, f) { const b = f % 2; k(12, 11 + b, 6, '#e8823a'); p(3, 2 + b, 5, 6, '#e8823a'); p(16, 2 + b, 5, 6, '#e8823a'); p(5, 4 + b, 2, 4, '#ffd8b0'); p(17, 4 + b, 2, 4, '#ffd8b0'); p(8, 9 + b, 8, 6, '#ffe8c8'); auge(p, 8, 8 + b); auge(p, 14, 8 + b); p(10, 13 + b, 4, 1, D); p(9, 5 + b, 6, 3, '#f4f0d8'); p(19, 13 - f, 4, 2, '#c8a06a'); p(21, 11 - f, 2, 4, '#c8a06a'); },
    asol(p, k, f) { for (let i = 0; i < 9; i++) k(3 + i * 2, 13 + Math.round(Math.sin((i + f) * 0.9) * 4), 3, i % 2 ? '#3a4ac8' : '#5a7af0'); k(18, 7, 5, '#5a7af0'); p(15, 0, 6, 3, '#ffd24a'); p(17, -1 + 1, 2, 2, '#ffffff'); p(18, 6, 2, 2, '#ffe88a'); p(21, 8, 3, 2, '#7a9aff'); p(20, 11, 3, 1, '#ffffff'); k(4 + f, 3, 1, '#ffe06a'); k(9, 2 + f % 2, 1, '#ff9aff'); },
    chogath(p, k, f) { const b = f % 2; k(12, 10 + b, 8, '#6a3a8a'); p(2, 1 + b, 3, 8, '#8a5aa8'); p(19, 1 + b, 3, 8, '#8a5aa8'); auge(p, 7, 4 + b, '#ffe06a'); auge(p, 15, 4 + b, '#ffe06a'); p(6, 9 + b, 12, 7, '#3a0a2a'); for (let i = 0; i < 6; i++) { p(6 + i * 2, 9 + b, 1, 2, '#f4f0d8'); p(7 + i * 2, 14 + b, 1, 2, '#f4f0d8'); } p(0, 12 - b, 4, 7, '#8a5aa8'); p(20, 12 - b, 4, 7, '#8a5aa8'); },
    kayle(p, k, f) { for (let i = 0; i < 7; i++) { p(i, 2 + i - f % 2, 1, 12 - i, '#fff8e0'); p(23 - i, 2 + i - f % 2, 1, 12 - i, '#fff8e0'); } held(p, f, { h: '#e8c04a', t: '#e8c04a', a: '#ffffff', helm: '#ffd24a' }); p(21, 8, 2, 12, '#ff9a3a'); p(21, 7 - f % 2, 1, 2, '#ffe06a'); },
    kern(p, k, f) { for (let i = 0; i < 9; i++) p(12 - Math.min(i + 2, 11 - i), 1 + i * 2, Math.min(i + 2, 11 - i) * 2, 2, i % 2 ? '#7a4ac8' : '#a878f0'); k(12, 9, 3, '#ffd24a'); p(11 + (f % 2), 7, 2, 5, D); p(2, 4 + f, 3, 4, '#a878f0'); p(19, 10 - f, 3, 4, '#a878f0'); p(5, 18, 14, 2, '#3a2a5a'); },
    kobold(p, k, f) { const b = f % 2; k(6, 11 - b, 6, '#8a5c34'); p(3, 7 - b, 2, 2, '#ffd24a'); p(6, 4 - b, 3, 2, '#c8a06a'); p(10, 11 + b, 8, 7, '#3a7a5a'); p(10, 16 + b, 8, 1, '#ffd24a'); k(15, 7 + b, 5, '#a86ae8'); p(6, 4 + b, 4, 3, '#a86ae8'); p(20, 4 + b, 4, 3, '#a86ae8'); p(10, 1 + b, 10, 3, '#3a7a5a'); p(13, 0, 4, 2, '#3a7a5a'); auge(p, 13, 6 + b, '#fff06a'); auge(p, 17, 6 + b, '#fff06a'); p(13, 10 + b, 6, 2, D); p(14, 10 + b, 1, 1, '#ffffff'); p(17, 10 + b, 1, 1, '#ffffff'); p(10 + (f > 1 ? 1 : 0), 18, 3, 2, '#5a3a8a'); p(15 - (f > 1 ? 1 : 0), 18, 3, 2, '#5a3a8a'); },
    // Kreaturen-Runden
    vasall(p, k, f) { const b = f % 2; p(7, 10 + b, 10, 7, '#4a6ab8'); k(12, 7 + b, 5, '#6a5a9a'); p(6, 2 + b, 12, 4, '#3a4a8a'); p(9, 7 + b, 2, 2, '#ffe06a'); p(13, 7 + b, 2, 2, '#ffe06a'); p(8, 17, 3, 3, '#3a3a5a'); p(13, 17, 3, 3, '#3a3a5a'); p(19, 5 - b, 2, 11, '#c8c8d8'); },
    krug(p, k, f) { const b = f % 2; k(12, 11 + b, 8, '#8a7a6a'); p(5, 5 + b, 6, 4, '#a89a88'); p(14, 11 + b, 5, 5, '#6a5a4c'); p(8, 9 + b, 3, 2, '#6affc8'); p(14, 8 + b, 3, 2, '#6affc8'); p(1, 12, 4, 7, '#7a6a5a'); p(19, 12, 4, 7, '#7a6a5a'); p(9, 3 + b, 3, 2, '#5a9a4a'); },
    wolf(p, k, f) { const b = f % 2; p(3, 9 + b, 14, 6, '#5a5a78'); p(13, 5 + b, 8, 7, '#6a6a8a'); p(14, 2 + b, 2, 3, '#5a5a78'); p(18, 2 + b, 2, 3, '#5a5a78'); p(20, 8 + b, 4, 3, '#6a6a8a'); p(17, 7 + b, 2, 1, '#ffd24a'); p(20, 11 + b, 3, 1, '#ffffff'); p(0, 6 + b, 4, 4, '#4a4a68'); p(4 + b, 15, 2, 5, '#4a4a68'); p(13 - b, 15, 2, 5, '#4a4a68'); },
  };
  function schleim(p, f) { p(2, 14 + f % 2, 2, 5 - f % 2, '#8affa0'); }

  function bild(id, f = Math.floor(performance.now() / 220) % 4) {
    if (!Z[id]) return null;
    const ck = id + f;
    if (cache[ck]) return cache[ck];
    const c = document.createElement('canvas'); c.width = B; c.height = H;
    const g = c.getContext('2d');
    const p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const k = (cx, cy, r, col) => { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy + r * 0.6)); p(cx - w, cy + dy, w * 2 + 1, 1, col); } };
    Z[id](p, k, f);
    return (cache[ck] = c);
  }
  // Welt-Kontext: Bild mittig, Füße auf y
  function mal(g, id, x, y, { blick = 1, gross = 1, blitz = 0, alpha = 1 } = {}) {
    const img = bild(id); if (!img) return;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(blick < 0 ? -gross : gross, gross); g.globalAlpha *= alpha;
    if (blitz > 0) g.filter = 'brightness(2.4)';
    g.drawImage(img, -12, -20); g.restore();
  }
  return { bild, mal, gibt: id => !!Z[id], B, H, get alle() { return Object.keys(Z); } };
})();
window.Monster = Monster;
