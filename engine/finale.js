// =====================================================================
//  FINALE – Silvester gegen den Ober-Patch-Gott (Kapitel 3)
//  Aktiv in Gebieten mit  finale: { ... }  (siehe data/kapitel3/finale.js)
//   - Patchnotes fallen vom Himmel. Trifft dich eine, wirst du generft
//     (Sprung, Tempo, Fähigkeit). Revert-Kristalle machen den Nerf rückgängig.
//   - Raketen-Rampen zünden nacheinander: draufstellen, mitfliegen,
//     oben am Gott E drücken = Hotfix-Treffer.
//   - Jeder Treffer bringt eine Erinnerung zurück, die Uhr läuft Richtung 0:00.
//   - Letzter Treffer genau zum Countdown → Neujahr.
//  Start: Dialog-Aktion { aktion: 'finaleStart' }
// =====================================================================
const Finale = (() => {
  const T = 16;
  let f = null;
  const cfg = () => Welt.gebiet && Welt.gebiet.finale;
  const aktiv = () => !!(cfg() && f && f.laeuft);
  const boden = () => Welt.bodenPixel(cfg().rampen[0]);
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  function start() {
    const c = cfg();
    f = {
      laeuft: true, treffer: 0, noteT: 2, rampeT: 1.5, rampeIdx: 0,
      notes: [], kristalle: [], raketen: [], nerfs: [], funken: [],
      gott: { x: c.gottX * T, y: c.gottY, t: 0, trefferT: 0 },
      reitet: null, countdown: null, sieg: false,
    };
    anwenden();
  }

  // ---------- Nerfs ----------
  function anwenden() {
    const s = Welt.spieler, n = f ? f.nerfs : [];
    s.sprungFaktor = n.includes('sprung') ? cfg().nerfSprung : 1;
    s.tempoFaktor = n.includes('tempo') ? cfg().nerfTempo : 1;
    s.faehigkeitGesperrt = n.includes('faehigkeit');
  }
  function aufraeumen() {
    const s = Welt.spieler; s.sprungFaktor = 1; s.tempoFaktor = 1; s.faehigkeitGesperrt = false;
    Welt.setzePlattformen([]);
  }
  function getroffen(note) {
    const s = Welt.spieler;
    if (s.unverwundbar > 0) return;
    s.unverwundbar = 1; UI.wackeln(5); Sound.sfx('aua');
    if (!f.nerfs.includes(note.nerf)) f.nerfs.push(note.nerf);
    anwenden();
    UI.toast('PATCHNOTE: ' + note.text, '#ff9a9a');
    Spiel.zaehle('generft');
    // Für jeden Nerf liegt bald ein Revert-Kristall herum
    const c = cfg();
    const xs = c.rampen.map(r => r * T + 8).concat([c.links * T + 40, c.rechts * T - 40]);
    f.kristalle.push({ x: rnd(xs) + (Math.random() * 40 - 20), y: boden(), t: 0 });
  }

  // ---------- Raketen ----------
  function neueRakete() {
    const c = cfg();
    const x = c.rampen[f.rampeIdx % c.rampen.length] * T + 8;
    f.rampeIdx++;
    f.raketen.push({ x, y: boden(), zustand: 'lunte', t: 0 });
    Sound.sfx('zischen');
  }
  function updateRaketen(dt) {
    const c = cfg(), s = Welt.spieler;
    for (let i = f.raketen.length - 1; i >= 0; i--) {
      const r = f.raketen[i]; r.t += dt;
      if (r.zustand === 'lunte' && r.t >= c.lunte) { r.zustand = 'flug'; r.t = 0; Sound.sfx('knall'); }
      if (r.zustand === 'flug') {
        r.y -= c.raketenTempo * dt;
        if (Math.random() < 0.6) f.funken.push({ x: r.x + (Math.random() * 6 - 3), y: r.y + 4, vx: Math.random() * 30 - 15, vy: 40 + Math.random() * 30, t: 0, farbe: rnd(['#ffd24a', '#ff8a3a', '#ffffff']) });
        if (r.y <= c.raketenGipfel) { r.zustand = 'oben'; r.t = 0; }
      }
      if (r.zustand === 'oben' && r.t > c.obenDauer) {
        // Platzt: Feuerwerk, wer drauf steht, fällt
        for (let k = 0; k < 26; k++) { const w = k / 26 * Math.PI * 2; f.funken.push({ x: r.x, y: r.y, vx: Math.cos(w) * 90, vy: Math.sin(w) * 90, t: 0, farbe: rnd(['#ff6a9a', '#7ad8ff', '#ffd24a', '#9aff9a']) }); }
        Sound.sfx('knall');
        if (f.reitet === r) f.reitet = null;
        f.raketen.splice(i, 1);
      }
    }
    // Mitfahren: auf dem Raketenkopf stehen
    const oben = r => r.y - 14;
    if (f.reitet && Input.pressed('jump')) { f.reitet = null; }
    if (!f.reitet) {
      for (const r of f.raketen) {
        if (Math.abs(s.x - r.x) < 9 && s.vy >= 0 && s.y >= oben(r) - 3 && s.y <= oben(r) + 7) { f.reitet = r; break; }
      }
    }
    if (f.reitet) {
      const r = f.reitet;
      if (Math.abs(s.x - r.x) > 11) f.reitet = null;
      else { s.y = oben(r); s.vy = 0; s.amBoden = true; }
    }
    // Ruhende Raketen (Lunte brennt) auch über die normalen Plattformen begehbar
    Welt.setzePlattformen(f.raketen.filter(r => r.zustand === 'lunte').map(r => ({ x: r.x - 8, y: oben(r), w: 16 })));
  }

  // ---------- Hauptschleife ----------
  function update(dt, blockiert) {
    if (!cfg()) { if (f) { aufraeumen(); f = null; } return; }
    if (!f || !f.laeuft || blockiert) return;
    const c = cfg(), s = Welt.spieler, G = f.gott;
    G.t += dt; G.trefferT = Math.max(0, G.trefferT - dt);
    // Schwebt hin und her – und neugierig zu einer Rakete, die oben angekommen ist
    const obenR = f.raketen.find(rk => rk.zustand === 'oben');
    G.basisX = G.basisX == null ? c.gottX * T : G.basisX;
    if (obenR) G.basisX += Math.sign(obenR.x - G.basisX) * Math.min(Math.abs(obenR.x - G.basisX), c.gottNeugier * dt);
    else G.basisX += (c.gottX * T - G.basisX) * Math.min(1, dt * 0.5);
    G.x = G.basisX + Math.sin(G.t * 0.9) * c.gottSchweben;

    // Patchnotes (werden mit jedem Treffer schneller)
    f.noteT -= dt;
    const takt = Math.max(c.noteMin, c.noteTakt - f.treffer * 0.18);
    if (f.noteT <= 0 && !f.countdown) {
      f.noteT = takt;
      const n = rnd(c.patchnotes);
      const x = Math.random() < 0.55 ? s.x + (Math.random() * 50 - 25) : (c.links + 2 + Math.random() * (c.rechts - c.links - 4)) * T;
      f.notes.push({ ...n, x, y: -10, t: 0 });
    }
    for (let i = f.notes.length - 1; i >= 0; i--) {
      const n = f.notes[i]; n.t += dt;
      if (n.t > c.noteWarn) n.y += c.noteTempo * dt;
      if (n.y > s.y - 24 && n.y < s.y + 2 && Math.abs(n.x - s.x) < 14) { f.notes.splice(i, 1); getroffen(n); continue; }
      if (n.y >= boden()) { Welt.effekt('staub', n.x, boden()); f.notes.splice(i, 1); }
    }
    // Revert-Kristalle einsammeln
    for (let i = f.kristalle.length - 1; i >= 0; i--) {
      const k = f.kristalle[i]; k.t += dt;
      if (Math.abs(k.x - s.x) < 10 && Math.abs(k.y - s.y) < 20) {
        f.kristalle.splice(i, 1);
        const weg = f.nerfs.shift();
        anwenden(); Sound.sfx('item'); Welt.effektBei('spieler', 'glanz');
        UI.toast(weg ? 'REVERT! ' + c.revertText[weg] : 'Revert-Kristall! (Nichts zu reverten. Gut gespielt.)', '#9aff9a');
      }
    }
    // Raketen
    f.rampeT -= dt;
    if (f.rampeT <= 0 && !f.raketen.some(r => r.zustand !== 'oben')) { f.rampeT = c.rampeTakt; neueRakete(); }
    updateRaketen(dt);
    for (let i = f.funken.length - 1; i >= 0; i--) { const p = f.funken[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; if (p.t > 0.9) f.funken.splice(i, 1); }

    // Treffer: oben neben dem Gott E drücken
    const nah = Math.abs(s.x - G.x) < c.trefferReichweite && Math.abs((s.y - 12) - G.y) < 30;
    f.nah = nah;
    if (nah && Input.pressed('act') && G.trefferT <= 0) treffer();

    // Countdown
    if (f.countdown) {
      const cd = f.countdown, alt = Math.ceil(cd.t);
      cd.t -= dt;
      if (Math.ceil(cd.t) !== alt && cd.t > 0 && cd.t <= 10) { Sound.sfx('klick'); const z = Math.ceil(cd.t); UI.toast((c.countdownRufe[z] || '') + '  ' + z + ' ...', '#ffd24a'); }
      if (cd.t <= 0 && !f.sieg) {
        // Zu spät: Gott patcht die Mitternacht weg, Countdown von vorn
        UI.toast(c.zuSpaetText, '#ff9a9a'); Sound.sfx('daneben');
        f.countdown = { t: c.countdownDauer };
      }
    }
  }
  function treffer() {
    const c = cfg(), G = f.gott;
    G.trefferT = 0.8; f.treffer++;
    Sound.sfx('rumms'); UI.wackeln(10);
    Welt.effekt('lilaflamme', G.x, G.y + 20);
    if (f.reitet) f.reitet = null;
    Welt.spieler.vy = -120;
    f.notes = [];
    if (f.treffer >= c.trefferNoetig) {
      // Der letzte Treffer zählt nur im Countdown
      if (!f.countdown) { f.treffer = c.trefferNoetig - 1; return; }
      f.sieg = true; f.laeuft = false; f.countdown = null; f.nerfs = []; aufraeumen();
      Spiel.setze('patchgott_besiegt'); Sound.sfx('fertig');
      Welt.effektBei('spieler', 'konfetti');
      Dialog.start(c.dialogSieg);
      return;
    }
    if (f.treffer === c.trefferNoetig - 1) { f.countdown = { t: c.countdownDauer }; Dialog.start(c.dialogCountdown); }
    else if (c.erinnerungen[f.treffer - 1]) Dialog.start(c.erinnerungen[f.treffer - 1]);
  }

  // ---------- Zeichnen ----------
  const r = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function malWelt(g) {
    if (!cfg() || !f || !f.laeuft) return;
    const c = cfg(), by = boden(), zeit = performance.now() / 1000, G = f.gott;
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    // Rampen
    c.rampen.forEach(rx => { const x = rx * T + 8; r(g, x - 9, by - 4, 18, 4, '#4a4a5a'); r(g, x - 7, by - 6, 14, 2, '#6a6a7a'); });
    // Raketen
    for (const rk of f.raketen) {
      const x = rk.x, y = rk.y;
      r(g, x - 4, y - 14, 8, 12, '#d02a2a'); r(g, x - 3, y - 18, 6, 4, '#ffd24a'); r(g, x - 1, y - 20, 2, 2, '#ffd24a');
      r(g, x - 6, y - 4, 3, 4, '#8a1a1a'); r(g, x + 3, y - 4, 3, 4, '#8a1a1a'); r(g, x - 4, y - 10, 8, 2, '#ffffff');
      if (rk.zustand === 'lunte') { const p = rk.t / c.lunte; r(g, x - 1, y - 2 + 6 * (1 - p), 2, 2, Math.floor(zeit * 20) % 2 ? '#ffffff' : '#ff8a3a'); r(g, x - 10, by - 26, 20, 3, '#2a2a3a'); r(g, x - 10, by - 26, 20 * p, 3, '#ffd24a'); }
      if (rk.zustand !== 'lunte') r(g, x - 2, y, 4, 4 + Math.floor(zeit * 30) % 4, '#ffb04a');
    }
    for (const p of f.funken) { g.globalAlpha = Math.max(0, 1 - p.t / 0.9); r(g, p.x, p.y, 2, 2, p.farbe); }
    g.globalAlpha = 1;
    // Revert-Kristalle
    for (const k of f.kristalle) { const yy = k.y - 10 + Math.sin(zeit * 4 + k.x) * 2; r(g, k.x - 3, yy - 5, 6, 10, '#7aff9a'); r(g, k.x - 1, yy - 3, 2, 4, '#ffffff'); }
    // Patchnotes: Warnschatten + Zettel
    for (const n of f.notes) {
      g.fillStyle = `rgba(255,80,80,${0.3 + 0.3 * Math.sin(zeit * 18)})`; g.fillRect(Math.round(n.x - 12), by - 3, 24, 3);
      if (n.y > -12) { r(g, n.x - 11, n.y - 8, 22, 14, '#f4f0e0'); for (let k = 0; k < 3; k++) r(g, n.x - 8, n.y - 5 + k * 4, 16 - k * 3, 1, '#5a5a6a'); r(g, n.x - 11, n.y - 8, 22, 2, '#d02a2a'); }
    }
    // Der Ober-Patch-Gott: Gestalt aus Phreek mit Krone und Patchnotes-Schriftrolle
    const fr = Sprites.figur('phreek', DATA.npcs.phreek);
    g.save(); g.translate(Math.round(G.x), Math.round(G.y)); g.scale(2, 2);
    if (G.trefferT > 0 && Math.floor(zeit * 20) % 2) g.globalAlpha = 0.4;
    g.drawImage(fr.idle.l, -9, -12);
    g.globalAlpha = 1;
    r(g, -6, -16, 12, 3, '#ffd24a'); r(g, -6, -19, 2, 3, '#ffd24a'); r(g, -1, -20, 2, 4, '#ffd24a'); r(g, 4, -19, 2, 3, '#ffd24a');
    r(g, 9, -2, 3, 12, '#f4f0e0'); r(g, 8, -3, 5, 2, '#c8b88a'); r(g, 8, 9, 5, 2, '#c8b88a');
    g.restore();
    for (let k = 0; k < 6; k++) { const w = G.t * 1.5 + k * Math.PI / 3; r(g, G.x + Math.cos(w) * 30, G.y + 6 + Math.sin(w) * 10, 2, 2, '#ffe68a'); }
    if (f.nah) { r(g, Welt.spieler.x - 9, Welt.spieler.y - 40, 18, 10, '#ffd24a'); g.fillStyle = '#1a1020'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillText('E', Welt.spieler.x, Welt.spieler.y - 32); }
    g.restore();
  }

  function malHUD() {
    if (!cfg() || !f || !f.laeuft || Spiel.szene !== 'spiel' || UI.overlay || Dialog.cur || Spiel.zr) return;
    const h = UI.h, M = h.M, S = h.S, c = cfg();
    // Uhr: jeder Treffer bringt Mitternacht näher
    const sek = f.countdown ? Math.max(0, Math.ceil(f.countdown.t)) : c.uhrStart - f.treffer * c.uhrProTreffer;   // Sekunden bis Mitternacht
    const uhr = '23:59:' + String(60 - sek).padStart(2, '0');
    h.panel(172, 3, 64, 18, f.countdown ? '#ff6a6a' : '#ffd24a', 'rgba(16,10,30,.9)');
    h.text(f.countdown ? 'COUNTDOWN ' + sek : uhr, 204, 6, f.countdown ? 6.5 : 7.5, f.countdown ? '#ff9a9a' : '#ffd24a', 'center');
    // Gott-Leiste
    h.panel(240, 3, 140, 16, '#d890ff', 'rgba(16,10,30,.9)');
    h.text(c.gottName, 310, 4.5, 4.8, '#ffffff', 'center', false);
    for (let i = 0; i < c.trefferNoetig; i++) { M.fillStyle = i < c.trefferNoetig - f.treffer ? '#d890ff' : 'rgba(255,255,255,.15)'; M.fillRect(h.X(246 + i * (128 / c.trefferNoetig)), h.Y(12), (128 / c.trefferNoetig - 2) * S, 4 * S); }
    // Aktive Nerfs
    if (f.nerfs.length) {
      h.panel(240, 22, 140, 8 + f.nerfs.length * 7, '#ff6a6a', 'rgba(40,10,20,.9)');
      f.nerfs.forEach((n, i) => h.text('GENERFT: ' + c.nerfNamen[n], 246, 25 + i * 7, 4.6, '#ff9a9a', 'left', false));
    }
    const tipp = f.countdown ? 'JETZT! Rakete rauf, E am Patch-Gott – vor 0!' : 'Rakete zündet → draufstellen → oben E · Grüne Kristalle = Revert';
    h.text(tipp, 8, 198, 5, f.countdown ? '#ffd24a' : 'rgba(255,255,255,.6)', 'left', false);
  }

  return { start, update, malWelt, malHUD, aktiv, get zustand() { return f; } };
})();
window.Finale = Finale;
