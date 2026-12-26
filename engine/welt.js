// =====================================================================
//  WELT – Gebiet laden, Physik, Spielerfigur, Objekte, Zeichnen
// =====================================================================
const Welt = (() => {
  const T = 16, VW = 384, VH = 208;
  const FEST = new Set(['#', '=', 'X', 'H', 'L', 'B']);   // H = Holzstamm, L = Laub, B = Obsidian (unzerstörbar)

  // Spielphysik (zum Feintunen)
  const PHYSIK = {
    laufen: 92,        // Pixel/Sekunde
    sprung: 330,       // Absprung-Geschwindigkeit
    schwerkraft: 900,
    maxFall: 420,
    dash: 280,
  };

  let def = null, gebietId = null, karte = [], B = 0, H = 0, kachelBild = null;
  let objekte = [], kamX = 0, zeit = 0;
  let raetselStand = {};
  // Plattformen, die zur Laufzeit entstehen (z. B. im Bosskampf): { x, y, w } in Pixeln, von unten durchspringbar
  let dynPlattformen = [];
  let sterne = [], flocken = [];
  let ziel = null;

  const spieler = {
    x: 0, y: 0, vx: 0, vy: 0, w: 10, h: 22, blick: 1,
    amBoden: false, coyote: 0, sprungPuffer: 0, animT: 0, idleT: 0,
    idleGesagt: false, schlaeft: false, zzzT: 0, dashT: 0, cd: 0, cdMax: 1,
    bloodlustT: 0, attached: null, sicher: { x: 0, y: 0 },
  };

  // ---------------- Hilfsfunktionen ----------------
  const hash = (a, b = 0, c = 0) => {
    let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    return (h ^ (h >>> 16)) >>> 0;
  };
  const zufall = arr => arr[Math.floor(Math.random() * arr.length)];
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  function kachel(tx, ty) {
    if (ty < 0 || ty >= H || tx < 0 || tx >= B) return '.';
    return karte[ty][tx];
  }
  function istFest(tx, ty) {
    if (ty < 0 || ty >= H) return false;
    if (tx < 0 || tx >= B) return true;
    return FEST.has(karte[ty][tx]);
  }
  function bodenZeile(x) {
    for (let y = 0; y < H; y++) if (FEST.has(kachel(x, y))) return y;
    return H - 1;
  }
  function sichtbar(e) {
    const liste = v => v == null ? [] : (Array.isArray(v) ? v : [v]);
    if (!liste(e.wenn).every(f => Spiel.flag(f))) return false;
    if (liste(e.wennNicht).some(f => Spiel.flag(f))) return false;
    if (e.ohneSpieler && e.id === Spiel.figur) return false;   // eigene Figur nicht doppelt zeigen
    return true;
  }
  function torOffen(e) { return Spiel.flag(e.flag); }

  // ---------------- Gebiet laden ----------------
  // Verlorene LP bleiben als roter Kristall im Gebiet liegen. So kann man sich nie endgültig ruinieren.
  // Gemerkt in Spiel.stats.lpWeg = { gebiet: { lp, x, y } }
  function lpVerloren(n) {
    if (n > 0 && !BossKampf.aktiv) {
      const w = Spiel.stats.lpWeg = Spiel.stats.lpWeg || {}, alt = w[gebietId], s = spieler.sicher, tx = Math.floor(s.x / T), ty = Math.round(s.y / T);
      const ok = d => { for (let k = 0; k !== d + Math.sign(d); k += Math.sign(d)) { const x = tx + k; if (x < 1 || x >= B - 1 || !istFest(x, ty) || istFest(x, ty - 1) || objekte.some(e => e.typ === 'tor' && e.x === x && !torOffen(e))) return false; } return true; };
      const d = [4, -4, 3, -3, 2, -2].find(ok) || 0;   // ein paar Schritte entfernt, aber immer zu Fuß erreichbar
      w[gebietId] = { lp: n + (alt ? alt.lp : 0), x: (tx + d) * T + 8, y: ty * T };
    }
    objekte = objekte.filter(e => !e.verloren);
    const v = (Spiel.stats.lpWeg || {})[gebietId];
    if (v) objekte.push({ typ: 'kristall', verloren: true, lp: v.lp, px: v.x, py: v.y, x: Math.floor(v.x / T), idx: 'verloren', phase: 0, label: v.lp + ' LP' });
  }

  function laden(id, spawnName) {
    def = DATA.gebiete[id];
    if (!def) { console.error('Gebiet fehlt:', id); return; }
    gebietId = id;
    H = def.karte.length;
    B = Math.max(...def.karte.map(r => r.length));
    karte = def.karte.map(r => r.padEnd(B, '.'));
    // Bereits gesprengte Bereiche bleiben gesprengt (gebiet.sprengzonen: { flag, x0, x1, y0, y1 })
    for (const z of def.sprengzonen || []) {
      if (!Spiel.flag(z.flag)) continue;
      for (let ty = z.y0; ty <= z.y1; ty++) for (let tx = z.x0; tx <= z.x1; tx++) karte[ty] = karte[ty].slice(0, tx) + '.' + karte[ty].slice(tx + 1);
    }
    kachelBild = kachelnRendern();
    raetselStand = {};
    effekte.length = 0;
    dynPlattformen = [];
    objekte = (def.objekte || []).map((o, i) => {
      const e = Object.assign({}, o);
      e.px = o.x * T + 8;
      e.py = (o.y != null ? o.y : bodenZeile(o.x)) * T;
      e.phase = Math.random() * 10;
      e.barkT = 2 + Math.random() * 4;
      e.blickJetzt = o.blick || 1;
      e.idx = i;
      if (e.typ === 'camp' && e.xp != null && !e.label) e.label = e.xp + ' XP';
      if (e.typ === 'swirlies') { e.kreise = []; e.spawnT = 0.5; }
      if (e.typ === 'hund') { e.richtung = 1; e.animT = 0; }
      return e;
    });
    lpVerloren(0);
    const sp = (def.spawns || {})[spawnName] || Object.values(def.spawns || {})[0] || { x: 2 };
    Object.assign(spieler, {
      x: sp.x * T + 8, y: (sp.y != null ? sp.y : bodenZeile(sp.x)) * T,
      vx: 0, vy: 0, dashT: 0, bloodlustT: 0, buschT: 0, imBusch: false, attached: null, schlaeft: false, idleT: 0, idleGesagt: false, unverwundbar: 0,
    });
    spieler.sicher = { x: spieler.x, y: spieler.y };
    kamX = Math.max(0, Math.min(B * T - VW, spieler.x - VW / 2));

    sterne = [];
    for (let i = 0; i < 70; i++) {
      const h = hash(i, id.length);
      sterne.push({ x: h % (VW * 2), y: (h >>> 10) % 120, p: (h >>> 20) % 100 / 15 });
    }
    if (!flocken.length) {
      for (let i = 0; i < 90; i++) flocken.push({ x: Math.random() * VW, y: Math.random() * VH, v: 8 + Math.random() * 22, s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6 });
    }
  }

  // ---------------- Kacheln vorab zeichnen ----------------
  const THEMEN = {
    nacht: {
      himmel: ['#0c0a28', '#2a1f52', '#4a3470'], berge: '#1c1740', bergSchnee: '#5e5896', huegel: '#120f2a',
      erde: '#4a302c', erdeD: '#38231f', stein: '#61453a', schnee: '#eef4ff', schneeS: '#b9c9ea', gras: '#3c7a3a',
      mond: true, aurora: true, flocke: '#ffffff', flockeHoch: false,
    },
    jungle: {
      mitte: 'dschungel', vorne: 'aeste',
      himmel: ['#050f0c', '#0e2620', '#1c3a2e'], berge: '#0a1c16', bergSchnee: '#3e5c4e', huegel: '#06120e',
      erde: '#3a2a20', erdeD: '#2a1e18', stein: '#4e3a2a', schnee: '#e4f0ea', schneeS: '#a8c4b8', gras: '#2f6a2a',
      mond: true, aurora: true, flocke: '#ffffff', flockeHoch: false,
    },
    eisen: {
      kulisse: 'hoelle', vorne: 'glut',
      himmel: ['#0c0c12', '#1e1e28', '#36323e'], berge: '#16161e', bergSchnee: '#4a4a58', huegel: '#0e0e14',
      erde: '#3a3430', erdeD: '#2a2622', stein: '#55504a', schnee: '#c8ccd4', schneeS: '#8a8e98', gras: '#5a5a50',
      mond: true, aurora: false, flocke: '#b8bcc8', flockeHoch: false,
    },
    bunker: {
      kulisse: 'bunker',
      himmel: ['#04020a', '#0c0618', '#180a28'], berge: '#07040e', bergSchnee: '#2a1a3a', huegel: '#050310',
      erde: '#2c2c34', erdeD: '#1e1e26', stein: '#3c3c48', schnee: '#55555f', schneeS: '#3a3a44', gras: '#ff2a9a',
      mond: false, aurora: false, flocke: '#ff6ad8', flockeHoch: true, strobo: true,
    },
    silber: {
      mitte: 'zitadelle',
      himmel: ['#10141e', '#263044', '#46546e'], berge: '#18202e', bergSchnee: '#c4d0e0', huegel: '#101622',
      erde: '#4a4644', erdeD: '#36322f', stein: '#6a6a72', schnee: '#eef2f8', schneeS: '#b0bccc', gras: '#7a8a9a',
      mond: true, aurora: false, flocke: '#ffffff', flockeHoch: false,
    },
    gold: {
      kulisse: 'halle',
      himmel: ['#1e1206', '#4a300c', '#8a5c1c'], berge: '#2e200c', bergSchnee: '#ffd24a', huegel: '#1e1406',
      erde: '#5a4020', erdeD: '#3a2a14', stein: '#7a5a2a', schnee: '#ffe08a', schneeS: '#d8a83a', gras: '#ffd24a',
      mond: true, aurora: false, flocke: '#ffd24a', flockeHoch: false,
    },
    platin: {
      mitte: 'kristall',
      himmel: ['#041414', '#0c3232', '#18524c'], berge: '#082422', bergSchnee: '#4ad8c4', huegel: '#051414',
      erde: '#2a3a3a', erdeD: '#1a2a2a', stein: '#3a5a5a', schnee: '#d8fff8', schneeS: '#8ad8cc', gras: '#4ad8c4',
      mond: true, aurora: true, flocke: '#c8fff4', flockeHoch: false,
    },
    diamant: {
      kulisse: 'stadion',
      himmel: ['#04081a', '#0e1a44', '#26367a'], berge: '#0a1230', bergSchnee: '#8ac4ff', huegel: '#060a1a',
      erde: '#2a2a4a', erdeD: '#1a1a34', stein: '#4a4a7a', schnee: '#e8f4ff', schneeS: '#9ac4ff', gras: '#8ac4ff',
      mond: true, aurora: true, flocke: '#cfe8ff', flockeHoch: false,
    },
    // Kapitel 3
    party: {
      mitte: 'party', lebendig: true,
      himmel: ['#05081c', '#121a40', '#24285a'], berge: '#0c1028', bergSchnee: '#4a5490', huegel: '#080a1a',
      erde: '#3a2e2a', erdeD: '#2a201c', stein: '#5a4a44', schnee: '#eef4ff', schneeS: '#b9c9ea', gras: '#3c7a3a',
      mond: true, aurora: false, flocke: '#ffffff', flockeHoch: false, feuerwerk: true,
    },
    retro: {
      mitte: 'retro', lebendig: true,
      himmel: ['#2a2418', '#4a3e28', '#6a5a3a'], berge: '#3a3222', bergSchnee: '#8a7a5a', huegel: '#2a2418',
      erde: '#4a3a24', erdeD: '#3a2c1a', stein: '#6a5a3a', schnee: '#c8b88a', schneeS: '#9a8a62', gras: '#6a7a3a',
      mond: false, aurora: false, flocke: '#d8c89a', flockeHoch: false, sepia: true,
    },
    kloetzchen: {
      bloecke: true, sonne: true, wolken: true, mitte: 'klotz', lebendig: true,
      himmel: ['#4a8ae4', '#7ab4f0', '#b4d8fc'], berge: '#6a96c8', bergSchnee: '#8ab0dc', huegel: '#3e7e3e',
      erde: '#8a5a38', erdeD: '#7a4e30', stein: '#7a7a82', schnee: '#5aaa3a', schneeS: '#4a8a3a', gras: '#5aaa3a',
      mond: false, aurora: false, flocke: 'rgba(255,255,255,0)', flockeHoch: false,
    },
    taverne: {
      kulisse: 'taverne', vorne: 'taverne', lebendig: true,
      innen: true, wand: '#5a3a22', wandD: '#4a2e1a', balken: '#3a2214',
      himmel: ['#000', '#000', '#000'], berge: '#000', bergSchnee: '#000', huegel: '#000',
      erde: '#6a4428', erdeD: '#4a2e1a', stein: '#7a5a3a', schnee: '#8a5a32', schneeS: '#6a4428', gras: '#3a2214',
      mond: false, aurora: false, flocke: '#ffb04a', flockeHoch: true,
    },
    // Hero-Shooter-Epoche: Hanamura (Hintergrund: Kulisse.himmel.hanamura)
    eskorte: {
      kulisse: 'hanamura', vorne: 'hanamura', lebendig: true,
      himmel: ['#5a9ad8', '#a8d0ec', '#f8e0d8'], berge: '#7ea890', bergSchnee: '#f4f8ff', huegel: '#56607c',
      erde: '#8a8690', erdeD: '#6e6a76', stein: '#a5a1aa', schnee: '#d8d0c4', schneeS: '#b8aea4', gras: '#5e5a66',
      mond: false, aurora: false, flocke: '#ffb8d0', flockeHoch: false,
    },
    // Sturm-Nexus: violetter Gewitterhimmel
    sturm: {
      blitze: true, mitte: 'hollow', vorne: 'hollow', lebendig: true,
      himmel: ['#0e0820', '#2a1450', '#4a2a7a'], berge: '#1a0e34', bergSchnee: '#6a4aa8', huegel: '#120a26',
      erde: '#3a3048', erdeD: '#2a2238', stein: '#5a4a6a', schnee: '#8a7ab0', schneeS: '#6a5a90', gras: '#7a5ac8',
      mond: false, aurora: true, flocke: '#c8a8ff', flockeHoch: true,
    },
    // Karussell: schwebende Arena über den Wolken
    karussell: {
      wolken: true, mitte: 'arena', lebendig: true,
      himmel: ['#1a1446', '#5a3a8a', '#e08ac0'], berge: '#3a2a6a', bergSchnee: '#8a6ac8', huegel: '#2a1e50',
      erde: '#5a4a8a', erdeD: '#4a3a74', stein: '#7a6aa8', schnee: '#ffd8f0', schneeS: '#d8a8d8', gras: '#ff8ac8',
      mond: true, aurora: false, flocke: '#ffe68a', flockeHoch: true,
    },
    grube: {
      kulisse: 'hoehle', vorne: 'nebel',
      himmel: ['#12060f', '#2e0c26', '#541a3a'], berge: '#2c1028', bergSchnee: '#5a2448', huegel: '#1c0a18',
      erde: '#3a2436', erdeD: '#2a1828', stein: '#4e2e48', schnee: '#dccbee', schneeS: '#9a84b8', gras: '#7a2a4a',
      mond: false, aurora: false, flocke: '#ff9a4a', flockeHoch: true,
    },
  };
  // Kapitel 1: gleiche Farben wie 'nacht', aber jede Lane mit eigenem Hintergrund (engine/kulisse2.js)
  THEMEN.dorf = Object.assign({}, THEMEN.nacht, { mitte: 'dorf', vorne: 'zweige' });
  THEMEN.front = Object.assign({}, THEMEN.nacht, { mitte: 'front', himmel: ['#0c0a28', '#33204e', '#6a3a62'] });
  THEMEN.fluss = Object.assign({}, THEMEN.nacht, { mitte: 'fluss', himmel: ['#0a0c2c', '#1c2a5a', '#35508a'] });
  const thema = () => THEMEN[(def && def.thema) || 'nacht'] || THEMEN.nacht;

  function kachelnRendern() {
    const th = thema();
    const c = document.createElement('canvas');
    c.width = B * T; c.height = H * T;
    const g = c.getContext('2d');
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < B; tx++) zeichneKachel(g, tx, ty, th);
    return c;
  }

  // Eine einzelne Kachel zeichnen (auch für Änderungen zur Laufzeit)
  function zeichneKachel(g, tx, ty, th) {
    const ch = karte[ty][tx];
    const x = tx * T, y = ty * T;
    if (th.bloecke) return zeichneBlock(g, ch, tx, ty, x, y);
    if (ch === '#' || ch === '=') {
      rect(g, x, y, T, T, ch === '#' ? th.erde : th.erdeD);
      for (let k = 0; k < 4; k++) {
        const h = hash(tx, ty, k);
        rect(g, x + h % 14, y + (h >>> 5) % 14, 2, k === 0 ? 2 : 1, k < 2 ? th.stein : th.erdeD);
      }
      if (!istFest(tx, ty - 1)) {
        for (let px = 0; px < T; px++) {
          const hh = 3 + (hash(tx * 16 + px, ty) % 3 === 0 ? 1 : 0);
          rect(g, x + px, y, 1, hh, th.schnee);
          rect(g, x + px, y + hh, 1, 1, th.schneeS);
          rect(g, x + px, y + hh + 1, 1, 1, th.gras);
        }
      }
    } else if (ch === 'X') {
      rect(g, x, y, T, T, '#5e5e72');
      rect(g, x, y + 7, T, 1, '#44445a');
      rect(g, x + ((ty % 2) ? 4 : 11), y, 1, 7, '#44445a');
      rect(g, x + ((ty % 2) ? 11 : 4), y + 8, 1, 8, '#44445a');
      if (!istFest(tx, ty - 1)) rect(g, x, y, T, 3, th.schnee);
    } else if (ch === 'P') {
      rect(g, x, y + 2, T, 5, '#7a4a28');
      rect(g, x, y + 6, T, 1, '#4e2e18');
      rect(g, x + (tx % 2 ? 5 : 10), y + 2, 1, 5, '#5a3820');
      rect(g, x, y, T, 2, th.schnee);
      rect(g, x + 2 + hash(tx) % 10, y + 2, 3, 1, th.schnee);
    } else if ('HLB'.includes(ch)) {
      zeichneBlock(g, ch, tx, ty, x, y);
    }
  }

  // Klötzchen-Optik: jede Kachel ein Block mit Pixel-Rauschen
  const BLOCK_FARBEN = {
    '=': ['#8a5a38', '#7a4e30', '#9a6a44'], 'X': ['#7a7a82', '#6a6a72', '#8a8a92'],
    'H': ['#6a4a2a', '#5a3e22', '#7a5632'], 'L': ['#3a8a3a', '#2e7a2e', '#4a9a44'], 'B': ['#2a1a3a', '#1e1230', '#3a2a50'],
  };
  function zeichneBlock(g, ch, tx, ty, x, y) {
    if (ch === '#') {   // Grasblock: Erde mit grüner Kante, wenn oben frei
      zeichneBlock(g, '=', tx, ty, x, y);
      if (!istFest(tx, ty - 1)) { rect(g, x, y, T, 4, '#5aaa3a'); for (let px = 0; px < T; px += 2) rect(g, x + px, y + 4, 1, 1 + hash(tx * 16 + px, ty) % 3, '#5aaa3a'); }
      return;
    }
    const f = BLOCK_FARBEN[ch];
    if (!f) return;
    rect(g, x, y, T, T, f[0]);
    for (let k = 0; k < 10; k++) { const h = hash(tx, ty, k); rect(g, x + (h % 8) * 2, y + ((h >>> 4) % 8) * 2, 2, 2, f[1 + (k % 2)]); }
    if (ch === 'H') { rect(g, x + 3, y, 1, T, f[1]); rect(g, x + 10, y, 1, T, f[1]); }
    if (ch === 'B') { rect(g, x + 2 + hash(tx, ty) % 8, y + 3 + hash(ty, tx) % 8, 3, 1, '#6a4a9a'); }
    rect(g, x, y + T - 1, T, 1, 'rgba(0,0,0,0.15)');
  }

  // Kachel zur Laufzeit ändern (Abbauen, Bauen, Explosionen)
  function setzeKachel(tx, ty, ch) {
    if (ty < 0 || ty >= H || tx < 0 || tx >= B) return;
    karte[ty] = karte[ty].slice(0, tx) + ch + karte[ty].slice(tx + 1);
    const g = kachelBild.getContext('2d'), th = thema();
    for (const yy of [ty, ty + 1]) {   // auch die Kachel darunter (Gras-/Schneekante)
      if (yy >= H) continue;
      g.clearRect(tx * T, yy * T, T, T);
      zeichneKachel(g, tx, yy, th);
    }
  }

  // ---------------- Physik ----------------
  function kollidiert(x, y, altY) {
    const s = spieler;
    const l = x - s.w / 2, r = x + s.w / 2, o = y - s.h, u = y;
    const tx0 = Math.floor(l / T), tx1 = Math.floor((r - 0.001) / T);
    const ty0 = Math.floor(o / T), ty1 = Math.floor((u - 0.001) / T);
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++)
        if (istFest(tx, ty)) return true;
    // Plattformen: nur von oben
    if (altY !== undefined && y > altY) {
      const ty = Math.floor((y - 0.001) / T);
      if (altY <= ty * T + 0.001) {
        for (let tx = tx0; tx <= tx1; tx++) if (kachel(tx, ty) === 'P') return true;
      }
    }
    // Plattformen aus dem Bosskampf (nur von oben)
    if (altY !== undefined && y > altY) {
      for (const p of dynPlattformen) {
        if (altY <= p.y + 0.001 && y > p.y && r > p.x && l < p.x + p.w) return true;
      }
    }
    // Geschlossene Tore
    for (const e of objekte) {
      // Tore blockieren die ganze Spalte bis zum Himmel (nicht überspringbar)
      if (e.typ === 'tor' && !torOffen(e) && r > e.px - 7 && l < e.px + 7 && o < e.py) return true;
    }
    return false;
  }

  function bewegen(dt) {
    const s = spieler;
    let dx = s.vx * dt;
    while (Math.abs(dx) > 0.0001) {
      const st = Math.sign(dx) * Math.min(1, Math.abs(dx));
      if (kollidiert(s.x + st, s.y)) { s.vx = 0; s.dashT = 0; break; }
      s.x += st; dx -= st;
    }
    let dy = s.vy * dt;
    while (Math.abs(dy) > 0.0001) {
      const st = Math.sign(dy) * Math.min(1, Math.abs(dy));
      if (kollidiert(s.x, s.y + st, s.y)) { s.vy = 0; break; }
      s.y += st; dy -= st;
    }
    s.amBoden = kollidiert(s.x, s.y + 1, s.y);
    s.x = Math.max(s.w / 2, Math.min(B * T - s.w / 2, s.x));
    // sichere Position merken (beide Füße auf festem Boden)
    if (s.amBoden) {
      const fy = Math.floor((s.y + 1) / T);
      const ok = t => istFest(t, fy) || kachel(t, fy) === 'P';
      if (ok(Math.floor((s.x - 5) / T)) && ok(Math.floor((s.x + 5) / T))) s.sicher = { x: s.x, y: s.y };
    }
  }

  // ---------------- Fähigkeiten (Taste Q) ----------------
  function faehigkeit() {
    const s = spieler;
    if (s.cd > 0) return;
    const f = Kraefte.def();   // Kapitel 2 und 3 haben eigene Fähigkeiten
    switch (f.typ) {
      default: s.cd = s.cdMax = Kraefte.benutze(f); break;
      case 'decaf':
        UI.blase(s, zufall(DATA.texte.decaf));
        Spiel.zaehle('decafs');
        s.cd = s.cdMax = 1.5;
        break;
      case 'bloodlust':
        s.bloodlustT = 5;
        UI.blase(s, DATA.texte.bloodlust, 2);
        s.cd = s.cdMax = 12;
        break;
      case 'dash':
        s.dashT = 0.18;
        s.cd = s.cdMax = 1;
        break;
      case 'attach': {
        const n = naechstesNpc(30);
        if (n) {
          s.attached = n;
          UI.blase(n, '*' + Spiel.figurDef().name + ' ist jetzt attached*', 2.5);
        } else {
          s.schlaeft = true;
          UI.blase(s, DATA.texte.attachLeer, 2.5);
        }
        s.cd = s.cdMax = 1;
        break;
      }
    }
  }

  function naechstesNpc(max) {
    let best = null, bd = max;
    for (const e of objekte) {
      if ((e.typ !== 'npc' && e.typ !== 'boss') || !sichtbar(e)) continue;
      const d = Math.abs(e.px - spieler.x);
      if (d < bd && Math.abs(e.py - spieler.y) < 30) { bd = d; best = e; }
    }
    return best;
  }

  // ---------------- Spieler-Update ----------------
  function updateSpieler(dt, blockiert) {
    const s = spieler;
    let dir = 0;
    if (!blockiert) {
      if (Input.held('left')) dir -= 1;
      if (Input.held('right')) dir += 1;
    }
    const springt = !blockiert && Input.pressed('jump');
    const aktiv = dir !== 0 || springt || (!blockiert && Input.pressed('ability'));
    if (aktiv) {
      s.idleT = 0; s.idleGesagt = false;
      if (s.schlaeft && (dir !== 0 || springt)) s.schlaeft = false;
      if (s.attached && (dir !== 0 || springt)) s.attached = null;
    } else if (!blockiert) {
      s.idleT += dt;
    }

    if (!blockiert && Input.pressed('ability') && s.faehigkeitGesperrt) { UI.toast('Fähigkeit generft. Steht in den Patchnotes.', '#ff9a9a'); Sound.sfx('daneben'); }
    else if (!blockiert && Input.pressed('ability')) { if (spieler.cd <= 0) Sound.sfx('faehigkeit'); faehigkeit(); }

    if (s.attached) {
      s.x = s.attached.px; s.y = s.attached.py; s.vx = 0; s.vy = 0;
      return;
    }
    if (s.schlaeft) dir = 0;

    const tempo = PHYSIK.laufen * (s.bloodlustT > 0 ? 1.7 : 1) * (s.tempoFaktor || 1) * Kraefte.tempo();   // tempoFaktor: z. B. Reittier
    if (s.dashT > 0) {
      s.dashT -= dt;
      s.vx = s.blick * PHYSIK.dash;
      s.vy = 0;
    } else if (!Kraefte.bewegung(dt, dir, blockiert)) {
      const zielV = dir * tempo;
      s.vx += (zielV - s.vx) * Math.min(1, dt * (s.amBoden ? 18 : 8));
      if (Math.abs(s.vx) < 1 && dir === 0) s.vx = 0;
      s.vy = Math.min(PHYSIK.maxFall, s.vy + PHYSIK.schwerkraft * dt);
    }
    if (dir) s.blick = dir;

    // Springen mit „Coyote Time“ und Sprung-Puffer
    if (springt) s.sprungPuffer = 0.12; else s.sprungPuffer -= dt;
    s.coyote = s.amBoden ? 0.1 : s.coyote - dt;
    if (s.sprungPuffer > 0 && s.coyote > 0 && !s.schlaeft && !(s.traumT > 0)) {
      s.vy = -PHYSIK.sprung * (s.sprungFaktor || 1) * Kraefte.sprung(); s.sprungPuffer = 0; s.coyote = 0;   // sprungFaktor: z. B. Nerf im Finale
      Sound.sfx('sprung');
    }
    if (!Input.held('jump') && s.vy < -110 && s.dashT <= 0 && !s.freiFlug) s.vy = -110; // kurzer Tastendruck = kleiner Sprung

    const fallV = s.vy, warOben = !s.amBoden;
    bewegen(dt); Kraefte.danach();
    s.landT = Math.max(0, (s.landT || 0) - dt);
    if (thema().lebendig !== false) {   // Staub beim Landen und beim Laufen
      if (warOben && s.amBoden && fallV > 160) { s.landT = 0.1; effekt('staub', s.x, s.y); }
      s.staubT = (s.staubT || 0) - dt;
      if (s.amBoden && Math.abs(s.vx) > 70 && s.staubT <= 0) { s.staubT = 0.28; effekt('schritt', s.x - s.blick * 5, s.y); }
    }
    s.animT += dt;
    s.cd = Math.max(0, s.cd - dt);
    s.unverwundbar = Math.max(0, (s.unverwundbar || 0) - dt);   // Blinken nach Treffer läuft immer aus
    s.bloodlustT = Math.max(0, s.bloodlustT - dt);

    // Runtergefallen?
    if (s.y > H * T + 40) {
      s.x = s.sicher.x - s.blick * 10; s.y = s.sicher.y; s.vx = 0; s.vy = 0;
      Spiel.zaehle('tode');
      Sound.sfx('tod');
      if (Spiel.hatLP()) Spiel.lpAendern(DATA.ranked.lpTod);
      UI.toast(Spiel.text(DATA.texte.tode));
    }

    // Im Busch: halb unsichtbar, nach kurzer Zeit ein Spruch
    const drin = objekte.some(e => e.vorn && e.art === 'busch' && Math.abs(e.px - s.x) < 19 && Math.abs(e.py - s.y) < 14);
    s.buschT = drin ? (s.imBusch ? s.buschT + dt : 0) : 0; s.imBusch = drin; if (s.buschT > 10) Rekorde.erfolg('busch');
    if (drin && s.buschT > 1.4 && s.buschT - dt <= 1.4 && !blockiert && !UI.hatBlase(s)) UI.blase(s, DATA.texte.busch, 2.6);

    // Idle-Sprüche / Einschlafen
    const fig = Spiel.figurDef();
    if (Spiel.figur === 'julia' && s.idleT > 7 && !s.schlaeft && !blockiert) {
      s.schlaeft = true;
      UI.blase(s, DATA.texte.einschlafen, 2.5);
    } else if (s.idleT > 10 && !s.idleGesagt && !blockiert && !s.schlaeft) {
      s.idleGesagt = true;
      UI.blase(s, zufall(fig.idle));
    }
    if (s.schlaeft) {
      s.zzzT -= dt;
      if (s.zzzT <= 0) { s.zzzT = 3; UI.blase(s, 'z z Z', 1.6); }
    }
  }

  // ---------------- Objekte ----------------
  function npcDef(e) {
    return DATA.npcs[e.id] || DATA.figuren[e.id] || {};
  }
  function istBot(e) { return e.typ === 'npc' && e.id === Spiel.figur; }

  function zielName(e) {
    switch (e.typ) {
      case 'npc': case 'boss': return Spiel.sprecher(e.id).name;
      case 'schild': return 'Lesen';
      case 'item': return (DATA.items[e.item] || {}).name || 'Aufheben';
      case 'turm': return e.name || 'Turm';
      case 'tor': return 'Tor';
      case 'taste': return 'Drücken: ' + (e.label || e.name || 'Taste');
      case 'aktion': return e.name || 'Benutzen';
      case 'schloss': return e.name || 'Zahlenschloss';
      case 'camp': return e.name + ' clearen';
      case 'rezept': return 'Kochen';
    }
    return '';
  }

  function interagierbar(e) {
    if (!sichtbar(e)) return false;
    if (e.typ === 'item') return !Spiel.flag(e.flag);
    if (e.typ === 'tor') return !torOffen(e) && !!e.text;
    if (e.typ === 'camp') return !campGecleart(e) && !Spiel.flag((DATA.raetsel[e.raetsel] || {}).flag);
    if (e.typ === 'rezept') return !Spiel.flag((DATA.rezepte[e.rezept] || {}).flag);
    if (BossKampf.aktiv) return false;   // im Bosskampf kein Anquatschen
    if (e.typ === 'boss') return true;
    if (e.typ === 'schloss') return !Spiel.flag((DATA.schloesser[e.schloss] || {}).flag);
    return ['npc', 'schild', 'turm', 'taste', 'aktion'].includes(e.typ);
  }

  function findeZiel() {
    let best = null, bd = Infinity;
    for (const e of objekte) {
      if (!interagierbar(e)) continue;
      // In Bau-Gebieten nur ansprechen, was vor einem liegt (sonst wird E zum Abbauen genutzt)
      if (def.bauen && (e.px - spieler.x) * spieler.blick < -4) continue;
      const reichweite = e.typ === 'tor' ? 28 : e.typ === 'boss' ? 40 : 22;
      const d = Math.abs(e.px - spieler.x);
      if (d < reichweite && d < bd && Math.abs(e.py - spieler.y) < 34) { bd = d; best = e; }
    }
    return best;
  }

  function interagieren(e) {
    spieler.vx = 0;
    switch (e.typ) {
      case 'npc':
      case 'boss':
        e.blickJetzt = Math.sign(spieler.x - e.px) || 1;
        Dialog.start(e.dialog || e.id, { npc: e });
        break;
      case 'schild':
        Dialog.einzeln('schild', e.text);
        break;
      case 'item':
        Spiel.gib(e.item);
        if (e.flag) Spiel.setze(e.flag);
        if (e.dialog) Dialog.start(e.dialog);
        break;
      case 'tor':
        Dialog.einzeln('erzaehler', e.text);
        break;
      case 'turm':
      case 'taste':
        turmSchalten(e);
        break;
      case 'schloss':
        UI.oeffneSchloss(e.schloss);
        break;
      case 'aktion':
        Spiel.hook(e.aktion, e);
        break;
      case 'camp':
        campClearen(e);
        break;
      case 'rezept':
        kochen(e);
        break;
    }
  }

  // ---------- XP-Rätsel (Jungle-Camps) ----------
  function campGecleart(e) {
    return (raetselStand[e.raetsel] || []).includes(e.id) || Spiel.flag('camp_' + e.raetsel + '_' + e.id);
  }
  function campClearen(e) {
    const r = DATA.raetsel[e.raetsel];
    if (!r || Spiel.flag(r.flag) || campGecleart(e)) return;
    const st = raetselStand[e.raetsel] = raetselStand[e.raetsel] || [];
    st.push(e.id);
    const xpVon = id => (objekte.find(o => o.typ === 'camp' && o.raetsel === e.raetsel && o.id === id) || {}).xp || 0;
    const summe = st.reduce((a, id) => a + xpVon(id), 0);
    Sound.sfx('smite');
    UI.toast(e.name + ' gecleart: +' + e.xp + ' XP  (' + summe + '/' + r.ziel + ')', '#9ad0a0');
    let fehler = null;
    if (st.length === 1 && r.erstes && !r.erstes.includes(e.id)) fehler = r.dialogStart;
    else if (summe > r.ziel) fehler = r.dialogZuViel;
    else if (st.length >= r.anzahl && summe !== r.ziel) fehler = r.dialogZuWenig;
    if (fehler) {
      UI.wackeln(4);
      Dialog.start(fehler, { danach: () => { st.length = 0; } });
    } else if (summe === r.ziel && st.length === r.anzahl) {
      st.forEach(id => Spiel.setze('camp_' + e.raetsel + '_' + id));
      Spiel.setze(r.flag);
      Dialog.start(r.dialogRichtig);
    }
  }

  // ---------- Kochstelle / Rezepte ----------
  function kochen(e) {
    const r = DATA.rezepte[e.rezept];
    if (!r || Spiel.flag(r.flag)) return;
    const fehlt = r.zutaten.filter(z => !Spiel.hat(z));
    if (fehlt.length) {
      Dialog.einzeln('erzaehler', r.fehltText + ' ' + fehlt.map(z => (DATA.items[z] || {}).name || z).join(', ') + '.');
      return;
    }
    r.zutaten.forEach(z => Spiel.nimm(z));
    Spiel.gib(r.ergebnis);
    Spiel.setze(r.flag);
    if (r.dialog) Dialog.start(r.dialog);
  }

  function turmSchalten(e) {
    const r = DATA.raetsel[e.raetsel];
    if (!r) return;
    if (Spiel.flag(r.flag)) { UI.blase(e, 'Leuchtet schon. Schön.'); return; }
    const st = raetselStand[e.raetsel] = raetselStand[e.raetsel] || [];
    if (st.includes(e.id)) { UI.blase(e, 'Der ist schon an.'); return; }
    st.push(e.id);
    Sound.sfx('tor');
    const richtig = st.every((v, i) => v === r.reihenfolge[i]);
    if (!richtig) {
      UI.wackeln(4);
      Dialog.start(r.dialogFalsch, { danach: () => { st.length = 0; } });
    } else if (st.length === r.reihenfolge.length) {
      Spiel.setze(r.flag);
      Dialog.start(r.dialogRichtig);
    } else {
      UI.blase(e, (e.name || 'Turm') + (e.typ === 'taste' ? ' gedrückt.' : ' leuchtet!'));
      Sound.sfx('klick');
    }
  }
  function turmAn(e) {
    const r = DATA.raetsel[e.raetsel];
    if (r && Spiel.flag(r.flag)) return true;
    return (raetselStand[e.raetsel] || []).includes(e.id);
  }

  function updateObjekte(dt, blockiert) {
    for (const e of objekte) {
      if (!sichtbar(e)) continue;
      if (e.typ === 'npc' || e.typ === 'boss') {
        const d = spieler.x - e.px;
        if (Math.abs(d) < 90 && !(spieler.attached === e)) e.blickJetzt = Math.sign(d) || e.blickJetzt;
        else e.blickJetzt = e.blick || 1;
        // Sprechblasen
        if (!blockiert && Math.abs(d) < 80) {
          e.barkT -= dt;
          if (e.barkT <= 0) {
            e.barkT = 6 + Math.random() * 5;
            const barks = istBot(e) ? DATA.texte.botBarks : (e.barks || npcDef(e).barks || npcDef(e).idle);
            if (barks && barks.length && !UI.hatBlase(e)) UI.blase(e, zufall(barks), 2.6);
          }
        }
      }
      if (e.typ === 'swirlies') updateSwirlies(e, dt, blockiert);
      // Hund (Lilo): läuft hin und her, flieht vor dem Spieler, Berühren = fangen
      if (e.typ === 'hund') {
        const x0 = e.von * T + 8, x1 = e.bis * T + 8, d = spieler.x - e.px;
        const gefangen = e.flag && Spiel.flag(e.flag);
        let tempo = e.tempo || 40;
        if (!gefangen && !blockiert && Math.abs(d) < 60) { e.richtung = d > 0 ? -1 : 1; tempo *= 2.2; }
        if (!blockiert) e.px += e.richtung * tempo * dt;
        if (e.px < x0) { e.px = x0; e.richtung = 1; }
        if (e.px > x1) { e.px = x1; e.richtung = -1; }
        e.animT += dt * (tempo / 20);
        if (!gefangen && !blockiert && Math.abs(d) < 11 && Math.abs(spieler.y - e.py) < 20) {
          if (e.flag) Spiel.setze(e.flag);
          if (e.item) Spiel.gib(e.item);
          UI.blase(e, 'Wuff!', 1.5);
          effekt('staub', e.px, e.py);
          if (e.lp) Spiel.lpAendern(e.lp);
          if (e.dialog) Dialog.start(e.dialog);
        }
      }
      // LP-Kristall: einsammeln durch Berühren
      if (e.typ === 'kristall' && !blockiert && !Spiel.flag(kristallFlag(e)) &&
          Math.abs(spieler.x - e.px) < 11 && spieler.y > e.py - 30 && spieler.y < e.py + 6) {
        if (e.verloren) { delete Spiel.stats.lpWeg[gebietId]; e.wenn = 'weg'; UI.toast('LP zurückgeholt!', '#9aff9a'); } else Spiel.setze(kristallFlag(e));
        Sound.sfx('item');
        effekt('glanz', e.px, e.py);
        Spiel.lpAendern(e.lp || (DATA.ranked && DATA.ranked.lpKristall) || 10);
      }
      if (e.typ === 'ausgang' && !blockiert && !Spiel.fade && !BossKampf.aktiv) {
        if (Math.floor(spieler.x / T) === e.x) Spiel.wechsleGebiet(e.zu, e.spawn);
      }
    }
  }

  // ---------------- Swirlies (Botlane): Boden-Flächen ausweichen ----------------
  // Ein Kreis warnt erst (WARN Sekunden) und ist dann kurz aktiv (AKTIV Sekunden).
  const SWIRLY = { WARN: 1.0, AKTIV: 0.35, RADIUS: 11, TAKT: 0.55 };
  function updateSwirlies(e, dt, blockiert) {
    if (e.flagAus && Spiel.flag(e.flagAus)) { e.kreise.length = 0; return; }
    const x0 = e.x * T, x1 = (e.x + e.breite) * T;
    const s = spieler;
    const drin = s.x > x0 - 40 && s.x < x1 + 40;
    if (!blockiert && drin) {
      e.spawnT -= dt;
      if (e.spawnT <= 0) {
        e.spawnT = SWIRLY.TAKT * (0.7 + Math.random() * 0.6);
        // 40 % zielen auf den Spieler (mit etwas Vorhalt), der Rest zufällig
        const kx = Math.random() < 0.4 ? s.x + s.vx * 0.6 + (Math.random() - 0.5) * 20 : x0 + Math.random() * (x1 - x0);
        if (kx > x0 && kx < x1) e.kreise.push({ x: kx, t: 0 });
      }
    }
    for (let i = e.kreise.length - 1; i >= 0; i--) {
      const k = e.kreise[i];
      if (!blockiert) k.t += dt;
      const aktiv = k.t > SWIRLY.WARN && k.t < SWIRLY.WARN + SWIRLY.AKTIV;
      if (aktiv && !blockiert && !s.attached && s.amBoden && s.y >= e.py - 1 && Math.abs(s.x - k.x) < SWIRLY.RADIUS + 3) {
        s.x = e.rueck * T + 8; s.vx = 0; s.vy = 0;
        e.kreise.length = 0;
        e.spawnT = 1.2;
        Spiel.zaehle('swirlyTreffer');
        Sound.sfx('aua');
        UI.wackeln(5);
        UI.toast(zufall(DATA.texte.swirlies), '#ff9ad0');
        break;
      }
      if (k.t > SWIRLY.WARN + SWIRLY.AKTIV + 0.25) e.kreise.splice(i, 1);
    }
  }
  function malSwirlies(g, e) {
    if (!e.kreise) return;
    const y = e.py;
    for (const k of e.kreise) {
      const r = SWIRLY.RADIUS;
      if (k.t < SWIRLY.WARN) {
        // Warnung: rotierende Punkte, die sich zum Kreis schließen
        const p = k.t / SWIRLY.WARN;
        const n = 6 + Math.floor(p * 10);
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2 + zeit * 4;
          rect(g, k.x + Math.cos(a) * r * (0.5 + p * 0.5), y - 2 + Math.sin(a) * 3, 2, 1, p > 0.7 ? '#ff6ad8' : '#b07aff');
        }
      } else if (k.t < SWIRLY.WARN + SWIRLY.AKTIV) {
        g.fillStyle = 'rgba(255,90,210,0.85)';
        for (let dy = -3; dy <= 3; dy++) {
          const w = Math.round(r * Math.sqrt(1 - (dy * dy) / 10));
          g.fillRect(Math.round(k.x - w), y - 2 + dy, w * 2, 1);
        }
        g.fillStyle = 'rgba(255,160,240,0.35)';
        g.fillRect(Math.round(k.x - r), y - 26, r * 2, 24);
        for (let i = 0; i < 4; i++) rect(g, k.x - r + hash(i, Math.floor(k.t * 20)) % (r * 2), y - 6 - hash(i, 3) % 18, 1, 2, '#ffe0f8');
      } else {
        g.globalAlpha = 0.4;
        rect(g, k.x - r + 2, y - 2, r * 2 - 4, 2, '#7a3a8a');
        g.globalAlpha = 1;
      }
    }
  }

  function kristallFlag(e) { return 'kristall_' + gebietId + '_' + e.idx; }
  function malKristall(g, e) {
    if (Spiel.flag(kristallFlag(e))) return;
    const t = zeit * 3 + e.phase, b = Math.round(Math.sin(zeit * 2.5 + e.phase) * 2);
    const w = Math.max(1, Math.round(Math.abs(Math.cos(t)) * 6));
    const y = e.py - 14 + b;
    g.fillStyle = 'rgba(90,200,255,0.18)'; g.fillRect(e.px - 9, y - 10, 18, 20);
    for (let r = 0; r < 12; r++) {
      const ww = Math.max(1, Math.round(w * (r < 5 ? r / 5 : (12 - r) / 7)));
      const f = e.verloren ? ['#ffd0c8', '#ff6a5a', '#b02a3a'] : ['#c8f0ff', '#5ad0ff', '#2a7ad0'];
      rect(g, e.px - ww, y - 6 + r, ww * 2, 1, r < 4 ? f[0] : r < 8 ? f[1] : f[2]);
    }
  }

  // ---------------- Haupt-Update ----------------
  function update(dt, blockiert) {
    zeit += dt;
    updateSpieler(dt, blockiert);
    updateObjekte(dt, blockiert);
    ziel = blockiert ? null : findeZiel();
    if (!blockiert && ziel && Input.pressed('act')) interagieren(ziel);

    const zielKam = Math.max(0, Math.min(B * T - VW, spieler.x - VW / 2 + spieler.blick * 20));
    kamX += (zielKam - kamX) * Math.min(1, dt * 5);

    for (const f of flocken) {
      f.y += (thema().flockeHoch ? -f.v * 0.6 : f.v) * dt;
      f.x += Math.sin(zeit + f.ph) * 6 * dt;
      if (f.y > VH) f.y -= VH; if (f.y < 0) f.y += VH;
    }
  }

  // ================================================================
  //  ZEICHNEN
  // ================================================================
  function malKreis(g, cx, cy, r, c) {
    g.fillStyle = c;
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.round(Math.sqrt(r * r - dy * dy));
      g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
    }
  }

  // Innenräume (z. B. Taverne): Holzwand statt Himmel
  function malInnen(g, kam, t, th) {
    g.fillStyle = th.wand; g.fillRect(0, 0, VW, VH);
    const off = (kam * 0.6) % 24;
    for (let x = -off; x < VW; x += 24) { rect(g, x, 0, 1, VH, th.wandD); rect(g, x + 11, 0, 1, VH, th.wandD); }
    for (let x = -(kam * 0.6) % 96; x < VW; x += 96) {
      rect(g, x, 0, 8, VH, th.balken);                         // Stützbalken
      rect(g, x + 30, 40, 34, 28, '#1a2a4a');                  // Fenster mit Schnee draußen
      rect(g, x + 30, 40, 34, 2, th.balken); rect(g, x + 46, 40, 2, 28, th.balken); rect(g, x + 30, 53, 34, 2, th.balken);
      for (let i = 0; i < 4; i++) rect(g, x + 33 + ((i * 7 + Math.floor(t * 10)) % 28), 42 + ((i * 11 + Math.floor(t * 20)) % 24), 1, 1, '#ffffff');
    }
    rect(g, 0, 22, VW, 6, th.balken);                          // Deckenbalken
    for (let x = -(kam * 0.6) % 128 + 60; x < VW; x += 128) {  // Hängelampen
      rect(g, x, 28, 1, 20, '#2a1a10'); rect(g, x - 4, 48, 9, 6, '#ffc060');
      g.fillStyle = `rgba(255,190,90,${0.08 + 0.03 * Math.sin(t * 3 + x)})`; g.fillRect(x - 30, 40, 60, 60);
    }
  }
  // Silvester-Feuerwerk im Himmel
  function malFeuerwerk(g, t) {
    const farben = ['#ff4a6a', '#ffd24a', '#4ad0ff', '#7aff7a', '#d890ff'];
    for (let k = 0; k < 4; k++) {
      const zyk = 2.2 + k * 0.4, p = ((t + k * 0.9) % zyk) / zyk;
      const x = 40 + ((k * 97 + Math.floor((t + k * 0.9) / zyk) * 53) % 300), y = 30 + (k * 23) % 50;
      if (p < 0.25) { rect(g, x, y + 60 * (1 - p / 0.25), 1, 3, '#ffe8a0'); continue; }
      const r = (p - 0.25) * 40, a = 1 - p;
      g.globalAlpha = a;
      for (let i = 0; i < 12; i++) { const w = i / 12 * Math.PI * 2; rect(g, x + Math.cos(w) * r, y + Math.sin(w) * r + p * 6, 2, 2, farben[(k + i) % 5]); }
      g.globalAlpha = 1;
    }
  }

  function malHimmel(g, kam, t) {
    const th = thema();
    if (th.kulisse && window.Kulisse) return Kulisse.himmel[th.kulisse](g, kam, t);
    if (th.innen) return malInnen(g, kam, t, th);
    const gr = g.createLinearGradient(0, 0, 0, VH);
    gr.addColorStop(0, th.himmel[0]); gr.addColorStop(0.6, th.himmel[1]); gr.addColorStop(1, th.himmel[2]);
    g.fillStyle = gr; g.fillRect(0, 0, VW, VH);

    for (const s of sterne) {
      const x = ((s.x - kam * 0.05) % (VW * 2) + VW * 2) % (VW * 2);
      if (x > VW) continue;
      const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + s.p));
      g.globalAlpha = a;
      rect(g, x, s.y, 1, 1, '#ffffff');
    }
    g.globalAlpha = 1;

    if (th.feuerwerk) malFeuerwerk(g, t);
    if (th.blitze && (t % 5.3) < 0.12) { g.fillStyle = 'rgba(220,200,255,0.25)'; g.fillRect(0, 0, VW, VH); }
    if (th.blitze && (t % 5.3) < 0.2) {   // Blitz-Zickzack
      let bx = 60 + ((Math.floor(t / 5.3) * 137) % 260), by = 0;
      g.fillStyle = '#f0e8ff';
      while (by < 110) { const nx = bx + ((by * 7) % 11) - 5; g.fillRect(Math.round(Math.min(bx, nx)), by, Math.abs(nx - bx) + 1, 6); bx = nx; by += 6; }
    }
    if (th.abendsonne) {
      const sx = 290 - kam * 0.02;
      for (let k = 0; k < 14; k++) { const w = Math.round(Math.sqrt(196 - (k - 7) ** 2) * 2); rect(g, sx - w / 2, 70 + k * 2, w, 2, k < 7 ? '#ffe8a0' : '#ffc86a'); }
    }
    if (th.skyline) {
      for (let i = 0; i < 22; i++) {
        const bw = 14 + (i * 7) % 12, bh = 30 + (i * 53) % 50, bx = ((i * 31 - kam * 0.25) % (VW + 60) + VW + 60) % (VW + 60) - 30;
        rect(g, bx, 150 - bh, bw, bh + 60, '#3a2448');
        for (let fy = 150 - bh + 4; fy < 146; fy += 6) for (let fx = bx + 3; fx < bx + bw - 3; fx += 5) if (((fx * 7 + fy * 3 + i) | 0) % 4 === 0) rect(g, fx, fy, 2, 2, '#ffd27a');
      }
    }
    if (th.sonne) { const sx = 300 - kam * 0.02; rect(g, sx - 12, 18, 24, 24, '#fff4a0'); rect(g, sx - 8, 22, 16, 16, '#ffffff'); }
    if (th.wolken) {
      for (let i = 0; i < 6; i++) {
        const w = 40 + (i * 23) % 30, wx = ((i * 97 - kam * 0.15 - t * 4) % (VW + 120) + VW + 120) % (VW + 120) - 60;
        const wy = 20 + (i * 37) % 50;
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(Math.round(wx), wy, w, 8); g.fillRect(Math.round(wx) + 8, wy - 6, w - 16, 6);
      }
    }
    if (th.strobo) {
      const farben = ['255,40,160', '60,200,255', '160,80,255', '255,220,60'];
      for (let i = 0; i < 4; i++) {
        const a = Math.sin(t * (0.9 + i * 0.37) + i * 2) * 0.8;
        const x0 = 60 + i * 90 - (kam * 0.1) % 90;
        g.save(); g.translate(x0, 0); g.rotate(a * 0.5);
        g.fillStyle = `rgba(${farben[i]},${0.08 + 0.06 * Math.max(0, Math.sin(t * 8 + i))})`;
        g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(40, 220); g.lineTo(-40, 220); g.closePath(); g.fill();
        g.restore();
      }
      if (Math.floor(t * 4) % 8 === 0) { g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(0, 0, VW, VH); }
    }
    if (th.aurora) {
      for (let x = 0; x < VW; x += 2) {
        const y = 38 + Math.sin((x + kam * 0.1) * 0.02 + t * 0.4) * 10 + Math.sin(x * 0.05 + t) * 3;
        g.fillStyle = 'rgba(90,255,170,0.07)'; g.fillRect(x, y, 2, 20);
        g.fillStyle = 'rgba(160,110,255,0.06)'; g.fillRect(x, y + 12, 2, 14);
      }
    }
    if (th.mond) {
      const mx = 310 - kam * 0.02;
      malKreis(g, mx, 32, 11, '#f4f0d8');
      malKreis(g, mx + 3, 29, 2, '#d8d2b4');
      malKreis(g, mx - 4, 35, 1, '#d8d2b4');
    } else {
      g.fillStyle = 'rgba(255,90,60,0.08)'; g.fillRect(0, 120, VW, 88);
    }

    // Berge
    for (let sx = 0; sx < VW; sx += 2) {
      const wx = sx + kam * 0.2;
      const h = 44 + Math.sin(wx * 0.012) * 22 + Math.sin(wx * 0.037) * 8;
      const top = Math.round(150 - h);
      rect(g, sx, top, 2, VH - top, th.berge);
      if (h > 52) rect(g, sx, top, 2, Math.min(4, Math.round((h - 52) / 4) + 1), th.bergSchnee);
    }
    // Hügel mit Tannen-Silhouetten
    for (let sx = 0; sx < VW; sx += 2) {
      const wx = sx + kam * 0.45;
      const top = Math.round(168 - (12 + Math.sin(wx * 0.02) * 6));
      rect(g, sx, top, 2, VH - top, th.huegel);
    }
    const off = kam * 0.45;
    for (let i = Math.floor(off / 26) - 1; i < Math.floor(off / 26) + VW / 26 + 2; i++) {
      if (hash(i, 7) % 3 === 0) continue;
      const bx = i * 26 - off + (hash(i) % 10);
      const by = 168 - (12 + Math.sin((bx + off) * 0.02) * 6);
      const hh = 16 + hash(i, 3) % 14;
      for (let r = 0; r < hh; r++) {
        const w = Math.max(1, Math.round((r / hh) * 9));
        rect(g, bx - w, by - hh + r, w * 2, 1, th.huegel);
      }
    }
    if (th.mitte && window.Kulisse) Kulisse.mitte[th.mitte](g, kam, t);
  }

  function malFlocken(g, kam) {
    const th = thema();
    g.fillStyle = th.flocke;
    for (const f of flocken) {
      const x = ((f.x - kam * 0.6) % VW + VW) % VW;
      g.globalAlpha = f.s === 2 ? 0.9 : 0.6;
      g.fillRect(Math.round(x), Math.round(f.y), f.s, f.s);
    }
    g.globalAlpha = 1;
  }

  // ---------- Figuren ----------
  function malFigur(g, frames, x, y, blick, frame, alpha = 1) {
    const img = frames[frame][blick < 0 ? 'l' : 'r'];
    g.globalAlpha = alpha;
    g.drawImage(img, Math.round(x - img.width / 2), Math.round(y - 24));
    g.globalAlpha = 1;
  }

  // Lebendigere Figur: atmet, wippt beim Reden, staucht sich beim Landen (Füße bleiben am Boden)
  //  atem = Oberkörper 1 Pixel tiefer, hoehe = Pixel höher/flacher (Strecken und Stauchen)
  function malFigurLebendig(g, frames, x, y, blick, frame, { atem = 0, hoehe = 0 } = {}) {
    const img = frames[frame][blick < 0 ? 'l' : 'r'], W = img.width, HH = img.height;
    const px = Math.round(x - W / 2), py = Math.round(y - 24);
    if (hoehe) { const b = W - Math.sign(hoehe) * 2; g.drawImage(img, 0, 0, W, HH, Math.round(x - b / 2), py - hoehe, b, HH + hoehe); return; }
    if (!atem) { g.drawImage(img, px, py); return; }
    g.drawImage(img, 0, 17, W, HH - 17, px, py + 17, W, HH - 17);
    g.drawImage(img, 0, 0, W, 17, px, py + atem, W, 17);
  }

  function malSpieler(g) {
    const s = spieler;
    if (s.attached) return;
    if (s.unverwundbar > 0 && !(s.traumT > 0) && !(s.schildT > 0) && Math.floor(zeit * 16) % 2) return;   // Blinken nach Treffer
    const frames = Sprites.figur(Spiel.figur, Spiel.figurDef());
    if (s.schlaeft || s.traumT > 0) {
      const img = frames.idle.r;
      g.save();
      g.translate(Math.round(s.x), Math.round(s.y - 9));
      g.rotate(s.blick > 0 ? -Math.PI / 2 : Math.PI / 2);
      g.drawImage(img, -9, -13);
      g.restore();
      return;
    }
    let frame = 'idle';
    if (!s.amBoden) frame = 'sprung';
    else if (Math.abs(s.vx) > 12) frame = Math.floor(s.animT * 9) % 2 ? 'lauf2' : 'lauf1';
    else if ((zeit % 3.3) < 0.13) frame = 'blink';
    // Nachbilder bei Dash / Bloodlust
    if (s.dashT > 0 || s.bloodlustT > 0) {
      malFigur(g, frames, s.x - s.vx * 0.05, s.y, s.blick, frame, 0.25);
      malFigur(g, frames, s.x - s.vx * 0.025, s.y, s.blick, frame, 0.4);
    }
    if (s.bloodlustT > 0) {
      g.fillStyle = 'rgba(255,60,60,0.25)';
      g.fillRect(Math.round(s.x - 9), Math.round(s.y - 25), 18, 26);
    }
    if (s.reittier && window.Sturm) {   // Auf dem Reittier: Tier unten, Figur 9 Pixel höher
      Sturm.malReittier(g, s);
      malFigur(g, frames, s.x, s.y - 9, s.blick, s.amBoden ? 'idle' : 'sprung');
      return;
    }
    if (thema().lebendig !== false) {
      const laeuft = s.amBoden && Math.abs(s.vx) > 12;
      if (laeuft) frame = ['lauf1', 'idle', 'lauf2', 'idle'][Math.floor(s.animT * 13) % 4];
      const hoehe = s.landT > 0 ? -3 : !s.amBoden && s.vy < -140 ? 2 : 0;
      const atem = laeuft ? (frame === 'idle' ? -1 : 0) : s.amBoden && Math.sin(zeit * 2.6) > 0.3 ? 1 : 0;
      if (s.imBusch) g.globalAlpha = 0.5;
      malFigurLebendig(g, frames, s.x, s.y, s.blick, frame, { atem, hoehe }); g.globalAlpha = 1;
      return;
    }
    malFigur(g, frames, s.x, s.y, s.blick, frame);
  }

  function malNpc(g, e) {
    const d = npcDef(e);
    const frames = Sprites.figur(e.id, d, istBot(e));
    // liegtBis: NPC liegt im Schnee, bis das Flag gesetzt ist
    if (e.liegtBis && !Spiel.flag(e.liegtBis)) {
      g.save();
      g.translate(Math.round(e.px), Math.round(e.py - 9));
      g.rotate(-Math.PI / 2);
      g.drawImage(frames.idle.r, -9, -13);
      g.restore();
      return;
    }
    const blink = ((zeit + e.phase) % 3.7) < 0.13;
    const bob = d.vorlage === 'minion' ? Math.round(Math.sin(zeit * 3 + e.phase)) : 0;
    if (thema().lebendig !== false) {   // atmen; beim Reden wippen und kurz hüpfen
      const redet = UI.hatBlase(e), h = redet ? Math.max(0, Math.sin(zeit * 9 + e.phase)) * 2 : 0;
      malFigurLebendig(g, frames, e.px, e.py + bob - Math.round(h), e.blickJetzt, blink ? 'blink' : 'idle', { atem: !redet && Math.sin(zeit * 2.2 + e.phase) > 0.2 ? 1 : 0 });
    } else malFigur(g, frames, e.px, e.py + bob, e.blickJetzt, blink ? 'blink' : 'idle');
    if (spieler.attached === e) {
      // Katzenohren auf dem Kopf des Wirts
      rect(g, e.px - 5, e.py - 25, 2, 2, '#f4b8d0');
      rect(g, e.px + 2, e.py - 25, 2, 2, '#f4b8d0');
    }
  }

  // ---------- Deko ----------
  function malTanne(g, x, y) {
    rect(g, x - 2, y - 6, 4, 6, '#5a3a24');
    const farben = ['#1d4a2e', '#24603a', '#2f7a46'];
    for (let i = 0; i < 3; i++) {
      const breite = 30 - i * 7, top = y - 18 - i * 11, hoehe = 14;
      for (let r = 0; r < hoehe; r++) {
        const w = Math.round(breite * (r + 1) / hoehe / 2);
        rect(g, x - w, top + r, w * 2, 1, r === hoehe - 1 ? '#dfe9ff' : farben[i]);
      }
    }
    // Stern
    rect(g, x - 1, y - 54, 3, 3, '#ffd24a'); rect(g, x, y - 56, 1, 7, '#ffd24a'); rect(g, x - 3, y - 53, 7, 1, '#ffd24a');
    // Lichter
    const lichter = [[-8, -10], [6, -12], [-4, -22], [7, -24], [-6, -33], [3, -36], [0, -44]];
    const cols = ['#ff4a4a', '#4ad0ff', '#ffd24a', '#7aff7a'];
    lichter.forEach(([dx, dy], i) => {
      const an = Math.floor(zeit * 2 + i) % 3 !== 0;
      rect(g, x + dx, y + dy, 2, 2, an ? cols[i % 4] : '#2a3a2a');
    });
  }

  function malBrunnen(g, x, y) {
    const puls = 0.5 + 0.5 * Math.sin(zeit * 2);
    g.fillStyle = `rgba(80,200,255,${0.12 + puls * 0.1})`;
    g.fillRect(x - 26, y - 40, 52, 40);
    rect(g, x - 22, y - 10, 44, 10, '#7a7a90');
    rect(g, x - 22, y - 10, 44, 2, '#9a9ab0');
    rect(g, x - 18, y - 12, 36, 3, '#4ad0ff');
    rect(g, x - 4, y - 26, 8, 16, '#7a7a90');
    rect(g, x - 8, y - 28, 16, 3, '#9a9ab0');
    for (let i = 0; i < 6; i++) {
      const p = (zeit * 0.8 + i / 6) % 1;
      rect(g, x - 6 + (i * 5) % 13, y - 28 - p * 22, 1, 2, `rgba(160,240,255,${1 - p})`);
    }
  }

  function malShop(g, x, y) {
    rect(g, x - 22, y - 38, 3, 38, '#5a3a24');
    rect(g, x + 19, y - 38, 3, 38, '#5a3a24');
    for (let i = 0; i < 11; i++) rect(g, x - 24 + i * 4, y - 44, 4, 8, i % 2 ? '#f4f4f4' : '#d02a2a');
    rect(g, x - 24, y - 36, 48, 2, '#8a1a1a');
    rect(g, x - 20, y - 14, 40, 14, '#7a4a28');
    rect(g, x - 20, y - 14, 40, 2, '#9a6a3a');
    // Waren-Attrappen
    rect(g, x - 16, y - 18, 4, 4, '#ffd24a');
    rect(g, x + 10, y - 19, 5, 5, '#4ad0ff');
    // Lichterkette
    for (let i = 0; i < 8; i++) rect(g, x - 20 + i * 6, y - 34 + (i % 2), 1, 2, Math.floor(zeit * 2 + i) % 2 ? '#ffd24a' : '#ff6a4a');
  }

  function malLaterne(g, x, y) {
    rect(g, x - 1, y - 30, 2, 30, '#2a2a36');
    rect(g, x - 3, y - 36, 6, 7, '#2a2a36');
    rect(g, x - 2, y - 35, 4, 5, '#ffe08a');
    g.fillStyle = 'rgba(255,220,120,0.10)';
    g.fillRect(x - 14, y - 46, 28, 26);
    g.fillRect(x - 8, y - 42, 16, 18);
  }

  function malGeschenk(g, x, y, farbe = '#d02a2a') {
    rect(g, x - 6, y - 9, 12, 9, farbe);
    rect(g, x - 1, y - 9, 2, 9, '#ffd24a');
    rect(g, x - 6, y - 6, 12, 2, '#ffd24a');
    rect(g, x - 4, y - 12, 3, 3, '#ffd24a'); rect(g, x + 1, y - 12, 3, 3, '#ffd24a');
  }

  function malSchild(g, x, y) {
    rect(g, x - 1, y - 14, 2, 14, '#5a3a24');
    rect(g, x - 9, y - 22, 18, 10, '#8a5a32');
    rect(g, x - 9, y - 22, 18, 1, '#eef4ff');
    rect(g, x - 6, y - 19, 12, 1, '#4e2e18');
    rect(g, x - 6, y - 16, 9, 1, '#4e2e18');
  }

  function malSchneemann(g, x, y) {
    malKreis(g, x, y - 8, 8, '#e8eef8');
    malKreis(g, x, y - 21, 6, '#f4f8ff');
    malKreis(g, x, y - 31, 5, '#ffffff');
    rect(g, x + 1, y - 32, 1, 1, '#1a1020'); rect(g, x + 3, y - 32, 1, 1, '#1a1020');
    rect(g, x + 4, y - 30, 4, 1, '#ff8a2a');
    rect(g, x, y - 23, 1, 1, '#1a1020'); rect(g, x, y - 19, 1, 1, '#1a1020');
    // Ward auf dem Kopf
    rect(g, x - 1, y - 42, 2, 6, '#7a4e2a');
    rect(g, x - 2, y - 46, 4, 4, '#ffd24a');
    rect(g, x - 1, y - 45, 2, 2, Math.floor(zeit * 1.5) % 2 ? '#e0303a' : '#ff8a8a');
  }

  const ORNAMENTE = {
    stern: ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', '.y...y.'],
    glocke: ['...k...', '..ggg..', '.ggggg.', '.ggggg.', '.ggggg.', 'ggggggg', '...r...'],
    kugel: ['...k...', '..ggg..', '.rrrrr.', 'rrwrrrr', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..'],
  };
  const PAL_AN = { y: '#ffd24a', g: '#e0b030', k: '#8a8a8a', r: '#d02a2a', w: '#ffffff' };
  const PAL_EIS = { y: '#a8c8e8', g: '#98b8d8', k: '#6a7a8a', r: '#7898c8', w: '#e8f4ff' };

  function malTurm(g, e, an) {
    const x = e.px, y = e.py;
    if (an) {
      const p = 0.5 + 0.5 * Math.sin(zeit * 3 + e.phase);
      g.fillStyle = `rgba(255,210,100,${0.1 + p * 0.08})`;
      g.fillRect(x - 22, y - 86, 44, 86);
      g.fillStyle = 'rgba(255,230,150,0.06)';
      g.fillRect(x - 3, 0, 6, y - 70);
    }
    rect(g, x - 11, y - 58, 22, 58, '#5a5a70');
    for (let r = 0; r < 9; r++) {
      rect(g, x - 11, y - 58 + r * 6 + 5, 22, 1, '#46465a');
      rect(g, x - 11 + ((r % 2) ? 5 : 13), y - 58 + r * 6, 1, 5, '#46465a');
    }
    rect(g, x - 14, y - 64, 28, 6, '#6a6a82');
    for (let i = 0; i < 4; i++) rect(g, x - 14 + i * 8, y - 68, 4, 4, '#6a6a82');
    rect(g, x - 2, y - 44, 4, 10, an ? '#ffd27a' : '#1a1a2a');
    const orn = Sprites.muster('orn_' + e.symbol + (an ? '_an' : '_eis'), ORNAMENTE[e.symbol] || ORNAMENTE.stern, an ? PAL_AN : PAL_EIS);
    g.drawImage(orn, Math.round(x - orn.width / 2), Math.round(y - 68 - orn.height + 1));
    if (!an) {
      g.fillStyle = 'rgba(170,220,255,0.42)';
      g.fillRect(x - 14, y - 68, 28, 68);
      for (let i = 0; i < 6; i++) {
        const lx = x - 13 + i * 5, l = 3 + hash(i, e.idx) % 5;
        rect(g, lx, y - 58, 2, l, '#d8f0ff');
        rect(g, lx, y - 58 + l, 1, 2, '#d8f0ff');
      }
    }
  }

  function malGegnerturm(g, x, y) {
    rect(g, x - 11, y - 58, 22, 58, '#5a3a44');
    for (let r = 0; r < 9; r++) rect(g, x - 11, y - 58 + r * 6 + 5, 22, 1, '#46303a');
    rect(g, x - 14, y - 64, 28, 6, '#6a4452');
    const p = Math.sin(zeit * 3) * 2;
    rect(g, x - 4, y - 80 + p, 8, 12, '#e03a4a');
    rect(g, x - 2, y - 84 + p, 4, 4, '#ff7a8a');
    g.fillStyle = 'rgba(255,60,80,0.12)';
    g.fillRect(x - 14, y - 90 + p, 28, 30);
  }

  function malTor(g, e) {
    const x = e.px, y = e.py, zu = !torOffen(e), H = 96;
    // Hohe Inhibitor-Säulen
    for (const sx of [x - 12, x + 7]) {
      rect(g, sx, y - H, 5, H, '#6a5a8a');
      for (let k = 0; k < 6; k++) rect(g, sx, y - H + 8 + k * 15, 5, 1, '#54467a');
      rect(g, sx - 1, y - H - 2, 7, 3, '#8a7aaa');
    }
    const kc = zu ? '#c060ff' : '#5a4a6a';
    rect(g, x - 11, y - H - 7, 3, 5, kc);
    rect(g, x + 8, y - H - 7, 3, 5, kc);
    if (zu) {
      // Energiefeld vom Boden bis in den Himmel
      for (let i = 0; i < 7; i++) {
        const a = 0.35 + 0.35 * Math.sin(zeit * 6 + i);
        g.fillStyle = `rgba(200,110,255,${a})`;
        g.fillRect(x - 7 + i * 2, y - H, 1, H);
        g.fillStyle = `rgba(200,110,255,${a * 0.35})`;
        g.fillRect(x - 7 + i * 2, 0, 1, y - H);
      }
      g.fillStyle = 'rgba(200,110,255,0.15)';
      g.fillRect(x - 7, y - H, 14, H);
      // Funken, die nach oben steigen
      for (let i = 0; i < 4; i++) {
        const p = (zeit * 0.5 + i / 4) % 1;
        rect(g, x - 5 + (i * 3) % 10, y - p * y, 1, 2, `rgba(240,200,255,${1 - p})`);
      }
    }
  }

  function malNexus(g, x, y) {
    const f = Math.sin(zeit * 2) * 2;
    g.fillStyle = 'rgba(80,180,255,0.14)';
    g.fillRect(x - 20, y - 64 + f, 40, 50);
    for (let i = 0; i <= 24; i++) {
      const w = i < 12 ? i + 1 : 25 - i;
      rect(g, x - w / 2, y - 60 + f + i * 1.6, w, 2, i < 8 ? '#bfe8ff' : i < 16 ? '#5ab4ff' : '#2a6ad0');
    }
    if (Spiel.flag('boss_besiegt')) {   // befreit: leuchtet hell
      g.fillStyle = 'rgba(120,200,255,0.18)'; g.fillRect(x - 30, y - 80, 60, 80);
      return;
    }
    // Käfig
    for (let i = 0; i < 5; i++) rect(g, x - 14 + i * 7, y - 66, 1, 66, '#3a2a3a');
    rect(g, x - 16, y - 68, 32, 3, '#4a3448');
  }

  // Elo-Hell-Wächter (Kapitel 2): dunkle Säule mit Eisen-Wappen, Flammen und Ketten
  function malEloBoss(g, e) {
    const wackel = BossKampf.trefferT > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
    const x = e.px + wackel, y = e.py, b = Math.round(Math.sin(zeit * (BossKampf.aktiv ? 4 : 2)) * 2);
    for (let i = 0; i < 14; i++) {   // Flammen oben
      const p = (zeit * 1.1 + i / 14) % 1;
      g.fillStyle = `rgba(${220 + (i % 2) * 35},${60 + p * 90},40,${0.9 * (1 - p)})`;
      g.fillRect(Math.round(x - 22 + (i * 7) % 44), Math.round(y - 74 + b - p * 26), 3, 5);
    }
    rect(g, x - 28, y - 76 + b, 56, 76 - b, '#150d1c');
    rect(g, x - 26, y - 74 + b, 52, 74 - b, '#4a0e1c');
    rect(g, x - 20, y - 66 + b, 40, 66 - b, '#661828');
    // Augen
    const blick = Math.sin(zeit) * 2;
    rect(g, x - 14 + blick, y - 60 + b, 9, 4, '#ff3a2a'); rect(g, x + 5 + blick, y - 60 + b, 9, 4, '#ff3a2a');
    rect(g, x - 16, y - 65 + b, 12, 2, '#150d1c'); rect(g, x + 4, y - 65 + b, 12, 2, '#150d1c');
    // gezackter Mund
    rect(g, x - 12, y - 48 + b, 24, 6, '#150d1c');
    for (let i = 0; i < 6; i++) rect(g, x - 11 + i * 4, y - 48 + b + (i % 2) * 3, 2, 3, '#e8e0d0');
    // Eisen-Wappen auf der Brust
    g.fillStyle = '#9a9aa6';
    g.beginPath(); g.moveTo(x - 9, y - 36 + b); g.lineTo(x + 9, y - 36 + b); g.lineTo(x + 8, y - 22 + b); g.lineTo(x, y - 15 + b); g.lineTo(x - 8, y - 22 + b); g.closePath(); g.fill();
    rect(g, x - 2, y - 33 + b, 4, 12, '#5a5a66');
    // Ketten
    for (let i = 0; i < 8; i++) { rect(g, x - 34 + i * 3, y - 40 + i * 4 + b, 3, 2, '#8a8a96'); rect(g, x + 31 - i * 3, y - 40 + i * 4 + b, 3, 2, '#8a8a96'); }
    if (BossKampf.trefferT > 0) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - 40, y - 100, 80, 100); }
  }

  function malBoss(g, e) {
    if (e.id === 'elowaechter') return malEloBoss(g, e);
    const wackel = BossKampf.trefferT > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
    const x = e.px + wackel, y = e.py, b = Math.round(Math.sin(zeit * (BossKampf.aktiv ? 4 : 2)) * 2);
    const bl = e.blickJetzt < 0 ? -1 : 1;
    if (BossKampf.trefferT > 0) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - 40, y - 90, 80, 90); }
    // Körper (Wurm-Baron)
    rect(g, x - 30, y - 34 + b, 60, 34 - b, '#150d1c');
    rect(g, x - 28, y - 32 + b, 56, 32 - b, '#4a2266');
    rect(g, x - 18, y - 24 + b, 36, 24 - b, '#6a3a8a');
    for (let i = 0; i < 4; i++) rect(g, x - 16 + i * 9, y - 20 + b + (i % 2) * 3, 5, 2, '#8a5aaa');
    // Stacheln
    for (let i = 0; i < 5; i++) rect(g, x - 26 + i * 12, y - 38 + b, 3, 6, '#2a1238');
    // Arme
    const a = Math.round(Math.sin(zeit * 3) * 3);
    rect(g, x - 38, y - 26 + b + a, 12, 5, '#4a2266');
    rect(g, x + 26, y - 26 + b - a, 12, 5, '#4a2266');
    // Kopf (grün)
    const hx = x + bl * 4;
    rect(g, hx - 16, y - 62 + b, 32, 30, '#150d1c');
    rect(g, hx - 15, y - 61 + b, 30, 28, '#6abf3a');
    rect(g, hx - 15, y - 40 + b, 30, 7, '#4a8f2a');
    // Augen
    rect(g, hx - 10, y - 52 + b, 7, 4, '#ffe04a'); rect(g, hx + 3, y - 52 + b, 7, 4, '#ffe04a');
    rect(g, hx - 7 + bl, y - 51 + b, 2, 2, '#c01020'); rect(g, hx + 6 + bl, y - 51 + b, 2, 2, '#c01020');
    rect(g, hx - 11, y - 55 + b, 8, 2, '#1a3a10'); rect(g, hx + 3, y - 55 + b, 8, 2, '#1a3a10');
    // Grinsen
    rect(g, hx - 10, y - 43 + b, 20, 4, '#1a1020');
    for (let i = 0; i < 5; i++) rect(g, hx - 9 + i * 4, y - 43 + b, 2, 2, '#ffffff');
    // Weihnachtsmütze
    rect(g, hx - 16, y - 66 + b, 32, 5, '#f4f4f4');
    for (let r = 0; r < 14; r++) {
      const w = Math.round(14 - r);
      rect(g, hx - 12 + r * bl * 1.2, y - 66 + b - r, w * 2, 1, '#d02a2a');
    }
    malKreis(g, hx + bl * 17, y - 80 + b, 3, '#ffffff');
  }

  // ---------- Jungle ----------
  function malCamp(g, e) {
    const x = e.px, y = e.py, b = Math.round(Math.sin(zeit * 2.5 + e.phase));
    switch (e.art) {
      case 'golem_rot':
      case 'golem_blau': {
        const rot = e.art === 'golem_rot';
        const c = rot ? ['#a83a2a', '#702418', '#ffb040'] : ['#3a6ab8', '#24447a', '#a8e8ff'];
        rect(g, x - 11, y - 26 + b, 22, 26 - b, UMRISS_W);
        rect(g, x - 10, y - 25 + b, 20, 25 - b, c[0]);
        rect(g, x - 10, y - 12 + b, 20, 3, c[1]);
        rect(g, x - 7, y - 36 + b, 14, 12, UMRISS_W);
        rect(g, x - 6, y - 35 + b, 12, 10, c[0]);
        rect(g, x - 4, y - 31 + b, 2, 2, c[2]); rect(g, x + 2, y - 31 + b, 2, 2, c[2]);
        rect(g, x - 15, y - 22 + b, 5, 12, c[1]); rect(g, x + 10, y - 22 + b, 5, 12, c[1]);
        g.fillStyle = rot ? 'rgba(255,150,60,0.15)' : 'rgba(150,220,255,0.15)';
        g.fillRect(x - 16, y - 40, 32, 40);
        if (rot) { rect(g, x + 13, y - 16 + b, 5, 6, '#f4f0e8'); rect(g, x + 14, y - 15 + b, 3, 2, '#8a1a2a'); }  // Glühwein-Tasse
        else { for (let i = 0; i < 4; i++) rect(g, x - 8 + i * 5, y - 25 + b, 1, 3, '#e8f8ff'); }               // Eiszapfen
        break;
      }
      case 'kroete':
        rect(g, x - 12, y - 13 + b, 24, 13 - b, UMRISS_W);
        rect(g, x - 11, y - 12 + b, 22, 12 - b, '#4a8a3a');
        rect(g, x - 9, y - 5 + b, 18, 5, '#7ab86a');
        rect(g, x - 8, y - 17 + b, 5, 5, '#4a8a3a'); rect(g, x + 3, y - 17 + b, 5, 5, '#4a8a3a');
        rect(g, x - 7, y - 16 + b, 3, 3, '#ffe04a'); rect(g, x + 4, y - 16 + b, 3, 3, '#ffe04a');
        rect(g, x - 6, y - 15 + b, 1, 1, '#1a1020'); rect(g, x + 5, y - 15 + b, 1, 1, '#1a1020');
        rect(g, x - 9, y - 20 + b, 2, 3, '#2a1a1a'); rect(g, x + 7, y - 20 + b, 2, 3, '#2a1a1a'); // Krampus-Hörner
        if (Math.floor(zeit * 1.3 + e.phase) % 4 === 0) rect(g, x + 11, y - 8 + b, 6, 1, '#e05a7a'); // Zunge
        break;
      case 'woelfe':
        [[-9, 0], [6, 1]].forEach(([dx, ph], i) => {
          const bb = Math.round(Math.sin(zeit * 4 + ph * 2));
          const wx = x + dx;
          rect(g, wx - 6, y - 9 + bb, 13, 7, '#8a8a9a');
          rect(g, wx + 4, y - 13 + bb, 6, 6, '#9a9aaa');
          rect(g, wx + 8, y - 11 + bb, 1, 1, '#ffe04a');
          rect(g, wx - 9, y - 9 + bb, 3, 2, '#7a7a8a');
          rect(g, wx - 5, y - 2, 2, 2, '#6a6a7a'); rect(g, wx + 3, y - 2, 2, 2, '#6a6a7a');
          rect(g, wx + 4, y - 16 + bb, 6, 3, '#d02a2a'); rect(g, wx + 9, y - 17 + bb, 2, 2, '#f4f4f4'); // Elfenmütze
          if (i === 0) rect(g, wx + 4, y - 13 + bb, 6, 1, '#f4f4f4');
        });
        break;
      case 'raptoren':
        [-10, 0, 10].forEach((dx, i) => {
          const bb = Math.round(Math.sin(zeit * 5 + i * 2));
          const rx = x + dx;
          rect(g, rx - 4, y - 9 + bb, 8, 7, '#b87a40');
          rect(g, rx + 2, y - 12 + bb, 4, 4, '#b87a40');
          rect(g, rx + 5, y - 11 + bb, 2, 1, '#e0a040');
          rect(g, rx - 3, y - 7 + bb, 6, 1, '#f4f4f4'); // Zuckerguss
          rect(g, rx + 3, y - 11 + bb, 1, 1, '#1a1020');
          rect(g, rx - 2, y - 2, 1, 2, '#8a5a2a'); rect(g, rx + 1, y - 2, 1, 2, '#8a5a2a');
        });
        break;
    }
  }
  const UMRISS_W = '#150d1c';
  function malCampLeer(g, e) {
    rect(g, e.px - 8, e.py - 3, 16, 3, '#dfe9ff');
    rect(g, e.px - 1, e.py - 10, 2, 8, '#5a3a24');
    rect(g, e.px - 5, e.py - 12, 10, 5, '#8a5a32');
  }
  function malLagerfeuer(g, x, y, brennt) {
    rect(g, x - 9, y - 3, 18, 3, '#5a3a24');
    rect(g, x - 7, y - 5, 14, 2, '#7a4a28');
    if (brennt) {
      for (let i = 0; i < 5; i++) {
        const h = 6 + Math.round(Math.abs(Math.sin(zeit * 8 + i * 1.7)) * 6);
        rect(g, x - 6 + i * 3, y - 5 - h, 2, h, i % 2 ? '#ffb040' : '#ff6a2a');
      }
      g.fillStyle = 'rgba(255,160,60,0.13)';
      g.fillRect(x - 22, y - 34, 44, 34);
    }
    // Dreibein + Topf
    rect(g, x - 11, y - 26, 1, 24, '#3a2a22'); rect(g, x + 10, y - 26, 1, 24, '#3a2a22');
    rect(g, x - 11, y - 27, 22, 1, '#3a2a22');
    rect(g, x - 6, y - 22, 12, 8, '#3a3a44');
    rect(g, x - 6, y - 22, 12, 1, '#5a5a66');
    for (let i = 0; i < 3; i++) {
      const p = (zeit * 0.7 + i / 3) % 1;
      g.fillStyle = `rgba(230,230,240,${0.5 * (1 - p)})`;
      g.fillRect(Math.round(x - 3 + i * 3 + Math.sin(zeit * 2 + i) * 2), Math.round(y - 24 - p * 16), 2, 2);
    }
  }
  function malMarillenbaum(g, x, y) {
    rect(g, x - 2, y - 22, 4, 22, '#5a3a24');
    rect(g, x - 9, y - 18, 8, 2, '#5a3a24'); rect(g, x + 2, y - 15, 8, 2, '#5a3a24');
    malKreis(g, x, y - 30, 11, '#2f5a32');
    malKreis(g, x - 4, y - 34, 6, '#3c7a3a');
    rect(g, x - 11, y - 38, 22, 3, '#e4f0ea');
    [[-6, -28], [5, -32], [2, -24], [-3, -36], [8, -26]].forEach(([dx, dy]) => rect(g, x + dx, y + dy, 3, 3, '#f08a2a'));
  }

  // ---------- Kapitel 2: Hund, Tasten, Schloss, Deko ----------
  const HUND = {
    a: ['...........b..b.', '..........bbbbb.', '..........bebbbn', 'tt........bbwww.', '.t..wwwwwbbbww..',
        '..bbbbbbbbbbbb..', '..bbwwwbbbbbwb..', '..bbwwwbbbbbbb..', '..b.b.....b.b...', '..b.b.....b.b...'],
    b: ['...........b..b.', '..........bbbbb.', '..........bebbbn', '.t........bbwww.', 'tt..wwwwwbbbww..',
        '..bbbbbbbbbbbb..', '..bbwwwbbbbbwb..', '..bbwwwbbbbbbb..', '...b.b...b.b....', '...b.b...b.b....'],
  };
  function malHund(g, e) {
    const pal = e.farben || { b: '#8a5a32', w: '#f4f0e8', e: '#1a1020', n: '#1a1020', t: '#8a5a32' };
    const fr = Math.floor(e.animT * 4) % 2 ? 'b' : 'a';
    const img = Sprites.muster('hund_' + (e.id || 'x') + fr, HUND[fr], pal);
    g.save();
    if (e.richtung < 0) { g.translate(Math.round(e.px), 0); g.scale(-1, 1); g.drawImage(img, -9, e.py - 11); }
    else g.drawImage(img, Math.round(e.px - 9), e.py - 11);
    g.restore();
    if (e.flag && !Spiel.flag(e.flag) && e.traegt) {   // trägt etwas im Maul
      const ic = Sprites.icon(e.traegt);
      if (ic) g.drawImage(ic, Math.round(e.px + (e.richtung > 0 ? 6 : -14)), e.py - 14, 8, 8);
    }
  }
  function malTaste(g, e, an) {
    const x = e.px, y = e.py, w = e.breite || 22, d = an ? 2 : 0;
    rect(g, x - w / 2 - 1, y - 13 + d, w + 2, 13 - d, '#150d1c');
    rect(g, x - w / 2, y - 12 + d, w, 12 - d, an ? '#c8a02a' : '#3a3a46');
    rect(g, x - w / 2 + 2, y - 11 + d, w - 4, 7, an ? '#ffd24a' : '#5a5a68');
  }
  function malSchloss(g, e) {
    const x = e.px, y = e.py, offen = Spiel.flag((DATA.schloesser[e.schloss] || {}).flag);
    rect(g, x - 14, y - 40, 28, 40, '#4a3a2a'); rect(g, x - 12, y - 38, 24, 36, offen ? '#1a1410' : '#6a5038');
    if (!offen) {
      rect(g, x - 6, y - 26, 12, 10, '#c8a02a'); rect(g, x - 4, y - 32, 8, 7, '#150d1c'); rect(g, x - 3, y - 31, 6, 6, '#c8a02a');
      rect(g, x - 1, y - 23, 2, 4, '#150d1c');
    }
  }
  function malBoxen(g, x, y) {
    const puls = 1 + Math.max(0, Math.sin(zeit * 12)) * 1.5;
    rect(g, x - 10, y - 34, 20, 34, '#151518'); rect(g, x - 9, y - 33, 18, 32, '#24242a');
    malKreis(g, x, y - 25, Math.round(4 * puls), '#3a3a44'); malKreis(g, x, y - 25, 2, '#0a0a0c');
    malKreis(g, x, y - 10, Math.round(6 * puls), '#3a3a44'); malKreis(g, x, y - 10, 3, '#0a0a0c');
  }
  function malFlugzeug(g, x, y) {
    rect(g, x - 26, y - 14, 46, 10, '#e8e8f0');           // Rumpf
    rect(g, x + 18, y - 12, 8, 6, '#e8e8f0');
    rect(g, x - 30, y - 24, 6, 12, '#d02a3a');            // Leitwerk
    rect(g, x - 10, y - 9, 26, 3, '#b8b8c8');            // Tragfläche
    rect(g, x + 4, y - 13, 10, 4, '#7ad8ff');             // Cockpit
    rect(g, x + 26, y - 14, 2, 10, '#5a5a66');            // Propeller
    if (Math.floor(zeit * 20) % 2) rect(g, x + 26, y - 18, 2, 18, 'rgba(200,200,210,.5)');
    rect(g, x - 16, y - 4, 3, 4, '#2a2a30'); rect(g, x + 10, y - 4, 3, 4, '#2a2a30');
    rect(g, x - 20, y - 12, 18, 2, '#d02a3a');            // Streifen
  }
  function malTuer(g, x, y) {
    rect(g, x - 10, y - 34, 20, 34, '#5a3a24'); rect(g, x - 8, y - 32, 16, 32, '#8a5a32');
    rect(g, x + 4, y - 18, 2, 2, '#ffd24a');
  }
  function malBoulderwand(g, x, y, hoehe) {
    const h = hoehe || 150;
    g.fillStyle = '#6a6a72'; g.fillRect(x - 40, y - h, 80, h);
    g.fillStyle = '#5a5a62'; for (let i = 0; i < h; i += 12) g.fillRect(x - 40, y - h + i, 80, 1);
    const farben = ['#ff4a6a', '#4ad0ff', '#7aff7a', '#ffd24a', '#d890ff'];
    for (let i = 0; i < 26; i++) {
      const hx = x - 36 + hash(i, 5) % 72, hy = y - h + 6 + hash(i, 9) % (h - 10);
      rect(g, hx, hy, 4, 3, farben[i % 5]);
    }
  }
  function malDiscokugel(g, x, y) {
    rect(g, x, 0, 1, y - 10, '#3a3a44');
    malKreis(g, x, y, 7, '#c8c8d8');
    for (let i = 0; i < 8; i++) if ((Math.floor(zeit * 6) + i) % 3 === 0) rect(g, x - 5 + (i % 4) * 3, y - 4 + Math.floor(i / 4) * 4, 2, 2, '#ffffff');
  }

  // ---------- Kapitel 3: Deko ----------
  function malKamin(g, x, y) {
    rect(g, x - 26, y - 46, 52, 46, '#5a5a66'); rect(g, x - 28, y - 50, 56, 6, '#6a6a76');
    for (let r = 0; r < 6; r++) rect(g, x - 26, y - 44 + r * 7, 52, 1, '#4a4a56');
    rect(g, x - 16, y - 28, 32, 28, '#1a1010');
    for (let i = 0; i < 7; i++) {
      const h = 8 + Math.round(Math.abs(Math.sin(zeit * 7 + i * 1.3)) * 12);
      rect(g, x - 13 + i * 4, y - 4 - h, 3, h, i % 2 ? '#ffb040' : '#ff6a2a');
    }
    rect(g, x - 14, y - 4, 28, 4, '#5a3a24');
    if (window.Kulisse) Kulisse.schein(g, x, y - 16, 74, '255,150,60', 0.34 + 0.06 * Math.sin(zeit * 5));
  }
  function malTisch(g, x, y) {
    rect(g, x - 18, y - 14, 36, 4, '#8a5a32'); rect(g, x - 15, y - 10, 3, 10, '#5a3a24'); rect(g, x + 12, y - 10, 3, 10, '#5a3a24');
    rect(g, x - 8, y - 18, 5, 4, '#f4e8c8'); rect(g, x + 4, y - 19, 4, 5, '#c8a02a');   // Karten + Krug
  }
  function malTanzkarten(g, x, y) {
    const ids = ['soggoth', 'patze', 'julia', 'david', 'marian'];
    ids.forEach((id, i) => {
      const t = zeit * 2.5 + i * 1.2, cx = x - 40 + i * 20, cy = y - 50 + Math.sin(t) * 8;
      g.save(); g.translate(Math.round(cx), Math.round(cy)); g.rotate(Math.sin(t * 0.7) * 0.3);
      rect(g, -7, -10, 14, 20, id === 'soggoth' ? '#ffd24a' : '#b8b8c4'); rect(g, -6, -9, 12, 18, '#2a2030');
      rect(g, -4, -7, 8, 7, id === 'soggoth' ? '#4a9a4a' : (DATA.figuren[id] ? DATA.figuren[id].farben.t : '#888'));
      g.restore();
    });
    for (let i = 0; i < 3; i++) rect(g, x - 30 + ((zeit * 30 + i * 25) % 60), y - 70 - (i * 7) % 14, 3, 4, '#ffffff');   // Noten
  }
  function malBoeller(g, x, y) {
    rect(g, x - 3, y - 22, 6, 18, '#c82a2a'); rect(g, x - 3, y - 16, 6, 2, '#ffd24a');
    rect(g, x - 4, y - 25, 8, 3, '#e8e8e8'); rect(g, x, y - 29, 1, 4, '#3a3a3a');
    if (Math.floor(zeit * 8) % 2) rect(g, x - 1, y - 31, 3, 2, '#ffb040');
    rect(g, x - 6, y - 4, 12, 4, '#6a6a76');
  }
  function malPodest(g, x, y) {
    rect(g, x - 14, y - 10, 28, 10, '#8a7a5a'); rect(g, x - 16, y - 12, 32, 3, '#a89a72');
    g.fillStyle = `rgba(255,240,180,${0.15 + 0.08 * Math.sin(zeit * 3)})`; g.fillRect(x - 20, 0, 40, y - 10);
  }

  // ---------- Klötzchenwelt ----------
  function malWerkbank(g, x, y) {
    rect(g, x - 8, y - 16, 16, 16, '#8a5a38'); rect(g, x - 8, y - 16, 16, 4, '#b47a4a');
    for (let i = 0; i < 3; i++) rect(g, x - 6 + i * 5, y - 15, 3, 2, '#5a3a22');
    rect(g, x - 6, y - 9, 4, 6, '#3a2a1a'); rect(g, x + 2, y - 9, 4, 6, '#6a6a72');
  }
  function malTntKiste(g, x, y) {
    rect(g, x - 8, y - 16, 16, 16, '#d0302a'); rect(g, x - 8, y - 11, 16, 6, '#f4f4f4');
    rect(g, x - 6, y - 10, 2, 4, '#1a1a1a'); rect(g, x - 3, y - 10, 2, 4, '#1a1a1a'); rect(g, x, y - 10, 2, 4, '#1a1a1a'); rect(g, x + 3, y - 10, 2, 4, '#1a1a1a');
    if (!Spiel.hat('tnt') && !Spiel.flag('wand_gesprengt')) { g.globalAlpha = 0.35; }
    g.globalAlpha = 1;
  }
  // Raphaels Statue: ein gelb-schwarzes Elektro-Flughörnchen aus Blöcken
  function malEmolgo(g, x, y, kaputt) {
    const B = 4;
    if (kaputt) {
      const farben = ['#ffd24a', '#1a1a1a', '#f4f4f4'];
      for (let i = 0; i < 14; i++) rect(g, x - 20 + (hash(i, 3) % 40), y - 4 - (hash(i, 5) % 8), B, B, farben[i % 3]);
      rect(g, x + 4, y - 18, B, 12, '#1a1a1a'); rect(g, x + 4, y - 22, B, 4, '#ffd24a');   // ein Ohr steht noch
      return;
    }
    const muster = [
      '..ss.......ss..', '.sss.......sss.', '.syss.....ssys.', '..sswwwwwwwss..', '..swwkwwwkwws..', '..swwwwrwwwws..',
      'yyyswwwwwwwsyyy', 'yyyysssssssyyyy', 'yyyyysssssyyyyy', '.yyyysssssyyyy.', '....ss...ss....', '....ss...ss....',
    ];
    const pal = { s: '#1a1a1a', y: '#ffd24a', w: '#f4f4f4', k: '#3a2a6a', r: '#e05a7a' };
    muster.forEach((z, zy) => [...z].forEach((ch, zx) => { if (pal[ch]) rect(g, x - 30 + zx * B, y - muster.length * B + zy * B, B, B, pal[ch]); }));
    rect(g, x - 34, y - 4, 68, 4, '#6a6a72');   // Sockel
  }
  // Patzes Haus im Bau (Rahmen, halbes Dach)
  function malHaus(g, x, y) {
    rect(g, x - 28, y - 40, 4, 40, '#6a4a2a'); rect(g, x + 24, y - 40, 4, 40, '#6a4a2a');
    for (let i = 0; i < 6; i++) rect(g, x - 24 + i * 8, y - 40 + (i % 2) * 2, 8, 4, '#8a5a38');
    for (let r = 0; r < 4; r++) rect(g, x - 28, y - 16 + r * 4, 20, 4, r % 2 ? '#7a5632' : '#8a6a42');
    rect(g, x - 30, y - 52, 30, 4, '#a85a3a'); rect(g, x - 24, y - 56, 18, 4, '#a85a3a');   // halbes Dach
    rect(g, x + 8, y - 22, 10, 10, '#7ab4f0'); rect(g, x + 12, y - 22, 2, 10, '#6a4a2a');  // Fenster
  }
  function malTruhe(g, x, y) {
    rect(g, x - 8, y - 12, 16, 12, '#8a5a38'); rect(g, x - 8, y - 12, 16, 3, '#6a4a2a'); rect(g, x - 1, y - 8, 2, 3, '#ffd24a');
  }

  // Patzes Gartenzaun (halb fertig)
  function malZaun(g, x, y) {
    for (let i = 0; i < 4; i++) {
      const px = x - 14 + i * 9, h = i === 3 ? 8 : 16;
      rect(g, px, y - h, 3, h, '#a8784a'); rect(g, px, y - h, 3, 1, '#eef4ff');
      rect(g, px + 1, y - h - 1, 1, 1, '#a8784a');
    }
    rect(g, x - 14, y - 12, 21, 2, '#8a5a32'); rect(g, x - 14, y - 6, 26, 2, '#8a5a32');
    rect(g, x + 14, y - 3, 6, 3, '#6a6a74');   // Werkzeugkiste
  }

  // Aufgerissene Baron-Hülle (nachdem Felix rausgekommen ist)
  function malBaronHuelle(g, x, y) {
    rect(g, x - 30, y - 14, 60, 14, '#150d1c');
    rect(g, x - 28, y - 12, 56, 12, '#4a2266');
    for (let i = 0; i < 6; i++) rect(g, x - 26 + i * 10, y - 18 - (i % 2) * 5, 4, 8, '#3a1a52');
    rect(g, x - 10, y - 20, 20, 8, '#6abf3a');            // grüner Kopf, platt
    rect(g, x - 6, y - 17, 3, 1, '#1a1020'); rect(g, x + 3, y - 17, 3, 1, '#1a1020');  // x_x
    rect(g, x + 8, y - 24, 10, 4, '#d02a2a'); rect(g, x + 17, y - 25, 3, 3, '#ffffff'); // Mütze
    for (let i = 0; i < 5; i++) {
      const p = (zeit * 0.6 + i / 5) % 1;
      g.fillStyle = `rgba(200,90,255,${0.5 * (1 - p)})`;
      g.fillRect(Math.round(x - 10 + i * 5), Math.round(y - 14 - p * 30), 2, 3);
    }
  }

  function malObjekt(g, e) {
    switch (e.typ) {
      case 'deko':
        if (e.art === 'tanne') malTanne(g, e.px, e.py);
        else if (e.art === 'shop') malShop(g, e.px, e.py);
        else if (e.art === 'laterne') malLaterne(g, e.px, e.py);
        else if (e.art === 'geschenk') malGeschenk(g, e.px, e.py, ['#d02a2a', '#2a8a4a', '#3a5ab8'][e.idx % 3]);
        else if (e.art === 'gegnerturm') malGegnerturm(g, e.px, e.py);
        else if (e.art === 'nexus') malNexus(g, e.px, e.py);
        else if (e.art === 'marillenbaum') malMarillenbaum(g, e.px, e.py);
        else if (e.art === 'baronhuelle') malBaronHuelle(g, e.px, e.py);
        else if (e.art === 'zaun') malZaun(g, e.px, e.py);
        else if (e.art === 'boxen') malBoxen(g, e.px, e.py);
        else if (e.art === 'flugzeug') malFlugzeug(g, e.px, e.py);
        else if (e.art === 'tuer') malTuer(g, e.px, e.py);
        else if (e.art === 'boulderwand') malBoulderwand(g, e.px, e.py, e.hoehe);
        else if (e.art === 'discokugel') malDiscokugel(g, e.px, e.py);
        else if (e.art === 'kamin') malKamin(g, e.px, e.py);
        else if (e.art === 'tisch') malTisch(g, e.px, e.py);
        else if (e.art === 'tanzkarten') malTanzkarten(g, e.px, e.py);
        else if (e.art === 'boeller') malBoeller(g, e.px, e.py);
        else if (e.art === 'podest') malPodest(g, e.px, e.py);
        else if (e.art === 'werkbank') malWerkbank(g, e.px, e.py);
        else if (e.art === 'tntkiste') malTntKiste(g, e.px, e.py);
        else if (e.art === 'emolgo') malEmolgo(g, e.px, e.py, Spiel.flag('emolgo_weg'));
        else if (e.art === 'haus') malHaus(g, e.px, e.py);
        else if (e.art === 'truhe') malTruhe(g, e.px, e.py);
        else if (e.unsichtbar) break;   // nur eine Stelle zum Benutzen, die Zeichnung kommt von anderer Deko
        else if (window.DekoExtra && DekoExtra[e.art]) DekoExtra[e.art](g, e.px, e.py, e);   // Deko aus anderen Modulen
        break;
      case 'schild':
        if (e.art === 'brunnen') malBrunnen(g, e.px, e.py);
        else if (e.art === 'schneemann') malSchneemann(g, e.px, e.py);
        else malSchild(g, e.px, e.py);
        break;
      case 'turm': malTurm(g, e, turmAn(e)); break;
      case 'tor': malTor(g, e); break;
      case 'item':
        if (!Spiel.flag(e.flag)) {
          const ic = Sprites.icon(e.item);
          const bob = Math.round(Math.sin(zeit * 3) * 2);
          g.fillStyle = 'rgba(255,240,150,0.18)';
          g.fillRect(e.px - 8, e.py - 20 + bob, 16, 16);
          if (ic) g.drawImage(ic, Math.round(e.px - ic.width / 2), e.py - 18 + bob);
        }
        break;
      case 'npc': malNpc(g, e); break;
      case 'boss': malBoss(g, e); break;
      case 'kristall': malKristall(g, e); break;
      case 'aktion': malObjekt(g, Object.assign({}, e, { typ: 'deko' })); break;
      case 'hund': malHund(g, e); break;
      case 'taste': malTaste(g, e, turmAn(e)); break;
      case 'schloss': malSchloss(g, e); break;
      case 'camp': if (!campGecleart(e)) malCamp(g, e); else malCampLeer(g, e); break;
      case 'rezept': malLagerfeuer(g, e.px, e.py, !Spiel.flag((DATA.rezepte[e.rezept] || {}).flag)); break;
    }
  }

  function mal(g) {
    const kam = Math.round(kamX);
    malHimmel(g, kam, zeit);
    g.save();
    g.translate(-kam, 0);
    // Hintergrund-Objekte zuerst, Figuren danach
    const reihenfolge = ['deko', 'aktion', 'schild', 'turm', 'taste', 'schloss', 'tor', 'rezept', 'camp', 'item', 'kristall', 'boss', 'npc', 'hund'];
    for (const typ of reihenfolge) {
      if (typ === 'boss' && BossKampf.aktiv) { g.fillStyle = 'rgba(8,4,18,.55)'; g.fillRect(kam, 0, VW, VH); }   // im Bosskampf Kulisse abdunkeln: Angriffe müssen gut sichtbar sein
      for (const e of objekte)
        if (e.typ === typ && !e.vorn && sichtbar(e) && e.px > kam - 80 && e.px < kam + VW + 80) malObjekt(g, e);
    }
    g.drawImage(kachelBild, 0, 0);
    for (const e of objekte) if (e.typ === 'swirlies') malSwirlies(g, e);
    malSpieler(g);
    for (const e of objekte) if (e.vorn && sichtbar(e) && e.px > kam - 80 && e.px < kam + VW + 80) malObjekt(g, e);   // Büsche liegen vor der Figur
    g.restore();
    malFlocken(g, kam);
    if (thema().vorne && window.Kulisse) Kulisse.vorne[thema().vorne](g, kam, zeit);
    if (thema().sepia) {   // Retro-Look: leicht vergilbt + Bildzeilen
      g.fillStyle = 'rgba(140,100,40,0.16)'; g.fillRect(0, 0, VW, VH);
      g.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < VH; y += 3) g.fillRect(0, y, VW, 1);
    }
  }

  // ================================================================
  //  EFFEKTE – kurze Animationen (Spawn, Teleport, Glanz ...)
  //  Welt.effekt('lilaflamme', x, y)   x/y in Pixeln (y = Boden)
  //  Arten: 'lilaflamme', 'teleport', 'glanz', 'staub', 'konfetti', 'goldsaeule'
  // ================================================================
  const effekte = [];
  const EFFEKT_DAUER = { lilaflamme: 2.6, teleport: 1.1, glanz: 1.3, staub: 0.6, schritt: 0.35, konfetti: 2.5, goldsaeule: 2.0 };
  function effekt(art, x, y) {
    effekte.push({ art, x, y: y != null ? y : bodenZeile(Math.floor(x / T)) * T, start: performance.now() / 1000, seed: Math.random() * 1000 });
  }
  function malEffekte(g) {
    const jetzt = performance.now() / 1000;
    g.save();
    g.translate(-Math.round(kamX), 0);
    for (let i = effekte.length - 1; i >= 0; i--) {
      const e = effekte[i], d = EFFEKT_DAUER[e.art] || 1, t = (jetzt - e.start) / d;
      if (t >= 1) { effekte.splice(i, 1); continue; }
      const { x, y } = e;
      const zufallI = k => hash(k, Math.floor(e.seed)) / 4294967296;
      switch (e.art) {
        case 'lilaflamme': {
          // Aufblitzen, dann eine Flammensäule, die langsam ausgeht
          const staerke = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
          g.fillStyle = `rgba(190,80,255,${0.35 * staerke})`; g.fillRect(x - 30, 0, 60, y);
          g.fillStyle = `rgba(240,190,255,${0.5 * staerke})`; g.fillRect(x - 10, 0, 20, y);
          if (t < 0.1) { g.fillStyle = `rgba(255,255,255,${0.8 * (1 - t / 0.1)})`; g.fillRect(x - 60, 0, 120, y); }
          for (let k = 0; k < 40; k++) {
            const p = (jetzt * (0.8 + zufallI(k) * 0.8) + zufallI(k + 50)) % 1;
            const fx = x + (zufallI(k + 100) - 0.5) * 50 * (1 - p * 0.5);
            const fy = y - p * (90 + zufallI(k + 150) * 60);
            g.fillStyle = `rgba(${200 + zufallI(k) * 55},${70 + p * 120},255,${staerke * (1 - p)})`;
            g.fillRect(Math.round(fx), Math.round(fy), 2 + (k % 2), 3 + (k % 3));
          }
          break;
        }
        case 'teleport': {
          const r = 22 * (1 - t);
          for (let k = 0; k < 16; k++) {
            const a = k / 16 * Math.PI * 2 + t * 6;
            rect(g, x + Math.cos(a) * r, y - 12 + Math.sin(a) * r * 0.5, 2, 2, k % 2 ? '#9ad8ff' : '#d890ff');
          }
          g.fillStyle = `rgba(170,220,255,${0.5 * (1 - t)})`; g.fillRect(x - 6, y - 60, 12, 60);
          g.fillStyle = `rgba(255,255,255,${0.6 * (1 - t)})`; g.fillRect(x - 2, y - 60, 4, 60);
          break;
        }
        case 'glanz':
        case 'goldsaeule': {
          const gold = e.art === 'goldsaeule';
          if (gold) { g.fillStyle = `rgba(255,210,80,${0.35 * (1 - t)})`; g.fillRect(x - 14, 0, 28, y); }
          for (let k = 0; k < (gold ? 30 : 14); k++) {
            const p = Math.min(1, t * (1 + zufallI(k)));
            const fx = x + (zufallI(k + 10) - 0.5) * (gold ? 40 : 28);
            const fy = y - 10 - p * (gold ? 120 : 40) * (0.5 + zufallI(k + 20));
            const a = 1 - p;
            rect(g, fx, fy, 1, 3, `rgba(255,230,120,${a})`); rect(g, fx - 1, fy + 1, 3, 1, `rgba(255,240,170,${a})`);
          }
          break;
        }
        case 'schritt':   // kleines Wölkchen unter den Füßen
          for (let k = 0; k < 3; k++) rect(g, x + (zufallI(k) - 0.5) * 8, y - 2 - t * 5 * zufallI(k + 3), 2, 2, `rgba(230,225,220,${0.55 * (1 - t)})`);
          break;
        case 'staub':
          for (let k = 0; k < 10; k++) {
            const dir = k < 5 ? -1 : 1, p = t;
            rect(g, x + dir * (4 + p * 18 * (0.5 + zufallI(k))), y - 2 - p * 6 * zufallI(k + 5), 3, 2, `rgba(230,236,255,${1 - p})`);
          }
          break;
        case 'konfetti': {
          const farben = ['#ff4a6a', '#ffd24a', '#4ad0ff', '#7aff7a', '#d890ff'];
          for (let k = 0; k < 50; k++) {
            const fx = x + (zufallI(k) - 0.5) * 200 + Math.sin(t * 8 + k) * 4;
            const fy = -10 + t * (y + 20) * (0.6 + zufallI(k + 60) * 0.6);
            g.globalAlpha = Math.min(1, (1 - t) * 3);
            rect(g, fx, fy, 2, 2, farben[k % farben.length]);
          }
          g.globalAlpha = 1;
          break;
        }
      }
    }
    g.restore();
  }
  // Position eines Objekts (per id) oder des Spielers für Effekte
  function effektBei(bei, art) {
    if (bei === 'spieler') return effekt(art, spieler.x, spieler.y);
    if (typeof bei === 'number') return effekt(art, bei * T + 8);
    const o = objekte.find(e => e.id === bei);
    if (o) effekt(art, o.px, o.py);
  }

  // Für Arenen und Titelbild: Himmel eines Themas bzw. fertige Kachelbilder, ohne das Gebiet zu wechseln
  function mitThema(name, fn) { const alt = def; def = Object.assign({}, alt, { thema: name }); try { return fn(); } finally { def = alt; } }
  function flockenSicher() {
    if (!sterne.length) for (let i = 0; i < 70; i++) { const h = hash(i, 3); sterne.push({ x: h % (VW * 2), y: (h >>> 10) % 120, p: (h >>> 20) % 100 / 15 }); }
    if (!flocken.length) for (let i = 0; i < 90; i++) flocken.push({ x: Math.random() * VW, y: Math.random() * VH, v: 8 + Math.random() * 22, s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6 });
  }
  const malThema = (g, name, kam, t) => { flockenSicher(); mitThema(name, () => malHimmel(g, kam, t)); };
  const malThemaVorne = (g, name, kam, t, dt = 0) => mitThema(name, () => {
    const th = thema(); for (const f of flocken) f.y = ((f.y + (th.flockeHoch ? -f.v * 0.6 : f.v) * dt) % VH + VH) % VH;
    malFlocken(g, kam); if (th.vorne && window.Kulisse) Kulisse.vorne[th.vorne](g, kam, t);
  });
  function objektBild(e, w, h) {   // Schnappschuss eines Objekts, z. B. für die Boss-Vorstellung
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.translate(w / 2 - Math.round(e.px), h - 3 - Math.round(e.py)); malObjekt(g, Object.assign({}, e, { blickJetzt: -1 })); return c;
  }
  function arenaBild(name, zeilen) {   // Kachelbild für eine feste Karte
    const alt = { karte, B, H, kachelBild };
    H = zeilen.length; B = Math.max(...zeilen.map(z => z.length)); karte = zeilen.map(z => z.padEnd(B, '.'));
    try { return mitThema(name, kachelnRendern); } finally { ({ karte, B, H, kachelBild } = alt); }
  }

  // Hintergrund für Titel-/Auswahl-Bildschirm
  function malKulisse(g, t) {
    if (!def) { def = { thema: 'nacht' }; }
    if (!sterne.length) {
      for (let i = 0; i < 70; i++) { const h = hash(i, 3); sterne.push({ x: h % (VW * 2), y: (h >>> 10) % 120, p: (h >>> 20) % 100 / 15 }); }
      for (let i = 0; i < 90; i++) flocken.push({ x: Math.random() * VW, y: Math.random() * VH, v: 8 + Math.random() * 22, s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6 });
    }
    zeit = t;
    const kam = t * 12;
    malHimmel(g, kam, t);
    rect(g, 0, 184, VW, 24, '#38231f');
    rect(g, 0, 182, VW, 4, '#eef4ff');
    for (let i = 0; i < 6; i++) malTanne(g, ((i * 80 - kam) % (VW + 80) + VW + 80) % (VW + 80) - 40, 184);
    for (const f of flocken) { f.y = (f.y + f.v / 60) % VH; }
    malFlocken(g, kam);
  }

  // Bildschirm-Position eines Ziels (für Sprechblasen etc.)
  function bildschirmPos(z) {
    if (z === spieler) return { x: spieler.x - kamX, y: spieler.y - (spieler.schlaeft ? 18 : 26) };
    if (z.liegtBis && !Spiel.flag(z.liegtBis)) return { x: z.px - kamX, y: z.py - 16 };
    const kopf = z.typ === 'boss' ? 84 : z.typ === 'turm' ? 80 : z.typ === 'schild' ? 26 : z.typ === 'camp' ? 36
      : z.typ === 'taste' ? 10 : z.typ === 'hund' ? 14 : z.typ === 'schloss' ? 30 : 28;
    return { x: z.px - kamX, y: z.py - kopf };
  }

  return {
    laden, update, mal, lpVerloren, malKulisse, malThema, malThemaVorne, arenaBild, objektBild, malFigurLebendig, malTanne, bildschirmPos, sichtbar, interagieren, effekt, effektBei, malEffekte,
    // Label über einem Objekt (null = keins anzeigen)
    label: e => (e.typ === 'camp' && (campGecleart(e) || Spiel.flag((DATA.raetsel[e.raetsel] || {}).flag))) ? null : e.label,
    spieler,
    get ziel() { return ziel; },
    get gebiet() { return def; },
    get gebietId() { return gebietId; },
    get kamX() { return kamX; },
    bodenPixel: tx => bodenZeile(tx) * T,
    kachel, istFest, setzeKachel, frei: (x, y) => !kollidiert(x, y),
    get breite() { return B; }, get hoehe() { return H; },
    setzePlattformen: liste => { dynPlattformen = liste || []; },
    get objekte() { return objekte; },
    zielName,
    VW, VH,
  };
})();
