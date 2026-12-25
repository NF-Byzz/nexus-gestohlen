// =====================================================================
//  REGIE – Inszenierung für Bosskämpfe (Kapitel 3)
//   Regie.intro({ name, titel, farbe, bild })  Vorstellung, Spiel hält kurz an (E = überspringen)
//   Regie.phase('TEXT', farbe)                 Phasenwechsel-Banner + Blitz
//   Regie.stopp(0.08)                          Trefferstopp (kurzes Einfrieren)
//   Regie.zahl(x, y, text, farbe)              Schadenszahl in der Welt
//   Regie.funken(x, y, anzahl, farben, tempo)  Partikel in der Welt
//  bild = Monster-ID (engine/monster.js) oder Figur/NPC-ID, auch als Liste
// =====================================================================
const Regie = (() => {
  let in_ = null, ph = null, halt = 0, zahlen = [], teile = [];
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  function intro(o) { in_ = Object.assign({ t: 0, dauer: 2.3, farbe: '#c83a3a' }, o); Sound.sfx('trommel'); }
  function phase(text, farbe = '#ff5a5a') { ph = { text, farbe, t: 0 }; Sound.sfx('trommel'); UI.wackeln(12); }
  function stopp(s) { halt = Math.max(halt, s); }
  function zahl(x, y, text, farbe = '#ffffff') { zahlen.push({ x, y, text: String(text), farbe, t: 0 }); }
  function funken(x, y, n, farben, v = 90) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, q = v * (0.3 + Math.random()); teile.push({ x, y, vx: Math.cos(w) * q, vy: Math.sin(w) * q - 30, t: 0, d: 0.4 + Math.random() * 0.6, c: rnd(farben), g: 1 + Math.floor(Math.random() * 3) }); } }
  function reset() { in_ = ph = null; halt = 0; zahlen = []; teile = []; }

  // true = Spiel wartet gerade
  function update(dt, nurTeilchen) {
    for (let i = zahlen.length - 1; i >= 0; i--) if ((zahlen[i].t += dt) > 0.9) zahlen.splice(i, 1);
    for (let i = teile.length - 1; i >= 0; i--) { const p = teile[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; if (p.t > p.d) teile.splice(i, 1); }
    if (nurTeilchen) return false;
    if (ph && (ph.t += dt) > 1.7) ph = null;
    if (in_) {
      in_.t += dt;
      if (in_.t >= in_.dauer || (in_.t > 0.6 && Input.pressed('act'))) { const f = in_.danach; in_ = null; if (f) f(); }
      return true;
    }
    if (halt > 0) { halt -= dt; return true; }
    return false;
  }

  // Partikel und Zahlen in der Welt (nach allen Modulen)
  function malWelt(g) {
    if (!teile.length && !zahlen.length) return;
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    for (const p of teile) { g.globalAlpha = Math.max(0, 1 - p.t / p.d); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.g, p.g); }
    g.textAlign = 'center'; g.font = 'bold 9px monospace';
    for (const z of zahlen) { g.globalAlpha = Math.max(0, 1 - z.t); const y = Math.round(z.y - z.t * 22); g.fillStyle = '#150d1c'; g.fillText(z.text, Math.round(z.x) + 1, y + 1); g.fillStyle = z.farbe; g.fillText(z.text, Math.round(z.x), y); }
    g.globalAlpha = 1; g.restore();
  }

  function malBild(id, x, y, b, hoch, spiegeln) {
    const h = UI.h, M = h.M;
    let img, sx = 0, sy = 0, sw, sh;
    if (id instanceof HTMLCanvasElement) { img = id; sw = id.width; sh = id.height; spiegeln = false; }
    else if (Monster.gibt(id)) { img = Monster.bild(id); sw = 24; sh = 20; }
    else { const def = DATA.figuren[id] || DATA.npcs[id]; if (!def) return; img = Sprites.figur(id, def).idle[spiegeln ? 'l' : 'r']; sy = 1; sw = img.width; sh = Math.min(img.height - 1, 22); }
    const f = Math.min(b / sw, hoch / sh);
    M.imageSmoothingEnabled = false; h.bild(img, sx, sy, sw, sh, x + (b - sw * f) / 2, y + hoch - sh * f, sw * f, sh * f);
  }

  function mal() {
    const h = UI.h, M = h.M, S = h.S;
    const f = (x, y, w, hh, c) => { M.fillStyle = c; M.fillRect(h.X(x), h.Y(y), w * S, hh * S); };
    if (ph) {
      const p = ph.t, rein = Math.min(1, p / 0.18), raus = Math.max(0, (p - 1.35) / 0.35);
      if (p < 0.25) f(0, 0, 384, 208, `rgba(255,255,255,${0.7 * (1 - p / 0.25)})`);
      M.globalAlpha = 1 - raus; f(0, 84, 384 * rein, 26, 'rgba(10,4,16,.88)'); f(0, 84, 384 * rein, 1.5, ph.farbe); f(384 - 384 * rein, 108.5, 384 * rein, 1.5, ph.farbe);
      const g = 13 + Math.max(0, 0.25 - p) * 40; h.text(ph.text, 192 + (1 - rein) * 200, 90, h.breite(ph.text, g) > 370 ? 9 : g, ph.farbe, 'center'); M.globalAlpha = 1;
    }
    if (!in_) return;
    const t = in_.t, D = in_.dauer, rein = Math.min(1, t / 0.28), raus = Math.max(0, (t - D + 0.25) / 0.25), e = 1 - Math.pow(1 - rein, 3), v = (1 - e) * 420 - raus * 460;
    f(0, 0, 384, 208, `rgba(6,2,12,${0.72 * rein * (1 - raus)})`);
    f(0, 0, 384, 22 * e * (1 - raus), '#000000'); f(0, 208 - 22 * e * (1 - raus), 384, 22, '#000000');
    M.save(); M.fillStyle = in_.farbe; M.beginPath(); M.moveTo(h.X(-30 + v), h.Y(150)); M.lineTo(h.X(414 + v), h.Y(118)); M.lineTo(h.X(414 + v), h.Y(62)); M.lineTo(h.X(-30 + v), h.Y(94)); M.fill();
    M.fillStyle = 'rgba(0,0,0,.35)'; M.beginPath(); M.moveTo(h.X(-30 + v), h.Y(144)); M.lineTo(h.X(414 + v), h.Y(112)); M.lineTo(h.X(414 + v), h.Y(68)); M.lineTo(h.X(-30 + v), h.Y(100)); M.fill(); M.restore();
    for (let i = 0; i < 14; i++) f(((i * 67 + t * 900) % 440) - 40, 30 + (i * 41) % 150, 36, 1, 'rgba(255,255,255,.28)');   // Tempolinien
    const ids = [].concat(in_.bild || []), jx = t < 0.5 ? (Math.random() - 0.5) * 4 : 0;
    ids.forEach((id, i) => malBild(id, 236 - v * 0.8 + jx + i * (ids.length > 1 ? 58 : 0) - (ids.length > 1 ? 14 : 0), 44, ids.length > 1 ? 74 : 112, 112, true));
    h.text(in_.titel || '', 22 + v, 86, 7, '#ffffff', 'left');
    const g = Math.min(17, 17 * 215 / Math.max(1, h.breite(in_.name, 17))); h.text(in_.name, 20 + v, 97, g, h.GOLD, 'left');
    if (in_.spruch && t > 0.5) h.text(in_.spruch, 192, 178, 6, `rgba(255,255,255,${Math.min(1, (t - 0.5) * 3) * (1 - raus)})`, 'center', false);
  }
  return { intro, phase, stopp, zahl, funken, reset, update, malWelt, mal, malBild, get aktiv() { return !!in_; } };
})();
window.Regie = Regie;
