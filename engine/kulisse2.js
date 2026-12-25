// =====================================================================
//  KULISSE 2 – Hintergründe und Deko für Kapitel 1 und 2
//  Gleiches Prinzip wie engine/kulisse.js (himmel / mitte / vorne / DekoExtra).
//  Welche Deko wo steht: data/details12.js
// =====================================================================
(() => {
  const { r, hash, kreis, verlauf, reihe, schrift, schein, seit, jetzt } = Kulisse.h;
  const VW = 384, VH = 208, BO = 176;            // BO = Bodenkante in den meisten Karten
  const zack = (g, x, y, b, h, c) => { for (let i = 0; i < h; i++) { const w = Math.max(1, b * (i + 1) / h); r(g, x - w / 2, y + i, w, 1, c); } };       // Spitze nach oben
  const zapfen = (g, x, y, b, h, c) => { for (let i = 0; i < h; i++) { const w = Math.max(1, b * (1 - i / h)); r(g, x - w / 2, y + i, w, 1, c); } };      // Spitze nach unten
  const rauch = (g, x, y, t, c = '190,200,235') => { for (let k = 0; k < 5; k++) { const p = (t * 0.22 + k / 5) % 1; r(g, x + Math.sin(t + k * 2) * 3 * p + p * 8, y - p * 26, 3 + p * 4, 3 + p * 2, `rgba(${c},${0.32 * (1 - p)})`); } };
  const flamme = (g, x, y, t, gross = 1) => { const f = Math.floor(t * 9 + x) % 3; r(g, x - 2 * gross, y - 5 * gross, 4 * gross, 5 * gross, '#ff7a2a'); r(g, x - gross + (f - 1), y - (8 + f) * gross, 2 * gross, 5 * gross, '#ffb03a'); r(g, x - gross, y - 3 * gross, 2 * gross, 3 * gross, '#fff0a0'); };

  // Kleiner Minion als Hintergrundfigur (Füße auf y)
  function minion(g, x, y, c, blick, schritt, waffe) {
    x = Math.round(x); y = Math.round(y);
    r(g, x - 3, y - 6, 6, 4, c); r(g, x - 2, y - 10, 5, 4, c); r(g, x - 3, y - 12, 7, 2, '#c8d0ea'); r(g, x + (blick > 0 ? 2 : -2), y - 9, 1, 1, '#fff6c0');
    r(g, x - 2 + schritt, y - 2, 2, 2, '#0c0a1c'); r(g, x + 1 - schritt, y - 2, 2, 2, '#0c0a1c');
    if (waffe) r(g, x + blick * 4, y - 9 - schritt, 1, 7, '#c8d0ea');
  }
  function haus(g, x, y, b, h, wand, dach, schnee, seed, t) {
    r(g, x, y - h, b, h, wand);
    const dh = Math.round(b * 0.42);
    for (let i = 0; i < dh; i++) { const w = (b + 8) * (i + 1) / dh; r(g, x + b / 2 - w / 2, y - h - dh + i, w, 1, i < dh * 0.62 ? schnee : dach); }
    r(g, x + b * 0.7, y - h - dh * 0.9, 5, dh * 0.6, dach); r(g, x + b * 0.7 - 1, y - h - dh * 0.9 - 1, 7, 2, schnee);
    rauch(g, x + b * 0.7 + 1, y - h - dh * 0.95, t + seed);
    for (let a = 0; a < Math.floor(b / 13); a++) for (let e = 0; e < Math.floor(h / 15); e++) {
      const an = hash(seed * 5 + a, e) % 4 > 0; r(g, x + 5 + a * 13, y - h + 5 + e * 14, 6, 7, an ? (hash(seed, a + e) % 5 ? '#ffce74' : '#ffe9ae') : wand === '#3a2c5e' ? '#241a44' : '#140f30');
      if (an) r(g, x + 7 + a * 13, y - h + 5 + e * 14, 1, 7, dach);
    }
  }

  // =================================================================
  //  ZUSÄTZLICHE EBENEN
  // =================================================================
  Object.assign(Kulisse.mitte, {
    // Kapitel 1, Basis: verschneites Weihnachtsdorf, Kirchturm, Schlitten am Himmel
    dorf(g, kam, t) {
      const sp = (t % 26) / 9;   // alle 26 Sekunden zieht ein Schlitten vorbei
      if (sp < 1) {
        const x = -90 + sp * 560, y = 62 - Math.sin(sp * 3.14) * 34;
        for (let k = 0; k < 4; k++) { const rx = x + 34 + k * 13, ry = y + Math.sin(t * 9 + k) * 1.6 - k; r(g, rx, ry, 8, 4, '#0a0820'); r(g, rx + 7, ry - 4, 3, 4, '#0a0820'); r(g, rx + 8, ry - 7, 1, 3, '#0a0820'); r(g, rx + 10, ry - 6, 1, 2, '#0a0820'); r(g, rx + 1, ry + 4, 1, 3, '#0a0820'); r(g, rx + 6, ry + 4, 1, 3, '#0a0820'); if (k === 3) r(g, rx + 10, ry - 3, 2, 2, '#ff4a3a'); }
        r(g, x + 24, y + 2, 60, 1, '#0a0820'); r(g, x, y - 2, 26, 9, '#0a0820'); r(g, x - 3, y - 7, 4, 9, '#0a0820'); r(g, x - 2, y + 9, 32, 1, '#0a0820'); r(g, x + 13, y - 10, 7, 9, '#a02838'); r(g, x + 13, y - 13, 6, 3, '#e8e8f4'); r(g, x + 1, y - 9, 11, 8, '#5a3a24');
        for (let k = 0; k < 18; k++) r(g, x - 6 - k * 5, y + 3 + Math.sin(t * 6 + k) * 3, 2, 1, `rgba(255,230,140,${0.8 * (1 - k / 18)})`);
      }
      reihe(kam, 0.24, 54, (x, i) => haus(g, x, 166, 34 + hash(i) % 12, 20 + hash(i, 1) % 16, '#271e4a', '#1c1538', '#7680b4', i, t));
      reihe(kam, 0.24, 430, (x, i) => {   // Kirche
        r(g, x + 60, 84, 22, 84, '#2c2252'); zack(g, x + 71, 46, 28, 38, '#8a94c8'); r(g, x + 70, 36, 2, 10, '#ffd24a'); r(g, x + 67, 39, 8, 2, '#ffd24a');
        kreis(g, x + 71, 98, 6, '#ffe9ae'); r(g, x + 71, 94, 1, 5, '#1c1538'); r(g, x + 71, 98, 4, 1, '#1c1538'); r(g, x + 67, 116, 8, 14, '#ffce74'); r(g, x + 70, 116, 1, 14, '#2c2252'); schein(g, x + 71, 98, 30, '255,220,140', 0.25);
      });
      reihe(kam, 0.5, 96, (x, i) => { if (hash(i, 9) % 4) haus(g, x + 6, 178, 54 + hash(i) % 16, 32 + hash(i, 2) % 18, '#3a2c5e', '#2a1f4a', '#a4aedc', i + 40, t); else { for (const [dx, h] of [[8, 46], [30, 60], [52, 42]]) { for (let e = 0; e < 3; e++) zack(g, x + dx, 176 - h + e * h * 0.24, 18 + e * 7, h * 0.42, e ? '#1f3a48' : '#a4aedc'); } } });
      reihe(kam, 0.62, 78, (x, i) => {   // Lichterkette zwischen Masten
        r(g, x, 112, 2, 66, '#150f2c'); r(g, x - 2, 110, 6, 3, '#a4aedc');
        for (let k = 1; k < 13; k++) { const y = 113 + Math.sin(k / 13 * Math.PI) * 15; r(g, x + k * 6, y, 2, 1, '#150f2c'); r(g, x + k * 6, y + 1, 2, 3, (Math.floor(t * 2.4) + k + i) % 4 ? ['#ff6a5a', '#ffd24a', '#6ae0ff', '#8aff8a'][k % 4] : '#3a3060'); }
      });
    },
    // Toplane: Festungsmauer, und auf dem Kamm prallen die Minion-Wellen aufeinander
    front(g, kam, t) {
      reihe(kam, 0.16, 92, (x, i) => {
        const blau = i < 3; r(g, x, 108, 92, 60, '#352a68'); for (let k = 0; k < 9; k++) r(g, x + k * 11, 103, 6, 6, '#352a68');
        for (let k = 0; k < 14; k++) r(g, x + hash(i, k) % 88, 112 + hash(i, k + 20) % 46, 5, 2, '#2a2056');
        r(g, x + 30, 76, 26, 92, '#40347a'); for (let k = 0; k < 4; k++) r(g, x + 28 + k * 8, 70, 5, 7, '#40347a'); r(g, x + 28, 69, 30, 1, '#8a94c8'); r(g, x + 40, 84, 5, 9, '#ffce74');
        r(g, x + 38, 96, 10, 24 + Math.sin(t * 2 + i) * 1.5, blau ? '#2f58b8' : '#a83040'); r(g, x + 41, 101, 4, 6, '#ffe08a');
        r(g, x, 103, 92, 1, '#8a94c8');
      });
      for (let x = 0; x < VW; x += 2) { const h = 8 + Math.sin((x + kam * 0.42) * 0.017) * 4; r(g, x, 152 - h, 2, h + 30, '#191238'); r(g, x, 152 - h, 2, 2, '#59629a'); }
      const oben = x => 152 - (8 + Math.sin((x + kam * 0.42) * 0.017) * 4);
      reihe(kam, 0.42, 250, (x, i) => {
        const p = (t / 9 + hash(i) % 10 / 10) % 1, mx = x + 125, kampf = p > 0.55;
        for (let k = 0; k < 5; k++) {
          const ab = kampf ? 7 + k * 11 + Math.max(0, Math.sin(t * 8 + k)) * 4 : 7 + k * 11 + (0.55 - p) * 170, st = Math.floor(t * 6 + k) % 2, tot = p > 0.62 + k * 0.07;
          for (const s of [-1, 1]) { const mxs = mx + s * ab; if (tot) { const q = (p - 0.62 - k * 0.07) * 8; if (q < 1) for (let m = 0; m < 4; m++) r(g, mxs + Math.cos(m * 1.6) * q * 8, oben(mxs) - 6 - q * 9, 2, 2, `rgba(220,226,255,${1 - q})`); } else minion(g, mxs, oben(mxs) + 1, s < 0 ? '#3a6ad0' : '#c03a4a', -s, st, k % 2); }
        }
        if (kampf && p < 0.95) for (let k = 0; k < 6; k++) { const q = (t * 3 + k * 0.4) % 1, w = k * 1.05 + t; r(g, mx + Math.cos(w) * q * 14, oben(mx) - 7 - q * 10 * Math.abs(Math.sin(w)), 2, 2, k % 2 ? '#ffe08a' : '#ffffff'); }
        if (i % 2 && !kampf) { const q = (t * 0.9) % 1; r(g, mx - 60 + q * 120, 118 - Math.sin(q * 3.14) * 26, 3, 3, '#ffb04a'); }   // Kanonenkugel
      });
      reihe(kam, 0.66, 66, (x, i) => { const h = 34 + hash(i) % 22; if (hash(i, 3) % 3) for (let e = 0; e < 3; e++) { zack(g, x + 20, 178 - h + e * h * 0.25, 13 + e * 6, h * 0.42, '#100b28'); r(g, x + 20 - 2 - e * 2, 178 - h + e * h * 0.25 + 3, 4 + e * 3, 1, '#59629a'); } });
    },
    // Jungle: Riesenbäume, Lichtstrahlen, Leuchtpilze, Glühwürmchen
    dschungel(g, kam, t) {
      for (let k = 0; k < 4; k++) { const x = 70 + k * 96 - (kam * 0.1) % 96; g.save(); g.translate(x, 0); g.rotate(0.32); g.fillStyle = `rgba(170,255,200,${0.035 + 0.02 * Math.sin(t * 0.7 + k * 2)})`; g.fillRect(-13, -20, 26 + k * 4, 250); g.restore(); }
      reihe(kam, 0.28, 62, (x, i) => { const b = 15 + hash(i) % 10; r(g, x, 0, b, 180, '#17352a'); r(g, x + 2, 0, 2, 180, '#24503c'); for (let k = 0; k < 4; k++) r(g, x - 3 - k * 2, 170 - 0 + k * 2, b + 6 + k * 4, 2, '#17352a'); r(g, x - 16, 30 + hash(i, 2) % 40, 18, 4, '#17352a'); kreis(g, x - 18, 30 + hash(i, 2) % 40, 9, '#1b4234'); });
      reihe(kam, 0.28, 46, (x, i) => kreis(g, x, 4 + hash(i, 5) % 8, 24, '#1b4234'));
      reihe(kam, 0.52, 118, (x, i) => {
        const b = 26 + hash(i) % 10; r(g, x, 0, b, 180, '#0f2a20'); r(g, x + 4, 0, 2, 180, '#1e4433'); r(g, x + 15, 20, 2, 160, '#1e4433');
        for (let k = 0; k < 6; k++) r(g, x - 4 - k * 2, 164 + k * 2, b + 8 + k * 4, 3, '#0f2a20');
        for (let k = 0; k < 3; k++) { const py = 104 + k * 19, s = k % 2 ? 1 : -1, px = s > 0 ? x + b : x - 10; r(g, px, py, 10, 3, '#5ae0b0'); r(g, px + 2, py - 2, 6, 2, '#9affd8'); schein(g, px + 5, py + 2, 18, '90,240,190', 0.2 + 0.08 * Math.sin(t * 2 + k + i)); }
        for (let k = 0; k < 14; k++) r(g, x + 60 + Math.sin(k * 0.3 + t * 0.7 + i) * (k * 0.35), k * 5, 2, 5, '#1c3f2c');       // Liane
        const auf = (t * 0.6 + hash(i) % 7) % 5 > 0.4; if (auf && hash(i, 6) % 2) { r(g, x + 74, 150, 3, 2, '#ffd24a'); r(g, x + 81, 150, 3, 2, '#ffd24a'); }   // Augen im Dunkeln
      });
      for (let i = 0; i < 16; i++) { const x = ((hash(i) % 420 + Math.sin(t * 0.5 + i) * 26 - kam * 0.5) % 420 + 420) % 420 - 18, y = 70 + hash(i, 1) % 92 + Math.sin(t * 0.9 + i * 2) * 9, a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i)); schein(g, x, y, 7, '200,255,120', 0.3 * a); r(g, x, y, 2, 2, `rgba(232,255,150,${a})`); }
    },
    // Botlane: zugefrorener Fluss, Brücke mit Laternen, Hütten am anderen Ufer
    fluss(g, kam, t) {
      reihe(kam, 0.2, 74, (x, i) => { if (hash(i, 4) % 3) haus(g, x + 8, 144, 26 + hash(i) % 10, 14 + hash(i, 1) % 8, '#271e4a', '#1c1538', '#7680b4', i + 9, t); else for (let k = 0; k < 3; k++) zack(g, x + 14 + k * 13, 116 + (k % 2) * 6, 14, 30, '#1b1640'); });
      r(g, 0, 142, VW, 38, '#1c3260'); r(g, 0, 142, VW, 1, '#8aa4e0');
      const mx = 310 - kam * 0.02; for (let k = 0; k < 9; k++) { const w = 26 - k * 1.6 + Math.sin(t * 2 + k) * 6; r(g, mx - w / 2, 145 + k * 3.4, w, 1, `rgba(244,240,216,${0.6 - k * 0.05})`); }   // Mond im Eis
      reihe(kam, 0.34, 34, (x, i) => { r(g, x, 147 + hash(i) % 22, 9 + hash(i, 2) % 14, 1, '#41609e'); r(g, x + 12, 146 + hash(i, 7) % 24, 5, 1, '#6d8cc8'); });
      reihe(kam, 0.34, 340, (x) => {   // Steinbrücke
        for (let k = 0; k < 130; k += 2) { const b = Math.sin(k / 130 * Math.PI) * 26; r(g, x + 40 + k, 142 - b, 2, 9, '#3a3266'); r(g, x + 40 + k, 139 - b, 2, 3, k % 10 < 6 ? '#51488a' : '#3a3266'); r(g, x + 40 + k, 138 - b, 2, 1, '#c4ccf0'); }
        r(g, x + 60, 132, 9, 22, '#322a5a'); r(g, x + 141, 132, 9, 22, '#322a5a');
        for (const k of [30, 65, 100]) { const b = Math.sin(k / 130 * Math.PI) * 26; r(g, x + 40 + k, 122 - b, 1, 17, '#150f2c'); r(g, x + 38 + k, 118 - b, 5, 5, '#ffe08a'); schein(g, x + 40 + k, 120 - b, 18, '255,215,120', 0.32); r(g, x + 38 + k, 160 + (k % 3), 5, 6, 'rgba(255,215,120,.22)'); }
      });
      const sk = ((t * 34) % 620) - 80 - (kam * 0.34) % 40;   // Schlittschuhläufer
      for (let k = 0; k < 3; k++) { const x = sk - k * 16, y = 160 + Math.sin(t * 2.4 + k) * 3; r(g, x - 2, y - 7, 4, 6, ['#d04a5a', '#3a8ad0', '#50a860'][k]); r(g, x - 1, y - 11, 3, 4, '#f0c8a8'); r(g, x - 2, y - 12, 4, 2, '#ffffff'); r(g, x - 3 + Math.sin(t * 5 + k) * 2, y - 1, 3, 2, '#0c0a1c'); r(g, x + 1, y - 1, 3, 2, '#0c0a1c'); r(g, x - 12, y + 1, 12, 1, 'rgba(220,235,255,.35)'); }
      reihe(kam, 0.7, 58, (x, i) => { for (let k = 0; k < 6; k++) { const b = Math.sin(t * 1.3 + i + k) * 1.4; r(g, x + k * 4 + b, 160 - hash(i, k) % 12, 1, 22, '#120d2e'); r(g, x + k * 4 - 1 + b, 156 - hash(i, k) % 12, 3, 5, '#4a3a2e'); } });   // Schilf
    },
    // Silber: Schneefestung mit Bannern und Raid-Portal
    zitadelle(g, kam, t) {
      const x0 = 210 - kam * 0.1;
      for (const [dx, h, b] of [[-96, 58, 26], [-62, 84, 20], [-34, 66, 30], [4, 112, 30], [42, 74, 28], [76, 92, 20], [104, 54, 28]]) {
        r(g, x0 + dx, 168 - h, b, h, '#4a5a78'); r(g, x0 + dx, 168 - h, 4, h, '#5e7092'); zack(g, x0 + dx + b / 2, 168 - h - b * 1.1, b + 6, b * 1.1, '#2c3a54'); zack(g, x0 + dx + b / 2, 168 - h - b * 1.1, b * 0.5, b * 0.5, '#e4ecf8');
        for (let k = 0; k < Math.floor(h / 18); k++) r(g, x0 + dx + b / 2 - 1, 174 - h + k * 17, 3, 7, hash(dx + 200, k) % 3 ? '#ffe6a0' : '#26324a');
        r(g, x0 + dx + b / 2, 168 - h - b * 1.1 - 7, 1, 8, '#c4d0e0'); r(g, x0 + dx + b / 2 + 1, 161 - h - b * 1.1 + Math.sin(t * 4 + dx) * 0.8, 7, 4, '#6a8ad8');
      }
      r(g, x0 - 104, 140, 244, 30, '#3c4a66'); for (let k = 0; k < 20; k++) r(g, x0 - 104 + k * 12.5, 135, 7, 6, '#3c4a66'); r(g, x0 - 104, 140, 244, 1, '#c4d0e0');
      for (let k = 0; k < 26; k++) { const w = t * 1.6 + k * 0.5, q = (k / 26 + t * 0.12) % 1; r(g, x0 + 20 + Math.cos(w) * 15 * q, 154 + Math.sin(w) * 13 * q, 2, 2, k % 2 ? '#c890ff' : '#8a5aff'); } schein(g, x0 + 20, 154, 32, '170,110,255', 0.4);   // Raid-Portal
      reihe(kam, 0.5, 106, (x, i) => {   // Säulen mit Raid-Bannern
        r(g, x, 82, 12, 100, '#26324a'); r(g, x + 2, 82, 2, 100, '#3a4a68'); r(g, x - 3, 78, 18, 5, '#c4d0e0'); r(g, x - 2, 172, 16, 6, '#1c2638');
        const w = Math.sin(t * 1.5 + i) * 1.5; r(g, x + 14, 88, 20, 1, '#8a98b0'); for (let k = 0; k < 34; k++) r(g, x + 15 + w * k / 34, 89 + k, 18, 1, i % 2 ? '#4a62a8' : '#8a4a68'); zapfen(g, x + 24 + w, 123, 18, 8, i % 2 ? '#4a62a8' : '#8a4a68'); schrift(g, ['RAID', 'PULL', 'TANK', 'LOOT'][hash(i) % 4], x + 25 + w, 100, '#ffe6a0');
      });
    },
    // Platin: Kristallnadeln und schwebende Inseln
    kristall(g, kam, t) {
      reihe(kam, 0.16, 150, (x, i) => {
        const y = 78 + hash(i) % 26 + Math.sin(t * 0.7 + i) * 4; r(g, x + 10, y, 74, 4, '#aef4e6'); for (let k = 0; k < 22; k++) r(g, x + 13 + k * 1.6, y + 4 + k, 68 - k * 3.2, 1, k % 4 ? '#14463f' : '#1c5a50');
        for (let e = 0; e < 3; e++) zack(g, x + 28 + e * 17, y - 18 - (e % 2) * 8, 10, 18 + (e % 2) * 8, '#1f6a60'); for (let k = 0; k < 7; k++) r(g, x + 66, y + 4 + ((k * 9 + t * 26) % 58), 3, 5, `rgba(190,255,244,${0.5 - k * 0.05})`);
      });
      reihe(kam, 0.42, 84, (x, i) => {
        for (const [dx, h, b] of [[0, 46 + hash(i) % 34, 14], [13, 30 + hash(i, 1) % 20, 11], [-12, 24 + hash(i, 2) % 18, 10]]) { const X = x + 40 + dx; zack(g, X, 176 - h, b, b, '#5ae0cc'); r(g, X - b / 2, 176 - h + b, b, h, '#1f7a6e'); r(g, X - b / 2, 176 - h + b, b * 0.35, h, '#3fb8a6'); r(g, X + b / 2 - 1, 176 - h + b, 1, h, '#0f4a42'); }
        schein(g, x + 40, 142, 40, '90,240,220', 0.16 + 0.08 * Math.sin(t * 1.5 + i)); const s = (t * 0.7 + hash(i) % 9) % 3; if (s < 0.5) { const q = Math.sin(s * 6.28); r(g, x + 36 - 4 * q, 136, 8 * q + 1, 1, '#ffffff'); r(g, x + 36, 136 - 4 * q, 1, 8 * q + 1, '#ffffff'); }
      });
    },
  });

  // =================================================================
  //  GANZE HIMMEL (Innenräume)
  // =================================================================
  Object.assign(Kulisse.himmel, {
    // Baron-Grube: Höhle mit Rippenbögen, leuchtenden Spalten und geklauten Geschenken
    hoehle(g, kam, t) {
      verlauf(g, ['#0c040e', '#260a24', '#4a1630']);
      const lx = 250 - kam * 0.1; g.save(); g.translate(lx, -10); g.rotate(0.12); g.fillStyle = 'rgba(200,170,255,.07)'; g.fillRect(-34, 0, 68, 230); g.fillRect(-18, 0, 36, 230); g.restore();
      reihe(kam, 0.12, 30, (x, i) => { zapfen(g, x, 0, 24, 26 + hash(i) % 44, '#1c0a1e'); zack(g, x + 14, 172 - hash(i, 3) % 40, 26, 60, '#1c0a1e'); });
      reihe(kam, 0.24, 70, (x, i) => {   // leuchtende Spalten
        for (let k = 0; k < 7; k++) { const y = 84 + k * 11; r(g, x + 20 + (hash(i, k) % 9), y, 2, 12, Math.sin(t * 2 + i + k) > -0.3 ? '#8aff5a' : '#4a9a3a'); } schein(g, x + 24, 122, 40, '120,255,90', 0.13 + 0.05 * Math.sin(t * 2 + i));
      });
      reihe(kam, 0.4, 150, (x, i) => {   // Rippen eines sehr alten Barons
        for (let k = 0; k < 4; k++) for (let s = 0; s < 34; s++) { const w = s / 34 * 2.5; r(g, x + 12 + k * 26 + Math.sin(w) * 13, 178 - s * 2.6 * (1 - k * 0.09), 5 - s * 0.09, 3, s > 27 ? '#8a7890' : '#5e4a68'); }
        r(g, x + 4, 172, 108, 6, '#5e4a68');
      });
      reihe(kam, 0.55, 126, (x, i) => {   // Berg aus geklauten Geschenken
        const f = ['#a83040', '#2f7a4a', '#3a58a8', '#8a4a9a', '#b8862a']; for (let e = 0; e < 4; e++) for (let k = 0; k < 6 - e; k++) { const px = x + e * 5 + k * 10, py = 170 - e * 9, c = f[hash(i * 9 + k, e) % 5]; r(g, px, py, 9, 9, c); r(g, px + 4, py, 1, 9, '#e8c860'); r(g, px, py + 3, 9, 1, '#e8c860'); }
        const s = (t + i) % 2.4; if (s < 0.4) r(g, x + 22, 140 - s * 8, 2, 2, '#fff6c0');
      });
      reihe(kam, 0.7, 44, (x, i) => zapfen(g, x + 8, 0, 16, 10 + hash(i, 5) % 26, '#0c040e'));
      for (let i = 0; i < 5; i++) { const x = ((t * (24 + i * 5) + i * 90 - kam * 0.3) % 460 + 460) % 460 - 30, y = 40 + i * 13 + Math.sin(t * 3 + i) * 8, f = Math.floor(t * 11 + i) % 2 ? 2 : -2; r(g, x - 5, y - f, 4, 2, '#080208'); r(g, x - 1, y, 3, 3, '#080208'); r(g, x + 2, y - f, 4, 2, '#080208'); }
    },
    // Eisen: Die Elo-Hölle ist eine Gießerei
    hoelle(g, kam, t) {
      verlauf(g, ['#0a080e', '#2a1414', '#7a2c14']);
      const gl = 0.16 + 0.05 * Math.sin(t * 1.7); schein(g, 190, 190, 190, '255,110,40', gl);
      reihe(kam, 0.12, 80, (x, i) => {
        const h = 56 + hash(i) % 40; r(g, x, 176 - h, 60, h, '#1c1214'); for (let k = 0; k < 4; k++) for (let s = 0; s < 8; s++) r(g, x + k * 15 + s * 1.9, 168 - h + s, 2, 9, '#1c1214');
        for (const dx of [10, 42]) { r(g, x + dx, 124 - h, 9, 54, '#1c1214'); r(g, x + dx - 1, 122 - h, 11, 3, '#3a2220'); if (hash(i, dx) % 3) { flamme(g, x + dx + 4, 122 - h, t, 1.5); schein(g, x + dx + 4, 116 - h, 24, '255,130,50', 0.3); } else rauch(g, x + dx + 3, 122 - h, t + i, '120,100,100'); }
        for (let k = 0; k < 5; k++) if (hash(i, k + 5) % 3) r(g, x + 6 + k * 11, 192 - h, 6, 8, Math.sin(t * 7 + k + i) > -0.6 ? '#ff8a3a' : '#a04a20');
      });
      reihe(kam, 0.3, 230, (x, i) => {   // Gießkelle mit glühendem Eisen
        r(g, x + 20, 0, 3, 74, '#2c2024'); r(g, x + 66, 0, 3, 74, '#2c2024'); r(g, x + 12, 72, 66, 26, '#38282a'); r(g, x + 16, 98, 58, 6, '#2c2024'); r(g, x + 12, 70, 66, 4, '#ffb04a');
        const f = (t * 0.25 + i * 0.4) % 1 < 0.6; if (f) { for (let k = 0; k < 14; k++) r(g, x + 74 + Math.min(8, k * 1.4), 74 + k * 7.4, 5, 8, (k + Math.floor(t * 12)) % 3 ? '#ff9a3a' : '#ffe08a'); schein(g, x + 82, 172, 34, '255,150,60', 0.5); for (let k = 0; k < 6; k++) { const q = (t * 2 + k / 6) % 1; r(g, x + 82 + Math.cos(k * 1.1) * q * 22, 172 - Math.sin(q * 3.14) * 16, 2, 2, '#ffd27a'); } }
      });
      reihe(kam, 0.42, 128, (x, i) => {   // drehende Zahnräder und Ketten
        const cx = x + 40, cy = 148, w = t * (i % 2 ? 0.6 : -0.6); kreis(g, cx, cy, 20, '#241a1e'); for (let k = 0; k < 9; k++) { const a = w + k * 0.698; r(g, cx + Math.cos(a) * 22 - 3, cy + Math.sin(a) * 22 - 3, 7, 7, '#241a1e'); } kreis(g, cx, cy, 13, '#38282c'); kreis(g, cx, cy, 5, '#120c0e');
        for (let k = 0; k < 15; k++) r(g, x + 96 + Math.sin(t * 0.9 + i) * k * 0.7, k * 7, k % 2 ? 2 : 5, 6, '#2c2226');
      });
      for (let i = 0; i < 20; i++) { const p = (t * (0.09 + (i % 5) * 0.02) + i / 20) % 1; r(g, ((hash(i) % 400 - kam * 0.4 + Math.sin(t + i) * 10) % 400 + 400) % 400 - 8, 186 - p * 180, 1 + i % 2, 1 + i % 2, `rgba(255,${140 + i * 4},60,${1 - p})`); }
    },
    // Bronze: Techno-Bunker mit LED-Wand, Lasern und tanzender Menge
    bunker(g, kam, t) {
      r(g, 0, 0, VW, VH, '#100c18'); const bt = t * 2.3, beat = Math.pow(1 - bt % 1, 3);
      reihe(kam, 0.3, 64, (x, i) => { r(g, x, 0, 63, 176, i % 2 ? '#1a1524' : '#1d1829'); r(g, x, 0, 1, 176, '#0a0710'); r(g, x, 58, 64, 1, '#0a0710'); r(g, x, 118, 64, 1, '#0a0710'); for (const [a, b] of [[5, 5], [57, 5], [5, 52], [57, 52], [5, 112], [57, 112]]) r(g, x + a, b, 2, 2, '#2c2440'); });
      reihe(kam, 0.3, 300, (x, i) => {   // LED-Wand
        r(g, x + 38, 34, 148, 76, '#07050c'); for (let a = 0; a < 18; a++) { const h = Math.floor((0.35 + 0.65 * Math.abs(Math.sin(t * (2 + a % 4) + a * 1.7))) * 9 * (0.55 + 0.45 * beat)) + 1; for (let b = 0; b < h; b++) r(g, x + 43 + a * 8, 102 - b * 7, 6, 5, b > 6 ? '#ff3aa0' : b > 3 ? '#a04aff' : '#3ac8ff'); }
        schein(g, x + 112, 90, 90, '180,70,255', 0.1 + 0.12 * beat); schrift(g, ['UNTS UNTS', 'QUEUE 47 MIN', 'NO FLAME'][hash(i) % 3], x + 112, 22, beat > 0.35 ? '#ffffff' : '#ff5ab4', 2);
      });
      reihe(kam, 0.45, 210, (x, i) => { r(g, x, 10, 210, 7, '#2a2434'); r(g, x, 10, 210, 1, '#453a5a'); r(g, x + 60, 6, 6, 15, '#352c48'); r(g, x + 150, 0, 9, 90, '#221c2e'); r(g, x + 152, 0, 2, 90, '#3a3050'); rauch(g, x + 154, 96, t * 2 + i, '160,140,200'); });
      for (let i = 0; i < 6; i++) { const a = Math.sin(t * (0.8 + i * 0.21) + i * 1.3) * 0.75, x0 = 32 + i * 64 - (kam * 0.2) % 64; g.save(); g.translate(x0, 14); g.rotate(a); g.fillStyle = ['rgba(255,60,170,', 'rgba(70,210,255,', 'rgba(130,255,120,'][i % 3] + (0.16 + 0.25 * beat) + ')'; g.fillRect(-1, 0, 2, 230); g.restore(); }
      for (let e = 0; e < 2; e++) reihe(kam, 0.4 + e * 0.2, 13, (x, i) => {   // tanzende Menge
        const hop = Math.max(0, Math.sin(bt * 3.14 + hash(i, e) % 3)) * 5, y = 152 + e * 13 - hop, c = e ? '#08060e' : '#171022', s = hash(i, e + 4) % 5; r(g, x, y, 8, 40, c); r(g, x + 1, y - 7, 6, 7, c); if (s === 0) r(g, x - 2, y - 13, 2, 15, c); if (s < 2) r(g, x + 8, y - 13, 2, 15, c); if (s === 1) r(g, x + 7, y - 15, 3, 3, beat > 0.3 ? '#aaff6a' : '#5a9a3a');
      });
      if (Math.floor(bt) % 8 === 0 && beat > 0.5) r(g, 0, 0, VW, VH, 'rgba(255,255,255,.06)');
    },
    // Gold: Schatzhalle mit Säulen, Kuppelfenstern und Münzbergen
    halle(g, kam, t) {
      verlauf(g, ['#2a1808', '#5e3c12', '#a8701e']);
      reihe(kam, 0.14, 104, (x, i) => {   // Fenster mit Abendlicht
        kreis(g, x + 52, 54, 23, '#3a240c'); r(g, x + 29, 54, 46, 66, '#3a240c'); kreis(g, x + 52, 54, 19, '#ffd880'); r(g, x + 33, 54, 38, 62, '#ffc860'); r(g, x + 33, 84, 38, 32, '#ffab48'); r(g, x + 51, 34, 2, 84, '#3a240c'); r(g, x + 33, 66, 38, 2, '#3a240c'); r(g, x + 33, 92, 38, 2, '#3a240c');
        g.save(); g.translate(x + 52, 80); g.rotate(0.5); g.fillStyle = 'rgba(255,220,130,.09)'; g.fillRect(-18, 0, 40, 180); g.restore();
      });
      reihe(kam, 0.3, 90, (x, i) => {   // Säulen
        r(g, x, 0, 20, 178, '#7a5218'); r(g, x + 2, 0, 3, 178, '#a87428'); r(g, x + 9, 0, 2, 178, '#5a3a10'); r(g, x + 15, 0, 3, 178, '#5a3a10'); r(g, x - 4, 22, 28, 6, '#d8a030'); r(g, x - 2, 28, 24, 3, '#a87428'); r(g, x - 5, 164, 30, 14, '#a87428'); r(g, x - 5, 164, 30, 2, '#ffd24a'); if (i % 2) { schrift(g, '50', x + 10, 74, '#ffe08a'); schrift(g, 'PROZENT', x + 10, 82, '#5a3a10'); }
      });
      reihe(kam, 0.5, 118, (x, i) => {   // Münzberge
        const h = 20 + hash(i) % 20; for (let k = 0; k < h; k++) { const w = 78 * Math.sqrt((k + 1) / h); r(g, x + 50 - w / 2, 178 - h + k, w, 1, k % 3 ? '#c88a20' : '#e8b030'); }
        for (let k = 0; k < 14; k++) { const px = x + 20 + hash(i, k) % 60, q = Math.abs(px - x - 50) / 39; r(g, px, 178 - h * (1 - q * q) + 3 + hash(i, k + 30) % 6, 3, 2, '#ffe68a'); }
        r(g, x + 44, 166 - h, 10, 14, '#d8a030'); r(g, x + 41, 164 - h, 16, 4, '#ffd24a'); r(g, x + 46, 180 - h, 6, 2, '#a87428'); const s = (t * 0.8 + hash(i) % 5) % 2.2; if (s < 0.5) { const q = Math.sin(s * 6.28) * 5; r(g, x + 48 - q, 164 - h, q * 2 + 1, 1, '#fff'); r(g, x + 48, 164 - h - q, 1, q * 2 + 1, '#fff'); }
      });
    },
    // Diamant: ausverkauftes Finalstadion
    stadion(g, kam, t) {
      verlauf(g, ['#03050f', '#0a1434', '#1a2a6a']);
      for (let e = 0; e < 7; e++) {   // Ränge, die Lichter laufen als Welle durch
        const y = 66 + e * 13; r(g, 0, y, VW, 13, e % 2 ? '#0c1436' : '#0a102c'); r(g, 0, y, VW, 1, '#1c2a62');
        reihe(kam, 0.1 + e * 0.02, 7, (x, i) => { const w = Math.max(0, Math.sin(i * 0.09 - t * 2.2 + e * 0.4)), hop = w * 3, z = hash(i, e); if (z % 5) { r(g, x + 1, y + 6 - hop, 4, 7, '#060a1c'); r(g, x + 2, y + 3 - hop, 3, 3, '#060a1c'); } if (z % 4 === 0 && (w > 0.4 || (t * 2 + z % 9) % 3 < 0.3)) r(g, x + 5, y + 1 - hop, 2, 2, z % 3 ? '#cfe8ff' : '#ffe6a0'); });
      }
      const sx = 192 - kam * 0.14; r(g, sx - 64, 8, 128, 50, '#04060e'); r(g, sx - 61, 11, 122, 44, '#122a6e'); r(g, sx - 61, 11, 122, 44, `rgba(120,190,255,${0.1 + 0.06 * Math.sin(t * 5)})`);
      const wort = ['SAISONFINALE', 'DIFF DIFF DIFF', 'WER INTET HEUTE', 'NUDELFUESSLER'][Math.floor(t / 3.5) % 4]; schrift(g, wort, sx, 19, '#ffffff', wort.length > 13 ? 1 : 2); r(g, sx - 50, 38, 100, 5, '#0a1434'); r(g, sx - 50, 38, 50 + Math.sin(t * 0.7) * 26, 5, '#4aa8ff'); schrift(g, 'HYPE', sx, 47, '#ffe08a');
      for (const s of [-1, 1]) r(g, sx + s * 56 - 1, 0, 2, 8, '#2a3a7a');
      for (let i = 0; i < 6; i++) { const a = Math.sin(t * (0.5 + i * 0.13) + i * 1.9) * 0.62, x0 = 20 + i * 70 - (kam * 0.12) % 70; g.save(); g.translate(x0, -4); g.rotate(a); g.fillStyle = i % 2 ? 'rgba(130,200,255,.09)' : 'rgba(255,240,190,.08)'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(26, 230); g.lineTo(-26, 230); g.fill(); g.restore(); r(g, x0 - 5, 0, 10, 4, '#cfe8ff'); }
      r(g, 0, 157, VW, 20, '#070b20'); reihe(kam, 0.5, 96, (x, i) => { r(g, x, 160, 92, 12, '#0f2260'); schrift(g, ['DECAAAAFF', 'NUDEL TV', 'TIMO COACHING', 'KNOEDEL AG'][((i % 4) + 4) % 4], x + 46, 164, ['#ffd24a', '#8ae8ff', '#ff9ad0', '#a8ff9a'][((i % 4) + 4) % 4]); });   // Werbebanden
    },
  });

  // =================================================================
  //  VORDERGRUND
  // =================================================================
  Object.assign(Kulisse.vorne, {
    aeste(g, kam, t) { reihe(kam, 1.3, 460, (x, i) => { const w = Math.sin(t * 0.9 + i) * 2; for (let k = 0; k < 9; k++) { r(g, x + 180 + k * 9, -2, 10, 5 + hash(i, k) % 5, '#07120d'); zapfen(g, x + 184 + k * 9 + w, 2, 8, 12 + hash(i, k + 9) % 10, '#07120d'); } }); },
    zweige(g, kam, t) { reihe(kam, 1.3, 520, (x, i) => { const w = Math.sin(t * 0.8 + i) * 1.5; for (let k = 0; k < 11; k++) { zapfen(g, x + 200 + k * 7 + w, -2, 9, 9 + hash(i, k) % 8, '#12312a'); r(g, x + 197 + k * 7, -1, 7, 2, '#dfe9ff'); } kreis(g, x + 222 + w, 14, 3, '#d02a3a'); kreis(g, x + 252 + w, 12, 3, '#e8b030'); r(g, x + 221 + w, 12, 1, 1, '#ffffff'); }); },
    glut(g, kam, t) { g.fillStyle = `rgba(255,110,40,${0.035 + 0.02 * Math.sin(t * 5) * Math.sin(t * 1.9)})`; g.fillRect(0, 0, VW, VH); },
    nebel(g, kam, t) { for (let i = 0; i < 7; i++) { const x = ((i * 77 + t * 11 - kam * 1.1) % 520 + 520) % 520 - 80; r(g, x, 162 + (i * 7) % 14, 80, 6, 'rgba(210,190,255,.07)'); r(g, x + 12, 158 + (i * 7) % 14, 50, 13, 'rgba(210,190,255,.06)'); } },
  });

  // =================================================================
  //  DEKO-OBJEKTE (x = Mitte, y = Boden)
  // =================================================================
  const laterne = (g, x, y) => { r(g, x - 2, y, 5, 6, '#ffe08a'); r(g, x - 3, y - 1, 7, 1, '#2a2a36'); r(g, x - 3, y + 6, 7, 1, '#2a2a36'); schein(g, x, y + 3, 20, '255,215,120', 0.32); };
  window.DekoExtra = Object.assign(window.DekoExtra || {}, {
    // Der Busch: Wer drinsteht, wird halb unsichtbar (siehe Welt.imBusch)
    busch(g, x, y, e) {
      const t = jetzt(), nah = Math.abs(Welt.spieler.x - x) < 24 && Math.abs(Welt.spieler.y - y) < 12, st = nah && Math.abs(Welt.spieler.vx) > 10 ? 3 : 1, c = e.farbe || ['#1d4a36', '#2c6a4a', '#46906a'];
      for (let k = 0; k < 17; k++) { const w = Math.sin(t * (1.6 + st) + k * 0.8 + x) * st, h = 14 + hash(k, Math.round(x)) % 12; for (let s = 0; s < h; s++) r(g, x - 25 + k * 3.1 + w * s / h, y - s, 3 - s / h * 2, 1, s > h - 4 ? c[2] : k % 3 ? c[1] : c[0]); if (e.schnee !== false && k % 4 === 1) r(g, x - 25 + k * 3.1 + w, y - h, 2, 2, '#dfe9ff'); }
    },
    tannenwald(g, x, y, e) { for (const [dx, h] of [[-13, 40], [12, 50], [0, 32]]) { r(g, x + dx - 1, y - 6, 3, 6, '#4a3020'); for (let s = 0; s < 3; s++) { zack(g, x + dx, y - h + s * h * 0.24, 13 + s * 6, h * 0.42, ['#28583f', '#21493a', '#1a3c32'][s]); r(g, x + dx - 3 - s * 3, y - h + s * h * 0.24 + h * 0.4, 7 + s * 6, 1, '#cfdcf4'); } zack(g, x + dx, y - h, 5, 6, '#eef4ff'); } },
    fachwerk(g, x, y, e) {
      const t = jetzt(), w = ['#e8d8bc', '#d8b8a0', '#c8d0b8'][(e.idx || 0) % 3]; r(g, x - 30, y - 50, 60, 50, w); for (const k of [-30, -11, 8, 27]) r(g, x + k, y - 50, 3, 50, '#5a3828'); r(g, x - 30, y - 27, 60, 3, '#5a3828'); for (let k = 0; k < 16; k++) { r(g, x - 27 + k, y - 27 - k * 1.3, 2, 2, '#5a3828'); r(g, x + 26 - k, y - 27 - k * 1.3, 2, 2, '#5a3828'); }
      for (let i = 0; i < 24; i++) { const b = 74 * (i + 3) / 26; r(g, x - b / 2, y - 74 + i, b, 1, i < 17 ? '#eef4ff' : '#7a3a30'); } for (let k = 0; k < 9; k++) r(g, x - 35 + k * 8.4, y - 50, 2, 3 + hash(k) % 5, '#dff0ff'); r(g, x + 13, y - 82, 8, 16, '#7a4a3a'); r(g, x + 12, y - 84, 10, 3, '#eef4ff'); rauch(g, x + 16, y - 86, t);
      r(g, x - 22, y - 44, 9, 11, '#ffd880'); r(g, x + 14, y - 44, 9, 11, '#ffd880'); r(g, x - 18, y - 44, 1, 11, '#5a3828'); r(g, x + 18, y - 44, 1, 11, '#5a3828'); schein(g, x, y - 34, 40, '255,200,110', 0.14); r(g, x - 6, y - 23, 12, 23, '#7a3a30'); kreis(g, x, y - 17, 4, '#2f7a46'); kreis(g, x, y - 17, 2, '#7a3a30'); r(g, x - 1, y - 14, 3, 2, '#ff4a4a');
      for (let k = 0; k < 11; k++) r(g, x - 32 + k * 6.3, y - 48 + (k % 2), 2, 2, Math.floor(t * 2 + k) % 3 ? ['#ffd24a', '#ff6a5a', '#6ae0ff'][k % 3] : '#4a3a4a');
    },
    gluehwein(g, x, y) { const t = jetzt(); r(g, x - 20, y - 16, 40, 16, '#6e4226'); for (let k = 0; k < 5; k++) r(g, x - 20 + k * 8, y - 16, 1, 16, '#4e2e1a'); r(g, x - 23, y - 18, 46, 3, '#9a6a3a'); r(g, x - 21, y - 44, 2, 28, '#4e2e1a'); r(g, x + 19, y - 44, 2, 28, '#4e2e1a'); for (let i = 0; i < 10; i++) r(g, x - 14 - i, y - 54 + i, 28 + i * 2, 1, i < 6 ? '#eef4ff' : '#a83040'); r(g, x - 12, y - 28, 18, 10, '#c87a3a'); r(g, x - 14, y - 29, 22, 2, '#e8a058'); for (let k = 0; k < 4; k++) { const p = (t * 0.6 + k / 4) % 1; r(g, x - 8 + k * 4 + Math.sin(t * 2 + k) * 2, y - 31 - p * 16, 2, 3, `rgba(255,235,235,${0.5 * (1 - p)})`); } r(g, x + 10, y - 22, 4, 4, '#d02a3a'); r(g, x + 15, y - 22, 4, 4, '#3a6ad0'); laterne(g, x - 16, y - 40); Kulisse.schrift(g, 'GLUEHWEIN', x, y - 11, '#ffd24a'); },
    schlitten(g, x, y, e) { const s = seit(e) < 2 ? Math.sin(seit(e) * 20) : 0; r(g, x - 18 + s, y - 2, 36, 2, '#c8a040'); r(g, x + 16 + s, y - 7, 2, 6, '#c8a040'); r(g, x - 14 + s, y - 7, 2, 5, '#c8a040'); r(g, x + 8 + s, y - 7, 2, 5, '#c8a040'); r(g, x - 18 + s, y - 14, 32, 8, '#a83040'); r(g, x - 20 + s, y - 20, 5, 13, '#a83040'); r(g, x - 18 + s, y - 14, 32, 1, '#ffd24a'); r(g, x - 12 + s, y - 22, 9, 8, '#2f8a4a'); r(g, x - 8 + s, y - 22, 1, 8, '#ffd24a'); r(g, x - 1 + s, y - 20, 11, 6, '#3a5ab8'); r(g, x + 4 + s, y - 20, 1, 6, '#ffd24a'); },
    holzstapel(g, x, y) { for (let e = 0; e < 3; e++) for (let k = 0; k < 4 - e; k++) { kreis(g, x - 14 + e * 5 + k * 10, y - 5 - e * 8, 5, '#6a4628'); kreis(g, x - 14 + e * 5 + k * 10, y - 5 - e * 8, 3, '#b8844e'); } r(g, x - 9, y - 28, 20, 3, '#eef4ff'); },
    banner(g, x, y, e) { const t = jetzt(), c = e.team === 'rot' ? ['#a83040', '#d04a5a'] : ['#2f58b8', '#4a7ae0']; r(g, x - 1, y - 58, 3, 58, '#4a3a34'); r(g, x - 2, y - 61, 5, 4, '#ffd24a'); for (let k = 0; k < 24; k++) { const w = Math.sin(t * 4 - k * 0.3 + x) * k * 0.09; r(g, x + 2 + k, y - 56 + w, 1, 20 - Math.max(0, k - 16) * 1.2, k % 8 < 4 ? c[0] : c[1]); } r(g, x + 8, y - 51, 6, 7, '#ffe08a'); },
    ruinenmauer(g, x, y) { for (let e = 0; e < 5; e++) for (let k = 0; k < 6; k++) { if (e * 1.2 + hash(k, Math.round(x)) % 3 > 4.4) continue; r(g, x - 30 + k * 10 + (e % 2) * 4, y - 7 - e * 7, 9, 6, (k + e) % 3 ? '#5a5a78' : '#6c6c8c'); } r(g, x - 28, y - 1, 60, 1, '#eef4ff'); for (let k = 0; k < 4; k++) r(g, x - 28 + k * 15, y - 9, 6, 2, '#eef4ff'); },
    kanone(g, x, y, e) { const t = jetzt(), p = (t * 0.33 + (e.idx || 0) * 0.3) % 1, rs = p < 0.08 ? 3 : 0; kreis(g, x - 6, y - 5, 5, '#4a3020'); kreis(g, x - 6, y - 5, 2, '#8a6a4a'); for (let k = 0; k < 18; k++) r(g, x - 10 + k - rs, y - 11 - k * 0.5, 2, 8, '#3a3a4c'); r(g, x + 7 - rs, y - 21, 4, 10, '#54546a'); if (p < 0.3) { const q = p / 0.3; for (let k = 0; k < 6; k++) r(g, x + 12 + q * 18 + k * 3, y - 18 - q * 10 + Math.sin(k * 2) * 5, 4, 4, `rgba(230,230,245,${0.6 * (1 - q)})`); if (p < 0.05) schein(g, x + 14, y - 18, 22, '255,200,90', 0.8); } },
    eisloch(g, x, y, e) { const t = jetzt(), z = seit(e) < 3 ? Math.sin(seit(e) * 25) * 2 : Math.sin(t * 0.8); r(g, x + 6, y - 2, 20, 3, '#1c3a70'); r(g, x + 8, y - 2, 12, 1, '#6aa0e0'); r(g, x - 16, y - 7, 12, 7, '#7a5230'); minion(g, x - 9, y - 7, '#5a8ad8', 1, 0); r(g, x - 11, y - 21, 6, 3, '#d02a3a'); for (let k = 0; k < 20; k++) r(g, x - 4 + k, y - 13 - k * 0.55 + (k > 14 ? z * (k - 14) / 6 : 0), 2, 1, '#a88050'); r(g, x + 16, y - 24 + z, 1, 22 - z, '#cfd8f0'); r(g, x + 15, y - 4 + z, 3, 2, '#ff4a4a'); r(g, x - 26, y - 8, 8, 8, '#8a98b8'); },
    pilze(g, x, y, e) { const t = jetzt(); for (const [dx, h, b, c] of [[-10, 14, 14, '#8a5ae0'], [4, 22, 18, '#4ac8b0'], [16, 10, 11, '#d05a9a']]) { r(g, x + dx - 2, y - h, 4, h, '#cfc8d8'); for (let k = 0; k < 6; k++) r(g, x + dx - b / 2 * (k + 2) / 7, y - h - 6 + k, b * (k + 2) / 7, 1, c); r(g, x + dx - 3, y - h - 3, 2, 2, '#ffffff'); r(g, x + dx + 3, y - h - 2, 1, 1, '#ffffff'); schein(g, x + dx, y - h, 20, '120,230,220', 0.12 + 0.07 * Math.sin(t * 2 + dx)); } },
    farn(g, x, y) { const t = jetzt(); for (let k = -4; k <= 4; k++) for (let s = 0; s < 13; s++) { const w = Math.sin(t * 1.3 + k + x) * s * 0.07; r(g, x + k * s * 0.36 + w, y - s * 1.7 + Math.abs(k) * s * 0.13, 2, 2, s % 2 ? '#2c6a3c' : '#3f8a50'); } },
    baumstumpf(g, x, y) { r(g, x - 13, y - 14, 26, 14, '#4a3222'); r(g, x - 16, y - 4, 32, 4, '#4a3222'); r(g, x - 12, y - 17, 24, 5, '#a87a4c'); r(g, x - 8, y - 16, 16, 3, '#8a5e38'); r(g, x - 3, y - 15, 6, 1, '#5a3c24'); r(g, x - 9, y - 11, 1, 9, '#34221a'); r(g, x + 5, y - 11, 1, 9, '#34221a'); r(g, x - 13, y - 18, 9, 2, '#eef4ff'); },
    drachennest(g, x, y, e) { const t = jetzt(), w = seit(e) < 3 ? Math.sin(seit(e) * 30) * 2 : Math.sin(t * 2) > 0.95 ? Math.sin(t * 40) : 0; for (let k = 0; k < 16; k++) r(g, x - 22 + k * 2.8, y - 4 - hash(k) % 5, 7, 2, k % 2 ? '#6a4a2c' : '#8a6238'); r(g, x - 20, y - 4, 42, 4, '#5a3e24'); for (let k = 0; k < 20; k++) { const b = Math.sin((k + 2) / 23 * 3.14) * 15; r(g, x - b / 2 + w * (1 - k / 20), y - 25 + k, b, 1, k % 5 === 2 ? '#ff9a5a' : '#c8402a'); } r(g, x - 3 + w, y - 20, 2, 4, '#ffd0a0'); schein(g, x, y - 14, 26, '255,120,60', 0.2 + 0.08 * Math.sin(t * 3)); },
    runenstein(g, x, y) { const t = jetzt(); for (let k = 0; k < 30; k++) r(g, x - 9 + k * 0.1, y - k, 18 - k * 0.24, 1, k % 7 ? '#4a5a5a' : '#3c4a4a'); r(g, x - 7, y - 31, 12, 2, '#eef4ff'); const c = Math.sin(t * 1.8 + x) > -0.2 ? '#8affd0' : '#3f8a74'; r(g, x - 1, y - 25, 2, 9, c); r(g, x - 4, y - 21, 7, 2, c); r(g, x - 3, y - 12, 2, 5, c); r(g, x + 1, y - 10, 2, 5, c); schein(g, x, y - 18, 20, '120,255,210', 0.13); },
    zelt(g, x, y, e) { const t = jetzt(), c = e.team === 'rot' ? '#a84a3a' : '#5a6a3a'; for (let i = 0; i < 32; i++) { const b = 54 * (i + 1) / 32; r(g, x - b / 2, y - 32 + i, b, 1, i % 6 === 5 ? '#3f4a28' : c); } for (let i = 0; i < 22; i++) { const b = 17 * (i + 1) / 22; r(g, x - b / 2, y - 22 + i, b, 1, '#2a1c14'); } schein(g, x, y - 8, 18, '255,190,90', 0.3 + 0.05 * Math.sin(t * 8)); r(g, x - 1, y - 40, 2, 10, '#4a3a34'); r(g, x + 1, y - 40, 8, 5, '#d02a3a'); for (let k = 0; k < 5; k++) r(g, x - 22 + k * 3, y - 6 - k * 3.4, 4, 1, '#eef4ff'); },
    steg(g, x, y) { r(g, x - 30, y - 5, 60, 4, '#7a5436'); for (let k = 0; k < 8; k++) r(g, x - 30 + k * 8, y - 5, 1, 4, '#54361f'); for (const k of [-28, 0, 26]) { r(g, x + k, y - 16, 3, 16, '#54361f'); r(g, x + k, y - 18, 3, 2, '#eef4ff'); } r(g, x - 26, y - 13, 54, 1, '#a88050'); laterne(g, x + 27, y - 26); },
    ruderboot(g, x, y) { for (let k = 0; k < 9; k++) r(g, x - 24 + k * 1.3, y - 10 + k, 48 - k * 2.6, 1, k % 3 ? '#8a4a34' : '#a85c40'); r(g, x - 24, y - 11, 48, 2, '#c87a54'); r(g, x - 12, y - 13, 8, 3, '#5a3020'); r(g, x + 5, y - 13, 8, 3, '#5a3020'); for (let k = 0; k < 24; k++) r(g, x - 4 + k, y - 12 - k * 0.6, 2, 1, '#c8a06a'); r(g, x - 20, y - 12, 14, 2, '#eef4ff'); },
    bett(g, x, y, e) { const t = jetzt(), b = Math.sin(t * 1.6) > 0 ? 1 : 0; r(g, x - 24, y - 20, 3, 20, '#6a4632'); r(g, x + 22, y - 13, 3, 13, '#6a4632'); r(g, x - 21, y - 9, 43, 5, '#8a5c40'); r(g, x - 20, y - 14, 41, 6, '#f4f0fa'); r(g, x - 8, y - 16 - b, 30, 8, '#e07aa8'); for (let k = 0; k < 4; k++) r(g, x - 4 + k * 7, y - 14 - b, 3, 3, '#f4b8d0'); r(g, x - 20, y - 18, 11, 5, '#ffffff'); Kulisse.schrift(g, 'Z', x - 8 + Math.sin(t) * 2, y - 28 - (t * 5) % 9, `rgba(220,230,255,${1 - ((t * 5) % 9) / 9})`); },
    raidtafel(g, x, y, e) { const t = jetzt(); r(g, x - 22, y - 48, 44, 34, '#7a5434'); r(g, x - 20, y - 46, 40, 30, '#24483a'); r(g, x - 16, y - 14, 3, 14, '#5a3a24'); r(g, x + 13, y - 14, 3, 14, '#5a3a24'); kreis(g, x - 6, y - 31, 6, '#d8e8dc'); kreis(g, x - 6, y - 31, 5, '#24483a'); r(g, x - 8, y - 33, 4, 4, '#ff6a6a'); for (let k = 0; k < 4; k++) r(g, x + 5 + (k % 2) * 6, y - 42 + k * 6, 3, 3, ['#6ae0ff', '#ffd24a', '#8aff8a', '#ff9ad0'][k]); r(g, x + 1, y - 22 + Math.sin(t) * 0, 14, 1, '#d8e8dc'); Kulisse.schrift(g, 'PLAN', x - 8, y - 23, '#d8e8dc'); },
    knochen(g, x, y) { kreis(g, x - 8, y - 8, 8, '#cfc0b4'); r(g, x - 13, y - 9, 4, 4, '#1c0a1a'); r(g, x - 6, y - 9, 4, 4, '#1c0a1a'); r(g, x - 13, y - 2, 11, 2, '#a8968c'); for (let k = 0; k < 3; k++) r(g, x - 12 + k * 4, y - 3, 2, 3, '#cfc0b4'); r(g, x + 4, y - 4, 18, 3, '#cfc0b4'); r(g, x + 2, y - 6, 4, 3, '#cfc0b4'); r(g, x + 20, y - 6, 4, 3, '#cfc0b4'); r(g, x + 20, y - 3, 4, 3, '#cfc0b4'); },
    geschenkeberg(g, x, y, e) { const f = ['#d02a3a', '#2f8a4a', '#3a5ab8', '#a04ab0', '#e0a030']; for (let s = 0; s < 4; s++) for (let k = 0; k < 5 - s; k++) { const px = x - 28 + s * 6 + k * 12, py = y - 11 - s * 11, c = f[hash(k + s * 7, Math.round(x)) % 5]; r(g, px, py, 11, 11, '#150d1c'); r(g, px + 1, py + 1, 9, 9, c); r(g, px + 5, py + 1, 1, 9, '#ffe08a'); r(g, px + 1, py + 5, 9, 1, '#ffe08a'); r(g, px + 3, py, 5, 1, '#ffe08a'); } if (seit(e) < 1.2) for (let k = 0; k < 8; k++) r(g, x + Math.cos(k * 0.8) * seit(e) * 34, y - 40 - Math.sin(k * 0.8) * seit(e) * 26, 2, 2, '#ffd24a'); },
    baronei(g, x, y, e) { const t = jetzt(); for (const [dx, h] of [[-10, 16], [8, 22], [0, 12]]) { for (let k = 0; k < h; k++) { const b = Math.sin((k + 2) / (h + 3) * 3.14) * h * 0.72; r(g, x + dx - b / 2, y - h + k, b, 1, k % 4 ? '#4a2a6a' : '#6a3f94'); } r(g, x + dx - 1, y - h * 0.6, 2, 3, Math.sin(t * 2.4 + dx) > 0 ? '#9aff6a' : '#4a8a3a'); } schein(g, x, y - 10, 28, '150,255,110', 0.13 + 0.06 * Math.sin(t * 2)); },
    // ---------- Kapitel 2 ----------
    ffgrab(g, x, y, e) { const n = e.idx || 0; r(g, x - 9, y - 21, 18, 21, '#5a545c'); r(g, x - 7, y - 24, 14, 3, '#5a545c'); r(g, x - 9, y - 21, 2, 21, '#74707a'); Kulisse.schrift(g, ['FF', 'GG', 'AFK', 'EZ', 'DC'][n % 5], x, y - 18, '#1c181e'); Kulisse.schrift(g, ['0-9', '1-12', '15', '0-3', '404'][n % 5], x, y - 10, '#2c262e'); r(g, x - 13, y - 2, 26, 2, '#3a3230'); if (n % 2) { r(g, x + 8, y - 5, 1, 5, '#4a6a3a'); r(g, x + 7, y - 7, 3, 3, '#c83a3a'); } },
    monitor(g, x, y, e) { const t = jetzt(); r(g, x - 17, y - 27, 34, 22, '#26242c'); r(g, x - 15, y - 25, 30, 18, '#121a3a'); for (let k = 0; k < 5; k++) r(g, x - 13, y - 23 + k * 3, 6 + ((hash(k, 3) + Math.floor(t * 8)) % 18), 1, k % 2 ? '#ff5a5a' : '#8a9aff'); if (Math.sin(t * 13) > 0.7) r(g, x - 15, y - 18, 30, 3, 'rgba(255,255,255,.4)'); for (let k = 0; k < 11; k++) r(g, x + 1 + Math.sin(k * 1.9) * 4, y - 25 + k * 1.6, 1, 2, '#dfe8ff'); r(g, x - 3, y - 5, 6, 3, '#26242c'); r(g, x - 9, y - 2, 18, 2, '#34323c'); },
    schrott(g, x, y) { for (let k = 0; k < 17; k++) { const h = hash(k, Math.round(x)); r(g, x - 24 + h % 42, y - 3 - (h >> 6) % 14, 4 + (h >> 9) % 8, 3 + (h >> 12) % 4, ['#4a4048', '#5e4c44', '#7a4a30', '#38343e'][h % 4]); } r(g, x - 26, y - 3, 52, 3, '#38343e'); r(g, x - 8, y - 19, 14, 5, '#d8d4dc'); for (let k = 0; k < 5; k++) r(g, x - 7 + k * 3, y - 18, 2, 2, '#6a6670'); },
    feuertonne(g, x, y) { const t = jetzt(); r(g, x - 7, y - 16, 14, 16, '#5a4038'); r(g, x - 7, y - 12, 14, 1, '#7a5a4c'); r(g, x - 7, y - 5, 14, 1, '#7a5a4c'); r(g, x - 4, y - 10, 2, 3, '#ff9a3a'); r(g, x + 2, y - 9, 2, 3, '#ff9a3a'); flamme(g, x, y - 16, t, 1.6); schein(g, x, y - 20, 40, '255,140,60', 0.35 + 0.06 * Math.sin(t * 9)); },
    foerderband(g, x, y) { const t = jetzt(); r(g, x - 32, y - 12, 64, 4, '#38323a'); for (let k = 0; k < 9; k++) kreis(g, x - 30 + k * 7.5, y - 9, 3, '#5a5260'); r(g, x - 28, y - 8, 3, 8, '#38323a'); r(g, x + 25, y - 8, 3, 8, '#38323a'); for (let k = 0; k < 3; k++) { const p = ((t * 12 + k * 21) % 63) - 31; r(g, x + p - 4, y - 19, 8, 7, '#8a8a98'); r(g, x + p - 3, y - 18, 2, 2, '#c8c8d8'); Kulisse.schrift(g, '4', x + p + 1, y - 18, '#3a3a44'); } },
    neon(g, x, y, e) { const t = jetzt(), an = Math.sin(t * 23 + x) > -0.94, c = e.farbe || '#ff4ab0', w = (e.text || 'BAR').length * 8 + 6; r(g, x - w / 2, y - 76, w, 17, '#0a0710'); r(g, x - w / 2 + 6, y - 90, 1, 14, '#2c2440'); r(g, x + w / 2 - 7, y - 90, 1, 14, '#2c2440'); if (an) schein(g, x, y - 68, w * 0.8, e.licht || '255,80,180', 0.3); Kulisse.schrift(g, e.text || 'BAR', x, y - 73, an ? c : '#3a2a44', 2); },
    bar(g, x, y) { const t = jetzt(); r(g, x - 34, y - 46, 68, 3, '#3a3050'); r(g, x - 34, y - 32, 68, 2, '#3a3050'); for (let k = 0; k < 11; k++) { const h = 6 + hash(k, 2) % 5; r(g, x - 31 + k * 6, y - 46 - h, 4, h, ['#3ac8ff', '#ff5ab4', '#a0ff6a', '#ffd24a'][k % 4]); r(g, x - 30 + k * 6, y - 48 - h, 2, 2, '#c8c8d8'); if (k % 2) r(g, x - 31 + k * 6, y - 38, 4, 6, ['#ffd24a', '#a04aff'][k % 3 % 2]); } r(g, x - 38, y - 17, 76, 17, '#241c34'); r(g, x - 40, y - 19, 80, 3, '#5a4a7a'); r(g, x - 38, y - 12, 76, 2, Math.sin(t * 6) > 0 ? '#ff5ab4' : '#3ac8ff'); r(g, x - 12, y - 25, 4, 6, 'rgba(200,240,255,.7)'); r(g, x + 9, y - 25, 4, 6, 'rgba(255,220,120,.8)'); },
    djpult(g, x, y, e) { const t = jetzt(), hop = Math.abs(Math.sin(t * 7.2)) * 3, s = seit(e) < 4; r(g, x - 6, y - 37 - hop, 12, 14, '#26263a'); r(g, x - 5, y - 47 - hop, 10, 10, '#e8bc94'); r(g, x - 6, y - 50 - hop, 12, 4, '#1c1c28'); r(g, x - 8, y - 46 - hop, 3, 5, '#ff4ab0'); r(g, x + 5, y - 46 - hop, 3, 5, '#ff4ab0'); r(g, x - 4, y - 44 - hop, 8, 2, '#0a0710'); r(g, x + 8, y - 48 - hop * 2, 3, 13, '#26263a'); r(g, x - 30, y - 24, 60, 24, '#171122'); r(g, x - 30, y - 24, 60, 2, '#5a4a7a'); for (const d of [-17, 17]) { kreis(g, x + d, y - 27, 7, '#08060e'); r(g, x + d + Math.cos(t * 5) * 4, y - 28 + Math.sin(t * 5) * 3, 2, 2, '#ffffff'); } for (let k = 0; k < 8; k++) { const h = 2 + Math.abs(Math.sin(t * (4 + k % 3) + k)) * (s ? 15 : 9); r(g, x - 26 + k * 7, y - 3 - h, 5, h, s ? '#ffd24a' : k % 2 ? '#3ac8ff' : '#ff4ab0'); } },
    ritter(g, x, y) { r(g, x - 12, y - 8, 24, 8, '#5a6a84'); r(g, x - 14, y - 2, 28, 2, '#46546e'); r(g, x - 6, y - 20, 5, 12, '#8a9ab4'); r(g, x + 1, y - 20, 5, 12, '#8a9ab4'); r(g, x - 8, y - 36, 16, 17, '#a4b4cc'); r(g, x - 8, y - 36, 4, 17, '#c4d0e0'); r(g, x - 5, y - 46, 10, 10, '#a4b4cc'); r(g, x - 3, y - 42, 7, 2, '#1c2638'); r(g, x - 1, y - 51, 3, 6, '#6a8ad8'); r(g, x + 11, y - 52, 2, 44, '#c4d0e0'); r(g, x + 8, y - 16, 8, 2, '#8a9ab4'); r(g, x - 14, y - 34, 6, 13, '#46546e'); r(g, x - 8, y - 38, 16, 2, '#eef4ff'); },
    waffenstaender(g, x, y) { r(g, x - 18, y - 22, 36, 2, '#6a4a34'); r(g, x - 16, y - 24, 2, 24, '#54382a'); r(g, x + 14, y - 24, 2, 24, '#54382a'); for (let k = 0; k < 4; k++) { r(g, x - 11 + k * 7, y - 34, 2, 32, k % 2 ? '#8a5c3a' : '#c4d0e0'); r(g, x - 13 + k * 7, y - 36, 6, k % 2 ? 6 : 2, '#a4b4cc'); } },
    muenzen(g, x, y, e) { const t = jetzt(), s = seit(e); for (let k = 0; k < 15; k++) { const b = 50 * Math.sqrt((k + 1) / 15); r(g, x - b / 2, y - 15 + k, b, 1, k % 3 ? '#d89a28' : '#ffc83a'); } for (let k = 0; k < 9; k++) r(g, x - 20 + hash(k) % 38, y - 3 - hash(k, 1) % 8, 3, 2, '#fff0a0'); r(g, x - 4, y - 24, 8, 9, '#a04ab0'); r(g, x - 6, y - 26, 12, 3, '#ffd24a'); if (s < 1.4) for (let k = 0; k < 10; k++) { const q = s / 1.4; r(g, x + Math.cos(k * 0.65) * q * 34, y - 16 - Math.sin(q * 3.14) * (18 + k * 3), 3, 3, '#ffe06a'); } else if ((t + x) % 2.6 < 0.4) r(g, x + 9, y - 12, 2, 2, '#ffffff'); },
    goldsaeule2(g, x, y) { r(g, x - 9, y - 60, 18, 60, '#c89030'); r(g, x - 7, y - 60, 3, 60, '#ffd878'); r(g, x + 3, y - 60, 3, 60, '#8a5c18'); r(g, x - 13, y - 66, 26, 7, '#ffd24a'); r(g, x - 13, y - 5, 26, 5, '#ffd24a'); r(g, x - 11, y - 9, 22, 4, '#c89030'); for (let k = 0; k < 9; k++) r(g, x - 9 + (k * 5) % 18, y - 56 + k * 5.6, 3, 2, '#4a8a3a'); },
    crashpad(g, x, y) { r(g, x - 26, y - 7, 52, 7, '#3a6ad0'); r(g, x - 26, y - 7, 52, 2, '#6a9aff'); r(g, x - 1, y - 7, 2, 7, '#24448a'); r(g, x - 20, y - 13, 8, 6, '#eeeeee'); r(g, x - 19, y - 14, 6, 2, '#c8c8c8'); Kulisse.schrift(g, 'CHALK', x + 12, y - 5, '#dfe8ff'); },
    kristallgross(g, x, y, e) { const t = jetzt(), s = seit(e) < 2; for (const [dx, h, b] of [[-11, 24, 10], [10, 30, 11], [0, 44, 14]]) { zack(g, x + dx, y - h, b, b, '#c8fff4'); r(g, x + dx - b / 2, y - h + b, b, h - b, '#4ad8c4'); r(g, x + dx - b / 2, y - h + b, b * 0.35, h - b, '#9affee'); r(g, x + dx + b / 2 - 2, y - h + b, 2, h - b, '#1f8a7c'); } schein(g, x, y - 24, 40, '110,255,230', (s ? 0.5 : 0.18) + 0.06 * Math.sin(t * 2)); },
    eisbogen(g, x, y) { for (let k = 0; k < 40; k++) { const a = k / 39 * 3.14; r(g, x - Math.cos(a) * 30 - 4, y - Math.sin(a) * 50 - 4, 9, 8, k % 5 ? '#6ad0c4' : '#c8fff4'); } r(g, x - 35, y - 10, 11, 10, '#4aa89c'); r(g, x + 25, y - 10, 11, 10, '#4aa89c'); for (let k = 0; k < 7; k++) zapfen(g, x - 18 + k * 6, y - 42 + Math.abs(k - 3) * 2.6, 3, 6 + hash(k) % 6, '#dffff8'); },
    kamera(g, x, y, e) { const t = jetzt(), w = Math.sin(t * 0.6 + x) * 3; for (let k = 0; k < 18; k++) { r(g, x - k * 0.5, y - 18 + k, 2, 1, '#2a2a3a'); r(g, x + k * 0.5, y - 18 + k, 2, 1, '#2a2a3a'); } r(g, x, y - 18, 2, 18, '#2a2a3a'); r(g, x - 9 + w * 0.3, y - 30, 18, 12, '#3a3a50'); r(g, x + 9 + w * 0.3, y - 27, 6, 7, '#1a1a28'); r(g, x + 14 + w * 0.3, y - 26, 2, 5, '#8ac4ff'); r(g, x - 7 + w * 0.3, y - 28, 2, 2, Math.sin(t * 4) > 0 ? '#ff3a3a' : '#5a1a1a'); },
    pokalpodest(g, x, y) { const t = jetzt(); r(g, x - 17, y - 14, 34, 14, '#26367a'); r(g, x - 19, y - 16, 38, 3, '#8ac4ff'); r(g, x - 8, y - 38, 16, 13, '#dfe8f8'); r(g, x - 8, y - 38, 4, 13, '#ffffff'); r(g, x - 12, y - 36, 4, 7, '#a8b8d8'); r(g, x + 8, y - 36, 4, 7, '#a8b8d8'); r(g, x - 2, y - 25, 4, 6, '#a8b8d8'); r(g, x - 6, y - 19, 12, 3, '#dfe8f8'); schein(g, x, y - 30, 34, '170,210,255', 0.28 + 0.08 * Math.sin(t * 2)); },
  });
})();
