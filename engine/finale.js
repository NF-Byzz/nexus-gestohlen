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
      phase: 1, schilde: Reise.schilde(), schildMax: Reise.schilde(), strahlen: [], strahlT: 4, hammer: null, hammerT: 4, wellen: [],
      helfer: Kobold.helfer(), betaeubt: 0, auftritt: null, ohneHammer: false,
    };
    anwenden();
    Regie.intro({ name: 'OBER-PATCH-GOTT', titel: 'Endgegner · Patch 26.1b', farbe: '#b8202a', bild: 'phreek', dauer: 3, spruch: '„Ich nerfe nicht. Ich BALANCIERE.“', danach: () => { if (f.schilde) UI.toast('Deine Chronik schützt dich: ' + f.schilde + ' Schilde!', '#ffd24a'); } });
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
    s.unverwundbar = 1; UI.wackeln(5);
    if (f.schilde > 0) { f.schilde--; Sound.sfx('glocke'); Regie.funken(s.x, s.y - 12, 24, ['#ffd24a', '#ffffff'], 100); UI.toast('SCHILD! Eine Erinnerung hält den Patch ab. (Noch ' + f.schilde + ')', '#ffd24a'); return; }
    Sound.sfx('aua');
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

  // ---------- Hilferuf (R): Freunde, deren Sachen du dem Kobold abgejagt hast ----------
  function hilferuf() {
    const s = Welt.spieler, G = f.gott;
    if (!f.helfer.length) { UI.toast('Niemand mehr da. Jetzt musst du allein ran!', '#ff9a9a'); Sound.sfx('daneben'); return; }
    if (f.auftritt || f.countdown && f.betaeubt > 0) return;
    const H = f.helfer.shift(), t = H.tut === 'zufall' ? rnd(['stille', 'schutz', 'nichts']) : H.tut;
    f.auftritt = { bild: H.bild, t: 0, x: s.x + (s.x < G.x ? -50 : 50), spruch: H.spruch };
    Regie.phase(H.titel, H.farbe || '#9aff9a'); Sound.sfx('chor');
    if (t !== 'nichts') { f.notes = []; f.strahlen = []; f.hammer = null; f.wellen = []; }
    if (t === 'stille' || t === 'hammer') f.betaeubt = 6;
    if (t === 'revert') { f.nerfs = []; anwenden(); f.betaeubt = 3; }
    if (t === 'schutz') { f.schilde += 2; f.schildMax = Math.max(f.schildMax, f.schilde); f.betaeubt = 2; }
    if (t === 'hammer') f.ohneHammer = true;
    Regie.funken(G.x, G.y, 50, [H.farbe || '#9aff9a', '#ffffff', '#ffd24a'], 150);
    UI.toast(t === 'nichts' ? 'Timo hat das Licht im Bad angemacht.' : H.wirkung || 'Es hat geholfen. Irgendwie.', '#9aff9a');
  }
  // ---------- Phasen 2 und 3: Nerf-Strahl und Balancing-Hammer ----------
  function updatePhasen(dt) {
    const c = cfg(), s = Welt.spieler, G = f.gott, by = boden(), ph = f.treffer < 2 ? 1 : f.treffer < 4 ? 2 : 3;
    if (ph > f.phase) {
      f.phase = ph; f.notes = []; f.strahlen = []; f.strahlT = 2.6; f.hammerT = 3.5; Sound.sfx('knall');
      Regie.phase(ph === 2 ? 'PHASE 2: DER NERF-STRAHL' : 'PHASE 3: DER BALANCING-HAMMER', '#ff6a5a'); Regie.funken(G.x, G.y, 80, ['#ffd24a', '#ff5a5a', '#ffffff'], 190);
      UI.toast(ph === 2 ? 'Der Strahl zielt auf dich. Lauf raus, wenn er rot wird!' : 'Hammer-Schockwellen am Boden: SPRING!', '#ffb0a0');
    }
    if (f.phase >= 2 && (f.strahlT -= dt) <= 0) { f.strahlT = f.phase === 3 ? 6 : 4.6; f.strahlen.push({ x: s.x, t: 0 }); Sound.sfx('faehigkeit'); }
    for (let i = f.strahlen.length - 1; i >= 0; i--) {
      const b = f.strahlen[i], alt = b.t; b.t += dt;
      if (b.t < 0.75) b.x += (s.x - b.x) * Math.min(1, dt * 7);
      if (alt < 1.3 && b.t >= 1.3) { Sound.sfx('smite'); UI.wackeln(9); }
      if (b.t > 1.3 && b.t < 1.75 && Math.abs(b.x - s.x) < 14 && !f.reitet) getroffen(rnd(c.patchnotes));
      if (b.t > 2) f.strahlen.splice(i, 1);
    }
    if (f.phase >= 3 && !f.ohneHammer && !f.hammer && (f.hammerT -= dt) <= 0) f.hammer = { x: rnd([c.links * T + 90, c.gottX * T, c.rechts * T - 90]), t: 0 };
    if (f.hammer) {
      const H = f.hammer, alt = H.t; H.t += dt;
      if (alt < 1.1 && H.t >= 1.1) { Sound.sfx('knall'); UI.wackeln(16); Regie.stopp(0.07); Regie.funken(H.x, by - 6, 40, ['#ffd24a', '#c8a06a', '#ffffff'], 140); f.wellen.push({ x: H.x, dir: -1 }, { x: H.x, dir: 1 }); if (Math.abs(H.x - s.x) < 22 && s.y > by - 40) getroffen(rnd(c.patchnotes)); }
      if (H.t > 1.7) { f.hammer = null; f.hammerT = 5; }
    }
    for (let i = f.wellen.length - 1; i >= 0; i--) { const w = f.wellen[i]; w.x += w.dir * 150 * dt; if (Math.abs(w.x - s.x) < 8 && s.y > by - 11 && !f.reitet) getroffen(rnd(c.patchnotes)); if (w.x < c.links * T || w.x > c.rechts * T) f.wellen.splice(i, 1); }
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

    if (Input.pressed('ult')) hilferuf();
    if (f.auftritt && (f.auftritt.t += dt) > 2.6) f.auftritt = null;
    f.betaeubt = Math.max(0, f.betaeubt - dt);
    if (!f.betaeubt) updatePhasen(dt);
    // Patchnotes (werden mit jedem Treffer schneller)
    if (!f.betaeubt) f.noteT -= dt;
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
    f.reitT = f.reitet ? 0.7 : Math.max(0, (f.reitT || 0) - dt);   // kurz nach dem Absprung zählt es noch
    if (nah && Input.pressed('act') && G.trefferT <= 0) {
      if (f.reitT > 0) treffer();
      else { G.trefferT = 0.4; Sound.sfx('daneben'); UI.toast('Netter Versuch! Aber ohne Rakete fehlt der Wumms.', '#ff9a9a'); }
    }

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
    Sound.sfx('rumms'); Sound.sfx('knall'); UI.wackeln(14); Regie.stopp(0.12); Regie.zahl(G.x, G.y - 40, 'HOTFIX!', '#ffd24a');
    Regie.funken(G.x, G.y, 60, ['#ffd24a', '#ff6a9a', '#7ad8ff', '#ffffff'], 180); f.strahlen = []; f.hammer = null; f.wellen = [];
    Welt.effekt('lilaflamme', G.x, G.y + 20);
    if (f.reitet) f.reitet = null;
    Welt.spieler.vy = -120;
    f.notes = [];
    if (f.treffer >= c.trefferNoetig) {
      // Der letzte Treffer zählt nur im Countdown
      if (!f.countdown) { f.treffer = c.trefferNoetig - 1; return; }
      for (let i = 0; i < 4; i++) Regie.funken(G.x + i * 20 - 30, G.y + i * 6, 70, ['#ffd24a', '#ff6a9a', '#7ad8ff', '#9aff9a', '#ffffff'], 150 + i * 60);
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
    const s = Welt.spieler, P = f.phase, gr = [0, 2.4, 2.7, 3.1][P];
    // Heiligenschein aus Patchnotes, Umhang, Hände
    for (let k = 0; k < 10; k++) { const w = zeit * (0.4 + P * 0.25) + k * 0.628, x = G.x + Math.cos(w) * (44 + P * 4), y = G.y - 4 + Math.sin(w) * (30 + P * 3); r(g, x - 4, y - 5, 8, 10, k % 2 ? '#f4f0e0' : '#e0d8c0'); r(g, x - 4, y - 5, 8, 2, P === 3 ? '#ff3a3a' : '#d02a2a'); r(g, x - 2, y - 1, 5, 1, '#6a6a7a'); r(g, x - 2, y + 2, 4, 1, '#6a6a7a'); }
    { const sw = Math.sin(zeit * 3) * 3; for (let k = 0; k < 16; k++) { const w = 22 + k * (1.2 + P * 0.35); r(g, G.x - w / 2 + sw * k / 12, G.y - 8 + k * 2.6, w, 3, k > 13 ? '#ffd24a' : k % 4 < 2 ? '#6a1020' : '#7a1828'); } }
    const zielt = f.strahlen.length > 0;
    for (const d of [-1, 1]) { const hx = G.x + d * (30 + P * 3), hy = G.y + (zielt ? -16 : 8 + Math.sin(zeit * 2.5 + d) * 6); r(g, hx - 5, hy - 5, 10, 10, '#f1c9a5'); r(g, hx - 6, hy + 4, 12, 4, '#ffd24a'); for (let q = 0; q < 4; q++) r(g, hx - 5 + q * 3, hy - 9 - (zielt ? 2 : 0), 2, 5, '#f1c9a5'); if (zielt) { r(g, hx - 8, hy - 12, 16, 3, 'rgba(255,90,90,.7)'); } }
    // Nerf-Strahl
    for (const b of f.strahlen) { if (b.t < 1.3) { const q = b.t / 1.3; g.fillStyle = b.t < 0.75 ? 'rgba(255,220,120,.22)' : `rgba(255,60,60,${0.3 + 0.25 * Math.sin(zeit * 30)})`; g.fillRect(Math.round(b.x - 14 * q), 0, Math.round(28 * q), by); r(g, b.x - 14, by - 3, 28, 3, b.t < 0.75 ? '#ffd24a' : '#ff3a3a'); } else { g.globalAlpha = Math.max(0, 1 - (b.t - 1.3) / 0.7); r(g, b.x - 16, 0, 32, by, '#ff5a3a'); r(g, b.x - 10, 0, 20, by, '#ffd24a'); r(g, b.x - 5, 0, 10, by, '#ffffff'); g.globalAlpha = 1; } }
    // Hammer
    if (f.hammer) { const H = f.hammer, q = Math.min(1, H.t / 1.1), y = q < 0.7 ? 40 + Math.sin(q * 9) * 2 : 40 + Math.pow((q - 0.7) / 0.3, 2) * (by - 62); r(g, H.x - 22, by - 3, 44, 3, Math.floor(zeit * 14) % 2 ? '#ff3a3a' : '#ffb03a'); r(g, H.x - 3, y - 34, 6, 38, '#7a5030'); r(g, H.x - 20, y, 40, 22, '#8a8a9a'); r(g, H.x - 20, y, 40, 4, '#c8c8d8'); r(g, H.x - 20, y + 18, 40, 4, '#5a5a6a'); r(g, H.x - 13, y + 7, 26, 8, '#d02a2a'); g.fillStyle = '#ffffff'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('NERF', H.x, y + 14); }
    for (const w of f.wellen) { for (let k = 0; k < 5; k++) { const hh = 12 - k * 2; r(g, w.x - w.dir * k * 4 - 2, by - hh, 4, hh, k ? '#ff9a3a' : '#ffe8a0'); } }
    if (f.betaeubt > 0) for (let k = 0; k < 5; k++) { const w = zeit * 5 + k * 1.26; r(g, G.x + Math.cos(w) * 30 - 2, G.y - 34 + Math.sin(w) * 7, 4, 4, k % 2 ? '#ffd24a' : '#ffffff'); }
    if (f.auftritt) {   // Helfer springt vom Boden zum Gott und wieder herunter
      const A = f.auftritt, p = Math.min(1, A.t / 2.4), hoch = Math.sin(p * Math.PI), x = A.x + (G.x - A.x) * hoch, y = by - hoch * (by - G.y - 10), dreh = hoch > 0.75;
      for (let k = 1; k < 5; k++) { g.globalAlpha = 0.16 * (5 - k); r(g, x - 7, y - 20 + k * 6 * (p < 0.5 ? 1 : -1), 14, 18, '#9aff9a'); } g.globalAlpha = 1;
      if (Monster.gibt(A.bild)) Monster.mal(g, A.bild, Math.round(x), Math.round(y), { blick: G.x > A.x ? 1 : -1 });
      else { const hf = Sprites.figur(A.bild, DATA.figuren[A.bild] || DATA.npcs[A.bild]); g.drawImage(hf[dreh ? 'lauf1' : 'idle'][G.x > A.x ? 'r' : 'l'], Math.round(x - 9), Math.round(y - 24)); }
      if (dreh) for (let k = 0; k < 8; k++) r(g, G.x + Math.cos(k * 0.785 + zeit * 9) * 26, G.y + Math.sin(k * 0.785 + zeit * 9) * 22, 6, 3, '#ffffff');
    }
    const fr = Sprites.figur('phreek', DATA.npcs.phreek);
    g.save(); g.translate(Math.round(G.x + (G.trefferT > 0 ? Math.random() * 6 - 3 : 0)), Math.round(G.y)); g.scale(gr, gr);
    if (G.trefferT > 0 && Math.floor(zeit * 20) % 2) g.globalAlpha = 0.4;
    g.drawImage(fr.idle[s.x > G.x ? 'r' : 'l'], -9, -12);
    if (P >= 2) { r(g, -2, -6, 1, 1, '#ff3a3a'); r(g, 2, -6, 1, 1, '#ff3a3a'); }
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
    for (let i = 0; i < f.schildMax; i++) h.text('◆', 374 - i * 10, f.nerfs.length ? 34 + f.nerfs.length * 7 : 24, 8, i < f.schilde ? '#ffd24a' : '#4a4050', 'center');
    if (f.auftritt) { const t = '„' + f.auftritt.spruch + '“', b = h.breite(t, 7) + 16; h.panel(192 - b / 2, 113, b, 15, '#ffffff', 'rgba(16,10,30,.95)'); h.text(t, 192, 117, 7, '#ffffff', 'center', false); }
    if (f.helfer.length) { h.panel(240, 182, 138, 13, '#9aff9a', 'rgba(16,30,24,.9)'); h.text('[R] Hilferuf: ' + f.helfer[0].name + (f.helfer.length > 1 ? '  (+' + (f.helfer.length - 1) + ')' : ''), 309, 185.5, 5.2, '#c8ffd0', 'center', false); }
    const tipp = f.countdown ? 'JETZT! Rakete rauf, E am Patch-Gott – vor 0!' : 'Rakete zündet → draufstellen → oben E · Grüne Kristalle = Revert';
    h.text(tipp, 8, 198, 5, f.countdown ? '#ffd24a' : 'rgba(255,255,255,.6)', 'left', false);
  }

  const musik = () => aktiv() ? 'gott' + (f.countdown ? 3 : f.phase) : null;
  return { start, update, musik, malWelt, malHUD, aktiv, get zustand() { return f; } };
})();
window.Finale = Finale;
