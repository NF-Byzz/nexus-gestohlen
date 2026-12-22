// =====================================================================
//  ESKORTE – Fracht schieben (Kapitel 3, Hero-Shooter-Epoche)
//  Aktiv in Gebieten mit  eskorte: { ... }  (siehe data/kapitel3/eskorte.js)
//   F = schießen (Zielhilfe: maximal)   R = Ultimate (wenn voll)
//  Die Fracht fährt nur, wenn du daneben stehst und keine Drohne in der Nähe ist.
//  Am Ziel warten die Drachenbrüder (Ninja-Bruder + Bogen-Bruder).
// =====================================================================
const Eskorte = (() => {
  const T = 16;
  let st = null, geladenFuer = null;

  const cfg = () => Welt.gebiet && Welt.gebiet.eskorte;
  const aktiv = () => !!cfg();
  const boden = () => Welt.bodenPixel(cfg().start);

  function neu() {
    const c = cfg();
    st = {
      fracht: c.start * T + 8, ruecklaufT: 0, cp: c.start, wellenFertig: [],
      drohnen: [], schuesse: [], feindSchuesse: [], wellen: [],
      herzen: 3, ult: 0, ultBenutzt: 0, schussCd: 0, voiceT: 4,
      stats: { treffer: 0, schuesse: 0, tode: 0, alleinZeit: 0, ultKills: 0 },
      brueder: null,
    };
    geladenFuer = Welt.gebietId;
  }

  function fortschritt() { const c = cfg(); return (st.fracht - (c.start * T + 8)) / ((c.ende - c.start) * T); }

  // ---------- Schaden am Spieler ----------
  function treffer() {
    const s = Welt.spieler;
    if (s.unverwundbar > 0) return;
    st.herzen--; s.unverwundbar = 1.2;
    Sound.sfx('aua'); UI.wackeln(4);
    if (st.herzen <= 0) {
      st.stats.tode++; Spiel.zaehle('eskorteTode');
      st.herzen = 3;
      const imKampf = st.brueder && !st.brueder.besiegt;
      s.x = (imKampf ? cfg().arenaLinks : st.cp) * T + 8; s.y = boden(); s.vx = 0; s.vy = 0; s.unverwundbar = 2;
      st.feindSchuesse = [];
      UI.toast((cfg().todesTexte || ['Respawn am Checkpoint.'])[Math.floor(Math.random() * (cfg().todesTexte || ['x']).length)], '#ff9a9a');
      Sound.sfx('tod');
    }
  }

  // ---------- Schießen mit Zielhilfe ----------
  function ziele() {
    const liste = st.drohnen.filter(d => d.hp > 0).map(d => ({ x: d.x, y: d.y, ref: d }));
    if (st.brueder) for (const b of [st.brueder.ninja, st.brueder.bogen]) if (b.hp > 0) liste.push({ x: b.x, y: b.y - 12, ref: b });
    return liste;
  }
  function schiessen() {
    const s = Welt.spieler, z = ziele();
    if (st.schussCd > 0) return;
    st.schussCd = 0.3; st.stats.schuesse++;
    let ziel = null, best = 260;
    for (const t of z) { const d = Math.hypot(t.x - s.x, t.y - (s.y - 12)); if (d < best) { best = d; ziel = t; } }
    const sx = s.x + s.blick * 6, sy = s.y - 12;
    let vx = s.blick * 320, vy = 0;
    if (ziel) { const d = Math.hypot(ziel.x - sx, ziel.y - sy) || 1; vx = (ziel.x - sx) / d * 320; vy = (ziel.y - sy) / d * 320; s.blick = Math.sign(vx) || s.blick; }
    st.schuesse.push({ x: sx, y: sy, vx, vy, t: 0 });
    Sound.sfx('klick');
  }
  function schaden(ref, n) {
    ref.hp -= n; ref.trefferT = 0.2; st.stats.treffer++;
    if (ref.boss) { Regie.zahl(ref.x, ref.y - 26, n); Regie.funken(ref.x, ref.y - 12, 5, ['#ffffff', '#ffd24a'], 70); }
    st.ult = Math.min(100, st.ult + (cfg().ultProTreffer || 5));
    if (ref.hp <= 0) { Welt.effekt('staub', ref.x, ref.y); Sound.sfx('rumms'); }
  }

  // Flächenschaden (z. B. Patzes Böller)
  function umkreis(x, y, radius, n) {
    if (!st) return; const B = st.brueder && !st.brueder.besiegt ? [st.brueder.ninja, st.brueder.bogen].map(b => ({ b, y: b.y || boden() })) : [];
    for (const q of st.drohnen.map(b => ({ b, y: b.y })).concat(B)) if (q.b.hp > 0 && Math.hypot(q.b.x - x, q.y - y) < radius + 8) schaden(q.b, n);
  }
  function ultimate() {
    const fig = Spiel.figur, u = (cfg().ults || {})[fig] || { name: 'Ultimate', ruf: 'ULTIMATE!' };
    st.ult = 0; st.ultBenutzt++;
    let kills = 0;
    st.drohnen.forEach(d => { if (d.hp > 0) { d.hp = 0; kills++; Welt.effekt('lilaflamme', d.x, d.y + 20); } });
    if (st.brueder) for (const b of [st.brueder.ninja, st.brueder.bogen]) if (b.hp > 0) { b.hp = Math.max(0, b.hp - 3); b.trefferT = 0.4; }
    st.feindSchuesse = [];
    st.stats.ultKills += kills; Regie.stopp(0.18); if (kills >= 3) Spiel.setze('ult_dreifach');
    UI.blase(Welt.spieler, u.ruf, 2.5);
    UI.toast('ULTIMATE: ' + u.name + (kills ? ' – ' + kills + ' Drohnen auf einmal!' : ''), '#ffd24a');
    Welt.effektBei('spieler', 'goldsaeule'); Sound.sfx('legendaer'); UI.wackeln(8);
  }

  // ---------- Drohnen ----------
  function welle(n) {
    const s = Welt.spieler;
    for (let i = 0; i < n; i++) st.drohnen.push({ x: s.x + 200 + i * 30, y: 40 + (i % 3) * 18, hp: 2, schussT: 1.5 + i * 0.4, ziel: (i - n / 2) * 40, t: Math.random() * 6, trefferT: 0 });
    UI.toast((cfg().wellenText || 'Drohnen im Anflug!'), '#ff9a6a');
  }
  function updateDrohnen(dt) {
    const s = Welt.spieler;
    for (const d of st.drohnen) {
      if (d.hp <= 0) continue;
      d.t += dt; d.trefferT = Math.max(0, d.trefferT - dt);
      const zx = s.x + 40 + d.ziel, zy = 50 + Math.sin(d.t * 1.5) * 14 + (d.ziel % 3) * 6;
      d.x += (zx - d.x) * Math.min(1, dt * 1.2); d.y += (zy - d.y) * Math.min(1, dt * 1.5);
      d.schussT -= dt;
      if (d.schussT <= 0) {
        d.schussT = 1.8 + Math.random() * 0.8;
        const dx = s.x - d.x, dy = (s.y - 12) - d.y, l = Math.hypot(dx, dy) || 1;
        st.feindSchuesse.push({ x: d.x, y: d.y + 4, vx: dx / l * 120, vy: dy / l * 120, t: 0, farbe: '#ff5a5a' });
      }
    }
    st.drohnen = st.drohnen.filter(d => d.hp > 0 || d.trefferT > 0);
  }

  // ---------- Drachenbrüder ----------
  function bruea() {
    const c = cfg().brueder, by = boden();
    st.brueder = {
      wut: 0, grossT: 4,
      ninja: { boss: true, x: c.ninja * T + 8, y: by, hp: c.hp, zustand: 'warte', t: 1.5, ziel: null, trefferT: 0, blick: -1 },
      bogen: { boss: true, x: c.bogen.x * T + 8, y: c.bogen.y * T, hp: c.hp, t: 1.2, schuesse: 0, trefferT: 0, blick: -1 },
    };
    st.grosse = [];
    Regie.intro({ name: 'DIE DRACHENBRÜDER', titel: 'Bosskampf · Hanamura', farbe: '#2a6aa8', bild: ['ninjabruder', 'bogenbruder'], spruch: '„Bruder ... ist er tot?“ – „Ich steh neben dir.“' });
  }
  // Fällt ein Bruder, wird der andere wütend: schneller, Wurfsterne, riesiger Geisterdrache
  function wut(B, wer) {
    B.wut = 1; st.feindSchuesse = []; st.wellen = []; const w = wer === 'ninja' ? B.ninja : B.bogen; w.hp = cfg().brueder.hp;
    B.ninja.zustand = 'warte'; B.ninja.t = 1.6; B.bogen.t = 1.4; B.grossT = 2.6;
    Regie.phase(wer === 'ninja' ? 'KLINGE: „BRUDER!!!“' : 'PFEIL: „BRUDER!!!“', '#7ad8ff'); Regie.funken(w.x, w.y - 12, 50, ['#7ad8ff', '#3a8aff', '#ffffff'], 150);
    UI.toast('Der große Drache fliegt auf KOPFHÖHE: Blaue Linie = NICHT springen!', '#9adcff');
  }
  function updateGrosse(dt, x0, x1) {
    const B = st.brueder, s = Welt.spieler, by = boden();
    if (B.wut) B.grossT -= dt;
    // Erst wenn nichts anderes zum Springen zwingt – sonst wäre der Treffer unausweichlich
    if (B.wut && B.grossT <= 0 && !st.grosse.length && !st.wellen.length && B.ninja.zustand === 'warte') { B.grossT = 6.5; const dir = s.x > (x0 + x1) / 2 ? 1 : -1; st.grosse.push({ dir, x: dir > 0 ? x0 - 70 : x1 + 70, t: 0 }); Sound.sfx('chor'); UI.blase(B.ninja.hp > 0 ? B.ninja : B.bogen, 'GROSSER DRACHE!', 1.4); }
    for (let i = st.grosse.length - 1; i >= 0; i--) {
      const w = st.grosse[i]; if (!w) continue; w.t += dt; if (w.t < 1.2) continue;
      if (!w.los) { w.los = true; Sound.sfx('knall'); UI.wackeln(8); }
      w.x += w.dir * 250 * dt; const hinten = w.x - w.dir * 100;
      if (s.y < by - 5 && s.x > Math.min(w.x, hinten) - 6 && s.x < Math.max(w.x, hinten) + 6) treffer();
      if (w.dir > 0 ? hinten > x1 + 60 : hinten < x0 - 60) st.grosse.splice(i, 1);
    }
  }
  function updateBrueder(dt) {
    const B = st.brueder, s = Welt.spieler, c = cfg(), by = boden();
    const x0 = c.arenaLinks * T + 8, x1 = c.arenaRechts * T + 8;
    const n = B.ninja, b = B.bogen;
    n.trefferT = Math.max(0, n.trefferT - dt); b.trefferT = Math.max(0, b.trefferT - dt);
    if (!B.wut && (n.hp <= 0) !== (b.hp <= 0)) wut(B, n.hp > 0 ? 'ninja' : 'bogen');
    updateGrosse(dt, x0, x1);
    const ruhe = st.grosse.length > 0;   // solange der große Drache fliegt, greift sonst niemand an
    // Ninja: rote Linie am Boden, dann Dash quer durch die Arena (springen!)
    if (n.hp > 0) {
      if (!ruhe) n.t -= dt;
      if (n.zustand === 'warte' && n.t <= 0) { n.zustand = 'zielt'; n.t = B.wut ? 0.65 : 0.9; n.ziel = n.x < (x0 + x1) / 2 ? x1 : x0; n.blick = Math.sign(n.ziel - n.x); }
      else if (n.zustand === 'zielt' && n.t <= 0) { n.zustand = 'dash'; Sound.sfx('faehigkeit'); }
      else if (n.zustand === 'dash') {
        const alt = n.x;
        n.x += n.blick * 420 * dt;
        if ((n.blick > 0 && n.x >= n.ziel) || (n.blick < 0 && n.x <= n.ziel)) { n.x = n.ziel; n.zustand = 'warte'; n.t = B.wut ? 1.5 : 2.2;
          if (B.wut) for (const w of [-22, 14, 50]) st.feindSchuesse.push({ x: n.x, y: by - 14, vx: -n.blick * 120, vy: -w * 0.9, t: 0, farbe: '#c8f8e8', stern: true }); }
        if (s.y > by - 14 && ((alt - s.x) * (n.x - s.x) <= 0 || Math.abs(n.x - s.x) < 8)) treffer();
      }
    }
    // Bogen-Bruder: Pfeile auf dich, jeder 4. Schuss eine Drachen-Welle über den Boden (springen!)
    if (b.hp > 0) {
      if (!ruhe) b.t -= dt; b.blick = Math.sign(s.x - b.x) || -1;
      if (b.t <= 0) {
        b.schuesse++;
        if (b.schuesse % 4 === 0) {
          st.wellen.push({ x: b.x, dir: -1, t: 0 }, { x: b.x, dir: 1, t: 0 });
          UI.blase(b, (c.drachenRuf || 'DRACHEN! ... zwei kleine.'), 1.5); b.t = B.wut ? 1.5 : 2.2;
        } else {
          const dx = s.x - b.x, dy = (s.y - 12) - (b.y - 14), l = Math.hypot(dx, dy) || 1;
          st.feindSchuesse.push({ x: b.x, y: b.y - 14, vx: dx / l * 115, vy: dy / l * 115, t: 0, farbe: '#ffd27a', pfeil: true });
          if (B.wut) for (const q of [-0.22, 0.22]) st.feindSchuesse.push({ x: b.x, y: b.y - 14, vx: (dx * Math.cos(q) - dy * Math.sin(q)) / l * 115, vy: (dx * Math.sin(q) + dy * Math.cos(q)) / l * 115, t: 0, farbe: '#7ac8ff', pfeil: true });
          b.t = B.wut ? 1.6 : 2.0;
        }
      }
    }
    for (let i = st.wellen.length - 1; i >= 0; i--) {
      const w = st.wellen[i]; if (!w) continue;
      w.t += dt; w.x += w.dir * 150 * dt;
      if (Math.abs(w.x - s.x) < 9 && s.y > by - 12) treffer();
      if (w.x < x0 - 40 || w.x > x1 + 40) st.wellen.splice(i, 1);
    }
    if (n.hp <= 0 && b.hp <= 0 && !B.besiegt) {
      B.besiegt = true; st.feindSchuesse = []; st.wellen = []; st.grosse = []; UI.wackeln(16); Sound.sfx('knall'); if (!st.stats.tode) Spiel.setze('eskorte_makellos');
      Regie.funken(n.x, by - 14, 60, ['#ffd24a', '#7affd8', '#ffffff'], 160); Regie.funken(b.x, b.y - 14, 60, ['#ffd24a', '#7ac8ff', '#ffffff'], 160);
      Spiel.setze('brueder_besiegt');
      Dialog.start(c.dialogSieg);
    }
  }

  // ---------- Hauptschleife ----------
  function update(dt, blockiert) {
    if (!aktiv()) { geladenFuer = null; return; }
    if (geladenFuer !== Welt.gebietId || !st) neu();
    if (blockiert) return;
    const c = cfg(), s = Welt.spieler, by = boden();
    st.schussCd = Math.max(0, st.schussCd - dt);
    if (Input.pressed('bauen')) schiessen();
    if (Input.pressed('ult') && st.ult >= 100) ultimate();

    // Fracht
    const amZiel = st.fracht >= c.ende * T + 8;
    const nah = Math.abs(s.x - st.fracht) < 40 && Math.abs(s.y - by) < 40;
    const umkaempft = st.drohnen.some(d => d.hp > 0 && Math.abs(d.x - st.fracht) < 140);
    st.status = amZiel ? 'ziel' : umkaempft ? 'umkaempft' : nah ? 'faehrt' : 'steht';
    if (!amZiel) {
      if (nah && !umkaempft) {
        st.fracht = Math.min(c.ende * T + 8, st.fracht + c.tempo * dt);
        st.ruecklaufT = 0; st.stats.alleinZeit += dt;
        st.ult = Math.min(100, st.ult + dt * (c.ultProSekunde || 2));
      } else if (!nah) {
        st.ruecklaufT += dt;
        if (st.ruecklaufT > 4) st.fracht = Math.max((st.cp) * T + 8, st.fracht - 10 * dt);   // rollt bis zum Checkpoint zurück
      }
      for (const cp of c.checkpoints) if (st.fracht >= cp * T + 8 && st.cp < cp) { st.cp = cp; UI.toast('CHECKPOINT erreicht!', '#7ad8ff'); Sound.sfx('quest'); }
      c.wellen.forEach((w, i) => { if (!st.wellenFertig[i] && fortschritt() >= w.bei) { st.wellenFertig[i] = true; welle(w.anzahl); } });
      if (st.fracht >= c.ende * T + 8 && !Spiel.flag('brueder_kampf')) {
        Sound.sfx('fertig');
        Dialog.start(c.dialogVorKampf, { danach: () => { Spiel.setze('brueder_kampf'); bruea(); } });
      }
    }
    if (Spiel.flag('brueder_kampf') && !Spiel.flag('brueder_besiegt') && !st.brueder) bruea();

    // Team-Rufe
    st.voiceT -= dt;
    if (st.voiceT <= 0 && c.rufe) { st.voiceT = 7 + Math.random() * 4; UI.toast(c.rufe[Math.floor(Math.random() * c.rufe.length)], '#d8d0f0'); }

    updateDrohnen(dt);
    if (st.brueder && !st.brueder.besiegt) updateBrueder(dt);

    // eigene Schüsse
    for (let i = st.schuesse.length - 1; i >= 0; i--) {
      const p = st.schuesse[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      let weg = p.t > 1.2;
      for (const z of ziele()) if (Math.abs(z.x - p.x) < 10 && Math.abs(z.y - p.y) < 12) { schaden(z.ref, 1); weg = true; break; }
      if (weg) st.schuesse.splice(i, 1);
    }
    // feindliche Schüsse
    for (let i = st.feindSchuesse.length - 1; i >= 0; i--) {
      const p = st.feindSchuesse[i]; if (!p) continue;   // Liste kann beim Respawn geleert werden
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.abs(p.x - s.x) < 6 && p.y > s.y - 22 && p.y < s.y) { st.feindSchuesse.splice(i, 1); treffer(); continue; }
      if (p.t > 4 || p.y > by + 10) st.feindSchuesse.splice(i, 1);
    }
    // Medipacks
    for (const e of Welt.objekte) if (e.typ === 'medipack') {
      e.cd = Math.max(0, (e.cd || 0) - dt);
      if (!e.cd && st.herzen < 3 && Math.abs(s.x - e.px) < 10 && Math.abs(s.y - e.py) < 20) { st.herzen = 3; e.cd = 10; Sound.sfx('item'); UI.toast('Medipack! Volle Herzen.', '#9aff9a'); }
    }
  }

  // ---------- Zeichnen ----------
  const r = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function malWelt(g) {
    if (!aktiv() || !st) return;
    const by = boden(), zeit = performance.now() / 1000, c = cfg();
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    // Schienen
    r(g, c.start * T, by - 2, (c.ende - c.start + 1) * T, 2, '#5a5a6a');
    for (let x = c.start * T; x < (c.ende + 1) * T; x += 8) r(g, x, by - 3, 2, 3, '#3a3a44');
    c.checkpoints.forEach(cp => { r(g, cp * T + 7, by - 30, 2, 30, '#7ad8ff'); r(g, cp * T + 9, by - 30, 8, 6, st.cp >= cp ? '#7ad8ff' : '#3a4a5a'); });
    r(g, c.ende * T + 7, by - 36, 2, 36, '#ffd24a'); r(g, c.ende * T + 9, by - 36, 10, 7, '#ffd24a');
    // Medipacks
    for (const e of Welt.objekte) if (e.typ === 'medipack' && !e.cd) { r(g, e.px - 5, e.py - 10, 10, 9, '#f4f4f4'); r(g, e.px - 1, e.py - 9, 2, 7, '#e03a3a'); r(g, e.px - 4, e.py - 6, 8, 2, '#e03a3a'); }
    // Fracht: Wagen mit großem Geschenk-Kristall
    const fx = st.fracht, fb = st.status === 'faehrt' ? Math.round(Math.sin(zeit * 20)) : 0;
    r(g, fx - 18, by - 14 + fb, 36, 10, '#4a5a7a'); r(g, fx - 18, by - 14 + fb, 36, 2, '#7a8aaa');
    r(g, fx - 14, by - 5, 6, 5, '#1a1a1a'); r(g, fx + 8, by - 5, 6, 5, '#1a1a1a');
    for (let k = 0; k < 10; k++) { const w = k < 5 ? k * 2 + 2 : (10 - k) * 2; r(g, fx - w / 2, by - 34 + k * 2 + fb, w, 2, k < 4 ? '#c8f0ff' : '#5ab4ff'); }
    const leucht = st.status === 'faehrt' ? '#7aff7a' : st.status === 'umkaempft' ? '#ff6a6a' : '#ffd24a';
    r(g, fx - 2, by - 16 + fb, 4, 2, leucht);
    // Drohnen
    for (const d of st.drohnen) {
      const blitz = d.trefferT > 0 ? '#ffffff' : null;
      r(g, d.x - 7, d.y - 3, 14, 6, blitz || '#5a5a6a'); r(g, d.x - 3, d.y - 6, 6, 3, blitz || '#7a7a8a');
      r(g, d.x - 10, d.y - 5, 4, 1, '#aaaaaa'); r(g, d.x + 6, d.y - 5, 4, 1, '#aaaaaa');
      r(g, d.x - 1, d.y - 1, 2, 2, d.schussT < 0.4 ? '#ff3a3a' : '#ff9a3a');
      if (d.hp <= 0) { g.globalAlpha = 0.5; r(g, d.x - 7, d.y - 3, 14, 6, '#ffffff'); g.globalAlpha = 1; }
    }
    // Drachenbrüder
    if (st.brueder) {
      const B0 = st.brueder, { ninja: n, bogen: b } = st.brueder;
      if (n.hp > 0) {
        if (n.zustand === 'zielt') {   // Warnung: rote Linie über den Boden + Ausrufezeichen über dem Ninja
          g.fillStyle = `rgba(255,40,40,${0.6 + 0.35 * Math.sin(zeit * 24)})`;
          g.fillRect(c.arenaLinks * T, by - 5, (c.arenaRechts - c.arenaLinks + 1) * T, 5);
          r(g, n.x - 1, by - 38, 3, 8, '#ff3a3a'); r(g, n.x - 1, by - 28, 3, 3, '#ff3a3a');
        }
        const fr = Sprites.figur('ninjabruder', DATA.npcs.ninjabruder);
        const zj = n.zustand === 'zielt' ? Math.round(Math.sin(zeit * 40)) : 0;
        if (n.zustand === 'dash') { for (let k = 5; k > 0; k--) { g.globalAlpha = 0.5 - k * 0.08; g.drawImage(fr.lauf1[n.blick < 0 ? 'l' : 'r'], Math.round(n.x - 9 - n.blick * 12 * k), by - 24); } g.globalAlpha = 1; for (let k = 0; k < 6; k++) r(g, n.x - n.blick * (10 + k * 15), by - 14 + (k % 3) * 3, 14, 1, '#b8ffe8'); r(g, n.x + n.blick * 9 - 5, by - 13, 11, 2, '#ffffff'); }
        else { const kx = n.x + (n.zustand === 'zielt' ? -n.blick * 7 : n.blick * 6); for (let k = 0; k < 12; k++) r(g, kx - n.blick * k * 0.5 + zj, by - 12 - k, 1, 1, k < 2 ? '#c8a02a' : '#e8f8ff'); }
        if (B0.wut) { for (let k = 0; k < 7; k++) r(g, n.x - 9 + ((k * 5 + zeit * 20) % 18), by - 4 - ((zeit * 40 + k * 9) % 26), 2, 4, k % 2 ? '#7affd8' : '#3ac85a'); }
        g.drawImage(fr[n.zustand === 'dash' ? 'lauf1' : 'idle'][n.blick < 0 ? 'l' : 'r'], Math.round(n.x - 9), by - 24);
        if (n.trefferT > 0) r(g, n.x - 8, by - 24, 16, 24, 'rgba(255,255,255,0.5)');
      }
      if (b.hp > 0) {
        const fr = Sprites.figur('bogenbruder', DATA.npcs.bogenbruder);
        g.drawImage(fr.idle[b.blick < 0 ? 'l' : 'r'], Math.round(b.x - 9), b.y - 24);
        const spannt = b.t < 0.6 ? (0.6 - b.t) * 9 : 0, bx = b.x + b.blick * 8;   // Bogen biegt sich, Sehne wird gezogen
        for (let k = -8; k <= 8; k++) r(g, bx + b.blick * (3 - Math.abs(k) * 0.42), b.y - 13 + k, 2, 1, '#a86a3a'); for (let k = -7; k <= 7; k++) r(g, bx - b.blick * (1 + spannt * (1 - Math.abs(k) / 7)), b.y - 13 + k, 1, 1, '#f4f0e0');
        if (b.schuesse % 4 === 3 && b.t < 1.1) for (let k = 0; k < 10; k++) { const w = zeit * 7 + k * 0.63; r(g, b.x + Math.cos(w) * (22 - k), b.y - 14 + Math.sin(w) * (20 - k), 2, 2, k % 2 ? '#7ac8ff' : '#d8f4ff'); }
        if (B0.wut) for (let k = 0; k < 7; k++) r(g, b.x - 9 + ((k * 5 + zeit * 20) % 18), b.y - 4 - ((zeit * 40 + k * 9) % 26), 2, 4, k % 2 ? '#7ac8ff' : '#3a6aff');
        if (b.t < 0.6 && b.schuesse % 4 !== 3) r(g, b.x + b.blick * 9 - 1, b.y - 15, 3, 3, Math.floor(zeit * 16) % 2 ? '#ffffff' : '#ffd27a');   // Pfeil wird gespannt
        if (b.trefferT > 0) r(g, b.x - 8, b.y - 24, 16, 24, 'rgba(255,255,255,0.5)');
      }
      for (const w of st.grosse) {   // der große Geisterdrache auf Kopfhöhe
        if (w.t < 1.2) { g.fillStyle = `rgba(90,190,255,${0.35 + 0.3 * Math.sin(zeit * 22)})`; g.fillRect(c.arenaLinks * T, by - 40, (c.arenaRechts - c.arenaLinks + 1) * T, 14); for (let k = 0; k < 6; k++) r(g, (w.dir > 0 ? c.arenaLinks * T + 10 : c.arenaRechts * T) + w.dir * ((zeit * 90 + k * 44) % 260), by - 35, 8, 3, '#e8f8ff'); continue; }
        for (let k = 24; k >= 0; k--) { const dx = w.x - w.dir * k * 4.2, dy = by - 34 + Math.sin(zeit * 9 - k * 0.45) * 5, d = k > 19 ? 24 - k + 2 : 9; r(g, dx - 7, dy - d / 2 - 3, 14, d + 6, 'rgba(80,160,255,.18)'); r(g, dx - 3, dy - d / 2, 6, d, k % 2 ? '#3a8aff' : '#6ab8ff'); r(g, dx - 3, dy + d / 2 - 2, 6, 2, '#d8f4ff'); if (k % 3 === 0) r(g, dx - 1, dy - d / 2 - 4, 2, 4, '#e8fcff'); if (k === 7 || k === 15) { r(g, dx - 2, dy + d / 2, 3, 6, '#6ab8ff'); r(g, dx + w.dir * 2 - 2, dy + d / 2 + 5, 5, 2, '#e8fcff'); } }
        const hx = w.x + w.dir * 6, hy = by - 36 + Math.sin(zeit * 9) * 5, m = Math.abs(Math.sin(zeit * 10)) * 4, V = (dx, dy, b2, hh, col) => r(g, w.dir > 0 ? hx + dx : hx - dx - b2, hy + dy, b2, hh, col);
        V(-7, -8, 15, 13, '#7ac8ff'); V(6, -5, 10, 5, '#9adcff'); V(5, 2 + m, 10, 3, '#9adcff'); V(6, 0, 1, 2, '#ffffff'); V(10, 0, 1, 2, '#ffffff'); V(14, 0, 1, 2, '#ffffff'); V(2, -5, 3, 2, '#ffd24a'); V(-6, -14, 2, 7, '#e8fcff'); V(-10, -16, 5, 2, '#e8fcff'); V(-1, -12, 2, 5, '#e8fcff'); V(12, -8, 9, 1, '#d8f4ff'); V(-12, -6, 6, 9, '#d8f4ff');
      }
      for (const w of st.wellen) {   // kleine Drachen-Schlangen
        // Blauer Geisterdrache: leuchtender Körper, Kopf mit Hörnern und Maul
        for (let k = 11; k >= 0; k--) {
          const dx = w.x - w.dir * k * 4, dy = by - 8 - Math.sin(zeit * 12 - k * 0.7) * 3, d = k > 8 ? 3 : 6;
          r(g, dx - 4, dy - 2, 8, d + 4, 'rgba(90,170,255,.25)'); r(g, dx - 2, dy, 4, d, k % 2 ? '#3a8aff' : '#7ac8ff');
          if (k % 3 === 1) r(g, dx - 1, dy - 2, 2, 2, '#d8f4ff');
        }
        const kx = w.x + w.dir * 3, ky = by - 10 - Math.sin(zeit * 12) * 3, auf = Math.sin(zeit * 16) > 0 ? 2 : 0;
        r(g, kx - 4, ky, 8, 5, '#9adcff'); r(g, kx + (w.dir > 0 ? 3 : -7), ky + 1 - auf, 4, 2, '#9adcff'); r(g, kx + (w.dir > 0 ? 3 : -7), ky + 4 + auf / 2, 4, 1, '#9adcff');
        r(g, kx, ky + 1, 1, 1, '#ffffff'); r(g, kx - w.dir * 4, ky - 3, 2, 3, '#e8f8ff'); r(g, kx - w.dir * 7, ky - 4, 2, 2, '#e8f8ff');
      }
    }
    for (const p of st.schuesse) r(g, p.x - 2, p.y - 1, 4, 2, '#7ad8ff');
    for (const p of st.feindSchuesse) if (p.stern) { const a = Math.floor(zeit * 20) % 2; r(g, p.x - 3, p.y - (a ? 1 : 3), a ? 7 : 1, a ? 1 : 7, p.farbe); r(g, p.x - (a ? 0 : 2), p.y - (a ? 3 : 0), a ? 1 : 5, a ? 7 : 1, '#ffffff'); } else r(g, p.x - (p.pfeil ? 4 : 2), p.y - 1, p.pfeil ? 8 : 3, 2, p.farbe);
    g.restore();
  }

  function malHUD() {
    if (!aktiv() || !st || Spiel.szene !== 'spiel' || UI.overlay || Dialog.cur || Spiel.zr) return;
    const h = UI.h, c = cfg(), M = h.M, S = h.S;
    // Fortschrittsleiste oben
    const p = Math.min(1, fortschritt());
    const boss = st.brueder && !st.brueder.besiegt;
    if (!boss) {   // im Bosskampf stehen hier die Lebensbalken der Brüder
    h.panel(110, 3, 164, 16, '#ffd24a', 'rgba(20,20,40,.85)');
    M.fillStyle = 'rgba(255,255,255,.15)'; M.fillRect(h.X(116), h.Y(12), 152 * S, 3 * S);
    M.fillStyle = '#ffd24a'; M.fillRect(h.X(116), h.Y(12), 152 * S * p, 3 * S);
    c.checkpoints.forEach(cp => { const q = (cp - c.start) / (c.ende - c.start); M.fillStyle = '#7ad8ff'; M.fillRect(h.X(116 + 152 * q), h.Y(10), 2 * S, 7 * S); });
    const txt = { faehrt: 'Fracht fährt', umkaempft: 'Fracht UMKÄMPFT – Drohnen abschießen!', steht: 'Fracht steht – stell dich daneben', ziel: 'Fracht am Ziel!' }[st.status] || '';
    h.text(txt, 192, 4.5, 5, st.status === 'umkaempft' ? '#ff9a9a' : '#ffffff', 'center', false);
    }
    if (st.brueder && !st.brueder.besiegt) [[st.brueder.ninja, 'KLINGE', '#7affa8'], [st.brueder.bogen, 'PFEIL', '#7ac8ff']].forEach(([b, n, farbe], i) => { const x = 110 + i * 84; h.panel(x, 4, 80, 13, st.brueder.wut && b.hp > 0 ? '#ff5a5a' : farbe, 'rgba(14,14,30,.9)'); h.text(n + (b.hp <= 0 ? ' (dramatisch gefallen)' : st.brueder.wut ? ' – WUT' : ''), x + 4, 5.5, 4.2, '#ffffff', 'left', false); M.fillStyle = 'rgba(255,255,255,.15)'; M.fillRect(h.X(x + 4), h.Y(12), 72 * S, 3 * S); M.fillStyle = b.trefferT > 0 ? '#ffffff' : farbe; M.fillRect(h.X(x + 4), h.Y(12), 72 * S * Math.max(0, b.hp / c.brueder.hp), 3 * S); });
    // Herzen + Ultimate
    for (let i = 0; i < 3; i++) h.text('♥', 343 + i * 11, 38, 9, i < st.herzen ? '#ff4a6a' : '#4a3a4a');
    h.panel(300, 22, 78, 16, st.ult >= 100 ? '#ffd24a' : '#7a7a9a', 'rgba(20,20,40,.85)');
    h.text(st.ult >= 100 ? 'ULTIMATE BEREIT! [R]' : 'Ultimate ' + Math.floor(st.ult) + ' %', 339, 24.5, 5, st.ult >= 100 ? '#ffd24a' : '#d8d0f0', 'center', false);
    M.fillStyle = st.ult >= 100 ? '#ffd24a' : '#7ad8ff'; M.fillRect(h.X(304), h.Y(32), 70 * S * st.ult / 100, 2 * S);
    h.text('F schießen (Zielhilfe: maximal) · R Ultimate', 8, 198, 5, 'rgba(255,255,255,.6)', 'left', false);
  }

  // =================================================================
  //  PLAY OF THE GAME – Overlay nach dem Sieg (Dialog-Aktion 'potg')
  //  { aktion: 'potg', danach: 'dialogId' }   Texte: cfg().potg
  // =================================================================
  let pg = null;
  function potgStart(arg) {
    const c = (DATA.gebiete[Welt.gebietId] || {}).eskorte || {};
    const P = c.potg || {};
    const sx = (st && st.stats) || { treffer: 0, schuesse: 0, tode: 0, ultKills: 0, alleinZeit: 0 };
    pg = { t: 0, danach: arg && arg.danach, titel: (P.titel || {})[Spiel.figur] || P.titelStandard || 'Der Fracht-Kuschler',
      karten: [
        { kopf: 'Genauigkeit', wert: Math.round(100 * sx.treffer / Math.max(1, sx.schuesse)) + ' %', fuss: P.genau || 'Zielhilfe: maximal' },
        { kopf: 'Zeit an der Fracht', wert: Math.round(sx.alleinZeit) + ' s', fuss: P.fracht || 'Ganz allein. Wie immer.' },
        { kopf: 'Tode', wert: String(sx.tode), fuss: sx.tode ? (P.tode || 'Heiler war AFK.') : (P.keineTode || 'Unsterblich. Fast.') },
        { kopf: 'Ult-Kills', wert: String(sx.ultKills), fuss: P.ult || 'Highlight-reif' },
      ] };
    Sound.sfx('chor');
  }
  function potgUpdate(dt) {
    pg.t += dt;
    if (pg.t > 1.2 && Math.floor((pg.t - dt) * 2) !== Math.floor(pg.t * 2) && pg.t < 4) Sound.sfx('klick');
    if (pg.t > 3.5 && Input.pressed('act')) { UI.schliessen(); const d = pg.danach; pg = null; if (d) Dialog.start(d); }
  }
  function potgMal() {
    const h = UI.h, M = h.M, S = h.S, t = pg.t;
    M.fillStyle = 'rgba(10,6,20,.92)'; M.fillRect(0, 0, M.canvas.width, M.canvas.height);
    // schräge Banner-Streifen
    const rein = Math.min(1, t / 0.6);
    M.fillStyle = '#ffd24a'; M.fillRect(h.X(-400 + 400 * rein), h.Y(22), 384 * S, 2 * S);
    M.fillStyle = '#ff7a3a'; M.fillRect(h.X(400 - 400 * rein), h.Y(56), 384 * S, 2 * S);
    h.text('PLAY OF THE GAME', 192, 28, 13, '#ffffff', 'center');
    if (t > 0.6) h.text(String(Spiel.sprecher('player').name || '').toUpperCase() + ' – ' + pg.titel, 192, 46, 6.5, '#ffd24a', 'center', false);
    // Spielerfigur in Siegerpose, mit Glanz
    if (t > 0.9) {
      const fr = Sprites.figur(Spiel.figur, Spiel.figurDef());
      const img = (Math.floor(t * 3) % 2 ? fr.sprung : fr.idle).r;
      const gx = 192 - 24, gy = 66;
      for (let k = 0; k < 8; k++) { const w = 3 + Math.sin(t * 4 + k) * 2; M.fillStyle = 'rgba(255,210,74,.25)'; M.fillRect(h.X(192 + Math.cos(k * 0.8 + t) * 34 - w / 2), h.Y(90 + Math.sin(k * 0.8 + t) * 20), w * S, w * S); }
      h.bild(img, 0, 0, img.width, img.height, gx, gy, img.width * 3, img.height * 3);
    }
    // Statistik-Karten drehen sich nacheinander auf
    pg.karten.forEach((k, i) => {
      const t0 = 1.2 + i * 0.5; if (t < t0) return;
      const auf = Math.min(1, (t - t0) / 0.3), b = 80 * auf, x = 10 + i * 92 + (80 - b) / 2;
      h.panel(x, 138, b, 50, '#ffd24a', 'rgba(40,24,60,.95)');
      if (auf < 1) return;
      h.text(k.kopf, x + 40, 142, 5, '#d8c0ff', 'center', false);
      h.text(k.wert, x + 40, 152, 11, '#ffffff', 'center');
      h.text(k.fuss, x + 40, 172, 4.6, '#ffd27a', 'center', false);
    });
    if (t > 3.5) h.text('[E] Weiter', 192, 196, 5.5, 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 5)) + ')', 'center', false);
  }
  UI.registriere('potg', { start: potgStart, update: potgUpdate, mal: potgMal });

  const musik = () => aktiv() && st && st.brueder && !st.brueder.besiegt ? (st.brueder.wut ? 'brueder_wut' : 'brueder') : null;
  return { umkreis, update, malWelt, malHUD, aktiv, musik, get stats() { return st && st.stats; }, get zustand() { return st; } };
})();
