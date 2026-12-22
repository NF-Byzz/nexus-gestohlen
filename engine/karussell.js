// =====================================================================
//  KARUSSELL – Auto-Schach-Epoche (Kapitel 3)
//  Zwei Overlays, Texte und Zahlen in DATA.tft (data/kapitel3/karussell.js):
//   'karussell': Draufsicht. Gegenstände kreisen. Schnapp dir den Pfannenwender,
//                bevor die anderen ihn kriegen. WASD/Pfeile laufen.
//   'tftshop'  : Double Up mit Partner. Einheiten kaufen (3 gleiche = 2 Sterne),
//                Eigenschaften und Items sammeln, dann läuft ein echter Auto-Kampf.
//                Sechs Runden (zwei davon gegen Kreaturen), Teamleben 20.
//  Start über Dialog/Objekt-Aktion: { aktion: 'karussell' } bzw. { aktion: 'tftshop' }
// =====================================================================
const Karussell = (() => {
  const D = () => DATA.tft;
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const partnerId = () => Spiel.figur === 'marian' ? 'felix' : 'marian';
  const partnerName = () => Spiel.sprecher(partnerId()).name;

  function starte(name, st) {
    if (name === 'tftshop' && !Spiel.flag('pfannenwender')) return Dialog.start(D().dialogOhnePfanne);
    if (name === 'karussell' && Spiel.flag('pfannenwender')) return Dialog.start(D().dialogSchonPfanne);
    UI.oeffne(name, st);
  }

  // =================================================================
  //  KARUSSELL (Draufsicht)
  // =================================================================
  const CX = 192, CY = 112, RX = 118, RY = 62;
  let ka = null;
  function kaStart() {
    const c = D().karussell;
    const sachen = c.gegenstaende.slice();
    // Pfannenwender an eine zufällige Stelle mischen
    for (let i = sachen.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sachen[i], sachen[j]] = [sachen[j], sachen[i]]; }
    ka = {
      t: 0, winkel: Math.random() * 6, ergebnis: null, endeT: 0,
      sachen: sachen.map((s, i) => ({ ...s, i, weg: false, traeger: s.id === 'pfanne' ? 'kayle' : ['gnar', 'poppy', 'ahri', 'garen', 'veigar', 'blitzcrank', 'rengar', 'lulu', 'zed'][i] })),
      ich: { x: CX, y: CY, frei: c.duFreiNach },
      bots: c.bots.map((b, i) => ({ ...b, x: CX + Math.cos(i * 2.1) * 14, y: CY + Math.sin(i * 2.1) * 10, ziel: null, hat: null })),
    };
    Sound.sfx('chor');
  }
  function sachePos(s) {
    const w = ka.winkel + s.i / ka.sachen.length * Math.PI * 2;
    return { x: CX + Math.cos(w) * RX, y: CY + Math.sin(w) * RY };
  }
  function kaUpdate(dt) {
    const c = D().karussell;
    ka.t += dt;
    if (ka.ergebnis) {
      ka.endeT += dt;
      if (ka.endeT > 1.2 && Input.pressed('act')) {
        UI.schliessen();
        if (ka.ergebnis === 'pfanne') { Spiel.setze('pfannenwender'); Spiel.gib('pfannenwender'); Dialog.start(c.dialogSieg); }
        else Dialog.start(c.dialogNiederlage);
      }
      return;
    }
    ka.winkel += dt * c.drehtempo;
    const frei = ka.sachen.filter(s => !s.weg);
    // Bots: laufen ab Sekunde 0 los, jeder zu seinem Lieblingsding
    for (const b of ka.bots) {
      if (b.hat) continue;
      if (!b.ziel || b.ziel.weg) b.ziel = b.will === 'pfanne' ? frei.find(s => s.id === 'pfanne') || rnd(frei) : rnd(frei.filter(s => s.id !== 'pfanne')) || rnd(frei);
      if (!b.ziel) continue;
      const p = sachePos(b.ziel), dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
      const v = b.tempo * (b.abgelenkt && Math.sin(ka.t * 1.3 + b.x) > 0.6 ? 0.2 : 1);   // Duettgesang macht zwischendurch Curls
      b.x += dx / d * v * dt; b.y += dy / d * v * dt;
      if (d < 8) { b.hat = b.ziel; b.ziel.weg = true; if (b.hat.id === 'pfanne') { ka.ergebnis = 'verloren'; UI.toast(b.name + ' hat den Pfannenwender!', '#ff9a9a'); Sound.sfx('daneben'); } }
    }
    // Ich: erst frei, wenn die Schranke aufgeht (die Besseren dürfen zuletzt)
    const ich = ka.ich;
    if (ka.t >= ich.frei) {
      let dx = 0, dy = 0;
      if (Input.held('left')) dx--; if (Input.held('right')) dx++;
      if (Input.held('up') || Input.held('jump')) dy--; if (Input.held('down')) dy++;
      const l = Math.hypot(dx, dy) || 1;
      ich.x = Math.max(CX - RX - 10, Math.min(CX + RX + 10, ich.x + dx / l * c.duTempo * dt));
      ich.y = Math.max(CY - RY - 10, Math.min(CY + RY + 10, ich.y + dy / l * c.duTempo * dt));
      for (const s of frei) {
        const p = sachePos(s);
        if (Math.hypot(p.x - ich.x, p.y - ich.y) < 10) {
          s.weg = true;
          if (s.id === 'pfanne') { ka.ergebnis = 'pfanne'; Sound.sfx('legendaer'); UI.wackeln(5); }
          else { ka.ergebnis = 'falsch'; ka.falsch = s; Sound.sfx('daneben'); }
          break;
        }
      }
    }
  }
  function kaMal() {
    const h = UI.h, M = h.M, S = h.S, c = D().karussell, zeit = performance.now() / 1000;
    const g = M;
    M.fillStyle = 'rgba(14,10,36,.94)'; M.fillRect(0, 0, M.canvas.width, M.canvas.height);
    // Bodenscheibe
    g.save(); g.translate(h.X(CX), h.Y(CY)); g.scale(1, RY / RX);
    g.fillStyle = '#2a2a5a'; g.beginPath(); g.arc(0, 0, (RX + 22) * S, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a3a7a'; g.beginPath(); g.arc(0, 0, (RX - 22) * S, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,210,74,.4)'; g.lineWidth = 2 * S; g.beginPath(); g.arc(0, 0, RX * S, 0, Math.PI * 2); g.stroke();
    g.restore();
    // Gegenstände
    for (const s of ka.sachen) {
      if (s.weg) continue;
      const p = sachePos(s), gold = s.id === 'pfanne';
      const hops = Math.abs(Math.sin(zeit * 5 + s.i)) * 2;
      M.fillStyle = 'rgba(0,0,0,.35)'; M.fillRect(h.X(p.x - 8), h.Y(p.y + 6), 16 * S, 3 * S);
      Regie.malBild(s.traeger, p.x - 11, p.y - 11 - hops, 22, 18);
      h.panel(p.x - 5, p.y - 21 - hops, 10, 10, gold ? '#ffd24a' : '#8a8ab8', gold ? 'rgba(120,90,10,.95)' : 'rgba(30,30,60,.95)');
      h.text(s.icon, p.x, p.y - 19.5 - hops, 6, gold ? '#ffe68a' : '#ffffff', 'center', false);
      if (gold && Math.floor(zeit * 4) % 2) { M.fillStyle = 'rgba(255,240,150,.5)'; M.fillRect(h.X(p.x + 5), h.Y(p.y - 9), 2 * S, 2 * S); }
    }
    // Figuren (kleine Kugeln mit Namen)
    const figur = (x, y, farbe, name, gross, bild) => {
      M.fillStyle = farbe; M.globalAlpha = 0.5; M.fillRect(h.X(x - 8), h.Y(y + 6), 16 * S, 3 * S); M.globalAlpha = 1;
      Regie.malBild(bild, x - 10, y - 11 - Math.abs(Math.sin(zeit * 8 + x * 0.1)) * 2, 20, 20);
      h.text(name, x, y + 10, gross ? 5 : 4.2, gross ? '#ffffff' : '#c8c0e0', 'center', false);
    };
    for (const b of ka.bots) figur(b.x, b.y, b.farbe, b.name + (b.hat ? ' ✔' : ''), false, b.bild);
    figur(ka.ich.x, ka.ich.y, '#9aff9a', Spiel.sprecher('player').name, true, Spiel.figur);
    if (ka.t < ka.ich.frei) {
      M.strokeStyle = '#ff6a6a'; M.lineWidth = S; M.strokeRect(h.X(ka.ich.x - 7), h.Y(ka.ich.y - 7), 14 * S, 14 * S);
      h.text(c.schrankeText + ' ' + Math.ceil(ka.ich.frei - ka.t), 192, 186, 6, '#ff9a9a', 'center', false);
    }
    h.text('KARUSSELL', 192, 8, 11, '#ffd24a', 'center');
    h.text(c.ziel, 192, 22, 5.5, '#ffffff', 'center', false);
    if (ka.ergebnis) {
      h.panel(92, 80, 200, 50, ka.ergebnis === 'pfanne' ? '#ffd24a' : '#ff6a6a', 'rgba(20,14,40,.97)');
      const txt = ka.ergebnis === 'pfanne' ? c.textSieg : ka.ergebnis === 'falsch' ? c.textFalsch.replace('{ding}', ka.falsch.name) : c.textVerloren;
      h.umbrechen(txt, 186, 5.5).forEach((z, i) => h.text(z, 192, 86 + i * 8, 5.5, '#ffffff', 'center', false));
      if (ka.endeT > 1.2) h.text('[E] Weiter', 192, 120, 5, 'rgba(255,255,255,.7)', 'center', false);
    } else h.text('WASD/Pfeile laufen · Lauf in den Pfannenwender', 192, 198, 5, 'rgba(255,255,255,.55)', 'center', false);
  }
  UI.registriere('karussell', { start: kaStart, update: kaUpdate, mal: kaMal });

  // =================================================================
  //  AUTO-KAMPF: läuft in festen Schritten, damit er auch ohne Bild
  //  durchgerechnet werden kann (Karussell.simulieren für den Balance-Test)
  // =================================================================
  const einheit = id => D().einheiten.find(e => e.id === id);
  const FELD = { x0: 20, x1: 364, y0: 46, y1: 140 };
  function traitsVon(brett) {   // zählt verschiedene Einheiten pro Eigenschaft
    const n = {}; [...new Set(brett.map(u => u.id))].forEach(id => einheit(id).traits.forEach(t => { n[t] = (n[t] || 0) + 1; }));
    return Object.keys(n).map(t => { const T = D().traits[t]; let st = 0; T.ab.forEach(a => { if (n[t] >= a) st++; }); return { id: t, n: n[t], stufe: st, naechste: T.ab[st] || T.ab[T.ab.length - 1], wert: st ? T.wert[st - 1] : 0 }; }).sort((a, b) => b.stufe - a.stufe || b.n - a.n);
  }
  function aufstellen(brett, team) {
    const tr = {}; traitsVon(brett).forEach(t => { tr[t.id] = t.wert; });
    const nah = brett.filter(u => einheit(u.id).reich < 50), fern = brett.filter(u => einheit(u.id).reich >= 50), liste = [];
    const setz = (gruppe, tiefe) => gruppe.forEach((u, i) => {
      const e = einheit(u.id), m = Math.pow(1.75, u.stern - 1), hatT = t => e.traits.includes(t) && tr[t], it = k => (u.items || []).filter(x => x === k).length;
      const max = Math.round((e.hp * m + it('guertel') * 350) * (1 + (hatT('schlaeger') || 0))), spalte = tiefe + Math.floor(i / 5) * 26, y = FELD.y0 + 10 + (Math.min(5, gruppe.length) === 1 ? 40 : (i % 5) * (80 / Math.max(1, Math.min(5, gruppe.length) - 1)));
      const q = { id: u.id, bild: u.bild, e, team, stern: u.stern, items: u.items || [], x: team ? 384 - spalte : spalte, y, hp: max, max, atk: e.atk * m + it('schwert') * 25, tempo: e.tempo * (1 + (hatT('wild') || 0) + it('bogen') * 0.3), reich: e.reich, block: (hatT('ritter') || 0) + it('weste') * 15, weicht: hatT('yordle') || 0, krit: (hatT('assassine') || 0) + it('handschuh') * 0.3, zauber: 1 + (hatT('zauberer') || 0), heilt: tr.nudel || 0, mana: 0, manaRate: 1 + it('traene'), cd: 0.2 + Math.random() * 0.4, betaeubt: 0, huhn: 0, schild: 0, heilig: 0, hieb: 0, treffer: 0, gross: 1, m };
      if (hatT('assassine')) { q.x = team ? 40 : 344; q.sprung = 0.5; }
      liste.push(q);
    });
    setz(nah, 150); setz(fern, 78); return liste;
  }
  function kampfNeu(a, b, hilfe) { return { t: 0, u: aufstellen(a, 0).concat(aufstellen(b, 1)), pfeile: [], fx: [], zahlen: [], hilfe, fertig: null }; }
  const lebt = (K, team) => K.u.filter(q => q.team === team && q.hp > 0);
  function wehtun(K, q, n, von, art) {
    if (q.hp <= 0 || q.heilig > 0) return;
    if (art === 'hieb' && Math.random() < q.weicht) { K.zahlen.push({ x: q.x, y: q.y - 18, n: 'daneben', c: '#ffd8a0', t: 0 }); return; }
    n = Math.max(4, n - (art === 'hieb' ? q.block : q.block * 0.4));
    if (q.schild > 0) { const s = Math.min(q.schild, n); q.schild -= s; n -= s; }
    q.hp -= n; q.treffer = 0.15; q.mana += n / q.max * 90;
    if (n >= 1) K.zahlen.push({ x: q.x + (Math.random() * 10 - 5), y: q.y - 18, n: Math.round(n), c: art === 'kraft' ? '#d8a0ff' : art === 'krit' ? '#ffd24a' : '#ffffff', t: 0 });
    if (q.hp <= 0) { for (let i = 0; i < 10; i++) K.fx.push({ art: 'punkt', x: q.x, y: q.y - 8, vx: Math.random() * 80 - 40, vy: Math.random() * -60, t: 0, d: 0.5, c: '#ffffff' }); K.tote = (K.tote || 0) + 1; K.ton = 'staub'; if (von) von.mana += 15; }
  }
  function kraft(K, q, ziel) {
    const g = lebt(K, 1 - q.team), F = lebt(K, q.team), s = (n) => n * q.m * q.zauber, r1 = a => a[Math.floor(Math.random() * a.length)], tu = (z, n) => wehtun(K, z, s(n), q, 'kraft');
    K.fx.push({ art: 'ruf', x: q.x, y: q.y - 26, text: q.e.ruf || '!', t: 0, d: 1.1 }); K.fx.push({ art: 'ring', x: q.x, y: q.y - 8, r: 22, t: 0, d: 0.35, c: '#7ad8ff' }); K.ton = 'faehigkeit';
    const umkreis = (x, y, r, n) => { g.forEach(z => { if (Math.hypot(z.x - x, z.y - y) < r) tu(z, n); }); K.fx.push({ art: 'ring', x, y: y - 6, r, t: 0, d: 0.45, c: '#ffb04a' }); };
    let k = q.e.kraft; if (k === 'zufall') k = r1(['bombe', 'huhn', 'nichts', 'heil']);
    switch (k) {
      case 'wirbel': umkreis(q.x, q.y, 44, 130); break;
      case 'schlag': tu(ziel, 240); K.fx.push({ art: 'hieb', x: ziel.x, y: ziel.y - 8, t: 0, d: 0.25 }); break;
      case 'biss': tu(ziel, 170); q.hp = Math.min(q.max, q.hp + s(170)); break;
      case 'bombe': umkreis(ziel.x, ziel.y, 36, 130); break;
      case 'strahl': { const dx = ziel.x - q.x, dy = ziel.y - q.y, l = Math.hypot(dx, dy) || 1; g.forEach(z => { const a = ((z.x - q.x) * dx + (z.y - q.y) * dy) / l, b = Math.abs((z.x - q.x) * dy - (z.y - q.y) * dx) / l; if (a > 0 && b < 18) tu(z, 165); }); K.fx.push({ art: 'strahl', x: q.x, y: q.y - 8, x2: q.x + dx / l * 260, y2: q.y - 8 + dy / l * 260, t: 0, d: 0.35, c: '#7ad8ff' }); break; }
      case 'huhn': { const z = g.slice().sort((a, b) => b.atk - a.atk)[0]; if (z) { z.huhn = 2.6; z.betaeubt = 2.6; tu(z, 60); } break; }
      case 'haken': { const z = g.slice().sort((a, b) => Math.abs(b.x - q.x) - Math.abs(a.x - q.x))[0]; if (z) { K.fx.push({ art: 'strahl', x: q.x, y: q.y - 8, x2: z.x, y2: z.y - 8, t: 0, d: 0.3, c: '#ffd24a' }); z.x = q.x + (q.team ? -20 : 20); z.y = q.y; z.betaeubt = 1.5; tu(z, 150); q.ziel = z; } break; }
      case 'nuke': tu(ziel, 460); K.fx.push({ art: 'ring', x: ziel.x, y: ziel.y - 8, r: 26, t: 0, d: 0.5, c: '#c86aff' }); break;
      case 'schild': q.schild = s(320); umkreis(q.x, q.y, 34, 80); break;
      case 'blitz': g.slice().sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)).slice(0, 4).forEach(z => { tu(z, 130); K.fx.push({ art: 'strahl', x: q.x, y: q.y - 10, x2: z.x, y2: z.y - 8, t: 0, d: 0.3, c: '#ffff9a' }); }); break;
      case 'riese': q.gross = 1.7; q.max += s(450); q.hp += s(450); q.atk *= 1.25; umkreis(q.x, q.y, 46, 150); q.e = Object.assign({}, q.e, { kraft: 'wirbel' }); break;
      case 'nova': g.forEach(z => tu(z, 150)); K.fx.push({ art: 'nova', t: 0, d: 0.6, c: q.team ? '#ff7a9a' : '#7a9aff' }); break;
      case 'fressen': tu(ziel, 420); if (ziel.hp <= 0) { q.max += 250; q.hp += 250; q.gross = Math.min(1.8, q.gross + 0.2); } break;
      case 'unverwundbar': F.sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, 2).forEach(z => { z.heilig = 1.8; }); umkreis(ziel.x, ziel.y, 40, 140); break;
      case 'heil': F.forEach(z => { z.hp = Math.min(z.max, z.hp + s(120)); }); break;
      case 'curl': q.atk *= 1.12; q.hp = Math.min(q.max, q.hp + 160); umkreis(q.x, q.y, 48, 150); break;
    }
  }
  function kampfSchritt(K, dt) {
    K.t += dt;
    for (const l of [K.fx, K.zahlen]) for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.t += dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; } if (p.t > (p.d || 0.7)) l.splice(i, 1); }
    if (K.fertig) return;
    if (K.hilfe && K.t > 6 && !K.hilfeDa && lebt(K, 0).length) { K.hilfeDa = true; const h = aufstellen([K.hilfe], 0)[0]; h.x = 60; h.y = 92; h.heilig = 0.8; K.u.push(h); K.fx.push({ art: 'ring', x: 60, y: 84, r: 40, t: 0, d: 0.6, c: '#9aff9a' }); K.neuHilfe = true; }
    const eile = K.t > 22 ? 1 + (K.t - 22) * 0.12 : 1;   // Nachspielzeit: alles tut mehr weh
    for (const q of K.u) {
      if (q.hp <= 0) continue;
      for (const n of ['betaeubt', 'huhn', 'heilig', 'hieb', 'treffer', 'sprung']) q[n] = Math.max(0, (q[n] || 0) - dt);
      if (q.heilt && K.t < 22) q.hp = Math.min(q.max, q.hp + q.max * q.heilt * dt);
      if (q.betaeubt > 0 || q.sprung > 0) continue;
      if (!q.ziel || q.ziel.hp <= 0) q.ziel = lebt(K, 1 - q.team).sort((a, b) => Math.hypot(a.x - q.x, (a.y - q.y) * 1.3) - Math.hypot(b.x - q.x, (b.y - q.y) * 1.3))[0];
      const z = q.ziel; if (!z) continue;
      const dx = z.x - q.x, dy = z.y - q.y, l = Math.hypot(dx, dy) || 1; q.blick = Math.sign(dx) || q.blick || 1;
      if (l > q.reich + 4) {
        q.x += dx / l * 62 * dt; q.y += dy / l * 62 * dt; q.laeuft = true;
        for (const o of K.u) if (o !== q && o.hp > 0 && o.team === q.team) { const ax = q.x - o.x, ay = q.y - o.y, al = Math.hypot(ax, ay) || 1; if (al < 15) { q.x += ax / al * 30 * dt; q.y += ay / al * 30 * dt; } }
        q.y = Math.max(FELD.y0, Math.min(FELD.y1, q.y)); continue;
      }
      q.laeuft = false;
      if (q.mana >= 100 && q.e.kraft) { q.mana = 0; kraft(K, q, z); continue; }
      q.cd -= dt * q.tempo; if (q.cd > 0) continue;
      q.cd = 1; q.hieb = 0.2; q.mana += 20 * q.manaRate;
      const kr = Math.random() < q.krit, n = q.atk * (0.9 + Math.random() * 0.2) * (kr ? 2 : 1) * eile;
      if (q.reich >= 50) K.pfeile.push({ x: q.x, y: q.y - 9, z, n, von: q, art: kr ? 'krit' : 'hieb' }); else { wehtun(K, z, n, q, kr ? 'krit' : 'hieb'); if (!K.ton) K.ton = 'klick'; }
    }
    for (let i = K.pfeile.length - 1; i >= 0; i--) { const p = K.pfeile[i], dx = p.z.x - p.x, dy = p.z.y - 8 - p.y, l = Math.hypot(dx, dy) || 1; p.x += dx / l * 230 * dt; p.y += dy / l * 230 * dt; if (l < 6) { wehtun(K, p.z, p.n, p.von, p.art); K.pfeile.splice(i, 1); } }
    const a = lebt(K, 0).length, b = lebt(K, 1).length;
    if (!a || !b || K.t > 60) K.fertig = a && (!b || a >= b) ? 'sieg' : 'niederlage';
  }
  function simulieren(a, b, hilfe) { const K = kampfNeu(a, b, hilfe); while (!K.fertig) kampfSchritt(K, 1 / 30); return K.fertig === 'sieg'; }
  const gegnerBrett = g => g.team.map(s => { const [id, st] = s.split(':'); return { id, stern: +st || 1 }; });

  // =================================================================
  //  SHOP + BRETT (Double Up)
  // =================================================================
  let sp = null;
  const plaetze = () => sp.runde + 1 + (Spiel.flag('pfannenwender') ? 1 : 0);

  function sagen(wer, text) { sp.chat.unshift({ wer, text }); sp.chat.length = Math.min(sp.chat.length, 3); }
  function shopFuellen() {
    const c = D().shop.chancen[sp.runde - 1];
    sp.shop = Array.from({ length: 5 }, () => { let w = Math.random(), k = 0; while (k < 4 && w >= c[k]) w -= c[k++]; return rnd(D().einheiten.filter(e => e.kosten === k + 1)).id; });
  }
  function shopStart(st) {
    const c = D().shop;
    sp = { runde: 1, gold: c.startGold, hp: c.teamLeben, brett: [], items: [], shop: [], sel: 0, reihe: 0, chat: [], phase: 'plan', kampf: null, rerolls: 0, niederlagen: 0, st };
    shopFuellen(); sagen(partnerName(), rnd(c.partnerStart)); Sound.sfx('karte');
  }
  function kaufen(i) {
    const id = sp.shop[i]; if (!id) return;
    const e = einheit(id);
    if (sp.gold < e.kosten) { sagen('Shop', 'Zu wenig Gold.'); Sound.sfx('daneben'); return; }
    const gleiche = sp.brett.filter(u => u.id === id && u.stern === 1).length;   // ein Kauf, der zum Aufstieg führt, passt immer
    if (sp.brett.length >= plaetze() && gleiche < 2) { sagen('Shop', 'Brett voll! Verkaufe erst (S, dann E).'); Sound.sfx('daneben'); return; }
    sp.gold -= e.kosten; sp.shop[i] = null; sp.brett.push({ id, stern: 1, items: [], neu: performance.now() }); Sound.sfx('klick');
    zusammenfuegen(id);
  }
  function zusammenfuegen(id) {
    for (const stern of [1, 2]) {
      const gl = sp.brett.filter(u => u.id === id && u.stern === stern).slice(0, 3); if (gl.length < 3) continue;
      const items = gl.flatMap(u => u.items); sp.brett = sp.brett.filter(u => !gl.includes(u));
      sp.brett.push({ id, stern: stern + 1, items: items.slice(0, D().shop.itemsProUnit), neu: performance.now() }); sp.items.push(...items.slice(D().shop.itemsProUnit));
      Sound.sfx('legendaer'); UI.wackeln(4); if (stern === 2) Spiel.setze('tft_dreistern');
      sagen(partnerName(), rnd(D().shop.partnerStern).replace('{einheit}', einheit(id).name).replace('{n}', stern + 1));
    }
  }
  function verkaufen(i) {
    const u = sp.brett[i]; if (!u) return;
    sp.gold += einheit(u.id).kosten * Math.pow(3, u.stern - 1); sp.items.push(...u.items);
    sp.brett.splice(i, 1); Sound.sfx('staub'); sp.sel = Math.min(sp.sel, Math.max(0, sp.brett.length - 1));
  }
  function anlegen(i) {
    const u = sp.brett[i]; if (!u || !sp.items.length) return Sound.sfx('daneben');
    if (u.items.length >= D().shop.itemsProUnit) { sagen('Shop', 'Mehr passt da nicht dran.'); return Sound.sfx('daneben'); }
    const it = sp.items.shift(); u.items.push(it); Sound.sfx('item'); sagen('Shop', einheit(u.id).name + ' trägt jetzt: ' + D().items[it].name + ' (' + D().items[it].info + ')');
  }
  function wuerfeln() {
    const c = D().shop;
    if (sp.gold < c.rerollKosten) { sagen('Shop', 'Zu wenig Gold.'); Sound.sfx('daneben'); return; }
    sp.gold -= c.rerollKosten; sp.rerolls++; shopFuellen(); Sound.sfx('karte');
    if (sp.rerolls === 1 || sp.rerolls % 3 === 0) sagen('David', rnd(c.davidReroll));
    else if (sp.rerolls % 2 === 0) sagen(partnerName(), rnd(c.partnerReroll));
  }
  function kampfStart() {
    const c = D().shop, g = c.gegner[sp.runde - 1];
    sp.phase = 'kampf'; sp.gegner = g; sp.kampf = kampfNeu(sp.brett, gegnerBrett(g), sp.runde >= 4 ? { id: partnerId() === 'felix' ? 'felix' : 'patze', stern: 1, bild: partnerId() } : null); sp.endeT = 0;
    Sound.sfx('trommel');
    if (sp.runde === 6) Regie.intro({ name: 'Duettgesang & Hantel', titel: 'Letzte Runde', farbe: '#c85a9a', bild: 'duettgesang', spruch: '„Chat, das hier ist für 14 Monate Sub.“' });
  }
  function kampfEnde() {
    const c = D().shop, sieg = sp.kampf.fertig === 'sieg', letzte = sp.runde >= c.gegner.length;
    if (sieg) { sagen(partnerName(), rnd(c.partnerSieg)); Spiel.zaehle('tftSiege'); if (sp.gegner.pve) { const n = sp.runde === 1 ? 1 : 2; for (let i = 0; i < n; i++) { const it = rnd(Object.keys(D().items)); sp.items.push(it); sagen('Beute', c.itemText.replace('{item}', D().items[it].name)); } sp.gold += 2; } }
    else { sp.hp -= c.schadenNiederlage; sp.niederlagen++; sagen(partnerName(), rnd(c.partnerNiederlage)); }
    if (sp.hp <= 0) { sp.phase = 'aus'; Sound.sfx('tod'); return; }
    if (letzte && sieg) { sp.phase = 'gewonnen'; Sound.sfx('fertig'); return; }
    if (!letzte) sp.runde++;   // die letzte Runde wird wiederholt, bis sie sitzt oder das Teamleben weg ist
    sp.gold += c.einkommen + Math.min(c.maxZins, Math.floor(sp.gold / 10)) + (sieg ? 1 : 0);
    if (Math.random() < 0.5) { sp.gold += 2; sagen(partnerName(), c.partnerGeschenk); }
    sp.phase = 'plan'; sp.kampf = null; shopFuellen();
  }
  function shopUpdate(dt) {
    if (sp.phase === 'kampf') {
      const K = sp.kampf; kampfSchritt(K, dt); if (K.ton && !K.fertig) Sound.sfx(K.ton); K.ton = null;
      if (K.neuHilfe) { K.neuHilfe = false; UI.toast(D().shop.verstaerkung.replace('{partner}', partnerName()), '#9aff9a'); Sound.sfx('quest'); }
      if (K.fertig) { if (!sp.endeT) { Sound.sfx(K.fertig === 'sieg' ? 'fertig' : 'tod'); UI.wackeln(6); } sp.endeT += dt; if (sp.endeT > 0.8 && Input.pressed('act')) kampfEnde(); }
      return;
    }
    if (sp.phase === 'aus' || sp.phase === 'gewonnen') {
      if (Input.pressed('act')) {
        const c = D().shop, s = sp; UI.schliessen(); sp = null;
        if (s.phase === 'gewonnen') { Spiel.setze('tft_gewonnen'); if (!s.rerolls) Spiel.setze('tft_ohne_reroll'); if (!s.niederlagen) Spiel.setze('tft_perfekt'); Spiel.speichern(); Dialog.start(c.dialogSieg); }
        else Dialog.start(c.dialogNiederlage);
      }
      return;
    }
    if (Input.pressed('pause')) return UI.schliessen();
    // Planung: oben Shop (5) + Würfeln + Kampf, unten Brett
    if (Input.pressed('up')) { sp.reihe = 1; if (!sp.brett.length) sp.reihe = 0; sp.sel = Math.min(sp.sel, sp.reihe ? sp.brett.length - 1 : 6); }
    if (Input.pressed('down')) { if (sp.reihe === 1) { sp.reihe = 0; sp.sel = Math.min(sp.sel, 6); } else if (sp.brett.length) { sp.reihe = 1; sp.sel = Math.min(sp.sel, sp.brett.length - 1); } }
    const n = sp.reihe ? sp.brett.length : 7;
    if (Input.pressed('left')) { sp.sel = (sp.sel + n - 1) % n; Sound.sfx('klick'); }
    if (Input.pressed('right')) { sp.sel = (sp.sel + 1) % n; Sound.sfx('klick'); }
    if (Input.pressed('ult')) wuerfeln();
    if (Input.pressed('ability') && sp.items.length) { if (sp.reihe) anlegen(sp.sel); else if (sp.brett.length) { sp.reihe = 1; sp.sel = 0; } }
    if (Input.pressed('act')) {
      if (sp.reihe === 1) verkaufen(sp.sel);
      else if (sp.sel < 5) kaufen(sp.sel);
      else if (sp.sel === 5) wuerfeln();
      else if (sp.brett.length) kampfStart();
      else { sagen(partnerName(), 'Ohne Einheiten? Mutig. Nein.'); Sound.sfx('daneben'); }
    }
    if (sp.reihe === 1 && !sp.brett.length) { sp.reihe = 0; sp.sel = 0; }
  }

  const RAHMEN = ['#9a9aa6', '#a8a8b4', '#5ab45a', '#4a8ae8', '#c85ae8', '#ffb02a'];
  const bildVon = id => einheit(id).bild || id;
  function malEinheit(id, x, y, b, u, markiert) {
    const h = UI.h, e = einheit(id), hoch = b * 1.2, neu = u && u.neu ? Math.max(0, 1 - (performance.now() - u.neu) / 400) : 0;
    h.panel(x, y - neu * 6, b, hoch, markiert ? '#ffffff' : RAHMEN[e.kosten], markiert ? 'rgba(70,60,110,.98)' : 'rgba(30,24,50,.96)');
    Regie.malBild(bildVon(id), x + 3, y + 2 - neu * 6, b - 6, b * 0.66);
    h.text(e.name, x + b / 2, y + hoch - 14, Math.min(4.6, 4.6 * (b - 3) / h.breite(e.name, 4.6)), '#ffffff', 'center', false);
    h.text(u ? '★'.repeat(u.stern) : e.kosten + ' Gold', x + b / 2, y + hoch - 7.5, 4.8, u ? ['', '#c8c8d4', '#ffd24a', '#ff8af0'][u.stern] : '#ffe68a', 'center', false);
    e.traits.forEach((t, i) => { h.M.fillStyle = D().traits[t].farbe; h.M.fillRect(h.X(x + 2 + i * 4), h.Y(y + 2), 3 * h.S, 3 * h.S); });
    if (u) u.items.forEach((it, i) => { h.panel(x + b - 8 - i * 8, y + 1, 7, 7, '#ffd24a', '#2a2040'); h.text(D().items[it].icon, x + b - 4.5 - i * 8, y + 2, 4.5, '#ffffff', 'center', false); });
  }
  function shopMal() {
    if (!sp) return;
    if (sp.phase === 'kampf') return kampfMal();
    const h = UI.h, M = h.M, c = D().shop, g = c.gegner[sp.runde - 1];
    M.fillStyle = 'rgba(12,10,30,.97)'; M.fillRect(0, 0, M.canvas.width, M.canvas.height);
    h.text('RUNDE ' + sp.runde + '/' + c.gegner.length + ': ' + g.name, 8, 4, 7, g.pve ? '#9aff9a' : '#ffd24a', 'left');
    h.text('Gold ' + sp.gold + '   ♥ ' + sp.hp, 376, 4, 7, '#ffffff', 'right', false);
    gegnerBrett(g).forEach((u, i) => { h.panel(8 + i * 21, 15, 19, 17, '#6a3a4a', 'rgba(50,20,34,.9)'); Regie.malBild(bildVon(u.id), 9.5 + i * 21, 16, 16, 13); if (u.stern > 1) h.text('★★', 17.5 + i * 21, 27, 3.8, '#ffd24a', 'center', false); });
    h.text('Gegner. (Marian: „Ich hab nicht gescoutet. Du hast das nie gesehen.“)', 160, 21, 4.6, '#a89ac8', 'left', false);
    // Eigenschaften links, Brett rechts
    h.text('EIGENSCHAFTEN', 8, 37, 4.8, '#9ad8ff', 'left', false);
    traitsVon(sp.brett).slice(0, 7).forEach((t, i) => { const T = D().traits[t.id], y = 44 + i * 7.6; M.fillStyle = t.stufe ? T.farbe : 'rgba(255,255,255,.18)'; M.fillRect(h.X(8), h.Y(y), 4 * h.S, 5.5 * h.S); h.text(T.name + ' ' + t.n + '/' + t.naechste, 14, y, 4.8, t.stufe ? '#ffffff' : '#8a80a8', 'left', false); });
    h.text('BRETT ' + sp.brett.length + '/' + plaetze(), 76, 37, 4.8, '#9ad8ff', 'left', false);
    if (sp.items.length) h.text('Item bereit: ' + D().items[sp.items[0]].name + ' (' + D().items[sp.items[0]].info + ')' + (sp.items.length > 1 ? ' +' + (sp.items.length - 1) : '') + ' → Q', 376, 37, 4.8, '#ffd24a', 'right', false);
    const bb = Math.min(38, 300 / plaetze() - 2);
    for (let i = 0; i < plaetze(); i++) { const x = 76 + i * (bb + 2), u = sp.brett[i]; if (u) malEinheit(u.id, x, 45, bb, u, sp.reihe === 1 && sp.sel === i); else h.panel(x, 45, bb, bb * 1.2, '#3a3a5a', 'rgba(20,18,36,.8)'); }
    // Shop
    sp.shop.forEach((id, i) => { const x = 8 + i * 46, y = 101, an = sp.reihe === 0 && sp.sel === i; if (id) { const drei = sp.brett.filter(u => u.id === id && u.stern === 1).length; if (drei >= 2) { M.fillStyle = 'rgba(255,210,74,' + (0.4 + 0.3 * Math.sin(performance.now() / 150)) + ')'; M.fillRect(h.X(x - 2), h.Y(y - 2), 47 * h.S, 55.6 * h.S); } malEinheit(id, x, y, 43, null, an); } else h.panel(x, y, 43, 51.6, an ? '#ffffff' : '#2a2a3a', 'rgba(20,18,36,.6)'); });
    const knopf = (i, y, txt, farbe) => { const an = sp.reihe === 0 && sp.sel === i; h.panel(244, y, 132, 23, an ? '#ffffff' : farbe, an ? 'rgba(90,70,130,.98)' : 'rgba(30,24,50,.96)'); h.text(txt, 310, y + 8, 6.5, '#ffffff', 'center', false); };
    knopf(5, 101, 'Würfeln (' + c.rerollKosten + ' Gold)', '#c85ae8'); knopf(6, 129, 'KAMPF!', '#ff6a6a');
    // Beschreibung der Auswahl
    const id = sp.reihe ? (sp.brett[sp.sel] || {}).id : sp.shop[sp.sel];
    if (id) { const e = einheit(id); h.text(e.name + ': ' + e.traits.map(t => D().traits[t].name + ' (' + D().traits[t].info + ')').join(' · '), 8, 157, 4.9, '#e0d8ff', 'left', false); }
    sp.chat.forEach((m, i) => h.text(m.wer + ': ' + m.text, 8, 166 + i * 8.5, 5, i ? 'rgba(220,210,255,.55)' : '#ffffff', 'left', false));
    h.text('A/D wählen · E kaufen · R würfeln · W/S Brett/Shop · auf dem Brett: E verkaufen, Q Item anlegen', 192, 199, 4.8, 'rgba(255,255,255,.55)', 'center', false);
    if (sp.phase === 'aus' || sp.phase === 'gewonnen') {
      const s = sp.phase === 'gewonnen'; h.panel(72, 66, 240, 60, s ? '#ffd24a' : '#ff6a6a', 'rgba(16,12,32,.98)');
      h.text(s ? 'PLATZ 1!' : 'RAUS. Platz 8.', 192, 74, 11, s ? '#ffd24a' : '#ff9a9a', 'center'); h.text(s ? c.textPlatz1 : c.textRaus, 192, 98, 5.5, '#ffffff', 'center', false); h.text('[E] Weiter', 192, 114, 5, 'rgba(255,255,255,.6)', 'center', false);
    }
  }
  function kampfMal() {
    const h = UI.h, M = h.M, S = h.S, K = sp.kampf, zeit = performance.now() / 1000, f = (x, y, w, hh, c) => { M.fillStyle = c; M.fillRect(h.X(x), h.Y(y), w * S, hh * S); };
    f(0, 0, 384, 208, '#1a1636');
    for (let i = 0; i < 26; i++) f((i * 61 + zeit * 6) % 400 - 10, (i * 37) % 208, 1.5, 1.5, 'rgba(255,255,255,.35)');
    // Arena aus Sechseck-Feldern
    f(10, 34, 364, 122, '#3a2f6a'); f(10, 156, 364, 8, '#241c4a'); f(10, 34, 364, 2, '#8a7ad8');
    for (let r = 0; r < 6; r++) for (let q = 0; q < 14; q++) { const x = 27 + q * 25 + (r % 2) * 12, y = 46 + r * 19; if (x > 360) continue; M.fillStyle = q < 7 ? 'rgba(90,140,230,.16)' : 'rgba(230,90,110,.16)'; M.beginPath(); for (let k = 0; k < 6; k++) M.lineTo(h.X(x + Math.cos(k * Math.PI / 3 + Math.PI / 6) * 12), h.Y(y + Math.sin(k * Math.PI / 3 + Math.PI / 6) * 9.5)); M.fill(); }
    // Kleine Legenden schauen zu
    h.bild(Monster.bild('gnar'), 0, 0, 24, 20, 12, 164 + Math.sin(zeit * 5) * 2, 22, 18); Regie.malBild(sp.gegner.bild, 350, 162 + Math.cos(zeit * 5) * 2, 24, 20, true);
    const alle = K.u.filter(q => q.hp > 0).sort((a, b) => a.y - b.y);
    for (const q of alle) {
      const hop = q.laeuft ? Math.abs(Math.sin(zeit * 12 + q.y)) * 3 : 0, st = q.hieb > 0 ? Math.sin(q.hieb / 0.2 * Math.PI) * 7 * (q.blick || 1) : 0, g = (0.95 + (q.stern - 1) * 0.16) * q.gross, w = 26 * g, hh = 22 * g, sprung = q.sprung > 0 ? q.sprung * 120 : 0;
      f(q.x - 9 * g, q.y - 1, 18 * g, 3, 'rgba(0,0,0,.35)'); if (q.stern > 1) { M.globalAlpha = 0.25; f(q.x - 11 * g, q.y - hh, 22 * g, hh, q.stern > 2 ? '#ff8af0' : '#ffd24a'); M.globalAlpha = 1; }
      if (q.treffer > 0) M.filter = 'brightness(2)';
      Regie.malBild(q.huhn > 0 ? 'huhn' : q.bild || bildVon(q.id), q.x - w / 2 + st, q.y - hh - hop - sprung, w, hh, (q.blick || (q.team ? -1 : 1)) < 0); M.filter = 'none';
      if (q.heilig > 0) { M.globalAlpha = 0.4; f(q.x - 12 * g, q.y - hh - 2, 24 * g, hh + 3, '#ffe68a'); M.globalAlpha = 1; } if (q.schild > 0) { M.strokeStyle = '#9ae8ff'; M.lineWidth = S; M.strokeRect(h.X(q.x - 12 * g), h.Y(q.y - hh - 1), 24 * g * S, (hh + 2) * S); }
      if (q.betaeubt > 0) for (let k = 0; k < 3; k++) f(q.x + Math.cos(zeit * 6 + k * 2.1) * 8, q.y - hh - 3 + Math.sin(zeit * 6 + k * 2.1) * 2, 2, 2, '#ffe06a');
      const by = q.y - hh - 6; f(q.x - 11, by, 22, 5, '#120c20'); f(q.x - 10, by + 0.8, 20 * Math.max(0, q.hp / q.max), 2, q.team ? '#ff6a6a' : '#6aff7a'); f(q.x - 10, by + 3.2, 20 * Math.min(1, q.mana / 100), 1, '#6ab4ff'); if (q.stern > 1) h.text('★'.repeat(q.stern), q.x, by - 5, 3.6, '#ffd24a', 'center', false);
    }
    for (const p of K.pfeile) { f(p.x - 2, p.y - 1.5, 5, 3, p.von.team ? '#ff9a9a' : '#9ae8ff'); f(p.x - 1, p.y - 0.5, 2, 1, '#ffffff'); }
    for (const p of K.fx) {
      const a = 1 - p.t / p.d; M.globalAlpha = Math.max(0, a);
      if (p.art === 'punkt') f(p.x, p.y, 2.5, 2.5, p.c);
      if (p.art === 'ring') { M.strokeStyle = p.c; M.lineWidth = 2.5 * S; M.beginPath(); M.ellipse(h.X(p.x), h.Y(p.y), p.r * (1 - a * 0.7) * S, p.r * 0.75 * (1 - a * 0.7) * S, 0, 0, 6.29); M.stroke(); }
      if (p.art === 'strahl') { M.lineCap = 'round'; for (const [w, c] of [[7, p.c], [2.5, '#ffffff']]) { M.strokeStyle = c; M.lineWidth = w * a * S; M.beginPath(); M.moveTo(h.X(p.x), h.Y(p.y)); M.lineTo(h.X(p.x2), h.Y(p.y2)); M.stroke(); } }
      if (p.art === 'hieb') for (let k = 0; k < 9; k++) f(p.x - 12 + k * 3, p.y - 12 + k * 3, 4, 2, '#ffffff');
      if (p.art === 'nova') { f(10, 34, 364, 122, p.c); }
      if (p.art === 'ruf') h.text(p.text, p.x, p.y - 8 - (1 - a) * 8, 5.5, '#ffe68a', 'center'); M.globalAlpha = 1;
    }
    for (const z of K.zahlen) { M.globalAlpha = Math.max(0, 1 - z.t / 0.7); h.text(String(z.n), z.x, z.y - 6 - z.t * 16, z.c === '#ffffff' ? 4.6 : 6, z.c, 'center'); M.globalAlpha = 1; }
    const lb = t => { const l = K.u.filter(q => q.team === t); return l.reduce((a, q) => a + Math.max(0, q.hp), 0) / l.reduce((a, q) => a + q.max, 0); };
    h.text('Ihr', 14, 6, 6, '#9affa8', 'left'); h.text(sp.gegner.name, 370, 6, 6, '#ff9a9a', 'right'); f(14, 16, 160, 6, '#120c20'); f(14, 16, 160 * lb(0), 6, '#5ad86a'); f(210, 16, 160, 6, '#120c20'); f(210 + 160 * (1 - lb(1)), 16, 160 * lb(1), 6, '#e05a5a'); h.text(K.t > 22 && !K.fertig ? 'EILT!' : Math.floor(K.t) + 's', 192, 14, 7, K.t > 22 ? '#ff9a4a' : '#ffffff', 'center');
    traitsVon(sp.brett).filter(t => t.stufe).slice(0, 6).forEach((t, i) => { h.text(D().traits[t.id].name + ' ' + t.n, 42 + i * 50, 170, 4.8, D().traits[t.id].farbe, 'left', false); });
    if (K.fertig) { const s = K.fertig === 'sieg', g = Math.max(12, 22 - sp.endeT * 30); f(0, 78, 384, 44, 'rgba(8,4,18,.85)'); h.text(s ? 'SIEG!' : 'NIEDERLAGE (−' + D().shop.schadenNiederlage + ' Teamleben)', 192, 84, g, s ? '#9aff9a' : '#ff9a9a', 'center'); h.text('„' + (s ? sp.gegner.sieg : sp.gegner.niederlage) + '“', 192, 101, 5.6, '#e0d8ff', 'center', false); if (sp.endeT > 0.8) h.text('[E] Weiter', 192, 112, 5, 'rgba(255,255,255,.7)', 'center', false); }
  }
  UI.registriere('tftshop', { start: shopStart, update: shopUpdate, mal: shopMal });

  // =================================================================
  //  Deko für die Welt (über DekoExtra in welt.js)
  // =================================================================
  const r = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  window.DekoExtra = Object.assign(window.DekoExtra || {}, {
    karussell(g, x, y) {   // Kleines Karussell mit Dach und drehenden Pferdchen
      const t = performance.now() / 1000;
      r(g, x - 26, y - 4, 52, 4, '#5a4a8a'); r(g, x - 1, y - 40, 2, 36, '#c8c0e0');
      for (let i = 0; i < 6; i++) { const a = t * 1.5 + i * Math.PI / 3, px = x + Math.cos(a) * 20, sy = Math.sin(a); r(g, px - 3, y - 18 - Math.sin(t * 3 + i) * 2, 6, 5, sy > 0 ? ['#ff8ac8', '#8ad8ff', '#ffd24a'][i % 3] : '#4a4070'); }
      for (let k = 0; k < 7; k++) { const w = 54 - k * 8; r(g, x - w / 2, y - 46 + k * 2, w, 2, k % 2 ? '#ff6a9a' : '#ffffff'); }
      r(g, x - 2, y - 52, 4, 4, '#ffd24a');
    },
    brett(g, x, y) {   // Spielbrett: sechseckige Felder
      r(g, x - 24, y - 10, 48, 10, '#3a2a5a');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) r(g, x - 21 + i * 11 + j * 5, y - 9 + j * 4, 8, 3, (i + j) % 2 ? '#7a5ac8' : '#9a7ae8');
      r(g, x - 2, y - 16, 4, 6, '#ffd24a');
    },
    hantel(g, x, y) {   // Duettgesangs Hantel – Curls im Takt
      const t = performance.now() / 1000, hoch = (Math.sin(t * 3) + 1) * 4;
      const hx = x + 7, hy = y - 8 - hoch;
      r(g, hx - 1, hy, 7, 2, '#8a8a9a'); r(g, hx - 2, hy - 2, 3, 6, '#2a2a3a'); r(g, hx + 5, hy - 2, 3, 6, '#2a2a3a');
    },
  });

  return { starte, simulieren, musik: () => UI.overlay === 'tftshop' && sp && sp.phase === 'kampf' ? 'tftkampf' : null, get shop() { return sp; }, get rund() { return ka; } };
})();
window.Karussell = Karussell;
