// =====================================================================
//  SPRITES – baut Pixel-Grafiken aus Text-Vorlagen
//  Jede Zeile = 1 Pixelreihe, '.' = durchsichtig, Buchstabe = Farbe.
//  Der dunkle Umriss wird automatisch drumherum gezeichnet.
// =====================================================================
const Sprites = (() => {
  const UMRISS = '#150d1c';

  // Grundkörper Mensch (16×24), schaut nach rechts
  const MENSCH = [
    '................', // 0
    '................', // 1
    '.....hhhhhh.....', // 2
    '....hhhhhhhh....', // 3
    '....hhhhhhhh....', // 4
    '....hsssssss....', // 5
    '....hssseses....', // 6  Augen
    '....hsssssss....', // 7
    '.....sssssss....', // 8
    '......ssss......', // 9
    '....tttttttt....', // 10
    '...tttttttttt...', // 11
    '...tttttttttt...', // 12
    '...stttttttts...', // 13
    '...stttttttts...', // 14
    '...sTTTTTTTTs...', // 15
    '....pppppppp....', // 16
    '....pppppppp....', // 17
    '....ppp..ppp....', // 18
    '....ppp..ppp....', // 19
    '....ppp..ppp....', // 20
    '....bbb..bbbb...', // 21
    '....bbb..bbbb...', // 22
    '................', // 23
  ];

  // Beine ab Zeile 18 für Lauf-/Sprung-Animation
  const BEINE = {
    lauf1: ['...ppp...ppp....', '..ppp.....ppp...', '..ppp.....ppp...', '.bbb.......bbbb.', '.bbb.......bbbb.'],
    lauf2: ['.....pppppp.....', '......pppp......', '......pppp......', '......bbbbb.....', '......bbbbb.....'],
    sprung: ['....ppp..ppp....', '...ppp...ppp....', '..bbb....bbbb...', '................', '................'],
  };

  // Frisuren & Extras: ersetzen einzelne Zeilen des Grundkörpers
  const FRISUREN = {
    kurz: {},
    stachelig: { 1: '....h.h.h.h.....', 2: '....hhhhhhhh....' },
    lang: {
      5: '...hhsssssss....', 6: '...hhssseses....', 7: '...hhsssssss....',
      8: '...hhsssssss....', 9: '...hh.ssss......', 10: '...htttttttt....',
    },
    // Haare bis über die Schultern (nach 'lang' verwenden)
    sehrlang: { 11: '___h____________', 12: '___h____________' },
    ohren: { 1: '....aa....aa....' },
    // '_' = darunterliegendes Pixel behalten (Overlay)
    headset: { 3: '___j____________', 4: '___j____________', 5: '___j____________', 7: '__________jj____' },
    muetze: { 0: '.......aa.......', 1: '.....aaaaaa.....', 2: '....aaaaaaaa....', 3: '....aaaaaaaa....' },
    kappe: { 1: '.....aaaaaa.....', 2: '....aaaaaaaa....', 3: '....aaaaaaaaaa..' },          // Schirm vorne
    kappe_hinten: { 1: '.....aaaaaa.....', 2: '....aaaaaaaa....', 3: '..aaaaaaaaaa....' },   // Schirm hinten
    stirnband: { 3: '....aaaaaaaa....' },
    brille: { 6: '_______gLgLg____' },   // Gestell g, Gläser L
    bart: { 7: '....hsssvvvv....', 8: '.....svvvvvv....' },
    print: { 11: '______xyx_______', 12: '_____yxxxy______', 13: '______xyx_______' },  // bunter Shirt-Aufdruck
    kaffee: { 12: '_____________oo_', 13: '_____________qq_', 14: '_____________qq_' },  // Becher in der Hand
    schlaksig: {
      10: '.....tttttt.....', 11: '....tttttttt....', 12: '....tttttttt....',
      13: '....stttttts....', 14: '....stttttts....', 15: '....sTTTTTTs....',
      16: '.....pppppp.....', 17: '.....pppppp.....',
    },
    karo: {   // Holzfäller-Karo (nach 'schlaksig' verwenden)
      10: '.....tktktk.....', 11: '....kkkkkkkk....', 12: '....tktktktk....',
      13: '....sktktkts....', 14: '....skkkkkks....',
    },
    latzhose: {
      10: '_____l____l_____', 11: '_____l____l_____',
      12: '_____llllll_____', 13: '_____llllll_____', 14: '_____llllll_____', 15: '____llllllll____',
    },
    baby: {   // Baby im Bärenanzug auf dem Arm
      9: '__________u___u_', 10: '__________uuuuu_', 11: '__________ueseu_', 12: '__________usssu_',
      13: '_________uuuuuu_', 14: '_________uuuuuu_', 15: '__________uuuu__',
    },
    weihnachtsmuetze: { 0: '..........ww....', 1: '.......rrrww....', 2: '.....rrrrrr.....', 3: '....wwwwwwww....' },
    antenne: { 0: '.......nn.......' },
    // Felix: wilde schwarze Haare, Pony über den Augen, ein lila glühendes Auge (i)
    felix: {
      0: '.....h..h.h.....', 1: '....hhhhhhhh....', 2: '...hhhhhhhhhh...', 3: '...hhhhhhhhhh...',
      4: '...hhhhhhhhhh...', 5: '....hhhhhhhh....', 6: '....hhhhhsis....', 7: '....hhssssss....',
      8: '.....hssssss....',
    },
    mantel: { 10: '....tttsstt.....', 11: '...ttttsstttt...' },   // offener Kragen
  };

  // Minion (Elfen-Mütze), schaut nach rechts
  const MINION = [
    '................',
    '................',
    '................',
    '.........ww.....',
    '........rr......',
    '.......rrr......',
    '......rrrr......',
    '.....rrrrr......',
    '...wwwwwwwww....',
    '...cccccccc.....',
    '...ccccecce.....', // 10 Augen
    '...cccccccc.....',
    '...ccccmmmc.....',
    '....cccccc......',
    '...tttttttt.....',
    '..cttttttttc....',
    '..cttttttttc....',
    '...tttttttt.....',
    '...pppppppp.....',
    '...pp....pp.....',
    '...pp....pp.....',
    '..bbb...bbb.....',
    '..bbb...bbb.....',
    '................',
  ];
  const MINION_BEINE = ['....pp..pp......', '....pp..pp......', '...bbb.bbb......', '...bbb.bbb......'];

  function leinwand(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function dunkler(hex, f = 0.7) {
    const n = parseInt(hex.slice(1), 16);
    const k = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
    return '#' + k((n >> 16) & 255) + k((n >> 8) & 255) + k(n & 255);
  }

  // Zeichnet Text-Vorlage → Canvas (mit 1px Rand für den Umriss)
  function zeichne(rows, pal, umriss = true) {
    const w = Math.max(...rows.map(r => r.length)), h = rows.length;
    const W = w + 2, H = h + 2;
    const c = leinwand(W, H), g = c.getContext('2d');
    const voll = new Uint8Array(W * H);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x] || '.';
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x + 1, y + 1, 1, 1);
        voll[(y + 1) * W + x + 1] = 1;
      }
    }
    if (umriss) {
      g.fillStyle = UMRISS;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (voll[y * W + x]) continue;
          const n = (x > 0 && voll[y * W + x - 1]) || (x < W - 1 && voll[y * W + x + 1]) ||
                    (y > 0 && voll[(y - 1) * W + x]) || (y < H - 1 && voll[(y + 1) * W + x]);
          if (n) g.fillRect(x, y, 1, 1);
        }
      }
    }
    return c;
  }

  function spiegeln(c) {
    const m = leinwand(c.width, c.height), g = m.getContext('2d');
    g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0);
    return m;
  }
  const paar = c => ({ r: c, l: spiegeln(c) });

  function mitFrisur(basis, frisur) {
    const rows = basis.slice();
    for (const f of frisur || []) {
      const o = FRISUREN[f];
      if (!o) { console.warn('Unbekannte Frisur:', f); continue; }
      for (const k in o) {
        const alt = rows[+k] || '';
        rows[+k] = [...o[k]].map((ch, i) => ch === '_' ? (alt[i] || '.') : ch).join('');
      }
    }
    return rows;
  }
  function mitBeinen(rows, beine, start) {
    const r = rows.slice();
    beine.forEach((z, i) => { r[start + i] = z; });
    return r;
  }
  function blinzeln(rows, zeile) {
    const r = rows.slice();
    r[zeile] = r[zeile].replace(/e/g, 'z');
    return r;
  }

  // Grau-blaue Palette für die „(Bot)“-Version der eigenen Figur
  function botPalette(pal) {
    const o = {};
    for (const k in pal) {
      const v = pal[k];
      if (!v || v[0] !== '#') { o[k] = v; continue; }
      const n = parseInt(v.slice(1), 16);
      const l = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
      const k2 = x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
      o[k] = '#' + k2(l * 0.85) + k2(l * 0.92) + k2(l + 25);
    }
    o.e = '#ff3a3a';
    o.n = '#ff5a5a';
    return o;
  }

  const cache = {};

  // Liefert alle Animations-Frames einer Figur: { idle, blink, lauf1, lauf2, sprung } je { r, l }
  function figur(key, def, bot = false) {
    const ck = key + (bot ? '_bot' : '');
    if (cache[ck]) return cache[ck];
    let pal = Object.assign({
      r: '#d02a2a', w: '#f4f4f4', g: '#16161c', n: '#7fd6ff', j: '#9a9aaa', k: '#1c1a20',
      q: '#f4f0e8', o: '#6a4028', i: '#e07aff', L: '#bcd4ec', x: '#a050c8', y: '#e8c84a', l: '#5a80b4', u: '#cbb79c',
    }, def.farben || {});
    pal.T = dunkler(pal.t || '#888888', 0.72);
    if (!pal.v) pal.v = dunkler(pal.h || '#555555', 0.85);
    pal.z = dunkler(pal.s || pal.c || '#cccccc', 0.78);
    let frisur = def.frisur || [];
    if (bot) { pal = botPalette(pal); frisur = frisur.concat(['antenne']); }

    let frames;
    if (def.vorlage === 'minion') {
      const b = MINION;
      frames = { idle: b, blink: blinzeln(b, 10), lauf1: mitBeinen(b, MINION_BEINE, 19), lauf2: b, sprung: mitBeinen(b, MINION_BEINE, 19) };
    } else {
      const b = mitFrisur(MENSCH, frisur);
      frames = {
        idle: b, blink: blinzeln(b, 6),
        lauf1: mitBeinen(b, BEINE.lauf1, 18), lauf2: mitBeinen(b, BEINE.lauf2, 18), sprung: mitBeinen(b, BEINE.sprung, 18),
      };
    }
    const out = {};
    for (const k in frames) out[k] = paar(zeichne(frames[k], pal));
    return (cache[ck] = out);
  }

  // Kleines Pixelbild aus Muster (Icons, Turm-Ornamente ...)
  function muster(key, rows, pal, umriss = true) {
    const ck = 'm_' + key;
    if (!cache[ck]) cache[ck] = zeichne(rows, pal, umriss);
    return cache[ck];
  }

  function icon(id) {
    const d = DATA.items[id];
    if (!d) return null;
    return muster('icon_' + id, d.icon, d.farben);
  }

  return { figur, muster, icon, dunkler, zeichne };
})();
