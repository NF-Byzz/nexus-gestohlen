// =====================================================================
//  KULISSE – Hintergründe, Deko und Leben für Kapitel 3
//   - Kulisse.himmel[name](g, kam, t)  ersetzt den Himmel  (Thema: kulisse: 'name')
//   - Kulisse.mitte[name](g, kam, t)   kommt zusätzlich vor den Standard-Himmel
//   - Kulisse.vorne[name](g, kam, t)   liegt vor den Figuren (Nebel, Äste ...)
//   - DekoExtra[art](g, x, y, e)       einzelne Deko-Objekte in der Welt
//   - Easter Eggs: { typ: 'aktion', aktion: 'fund', fund: 'id', art: '...' }
//     Texte dazu stehen in data/kapitel3/details.js (DATA.funde)
//  Alles selbst gezeichnet, keine Bilddateien.
// =====================================================================
const Kulisse = (() => {
  const VW = 384, VH = 208;
  const jetzt = () => performance.now() / 1000;
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
  function kreis(g, cx, cy, rad, c) {
    g.fillStyle = c;
    for (let dy = -rad; dy <= rad; dy++) { const w = Math.round(Math.sqrt(rad * rad - dy * dy)); g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); }
  }
  function verlauf(g, farben) {
    const gr = g.createLinearGradient(0, 0, 0, VH);
    farben.forEach((c, i) => gr.addColorStop(i / (farben.length - 1), c));
    g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  }
  // Wiederholt etwas alle `abstand` Pixel mit Parallaxe; fn(x, nummer)
  function reihe(kam, faktor, abstand, fn) {
    const off = kam * faktor;
    for (let i = Math.floor(off / abstand) - 1; i * abstand - off < VW + abstand; i++) fn(i * abstand - off, i);
  }

  // ---------- Mini-Pixelschrift (3×5) für Ladenschilder ----------
  const SCHRIFT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
    S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
    4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    '-': '000000111000000', '!': '010010010000010', '.': '000000000000010', '>': '100010001010100', '+': '000010111010000',
  };
  function schrift(g, text, x, y, c, gross = 1) {
    x = Math.round(x - (text.length * 4 - 1) * gross / 2); y = Math.round(y);
    g.fillStyle = c;
    [...text].forEach((ch, i) => { const b = SCHRIFT[ch]; if (b) for (let k = 0; k < 15; k++) if (b[k] === '1') g.fillRect(x + (i * 4 + k % 3) * gross, y + Math.floor(k / 3) * gross, gross, gross); });
  }

  // Geschwungenes japanisches Dach; y = Oberkante
  function dach(g, x, y, w, h, c, hell) {
    for (let i = 0; i < h; i++) {
      const p = i / (h - 1), bw = w * (0.5 + 0.5 * p * p);
      r(g, x - bw / 2, y + i, bw, 1, i % 3 === 2 ? hell : c);
    }
    r(g, x - w / 2 - 2, y + h - 4, 4, 3, c); r(g, x + w / 2 - 2, y + h - 4, 4, 3, c);
    r(g, x - w / 2 - 3, y + h - 6, 2, 3, hell); r(g, x + w / 2 + 1, y + h - 6, 2, 3, hell);
    r(g, x - w * 0.26, y - 2, w * 0.52, 3, hell);
  }
  // Gast: Figur mit eigener Farbe, atmet; halb = nur Oberkörper (sitzt am Tisch)
  function gast(g, nr, x, y, blick, halb) {
    const haar = ['#3a2a1a', '#c86a2a', '#e0c060', '#2a2a34', '#8a8a94'][nr % 5], hemd = ['#4a6a3a', '#7a3a3a', '#3a5a8a', '#8a6a2a', '#5a3a7a'][nr % 5];
    const fr = Sprites.figur('gast' + nr % 10, { frisur: [['kurz'], ['lang', 'bart'], ['stachelig'], ['kappe'], ['bart']][nr % 5], farben: { h: haar, s: '#e8bc94', e: '#1a1020', t: hemd, p: '#3a2a24', b: '#1a1210', a: '#5a3a2a' } });
    const t = jetzt(), img = ((t + nr * 1.7) % 4 < 0.13 ? fr.blink : fr.idle)[blick < 0 ? 'l' : 'r'], b = Math.sin(t * 2 + nr) > 0 ? 1 : 0;
    if (halb) g.drawImage(img, 0, 0, img.width, 17, Math.round(x - 9), Math.round(y - 17 + b), img.width, 17);
    else g.drawImage(img, Math.round(x - 9), Math.round(y - 24));
  }
  // Leuchten mit Flackern (r, g, b)
  function schein(g, x, y, rad, rgb, staerke) {
    const gr = g.createRadialGradient(x, y, 1, x, y, rad);
    gr.addColorStop(0, `rgba(${rgb},${staerke})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(Math.round(x - rad), Math.round(y - rad), rad * 2, rad * 2);
  }

  // =================================================================
  //  HIMMEL / HINTERGRUND
  // =================================================================
  const himmel = {
    // Hanamura: heller Himmel, Schneeberg, Burg auf dem Hügel, Stadtdächer, Kirschblüten
    hanamura(g, kam, t) {
      verlauf(g, ['#5a9ad8', '#a8d0ec', '#f8e0d8']);
      for (let i = 0; i < 5; i++) {   // Schleierwolken
        const x = ((i * 113 - kam * 0.04 - t * 2) % (VW + 100) + VW + 100) % (VW + 100) - 70;
        r(g, x, 24 + (i * 29) % 46, 60, 3, 'rgba(255,255,255,.55)'); r(g, x + 12, 21 + (i * 29) % 46, 34, 3, 'rgba(255,255,255,.7)');
      }
      const fx = 215 - kam * 0.04;   // der große Berg
      for (let i = 0; i < 88; i++) {
        const w = 14 + i * 1.5 + i * i * 0.016;
        r(g, fx - w, 62 + i, w * 2, 1, '#7a94bc');
        if (i < 32) { const z = i < 20 ? 0 : (hash(i) % 5) * 3; r(g, fx - w + z, 62 + i, w * 2 - z * 2, 1, '#f4f8ff'); r(g, fx + w * 0.3, 62 + i, w * 0.7 - z, 1, '#cfdcf0'); }
      }
      for (let x = 0; x < VW; x += 2) { const h = 22 + Math.sin((x + kam * 0.12) * 0.021) * 8 + Math.sin((x + kam * 0.12) * 0.05) * 4; r(g, x, 158 - h, 2, h + 50, '#7ea890'); }
      // Burg auf dem Steinsockel
      const bx = 330 - kam * 0.16;
      for (let i = 0; i < 26; i++) r(g, bx - 40 - i * 0.6, 126 + i, 80 + i * 1.2, 1, i % 5 === 4 ? '#7c7a84' : '#94929c');
      for (let e = 0; e < 3; e++) {
        const w = 66 - e * 16, y = 112 - e * 23;
        r(g, bx - w / 2, y, w, 15, '#f4ece0'); r(g, bx - w / 2, y + 12, w, 2, '#6a4a3a');
        for (let k = -w / 2 + 6; k < w / 2 - 4; k += 9) r(g, bx + k, y + 4, 4, 5, '#4a3a44');
        dach(g, bx, y - 10, w + 18, 11, '#3a4a66', '#54688a');
      }
      r(g, bx - 11, 49, 3, 6, '#e8b84a'); r(g, bx + 8, 49, 3, 6, '#e8b84a');
      // Stadtdächer und Kirschbäume auf mittlerer Ebene
      reihe(kam, 0.4, 58, (x, i) => {
        const h = 24 + hash(i) % 16;
        r(g, x + 4, 172 - h, 44, h + 20, i % 2 ? '#c8a888' : '#dcc8ac');
        for (let k = 0; k < 4; k++) r(g, x + 9 + k * 10, 178 - h, 5, 7, (hash(i, k) % 3) ? '#7a5a4a' : '#ffe0a0');
        dach(g, x + 26, 162 - h, 60, 12, '#56607c', '#6c7896');
        if (hash(i, 4) % 2) { kreis(g, x + 55, 142, 11, '#f0a0be'); kreis(g, x + 62, 147, 8, '#f8bcd2'); kreis(g, x + 49, 148, 8, '#e48cae'); r(g, x + 55, 150, 2, 22, '#5a3a34'); }
      });
      // Vögel
      for (let i = 0; i < 4; i++) { const x = ((t * 14 + i * 13 - kam * 0.1) % 460 + 460) % 460 - 30, y = 40 + i * 5 + Math.sin(t + i) * 4, f = Math.floor(t * 6 + i) % 2; r(g, x - 3, y - f, 3, 1, '#3a3a4a'); r(g, x, y, 1, 1, '#3a3a4a'); r(g, x + 1, y - f, 3, 1, '#3a3a4a'); }
    },

    // Taverne: Holzvertäfelung, Fenster mit Schneesturm, Regale, Balken, Leuchter
    taverne(g, kam, t) {
      r(g, 0, 0, VW, VH, '#6a4428');
      reihe(kam, 1, 16, (x, i) => { r(g, x, 0, 1, VH, '#54341e'); r(g, x + 1, 0, 1, VH, '#7a5030'); if (hash(i) % 3 === 0) r(g, x + 6, 50 + hash(i, 2) % 70, 3, 2, '#54341e'); });
      r(g, 0, 132, VW, 60, '#4e3019'); r(g, 0, 130, VW, 3, '#8a5c34');   // Vertäfelung
      reihe(kam, 1, 32, x => { r(g, x + 4, 138, 24, 30, '#5c3a20'); r(g, x + 4, 138, 24, 1, '#3a2212'); r(g, x + 4, 138, 1, 30, '#3a2212'); });
      reihe(kam, 1, 192, (x, i) => {
        r(g, x, 0, 10, VH, '#3a2212'); r(g, x + 2, 0, 2, VH, '#54341e');   // Stützbalken mit Laterne
        r(g, x + 10, 62, 8, 2, '#2a2a30'); r(g, x + 14, 64, 6, 9, '#ffcf70'); r(g, x + 14, 63, 6, 1, '#2a2a30'); r(g, x + 14, 73, 6, 1, '#2a2a30');
        schein(g, x + 17, 68, 34, '255,180,80', 0.28 + 0.05 * Math.sin(t * 7 + i * 3));
        const fx = x + 78;   // Bogenfenster
        kreis(g, fx + 20, 62, 21, '#3a2212'); r(g, fx - 1, 62, 42, 38, '#3a2212'); kreis(g, fx + 20, 62, 18, '#20345e'); r(g, fx + 2, 62, 36, 34, '#20345e');
        for (let k = 0; k < 9; k++) r(g, fx + 3 + ((k * 13 + t * (14 + k)) % 34), 56 + ((k * 17 + t * (18 + k * 2)) % 38), 1, 1, '#ffffff');
        r(g, fx + 2, 93, 36, 3, '#e8f0ff'); r(g, fx + 19, 44, 2, 52, '#3a2212'); r(g, fx + 2, 70, 36, 2, '#3a2212');
      });
      r(g, 0, 18, VW, 9, '#3a2212'); r(g, 0, 18, VW, 1, '#6a4428');
      reihe(kam, 1, 24, x => r(g, x, 27, 6, 5, '#2e1a0e'));
    },
  };

  // =================================================================
  //  ZUSÄTZLICHE EBENE über dem Standard-Himmel
  // =================================================================
  const mitte = {
    // Sturm-Nexus: verfluchtes Tal – Krähenherr, Friedhof, schiefe Häuser, tote Bäume
    hollow(g, kam, t) {
      const kx = 210 - kam * 0.08, wach = window.Sturm && Sturm.zustand && Sturm.zustand.tribut, y0 = 44 + Math.sin(t * 0.8) * 2;
      for (let i = 0; i < 90; i++) { const w = 12 + i * 0.7; r(g, kx - w, y0 + 20 + i, w * 2, 1, '#170c2c'); }   // Mantel
      for (let k = -3; k <= 3; k++) r(g, kx + k * 11 - 3, y0 + 26 + Math.abs(k) * 5, 7, 16, '#21123c');              // Federn
      kreis(g, kx, y0 + 12, 12, '#170c2c'); for (let i = 0; i < 12; i++) r(g, kx - 3 + i * 0.6, y0 + 13 + i, 8 - i * 0.6, 1, '#3a2a54'); // Kopf + Schnabel
      for (let k = -2; k <= 2; k++) r(g, kx + k * 6 - 1, y0 - 8 + Math.abs(k) * 3, 3, 10, '#21123c');               // Krone
      const auge = wach ? '#ffb4ff' : '#b45aff'; r(g, kx - 7, y0 + 9, 4, 2, auge); r(g, kx + 3, y0 + 9, 4, 2, auge);
      if (wach) schein(g, kx, y0 + 10, 44, '210,120,255', 0.35 + 0.15 * Math.sin(t * 6));
      reihe(kam, 0.35, 120, (x, i) => {   // schiefe Dorfhäuser
        const h = 34 + hash(i) % 14;
        r(g, x, 160 - h, 34, h + 10, '#1a1030'); for (let k = 0; k < 18; k++) r(g, x - 3 + k, 160 - h - k, 40 - k * 2, 1, '#24163e');
        r(g, x + 24, 140 - h, 5, 18, '#24163e'); for (let k = 0; k < 3; k++) r(g, x + 25 + Math.sin(t + k) * 3, 134 - h - k * 6 - (t * 5) % 6, 4, 3, 'rgba(120,100,160,.3)');
        r(g, x + 8, 144 - h / 2, 6, 7, Math.sin(t * 5 + i) > -0.8 ? '#c8ff7a' : '#5a7a3a'); r(g, x + 21, 144 - h / 2, 6, 7, '#8ac84a');
      });
      reihe(kam, 0.6, 88, (x, i) => {   // tote Bäume, Äste schwanken
        const w = Math.sin(t * 0.9 + i) * 2;
        r(g, x + 30, 118, 5, 60, '#0e0720'); r(g, x + 20 + w, 122, 12, 3, '#0e0720'); r(g, x + 18 + w, 108, 3, 15, '#0e0720'); r(g, x + 34, 130, 14 + w, 3, '#0e0720'); r(g, x + 46 + w, 114, 3, 18, '#0e0720'); r(g, x + 31 + w, 102, 3, 18, '#0e0720');
        if (i % 2) { r(g, x + 45 + w, 109, 5, 5, '#05030a'); r(g, x + 50 + w, 110, 2, 1, '#e8a04a'); if (Math.sin(t * 0.7 + i * 2) > 0.8) r(g, x + 42 + w, 107, 4, 3, '#05030a'); }
      });
      for (let i = 0; i < 6; i++) { const x = ((-t * (20 + i * 3) + i * 80 - kam * 0.3) % 440 + 440) % 440 - 30, y = 30 + (i * 17) % 50 + Math.sin(t * 2 + i) * 5, f = Math.floor(t * 8 + i) % 2 ? 3 : -1; r(g, x - 5, y - f, 5, 2, '#05030a'); r(g, x, y, 4, 2, '#05030a'); r(g, x + 4, y - f, 5, 2, '#05030a'); }
    },
    // Karussell: schwebende Arenen, Lichterketten, Sternschnuppen
    arena(g, kam, t) {
      reihe(kam, 0.22, 150, (x, i) => {
        const y = 92 + (hash(i) % 34) + Math.sin(t * 0.8 + i) * 4;
        r(g, x, y, 78, 5, i % 2 ? '#8ae0c8' : '#ffb4dc'); for (let k = 0; k < 20; k++) r(g, x + 3 + k * 1.8, y + 5 + k, 72 - k * 3.6, 1, k % 5 === 4 ? '#6a508e' : '#4e3a78');
        for (let k = 0; k < 7; k++) for (let j = 0; j < 2; j++) r(g, x + 6 + k * 10 + j * 5, y - 2 + j * 2, 7, 1, '#ffffff');   // Brettfelder
        for (let k = 0; k < 3; k++) { const h = Math.abs(Math.sin(t * 3 + k * 1.3 + i)) * 5; r(g, x + 14 + k * 22, y - 9 - h, 6, 7, ['#ffd24a', '#6ad8ff', '#ff7a9a'][k]); r(g, x + 15 + k * 22, y - 7 - h, 1, 1, '#1a1020'); r(g, x + 18 + k * 22, y - 7 - h, 1, 1, '#1a1020'); }
      });
      reihe(kam, 0.5, 90, (x, i) => { r(g, x, 52, 2, 130, '#3a2a6a'); for (let k = 0; k < 15; k++) { const y = 54 + Math.sin(k / 14 * Math.PI) * 16; r(g, x + k * 6, y, 3, 3, (Math.floor(t * 3) + k + i) % 3 ? '#7a5a9a' : ['#ffd24a', '#ff8ac8', '#7ae8ff'][k % 3]); } });
      const s = (t % 4) / 4; if (s < 0.3) for (let k = 0; k < 8; k++) r(g, 60 + s * 600 - k * 4, 14 + s * 90 - k, 3, 1, `rgba(255,255,220,${1 - k / 8})`);
    },
    // Klötzchenwelt: eckige Berge, Wasserfall, entfernter Turm mit Fackeln
    klotz(g, kam, t) {
      reihe(kam, 0.3, 16, (x, i) => { const h = 40 + Math.round((Math.sin(i * 0.45) * 22 + Math.sin(i * 1.1) * 8) / 8) * 8; r(g, x, 184 - h, 16, h, '#5c9450'); r(g, x, 184 - h, 16, 5, '#74b45e'); if (hash(i) % 6 === 0) { r(g, x + 6, 164 - h, 4, 20, '#6a4a2e'); r(g, x, 152 - h, 16, 14, '#3e7e38'); } });
      const wx = 150 - kam * 0.3; r(g, wx, 108, 16, 80, '#4a86e0'); for (let k = 0; k < 8; k++) r(g, wx + 2 + (k * 5) % 12, 108 + ((k * 13 + t * 40) % 74), 2, 6, '#a8d0ff');
      const tx = 330 - kam * 0.3; r(g, tx, 88, 24, 96, '#8a8a92'); for (let k = 0; k < 6; k++) r(g, tx + (k % 2) * 12, 94 + k * 14, 11, 1, '#6a6a72'); r(g, tx - 4, 82, 8, 8, '#8a8a92'); r(g, tx + 8, 82, 8, 8, '#8a8a92'); r(g, tx + 20, 82, 8, 8, '#8a8a92');
      r(g, tx + 9, 104, 6, 10, '#2a2a30'); r(g, tx + 11, 124, 2, 6, '#6a4a2e'); r(g, tx + 10, 121 - Math.floor(t * 6) % 2, 4, 4, '#ffd24a');
    },
    // Silvester: Häuserzeile, Leute auf den Dächern, Lichterketten
    party(g, kam, t) {
      reihe(kam, 0.4, 64, (x, i) => {
        const h = 44 + hash(i) % 34, y = 174 - h; r(g, x, y, 56, h + 10, ['#2a2348', '#33284e', '#241f40'][hash(i) % 3]); r(g, x - 2, y - 3, 60, 4, '#dfe8fa');
        for (let a = 0; a < 4; a++) for (let b = 0; b < h / 14 - 1; b++) r(g, x + 6 + a * 12, y + 7 + b * 14, 6, 8, hash(i * 7 + a, b) % 5 < 3 ? (Math.sin(t * 2 + a + i * 3) > 0.96 ? '#ff9ad8' : '#ffd27a') : '#171430');
        if (i % 2) for (let k = 0; k < 3; k++) { const s = Math.abs(Math.sin(t * 5 + k + i)) * 3; r(g, x + 12 + k * 12, y - 11 - s, 5, 8, '#0c0a1c'); r(g, x + 13 + k * 12, y - 15 - s, 3, 4, '#0c0a1c'); r(g, x + 17 + k * 12, y - 16 - s, 1, 6, '#0c0a1c'); if ((t * 9 + k) % 2 < 1) r(g, x + 16 + k * 12, y - 18 - s, 3, 3, '#ffe8a0'); }
      });
    },
    // Season 3: Internetcafé-Wand mit flimmernden Röhrenmonitoren und Postern
    retro(g, kam, t) {
      reihe(kam, 0.7, 72, (x, i) => {
        r(g, x + 2, 150, 64, 4, '#5a4426'); r(g, x + 6, 154, 3, 24, '#46341c'); r(g, x + 58, 154, 3, 24, '#46341c');
        r(g, x + 12, 126, 28, 22, '#b8ac88'); r(g, x + 15, 129, 22, 15, '#142418'); r(g, x + 22, 148, 8, 2, '#8a7e60');
        for (let k = 0; k < 4; k++) r(g, x + 17, 131 + k * 3, 4 + ((hash(i, k) + Math.floor(t * 3)) % 14), 1, ['#6aff8a', '#ffd24a'][i & 1]);
        r(g, x + 17, 129 + (t * 12) % 15, 18, 1, 'rgba(255,255,255,.25)'); r(g, x + 46, 128, 12, 22, '#a89c78'); r(g, x + 48, 131, 8, 2, '#5a5038'); r(g, x + 49, 144, 2, 2, Math.sin(t * 11 + i) > 0 ? '#6aff6a' : '#2a5a2a');
        r(g, x + 16, 84, 30, 34, ['#8a4a3a', '#3a5a6a', '#6a6a3a'][hash(i) % 3]); r(g, x + 18, 86, 26, 30, '#d8c89a'); schrift(g, ['GG', 'WARD', 'TOP'][hash(i) % 3], x + 31, 98, '#4a3a24');
      });
    },
  };

  // =================================================================
  //  VORDERGRUND
  // =================================================================
  const vorne = {
    hollow(g, kam, t) { for (let i = 0; i < 9; i++) { const x = ((i * 61 + t * 9 - kam * 1.1) % 500 + 500) % 500 - 70; g.fillStyle = 'rgba(150,120,200,.13)'; g.fillRect(Math.round(x), 160 + (i * 7) % 16, 70, 6); g.fillRect(Math.round(x) + 10, 157 + (i * 7) % 16, 44, 12); } },
    hanamura(g, kam, t) {   // Blütenzweige ragen oben ins Bild
      reihe(kam, 1.25, 420, x => { const w = Math.sin(t) * 2; r(g, x + 250, -2, 90, 3, '#5a3a34'); r(g, x + 280, 1, 34, 2, '#5a3a34'); for (let k = 0; k < 14; k++) kreis(g, x + 254 + k * 6.4 + w, 3 + hash(k) % 9, 3 + hash(k, 2) % 2, k % 3 ? '#f8bcd2' : '#f09cbc'); });
    },
    taverne(g, kam, t) { g.fillStyle = `rgba(255,140,50,${0.035 + 0.015 * Math.sin(t * 6) * Math.sin(t * 2.3)})`; g.fillRect(0, 0, VW, VH); },
  };

  // =================================================================
  //  DEKO-OBJEKTE (x = Mitte, y = Boden)
  // =================================================================
  const lampion = (g, x, y, t) => { const w = Math.sin(t * 1.6 + x) * 1.5; r(g, x, y - 6, 1, 6, '#3a2a24'); r(g, x - 3 + w, y, 7, 9, '#e0402a'); r(g, x - 2 + w, y - 1, 5, 11, '#e0402a'); r(g, x - 1 + w, y + 2, 3, 5, '#ffc860'); };
  const krug = (g, x, y) => { r(g, x, y - 6, 5, 6, '#c8a02a'); r(g, x, y - 7, 5, 2, '#fff8e8'); r(g, x + 5, y - 5, 2, 3, '#a8801a'); };
  const kerze = (g, x, y, t) => { r(g, x, y - 6, 2, 6, '#f4e8c8'); r(g, x, y - 9 - Math.floor(t * 7 + x) % 2, 2, 3, '#ffb040'); schein(g, x + 1, y - 8, 16, '255,190,90', 0.25); };

  // Fund-Animation: Sekunden seit dem letzten Benutzen (für bewegte Easter Eggs)
  const seit = e => e && e.fundT != null ? jetzt() - e.fundT : 99;

  window.DekoExtra = Object.assign(window.DekoExtra || {}, {
    // ---------- Hanamura ----------
    kirschbaum(g, x, y, e) {
      const t = jetzt(), w = Math.sin(t * 0.8 + x) * 1.5;
      for (let i = 0; i < 46; i++) r(g, x - 4 + Math.sin(i * 0.09) * 5, y - i, 7 - i * 0.06, 1, i % 4 ? '#5a3a34' : '#6e4a40');
      r(g, x + 4, y - 40, 20, 3, '#5a3a34'); r(g, x - 20, y - 46, 20, 3, '#5a3a34');
      [[-22, -58, 14, '#e48cae'], [22, -54, 15, '#e48cae'], [0, -66, 18, '#f0a0be'], [-12, -76, 13, '#f8bcd2'], [14, -74, 13, '#f8bcd2'], [-28, -66, 9, '#f8bcd2'], [30, -62, 9, '#fcd4e2'], [2, -84, 10, '#fcd4e2']].forEach(k => kreis(g, x + k[0] + w, y + k[1], k[2], k[3]));
      for (let k = 0; k < 7; k++) { const p = (t * 0.25 + k / 7) % 1; r(g, x - 30 + (k * 23) % 62 + Math.sin(t * 2 + k) * 6 + p * 12, y - 60 + p * 60, 2, 1, '#ffc4d8'); }
      for (let k = 0; k < 9; k++) r(g, x - 34 + hash(k, Math.round(x)) % 68, y - 1, 2, 1, '#f8a8c4');
    },
    wohnhaus(g, x, y) {
      const t = jetzt();
      r(g, x - 38, y - 62, 76, 62, '#e8dcc4'); r(g, x - 38, y - 30, 76, 3, '#6a4632'); for (const k of [-38, -13, 11, 35]) r(g, x + k, y - 62, 3, 62, '#6a4632');
      r(g, x - 32, y - 54, 16, 18, '#f8f0d8'); r(g, x + 17, y - 54, 16, 18, '#ffe6a8'); for (const k of [-32, 17]) { r(g, x + k + 7, y - 54, 1, 18, '#6a4632'); r(g, x + k, y - 46, 16, 1, '#6a4632'); }
      r(g, x - 10, y - 25, 20, 25, '#7a5238'); r(g, x, y - 25, 1, 25, '#4a2e1e'); dach(g, x, y - 78, 94, 17, '#4a5878', '#64749a'); dach(g, x, y - 36, 86, 6, '#4a5878', '#64749a'); lampion(g, x - 24, y - 26, t); lampion(g, x + 24, y - 26, t);
    },
    // Spielhalle „16-Bit Hero“
    spielhalle(g, x, y) {
      const t = jetzt(), an = Math.sin(t * 13) > -0.95;
      r(g, x - 56, y - 84, 112, 84, '#3a3a5a'); r(g, x - 56, y - 88, 112, 5, '#5a5a80'); r(g, x - 50, y - 42, 100, 42, '#1a1a34');
      r(g, x - 48, y - 78, 96, 28, '#14142a'); for (let k = 0; k < 24; k++) { const f = (Math.floor(t * 8) + k) % 4 ? '#6a3a6a' : '#ffe86a'; r(g, x - 47 + k * 4, y - 77, 2, 2, f); r(g, x - 47 + k * 4, y - 53, 2, 2, f); }
      schrift(g, '16-BIT', x, y - 73, an ? '#4af0ff' : '#1a5a6a', 1); schrift(g, 'HERO', x, y - 66, an ? '#ff5aa8' : '#6a2a4a', 2);
      for (let k = 0; k < 4; k++) {   // Automaten im Inneren
        const ax = x - 44 + k * 24; r(g, ax, y - 34, 16, 34, ['#c83a4a', '#3a6ac8', '#c8a02a', '#3aa86a'][k]); r(g, ax + 2, y - 28, 12, 10, '#0a0a18'); r(g, ax + 2, y - 33, 12, 3, '#f4f4f4');
        const p = Math.floor(t * 5 + k * 3) % 9; r(g, ax + 3 + p, y - 21, 2, 2, '#ffffff'); r(g, ax + 11 - p, y - 25 + (p % 3), 2, 1, '#ff5a5a'); r(g, ax + 1, y - 16, 14, 3, '#2a2a3a'); r(g, ax + 4, y - 18, 1, 3, '#ff4a4a');
      }
      schein(g, x, y - 20, 50, '90,220,255', 0.12 + 0.04 * Math.sin(t * 9));
      gast(g, 2, x - 24, y, 1); gast(g, 7, x + 26, y, -1);
    },
    automat(g, x, y, e) {
      const t = jetzt(), s = seit(e) < 3; r(g, x - 9, y - 36, 18, 36, '#5a2a8a'); r(g, x - 9, y - 36, 18, 6, '#ffd24a'); schrift(g, 'STRM', x, y - 35, '#5a2a8a'); r(g, x - 7, y - 28, 14, 12, '#0a0818');
      const a = Math.abs(Math.sin(t * (s ? 14 : 4))) * 3; r(g, x - 5 + a, y - 22, 3, 5, '#5ab4ff'); r(g, x + 3 - a, y - 22, 3, 5, '#ff6a5a'); r(g, x - 6, y - 27, 5, 1, '#7aff7a'); r(g, x + 1, y - 27, s ? 1 : 5, 1, '#7aff7a');
      r(g, x - 9, y - 15, 18, 3, '#7a4aaa'); r(g, x - 5, y - 18, 1, 3, '#f4f4f4'); r(g, x + 2, y - 16, 2, 1, '#ff4a4a');
    },
    ramenladen(g, x, y) {
      const t = jetzt(); r(g, x - 46, y - 58, 92, 58, '#a85a3a'); r(g, x - 42, y - 40, 84, 24, '#ffdf9a'); r(g, x - 46, y - 18, 92, 18, '#6a3a28'); r(g, x - 48, y - 20, 96, 4, '#c88a5a');
      for (let k = 0; k < 6; k++) { const w = Math.sin(t * 2 + k) * 1; r(g, x - 41 + k * 14, y - 42, 12, 11 + w, '#c8322a'); r(g, x - 37 + k * 14, y - 38, 4, 4, '#fff0d8'); }
      gast(g, 1, x - 4, y - 16, 1, true); for (const k of [-32, 20, 34]) { r(g, x + k - 5, y - 25, 10, 2, '#f4f4f4'); r(g, x + k - 4, y - 23, 8, 3, '#c8322a'); for (let d = 0; d < 3; d++) r(g, x + k - 3 + d * 3 + Math.sin(t * 3 + d), y - 28 - (t * 7 + d * 4) % 10, 1, 3, 'rgba(255,255,255,.6)'); }
      dach(g, x, y - 72, 108, 15, '#5a3a4a', '#785062'); r(g, x - 24, y - 85, 48, 13, '#2a1a1a'); r(g, x - 23, y - 84, 46, 11, '#f4e8c8'); schrift(g, 'RAMEN', x, y - 81, '#c8322a'); lampion(g, x - 50, y - 50, t); lampion(g, x + 50, y - 50, t);
    },
    // Das Froschwesen-Schild vor dem Ramenladen (gurgelt bei Treffern)
    froschschild(g, x, y, e) {
      const s = seit(e), w = s < 1.2 ? Math.sin(s * 40) * 2 : 0, auf = s < 1.2 ? 4 : 0; x += w;
      r(g, x - 13, y - 5, 26, 5, '#4a3a34'); r(g, x - 11, y - 30, 22, 25, '#4ab49a'); r(g, x - 8, y - 18, 16, 12, '#c8e8b0'); r(g, x - 2, y - 40, 4, 11, '#ff8a3a'); r(g, x - 6, y - 36, 3, 7, '#ff8a3a'); r(g, x + 4, y - 36, 3, 7, '#ff8a3a');
      r(g, x - 11, y - 32, 8, 8, '#f8f4c0'); r(g, x + 3, y - 32, 8, 8, '#f8f4c0'); r(g, x - 7, y - 29, 3, 4, '#1a1a1a'); r(g, x + 5, y - 29, 3, 4, '#1a1a1a'); r(g, x - 8, y - 22, 16, 3 + auf, '#7a2a3a'); for (let k = 0; k < 4; k++) r(g, x - 7 + k * 4, y - 22, 2, 2, '#ffffff');
      r(g, x + 9, y - 14, 12, 3, '#f4f4f4'); r(g, x + 10, y - 11, 10, 5, '#c8322a'); r(g, x + 13, y - 17, 5, 3, '#ffe08a'); r(g, x - 15, y - 16, 5, 4, '#3a9a82');
    },
    // Burgtor mit Drachenwappen
    burgtor(g, x, y) {
      const t = jetzt(); for (const k of [-50, 42]) { r(g, x + k, y - 78, 9, 78, '#8a3a30'); r(g, x + k, y - 78, 3, 78, '#a84c3e'); r(g, x + k - 2, y - 6, 13, 6, '#8a8890'); }
      r(g, x - 56, y - 66, 112, 7, '#7a3028'); r(g, x - 41, y - 58, 20, 58, '#5a3a2a'); r(g, x + 21, y - 58, 20, 58, '#5a3a2a'); for (let k = 0; k < 5; k++) { r(g, x - 41, y - 52 + k * 11, 20, 2, '#3e2618'); r(g, x + 21, y - 52 + k * 11, 20, 2, '#3e2618'); }
      dach(g, x, y - 98, 134, 20, '#3a4a66', '#54688a'); kreis(g, x, y - 66, 9, '#e8b84a'); kreis(g, x, y - 66, 7, '#3a2a2a');
      for (let k = 0; k < 9; k++) { const a = k * 0.6; r(g, x + Math.cos(a) * 4, y - 67 + Math.sin(a) * 4, 2, 2, k < 5 ? '#6ad8ff' : '#7aff9a'); } lampion(g, x - 30, y - 58, t); lampion(g, x + 30, y - 58, t);
    },
    burgmauer(g, x, y) { r(g, x - 64, y - 40, 128, 40, '#ece4d4'); r(g, x - 64, y - 14, 128, 14, '#8f8d98'); for (let k = 0; k < 11; k++) r(g, x - 62 + k * 12, y - 12 + (k % 2) * 5, 9, 1, '#74727e'); for (let k = 0; k < 6; k++) r(g, x - 54 + k * 21, y - 30, 5, 5, '#5a4a4a'); dach(g, x, y - 48, 132, 8, '#4a5878', '#64749a'); },
    glocke(g, x, y, e) {
      const s = seit(e), w = s < 4 ? Math.sin(s * 5) * 5 * (1 - s / 4) : Math.sin(jetzt()) * 0.5;
      for (const k of [-24, 20]) r(g, x + k, y - 52, 5, 52, '#8a3a30'); r(g, x - 26, y - 50, 54, 4, '#7a3028'); dach(g, x, y - 66, 74, 15, '#3a4a66', '#54688a'); r(g, x - 1 + w / 2, y - 46, 2, 6, '#3a3a3a');
      for (let i = 0; i < 24; i++) { const b = 7 + Math.min(7, i * 0.7) + (i > 21 ? 2 : 0); r(g, x - b + w, y - 40 + i, b * 2, 1, i % 7 === 5 ? '#c89a4a' : '#6a7a5a'); } if (s < 1.5) { g.strokeStyle = `rgba(255,230,150,${1 - s / 1.5})`; g.beginPath(); g.arc(x, y - 28, 16 + s * 40, 0, 7); g.stroke(); }
    },
    dojo(g, x, y, e) {
      const t = jetzt(); r(g, x - 78, y - 68, 156, 68, '#5a3428'); r(g, x - 72, y - 62, 144, 54, '#d8b888'); r(g, x - 80, y - 8, 160, 8, '#7a4a34');
      for (let k = 0; k < 6; k++) if (k !== 2 && k !== 3) { const px = x - 70 + k * 24; r(g, px, y - 58, 20, 50, '#f8f0dc'); for (let a = 1; a < 3; a++) r(g, px + a * 7, y - 58, 1, 50, '#8a6448'); for (let a = 1; a < 4; a++) r(g, px, y - 58 + a * 13, 20, 1, '#8a6448'); }
      const kopf = (yy, c, h) => { for (let k = 0; k < 13; k++) { const px = x - 20 + k * 3.2, py = yy + Math.sin(k * 0.8 + t * 1.5) * 3; r(g, px, py, 4, 3, k > 10 ? h : c); } r(g, x + 21, yy + Math.sin(12 * 0.8 + t * 1.5) * 3, 2, 1, '#ffffff'); };
      r(g, x - 24, y - 60, 50, 38, '#e8d4a8'); r(g, x - 26, y - 62, 54, 3, '#8a3a30'); r(g, x - 26, y - 23, 54, 3, '#8a3a30'); kopf(y - 52, '#3a7ac8', '#6ab4ff'); kopf(y - 36, '#3aa85a', '#8affa0');   // zwei Drachen
      dach(g, x, y - 92, 184, 25, '#3a4a66', '#54688a'); for (const k of [-60, 60]) lampion(g, x + k, y - 62, t);
    },
    schriftrolle(g, x, y) { r(g, x - 9, y - 56, 18, 48, '#f4e8c8'); r(g, x - 11, y - 58, 22, 3, '#6a3a2a'); r(g, x - 11, y - 9, 22, 3, '#6a3a2a'); g.fillStyle = '#1a1420'; g.font = '10px serif'; g.textAlign = 'center'; ['龍', '頭', '蛇', '尾'].forEach((z, i) => g.fillText(z, x, y - 45 + i * 11)); g.textAlign = 'left'; },
    schwertstaender(g, x, y, e) { const s = seit(e); r(g, x - 14, y - 4, 28, 4, '#4a2a20'); for (const k of [-9, 7]) r(g, x + k, y - 16, 3, 12, '#6a3a2a'); r(g, x - 17, y - 15, 24, 2, '#dfe8f4'); r(g, x + 7, y - 16, 2, 4, '#e8b84a'); r(g, x + 9, y - 15, 9, 2, '#3a5aa8'); const p = (jetzt() * 0.6) % 2; if (p < 1 || s < 1) r(g, x - 17 + p * 24, y - 16, 2, 4, '#ffffff'); r(g, x - 3, y - 24, 1, 7, '#c8a0a0'); r(g, x - 3 + Math.sin(jetzt() * 2), y - 30, 1, 6, 'rgba(230,230,240,.6)'); },
    steinlaterne(g, x, y) { r(g, x - 6, y - 4, 12, 4, '#7a7884'); r(g, x - 2, y - 16, 5, 12, '#8f8d98'); r(g, x - 6, y - 26, 13, 10, '#8f8d98'); r(g, x - 3, y - 24, 7, 6, '#ffd890'); r(g, x - 9, y - 30, 19, 4, '#74727e'); r(g, x - 2, y - 33, 5, 3, '#74727e'); schein(g, x, y - 21, 20, '255,200,110', 0.22 + 0.05 * Math.sin(jetzt() * 5 + x)); },

    // ---------- Taverne ----------
    // Theke mit Fässern, Flaschenregal und Gästen
    theke(g, x, y) {
      const t = jetzt(); r(g, x - 62, y - 88, 124, 50, '#3a2212'); for (let e = 0; e < 3; e++) { r(g, x - 60, y - 74 + e * 16, 120, 3, '#8a5c34'); for (let k = 0; k < 14; k++) if (hash(k, e) % 5) { const h = 6 + hash(k, e + 9) % 5; r(g, x - 57 + k * 8.4, y - 74 + e * 16 - h, 4, h, ['#4a9a5a', '#c86a3a', '#4a7ac8', '#c8a02a', '#a04a8a'][hash(k, e + 3) % 5]); r(g, x - 56 + k * 8.4, y - 76 + e * 16 - h, 2, 2, '#e8d8b0'); } }
      r(g, x - 60, y - 24, 120, 24, '#6a4022'); r(g, x - 64, y - 27, 128, 5, '#a86c3c'); for (let k = 0; k < 6; k++) r(g, x - 56 + k * 20, y - 19, 14, 15, '#54321a'); krug(g, x - 40, y - 27); krug(g, x + 14, y - 27); kerze(g, x + 40, y - 27, t); kreis(g, x + 54, y - 35, 7, '#8a5a32'); r(g, x + 48, y - 38, 13, 1, '#3a3a40'); r(g, x + 48, y - 32, 13, 1, '#3a3a40');
    },
    faesser(g, x, y) { for (const [dx, dy] of [[-13, 0], [13, 0], [0, -20]]) { kreis(g, x + dx, y - 11 + dy, 11, '#6a4022'); kreis(g, x + dx, y - 11 + dy, 9, '#9a6436'); r(g, x + dx - 9, y - 15 + dy, 18, 1, '#54321a'); r(g, x + dx - 9, y - 8 + dy, 18, 1, '#54321a'); r(g, x + dx - 1, y - 9 + dy, 3, 4, '#3a3a40'); } const p = (jetzt() * 0.8) % 1; r(g, x + 13, y - 4 + p * 4, 1, 2, '#ffd24a'); },
    // Runder Tisch mit zwei Gästen, die abwechselnd trinken
    stammtisch(g, x, y, e) {
      const t = jetzt(), n = (e && e.idx) || 0; gast(g, n, x - 15, y - 9, 1, true); gast(g, n + 3, x + 15, y - 9, -1, true);
      r(g, x - 21, y - 14, 42, 4, '#a86c3c'); r(g, x - 21, y - 10, 42, 1, '#54321a'); r(g, x - 3, y - 10, 6, 8, '#6a4022'); r(g, x - 10, y - 2, 20, 2, '#54321a');
      const d = Math.sin(t * 0.9 + n) > 0.6; krug(g, x - 12, y - (d ? 21 : 14)); krug(g, x + 7, y - (Math.sin(t * 0.9 + n + 3) > 0.6 ? 21 : 14)); for (let k = 0; k < 3; k++) { r(g, x - 4 + k * 4, y - 16, 3, 2, '#f4e8c8'); r(g, x - 3 + k * 4, y - 16, 1, 1, '#c83a3a'); }
    },
    // Der Streamer-Tisch: Karten, Webcam, reduzierter Orangensaft
    safttisch(g, x, y, e) { const t = jetzt(), leer = seit(e) < 6; r(g, x - 20, y - 14, 40, 4, '#a86c3c'); r(g, x - 17, y - 10, 3, 10, '#54321a'); r(g, x + 14, y - 10, 3, 10, '#54321a'); r(g, x - 16, y - 27, 8, 13, '#ff9a2a'); r(g, x - 14, y - 30, 4, 3, '#f4f4f4'); r(g, x - 15, y - 23, 6, 5, '#ffe08a'); r(g, x - 4, y - 21, 5, 7, 'rgba(220,240,255,.7)'); if (!leer) r(g, x - 4, y - 18, 5, 4, '#ff9a2a'); for (let k = 0; k < 3; k++) r(g, x + 6 + k * 4, y - 17 - (k === 1 ? 2 : 0), 4, 4, '#b07a3a'); r(g, x + 16, y - 20, 4, 4, '#2a2a34'); r(g, x + 17, y - 19, 1, 1, t % 1 < 0.5 ? '#ff3a3a' : '#5a1a1a'); },
    staubberg(g, x, y, e) { const t = jetzt(), s = seit(e); for (let i = 0; i < 16; i++) r(g, x - 4 - i * 1.3, y - 16 + i, 8 + i * 2.6, 1, i % 3 ? '#6a9ad8' : '#a8d0ff'); for (let k = 0; k < (s < 3 ? 30 : 7); k++) { const p = (t * 0.5 + hash(k) % 100 / 100) % 1; r(g, x - 20 + hash(k, 3) % 40, y - 10 - p * (s < 3 ? 80 : 26), 1, 2, `rgba(180,220,255,${1 - p})`); } schein(g, x, y - 8, 26, '110,170,255', 0.25); },
    // Spielbrett mit Katapult: feuert beim Benutzen
    spielbrett(g, x, y, e) {
      const s = seit(e); r(g, x - 30, y - 18, 60, 5, '#c89a5a'); r(g, x - 28, y - 16, 56, 2, '#7aa85a'); r(g, x - 25, y - 13, 4, 13, '#6a4022'); r(g, x + 21, y - 13, 4, 13, '#6a4022'); for (let k = 0; k < 4; k++) r(g, x - 9 + k * 6, y - 20, 4, 3, k % 2 ? '#c8a02a' : '#8a8a9a');
      r(g, x + 17, y - 30, 10, 12, '#8a8a94'); r(g, x + 16, y - 33, 3, 3, '#8a8a94'); r(g, x + 21, y - 33, 3, 3, '#8a8a94'); r(g, x + 26, y - 33, 2, 3, '#8a8a94'); r(g, x + 21, y - 24, 3, 6, '#3a2a24');
      r(g, x - 27, y - 21, 12, 3, '#6a4022'); r(g, x - 26, y - 20, 3, 3, '#3a2212'); r(g, x - 18, y - 20, 3, 3, '#3a2212'); const hoch = s < 0.5; r(g, hoch ? x - 21 : x - 27, hoch ? y - 32 : y - 25, hoch ? 2 : 9, hoch ? 11 : 2, '#a86c3c');
      if (s < 0.8) { const p = s / 0.8; r(g, x - 20 + p * 40, y - 30 - Math.sin(p * Math.PI) * 28, 4, 4, '#4a4a54'); } else if (s < 1.6) for (let k = 0; k < 8; k++) r(g, x + 20 + Math.cos(k) * (s - 0.8) * 26, y - 26 + Math.sin(k) * (s - 0.8) * 20, 3, 3, '#ffb040');
    },
    tafel(g, x, y) { r(g, x - 23, y - 48, 46, 34, '#8a5c34'); r(g, x - 21, y - 46, 42, 30, '#24443a'); schrift(g, 'VALUE', x, y - 43, '#f4f4e8'); schrift(g, '2 > 1', x, y - 34, '#ffe08a'); schrift(g, 'LEKTION 1', x, y - 25, '#a8d8b8'); r(g, x - 19, y - 14, 3, 14, '#8a5c34'); r(g, x + 16, y - 14, 3, 14, '#8a5c34'); },
    // Bühne des Barden-Hais: Vorhang, Scheinwerfer, Lok fährt beim Schnauf-Lied
    buehne(g, x, y) {
      const t = jetzt(), lied = Spiel.jukebox || Konzert.radio() || ''; r(g, x - 62, y - 104, 124, 104, '#4a1a24'); for (let k = 0; k < 16; k++) r(g, x - 60 + k * 8 + Math.sin(t + k) * 0.6, y - 100, 4, 96, k % 2 ? '#8a2a38' : '#6a2030'); for (const k of [-66, 54]) { r(g, x + k, y - 108, 12, 108, '#a83a48'); r(g, x + k + 3, y - 108, 2, 108, '#c85a64'); } for (let k = 0; k < 9; k++) kreis(g, x - 56 + k * 14, y - 105, 8, k % 2 ? '#a83a48' : '#8a2a38');
      const farbe = lied.includes('chugga') ? '140,220,255' : lied.includes('feuer') ? '255,200,90' : lied.includes('naxx') ? '140,255,140' : '255,230,170';
      for (const q of [-40, 40]) { g.fillStyle = `rgba(${farbe},${0.13 + 0.05 * Math.sin(t * 4 + q)})`; g.beginPath(); g.moveTo(x + q, y - 100); g.lineTo(x - 26 + Math.sin(t + q) * 12, y); g.lineTo(x + 26 + Math.sin(t + q) * 12, y); g.closePath(); g.fill(); }
      r(g, x - 66, y - 5, 132, 5, '#a86c3c'); r(g, x - 66, y - 5, 132, 1, '#c88a54');
      r(g, x + 32, y - 30, 26, 25, '#5a3420'); r(g, x + 34, y - 27, 22, 10, '#3a2212'); for (let k = 0; k < 5; k++) r(g, x + 36 + k * 4, y - 17 + (Math.floor(t * 6) % 5 === k ? 1 : 0), 3, 3, '#f4f4e8');
      if (lied.includes('chugga')) {   // kleine Schneelok
        const lx = x - 100 + (t * 36) % 200, ly = y - 66 - Math.abs(Math.sin(t * 9)); r(g, x - 66, y - 57, 132, 2, '#5a5a6a'); r(g, lx - 14, ly - 6, 20, 9, '#6ab4e8'); r(g, lx - 14, ly - 13, 9, 9, '#4a8ac8'); r(g, lx - 12, ly - 11, 5, 4, '#ffe8a0'); r(g, lx + 1, ly - 12, 4, 6, '#3a3a4a'); for (let k = 0; k < 5; k++) r(g, lx + 6 + k, ly + 3 - k * 1.5, 1, k * 1.5 + 3, '#e8f4ff'); for (const w of [-11, -4, 3]) r(g, lx + w, ly + 3, 5, 5, '#2a2a34'); for (let k = 0; k < 5; k++) kreis(g, lx + 1 - k * 7, ly - 17 - k * 3 - Math.sin(t * 5 + k), 2 + (k >> 1), `rgba(240,250,255,${0.8 - k * 0.14})`);
      }
    },
    arenatruhe(g, x, y, e) { const s = seit(e) < 4; r(g, x - 11, y - 12, 22, 12, '#8a5c34'); r(g, x - 11, y - (s ? 22 : 16), 22, 5, '#a86c3c'); r(g, x - 2, y - 11, 4, 5, '#ffd24a'); for (let k = 0; k < 3; k++) { r(g, x - 9 + k * 7, y - 30, 5, 5, '#3a2212'); schrift(g, 'X', x - 6 + k * 7, y - 30, '#ff4a4a'); } if (s) { r(g, x - 9, y - 17, 18, 5, '#1a1010'); r(g, x - 2, y - 16, 3, 2, '#9ac8ff'); } },
    gemaelde(g, x, y) { const oy = y - 108; r(g, x - 31, oy, 62, 34, '#c8a02a'); r(g, x - 28, oy + 3, 56, 28, '#3a4a5a'); ['david', 'marian', 'felix', 'julia', 'patze'].forEach((id, i) => { const img = Sprites.figur(id, DATA.figuren[id] || DATA.npcs[id]).idle.r; g.drawImage(img, 2, 1, 14, 16, Math.round(x - 28 + i * 11), oy + 14, 14, 16); }); schrift(g, 'S3', x, oy + 6, '#ffe08a'); },
    schlafhund(g, x, y, e) { const t = jetzt(), b = Math.sin(t * 2) > 0 ? 1 : 0, s = seit(e) < 2; r(g, x - 16, y - 2, 32, 2, '#a83a48'); r(g, x - 9, y - 8 - b, 17, 6 + b, '#1c1c22'); r(g, x + 5, y - 9 - (s ? 4 : 0), 8, 7, '#1c1c22'); r(g, x + 11, y - 5 - (s ? 4 : 0), 3, 2, '#c89a7a'); r(g, x - 13, y - 5 - (s && Math.floor(t * 12) % 2 ? 4 : 0), 5, 2, '#1c1c22'); if (!s) schrift(g, 'Z', x + 14 + Math.sin(t) * 2, y - 18 - (t * 4) % 8, '#ffffff'); },
    leuchter(g, x, y) { const t = jetzt(), w = Math.sin(t * 0.9 + x) * 2; r(g, x + w / 2, 27, 1, 20, '#2a2a30'); r(g, x - 18 + w, 47, 37, 3, '#4a3018'); for (let k = 0; k < 4; k++) kerze(g, x - 17 + k * 11 + w, 47, t); schein(g, x + w, 48, 60, '255,180,80', 0.16); },

    // ---------- Sturm-Nexus ----------
    grabstein(g, x, y, e) { const n = (e && e.idx) || 0; r(g, x - 7, y - 16, 14, 16, '#5c5470'); r(g, x - 5, y - 19, 10, 3, '#5c5470'); r(g, x - 7, y - 16, 2, 16, '#746a8c'); schrift(g, n % 2 ? 'RIP' : 'GG', x, y - 13, '#2a2238'); r(g, x - 10, y - 2, 20, 2, '#4a6a3a'); if (seit(e) < 3) { const s = seit(e); g.globalAlpha = 1 - s / 3; r(g, x - 5, y - 24 - s * 12, 10, 12, '#c8f0ff'); r(g, x - 3, y - 20 - s * 12, 2, 3, '#1a2a3a'); r(g, x + 2, y - 20 - s * 12, 2, 3, '#1a2a3a'); g.globalAlpha = 1; } },
    vogelscheuche(g, x, y, e) { const w = Math.sin(jetzt() * 1.5 + x) * 2 + (seit(e) < 1 ? 5 : 0); r(g, x - 1, y - 36, 3, 36, '#5a4028'); r(g, x - 15, y - 26 + w / 2, 31, 3, '#5a4028'); r(g, x - 7, y - 27, 15, 14, '#6a4a7a'); r(g, x - 5, y - 38, 11, 10, '#e8902a'); r(g, x - 3, y - 35, 2, 2, '#2a1000'); r(g, x + 3, y - 35, 2, 2, '#2a1000'); r(g, x - 2, y - 31, 6, 1, '#2a1000'); r(g, x + 9, y - 32 + w / 2, 6, 5, '#05030a'); r(g, x + 15, y - 31 + w / 2, 2, 1, '#e8a04a'); },
    // Verfallene Festung mit Fahnen
    ruine(g, x, y) { const t = jetzt(); r(g, x - 32, y - 66, 20, 66, '#3c3150'); r(g, x + 14, y - 44, 20, 44, '#3c3150'); r(g, x - 12, y - 28, 26, 28, '#322844'); for (let k = 0; k < 3; k++) r(g, x - 32 + k * 8, y - 72, 5, 7, '#3c3150'); for (let k = 0; k < 14; k++) r(g, x - 30 + hash(k) % 60, y - 8 - (hash(k, 2) % 30), 6, 1, '#544868'); r(g, x - 26, y - 52, 6, 10, '#8affc8'); schein(g, x - 23, y - 47, 18, '120,255,190', 0.3 + 0.1 * Math.sin(t * 4)); for (let k = 0; k < 15; k++) r(g, x + 23 + k, y - 62 + Math.sin(t * 4 + k * 0.5) * 2, 1, 10 - k * 0.4, '#7a4ac8'); r(g, x + 22, y - 66, 2, 24, '#8a7aa0'); },
    kuerbisse(g, x, y) { const f = Math.sin(jetzt() * 9 + x) > -0.7 ? '#ffe06a' : '#c87a1a'; for (const [dx, w] of [[-10, 12], [5, 9]]) { r(g, x + dx, y - w * 0.8, w, w * 0.8, '#d87a22'); r(g, x + dx + w / 2, y - w * 0.8 - 3, 2, 3, '#4a6a3a'); r(g, x + dx + 2, y - w * 0.6, 2, 2, f); r(g, x + dx + w - 4, y - w * 0.6, 2, 2, f); r(g, x + dx + 3, y - w * 0.3, w - 6, 1, f); } schein(g, x, y - 4, 18, '255,160,50', 0.2); },

    // ---------- Karussell ----------
    zinsen(g, x, y, e) { const t = jetzt(), auf = seit(e) < 2; for (let s = 0; s < 5; s++) for (let k = 0; k < 6; k++) { r(g, x - 22 + s * 9, y - 3 - k * 3 - (auf ? Math.abs(Math.sin(t * 9 + s)) * 6 : 0), 7, 2, k % 2 ? '#ffd24a' : '#e8a82a'); } schrift(g, '50', x, y - 32, '#ffe68a'); const p = Math.floor(t * 4) % 5; r(g, x - 20 + p * 9, y - 21, 2, 2, '#ffffff'); },
    // Kleiner Pinguin-Begleiter, der hüpft und tanzt
    pinguin(g, x, y, e) { const t = jetzt(), tanz = seit(e) < 4, h = Math.abs(Math.sin(t * (tanz ? 10 : 3) + x)) * (tanz ? 8 : 2); y -= h; r(g, x - 6, y - 16, 12, 14, '#3a5ab8'); r(g, x - 4, y - 12, 8, 10, '#f4f8ff'); r(g, x - 4, y - 14, 2, 2, '#1a1020'); r(g, x + 2, y - 14, 2, 2, '#1a1020'); r(g, x - 1, y - 12, 3, 2, '#ffa83a'); r(g, x - 5, y - 2, 4, 2, '#ffa83a'); r(g, x + 1, y - 2, 4, 2, '#ffa83a'); const f = tanz ? Math.sin(t * 20) * 4 : 0; r(g, x - 8, y - 11 + f, 2, 6, '#2a4a9a'); r(g, x + 6, y - 11 - f, 2, 6, '#2a4a9a'); r(g, x - 4, y - 18, 8, 2, '#ffd24a'); },
    ambossbank(g, x, y) { const t = jetzt(); r(g, x - 24, y - 30, 48, 3, '#6a508e'); for (let k = 0; k < 4; k++) { const yy = y - 38 + Math.sin(t * 2 + k) * 2; r(g, x - 21 + k * 12, yy, 7, 7, ['#ff7a5a', '#7ae8ff', '#c8ff8a', '#ffd24a'][k]); r(g, x - 19 + k * 12, yy + 2, 3, 3, '#ffffff'); } r(g, x - 21, y - 27, 3, 27, '#6a508e'); r(g, x + 18, y - 27, 3, 27, '#6a508e'); r(g, x - 9, y - 14, 18, 5, '#5a5a6e'); r(g, x - 4, y - 9, 8, 9, '#48485a'); if (t % 1.4 < 0.2) for (let k = 0; k < 5; k++) r(g, x - 6 + k * 3, y - 18 - k % 3 * 2, 1, 1, '#ffe06a'); },
    tribuene(g, x, y) { const t = jetzt(); for (let e = 0; e < 2; e++) { r(g, x - 44 + e * 4, y - 14 - e * 14, 88 - e * 8, 14, e ? '#5c4488' : '#6c5298'); for (let k = 0; k < 6; k++) { const h = Math.max(0, Math.sin(t * 4 + k * 0.9 + e)) * 3, c = ['#ff8ac8', '#7ae8ff', '#ffd24a', '#a0ff9a'][hash(k, e) % 4]; r(g, x - 36 + k * 13, y - 23 - e * 14 - h, 8, 9, c); r(g, x - 34 + k * 13, y - 21 - e * 14 - h, 1, 2, '#1a1020'); r(g, x - 31 + k * 13, y - 21 - e * 14 - h, 1, 2, '#1a1020'); } } },

    // ---------- Klötzchenwelt ----------
    schwein(g, x, y, e) { const t = jetzt() + x, s = seit(e), lx = x + Math.sin(t * 0.5) * 14, d = Math.cos(t * 0.5) > 0 ? 1 : -1, f = Math.floor(t * 4) % 2, h = s < 1 ? Math.sin(s * Math.PI) * 14 : 0; y -= h; r(g, lx - 9, y - 12, 18, 8, '#f0a0a0'); r(g, lx + (d > 0 ? 7 : -15), y - 15, 8, 8, '#f4b0b0'); r(g, lx + (d > 0 ? 14 : -16), y - 11, 2, 3, '#d87a7a'); r(g, lx + (d > 0 ? 12 : -13), y - 13, 1, 1, '#1a1a1a'); r(g, lx - 8, y - 4, 4, 4 - f, '#d88a8a'); r(g, lx + 4, y - 4, 4, 3 + f, '#d88a8a'); },
    schaf(g, x, y) { const t = jetzt() + x, f = Math.sin(t) > 0 ? 3 : 0; r(g, x - 9, y - 15, 18, 11, '#f0f0f0'); r(g, x + 7, y - 15 + f, 7, 7, '#c8a890'); r(g, x + 7, y - 17 + f, 6, 3, '#f0f0f0'); r(g, x + 11, y - 13 + f, 1, 1, '#1a1a1a'); r(g, x - 7, y - 4, 4, 4, '#c8a890'); r(g, x + 3, y - 4, 4, 4, '#c8a890'); },
    blumen(g, x, y) { const w = Math.sin(jetzt() * 1.5 + x); [[-9, '#e83a3a'], [-2, '#ffd24a'], [6, '#e8e8f8'], [12, '#e83a3a']].forEach(([d, c], i) => { r(g, x + d, y - 6, 1, 6, '#3a8a2a'); r(g, x + d - 1 + w * (i % 2), y - 8, 3, 3, c); }); r(g, x - 14, y - 4, 2, 4, '#4a9a34'); r(g, x + 3, y - 5, 2, 5, '#4a9a34'); },
    fackel(g, x, y) { const t = jetzt(); r(g, x - 1, y - 14, 2, 14, '#7a5632'); r(g, x - 2, y - 18 - Math.floor(t * 7) % 2, 4, 5, '#ffd24a'); r(g, x - 1, y - 16, 2, 3, '#ff8a2a'); schein(g, x, y - 16, 22, '255,190,80', 0.25); },
    kuchen(g, x, y, e) { const n = seit(e) < 8 ? 5 : 0; r(g, x - 8, y - 8, 16 - n, 8, '#a86a3a'); r(g, x - 8, y - 9, 16 - n, 4, '#fff4f0'); r(g, x - 5, y - 10, 2, 2, '#e83a3a'); r(g, x + 1, y - 10, 2, 2, '#e83a3a'); schrift(g, '1', x, y - 18, '#ffd24a'); },
    feld(g, x, y) { const w = Math.sin(jetzt() * 1.4 + x); r(g, x - 28, y - 2, 56, 2, '#5a3a22'); for (let k = 0; k < 11; k++) { r(g, x - 26 + k * 5, y - 11, 1, 10, '#b89a2a'); r(g, x - 27 + k * 5 + (w > 0 ? 1 : 0), y - 13, 3, 4, '#e8c84a'); } },

    // ---------- Party + Season 3 ----------
    buffet(g, x, y, e) { const t = jetzt(); r(g, x - 34, y - 16, 68, 4, '#f4f4f4'); r(g, x - 34, y - 12, 68, 8, '#d8dcec'); r(g, x - 30, y - 4, 3, 4, '#6a4a32'); r(g, x + 27, y - 4, 3, 4, '#6a4a32'); r(g, x - 28, y - 23, 22, 7, '#3a3a44'); r(g, x - 27, y - 20, 20, 2, '#ff7a2a'); for (let k = 0; k < 3; k++) r(g, x - 24 + k * 6 + Math.sin(t * 3 + k), y - 27 - (t * 6 + k * 3) % 9, 1, 3, 'rgba(255,255,255,.5)'); for (let k = 0; k < 4; k++) { r(g, x + 2 + k * 5, y - 22, 2, 6, 'rgba(230,240,255,.8)'); r(g, x + 1 + k * 5, y - 25, 4, 4, '#ffe08a'); } r(g, x + 24, y - 27, 5, 11, '#2a6a3a'); r(g, x + 25, y - 31, 3, 4, '#ffd24a'); if (seit(e) < 3) for (let k = 0; k < 6; k++) r(g, x - 22 + k * 3, y - 24 + Math.sin(t * 9 + k) * 2, 2, 5, '#ffe06a'); },
    ballons(g, x, y) { const t = jetzt(); ['#ff4a6a', '#ffd24a', '#5ab4ff'].forEach((c, i) => { const w = Math.sin(t * 1.2 + i * 2 + x) * 3, bx = x - 9 + i * 9 + w, by = y - 54 - (i % 2) * 9; for (let k = 0; k < 9; k++) r(g, bx + (x - bx) * k / 9, by + 6 + (y - by - 6) * k / 9, 1, 3, 'rgba(220,220,240,.5)'); kreis(g, bx, by, 6, c); r(g, bx - 3, by - 3, 2, 2, '#ffffff'); }); },
    girlande(g, x, y) { const t = jetzt(); for (let k = 0; k < 20; k++) { const gy = 58 + Math.sin(k / 19 * Math.PI) * 14 + Math.sin(t * 1.3 + k * 0.3); r(g, x - 60 + k * 6, gy, 6, 1, '#4a4a6a'); r(g, x - 58 + k * 6, gy + 1, 3, 4, ['#ff4a6a', '#ffd24a', '#5ab4ff', '#7aff9a'][k % 4]); } },
    schneemann2(g, x, y) { kreis(g, x, y - 8, 8, '#eef4ff'); kreis(g, x, y - 20, 6, '#ffffff'); r(g, x - 2, y - 22, 1, 1, '#1a1a1a'); r(g, x + 2, y - 22, 1, 1, '#1a1a1a'); r(g, x, y - 20, 5, 1, '#ff8a2a'); for (let k = 0; k < 9; k++) r(g, x - k / 2, y - 26 - 9 + k, k, 1, k % 3 ? '#ff4a6a' : '#ffd24a'); },
    roehre(g, x, y, e) { const t = jetzt(), s = seit(e) < 4; r(g, x - 24, y - 15, 48, 3, '#7a5a34'); r(g, x - 21, y - 12, 3, 12, '#5a4024'); r(g, x + 18, y - 12, 3, 12, '#5a4024'); r(g, x - 18, y - 38, 28, 23, '#c8bc98'); r(g, x - 15, y - 35, 22, 16, s ? '#10204a' : '#101a14'); if (s) { schrift(g, 'PING', x - 4, y - 33, '#6aff8a'); schrift(g, '999', x - 4, y - 26, '#ff5a5a'); } else for (let k = 0; k < 4; k++) r(g, x - 13, y - 33 + k * 3, 3 + (hash(k) + Math.floor(t * 2)) % 14, 1, '#6aff8a'); r(g, x + 13, y - 19, 8, 4, '#3a3a34'); r(g, x + 15, y - 18, 1, 1, t % 0.6 < 0.3 ? '#6aff6a' : '#ff5a3a'); },
    pokal(g, x, y) { r(g, x - 24, y - 50, 48, 3, '#7a5a34'); for (let k = 0; k < 3; k++) { const px = x - 16 + k * 16; r(g, px - 4, y - 60, 8, 6, '#a87a4a'); r(g, px - 1, y - 54, 2, 3, '#a87a4a'); r(g, px - 3, y - 51, 6, 1, '#8a6238'); } schrift(g, 'BRONZE', x, y - 69, '#e8b078'); },
  });

  // =================================================================
  //  EASTER EGGS
  // =================================================================
  function melde(id, e) {
    const F = (DATA.funde || {})[id]; if (!F) return null;
    const alle = Object.keys(DATA.funde).filter(k => (DATA.funde[k].kapitel || 'k3') === (F.kapitel || 'k3'));   // jedes Kapitel zählt für sich
    if (e) e.fundT = jetzt();
    if (F.ton) Sound.sfx(F.ton);
    if (!Spiel.flag('fund_' + id)) {
      Spiel.setze('fund_' + id); Spiel.zaehle('easterEggs');
      const n = alle.filter(k => Spiel.flag('fund_' + k)).length;
      UI.toast(`Easter Egg gefunden: ${F.name} (${n}/${alle.length})`, '#ffb4f0');
      if (n === alle.length) { UI.toast('ALLE EASTER EGGS! Titel: Nudel-Archäologe', '#ffd24a'); Welt.effektBei('spieler', 'konfetti'); Sound.sfx('legendaer'); Rekorde.melde('funde', { kapitel: F.kapitel || 'k3' }); }
      Spiel.speichern();
    }
    return F;
  }
  function fund(e) { const F = melde(e.fund, e); if (F && F.start) { DATA.dialoge['fund_' + e.fund] = { start: F.start }; Dialog.start('fund_' + e.fund); } }

  let schildCd = 0;
  function update(dt) {   // Froschschild reagiert auf Schüsse
    schildCd = Math.max(0, schildCd - dt);
    if (Welt.gebietId !== 'k3_eskorte' || schildCd > 0 || !Eskorte.zustand) return;
    const e = Welt.objekte.find(o => o.fund === 'murloc');
    if (e && Eskorte.zustand.schuesse.some(p => Math.abs(p.x - e.px) < 14 && p.y > e.py - 40 && p.y < e.py)) { schildCd = 1.2; melde('murloc', e); UI.blase(e, 'Mrglglgl!', 1.2); }
  }

  return { himmel, mitte, vorne, fund, update, schrift, schein, h: { r, hash, kreis, verlauf, reihe, schrift, schein, seit, jetzt } };
})();
window.Kulisse = Kulisse;
