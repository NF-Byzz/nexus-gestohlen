// =====================================================================
//  SCHNEEBALLSCHLACHT – Arena-Modus (1 bis 4 Spieler, Rest Bots)
//   Schneeball = 1 Frost. Bei 4 Frost wird man zum Schneemann.
//   Schneemann abwerfen oder in den Abgrund = ein Leben weg.
//   Wer raus ist, wirft vom Schlitten aus weiter.
//  Figuren, Arenen, Sprüche: data/schneeball.js. Spieler-Tasten: engine/input.js (geraet)
// =====================================================================
const Schneeball = (() => {
  const T = 16, VW = 384, VH = 208, D = () => DATA.schnee, R = () => DATA.schnee.regeln;
  const rnd = a => a[Math.floor(Math.random() * a.length)], zuf = (a, b) => a + Math.random() * (b - a), klemm = (v, a, b) => Math.max(a, Math.min(b, v));
  const def = id => DATA.figuren[id] || DATA.npcs[id];
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const kreis = (g, x, y, rad, c) => Kulisse.h.kreis(g, x, y, rad, c);

  let phase = 'lobby', t = 0, L = null, K = null;   // L = Lobby, K = laufende Partie
  let pause = null;

  // =================================================================
  //  LOBBY
  // =================================================================
  const FIG = () => Object.keys(D().figuren);
  const MODI = ['Jeder gegen jeden', '2 gegen 2', 'Nudel-Leiter (Solo)'];
  function lobby() {
    phase = 'lobby'; pause = null; K = null; Regie.reset();
    if (!L) {
      let g = {}; try { g = JSON.parse(localStorage.getItem('nexusGestohlen_schnee') || '{}'); } catch (e) { /* egal */ }
      L = { spieler: [{ geraet: 'tasten', figur: FIG().includes(g.figur) ? g.figur : 'david' }], bots: g.bots != null ? g.bots : 3, stufe: g.stufe != null ? g.stufe : 1, arena: -1, modus: 0, siege: 2, sel: 0 };
    }
    L.sel = 0; L.t = 0;
  }
  const merken = () => { try { localStorage.setItem('nexusGestohlen_schnee', JSON.stringify({ figur: L.spieler[0].figur, bots: L.bots, stufe: L.stufe })); } catch (e) { /* egal */ } };
  function start() { Spiel.szene = 'schnee'; Spiel.fade = null; Dialog.aktiv = false; Dialog.cur = null; lobby(); }
  function naechsteFigur(s, d) {
    const F = FIG(), belegt = L.spieler.filter(o => o !== s).map(o => o.figur); let i = F.indexOf(s.figur);
    for (let k = 0; k < F.length; k++) { i = (i + d + F.length) % F.length; if (!belegt.includes(F[i])) break; }
    s.figur = F[i]; Sound.sfx('klick');
  }
  function beitreten(geraet) {
    if (L.spieler.length >= 4 || L.modus === 2) return;
    if (geraet === 'pfeile' && L.spieler[0].geraet === 'tasten') L.spieler[0].geraet = 'wasd';
    const s = { geraet, figur: L.spieler[0].figur }; L.spieler.push(s); naechsteFigur(s, 1); L.bots = Math.min(L.bots, 4 - L.spieler.length); Sound.sfx('quest');
  }
  const ZEILEN = () => L.modus === 2 ? ['figur', 'modus', 'start'] : ['figur', 'modus', 'bots', 'stufe', 'arena', 'siege', 'start'];
  function lobbyUpdate(dt) {
    L.t += dt; const S1 = L.spieler[0];
    // Neue Spieler: Punkt-Taste = zweiter Spieler an der Tastatur, Taste am Controller = weiterer Spieler
    if (Input.neuTaste('Period') && !L.spieler.some(s => s.geraet === 'pfeile')) return beitreten('pfeile');
    for (const p of Input.pads) {
      const i = Input.geraet(p); if (L.spieler.some(s => s.geraet === p)) continue;
      if (i.wP || i.sP) { if (S1.geraet === 'tasten' && !L.tastenBenutzt && L.spieler.length === 1) { S1.geraet = p; Sound.sfx('quest'); } else beitreten(p); return; }
    }
    for (let n = 1; n < L.spieler.length; n++) {
      const s = L.spieler[n], i = Input.geraet(s.geraet);
      if (i.lP) naechsteFigur(s, -1); if (i.rP) naechsteFigur(s, 1);
      if (i.kP) { L.spieler.splice(n, 1); if (s.geraet === 'pfeile' && S1.geraet === 'wasd') S1.geraet = 'tasten'; Sound.sfx('daneben'); return; }
    }
    const i = Input.geraet(S1.geraet), Z = ZEILEN(); if (S1.geraet === 'tasten' && (i.lP || i.rP || i.uP || i.dP || i.wP)) L.tastenBenutzt = true;
    if (Input.pressed('pause')) { merken(); Sound.sfx('klick'); Spiel.szene = 'titel'; return; }
    if (i.dP) { L.sel = (L.sel + 1) % Z.length; Sound.sfx('klick'); } if (i.uP) { L.sel = (L.sel + Z.length - 1) % Z.length; Sound.sfx('klick'); }
    const d = i.rP ? 1 : i.lP ? -1 : 0, z = Z[L.sel];
    if (d) {
      if (z === 'figur') naechsteFigur(S1, d); else if (z !== 'start') Sound.sfx('klick');
      if (z === 'modus') { L.modus = (L.modus + d + 3) % 3; if (L.modus === 2) { L.spieler.length = 1; if (S1.geraet === 'wasd') S1.geraet = 'tasten'; } if (L.modus === 1) L.bots = 4 - L.spieler.length; L.sel = ZEILEN().indexOf('modus'); }
      if (z === 'bots') { const min = L.spieler.length > 1 ? 0 : 1, max = 4 - L.spieler.length; L.bots = L.modus === 1 ? max : max < min ? 0 : min + (L.bots - min + d + max - min + 1) % (max - min + 1); }
      if (z === 'stufe') L.stufe = (L.stufe + d + 3) % 3;
      if (z === 'arena') L.arena = (L.arena + 1 + d + D().arenen.length + 1) % (D().arenen.length + 1) - 1;
      if (z === 'siege') L.siege = klemm(L.siege + d, 1, 5);
    }
    if (i.wP && L.t > 0.25) { if (z === 'start') { merken(); L.modus === 2 ? leiterStart() : partieStart(); } else { L.sel = L.modus === 2 ? Z.length - 1 : (L.sel + 1) % Z.length; Sound.sfx('klick'); } }
  }

  // =================================================================
  //  PARTIE AUFBAUEN
  // =================================================================
  function kaempfer(nr, figur, o) {
    return Object.assign({ nr, figur, F: D().figuren[figur], name: def(figur).name, farbe: D().farben[nr], geraet: null, bot: null, team: nr, punkte: 0,
      stat: { treffer: 0, eis: 0, sturz: 0, geschenk: 0, daneben: 0, ko: 0 } }, o);
  }
  function partieStart() {
    const leute = L.spieler.map((s, i) => kaempfer(i, s.figur, { geraet: s.geraet })), frei = FIG().filter(f => !L.spieler.some(s => s.figur === f)).sort(() => Math.random() - 0.5);
    const anzahl = L.modus === 1 ? 4 - leute.length : Math.max(L.bots, leute.length < 2 ? 1 : 0);
    for (let k = 0; k < anzahl; k++) leute.push(kaempfer(leute.length, frei[k], { bot: botNeu(L.stufe) }));
    if (L.modus === 1) leute.forEach((k, i) => { k.team = i % 2; });
    K = { leute, siege: L.siege, runde: 0, arenaFolge: D().arenen.map((a, i) => i).sort(() => Math.random() - 0.5), teams: L.modus === 1, leiter: null };
    rundeStart();
  }
  function leiterStart() {
    K = { leiter: { nr: 0, zeit: 0, punkte: 0 }, siege: 1, runde: 0, teams: false, leute: [], figur: L.spieler[0].figur, geraet: L.spieler[0].geraet, stat: null };
    leiterRunde();
  }
  const leiterListe = () => D().leiter.map(e => Object.assign({}, e, { gegner: e.gegner.map(g => g === K.figur ? 'timo' : g) }));
  function leiterRunde() {
    const e = leiterListe()[K.leiter.nr], ich = kaempfer(0, K.figur, { geraet: K.geraet, team: 0 }); if (K.stat) ich.stat = K.stat; K.stat = ich.stat;
    K.leute = [ich].concat(e.gegner.map((g, i) => kaempfer(i + 1, g, { bot: botNeu(e.stufe), team: 1 }))); K.teams = e.gegner.length > 1; K.gegner = e;
    rundeStart(D().arenen.findIndex(a => a.id === e.arena));
  }
  function rundeStart(arena) {
    K.runde++; const i = arena != null ? arena : L.arena >= 0 ? L.arena : K.arenaFolge[(K.runde - 1) % K.arenaFolge.length], A = K.A = D().arenen[i];
    K.karte = A.karte.map(z => z.padEnd(24, '.')); K.bild = Welt.arenaBild(A.thema, K.karte); K.loch = 0; K.wind = 0;
    Object.assign(K, { baelle: [], teile: [], boxen: [], bloecke: [], platten: [], gefahr: [], zahlen: [], zeit: 0, geschenkT: 4, extraT: 6, stopp: 0, endT: 0, sieger: null, meldung: null });
    if (A.extra === 'aufzug') K.platten = [{ x: 12, y: 150, w: 44, p: 0 }, { x: 328, y: 100, w: 44, p: 3.14 }];
    const xs = K.leute.length === 2 ? [96, 288] : K.leute.length === 3 ? [96, 192, 288] : [88, 296, 152, 232];
    K.leute.forEach((k, n) => { Object.assign(k, { leben: R().leben, raus: false, tot: 0, items: {}, geist: null }); setzen(k, xs[n]); });
    Regie.reset(); phase = 'start'; t = 0; Sound.sfx('trommel');
  }
  function setzen(k, x, vonOben) {
    Object.assign(k, { x, y: vonOben ? 10 : bodenY(x), vx: 0, vy: 0, w: 10, h: 22, blick: x < VW / 2 ? 1 : -1, amBoden: !vonOben, coyote: 0, puffer: 0, doppel: true, duckt: false, frost: 0, eisT: 0, munition: R().munition, ladeT: 0, haltT: 0, cd: 1.5, betaeubt: 0,
      schildT: 0, klebt: null, klebtT: 0, unverT: vonOben ? 2 : 0, blitz: 0, landT: 0, animT: 0, durchT: 0, spruch: null, letzter: null });
  }
  function bodenY(x) { const tx = klemm(Math.floor(x / T), 0, 23); for (let y = 6; y < 13; y++) if (K.karte[y][tx] === '#' || K.karte[y][tx] === 'X') return y * T; return 120; }

  // =================================================================
  //  PHYSIK
  // =================================================================
  const kachel = (tx, ty) => ty < 0 || ty > 12 || tx < 0 || tx > 23 ? '.' : K.karte[ty][tx];
  const imLoch = tx => K.loch > 0 && tx >= 10 && tx <= 13;
  const fest = (tx, ty) => { const c = kachel(tx, ty); return (c === '#' || c === '=' || c === 'X') && !(imLoch(tx) && ty >= 11); };
  function kollidiert(k, x, y, altY) {
    const l = x - k.w / 2, re = x + k.w / 2, h = k.h, x0 = Math.floor(l / T), x1 = Math.floor((re - 0.001) / T), y0 = Math.floor((y - h) / T), y1 = Math.floor((y - 0.001) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (fest(tx, ty)) return true;
    for (const b of K.bloecke) if (re > b.x && l < b.x + b.w && y > b.y && y - h < b.y + b.h) return true;
    if (altY !== undefined && y > altY && !(k.durchT > 0)) {
      const ty = Math.floor((y - 0.001) / T);
      if (altY <= ty * T + 0.001) for (let tx = x0; tx <= x1; tx++) if (kachel(tx, ty) === 'P') return true;
      for (const p of K.platten) if (altY <= p.y + 1.5 && y > p.y && re > p.x && l < p.x + p.w) return true;
    }
    return false;
  }
  function bewegen(k, dt) {
    let dx = k.vx * dt, dy = k.vy * dt;
    while (Math.abs(dx) > 0.0001) { const s = Math.sign(dx) * Math.min(1, Math.abs(dx)); if (kollidiert(k, k.x + s, k.y)) { k.vx *= k.eisT > 0 ? -0.5 : 0; break; } k.x += s; dx -= s; }
    while (Math.abs(dy) > 0.0001) { const s = Math.sign(dy) * Math.min(1, Math.abs(dy)); if (kollidiert(k, k.x, k.y + s, k.y)) { k.vy = 0; break; } k.y += s; dy -= s; }
    const vorher = k.amBoden; k.amBoden = kollidiert(k, k.x, k.y + 1, k.y);
    if (k.amBoden && !vorher) { k.landT = 0.1; wolke(k.x, k.y, 5); }
    if (!offen()) k.x = klemm(k.x, 6, VW - 6);
  }
  const offen = () => K.A.extra === 'aufzug' || K.A.id === 'hoehle';
  const bodenDa = (x, y = 0) => { const tx = Math.floor(x / T); if (tx < 0 || tx > 23) return false; for (let ty = Math.max(0, Math.floor(y / T)); ty < 13; ty++) if (fest(tx, ty) || kachel(tx, ty) === 'P') return true; return K.platten.some(p => x > p.x && x < p.x + p.w && p.y > y - 4); };

  // ---------- Effekte ----------
  function funken(x, y, n, farben, v = 90, auf = 30) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, q = v * zuf(0.3, 1.2); K.teile.push({ x, y, vx: Math.cos(w) * q, vy: Math.sin(w) * q - auf, t: 0, d: zuf(0.3, 0.8), c: rnd(farben), g: Math.random() < 0.4 ? 3 : 2 }); } }
  const SCHNEE = ['#ffffff', '#dfe9ff', '#b9d4ff'];
  function wolke(x, y, n) { for (let i = 0; i < n; i++) K.teile.push({ x: x + zuf(-6, 6), y: y - 1, vx: zuf(-34, 34), vy: zuf(-22, -4), t: 0, d: 0.35, c: '#dfe9ff', g: 2 }); }
  function zahl(x, y, text, farbe = '#fff') { K.zahlen.push({ x, y, text, farbe, t: 0 }); }
  function sagen(k, text, d = 1.5) { k.spruch = { text, t: d }; }
  function melden(text, farbe = '#fff') { K.meldung = { text, farbe, t: 2.4 }; }

  // =================================================================
  //  TREFFER, SCHNEEMANN, K.O.
  // =================================================================
  const feind = (a, b) => a !== b && a.team !== b.team;
  const lebt = k => !k.raus && k.tot <= 0;
  function frost(k, n, von, stossX, stossY) {
    if (!lebt(k) || k.unverT > 0 || k.klebt) return false;
    if (k.eisT > 0) { ko(k, von, true); return true; }
    k.frost += n; k.blitz = 0.18; k.vx += stossX; k.vy = Math.min(k.vy, 0) + stossY; k.amBoden = false; k.haltT = 0; if (von) { k.letzter = von; von.stat.treffer++; }
    K.stopp = Math.max(K.stopp, n > 1 ? 0.09 : 0.045); funken(k.x, k.y - 12, 8 + n * 5, SCHNEE, 100); Sound.sfx(n > 1 ? 'rumms' : 'platsch');
    if (k.frost >= R().frostMax) {
      k.frost = R().frostMax; k.eisT = R().eisZeit; k.stat.eis++; UI.wackeln(5); Sound.sfx('klirr'); funken(k.x, k.y - 12, 22, SCHNEE.concat('#8ad4ff'), 120); zahl(k.x, k.y - 30, 'SCHNEEMANN!', '#8ad4ff'); K.stopp = 0.12;
    }
    return true;
  }
  function ko(k, von, zersplittert) {
    k.leben--; k.tot = 1.3; k.eisT = 0; k.klebt = null; K.stopp = Math.max(K.stopp, 0.14); UI.wackeln(9);
    for (const o of K.leute) if (o.klebt === k) { o.klebt = null; o.vy = -220; }
    const taeter = von && von !== k ? von : k.letzter && feind(k.letzter, k) ? k.letzter : null;
    if (zersplittert) { funken(k.x, k.y - 12, 46, SCHNEE.concat('#8ad4ff', k.farbe), 190, 60); Sound.sfx('splitter'); } else { funken(k.x, Math.min(k.y, 200), 26, [k.farbe, '#ffffff'], 200, 140); Sound.sfx('tod'); }
    if (taeter) { taeter.stat.ko++; taeter.letzterKO = K.zeit; zahl(taeter.x, taeter.y - 34, '+1', taeter.farbe); if (Math.random() < 0.7) sagen(taeter, rnd(taeter.F.ko), 1.8); }
    if (!zersplittert) k.stat.sturz++;
    melden(rnd(taeter ? D().spruecheKO : D().spruecheSturz).replace('{a}', taeter ? taeter.name : '').replace('{b}', k.name), taeter ? taeter.farbe : '#cfd8f0');
    if (k.leben <= 0) { k.raus = true; k.geist = { x: k.x, blick: 1, wurf: 1.5 }; zahl(klemm(k.x, 30, 354), 60, k.name.toUpperCase() + ' IST RAUS', k.farbe); }
  }

  // =================================================================
  //  WERFEN UND FÄHIGKEITEN
  // =================================================================
  function ball(k, o) { K.baelle.push(Object.assign({ x: k.x + k.blick * 8, y: k.y - 14, vx: 0, vy: 0, r: 3, von: k, team: k.team, kraft: 1, t: 0, g: 300, spur: 0 }, o)); }
  function werfen(k, gross, zielU, zielD) {
    if (k.munition <= 0) { Sound.sfx('klick'); zahl(k.x, k.y - 30, 'leer!', '#cfd8f0'); return; }
    k.munition--; k.ladeT = 0; Sound.sfx('wurf'); k.wurfT = 0.16;
    const s = gross ? 1.12 : 1, basis = zielU ? [70, -335] : zielD && !k.amBoden ? [90, 260] : [250, -58], art = k.items.riese ? { r: 8, kraft: 4, g: 190, riese: true } : gross ? { r: 5, kraft: 2 } : {};
    if (k.items.riese) delete k.items.riese;
    const los = (f, dy) => ball(k, Object.assign({ vx: k.blick * basis[0] * s * f + k.vx * 0.3, vy: basis[1] * s + dy, ziel: k.items.knoedel ? naechster(k, 400) : null }, art));
    los(1, 0); if (k.items.drei) { los(0.92, -95); los(0.92, 85); }
  }
  function naechster(k, max, filter = () => true) { let b = null, bd = max; for (const o of K.leute) { if (!feind(k, o) || !lebt(o) || !filter(o)) continue; const d = Math.hypot(o.x - k.x, o.y - k.y); if (d < bd) { bd = d; b = o; } } return b; }
  const KRAFT = {
    decaf(k) { k.frost = Math.max(0, k.frost - 1); for (let i = 0; i < 10; i++) K.teile.push({ x: k.x + zuf(-6, 6), y: k.y - 14, vx: zuf(-8, 8), vy: zuf(-50, -20), t: 0, d: 0.9, c: '#e8d8c8', g: 2 }); },
    schild(k) { k.schildT = 1.5; },
    attach(k) { const o = naechster(k, 150); if (!o) { k.frost = Math.max(0, k.frost - 1); sagen(k, 'z z Z', 1); return; } k.klebt = o; k.klebtT = 1.3; Sound.sfx('miau'); },
    boeller(k) { k.vy = -390; k.doppel = true; explosion(k, k.x, k.y - 6, 56, 250, 2); },
    frage(k) { const o = naechster(k, 190); if (o && !(o.unverT > 0)) { o.betaeubt = 1.35; o.haltT = 0; sagen(k, rnd(D().fragen), 1.6); zahl(o.x, o.y - 32, '???', '#ffd24a'); } },
    tilda(k) { K.gefahr.push({ art: 'welle', x: k.x, y: k.y - 12, t: 0, d: 0.45 }); UI.wackeln(6); Sound.sfx('schrei'); K.baelle = K.baelle.filter(b => b.team === k.team || Math.hypot(b.x - k.x, b.y - k.y) > 84); for (const o of K.leute) if (feind(k, o) && lebt(o) && Math.hypot(o.x - k.x, o.y - k.y) < 84) { const r = Math.sign(o.x - k.x) || 1; if (!frost(o, 1, k, r * 330, -170)) continue; } },
    blink(k) { const x0 = k.x; funken(k.x, k.y - 12, 12, ['#c070ff', '#7a3ad0'], 70); for (let d = 84; d > 0; d -= 6) { const x = k.x + k.blick * d; if (x > 8 && x < VW - 8 && !kollidiert(k, x, k.y)) { k.x = x; break; } } k.vy = Math.min(k.vy, -40); funken(k.x, k.y - 12, 12, ['#c070ff', '#f090ff'], 70); const o = naechster(k, 260); if (o) { const w = Math.atan2(o.y - 12 - (k.y - 14), o.x - k.x); ball(k, { vx: Math.cos(w) * 270, vy: Math.sin(w) * 270 - 30, lila: true }); if (Math.abs(k.x - x0) > 1) k.blick = Math.sign(o.x - k.x) || k.blick; } },
    block(k) { const x = klemm(k.x + k.blick * 20 - 8, 0, VW - 16); K.bloecke.push({ x, y: k.y - 30, w: 14, h: 30, t: 3, hp: 4, von: k, blick: k.blick }); for (const o of K.leute) if (lebt(o) && Math.abs(o.x - x - 7) < 13 && o.y > k.y - 34 && o.y - 20 < k.y) o.x = o.x < x + 7 ? x - 6 : x + 20; Sound.sfx('klirr'); },
  };
  function explosion(k, x, y, rad, stoss, n) {
    funken(x, y, 30, ['#ffd24a', '#ff7a2a', '#ff4a3a', '#ffffff'], 190); Sound.sfx('knall'); UI.wackeln(7); K.gefahr.push({ art: 'blitz', x, y, t: 0, d: 0.16, r: rad });
    for (const o of K.leute) if (feind(k, o) && lebt(o) && Math.hypot(o.x - x, o.y - 11 - y) < rad) frost(o, n, k.umwelt ? null : k, (Math.sign(o.x - x) || 1) * stoss, -190);
  }
  function kraft(k) {
    if (k.cd > 0) return; k.cd = k.cdMax = k.F.cd; if (k.F.kraft !== 'frage') sagen(k, rnd(k.F.ruf), 1.2); Sound.sfx('faehigkeit'); KRAFT[k.F.kraft](k);
  }

  // =================================================================
  //  BOTS
  // =================================================================
  function botNeu(stufe) { return { stufe, denkT: 0, dir: 0, i: {}, fehl: [0.42, 0.2, 0.07, 0.03][stufe], takt: [0.34, 0.2, 0.12, 0.08][stufe], mut: [0.35, 0.65, 0.9, 1][stufe], wurfT: 1 }; }
  // Trifft ein Wurf von k auf o? (Flugbahn grob vorausberechnen)
  function bahn(k, o, vx, vy, g = 300) { const dx = o.x + o.vx * 0.18 - (k.x + k.blick * 8); if (Math.sign(dx) !== k.blick || Math.abs(dx) > 260) return false; const z = Math.abs(dx) / Math.abs(vx), y = k.y - 14 + vy * z + 0.5 * g * z * z; return Math.abs(y - (o.y + Math.min(0, o.vy) * 0.1 - o.h / 2)) < 13; }
  function botDenken(k, dt) {
    const b = k.bot, e = b.i = { l: false, r: false, s: b.i.s, d: false }; b.denkT -= dt; b.wurfT -= dt; e.sP = e.wP = e.kP = false;
    const o = naechster(k, 999, q => q.eisT > 0 && Math.abs(q.x - k.x) < 170) || naechster(k, 999, q => q.unverT <= 0) || naechster(k, 999);
    const box = K.boxen.filter(q => Math.hypot(q.x - k.x, q.y - k.y) < 130)[0];
    if (b.denkT <= 0) {
      b.denkT = b.takt * zuf(0.7, 1.4); b.dir = 0; b.hoch = false; b.duck = false;
      const ziel = box && Math.random() < b.mut ? box : o;
      if (ziel) {
        const dx = ziel.x - k.x, ad = Math.abs(dx), dy = ziel.y - k.y, nah = ziel === box ? 2 : ziel.eisT > 0 ? 40 : 62, fern = ziel === box ? 3 : ziel.eisT > 0 ? 70 : 140;
        if (ad > fern) b.dir = Math.sign(dx); else if (ad < nah) b.dir = -Math.sign(dx) || 1; else if (Math.random() < 0.3) b.dir = rnd([-1, 1]);
        if (dy < -26 && ad < 130 && Math.random() < 0.7) b.hoch = true;
        if (dy > 30 && k.amBoden && kachel(Math.floor(k.x / T), Math.floor((k.y + 2) / T)) === 'P') { b.duck = true; b.hoch = true; }
        if (Math.random() < 0.06) b.hoch = true;
      }
      if (k.munition === 0 && k.amBoden && (!o || Math.abs(o.x - k.x) > 60) && Math.random() < b.mut) { b.duck = true; b.dir = 0; }
      if (k.klebt || k.eisT > 0) b.hoch = true;
    }
    // Ausweichen: feindlicher Ball kommt näher
    if (Math.random() < b.mut * dt * 14) for (const q of K.baelle) if (q.team !== k.team && Math.abs(q.y - (k.y - 11)) < 20 && Math.abs(q.x - k.x) < 62 && Math.sign(k.x - q.x) === Math.sign(q.vx)) { if (Math.random() < 0.65) b.hoch = true; else b.duck = true; break; }
    // Nicht in den Abgrund laufen
    let dir = b.dir;
    if (k.amBoden) { if (dir && !bodenDa(k.x + dir * 13, k.y - 2)) { const drueben = [30, 46, 62, 78, 94].find(d => bodenDa(k.x + dir * d, k.y - 40)); if (drueben && Math.random() < 0.8) b.hoch = true; else dir = b.dir = -dir; } }
    else if (!bodenDa(k.x, k.y - 2)) { let best = null; for (let d = 6; d < 200 && best == null; d += 8) { if (bodenDa(k.x + d, k.y - 30)) best = 1; else if (bodenDa(k.x - d, k.y - 30)) best = -1; } dir = best || (k.x < VW / 2 ? 1 : -1); if (k.vy > 40 && k.doppel) b.hoch = true; }
    if (dir > 0) e.r = true; if (dir < 0) e.l = true; if (b.duck) e.d = true;
    if (b.hoch) { e.sP = true; e.s = true; b.hoch = false; b.sT = 0.22; } b.sT = (b.sT || 0) - dt; e.s = b.sT > 0;
    // Werfen
    if (o && b.wurfT <= 0 && k.munition > 0 && !(k.betaeubt > 0)) {
      if (Math.abs(o.x - k.x) > 6 && Math.sign(o.x - k.x) !== k.blick && !dir) { if (o.x > k.x) e.r = true; else e.l = true; }
      const passt = bahn(k, o, 250, -58) ? 'g' : bahn(k, o, 70, -335) ? 'u' : !k.amBoden && bahn(k, o, 90, 260) ? 'd' : null;
      if (passt || Math.random() < b.fehl * dt * 3) { b.wurfT = zuf(0.25, 0.6) + (3 - b.stufe) * 0.22; if (Math.random() > b.fehl * 0.6 || !passt) { e.wurf = passt === 'g' && b.stufe > 0 && Math.random() < 0.25 ? 'gross' : 'klein'; e.u = passt === 'u'; if (passt === 'd') e.d = true; } }
    }
    // Fähigkeit
    if (k.cd <= 0 && o && Math.random() < b.mut * dt * 2.4) {
      const d = Math.hypot(o.x - k.x, o.y - k.y), F = k.F.kraft;
      if (F === 'decaf' ? k.frost >= 1 : F === 'schild' ? K.baelle.some(q => q.team !== k.team && Math.abs(q.x - k.x) < 90) : F === 'boeller' ? d < 46 || k.vy > 200 : F === 'tilda' ? d < 70 : F === 'attach' ? d < 120 : F === 'block' ? d > 60 : true) e.kP = true;
    }
    return e;
  }

  // =================================================================
  //  KÄMPFER-UPDATE
  // =================================================================
  function kaempferUpdate(k, dt) {
    if (k.spruch && (k.spruch.t -= dt) <= 0) k.spruch = null;
    if (k.raus) return geistUpdate(k, dt);
    if (k.tot > 0) { k.tot -= dt; if (k.tot <= 0) { let x = zuf(80, 304); for (let v = 0; v < 20 && !bodenDa(x); v++) x = zuf(80, 304); setzen(k, x, true); } return; }
    const i = phase !== 'kampf' ? {} : k.bot ? botDenken(k, dt) : Input.geraet(k.geraet);
    k.animT += dt; k.cd = Math.max(0, k.cd - dt); k.unverT = Math.max(0, k.unverT - dt); k.blitz = Math.max(0, k.blitz - dt); k.landT = Math.max(0, k.landT - dt); k.schildT = Math.max(0, k.schildT - dt); k.wurfT = Math.max(0, (k.wurfT || 0) - dt); k.durchT = Math.max(0, k.durchT - dt);
    for (const n in k.items) if ((k.items[n] -= dt) <= 0) delete k.items[n];
    // Julia klebt am Kopf des Gegners
    if (k.klebt) {
      const o = k.klebt; k.klebtT -= dt; k.x = o.x; k.y = o.y - 18; k.vx = k.vy = 0; if (Math.floor(k.klebtT * 8) !== Math.floor((k.klebtT + dt) * 8)) funken(o.x, o.y - 20, 2, ['#f4b8d0', '#ffffff'], 60);
      if (k.klebtT <= 0 || !lebt(o)) { k.klebt = null; k.vy = -250; k.vx = -o.blick * 70; if (lebt(o)) frost(o, 1, k, o.blick * 60, -60); }
      return;
    }
    // Schneemann: nur wackeln, Tasten hämmern taut schneller auf
    if (k.eisT > 0) {
      k.eisT -= dt; if (i.sP || i.wP || i.lP || i.rP || (k.bot && Math.random() < dt * (2 + k.bot.stufe * 2))) { k.eisT -= 0.16; k.ruettel = 0.12; Sound.sfx('klick'); }
      k.ruettel = Math.max(0, (k.ruettel || 0) - dt); k.vx *= Math.pow(k.amBoden ? (K.A.rutsch ? 0.6 : 0.12) : 0.7, dt); k.vy = Math.min(420, k.vy + 900 * dt); k.h = 22; bewegen(k, dt);
      // Anrempeln schiebt den Schneemann
      for (const o of K.leute) if (o !== k && lebt(o) && o.eisT <= 0 && !o.klebt && Math.abs(o.x - k.x) < 12 && Math.abs(o.y - k.y) < 18 && Math.abs(o.vx) > 40) { k.vx = Math.sign(o.vx) * Math.max(Math.abs(k.vx), 150); if (feind(o, k)) k.letzter = o; }
      if (k.eisT <= 0) { k.eisT = 0; k.frost = 1; k.unverT = 1; funken(k.x, k.y - 12, 18, SCHNEE, 110); Sound.sfx('fertig'); }
      return absturz(k);
    }
    if (k.betaeubt > 0) k.betaeubt -= dt;
    const frei = !(k.betaeubt > 0), dir = frei ? (i.r ? 1 : 0) - (i.l ? 1 : 0) : 0;
    // Ducken: kleiner, lädt schneller nach. Ducken + Springen auf einer Plattform = durchfallen
    const duck = frei && i.d && k.amBoden; if (duck !== k.duckt) { if (duck || !kollidiert(Object.assign({}, k, { h: 22 }), k.x, k.y)) { k.duckt = duck; k.h = duck ? 13 : 22; } }
    const eis = K.A.rutsch && k.amBoden, tempo = 112 * (k.items.gluehwein ? 1.35 : 1) * (k.haltT > 0.12 ? 0.55 : 1) * (k.frost >= 3 ? 0.86 : 1);
    const zielV = k.duckt ? 0 : dir * tempo; k.vx += (zielV - k.vx) * Math.min(1, dt * (eis ? 2.6 : k.amBoden ? 16 : 6)); if (Math.abs(k.vx) < 1 && !dir) k.vx = 0;
    if (dir && frei) k.blick = dir;
    if (K.wind) k.vx += K.wind * dt * (k.amBoden ? 0.4 : 1);
    k.vy = Math.min(k.duckt || !i.d ? 400 : 520, k.vy + (i.d && !k.amBoden ? 1500 : 900) * dt);
    if (frei && i.sP) k.puffer = 0.12; else k.puffer -= dt; k.coyote = k.amBoden ? 0.09 : k.coyote - dt; if (k.amBoden) k.doppel = true;
    if (k.puffer > 0) {
      const aufP = k.duckt && kachel(Math.floor(k.x / T), Math.floor((k.y + 2) / T)) === 'P' || k.duckt && K.platten.some(p => Math.abs(p.y - k.y) < 3 && k.x > p.x && k.x < p.x + p.w);
      if (aufP) { k.durchT = 0.22; k.puffer = 0; k.y += 2; k.amBoden = false; }
      else if (k.coyote > 0) { k.vy = -335; k.puffer = k.coyote = 0; k.gehalten = true; Sound.sfx('sprung'); wolke(k.x, k.y, 3); }
      else if (k.doppel) { k.doppel = false; k.vy = -285; k.puffer = 0; k.gehalten = true; Sound.sfx('sprung'); wolke(k.x, k.y, 6); }
    }
    if (k.gehalten && !i.s) { if (k.vy < -130) k.vy = -130; k.gehalten = false; } if (k.vy >= 0) k.gehalten = false;
    // Nachladen
    if (k.munition < R().munition) { k.ladeT += dt / (k.items.schnell ? 0.16 : k.duckt ? R().duckLaden : R().laden); if (k.ladeT >= 1) { k.ladeT = 0; k.munition++; if (k.duckt) wolke(k.x + k.blick * 5, k.y, 3); } }
    // Werfen: kurz drücken = normal, halten = dicker Ball
    if (frei) {
      if (k.bot) { if (i.wurf) werfen(k, i.wurf === 'gross', i.u, i.d); }
      else { if (i.wP) k.haltT = 0.001; if (k.haltT > 0) { if (i.w) { k.haltT += dt; if (k.haltT > 0.5 && !k.voll) { k.voll = true; Sound.sfx('klick'); } } else { werfen(k, k.haltT > 0.5, i.u, i.d); k.haltT = 0; k.voll = false; } } }
      if (i.kP) kraft(k);
    } else k.haltT = 0;
    bewegen(k, dt); absturz(k);
    // Laufspuren
    if (k.amBoden && Math.abs(k.vx) > 70 && Math.random() < dt * 9) wolke(k.x - k.blick * 4, k.y, 1);
  }
  function absturz(k) { if (k.y > VH + 34 || k.x < -22 || k.x > VW + 22) ko(k, null, false); }
  function geistUpdate(k, dt) {   // raus: vom Schlitten aus weiter werfen
    const G = k.geist; if (!G) return; const i = phase !== 'kampf' ? {} : k.bot ? {} : Input.geraet(k.geraet); G.wurf -= dt;
    if (k.bot) { const o = naechster(Object.assign({}, k, { y: 100 }), 999); if (o) { G.blick = Math.sign(o.x - G.x) || 1; G.x += G.blick * 46 * dt; if (G.wurf <= 0 && Math.abs(o.x - G.x) < 14 && Math.random() < dt * 3) i.wP = true; } }
    else { const dir = (i.r ? 1 : 0) - (i.l ? 1 : 0); if (dir) G.blick = dir; G.x += dir * 110 * dt; }
    G.x = klemm(G.x, 14, VW - 14); if (i.wP && G.wurf <= 0) { G.wurf = 1.7; K.baelle.push({ x: G.x, y: 44, vx: 0, vy: 40, r: 3, von: k, team: k.team, kraft: 1, t: 0, g: 300, spur: 0 }); Sound.sfx('wurf'); }
  }

  // =================================================================
  //  BÄLLE, GESCHENKE, ARENA-GEFAHREN
  // =================================================================
  function baelleUpdate(dt) {
    for (let n = K.baelle.length - 1; n >= 0; n--) {
      const b = K.baelle[n]; b.t += dt; b.vy += b.g * dt; b.vx += (K.wind || 0) * dt * 0.8;
      if (b.ziel && lebt(b.ziel) && b.t > 0.12) { const w = Math.atan2(b.ziel.y - 12 - b.y, b.ziel.x - b.x); b.vx += (Math.cos(w) * 230 - b.vx) * dt * 5; b.vy += (Math.sin(w) * 230 - b.vy) * dt * 5; }
      let weg = false; const st = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4);
      for (let s = 0; s < st && !weg; s++) {
        b.x += b.vx * dt / st; b.y += b.vy * dt / st;
        if (fest(Math.floor(b.x / T), Math.floor((b.y + b.r * 0.5) / T))) { if (b.riese && b.vy > 0 && !fest(Math.floor(b.x / T), Math.floor((b.y - 9) / T))) { b.vy = -Math.abs(b.vy) * 0.35; b.y -= 3; b.prall = (b.prall || 0) + 1; if (b.prall > 7) weg = true; } else weg = true; }
        for (const q of K.bloecke) if (b.x > q.x - 2 && b.x < q.x + q.w + 2 && b.y > q.y && b.y < q.y + q.h) { q.hp -= b.kraft; weg = true; }
        for (const k of K.leute) {
          if (!lebt(k) || k.klebt || (k.team === b.team && !(b.von === k && b.t > 0.5 && !K.teams && !K.leiter))) continue; if (k === b.von && b.t < 0.5) continue;
          if (Math.abs(b.x - k.x) < k.w / 2 + b.r + 1 && b.y > k.y - k.h - b.r && b.y < k.y + b.r) {
            if (k.schildT > 0) { b.vx *= -1.25; b.vy = -Math.abs(b.vy) * 0.5 - 20; b.von = k; b.team = k.team; b.t = 0; b.ziel = null; Sound.sfx('klirr'); funken(b.x, b.y, 6, ['#ffe08a', '#ffffff'], 80); break; }
            if (k.unverT > 0) continue;
            frost(k, b.kraft, b.von, Math.sign(b.vx || 1) * (b.kraft > 1 ? 210 : 125), b.kraft > 1 ? -150 : -80); if (!b.riese) weg = true; else b.team = -9; break;
          }
        }
      }
      // Bälle treffen sich in der Luft
      if (!weg) for (const q of K.baelle) if (q !== b && q.team !== b.team && Math.hypot(q.x - b.x, q.y - b.y) < q.r + b.r + 1) { funken(b.x, b.y, 8, SCHNEE, 80); Sound.sfx('platsch'); if (q.kraft >= b.kraft) weg = true; if (b.kraft >= q.kraft) q.t = 99; break; }
      if (b.y > VH + 20 || b.x < -30 || b.x > VW + 30 || b.t > 6) { if (b.t < 90 && b.von) b.von.stat.daneben++; K.baelle.splice(n, 1); continue; }
      if (weg) { funken(b.x, b.y, b.r > 4 ? 14 : 6, SCHNEE, 70); if (b.von && !K.leute.some(k => k.blitz > 0.16)) b.von.stat.daneben++; K.baelle.splice(n, 1); }
    }
    for (let n = K.bloecke.length - 1; n >= 0; n--) { const b = K.bloecke[n]; b.t -= dt; const p = { w: b.w - 2, h: b.h - 1, durchT: 0 }, rest = K.bloecke; K.bloecke = rest.filter(q => q !== b); if (!kollidiert(p, b.x + b.w / 2, b.y + b.h + 2, b.y + b.h - 1)) b.y += 170 * dt; K.bloecke = rest; if (b.t <= 0 || b.hp <= 0) { if (b.von && lebt(b.von)) for (let i = 0; i < 5; i++) K.baelle.push({ x: b.x + 7 + b.blick * 9, y: b.y + 4 + i * 5, vx: b.blick * (190 + i * 14), vy: -170 + i * 38, r: 3, von: b.von, team: b.von.team, kraft: 1, t: 0, g: 300, spur: 0 }); Sound.sfx('splitter'); funken(b.x + 7, b.y + 15, 16, ['#8ad4ff', '#cfe8ff', '#ffffff'], 90); K.bloecke.splice(n, 1); } }
  }
  function geschenkeUpdate(dt) {
    K.geschenkT -= dt;
    if (K.geschenkT <= 0 && K.boxen.length < 2) { K.geschenkT = R().geschenkTakt * zuf(0.8, 1.3); let x = zuf(40, 344); for (let v = 0; v < 20 && !bodenDa(x); v++) x = zuf(40, 344); K.boxen.push({ x, y: -10, art: rnd(Object.keys(D().geschenke)), liegt: false, t: 0 }); }
    for (let n = K.boxen.length - 1; n >= 0; n--) {
      const b = K.boxen[n]; b.t += dt; const alt = b.y; if (!b.liegt) { b.y += 46 * dt; const p = { w: 10, h: 10, durchT: 0 }; if (kollidiert(p, b.x, b.y, alt)) { b.y = Math.floor(b.y / 1); b.liegt = true; } } else if (!kollidiert({ w: 10, h: 10, durchT: 0 }, b.x, b.y + 2, b.y - 1)) b.liegt = false;
      const k = K.leute.find(q => lebt(q) && q.eisT <= 0 && Math.abs(q.x - b.x) < 13 && b.y > q.y - q.h - 8 && b.y - 10 < q.y);
      if (k) { const G = D().geschenke[b.art]; k.stat.geschenk++; Sound.sfx('item'); funken(b.x, b.y - 6, 16, [G.farbe, '#ffffff', '#ffd24a'], 100); zahl(b.x, b.y - 22, G.name, G.farbe); if (b.art === 'gluehwein') k.frost = 0; k.items[b.art] = b.art === 'riese' ? 20 : 6; k.munition = R().munition; }
      if (k || b.y > VH + 20 || b.t > 14) K.boxen.splice(n, 1);
    }
  }
  function arenaUpdate(dt) {
    const E = K.A.extra; K.extraT -= dt;
    for (const p of K.platten) { const alt = p.y; p.p += dt * 0.9; p.y = 120 + Math.sin(p.p) * 44; for (const k of K.leute) if (lebt(k) && !k.klebt && k.amBoden && Math.abs(k.y - alt) < 3 && k.x > p.x - 4 && k.x < p.x + p.w + 4) k.y = p.y; }
    if (E === 'kanone' && K.extraT <= 0) { K.extraT = zuf(5, 8); const l = Math.random() < 0.5; K.gefahr.push({ art: 'kanone', x: l ? -10 : VW + 10, y: rnd([162, 162, 116, 50]), v: l ? 270 : -270, t: -1.1, d: 3 }); Sound.sfx('klick'); }
    if (E === 'zapfen' && K.extraT <= 0) { K.extraT = zuf(0.9, 2.2); K.gefahr.push({ art: 'zapfen', x: zuf(40, 344), y: 6, vy: 0, t: -0.9, d: 3 }); }
    if (E === 'eisloch') { if (K.loch > 0) { K.loch -= dt; if (K.loch <= 0) K.extraT = 7; } else if (K.extraT <= 0) { K.loch = 3.6; Sound.sfx('klirr'); UI.wackeln(5); for (let x = 164; x < 224; x += 6) funken(x, 176, 3, ['#8ad4ff', '#ffffff'], 80); } }
    if (E === 'wind') { if (K.extraT <= 0) { K.extraT = zuf(5, 8); K.windZiel = K.windZiel ? 0 : rnd([-1, 1]) * 95; } K.wind += ((K.windZiel || 0) - K.wind) * dt * 1.5; }
    // Nach 70 Sekunden: Schneesturm, Bälle fallen vom Himmel
    if (K.zeit > R().blizzardAb && phase === 'kampf') { if (!K.sturm) { K.sturm = 0.01; Regie.phase('SCHNEESTURM!', '#8ad4ff'); } K.sturm -= dt; if (K.sturm <= 0) { K.sturm = Math.max(0.12, 0.7 - (K.zeit - R().blizzardAb) * 0.02); K.baelle.push({ x: zuf(10, 374), y: -6, vx: zuf(-30, 30), vy: 60, r: Math.random() < 0.2 ? 5 : 3, von: null, team: -5, kraft: 1, t: 0, g: 180, spur: 0 }); } } else K.sturm = 0;
    for (let n = K.gefahr.length - 1; n >= 0; n--) {
      const q = K.gefahr[n]; q.t += dt; let weg = q.t > q.d;
      if (q.t > 0 && q.art === 'kanone') { q.x += q.v * dt; if (Math.random() < 0.5) K.teile.push({ x: q.x, y: q.y, vx: 0, vy: -10, t: 0, d: 0.4, c: '#8a8a9a', g: 3 }); for (const k of K.leute) if (lebt(k) && !k.klebt && Math.abs(k.x - q.x) < 12 && q.y > k.y - k.h - 4 && q.y < k.y + 4 && !(k.unverT > 0)) { explosion({ team: -7, umwelt: true }, q.x, q.y, 30, 260, 2); weg = true; break; } }
      if (q.t > 0 && q.art === 'zapfen') { if (!q.los) { q.los = true; } q.vy += 700 * dt; q.y += q.vy * dt; const k = K.leute.find(o => lebt(o) && !o.klebt && !(o.unverT > 0) && Math.abs(o.x - q.x) < 9 && q.y > o.y - o.h && q.y < o.y); if (k) { frost(k, 1, null, 0, 40); weg = true; } if (fest(Math.floor(q.x / T), Math.floor(q.y / T)) || q.y > VH) weg = true; if (weg) { funken(q.x, q.y, 9, ['#8ad4ff', '#ffffff'], 70); Sound.sfx('klirr'); } }
      if (weg) K.gefahr.splice(n, 1);
    }
  }

  // =================================================================
  //  ABLAUF
  // =================================================================
  function update(dt) {
    t += dt; UI.update(dt);
    if (phase === 'lobby') return lobbyUpdate(dt);
    if (pause) return pauseUpdate();
    if (Input.pressed('pause') && (phase === 'kampf' || phase === 'start')) { pause = { sel: 0 }; Sound.sfx('klick'); return; }
    Regie.update(dt, false);   // Banner und Blitz weiterlaufen lassen
    for (let i = K.teile.length - 1; i >= 0; i--) { const p = K.teile[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt; if (p.t > p.d) K.teile.splice(i, 1); }
    for (let i = K.zahlen.length - 1; i >= 0; i--) if ((K.zahlen[i].t += dt) > 1) K.zahlen.splice(i, 1);
    if (K.meldung && (K.meldung.t -= dt) <= 0) K.meldung = null;
    if (phase === 'start') { if (Math.floor(t) !== Math.floor(t - dt) && t < 3.2) Sound.sfx('klick'); if (t > (K.leiter ? 3.6 : 2.4)) { phase = 'kampf'; t = 0; Sound.sfx('fertig'); } return; }
    if (phase === 'runde') { if (t > 1 && irgendwer() || t > 6) weiter(); return; }
    if (phase === 'ende' && K.leiter && K.leiter.punkte > 0 && Input.pressed('ability')) return Arcade.teilen('leiter', K.leiter.punkte, K.figur);
    if (phase === 'ende') { if (t > 1.2 && irgendwer()) { Sound.sfx('klick'); lobby(); } return; }
    if (K.stopp > 0) { K.stopp -= dt; return; }
    const z = K.sieger ? dt * 0.35 : dt;   // Zeitlupe beim letzten Treffer
    K.zeit += z; if (K.leiter && !K.sieger) K.leiter.zeit += z;
    K.leute.forEach(k => kaempferUpdate(k, z)); baelleUpdate(z); geschenkeUpdate(z); arenaUpdate(z);
    if (!K.sieger) {
      const teams = [...new Set(K.leute.filter(k => !k.raus).map(k => k.team))];
      if (teams.length <= 1) { K.sieger = { team: teams.length ? teams[0] : null }; K.endT = 0; }
    } else if ((K.endT += dt) > 1.5) rundeEnde();
  }
  const irgendwer = () => K.leute.some(k => k.geraet && (Input.geraet(k.geraet).wP || Input.geraet(k.geraet).sP)) || Input.pressed('act');
  function rundeEnde() {
    const s = K.sieger.team; K.leute.forEach(k => { if (k.team === s) k.punkte++; }); K.gewinner = K.leute.filter(k => k.team === s); t = 0;
    if (K.leiter) return leiterEnde(K.gewinner.some(k => k.geraet));
    phase = K.gewinner.some(k => k.punkte >= K.siege) ? 'ende' : 'runde'; Sound.sfx(phase === 'ende' ? 'legendaer' : 'fertig');
    if (phase === 'ende') { K.ehren = ehrungen(); if (window.Rekorde) Rekorde.melde('schneeSpiel', { menschen: K.leute.filter(k => k.geraet).length, sieg: K.gewinner.some(k => k.geraet), leute: K.leute }); }
  }
  function leiterEnde(sieg) {
    const l = K.leiter, ich = K.leute[0]; l.gewonnen = sieg;
    if (sieg) { l.punkte += 1000 + ich.leben * 250 + Math.max(0, 600 - Math.floor(K.zeit) * 10); l.nr++; } l.fertig = l.nr >= D().leiter.length; phase = sieg && !l.fertig ? 'runde' : 'ende'; Sound.sfx(sieg ? 'legendaer' : 'tod');
    if (phase === 'ende') { K.ehren = []; l.rekord = window.Rekorde ? Rekorde.leiter(l.punkte, l.nr, l.zeit, K.figur) : false; }
  }
  function weiter() { Sound.sfx('klick'); if (K.leiter) leiterRunde(); else rundeStart(); }
  function ehrungen() {
    const aus = []; for (const e of D().ehren) { const k = K.leute.slice().sort((a, b) => b.stat[e.id] - a.stat[e.id])[0]; if (k.stat[e.id] > 0) aus.push({ k, name: e.name, text: e.text(k.stat[e.id]) }); } return aus.slice(0, 5);
  }
  const PAUSE = () => ['Weiter', K.leiter ? 'Leiter neu starten' : 'Neue Partie', 'Zur Lobby', 'Zum Titel'];
  function pauseUpdate() {
    const P = PAUSE(); if (Input.pressed('up')) { pause.sel = (pause.sel + P.length - 1) % P.length; Sound.sfx('klick'); } if (Input.pressed('down')) { pause.sel = (pause.sel + 1) % P.length; Sound.sfx('klick'); }
    if (Input.pressed('pause')) { pause = null; return; } if (!Input.pressed('act')) return;
    const s = pause.sel; pause = null; Sound.sfx('klick'); if (s === 1) K.leiter ? leiterStart() : partieStart(); if (s === 2) lobby(); if (s === 3) { lobby(); Spiel.szene = 'titel'; }
  }
  function musik() { if (phase === 'lobby') return 'party'; if (phase === 'ende') return 'titel'; if (K.leiter && K.gegner.boss) return 'felix'; return K.zeit > R().blizzardAb ? 'boss' : ({ dorf: 'schnee1', front: 'schnee2', fluss: 'schnee1', hoehle: 'boss', stadion: 'schnee2', hanamura: 'schnee1' })[K.A.id] || 'lane'; }

  // =================================================================
  //  ZEICHNEN – Welt (384 × 208 Pixel)
  // =================================================================
  function schneemann(g, k) {
    const w = k.ruettel > 0 ? Math.round(zuf(-1.5, 1.5)) : 0, x = Math.round(k.x) + w, y = Math.round(k.y), knapp = k.eisT < 0.9 && Math.floor(k.eisT * 12) % 2;
    kreis(g, x, y - 7, 8, '#150d1c'); kreis(g, x, y - 18, 7, '#150d1c'); kreis(g, x, y - 7, 7, knapp ? '#ffffff' : '#dfeaff'); kreis(g, x, y - 18, 6, knapp ? '#ffffff' : '#eef5ff'); r(g, x + 2, y - 12, 4, 10, 'rgba(120,160,220,.35)');
    r(g, x - 6, y - 14, 12, 3, k.farbe); r(g, x + 2, y - 12, 3, 6, k.farbe); r(g, x + k.blick * 2 - 2, y - 20, 1, 2, '#150d1c'); r(g, x + k.blick * 2 + 1, y - 20, 1, 2, '#150d1c'); r(g, x + (k.blick > 0 ? 3 : -7), y - 18, 4, 2, '#ff8a2a');
    const f = def(k.figur).farben; r(g, x - 5, y - 26, 10, 3, f.a || f.h); r(g, x - 3, y - 29, 6, 3, f.a || f.h); r(g, x - 13, y - 12 + w, 6, 1, '#6a4a34'); r(g, x + 8, y - 12 - w, 6, 1, '#6a4a34');
  }
  function malKaempfer(g, k) {
    if (k.raus) { const G = k.geist; if (!G || phase === 'ende') return; const y = 40 + Math.sin(t * 3 + k.nr) * 2; r(g, G.x - 13, y, 26, 5, '#a83040'); r(g, G.x - 15, y + 7, 30, 1, '#ffd24a'); r(g, G.x - 13 * G.blick - 1, y - 6, 3, 8, '#a83040'); g.globalAlpha = 0.75; const im = Sprites.figur(k.figur, def(k.figur)).idle[G.blick < 0 ? 'l' : 'r']; g.drawImage(im, 0, 0, im.width, 18, Math.round(G.x - 9), Math.round(y - 17), im.width, 18); g.globalAlpha = 1; return; }
    if (k.tot > 0) return; if (k.eisT > 0) return schneemann(g, k);
    if (k.unverT > 0 && Math.floor(t * 14) % 2) return;
    const fr = Sprites.figur(k.figur, def(k.figur)), laeuft = k.amBoden && Math.abs(k.vx) > 14; let f = !k.amBoden ? 'sprung' : laeuft ? ['lauf1', 'idle', 'lauf2', 'idle'][Math.floor(k.animT * 13) % 4] : (t + k.nr) % 3.2 < 0.13 ? 'blink' : 'idle';
    if (k.klebt) { const im = fr.idle.r; g.drawImage(im, 0, 0, im.width, 19, Math.round(k.x - 9), Math.round(k.y - 16), im.width, 15); return; }
    if (k.duckt) { const im = fr.idle[k.blick < 0 ? 'l' : 'r']; g.drawImage(im, 0, 0, im.width, im.height, Math.round(k.x - 10), Math.round(k.y - 15), 20, 16); }
    else Welt.malFigurLebendig(g, fr, k.x, k.y, k.blick, f, { atem: laeuft ? (f === 'idle' ? -1 : 0) : k.amBoden && Math.sin(t * 2.6 + k.nr) > 0.3 ? 1 : 0, hoehe: k.landT > 0 ? -3 : k.vy < -160 ? 2 : 0 });
    const x = Math.round(k.x), y = Math.round(k.y), kopf = k.duckt ? 14 : 24;
    if (k.frost > 0) { r(g, x - 5, y - kopf, 10, 1 + Math.min(2, k.frost), '#ffffff'); if (k.frost > 1) { r(g, x - 6, y - kopf / 2, 3, 2, '#dfeaff'); r(g, x + 3, y - kopf / 2 - 2, 3, 2, '#ffffff'); } if (k.frost > 2) { r(g, x - 4, y - 5, 3, 2, '#ffffff'); r(g, x + 1, y - 8, 4, 2, '#dfeaff'); g.fillStyle = 'rgba(120,190,255,.28)'; g.fillRect(x - 7, y - kopf, 14, kopf); } }
    if (k.blitz > 0) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 7, y - kopf, 14, kopf); }
    if (k.schildT > 0) { const a = 0.5 + 0.2 * Math.sin(t * 14); for (let i = 0; i < 26; i++) { const w = i / 26 * 6.28 + t * 2; r(g, x + Math.cos(w) * 16, y - 12 + Math.sin(w) * 17, 2, 2, i % 2 ? `rgba(255,224,138,${a + 0.3})` : `rgba(255,255,255,${a})`); } g.fillStyle = `rgba(255,220,120,${a * 0.3})`; g.fillRect(x - 11, y - 24, 22, 24); }
    if (k.haltT > 0.12) { const p = Math.min(1, k.haltT / 0.5), rad = 1 + Math.round(p * 4); kreis(g, x - k.blick * 7, y - 20, rad + 1, '#150d1c'); kreis(g, x - k.blick * 7, y - 20, rad, p >= 1 && Math.floor(t * 16) % 2 ? '#ffe08a' : '#ffffff'); }
    else if (k.wurfT > 0) { r(g, x + k.blick * 7 - 1, y - 16, 4, 2, def(k.figur).farben.s || '#f1c9a5'); }
    if (k.items.riese) { kreis(g, x, y - 34, 6, '#150d1c'); kreis(g, x, y - 34, 5, '#eef5ff'); }
    if (k.betaeubt > 0) for (let i = 0; i < 3; i++) { const w = t * 6 + i * 2.1; r(g, x + Math.cos(w) * 9, y - 28 + Math.sin(w) * 3, 2, 2, '#ffd24a'); }
  }
  function malWelt(g) {
    g.imageSmoothingEnabled = false; const A = phase === 'lobby' ? D().arenen[Math.max(0, L.arena) || Math.floor(t / 7) % D().arenen.length] : K.A;
    Welt.malThema(g, A.thema, phase === 'lobby' ? t * 8 : 20 + Math.sin(t * 0.15) * 6, t);
    if (phase === 'lobby') { Welt.malThemaVorne(g, A.thema, t * 8, t, 1 / 60); g.fillStyle = 'rgba(8,5,20,.62)'; g.fillRect(0, 0, VW, VH); return; }
    g.fillStyle = A.id === 'hoehle' ? 'rgba(10,4,16,.45)' : A.id === 'hanamura' ? 'rgba(30,20,60,.16)' : 'rgba(8,5,22,.26)'; g.fillRect(0, 0, VW, VH);   // Hintergrund zurücknehmen: Figuren und Bälle besser sichtbar
    if (K.loch > 0 || A.rutsch) { g.drawImage(K.bild, 0, 0); const x = 160, warn = K.A.extra === 'eisloch' && K.loch <= 0 && K.extraT < 1.6; r(g, 0, 176, VW, 5, 'rgba(150,210,255,.75)'); for (let i = 0; i < 12; i++) r(g, 10 + i * 33, 178, 12, 1, '#ffffff'); if (warn) for (let i = 0; i < 9; i++) r(g, x + 2 + i * 7, 176 + (i % 3) * 3, 5, 2, Math.floor(t * 10) % 2 ? '#ffffff' : '#2a5aa0'); if (K.loch > 0) { r(g, x, 176, 64, 32, '#10244a'); for (let i = 0; i < 6; i++) r(g, x + 4 + i * 10 + Math.sin(t * 2 + i) * 2, 186 + (i % 3) * 6, 8, 1, '#4a80c8'); r(g, x - 2, 176, 3, 8, '#cfe8ff'); r(g, x + 63, 176, 3, 8, '#cfe8ff'); } }
    else g.drawImage(K.bild, 0, 0);
    for (const p of K.platten) { r(g, p.x, p.y, p.w, 5, '#26367a'); r(g, p.x, p.y, p.w, 2, '#8ac4ff'); r(g, p.x + 6, p.y + 5, p.w - 12, 2, '#121c44'); r(g, p.x + p.w / 2 - 3, p.y + 6, 6, 3 + Math.floor(t * 12) % 3, '#ffd27a'); }
    for (const b of K.bloecke) { r(g, b.x, b.y, b.w, b.h, '#150d1c'); for (let i = 0; i < 2; i++) { r(g, b.x + 1, b.y + 1 + i * 15, b.w - 2, 13, b.t < 1 && Math.floor(t * 10) % 2 ? '#ffffff' : '#7ac0ee'); r(g, b.x + 2, b.y + 2 + i * 15, 4, 2, '#e8f6ff'); r(g, b.x + 8, b.y + 9 + i * 15, 4, 2, '#4a90c8'); } }
    for (const b of K.boxen) { const x = Math.round(b.x), y = Math.round(b.y), c = D().geschenke[b.art].farbe; if (!b.liegt) { for (let i = 0; i < 9; i++) r(g, x - 9 + i * 2, y - 26 + Math.abs(i - 4), 2, 5, i % 2 ? '#ffffff' : c); r(g, x - 8, y - 21, 1, 11, '#cfd8f0'); r(g, x + 7, y - 21, 1, 11, '#cfd8f0'); } r(g, x - 6, y - 11, 12, 11, '#150d1c'); r(g, x - 5, y - 10, 10, 9, c); r(g, x - 1, y - 10, 2, 9, '#ffffff'); r(g, x - 5, y - 7, 10, 2, '#ffffff'); r(g, x - 3, y - 13, 2, 3, '#ffffff'); r(g, x + 1, y - 13, 2, 3, '#ffffff'); }
    for (const q of K.gefahr) {
      if (q.art === 'kanone') { if (q.t < 0) { if (Math.floor(q.t * 8) % 2) r(g, q.v > 0 ? 2 : VW - 12, q.y - 5, 10, 10, '#ff4a3a'); } else { kreis(g, q.x, q.y, 7, '#150d1c'); kreis(g, q.x, q.y, 6, '#3a3a4c'); r(g, q.x - 3, q.y - 4, 3, 2, '#8a8aa0'); } }
      if (q.art === 'zapfen') { const w = q.t < 0 ? Math.sin(q.t * 50) : 0; for (let i = 0; i < 14; i++) { const b = Math.max(1, 7 * (1 - i / 14)); r(g, q.x - b / 2 + w, q.y - 14 + i, b, 1, i % 4 ? '#8ad4ff' : '#e8f6ff'); } if (q.t < 0) r(g, q.x - 5, bodenY(q.x) - 1, 10, 1, 'rgba(255,90,90,.7)'); }
      if (q.art === 'welle') { const p = q.t / q.d; for (let i = 0; i < 40; i++) { const w = i / 40 * 6.28; r(g, q.x + Math.cos(w) * 84 * p, q.y + Math.sin(w) * 60 * p, 3, 3, `rgba(255,180,220,${1 - p})`); } }
      if (q.art === 'blitz') kreis(g, q.x, q.y, Math.round(q.r * (0.4 + q.t / q.d * 0.6)), `rgba(255,240,180,${0.6 * (1 - q.t / q.d)})`);
    }
    K.leute.filter(k => !k.klebt).forEach(k => malKaempfer(g, k)); K.leute.filter(k => k.klebt).forEach(k => malKaempfer(g, k));
    for (const b of K.baelle) { const x = Math.round(b.x), y = Math.round(b.y), rd = b.r; for (let i = 1; i < 4; i++) r(g, x - b.vx * 0.012 * i - 1, y - b.vy * 0.012 * i - 1, 2, 2, `rgba(255,255,255,${0.5 - i * 0.13})`); kreis(g, x, y, rd + 1, '#150d1c'); kreis(g, x, y, rd, b.lila ? '#e0a0ff' : b.ziel ? '#ffb45a' : '#ffffff'); if (b.von) r(g, x - 1, y + Math.max(0, rd - 2), 2, 1, b.von.farbe); if (rd > 4) r(g, x + 1, y + 1, 3, 2, '#b9d4ff'); }
    for (const p of K.teile) { g.globalAlpha = Math.max(0, 1 - p.t / p.d); r(g, p.x, p.y, p.g, p.g, p.c); } g.globalAlpha = 1;
    Welt.malThemaVorne(g, A.thema, 0, t, 1 / 60);
    if (K.sturm) { for (let i = 0; i < 60; i++) r(g, ((i * 53 + t * 260) % 420) - 20, (i * 37 + t * 180) % 210, 5, 1, 'rgba(255,255,255,.55)'); }
    if (Math.abs(K.wind || 0) > 20) for (let i = 0; i < 16; i++) r(g, (((i * 71 + t * K.wind * 3) % 420) + 420) % 420 - 20, (i * 47) % 190, 14, 1, 'rgba(255,255,255,.35)');
  }

  // =================================================================
  //  ZEICHNEN – Oberfläche
  // =================================================================
  const TASTEN = { tasten: 'A/D laufen · W springen · E werfen · Q Fähigkeit · S ducken', wasd: 'A/D · W · E werfen · Q', pfeile: 'Pfeile · [.] werfen · [-] Fähigkeit' };
  const geraetName = g => g === 'pfeile' ? 'Pfeiltasten' : g === 'wasd' ? 'WASD' : g === 'tasten' ? (Input.finger ? 'Finger' : 'Tastatur') : 'Controller ' + (+g.slice(3) + 1);
  function kopf(id, x, y, gr = 1) { const im = Sprites.figur(id, def(id)).idle.r; UI.h.bild(im, 0, 1, 18, 14, x, y, 18 * gr, 14 * gr); }
  function malLobby() {
    const h = UI.h, S = L.spieler, Z = ZEILEN(), G = h.GOLD; h.text('SCHNEEBALLSCHLACHT', 192, 7 + Math.sin(t * 2), 15, G, 'center');
    for (let n = 0; n < 4; n++) {
      const x = 10 + n * 92, s = S[n], bot = !s && L.modus !== 2 && n < S.length + (L.modus === 1 ? 4 : L.bots), farbe = D().farben[n]; h.panel(x, 28, 88, 80, s ? farbe : '#5a4a7a', s ? 'rgba(46,30,76,.94)' : 'rgba(20,12,34,.85)');
      if (s && !n) UI.feld(x, 28, 88, 80, px => { L.sel = 0; Input.tippe(px < x + 44 ? 'left' : 'right'); });
      if (s) {
        const F = D().figuren[s.figur], fr = Sprites.figur(s.figur, def(s.figur)), im = fr[Math.floor(t * 7) % 2 ? 'lauf1' : 'lauf2'].r; h.text('P' + (n + 1), x + 5, 32, 7, farbe); h.text(geraetName(s.geraet), x + 84, 33, 4.6, '#cfc6e8', 'right', false);
        h.bild(im, 0, 0, im.width, im.height, x + 29, 38, 30, 43); if (n || L.sel === 0) { h.text('◂', x + 10, 54, 9, G); h.text('▸', x + 73, 54, 9, G); }
        h.text(def(s.figur).name, x + 44, 81, 7.5, '#ffffff', 'center'); h.text('[' + (s.geraet.startsWith('pad') ? 'Y' : s.geraet === 'pfeile' ? '-' : 'Q') + '] ' + F.name, x + 44, 90.5, 4.8, G, 'center', false); h.umbrechen(F.info, 84, 3.9).slice(0, 2).forEach((q, i) => h.text(q, x + 44, 97 + i * 4.8, 3.9, '#d8d0f0', 'center', false));
        if (L.modus === 1) h.text('TEAM ' + (n % 2 ? 'B' : 'A'), x + 44, 33, 4.6, n % 2 ? '#8ad4ff' : '#ffb0a0', 'center', false);
      } else if (bot) { h.text('BOT', x + 44, 52, 11, '#8a7ab0', 'center'); h.text(D().bots[L.stufe].name, x + 44, 66, 5.5, '#8a7ab0', 'center'); h.text('Zufallsfigur', x + 44, 75, 4.6, '#6a5a90', 'center', false); }
      else h.text(L.modus === 2 ? '' : 'frei', x + 44, 62, 6, '#5a4a7a', 'center');
    }
    const wert = { figur: 'Figur: ' + def(S[0].figur).name, modus: 'Modus: ' + MODI[L.modus], bots: 'Bots: ' + (L.modus === 1 ? 4 - S.length : L.bots), stufe: 'Bot-Stärke: ' + D().bots[L.stufe].name, arena: 'Arena: ' + (L.arena < 0 ? 'Zufall' : D().arenen[L.arena].name), siege: 'Siege bis zum Titel: ' + L.siege, start: L.modus === 2 ? 'LEITER STARTEN' : 'LOS GEHT\'S!' };
    h.panel(102, 110, 180, L.modus === 2 ? 33 : 70, '#5a4a7a', 'rgba(20,12,34,.88)');
    Z.forEach((z, i) => { const a = i === L.sel, st = z === 'start'; UI.feld(102, 111 + i * 9.4, 180, st ? 12 : 9.4, x => { L.sel = i; Input.tippe(st ? 'act' : x < 192 ? 'left' : 'right'); }); h.text((a ? (st ? '▸ ' : '◂ ') : '') + wert[z] + (a ? (st ? ' ◂' : ' ▸') : ''), 192, 112.5 + i * 9.4 + (st ? 1.4 : 0), st ? 8.5 : 6.4, a ? G : st ? '#9aff9a' : '#d8d0f0', 'center'); });
    if (L.modus === 2) { h.umbrechen('Sieben Gegner, einer nach dem anderen. Oben wartet jemand mit einem Fragezeichen.', 260, 5.6).forEach((q, i) => h.text(q, 192, 146 + i * 8, 5.6, '#b8e0ff', 'center')); const B = window.Rekorde && Rekorde.stand().leiter; if (B) h.text('Bestwert: ' + B.punkte + ' Punkte (' + def(B.figur).name + ', Stufe ' + B.stufe + ')', 192, 166, 5.6, G, 'center'); }
    h.panel(8, 183, 368, 21, '#5a4a7a', 'rgba(20,12,34,.9)');
    h.text(L.modus === 2 || S.length >= 4 || Input.finger ? 'Mit vier Frost bist du ein Schneemann. Wer dann getroffen wird, zerspringt!' : S.some(s => s.geraet === 'pfeile') ? 'Mitspielen: Controller anschließen und A drücken. Aussteigen: Fähigkeits-Taste.' : 'MITSPIELEN?  Punkt-Taste [.] = 2. Spieler an der Tastatur  ·  Controller: A drücken', 192, 186, 5.2, '#ffe8a8', 'center', false);
    if (Input.finger && S.length < 2) return h.text('◀ ▶ laufen · ▲ springen · E werfen · Q ' + D().figuren[S[0].figur].name + ' · ▼ ducken · ☰ zurück', 192, 194.5, 4.7, '#cfc6e8', 'center', false);
    h.text(S.length > 1 ? 'P1: ' + (TASTEN[S[0].geraet] || 'Stick, A springen, X werfen, Y Fähigkeit') + (S[1].geraet === 'pfeile' ? '   |   P2: ' + TASTEN.pfeile : '') : TASTEN[S[0].geraet] || 'Stick laufen · A springen · X werfen · Y Fähigkeit', 192, 194.5, 4.7, '#cfc6e8', 'center', false);
  }
  function malHUD() {
    const h = UI.h, M = h.M, n = K.leute.length, b = 90, x0 = 192 - (n * b + (n - 1) * 4) / 2, f = (x, y, w, hh, c) => { M.fillStyle = c; M.fillRect(h.X(x), h.Y(y), w * h.S, hh * h.S); };
    K.leute.forEach((k, i) => {
      const x = x0 + i * (b + 4), y = 3; M.globalAlpha = k.raus ? 0.45 : 1; h.panel(x, y, b, 22, k.farbe, 'rgba(14,8,26,.82)'); kopf(k.figur, x + 2, y + 3, 1.1);
      h.text(k.name, x + 24, y + 2.5, 5.6, k.farbe, 'left', false); for (let q = 0; q < R().leben; q++) h.text('♥', x + b - 24 + q * 7, y + 2, 6, q < k.leben ? '#ff5a72' : '#3a2a44', 'left', false);
      for (let q = 0; q < R().frostMax; q++) f(x + 24 + q * 8, y + 10.5, 7, 3.6, q < k.frost ? (k.frost >= 3 ? '#ffffff' : '#8ad4ff') : 'rgba(255,255,255,.14)');
      for (let q = 0; q < R().munition; q++) f(x + 60 + q * 5, y + 10.8, 3.4, 3.4, q < k.munition ? '#ffffff' : 'rgba(255,255,255,.16)');
      const c = k.cd > 0 ? 1 - k.cd / (k.cdMax || k.F.cd) : 1; f(x + 24, y + 16.5, 62, 2, 'rgba(255,255,255,.15)'); f(x + 24, y + 16.5, 62 * klemm(c, 0, 1), 2, c >= 1 ? h.GOLD : '#7a6a9a');
      if (!K.leiter && K.siege > 1) for (let q = 0; q < k.punkte; q++) h.text('★', x + 76 - q * 7, y + 9.4, 5.5, h.GOLD, 'left', false); M.globalAlpha = 1;
    });
    // Pfeile über den Figuren (auch außerhalb des Bildes)
    for (const k of K.leute) { if (!lebt(k) || k.klebt) continue; const x = klemm(k.x, 8, 376), y = k.y - k.h - 13, oben = y < 26; h.text(k.geraet ? 'P' + (K.leute.filter(q => q.geraet).indexOf(k) + 1) : k.name, x, oben ? 28 : y, k.geraet ? 6 : 4.4, k.farbe, 'center'); if (k.geraet && !oben) h.text('▾', x, y + 5, 5, k.farbe, 'center'); }
    for (const k of K.leute) if (k.spruch && lebt(k)) { const w = h.breite(k.spruch.text, 5) + 7, x = klemm(k.x - w / 2, 2, 382 - w), y = Math.max(28, k.y - k.h - 25); f(x - 0.7, y - 0.7, w + 1.4, 10.4, '#150d1c'); f(x, y, w, 9, '#fff8e8'); h.text(k.spruch.text, x + 3.5, y + 2, 5, '#1a1020', 'left', false); }
    for (const z of K.zahlen) { M.globalAlpha = Math.max(0, 1 - z.t); h.text(z.text, klemm(z.x, 30, 354), z.y - z.t * 16, 7, z.farbe, 'center'); M.globalAlpha = 1; }
    if (K.meldung) { M.globalAlpha = Math.min(1, K.meldung.t * 2); const w = h.breite(K.meldung.text, 6) + 14; h.panel(192 - w / 2, 192, w, 12, K.meldung.farbe); h.text(K.meldung.text, 192, 194.6, 6, '#ffffff', 'center', false); M.globalAlpha = 1; }
  }
  function dunkel(a) { const h = UI.h; h.M.fillStyle = `rgba(6,3,14,${a})`; h.M.fillRect(h.X(0), h.Y(0), 384 * h.S, 208 * h.S); }
  function mal() {
    const h = UI.h, G = h.GOLD; if (phase === 'lobby') return malLobby(); if (phase !== 'ende') malHUD(); Regie.mal();
    if (phase === 'start') {
      const e = K.leiter && K.gegner, z = Math.ceil((e ? 3.6 : 2.4) - t); h.text(e ? 'GEGNER ' + (K.leiter.nr + 1) + ' / ' + D().leiter.length : 'RUNDE ' + K.runde + ' · ' + K.A.name.toUpperCase(), 192, 60, 13, G, 'center'); if (K.A.hinweis) h.text(K.A.hinweis, 192, 76, 6.5, '#ffb0a0', 'center');
      if (e) { const w = Math.min(320, h.breite(e.spruch, 6.5) + 52); h.panel(192 - w / 2, 88, w, 24, G); kopf(e.gegner[0], 192 - w / 2 + 5, 91, 1.35); h.text(def(e.gegner[0]).name + (e.gegner[1] ? ' & ' + def(e.gegner[1]).name : ''), 192 - w / 2 + 36, 91, 6, G); h.text(e.spruch, 192 - w / 2 + 36, 100, Math.min(6.5, 6.5 * (w - 44) / h.breite(e.spruch, 6.5)), '#ffffff'); }
      const p = 1 - (t % 1); h.text(z > 3 ? '' : String(z), 192, 118 - p * 4, 20 + p * 12, '#ffffff', 'center');
    }
    if (phase === 'kampf' && t < 0.8 && K.zeit < 0.9) h.text('WERFT!', 192, 86, 22, '#ffffff', 'center');
    if (K.sieger && phase === 'kampf') h.text('K.O.!', 192, 80 - Math.max(0, 0.3 - K.endT) * 60, 30, '#ff5a5a', 'center');
    if (phase === 'runde') {
      dunkel(0.5); const l = K.leiter; h.text(l ? 'GESCHAFFT!' : 'RUNDE AN ' + K.gewinner.map(k => k.name.toUpperCase()).join(' & '), 192, 58, 14, l ? G : (K.gewinner[0] || {}).farbe || '#fff', 'center');
      if (l) { h.text(l.punkte + ' Punkte', 192, 78, 9, '#ffffff', 'center'); const n = leiterListe()[l.nr]; h.text('Als Nächstes: ' + n.gegner.map(q => q === 'felix' ? '???' : def(q).name).join(' & '), 192, 94, 7, '#b8e0ff', 'center'); } else K.leute.forEach((k, i) => { h.text(k.name, 150, 80 + i * 13, 7.5, k.farbe, 'right'); h.text('★'.repeat(k.punkte) + '☆'.repeat(Math.max(0, K.siege - k.punkte)), 160, 80 + i * 13, 7.5, G); });
      UI.feld(0, 0, 384, 208, () => Input.tippe('act')); h.text(Input.finger ? 'Antippen: weiter' : 'E / A: weiter', 192, 140, 6, 'rgba(255,255,255,.7)', 'center');
    }
    if (phase === 'ende') malEnde();
    if (pause) { dunkel(0.55); h.panel(122, 60, 140, 82, G); h.text('PAUSE', 192, 66, 10, G, 'center'); PAUSE().forEach((o, i) => { UI.feld(122, 81 + i * 13, 140, 13, () => { pause.sel = i; Input.tippe('act'); }); h.text((i === pause.sel ? '▸ ' : '') + o + (i === pause.sel ? ' ◂' : ''), 192, 84 + i * 13, 7, i === pause.sel ? G : '#ffffff', 'center'); }); }
  }
  function malEnde() {
    const h = UI.h, G = h.GOLD, l = K.leiter, zur = Input.finger ? 'Antippen: zurück zur Lobby' : 'E / A: zurück zur Lobby'; dunkel(0.66); UI.feld(0, 0, 384, 208, () => Input.tippe('act'));
    if (l) {
      h.text(l.fertig ? 'LEITER BEZWUNGEN!' : 'AUSGEKNOCKT', 192, 34, 18, l.fertig ? G : '#ff8a8a', 'center'); h.text(l.fertig ? 'Felix schreibt „?“ und verlässt das Spiel.' : def(K.gegner.gegner[0]).name + ': „' + rnd2(D().figuren[K.gegner.gegner[0]].ko) + '“', 192, 58, 7, '#ffffff', 'center');
      kopf(K.figur, 164, 76, 3); h.text(l.punkte + ' Punkte', 192, 122, 13, '#ffffff', 'center'); h.text('Stufe ' + l.nr + ' von ' + D().leiter.length + ' · ' + zeitText(l.zeit), 192, 139, 7, '#b8e0ff', 'center'); if (l.rekord) h.text('NEUER BESTWERT!', 192, 152, 9, Math.floor(t * 4) % 2 ? G : '#ffffff', 'center');
      const z = Arcade.ziel; if (z && z.modus === 'leiter') h.text((l.punkte > z.wert ? 'HERAUSFORDERUNG GESCHLAGEN! Vorgelegt waren ' : 'Vorgelegt waren ') + Arcade.format('leiter', z.wert), 192, 166, 6.5, l.punkte > z.wert ? '#9aff9a' : '#ff9a9a', 'center');
      if (l.punkte > 0) UI.feld(60, 175, 264, 12, () => Input.tippe('ability')); if (l.punkte > 0) h.text((Input.finger ? 'Hier antippen' : 'Q / Y') + ': Ergebnis als Herausforderung kopieren', 192, 179, 6, G, 'center');
      return h.text(zur, 192, 189, 6, 'rgba(255,255,255,.7)', 'center');
    }
    h.text((K.gewinner.length > 1 ? 'TEAM ' : '') + K.gewinner.map(k => k.name.toUpperCase()).join(' & ') + ' GEWINNT!', 192, 32 + Math.sin(t * 3), 15, G, 'center');
    const reihe = K.leute.slice().sort((a, b) => b.punkte - a.punkte || b.stat.ko - a.stat.ko);
    reihe.forEach((k, i) => { const x = 192 - reihe.length * 26 + i * 52 + 26, ho = [26, 17, 10, 5][i], sieg = K.gewinner.includes(k), hop = sieg ? Math.abs(Math.sin(t * 6 + i)) * 7 : 0, fr = Sprites.figur(k.figur, def(k.figur)), im = (sieg && hop > 2 ? fr.sprung : fr.idle).r; h.panel(x - 20, 124 - ho, 40, ho, k.farbe, 'rgba(46,30,76,.95)'); h.text(String(i + 1), x, 126 - ho, 8, G, 'center'); h.bild(im, 0, 0, im.width, im.height, x - 15, 124 - ho - 41 - hop, 30, 43); h.text(k.name, x, 127, 6, k.farbe, 'center'); h.text(k.stat.ko + ' K.O.', x, 135, 5, '#ffffff', 'center', false); });
    (K.ehren || []).forEach((e, i) => { const x = i % 2 ? 196 : 188, y = 146 + Math.floor(i / 2) * 11; h.text(i % 2 ? e.name + ': ' + e.k.name + ' (' + e.text + ')' : e.name + ': ' + e.k.name + ' (' + e.text + ')', x, y, 5.2, e.k.farbe, i % 2 ? 'left' : 'right', false); });
    h.text(zur, 192, 190, 6, 'rgba(255,255,255,.7)', 'center');
  }
  const rnd2 = a => a[K.runde % a.length], zeitText = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  return { start, leiterWahl: () => { L.modus = 2; L.spieler.length = 1; if (L.spieler[0].geraet === 'wasd') L.spieler[0].geraet = 'tasten'; L.sel = 2; }, update, malWelt, mal, musik, get zustand() { return { phase, L, K, t }; } };
})();
window.Schneeball = Schneeball;
