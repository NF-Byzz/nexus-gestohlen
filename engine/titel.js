// =====================================================================
//  TITELBILD – Logo, Verfolgungsjagd, Menü, Arcade-Auswahl, Trophäen
//  Das „X“ im Logo ist der Nexus. Der wird regelmäßig gestohlen (klar).
// =====================================================================
const Titel = (() => {
  const VW = 384, VH = 208, B = 176;
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const def = id => DATA.figuren[id] || DATA.npcs[id];
  let t = 0, seite = 'haupt', sel = 0, dt0 = 0, tippIdx = 0, stand = {}, standT = 0, zielModus = null;
  const THEMA = { k1: 'dorf', k2: 'eisen', k3: 'party' };
  const DIEB = { name: 'Dieb', vorlage: 'minion', farben: { c: '#6abf3a', e: '#ffe04a', m: '#1a3a10', t: '#4a8f2a', p: '#3a6a22', b: '#2a1a1a', r: '#d02a2a', w: '#ffffff' } };

  // ---------- Logo ----------
  const Z = {
    N: ['11001', '11101', '11101', '11111', '10111', '10111', '10011'], E: ['11111', '11000', '11110', '11110', '11000', '11000', '11111'], U: ['11011', '11011', '11011', '11011', '11011', '11111', '01110'],
    S: ['01111', '11000', '11000', '01110', '00011', '00011', '11110'], G: ['01111', '11000', '11000', '11011', '11011', '11011', '01111'], T: ['11111', '11111', '00100', '00100', '00100', '00100', '00100'],
    O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'], H: ['11011', '11011', '11111', '11111', '11011', '11011', '11011'], L: ['11000', '11000', '11000', '11000', '11000', '11111', '11111'], X: null,
  };
  const cache = {};
  function wort(str, p, oben, unten) {   // p = Pixel pro Punkt
    const key = str + p + oben; if (cache[key]) return cache[key];
    const c = document.createElement('canvas'), bw = 5 * p, ab = p + 1; c.width = str.length * (bw + ab) + 6; c.height = 7 * p + 12; const g = c.getContext('2d');
    const mix = (a, b, q) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), C = h(b); return `rgb(${A.map((v, i) => Math.round(v + (C[i] - v) * q)).join(',')})`; };
    const jede = fn => [...str].forEach((ch, i) => { const m = Z[ch]; if (m) m.forEach((z, y) => [...z].forEach((q, x) => { if (q === '1') fn(3 + i * (bw + ab) + x * p, 5 + y * p, m, x, y); })); });
    jede((x, y) => r(g, x - 2, y - 2, p + 4, p + 6, '#1a0a22')); jede((x, y) => r(g, x, y + 2, p, p, '#6a2a1a'));
    jede((x, y, m, i, j) => { for (let k = 0; k < p; k++) r(g, x, y + k, p, 1, mix(oben, unten, (j * p + k) / (7 * p))); if (!(m[j] || '')[i - 1] || m[j][i - 1] === '0') r(g, x, y, 1, p, 'rgba(255,255,255,.45)'); });
    jede((x, y, m, i, j) => { if (j && m[j - 1][i] === '1') return; if (j > 3) return; const h = Math.max(2, Math.round(p * 0.6)); r(g, x, y - 1, p, h, '#ffffff'); if ((x * 7 + y) % 3 === 0) r(g, x + 1, y + h - 1, Math.max(1, p - 3), 2, '#ffffff'); r(g, x, y + h - 2, p, 1, '#cfe0ff'); });   // Schneehaube
    return (cache[key] = c);
  }
  function kristall(g, x, y, gr, dreh = 1) {
    const h = Math.round(35 * gr), w0 = 13 * gr * dreh, farben = ['#e8fbff', '#9ae4ff', '#5ad0ff', '#2a8ae0', '#1a5ab8'];
    const rg = g.createRadialGradient(x, y, 2, x, y, 34 * gr); rg.addColorStop(0, 'rgba(110,220,255,.5)'); rg.addColorStop(1, 'rgba(110,220,255,0)'); g.fillStyle = rg; g.fillRect(x - 36, y - 36, 72, 72);
    for (let i = -1; i <= h; i++) { const q = i / h, w = Math.max(1, w0 * (q < 0.38 ? q / 0.38 : (1 - q) / 0.62)); r(g, x - w - 1.5, y - h / 2 + i, w * 2 + 3, 1, '#0c1c40'); }
    for (let i = 0; i < h; i++) { const q = i / h, w = Math.max(1, w0 * (q < 0.38 ? q / 0.38 : (1 - q) / 0.62)); r(g, x - w, y - h / 2 + i, w * 2, 1, farben[Math.min(4, Math.floor(q * 5))]); r(g, x - w, y - h / 2 + i, w * 0.7, 1, 'rgba(255,255,255,.35)'); r(g, x + w * 0.4, y - h / 2 + i, w * 0.6, 1, 'rgba(10,40,110,.25)'); }
  }
  function arm(g, x, y) {   // Grinch-Arm von oben
    r(g, x - 7, -4, 14, y - 10, '#1a0a22'); r(g, x - 6, -4, 12, y - 12, '#c02a2a'); r(g, x - 3, -4, 3, y - 12, '#e04a42'); r(g, x - 9, y - 17, 18, 7, '#1a0a22'); r(g, x - 8, y - 16, 16, 5, '#f4f4f4');
    r(g, x - 9, y - 11, 18, 9, '#1a0a22'); r(g, x - 8, y - 10, 16, 7, '#6abf3a'); for (const d of [-9, -3, 3, 8]) { r(g, x + d - 2, y - 5, 5, 11, '#1a0a22'); r(g, x + d - 1, y - 4, 3, 9, '#7ad04a'); }
  }
  function logo(g) {
    const a = wort('NEXUS', 5, '#fff0a8', '#f08a1a'), b = wort('GESTOHLEN', 3, '#ffb0a0', '#d02a3a'), x = Math.round(192 - a.width / 2) + 2, wob = Math.round(Math.sin(t * 1.6) * 1.5), y = 3 + wob;
    g.drawImage(a, x, y); g.drawImage(b, Math.round(192 - b.width / 2) + 2, y + 43);
    // Der Nexus im Logo: 0–14 s da, dann geklaut, dann plumpst er zurück
    const z = t % 24, kx = x + 3 + 2 * 31 + 12, ky = y + 24;
    if (z < 14 || z > 22.5) { const p = z > 22.5 ? Math.min(1, (z - 22.5) / 0.45) : 1, fall = (1 - p * p) * -80, huepf = z > 22.95 ? Math.abs(Math.sin((z - 22.95) * 7)) * 7 * Math.max(0, 1 - (z - 22.95)) : 0; kristall(g, kx, ky + fall - huepf, 1, 0.82 + Math.sin(t * 2) * 0.18); }
    else if (z < 17) { const p = z - 14, ay = p < 0.8 ? -20 + (ky + 2) * (p / 0.8) + 10 * p : p < 1.2 ? ky - 8 : ky - 8 - (p - 1.2) * 90; kristall(g, kx + (p > 0.8 && p < 1.2 ? Math.sin(p * 60) * 1.5 : 0), p < 1.2 ? ky : ky - (p - 1.2) * 90, 1, 0.9); arm(g, kx, ay); }
    else for (let i = 0; i < 4; i++) { const w = t * 3 + i * 1.57; r(g, kx + Math.cos(w) * 9, ky + Math.sin(w) * 13, 2, 2, 'rgba(120,220,255,.6)'); }
    for (let i = 0; i < 5; i++) { const q = (t * 0.7 + i * 0.2) % 1; if (q < 0.25) { const sx = x + ((i * 53 + Math.floor(t * 0.7 + i * 0.2) * 37) % 150), sy = y + 8 + (i * 17) % 50; r(g, sx - 2, sy, 5, 1, '#ffffff'); r(g, sx, sy - 2, 1, 5, '#ffffff'); } }
  }

  // ---------- Szene vor dem Menü ----------
  const LAUF = ['lauf1', 'idle', 'lauf2', 'idle'];
  function figur(g, id, x, y, blick, art, ph = 0) {
    if (x < -30 || x > VW + 30) return; const d = id === 'dieb' ? DIEB : def(id), fr = Sprites.figur(id === 'dieb' ? 'titel_dieb' : id, d);
    const f = art === 'lauf' ? LAUF[Math.floor(t * 11 + ph) % 4] : art === 'sprung' ? 'sprung' : (t + ph) % 3 < 0.12 ? 'blink' : 'idle';
    Welt.malFigurLebendig(g, fr, x, y, blick, f, { atem: art === 'lauf' ? (f === 'idle' ? -1 : 0) : Math.sin(t * 2.6 + ph) > 0.3 ? 1 : 0 });
  }
  function blase(g, x, y, text) { g.font = 'bold 8px monospace'; const w = Math.ceil(g.measureText(text).width) + 7; r(g, x - w / 2 - 1, y - 12, w + 2, 13, '#1a0a22'); r(g, x - w / 2, y - 11, w, 11, '#fff8e8'); r(g, x - 2, y, 4, 2, '#fff8e8'); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1a1020'; g.fillText(text, x, y - 2.5); }
  function szene(g) {
    const z = t % 34, sprung = (x, a, b) => (x > a && x < b ? -Math.sin((x - a) / (b - a) * Math.PI) * 20 : 0);
    if (z < 11) {   // Jagd nach rechts: der Dieb hat den Nexus
      const x = -20 + z * 62, dy = sprung(x, 150, 200);
      figur(g, 'dieb', x, B + dy, 1, dy ? 'sprung' : 'lauf'); kristall(g, x + 1, B + dy - 32 + Math.sin(t * 9), 0.42, 1); if (z > 1.5 && z < 4) blase(g, x, B - 44, 'HEHE');
      ['david', 'marian', 'patze'].forEach((id, i) => { const hx = x - 58 - i * 27, hy = sprung(hx, 150 + i * 4, 200 + i * 4); if (id === 'marian') { const j = Sprites.figur('julia', def('julia')).idle.r; figur(g, id, hx, B + hy, 1, hy ? 'sprung' : 'lauf', i); g.save(); g.translate(Math.round(hx), Math.round(B + hy - 28)); g.rotate(-Math.PI / 2); g.drawImage(j, -9, -13); g.restore(); if (Math.floor(t * 1.5) % 2) blase(g, hx + 14, B - 42, 'z Z'); } else figur(g, id, hx, B + hy, 1, hy ? 'sprung' : 'lauf', i); });
      for (let i = 0; i < 3; i++) { const q = (z * 0.9 + i / 3) % 1, bx = x - 62 + q * 62, by = B - 16 - Math.sin(q * Math.PI) * 26; if (z > 1) { r(g, bx - 2, by - 2, 5, 5, '#1a0a22'); r(g, bx - 1, by - 1, 3, 3, '#ffffff'); } }
    } else if (z < 19) {   // Timo läuft in die falsche Richtung
      const x = 404 - (z - 11.5) * 58; figur(g, 'timo', x, B, -1, 'lauf'); if (x < 330 && x > 60) blase(g, x, B - 28, x > 200 ? 'Ist das hier Mid?' : 'Wartet auf mich!');
    } else if (z < 28) {   // Der Dieb kommt zurück, Felix schaut zu
      const x = 404 - (z - 19) * 66, fx = Math.min(300, 420 - (z - 19) * 60) + Math.max(0, z - 26.4) * 90; figur(g, 'felix', fx, B, z > 26.4 ? 1 : -1, z > 26.4 || fx > 300 ? 'lauf' : 'idle'); if (z > 21.5 && z < 26) blase(g, fx, B - 28, z < 24 ? '?' : 'Mid diff.');
      figur(g, 'dieb', x - 60, B, -1, 'lauf'); kristall(g, x - 60, B - 32 + Math.sin(t * 9), 0.42, 1); figur(g, 'nele', x, B, -1, 'lauf', 2); if (x > 40 && x < 320) blase(g, x, B - 28, 'Tilda, ALL IN!');
    } else { const x = -20 + (z - 28) * 70; figur(g, 'julia', x, B, 1, 'lauf'); if (x > 30 && x < 330) blase(g, x, B - 28, 'Hab verschlafen!'); }
  }
  let boden = {};
  function malWelt(g) {
    g.imageSmoothingEnabled = false; const th = THEMA[Spiel.kapitel] || 'dorf', kam = t * 9; Welt.malThema(g, th, kam, t);
    if (!boden[th]) boden[th] = Welt.arenaBild(th, ['', '', '', '', '', '', '', '', '', '', '', '#'.repeat(24), '='.repeat(24)]);
    const v = Math.round(t * 40) % VW; g.drawImage(boden[th], -v, 0); g.drawImage(boden[th], VW - v, 0);
    if (Spiel.szene === 'titel') { if (seite === 'haupt') szene(g); }
    Welt.malThemaVorne(g, th, kam, t, 1 / 60);
    if (Spiel.szene !== 'titel' || seite !== 'haupt') { r(g, 0, 0, VW, VH, 'rgba(8,5,20,.58)'); if (Spiel.szene !== 'titel' || seite !== 'ziel') return; }
    logo(g);
  }

  // ---------- Menü ----------
  const REGLER = ['Musik', 'Effekte'];
  function optionen() {
    const k = Spiel.kapitelDef(), start = !k.bereit ? [] : Spiel.hatSpielstand() ? ['Weiter spielen', 'Neues Spiel'] : ['Neues Spiel'];
    return ['Kapitel', ...start, 'Schneeballschlacht', 'Arcade', 'Trophäen', ...REGLER];
  }
  const ARCADE = ['rush', 'feet', 'smite', 'leiter'];
  function kapitelWechseln(d) { const K = DATA.kapitel, i = (K.findIndex(k => k.id === Spiel.kapitel) + d + K.length) % K.length; Spiel.kapitel = K[i].id; try { localStorage.setItem('nexusGestohlen_kapitel', K[i].id); } catch (e) { /* egal */ } standT = 0; Sound.sfx('klick'); }
  function zu(s) { seite = s; sel = 0; Sound.sfx('klick'); }
  function modusStart(m) { if (m === 'leiter') { Schneeball.start(); Schneeball.leiterWahl(); return; } zielModus = m; Spiel.kapitel = 'k1'; UI.auswahlStart(); Spiel.szene = 'auswahl'; }
  function waehle(o) {
    Sound.sfx('klick'); zielModus = null;
    if (o === 'Kapitel') { sel = 1; return; }
    if (o === 'Weiter spielen') return Spiel.weiterSpielen();
    if (o === 'Neues Spiel') { UI.auswahlStart(); Spiel.szene = 'auswahl'; return; }
    if (o === 'Schneeballschlacht') return Schneeball.start();
    if (o === 'Arcade') return zu('arcade'); if (o === 'Trophäen') return zu('pokale');
  }
  function update(dt) {
    UI.update(dt); if ((dt0 += dt) > 6) { dt0 = 0; tippIdx = (tippIdx + 1) % DATA.texte.tipps.length; }
    if ((standT -= dt) <= 0) { standT = 2; for (const k of DATA.kapitel) stand[k.id] = Rekorde.spielstand(k.id); }
    const P = Input.pressed, hoch = P('up'), runter = P('down'), E = P('act'), zurueck = P('pause');
    if (seite === 'ziel') { if (E) { const z = Arcade.ziel; seite = 'haupt'; modusStart(z.modus); } else if (zurueck || runter) { seite = 'haupt'; sel = 0; } return; }
    if (seite === 'pokale') { if (E || zurueck) zu('haupt'); return; }
    if (seite === 'arcade') {
      if (hoch || P('left')) { sel = (sel + 3) % 4; Sound.sfx('klick'); } if (runter || P('right')) { sel = (sel + 1) % 4; Sound.sfx('klick'); }
      if (P('ability')) { const b = Rekorde.bestwert(ARCADE[sel]); if (b) Arcade.teilen(ARCADE[sel], b.wert, b.figur); else { UI.toast('Erst spielen, dann angeben.', '#ff9a9a'); Sound.sfx('daneben'); } }
      if (zurueck) return zu('haupt'); if (E) modusStart(ARCADE[sel]); return;
    }
    const O = optionen(); if (sel >= O.length) sel = 0;
    const o = O[sel], d = P('right') ? 1 : P('left') ? -1 : 0;
    if (o === 'Kapitel' && d) return kapitelWechseln(d);
    if (REGLER.includes(o) && d) { const a = o === 'Musik' ? 'musik' : 'effekte'; Sound.setzeStufe(a, Sound.stufen[a] + d); return Sound.sfx('klick'); }
    if (hoch || (!REGLER.includes(o) && d < 0)) { sel = (sel + O.length - 1) % O.length; Sound.sfx('klick'); } else if (runter || P('jump') || (!REGLER.includes(o) && d > 0)) { sel = (sel + 1) % O.length; Sound.sfx('klick'); }
    if (E) waehle(o);
  }

  // ---------- Maus und Finger ----------
  let felder = [];   // [x, y, b, h, Funktion] – wird beim Zeichnen gefüllt
  const feld = (x, y, w, h, f) => felder.push([x, y, w, h, f]);
  window.addEventListener('pointerdown', e => {
    if (Spiel.szene !== 'titel' || e.target.id !== 'spiel') return; const q = window.devicePixelRatio || 1, h = UI.h, x = (e.clientX * q - h.X(0)) / h.S, y = (e.clientY * q - h.Y(0)) / h.S;
    const z = felder.find(a => x >= a[0] && x <= a[0] + a[2] && y >= a[1] && y <= a[1] + a[3]); if (z) z[4](x);
  });

  // ---------- Zeichnen (scharfe Schrift) ----------
  const spielzeit = s => { const m = Math.floor((s || 0) / 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
  function karte() {
    const h = UI.h, k = Spiel.kapitelDef(), s = stand[k.id], x = 206, y = 75; h.panel(x, y, 166, 60, '#6a5a9a', 'rgba(18,10,34,.84)');
    h.text(k.titel, x + 6, y + 5, Math.min(7.5, 7.5 * 152 / h.breite(k.titel, 7.5)), h.GOLD); h.text(k.untertitel, x + 6, y + 15, 5.2, '#d8d0f0', 'left', false);
    if (!s || !DATA.figuren[s.figur]) { h.text('Noch nicht gespielt', x + 6, y + 30, 6, '#b8e0ff', 'left', false); h.umbrechen(DATA.titelText[k.id] || '', 152, 5).slice(0, 2).forEach((z, i) => h.text(z, x + 6, y + 40 + i * 7, 5, '#a89ac8', 'left', false)); return; }
    const im = Sprites.figur(s.figur, def(s.figur)).idle.r, pre = { k1: /^q/, k2: /^k2/, k3: /^k3/ }[k.id], Q = Object.keys(DATA.quests).filter(q => pre.test(q)), fertig = Q.filter(q => s.quests && s.quests[q] && s.quests[q].fertig).length;
    const F = Object.keys(DATA.funde).filter(q => (DATA.funde[q].kapitel || 'k3') === k.id), gef = F.filter(q => s.flags && s.flags['fund_' + q]).length; h.bild(im, 0, 0, im.width, im.height, x + 5, y + 24, 22, 32);
    h.text(def(s.figur).name + ' · ' + spielzeit(s.stats && s.stats.spielzeit), x + 32, y + 26, 5.8, '#ffffff', 'left', false);
    const balken = (yy, name, a, b, c) => { h.text(name, x + 32, yy, 4.8, '#cfc6e8', 'left', false); h.text(a + '/' + b, x + 160, yy, 4.8, '#ffffff', 'right', false); h.M.fillStyle = 'rgba(255,255,255,.15)'; h.M.fillRect(h.X(x + 78), h.Y(yy + 0.8), 58 * h.S, 3.4 * h.S); h.M.fillStyle = c; h.M.fillRect(h.X(x + 78), h.Y(yy + 0.8), 58 * h.S * a / b, 3.4 * h.S); };
    balken(y + 37, 'Quests', fertig, Q.length, '#9aff9a'); balken(y + 46, 'Easter Eggs', gef, F.length, '#ffb4f0');
  }
  function zeile(o, i, y) {
    const h = UI.h, a = i === sel, x = 18; if (a) { h.M.fillStyle = 'rgba(255,210,74,.16)'; h.M.fillRect(h.X(13), h.Y(y - 1.3), 172 * h.S, 9 * h.S); }
    const name = o === 'Kapitel' ? Spiel.kapitelDef().titel.replace(/:.*/, '') + ' wählen' : o === 'Trophäen' ? 'Trophäen  ' + Rekorde.anzahl() + '/' + Rekorde.gesamt() : o === 'Schneeballschlacht' ? 'Schneeballschlacht' : o;
    h.text((a ? '▸ ' : '  ') + name, x, y, 7, a ? h.GOLD : '#e4dcf8'); if (o === 'Schneeballschlacht') h.text('1–4 Spieler', 181, y + 1, 4.8, '#9aff9a', 'right', false); if (o === 'Kapitel') h.text('◂ ▸', 181, y, 6.5, a ? h.GOLD : '#8a7ab0', 'right', false); if (o === 'Arcade') h.text('Bestwerte', 181, y + 1, 4.8, '#8ad4ff', 'right', false);
    if (REGLER.includes(o)) { const w = Sound.stufen[o === 'Musik' ? 'musik' : 'effekte']; for (let q = 0; q < 10; q++) { h.M.fillStyle = q < w ? (a ? h.GOLD : '#b8a8e0') : 'rgba(255,255,255,.16)'; h.M.fillRect(h.X(112 + q * 6.4), h.Y(y + 1), 5 * h.S, 4.6 * h.S); } }
    feld(13, y - 1.5, 172, 9, xx => { sel = i; if (o === 'Kapitel') kapitelWechseln(xx < 90 ? -1 : 1); else if (REGLER.includes(o)) { if (xx > 106) Sound.setzeStufe(o === 'Musik' ? 'musik' : 'effekte', Math.max(0, Math.min(10, Math.ceil((xx - 112) / 6.4)))); Sound.sfx('klick'); } else waehle(o); });
  }
  function mal() {
    const h = UI.h; felder = []; if (seite === 'arcade') return malArcade(); if (seite === 'pokale') return malPokale(); if (seite === 'ziel') return malZiel();
    const O = optionen(); h.panel(10, 75, 178, O.length * 9 + 4, '#6a5a9a', 'rgba(18,10,34,.84)'); O.forEach((o, i) => zeile(o, i, 78.4 + i * 9)); karte();
    h.text(DATA.texte.tipps[tippIdx], 192, 184, Math.min(6, 6 * 366 / h.breite(DATA.texte.tipps[tippIdx], 6)), '#b8e0ff', 'center');
    h.text('W/S wählen · E bestätigen · M Ton ' + (Sound.an ? 'aus' : 'an') + (Input.pads.length ? ' · Controller erkannt' : ''), 192, 193, 4.8, 'rgba(255,255,255,.65)', 'center', false); h.text(DATA.texte.hinweis, 192, 201, 4.2, 'rgba(255,255,255,.45)', 'center', false);
  }
  function malArcade() {
    const h = UI.h; h.text('ARCADE', 192, 8, 15, h.GOLD, 'center'); h.text('Gegen die Uhr, gegen Marian, gegen deine Freunde.', 192, 26, 6, '#d8d0f0', 'center', false);
    ARCADE.forEach((m, i) => {
      const M = DATA.arcade.modi[m], a = i === sel, y = 38 + i * 36, b = Rekorde.bestwert(m); h.panel(30, y, 324, 32, a ? h.GOLD : '#5a4a7a', a ? 'rgba(56,36,92,.96)' : 'rgba(20,12,34,.88)'); feld(30, y, 324, 32, () => { if (sel === i) modusStart(m); else { sel = i; Sound.sfx('klick'); } });
      const bild = { rush: 'felix', feet: 'marian', smite: 'david', leiter: 'patze' }[m]; Regie.malBild(bild, 36, y + 3, 26, 26); h.text(M.name, 70, y + 4, 8, a ? h.GOLD : '#ffffff'); h.umbrechen(M.info, 190, 4.8).slice(0, 3).forEach((z, k) => h.text(z, 70, y + 13.5 + k * 5.8, 4.8, '#cfc6e8', 'left', false));
      h.text('BESTWERT', 346, y + 4, 4.4, '#8a7ab0', 'right', false); h.text(b ? Arcade.format(m, b.wert) : '–', 346, y + 10.5, 7.5, b ? '#9aff9a' : '#5a4a7a', 'right'); if (b) h.text('mit ' + def(b.figur).name, 346, y + 21, 4.8, '#cfc6e8', 'right', false);
    });
    h.text('E: spielen  ·  Q: Bestwert als Herausforderung kopieren  ·  Esc: zurück', 192, 190, 5.6, 'rgba(255,255,255,.75)', 'center', false); feld(0, 186, 384, 20, () => zu('haupt'));
  }
  function malPokale() {
    const h = UI.h, T = DATA.arcade.trophaeen, ids = Object.keys(T); h.text('TROPHÄEN', 192, 6, 14, h.GOLD, 'center'); h.text(Rekorde.anzahl() + ' von ' + ids.length, 192, 22.5, 6, '#ffffff', 'center', false);
    ids.forEach((id, i) => {
      const x = 8 + (i % 3) * 124, y = 32 + Math.floor(i / 3) * 22, da = Rekorde.hat(id), M = h.M, f = (a, b, w, q, c) => { M.fillStyle = c; M.fillRect(h.X(x + a), h.Y(y + b), w * h.S, q * h.S); }; h.panel(x, y, 120, 20, da ? h.GOLD : '#4a3c68', da ? 'rgba(66,44,24,.95)' : 'rgba(20,12,34,.88)');
      const c = da ? '#ffd24a' : '#4a3c68', d = da ? '#c8901a' : '#382c52'; f(5, 4, 9, 6, c); f(3, 5, 2, 3, d); f(14, 5, 2, 3, d); f(6, 10, 7, 1.5, c); f(8.5, 11.5, 2, 3, d); f(6, 14.5, 7, 2, c); if (da) f(6.5, 5, 1.5, 4, '#fff4c0');
      h.text(T[id].name, x + 20, y + 3, Math.min(5.6, 5.6 * 97 / h.breite(T[id].name, 5.6)), da ? '#ffffff' : '#9a8cc0', 'left', false); h.umbrechen(T[id].text, 97, 4.1).slice(0, 2).forEach((z, k) => h.text(z, x + 20, y + 10 + k * 4.6, 4.1, da ? '#e8d8b0' : '#7a6ca0', 'left', false));
    });
    h.text('E / Esc: zurück', 192, 194, 5.6, 'rgba(255,255,255,.75)', 'center', false); feld(0, 0, 384, 208, () => zu('haupt'));
  }
  function malZiel() {
    const h = UI.h, z = Arcade.ziel, M = DATA.arcade.modi[z.modus], d = def(z.figur), im = Sprites.figur(z.figur, d)[Math.floor(t * 5) % 2 ? 'lauf1' : 'lauf2'].r;
    h.panel(62, 84, 260, 94, h.GOLD, 'rgba(40,20,64,.96)'); h.bild(im, 0, 0, im.width, im.height, 74, 104 - Math.abs(Math.sin(t * 5)) * 5, 42, 61);
    h.text('DU WURDEST HERAUSGEFORDERT!', 192, 91, 9, Math.floor(t * 3) % 2 ? h.GOLD : '#ffffff', 'center'); h.text(M.name, 128, 109, 9, '#ffffff'); h.text('Mit ' + d.name + ' vorgelegt:', 128, 123, 5.6, '#cfc6e8', 'left', false); h.text(Arcade.format(z.modus, z.wert), 128, 131, 13, '#9aff9a');
    h.text('▸ E: Annehmen ◂', 170, 152, 8, h.GOLD, 'left'); h.text('Esc: kneifen', 170, 165, 5.6, '#a89ac8', 'left', false); feld(62, 84, 260, 94, () => { seite = 'haupt'; modusStart(z.modus); });
  }

  function init() {
    try { const k = localStorage.getItem('nexusGestohlen_kapitel'); if (DATA.kapitel.some(q => q.id === k)) Spiel.kapitel = k; } catch (e) { /* egal */ }
    Rekorde.nachholen(); Arcade.ziel = Arcade.ausLink(); if (Arcade.ziel) seite = 'ziel';
  }
  return { init, update, malWelt, mal, zeitVor: dt => { t += dt; }, get modus() { return zielModus; }, get seite() { return seite; }, zeig: s => zu(s), zurueck() { zielModus = null; } };
})();
window.Titel = Titel;
