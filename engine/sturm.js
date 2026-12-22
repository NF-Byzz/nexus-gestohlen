// =====================================================================
//  STURM – Team-XP, Talente, Reittier, Tribute, Kern (Kapitel 3, Sturm-Nexus)
//  Aktiv in Gebieten mit  sturm: { ... }  (siehe data/kapitel3/sturm.js)
//   Z  = Reittier (kurz beschwören, schneller laufen; Treffer werfen dich ab)
//   Am Schrein STILLSTEHEN = Tribut kanalisieren (bewegen bricht ab)
//   E  = Kern schlagen (wenn er verflucht ist)   R = Heroische (ab Team-Stufe 10)
//  Alles, was bleiben soll, steht in Spiel.stats.sturm (wird gespeichert).
// =====================================================================
const Sturm = (() => {
  const T = 16;
  let k = null, geladenFuer = null;    // k = flüchtiger Zustand (Kampf, Kanal, Geschosse)

  const cfg = () => Welt.gebiet && Welt.gebiet.sturm;
  const aktiv = () => !!cfg();
  const S = () => (Spiel.stats.sturm = Spiel.stats.sturm || { xp: 0, talente: {}, wir: 0, die: 0, kugeln: [], lager: [], nr: 0 });
  const talent = (stufe, id) => S().talente[stufe] === id;
  const boden = () => Welt.bodenPixel(cfg().kern.x);

  function stufe() { return Math.min(10, 1 + Math.floor(S().xp / cfg().xpProStufe)); }
  function xp(n, grund) {
    const vorher = stufe();
    S().xp += n;
    if (grund) UI.toast('+' + n + ' Team-XP  ' + grund, '#9ad8ff');
    if (stufe() > vorher) { Sound.sfx('quest'); Welt.effektBei('spieler', 'glanz'); UI.toast('TEAM-STUFE ' + stufe() + '!', '#ffd24a'); }
  }
  // Talentstufe, die gerade noch gewählt werden muss (oder null)
  function offeneTalentStufe() {
    for (const t of cfg().talente) if (stufe() >= t.stufe && !S().talente[t.stufe]) return t;
    return null;
  }

  function neu() {
    k = { mountT: 0, kanal: 0, tribut: null, pauseT: 3, herzen: 3, kampf: null, schuesse: [], pings: [], heroCd: 0, wasBewegt: false };
    geladenFuer = Welt.gebietId;
    Welt.spieler.reittier = false; Welt.spieler.tempoFaktor = 1;
  }

  // ---------- Reittier ----------
  function absteigen(grund) {
    const s = Welt.spieler;
    if (!s.reittier && !k.mountT) return;
    s.reittier = false; s.tempoFaktor = 1; k.mountT = 0;
    if (grund) UI.toast(grund, '#ff9a9a');
  }
  function reiten(dt) {
    const s = Welt.spieler, c = cfg();
    if (Input.pressed('reiten')) {
      if (s.reittier) absteigen();
      else if (!k.mountT) { k.mountT = talent(1, 'a') ? 0.01 : c.beschwoerDauer; Sound.sfx('faehigkeit'); }
    }
    if (k.mountT > 0) {
      if (Math.abs(s.vx) > 20 && !talent(1, 'a')) { k.mountT = 0; UI.toast('Beschwören abgebrochen. Stillstehen!', '#ff9a9a'); return; }
      k.mountT -= dt;
      if (k.mountT <= 0) {
        k.mountT = 0; s.reittier = true;
        const m = (c.reittiere || {})[Spiel.figur] || { name: 'Reittier' };
        UI.toast('Reittier: ' + m.name, '#ffd27a'); Welt.effektBei('spieler', 'staub');
      }
    }
    s.tempoFaktor = s.reittier ? (talent(1, 'b') ? 2.1 : 1.6) : 1;
  }

  // ---------- XP-Kugeln und Söldnerlager ----------
  function updateSammeln(dt) {
    const s = Welt.spieler, c = cfg();
    const radius = talent(4, 'b') ? 60 : 14;
    for (const e of Welt.objekte) {
      if (e.typ === 'kugel' && !S().kugeln.includes(e.nr)) {
        const d = Math.hypot(s.x - e.px, (s.y - 10) - (e.py - 8));
        if (d < radius) { e.zieht = true; }
        if (e.zieht) { e.px += (s.x - e.px) * Math.min(1, dt * 8); e.py += (s.y - 2 - e.py) * Math.min(1, dt * 8); }
        if (d < 10) { S().kugeln.push(e.nr); Sound.sfx('item'); xp(c.xpKugel, '(Erfahrungskugel)'); }
      }
      if (e.typ === 'lager' && !S().lager.includes(e.nr)) {
        const drin = Math.abs(s.x - e.px) < 26 && Math.abs(s.y - e.py) < 30;
        e.fang = drin ? (e.fang || 0) + dt : Math.max(0, (e.fang || 0) - dt * 2);
        if (e.fang >= c.lagerDauer) {
          S().lager.push(e.nr); if (S().lager.length >= 2) Spiel.setze('lager_beide'); Sound.sfx('fertig'); Welt.effekt('konfetti', e.px, e.py - 10);
          xp(c.xpLager, '(Söldnerlager)');
          UI.blase(Welt.spieler, c.lagerSpruch || 'Söldner rekrutiert!', 2);
        }
      }
    }
  }

  // ---------- Tribute ----------
  function updateTribut(dt) {
    const s = Welt.spieler, c = cfg();
    if (S().wir >= 3 || Spiel.flag('sturm_fluch')) { k.tribut = null; return; }
    if (!k.tribut) {
      k.pauseT -= dt;
      if (k.pauseT <= 0) {
        const idx = c.reihenfolge[S().nr % c.reihenfolge.length];
        k.tribut = { schrein: idx, x: c.schreine[idx] * T + 8, gegner: 0 };
        k.kanal = 0;
        Sound.sfx('chor'); UI.toast(c.tributText || 'Ein Tribut erscheint!', '#d8a0ff');
      }
      return;
    }
    const tb = k.tribut;
    tb.gegner += dt / c.gegnerZeit;
    const amSchrein = Math.abs(s.x - tb.x) < 16 && s.amBoden;
    const still = Math.abs(s.vx) < 8;
    if (amSchrein && still) {
      if (s.reittier) absteigen();    // Kanalisieren wirft dich vom Reittier
      k.kanal += dt / (talent(4, 'a') ? c.kanalDauer * 0.55 : c.kanalDauer);
    } else if (k.kanal > 0) { k.kanal = 0; if (amSchrein) UI.toast('Kanal unterbrochen! Stillstehen!', '#ff9a9a'); }
    if (k.kanal >= 1) {
      S().wir++; S().nr++; k.tribut = null; k.pauseT = c.pause;
      Sound.sfx('legendaer'); Welt.effektBei('spieler', 'lilaflamme');
      xp(c.xpTribut, '(Tribut!)');
      UI.toast('TRIBUT FÜR EUCH! ' + S().wir + ' : ' + S().die, '#9aff9a');
      if (S().wir >= 3) { if (!S().die) Spiel.setze('tribut_3_0'); Spiel.setze('sturm_fluch'); Dialog.start(c.dialogFluch); }
    } else if (tb.gegner >= 1) {
      S().die++; S().nr++; k.tribut = null; k.pauseT = c.pause;
      Sound.sfx('daneben'); xp(c.xpTrostpreis);
      UI.toast((c.gegnerTributTexte || ['Die Gegner haben den Tribut.'])[S().die % (c.gegnerTributTexte || ['x']).length] + '  ' + S().wir + ' : ' + S().die, '#ff9a9a');
      if (S().die >= 3) {
        S().wir = 0; S().die = 0;
        UI.toast(c.fluchGegnerText || 'Die Gegner haben 3 Tribute. Alles auf Anfang!', '#ff6a6a'); UI.wackeln(6);
      }
    }
  }

  // ---------- Kern-Kampf ----------
  function treffer() {
    const s = Welt.spieler;
    if (s.unverwundbar > 0) return;
    absteigen(s.reittier ? 'Vom Reittier geworfen!' : null);
    k.herzen--; s.unverwundbar = 1.2; Sound.sfx('aua'); UI.wackeln(4);
    if (k.herzen <= 0) {
      Spiel.zaehle('sturmTode');
      k.herzen = maxHerzen(); k.schuesse = []; k.pings = []; if (k.kampf) { k.kampf.tode++; k.kampf.strahlen = []; }
      s.x = cfg().arenaLinks * T + 8; s.y = boden(); s.vx = s.vy = 0; s.unverwundbar = 2;
      Sound.sfx('tod'); UI.toast(cfg().todText || 'Tot. Respawn.', '#ff9a9a');
    }
  }
  const maxHerzen = () => talent(7, 'a') ? 4 : 3;
  function kampfStart() {
    const c = cfg();
    k.kampf = { hp: c.kern.hp, ringT: 2, pingT: 3.5, trefferT: 0, eCd: 0, winkel: 0, tot: false, phase: 1, strahlen: [], strahlT: 2, tode: 0 };
    k.herzen = maxHerzen();
    Dialog.start(c.dialogKern, { danach: () => Regie.intro({ name: 'DER KERN DER REROLLER', titel: 'Bosskampf · Sturm-Nexus', farbe: '#6a3ab8', bild: 'kern', spruch: 'David: „ICH LEBE FÜR DIESEN MOMENT!“' }) });
  }
  function updateKampf(dt) {
    const c = cfg(), K = k.kampf, s = Welt.spieler, by = boden();
    const kx = c.kern.x * T + 8, ky = by - 22;
    K.trefferT = Math.max(0, K.trefferT - dt); K.eCd = Math.max(0, K.eCd - dt); k.heroCd = Math.max(0, k.heroCd - dt);
    // Phasen: Der Kern würfelt seine Angriffe neu
    const phase = K.hp > c.kern.hp * 0.66 ? 1 : K.hp > c.kern.hp * 0.33 ? 2 : 3;
    if (phase > K.phase) {
      K.phase = phase; k.schuesse = []; k.pings = []; K.strahlen = []; K.ringT = 2; K.pingT = 2.6; K.strahlT = 1.8;
      Regie.phase(phase === 2 ? 'REROLL! NEUE ANGRIFFE' : 'LETZTER REROLL. ALLES!', '#d890ff'); Regie.funken(kx, ky, 70, ['#d890ff', '#ffffff', '#7ad8ff'], 170); Sound.sfx('knall');
      UI.toast(phase === 2 ? 'Blitzsäulen! Raus aus dem hellen Streifen!' : 'Der Kern reißt auf! Gleich habt ihr ihn!', '#e0b0ff');
    }
    if (K.phase >= 2) {
      K.strahlT -= dt;
      if (K.strahlT <= 0) { K.strahlT = K.phase === 3 ? 2.5 : 3.4; const o = Math.random() * 30; for (const d of K.phase === 3 ? [-84, -42, 0, 42, 84] : [-60, 0, 60]) K.strahlen.push({ x: s.x + d + (d ? o - 15 : 0), t: 0 }); Sound.sfx('zischen'); }
      for (let i = K.strahlen.length - 1; i >= 0; i--) { const b = K.strahlen[i]; if (!b) continue; const alt = b.t; b.t += dt; if (alt < 1 && b.t >= 1) { if (!i) { Sound.sfx('smite'); UI.wackeln(5); } } if (b.t > 1 && b.t < 1.25 && Math.abs(b.x - s.x) < 11) { treffer(); } if (b.t > 1.4) K.strahlen.splice(i, 1); }
    }
    // Ring aus Kugeln (mit wandernder Lücke)
    K.ringT -= dt;
    if (K.ringT <= 0) {
      K.ringT = c.kern.ringAlle * (K.phase === 3 ? 0.85 : 1); K.winkel += 0.45;
      for (let i = 0; i < 12; i++) {
        const w = K.winkel + i * Math.PI / 6;
        st_push(kx, ky, Math.cos(w) * 58, Math.sin(w) * 58);
      }
      Sound.sfx('zischen');
    }
    // Pings fallen vom Himmel (Bodenmarkierung warnt vorher)
    K.pingT -= dt;
    if (K.pingT <= 0) {
      K.pingT = c.kern.pingAlle;
      const zeichen = c.kern.pings || ['?'];
      for (let i = 0; i < 2; i++) k.pings.push({ x: s.x + (i ? 1 : -1) * (6 + Math.random() * 30), y: -10, t: 0, z: zeichen[Math.floor(Math.random() * zeichen.length)] });
    }
    for (let i = k.pings.length - 1; i >= 0; i--) {
      const p = k.pings[i]; if (!p) continue;   // Liste kann beim Respawn geleert werden
      p.t += dt;
      if (p.t > 0.9) p.y += 260 * dt;
      if (p.y > by - 24 && p.y < by && Math.abs(p.x - s.x) < 10 && s.y > by - 26) { k.pings.splice(i, 1); treffer(); continue; }
      if (p.y >= by) { Welt.effekt('staub', p.x, by); k.pings.splice(i, 1); }
    }
    for (let i = k.schuesse.length - 1; i >= 0; i--) {
      const p = k.schuesse[i]; if (!p) continue;
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.abs(p.x - s.x) < 6 && p.y > s.y - 22 && p.y < s.y) { k.schuesse.splice(i, 1); treffer(); continue; }
      if (p.t > 6 || p.y > by) k.schuesse.splice(i, 1);
    }
    // Schlagen
    if (Input.pressed('act') && K.eCd <= 0 && Math.abs(s.x - kx) < 34) {
      K.eCd = 0.45; schaden(talent(7, 'b') ? 2 : 1);
    }
    // Heroische
    if (Input.pressed('ult') && S().talente[10] && k.heroCd <= 0) {
      const h = (c.heroische || {})[Spiel.figur] || { name: 'Heroische', ruf: 'HEROISCHE!' };
      k.heroCd = 12; k.schuesse = []; k.pings = [];
      UI.blase(Welt.spieler, h.ruf, 2.5); UI.toast('HEROISCHE: ' + h.name, '#ffd24a');
      Welt.effekt('goldsaeule', kx, by); Sound.sfx('legendaer'); UI.wackeln(10);
      schaden(4);
    }
  }
  function st_push(x, y, vx, vy) { k.schuesse.push({ x, y, vx, vy, t: 0 }); }
  function schaden(n) {
    const K = k.kampf;
    K.hp -= n; K.trefferT = 0.3; Sound.sfx('rumms'); UI.wackeln(5); Regie.stopp(n > 2 ? 0.16 : 0.045);
    { const x = cfg().kern.x * T + 8; Regie.zahl(x + Math.random() * 16 - 8, boden() - 44, n, n > 2 ? '#ffd24a' : '#ffffff'); Regie.funken(x, boden() - 26, 8 + n * 5, ['#d890ff', '#ffffff', '#9a6ae8'], 110); }
    Welt.effekt('staub', cfg().kern.x * T + 8, boden() - 20);
    if (K.hp <= 0 && !K.tot) {
      K.tot = true; k.schuesse = []; k.pings = [];
      Spiel.setze('kern_zerstoert'); if (!K.tode) Spiel.setze('kern_makellos'); Sound.sfx('knall'); UI.wackeln(18); K.strahlen = [];
      for (let i = 0; i < 3; i++) Regie.funken(cfg().kern.x * T + 8, boden() - 20 - i * 12, 60, ['#d890ff', '#ffffff', '#ffd24a', '#7ad8ff'], 120 + i * 60);
      for (let i = 0; i < 5; i++) Welt.effekt('konfetti', cfg().kern.x * T + 8 + (i - 2) * 14, boden() - 30);
      Dialog.start(cfg().dialogSieg);
    }
  }

  // ---------- Hauptschleife ----------
  function update(dt, blockiert) {
    if (!aktiv()) { if (geladenFuer) { Welt.spieler.reittier = false; Welt.spieler.tempoFaktor = 1; } geladenFuer = null; return; }
    if (geladenFuer !== Welt.gebietId || !k) neu();
    if (blockiert) return;
    // Talentwahl öffnet sich, sobald eine Stufe erreicht ist
    const t = offeneTalentStufe();
    if (t) { UI.oeffne('talente', t); return; }
    reiten(dt);
    updateSammeln(dt);
    updateTribut(dt);
    const c = cfg(), s = Welt.spieler;
    if (Spiel.flag('sturm_fluch') && !Spiel.flag('kern_zerstoert') && !k.kampf && s.x > c.arenaLinks * T) kampfStart();
    if (k.kampf && !k.kampf.tot) updateKampf(dt);
  }

  // ---------- Talent-Overlay ----------
  let tw = null;
  function talentStart(t) { tw = { t, sel: 0, zeit: 0 }; Sound.sfx('chor'); }
  function talentUpdate(dt) {
    tw.zeit += dt;
    if (Input.pressed('left') || Input.pressed('right')) { tw.sel = 1 - tw.sel; Sound.sfx('klick'); }
    if (tw.zeit > 0.4 && Input.pressed('act')) {
      const w = tw.t.wahl[tw.sel];
      S().talente[tw.t.stufe] = w.id;
      UI.schliessen(); Sound.sfx('fertig');
      UI.toast('Talent gewählt: ' + w.name, '#ffd24a');
      if (tw.t.stufe === 10) UI.toast('Heroische bereit: R im Kampf am Kern!', '#ffd24a');
      tw = null;
    }
  }
  function talentMal() {
    const h = UI.h, M = h.M;
    M.fillStyle = 'rgba(8,6,24,.88)'; M.fillRect(0, 0, M.canvas.width, M.canvas.height);
    const t = tw.t;
    h.text('TEAM-STUFE ' + t.stufe + ' – TALENT WÄHLEN', 192, 22, 10, '#ffd24a', 'center');
    if (t.text) h.text(t.text, 192, 38, 5.5, '#d8d0f0', 'center', false);
    t.wahl.forEach((w, i) => {
      const x = 46 + i * 152, an = tw.sel === i;
      const name = w.figuren ? (w.figuren[Spiel.figur] || w.name) : w.name;
      h.panel(x, 54, 140, 104, an ? '#ffd24a' : '#5a4a8a', an ? 'rgba(60,40,90,.97)' : 'rgba(30,22,50,.95)');
      h.text(name, x + 70, 64, 7.5, an ? '#ffffff' : '#c8c0e0', 'center');
      const zeilen = h.umbrechen(w.info, 128, 5.5);
      zeilen.forEach((z, j) => h.text(z, x + 70, 84 + j * 8, 5.5, '#e8e0ff', 'center', false));
      if (w.david) h.text('David: ' + w.david, x + 70, 140, 4.8, '#9ad8ff', 'center', false);
    });
    h.text('A/D wählen · E bestätigen', 192, 172, 5.5, 'rgba(255,255,255,.6)', 'center', false);
  }
  UI.registriere('talente', { start: talentStart, update: talentUpdate, mal: talentMal });

  // ---------- Zeichnen ----------
  const r = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };

  // Reittier pro Figur (nur Rechtecke, gespiegelt nach Blickrichtung)
  function malReittier(g, s) {
    const zeit = performance.now() / 1000, b = s.blick < 0 ? -1 : 1, x = Math.round(s.x), y = Math.round(s.y);
    const lauf = Math.abs(s.vx) > 12 && s.amBoden ? Math.floor(zeit * 10) % 2 : 0;
    const R = (dx, dy, w, h, col) => r(g, b > 0 ? x + dx : x - dx - w, y + dy, w, h, col);
    const art = ((cfg() && cfg().reittiere) || {})[Spiel.figur] || {};
    switch (art.art) {
      case 'hund':   // Lilo
        R(-10, -12, 18, 7, '#c89a5a'); R(6, -16, 7, 6, '#c89a5a'); R(11, -14, 3, 2, '#1a1a1a'); R(5, -17, 3, 4, '#8a6a3a');
        R(-12, -12, 3, 3, '#c89a5a');
        R(-8, -5, 3, 5 - lauf, '#a87a4a'); R(4, -5, 3, 5 - (1 - lauf), '#a87a4a'); R(-3, -12, 6, 2, '#d0302a');
        break;
      case 'boxe':   // Bass-Box auf Rädern
        R(-10, -14, 20, 11, '#1a1a22'); R(-6, -12, 7, 7, '#3a3a4a'); R(-4, -10, 3, 3, Math.floor(zeit * 8) % 2 ? '#ff2a9a' : '#7a2a5a');
        R(3, -12, 5, 5, '#3a3a4a'); R(-8, -3, 4, 3, '#555'); R(5, -3, 4, 3, '#555');
        break;
      case 'traktor':   // Rasenmäher-Traktor
        R(-11, -12, 20, 8, '#3a8a3a'); R(4, -16, 4, 4, '#3a3a3a'); R(-11, -5, 7, 5, '#1a1a1a'); R(5, -4, 5, 4, '#1a1a1a');
        R(-9, -4, 3, 3, '#888'); R(10, -10, 3, 2, '#ffd24a');
        if (lauf) R(-16, -2, 3, 2, '#5aaa3a');
        break;
      default:   // Einhorn der Integrale
        R(-10, -13, 18, 7, '#f4f0ff'); R(6, -18, 6, 7, '#f4f0ff'); R(10, -16, 2, 2, '#1a1020'); R(9, -22, 2, 4, '#ffd24a');
        R(-13, -13, 3, 6, '#d890ff'); R(4, -19, 3, 3, '#d890ff');
        R(-8, -6, 2, 6 - lauf, '#e0dcf0'); R(-4, -6, 2, 6 - (1 - lauf), '#e0dcf0'); R(2, -6, 2, 6 - lauf, '#e0dcf0'); R(6, -6, 2, 6 - (1 - lauf), '#e0dcf0');
        if (b) R(-3, -11, 6, 2, '#5ab4ff');
    }
  }

  function malWelt(g) {
    if (!aktiv() || !k) return;
    const c = cfg(), zeit = performance.now() / 1000, by = boden(), s = Welt.spieler;
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    // Erfahrungskugeln
    for (const e of Welt.objekte) if (e.typ === 'kugel' && !S().kugeln.includes(e.nr)) {
      const yy = e.py - 8 + Math.sin(zeit * 3 + e.nr) * 2;
      r(g, e.px - 3, yy - 3, 6, 6, '#5ab4ff'); r(g, e.px - 1, yy - 2, 2, 2, '#ffffff');
    }
    // Söldnerlager: Kreis + Fortschritt
    for (const e of Welt.objekte) if (e.typ === 'lager') {
      const fertig = S().lager.includes(e.nr);
      g.strokeStyle = fertig ? 'rgba(120,255,120,.6)' : 'rgba(255,210,74,.8)'; g.lineWidth = 1;
      g.beginPath(); g.ellipse(e.px, e.py - 1, 26, 5, 0, 0, Math.PI * 2); g.stroke();
      if (!fertig) {
        for (let i = 0; i < 3; i++) { const sx = e.px - 14 + i * 14, sy = e.py; r(g, sx - 3, sy - 10, 6, 10, '#8a6a4a'); r(g, sx - 2, sy - 13, 4, 4, '#c8a06a'); r(g, sx - 1, sy - 12, 1, 1, '#1a1a1a'); }
        if (e.fang > 0) { r(g, e.px - 16, e.py - 22, 32, 3, '#2a2a3a'); r(g, e.px - 16, e.py - 22, 32 * Math.min(1, e.fang / c.lagerDauer), 3, '#ffd24a'); }
      }
    }
    // Schreine
    c.schreine.forEach((sx, i) => {
      const x = sx * T + 8, an = k.tribut && k.tribut.schrein === i;
      r(g, x - 8, by - 6, 16, 6, '#3a2a4a'); r(g, x - 5, by - 24, 10, 18, '#4a3a5a'); r(g, x - 7, by - 27, 14, 3, '#2a1a3a');
      if (an) {
        const p = 0.5 + 0.5 * Math.sin(zeit * 6);
        g.fillStyle = `rgba(200,120,255,${0.3 + 0.3 * p})`; g.fillRect(x - 10, by - 44, 20, 44);
        r(g, x - 3, by - 38 - p * 3, 6, 8, '#e0a0ff'); r(g, x - 1, by - 36 - p * 3, 2, 2, '#ffffff');
      }
    });
    // Kern
    const kx = c.kern.x * T + 8, verflucht = Spiel.flag('sturm_fluch'), zerstoert = Spiel.flag('kern_zerstoert');
    if (!zerstoert) {
      const blitz = k.kampf && k.kampf.trefferT > 0;
      const KP = k.kampf ? k.kampf.phase : 1, hy = by - 6 - Math.round(Math.sin(zeit * 2.2) * 3), jx = blitz ? Math.round(Math.random() * 4 - 2) : 0;
      r(g, kx - 20, by - 6, 40, 6, '#2a2a3a'); r(g, kx - 15, by - 9, 30, 3, '#4a3a6a'); r(g, kx - 20, by - 6, 40, 1, '#8a6ac8');
      const farb = KP === 3 ? ['#a82a6a', '#e85a9a'] : KP === 2 ? ['#5a3ad8', '#8a7aff'] : ['#7a4ac8', '#a878f0'];
      for (let i = 0; i < 20; i++) { const w = i < 7 ? 6 + i * 3 : 27 - (i - 7) * 1.7; r(g, kx - w / 2 + jx, hy - 58 + i * 2.6, w, 3, blitz ? '#ffffff' : i % 3 ? farb[0] : farb[1]); r(g, kx - w / 2 + jx, hy - 58 + i * 2.6, 3, 3, blitz ? '#ffffff' : '#d8b8ff'); }
      const px = Math.max(-3, Math.min(3, (s.x - kx) / 14)), lid = Math.sin(zeit * 0.9) > 0.97 ? 1 : 9;   // Auge verfolgt dich
      r(g, kx - 8, hy - 42, 16, lid, '#ffe8a0'); if (lid > 1) { r(g, kx - 2 + px, hy - 42, 4, 9, KP === 3 ? '#c81a3a' : '#2a1040'); r(g, kx - 1 + px, hy - 40, 1, 2, '#ffffff'); }
      if (KP >= 2) { [[-6, -52], [-4, -49], [-5, -46], [5, -30], [6, -27], [4, -24]].forEach(([x, y]) => r(g, kx + x, hy + y, 2, 4, '#ffe8ff')); } if (KP >= 3) { [[8, -44], [10, -41], [-9, -34], [-8, -31], [-10, -28], [0, -20], [1, -17]].forEach(([x, y]) => r(g, kx + x, hy + y, 2, 4, '#ffffff')); }
      for (let i = 0; i < 3 + KP * 2; i++) { const w = zeit * (0.8 + KP * 0.5) + i * 6.28 / (3 + KP * 2), z = Math.sin(w); r(g, kx + Math.cos(w) * 30 - 2, hy - 32 + z * 9, 4, 7, z > 0 ? '#d8b8ff' : '#5a3a8a'); }   // Splitter kreisen
      if (k.kampf && !k.kampf.tot && k.kampf.ringT < 0.7) { const q = 1 - k.kampf.ringT / 0.7; g.strokeStyle = `rgba(255,220,255,${q})`; g.lineWidth = 2; g.beginPath(); g.arc(kx, hy - 32, 40 * (1 - q) + 8, 0, 6.29); g.stroke(); }
      if (k.kampf) for (const b of k.kampf.strahlen) { if (b.t < 1) { g.fillStyle = `rgba(200,140,255,${0.12 + b.t * 0.3})`; g.fillRect(Math.round(b.x - 11), 0, 22, by); r(g, b.x - 11, by - 3, 22, 3, '#ff6a9a'); } else { const a = 1 - (b.t - 1) / 0.4; g.globalAlpha = Math.max(0, a); r(g, b.x - 11, 0, 22, by, '#c88aff'); r(g, b.x - 5, 0, 10, by, '#ffffff'); for (let q = 0; q < 8; q++) r(g, b.x - 14 + ((q * 13 + zeit * 200) % 28), q * by / 8, 3, 12, '#ffe8ff'); g.globalAlpha = 1; } }
      if (!verflucht) { g.strokeStyle = `rgba(120,200,255,${0.5 + 0.3 * Math.sin(zeit * 4)})`; g.beginPath(); g.arc(kx, by - 34, 38, 0, Math.PI * 2); g.stroke(); }
    } else {
      r(g, kx - 14, by - 8, 28, 8, '#2a2a3a'); r(g, kx - 10, by - 12, 6, 4, '#5a3a8a'); r(g, kx + 3, by - 11, 5, 3, '#5a3a8a');
    }
    // Geschosse
    for (const p of k.schuesse) { r(g, p.x - 2, p.y - 2, 4, 4, '#d890ff'); r(g, p.x - 1, p.y - 1, 2, 2, '#ffffff'); }
    for (const p of k.pings) {
      const warn = 0.4 + 0.4 * Math.sin(zeit * 20);
      g.fillStyle = `rgba(255,80,80,${warn})`; g.fillRect(Math.round(p.x - 9), by - 3, 18, 3);
      if (p.y > -8) { r(g, p.x - 6, p.y - 7, 13, 13, '#ffd24a'); r(g, p.x - 5, p.y - 6, 11, 11, '#1a1a2a'); g.fillStyle = '#ffd24a'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText(p.z, p.x + 0.5, p.y + 3); }
    }
    // Beschwör-Balken über dem Spieler
    if (k.mountT > 0) { r(g, s.x - 10, s.y - 32, 20, 3, '#2a2a3a'); r(g, s.x - 10, s.y - 32, 20 * (1 - k.mountT / c.beschwoerDauer), 3, '#ffd27a'); }
    g.restore();
  }

  function malHUD() {
    if (!aktiv() || !k || Spiel.szene !== 'spiel' || UI.overlay || Dialog.cur || Spiel.zr) return;
    const h = UI.h, M = h.M, Sk = h.S, c = cfg();
    // Team-Stufe (oben, rechts von den Quest-Zeilen)
    const st = stufe(), rest = S().xp % c.xpProStufe;
    h.panel(160, 3, 130, 19, '#9ad8ff', 'rgba(16,20,44,.88)');
    h.text('TEAM-STUFE ' + st, 165, 5, 5.5, '#ffffff', 'left', false);
    h.text('Wir ' + S().wir + ' : ' + S().die + ' Reroller', 285, 5.5, 4.8, '#e0c0ff', 'right', false);
    M.fillStyle = 'rgba(255,255,255,.15)'; M.fillRect(h.X(165), h.Y(14), 120 * Sk, 3 * Sk);
    M.fillStyle = '#5ab4ff'; M.fillRect(h.X(165), h.Y(14), 120 * Sk * (st >= 10 ? 1 : rest / c.xpProStufe), 3 * Sk);
    // Tribut-Wettlauf (rechts)
    if (k.tribut) {
      h.panel(296, 17, 84, 26, '#d890ff', 'rgba(30,16,44,.88)');
      h.text('TRIBUT! Stillstehen', 338, 18.5, 4.8, '#ffffff', 'center', false);
      h.text('Du', 300, 26.5, 4, '#9aff9a', 'left', false); h.text('Reroller', 300, 34, 4, '#ff9a9a', 'left', false);
      M.fillStyle = 'rgba(255,255,255,.12)'; M.fillRect(h.X(322), h.Y(28), 54 * Sk, 3 * Sk); M.fillRect(h.X(322), h.Y(35.5), 54 * Sk, 3 * Sk);
      M.fillStyle = '#9aff9a'; M.fillRect(h.X(322), h.Y(28), 54 * Sk * Math.min(1, k.kanal), 3 * Sk);
      M.fillStyle = '#ff6a6a'; M.fillRect(h.X(322), h.Y(35.5), 54 * Sk * Math.min(1, k.tribut.gegner), 3 * Sk);
    }
    // Kampf: Kern-Leben + Herzen (rechts)
    if (k.kampf && !k.kampf.tot) {
      h.panel(296, 17, 84, 16, '#d890ff', 'rgba(30,16,44,.88)');
      h.text('KERN', 338, 18, 4.5, '#ffffff', 'center', false);
      M.fillStyle = '#9a6ae8'; M.fillRect(h.X(300), h.Y(25.5), 76 * Sk * Math.max(0, k.kampf.hp / c.kern.hp), 4 * Sk);
      for (let i = 0; i < maxHerzen(); i++) h.text('♥', 334 + i * 11 - (maxHerzen() - 3) * 11, 36, 9, i < k.herzen ? '#ff4a6a' : '#4a3a4a');
    }
    const tipps = ['Z Reittier'];
    if (k.kampf && !k.kampf.tot) tipps.push('E Kern schlagen', 'Rote Markierung = Ping fällt!');
    if (S().talente[10]) tipps.push('R Heroische' + (k.heroCd > 0 ? ' (' + Math.ceil(k.heroCd) + ')' : ''));
    h.text(tipps.join(' · '), 8, 198, 5, 'rgba(255,255,255,.6)', 'left', false);
  }

  const musik = () => aktiv() && k && k.kampf && !k.kampf.tot ? (k.kampf.phase === 3 ? 'kern_wut' : 'kern') : null;
  return { update, musik, malWelt, malHUD, malReittier, aktiv, stufe, get zustand() { return k; }, get daten() { return S(); } };
})();
window.Sturm = Sturm;
