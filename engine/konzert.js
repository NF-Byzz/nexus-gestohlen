// =====================================================================
//  KONZERT – Rhythmus-Spiel mit dem Barden-Hai (Overlay 'konzert')
//  Noten kommen aus DATA.eigeneLieder[id].takte (zur MP3) oder aus der Melodie des Liedes.
//  Spielstand: Spiel.stats.konzert { id: { s: Sterne, p: Punkte } }. Daten: data/kapitel3/konzert.js
// =====================================================================
const Konzert = (() => {
  const C = () => DATA.konzert, rnd = a => a[Math.floor(Math.random() * a.length)];
  const X0 = 132, SB = 30, ZIEL = 166, OBEN = 22, FARBE = ['#ff6a8a', '#5ac8ff', '#ffd24a', '#7aff9a'], PFEIL = [[-1, 0], [0, 1], [0, -1], [1, 0]];
  const f = (x, y, w, hh, c) => { const h = UI.h; h.M.fillStyle = c; h.M.fillRect(h.X(x), h.Y(y), w * h.S, hh * h.S); };
  const stand = () => Spiel.stats.konzert || (Spiel.stats.konzert = {});
  const sterne = () => Object.values(Spiel.stats.konzert || {}).reduce((a, s) => a + s.s, 0);
  const geschafft = () => Object.values(Spiel.stats.konzert || {}).filter(s => s.s > 0).length;
  let k = null, radioNr = 0;

  // Quelle: eigene MP3 auf diesem Rechner, sonst das offizielle Video, sonst die eingebaute Melodie
  const eigen = id => !!(DATA.eigeneLieder || {})[id] && !Sound.fehlt(DATA.musik['lied_' + id].datei);
  const perVideo = id => !eigen(id) && Leinwand.geht(id) && DATA.offiziell[id].versatz != null;
  // Hörverzögerung (z. B. Bluetooth): lernt aus deinen Treffern
  let ohr = 0, fehler = []; try { ohr = +localStorage.getItem('nexusGestohlen_versatz') || 0; } catch (e) { /* egal */ }
  function lernen(d) {
    fehler.push(d); if (fehler.length < 8) return;
    const m = fehler.slice().sort((a, b) => a - b)[4]; fehler = []; if (Math.abs(m) < 0.012) return;
    ohr = Math.max(-0.25, Math.min(0.25, ohr + m * 0.5)); try { localStorage.setItem('nexusGestohlen_versatz', ohr.toFixed(3)); } catch (e) { /* egal */ }
  }

  // ---------- Noten ----------
  function notenplan(id, stufe) {
    const eig = (DATA.eigeneLieder || {})[id], m = DATA.musik['lied_' + id]; let roh = [];
    if (perVideo(id)) roh = DATA.takte[id].map(([t, s, w]) => ({ t: t + DATA.offiziell[id].versatz, s, w })); else
    if (eig && !Sound.fehlt(m.datei)) roh = eig.takte.map(([t, s, w]) => ({ t, s, w }));
    else {   // aus der Melodiestimme des 8-Bit-Liedes, wiederholt bis zum Ende
      const n = m.stimmen[0].noten.trim().split(/\s+/).map(q => q.split(':')), HT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; let t = 0, alt = null, s = 1;
      while (t < C().dauer) for (const [name, d] of n) {
        const w = parseFloat(d || 1) * 60 / m.bpm;
        if (name !== '-') { const h = HT[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12 * +name.slice(-1); if (alt != null && h !== alt) s = (s + (h > alt ? 1 : 3)) % 4; alt = h; roh.push({ t, s, w: 1 + w }); }
        t += w; if (t >= C().dauer) break;
      }
    }
    roh = roh.filter(n => n.t > 1.2 && n.t < C().dauer - 2);
    const wahl = [];   // stärkste Schläge zuerst, mit Mindestabstand
    for (const n of roh.slice().sort((a, b) => b.w - a.w)) if (!wahl.some(q => Math.abs(q.t - n.t) < stufe.abstand - 0.005)) wahl.push({ t: n.t, s: n.s });
    wahl.sort((a, b) => a.t - b.t);
    wahl.forEach((n, i) => { if (i && wahl[i - 1].s === n.s && n.t - wahl[i - 1].t < 0.26) n.s = (n.s + 1) % 4; n.gold = i % 11 === 7; });
    return wahl;
  }

  // ---------- Ablauf ----------
  function start() { k = { phase: 'wahl', sel: Math.max(0, DATA.lieder.findIndex(l => 'lied_' + l.id === Spiel.jukebox)), stufe: 1, t: 0, fx: [], rufe: [] }; }
  function los() {
    const l = DATA.lieder[k.sel], st = C().stufen[k.stufe], film = perVideo(l.id); fehler = [];
    Object.assign(k, { phase: 'spiel', film, nr: (k.nr || 0) + 1, lied: l, st, t: -3, noten: notenplan(l.id, st), punkte: 0, wert: 0, kombo: 0, maxKombo: 0, laune: 55, power: 0, powerT: 0, druck: [0, 0, 0, 0], fx: [], rufe: [], perfekt: 0, gut: 0, weg: 0, timo: null, timoT: 22, spielt: false, wort: null });
    Sound.sfx('glocke');
  }
  const mal = () => Math.min(4, 1 + Math.floor(k.kombo / 10)) * (k.powerT > 0 ? 2 : 1);
  function ruf(liste) { if (k.rufe.length < 2) k.rufe.push({ text: rnd(liste), x: 30 + Math.random() * 60 + (Math.random() < 0.5 ? 0 : 230), t: 0 }); }
  function wort(text, farbe, s) { k.wort = { text, farbe, t: 0, s }; }
  function getroffen(n, d) {
    const p = d < 0.065; n.weg = true; p ? k.perfekt++ : k.gut++; k.kombo++; k.maxKombo = Math.max(k.maxKombo, k.kombo);
    k.wert += p ? 1 : 0.65; k.punkte += (p ? 100 : 60) * mal(); k.laune = Math.min(100, k.laune + (p ? 2.2 : 1.2));
    if (n.gold) { k.power = Math.min(100, k.power + 34); Sound.sfx('item'); }
    wort(p ? 'PERFEKT' : 'GUT', p ? '#ffd24a' : '#9ad8ff', n.s);
    for (let i = 0; i < (p ? 10 : 5); i++) k.fx.push({ x: X0 + n.s * SB + SB / 2, y: ZIEL, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 90, t: 0, c: n.gold ? '#ffd24a' : FARBE[n.s] });
    if (k.kombo % 25 === 0) { ruf(C().jubel); wort(k.kombo + 'er KOMBO!', '#9aff9a', 1.5); }
  }
  function verfehlt(n) {
    n.weg = true; k.weg++; if (k.kombo >= 10) ruf(C().buh); k.kombo = 0; k.laune -= k.st.patzer; wort('VERPASST', '#ff7a7a', n.s);
    if (k.st.patzer && k.laune <= 0) ende(true);
  }
  function ende(buh) {
    const n = Math.max(1, k.noten.length), q = k.wert / n, id = k.lied.id, alt = stand()[id] || { s: 0, p: 0 }, vorher = geschafft();
    const s = buh ? 0 : C().sterneAb.filter(g => q >= g).length;
    const neu = Math.max(0, s - alt.s), staub = neu * 40 * k.st.lohn; Spiel.stats.staub = (Spiel.stats.staub || 0) + staub;
    stand()[id] = { s: Math.max(s, alt.s), p: Math.max(k.punkte, alt.p) };
    Object.assign(k, { phase: 'fertig', buh, quote: q, sterne: s, staub, rekord: !buh && k.punkte > alt.p, t: 0, spielt: false });
    Sound.sfx(buh ? 'daneben' : s === 3 ? 'legendaer' : 'fertig'); Spiel.zaehle('auftritte');
    if (vorher < C().tourAb && geschafft() >= C().tourAb) { Spiel.setze('konzert_tour'); UI.toast(C().tourText, '#7ad8ff'); }
    Spiel.speichern();
  }

  function update(dt) {
    for (let i = k.fx.length - 1; i >= 0; i--) { const q = k.fx[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * dt; if (q.t > 0.6) k.fx.splice(i, 1); }
    if (k.phase === 'wahl') {
      k.t += dt; const n = DATA.lieder.length;
      if (Input.pressed('pause')) return UI.schliessen();
      if (Input.pressed('up') || Input.pressed('down')) { k.sel = (k.sel + (Input.pressed('up') ? n - 1 : 1)) % n; Sound.sfx('klick'); }
      if (Input.pressed('left') || Input.pressed('right')) { k.stufe = (k.stufe + (Input.pressed('left') ? 2 : 1)) % 3; Sound.sfx('klick'); }
      if (Input.pressed('act') && k.t > 0.3) los(); return;
    }
    if (k.phase === 'fertig') {
      k.t += dt; if (k.t < 0.8) return;
      if (Input.pressed('ult')) return los();
      if (Input.pressed('act') || Input.pressed('pause')) { k.phase = 'wahl'; k.t = 0; } return;
    }
    if (Input.pressed('pause')) { k.phase = 'wahl'; k.t = 0; k.spielt = false; return; }
    // Uhr: läuft selbst und gleicht sich an die Musik an
    const vor = k.t;
    if (k.film && !Leinwand.geht(k.lied.id)) return los();                     // Video gesperrt: mit der Melodie neu starten
    const film = k.film ? Leinwand.position() : null; k.warten = k.film && film == null; if (k.warten) return;   // lädt, Werbung oder pausiert
    if (k.film && !k.spielt) { k.spielt = true; k.t = film - ohr; }
    k.t += dt;
    if (k.t >= 0 && !k.spielt) { k.spielt = true; k.t = 0; Sound.neustart('lied_' + k.lied.id); }
    const roh = !k.spielt ? null : k.film ? film : Sound.position(), pos = roh == null ? null : roh - ohr;
    if (pos != null && pos > 0.05) {
      const d = pos - k.t;
      if (Math.abs(d) > 1) { k.t = pos; for (const n of k.noten) if (!n.weg && n.t < pos - 0.2) n.weg = true; }   // Tab war im Hintergrund: nicht bestrafen
      else k.t += d * Math.min(1, dt * 5);
      if (k.t < vor) k.t = vor;
    }
    const tasten = [Input.pressed('left'), Input.pressed('down') || Input.pressed('act'), Input.pressed('up') || Input.pressed('jump'), Input.pressed('right')];
    for (let s = 0; s < 4; s++) {
      k.druck[s] = Math.max(0, k.druck[s] - dt * 6); if (!tasten[s] || !k.spielt) continue;
      k.druck[s] = 1; const n = k.noten.find(q => !q.weg && q.s === s && Math.abs(q.t - k.t) < 0.15);
      if (n) { lernen(k.t - n.t); getroffen(n, Math.abs(n.t - k.t)); } else if (k.noten.some(q => !q.weg && Math.abs(q.t - k.t) < 0.3)) { k.laune = Math.max(1, k.laune - 1); wort('SCHIEF', '#c8a0a0', s); }
    }
    if (Input.pressed('ability') && k.power >= 100) { k.power = 0; k.powerT = 9; Sound.sfx('legendaer'); UI.wackeln(6); wort(C().power, '#7ad8ff', 1.5); ruf(C().jubel); }
    k.powerT = Math.max(0, k.powerT - dt);
    for (const n of k.noten) if (!n.weg && n.t < k.t - 0.15) { verfehlt(n); if (k.phase !== 'spiel') return; }
    if (k.wort && (k.wort.t += dt) > 0.7) k.wort = null;
    for (let i = k.rufe.length - 1; i >= 0; i--) if ((k.rufe[i].t += dt) > 2) k.rufe.splice(i, 1);
    if (k.stufe === 2 && !k.timo && (k.timoT -= dt) <= 0) { k.timo = { x: -30, text: rnd(C().timo) }; k.timoT = 24; }
    if (k.timo && (k.timo.x += dt * 75) > 410) k.timo = null;
    if (k.t > C().dauer || k.noten.every(n => n.weg) && k.t > (k.noten.length ? k.noten[k.noten.length - 1].t : 0) + 1.5) ende(false);
  }

  // ---------- Zeichnen ----------
  // Pfeil aus Balken: Spitze zeigt in Richtung der Spur
  function pfeil(s, x, y, c) { const [dx, dy] = PFEIL[s]; for (let i = 0; i < 5; i++) { const w = 1 + i * 2, q = 4 - i * 1.6; dx ? f(x + dx * q - 0.8, y - w / 2, 1.7, w, c) : f(x - w / 2, y + dy * q - 0.8, w, 1.7, c); } dx ? f(x - dx * 4 - 1.5, y - 1.2, 3, 2.4, c) : f(x - 1.2, y - dy * 3.6 - 1, 2.4, 2, c); }
  function stern(x, y, r, an) { const h = UI.h, M = h.M; M.fillStyle = an ? '#ffd24a' : 'rgba(120,100,150,.4)'; M.beginPath(); for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; M.lineTo(h.X(x + Math.cos(w) * q), h.Y(y + Math.sin(w) * q)); } M.fill(); }
  function licht(x, breit, farbe) { const h = UI.h, M = h.M; M.fillStyle = farbe; M.beginPath(); M.moveTo(h.X(x), h.Y(0)); M.lineTo(h.X(x - breit), h.Y(150)); M.lineTo(h.X(x + breit), h.Y(150)); M.fill(); }
  function buehne(t, wild) {
    f(0, 0, 384, 208, '#1a0c20'); for (let i = 0; i < 24; i++) f(i * 16 + Math.sin(t + i) * 1.2, 0, 9, 150, i % 2 ? '#4a1626' : '#3a1020');
    const col = wild ? ['rgba(90,216,255,.22)', 'rgba(255,90,200,.2)', 'rgba(255,220,90,.2)'] : ['rgba(255,220,150,.10)', 'rgba(255,180,120,.08)', 'rgba(255,220,150,.10)'];
    [50, 192, 334].forEach((x, i) => licht(x + Math.sin(t * (wild ? 3 : 0.8) + i * 2) * 26, 40, col[i]));
    f(0, 150, 384, 58, '#5a3420'); f(0, 150, 384, 2, '#a86c3c');
  }
  function publikum(t, laune) {
    const leute = ['marian', 'julia', 'patze', 'david', 'nele', 'felix', 'krippenparian', 'trumpfhs', 'gastwirt'].filter(id => id !== Spiel.figur);
    leute.forEach((id, i) => { const x = i < 4 ? 2 + i * 30 : 260 + (i - 4) * 30, hop = Math.abs(Math.sin(t * 5.2 + i * 0.7)) * (laune > 75 ? 8 : laune > 35 ? 4 : 0.6); Regie.malBild(id, x, 172 - hop, 28, 36, i >= 4); if (laune > 75) f(x + 22, 170 - hop + Math.sin(t * 9 + i), 2, 4, '#ffd24a'); });
  }
  function malWahl() {
    const h = UI.h, t = performance.now() / 1000, l = DATA.lieder[k.sel]; buehne(t, false);
    h.text('BARDEN-HAI LIVE', 192, 8, 13, h.GOLD, 'center'); h.panel(12, 28, 226, 142, '#ffd24a', 'rgba(24,10,34,.92)');
    DATA.lieder.forEach((q, i) => { const an = i === k.sel, s = stand()[q.id] || { s: 0 }, y = 34 + i * 16.5; if (an) f(15, y - 2, 220, 14, 'rgba(255,210,74,.2)'); h.text((an ? '▸ ' : '') + q.titel, 20, y + 1, Math.min(6, 6 * 168 / h.breite('▸ ' + q.titel, 6)), an ? h.GOLD : '#d8c8e8', 'left', false); for (let j = 0; j < 3; j++) stern(204 + j * 11, y + 5, 4.4, j < s.s); });
    Regie.malBild('bardenhai', 256, 26 + Math.sin(t * 5) * 2, 60, 66); Regie.malBild(Spiel.figur, 312, 30 + Math.sin(t * 5 + 1) * 2, 56, 62, true);
    h.panel(248, 98, 126, 72, '#7ad8ff', 'rgba(16,16,40,.92)'); const st = C().stufen[k.stufe];
    h.text('◂ ' + st.name + ' ▸', 311, 104, 7.5, '#7ad8ff', 'center'); h.umbrechen(st.info, 114, 5).forEach((z, i) => h.text(z, 311, 116 + i * 6.5, 5, '#d8e8ff', 'center', false));
    h.text('Rekord: ' + ((stand()[l.id] || {}).p || 0), 311, 136, 5.6, '#ffffff', 'center', false); h.text('Sterne: ' + sterne() + '/' + DATA.lieder.length * 3, 311, 145, 5.6, h.GOLD, 'center', false);
    h.text(geschafft() >= C().tourAb ? 'Der Hai hilft dir im Finale!' : geschafft() + '/' + C().tourAb + ' Lieder bis zur Finale-Hilfe', 311, 156, 4.8, '#9aff9a', 'center', false);
    h.text('W/S Lied · A/D Schwierigkeit · E Auftritt · Esc zurück', 192, 180, 6, '#ffffff', 'center'); h.text('Im Lied: Pfeile oder A S W D, wenn die Note die Linie trifft. Goldene Nudeln laden den HAI-ALARM (Q).', 192, 190, 4.8, '#c8b8d8', 'center', false); h.text('Musik: Bard Shark · bardshark.bandcamp.com' + (perVideo(l.id) ? ' · Video über YouTube' : ''), 192, 199, 4.4, '#9a8aaa', 'center', false);
  }
  function malNote(n) {
    const p = 1 - (n.t - k.t) / k.st.vorlauf; if (p < 0) return; const y = OBEN + (ZIEL - OBEN) * p, x = X0 + n.s * SB;
    if (n.gold) { for (let i = 0; i < 3; i++) for (let j = 0; j < 11; j++) f(x + 4 + j * 2, y - 5 + i * 4 + Math.sin(j * 0.9 + k.t * 9 + i) * 1.4, 2, 2.4, i % 2 ? '#fff0a8' : '#ffc83a'); }
    else { f(x + 3, y - 7, SB - 6, 14, '#120818'); f(x + 4, y - 6, SB - 8, 12, FARBE[n.s]); f(x + 4, y - 6, SB - 8, 2, 'rgba(255,255,255,.55)'); }
    pfeil(n.s, x + SB / 2, y, n.gold ? '#5a3000' : '#1a0c20');
  }
  function malSpiel() {
    const h = UI.h, t = performance.now() / 1000, wild = k.powerT > 0; buehne(t, wild);
    const hop = Math.abs(Math.sin(t * 5.2)) * (wild ? 10 : 3);
    const hx = k.film ? 262 : 62; Regie.malBild('bardenhai', hx, 76 - hop, 58, 72); Regie.malBild(Spiel.figur, k.film ? 324 : 264, 80 - Math.abs(Math.sin(t * 5.2 + 0.6)) * (wild ? 10 : 3), 56, 68, true); f(hx + 58, 104 - hop, 2, 10, '#c8c8d0'); f(hx + 57, 101 - hop, 4, 4, '#3a3a44');
    if (k.lied.id.includes('chugga')) { const lx = (t * 40) % 440 - 30; f(lx, 143, 22, 7, '#6ab4e8'); f(lx, 136, 9, 8, '#4a8ac8'); f(lx + 15, 138, 3, 5, '#2a4a6a'); f(lx + 14 - (t * 20) % 8, 132 - (t * 9) % 6, 4, 4, 'rgba(255,255,255,.7)'); }
    if (k.film && Leinwand.flaeche()) for (const q of [22, 100]) { f(q, 130, 5, 32, '#150b08'); f(q + 1, 130, 3, 31, '#8a5c34'); f(q - 4, 159, 13, 4, '#150b08'); f(q - 3, 159, 11, 3, '#5a3420'); }   // Pfosten der Leinwand
    f(X0 - 3, 0, SB * 4 + 6, 208, wild ? 'rgba(10,40,70,.9)' : 'rgba(14,6,24,.88)');
    for (let s = 0; s < 4; s++) { f(X0 + s * SB, 0, 1, 208, 'rgba(255,255,255,.12)'); if (k.druck[s] > 0) f(X0 + s * SB, 60, SB, ZIEL - 60, `rgba(255,255,255,${k.druck[s] * 0.14})`); const g = k.druck[s] * 2; f(X0 + s * SB + 2 - g, ZIEL - 8 - g, SB - 4 + g * 2, 16 + g * 2, FARBE[s]); f(X0 + s * SB + 3.5 - g, ZIEL - 6.5 - g, SB - 7 + g * 2, 13 + g * 2, '#1a0c20'); pfeil(s, X0 + s * SB + SB / 2, ZIEL, FARBE[s]); }
    for (const n of k.noten) if (!n.weg && n.t < k.t + k.st.vorlauf) malNote(n);
    for (const q of k.fx) f(q.x, q.y, 2.5, 2.5, q.c);
    publikum(t, k.laune);
    h.text(k.lied.titel, 6, 5, Math.min(5.6, 5.6 * 118 / h.breite(k.lied.titel, 5.6)), '#ffffff', 'left'); f(6, 14, 116, 2, 'rgba(255,255,255,.2)'); f(6, 14, 116 * Math.max(0, Math.min(1, k.t / C().dauer)), 2, h.GOLD);
    h.text('STIMMUNG', 6, 21, 4.8, '#d8c8e8', 'left', false); f(6, 28, 100, 5, '#2a1a34'); f(6, 28, Math.max(0, k.laune), 5, k.laune > 60 ? '#7aff9a' : k.laune > 28 ? '#ffd24a' : '#ff5a5a');
    h.text('HAI-ALARM' + (k.power >= 100 ? ': Q!' : ''), 6, 38, 4.8, k.power >= 100 && Math.floor(t * 6) % 2 ? '#ffffff' : '#7ad8ff', 'left', false); f(6, 45, 100, 5, '#2a1a34'); f(6, 45, wild ? k.powerT / 9 * 100 : k.power, 5, '#5ac8ff');
    h.text(String(k.punkte), 378, 5, 10, h.GOLD, 'right'); h.text('Kombo ' + k.kombo + '  x' + mal(), 378, 19, 6.5, k.kombo >= 10 ? '#9aff9a' : '#d8c8e8', 'right');
    if (k.wort) { const w = k.wort, breit = w.s === 1.5; h.text(w.text, breit ? 192 : X0 + w.s * SB + SB / 2, (breit ? 84 : 148) - w.t * 14, breit ? 8.5 : 5, w.farbe, 'center'); }
    for (const q of k.rufe) { const b = h.breite(q.text, 5) + 8; h.panel(Math.min(380 - b, q.x), 154 - q.t * 3, b, 11, '#1a1020', '#fff6e0'); h.text(q.text, Math.min(380 - b, q.x) + 4, 157 - q.t * 3, 5, '#1a1020', 'left', false); }
    if (k.timo) { Regie.malBild('timo', k.timo.x - 35, 58 + Math.abs(Math.sin(t * 7)) * 3, 70, 84); const b = h.breite(k.timo.text, 5.5) + 10, bx = Math.max(4, Math.min(380 - b, k.timo.x - b / 2)); h.panel(bx, 46, b, 12, '#1a1020', '#fff6e0'); h.text(k.timo.text, bx + 5, 49, 5.5, '#1a1020', 'left', false); }
    if (k.film && k.warten) h.text(k.spielt ? 'PAUSE' : 'GLEICH GEHT\'S LOS ...', 192, 84, k.spielt ? 14 : 8, '#ffffff', 'center');
    else if (k.t < 0) h.text(String(Math.ceil(-k.t)), 192, 76, 30, '#ffffff', 'center');
  }
  function malFertig() {
    const h = UI.h, t = performance.now() / 1000; buehne(t, k.sterne === 3); publikum(t, k.buh ? 10 : 40 + k.sterne * 20);
    h.panel(82, 22, 220, 136, k.buh ? '#ff6a6a' : '#ffd24a', 'rgba(24,10,34,.94)'); h.text(k.buh ? 'AUSGEBUHT!' : 'AUFTRITT GESCHAFFT!', 192, 29, 11, k.buh ? '#ff8a8a' : h.GOLD, 'center');
    for (let i = 0; i < 3; i++) stern(164 + i * 28, 58, 11 * Math.min(1, Math.max(0.3, (k.t - 0.2 - i * 0.25) * 5)), i < k.sterne && k.t > 0.2 + i * 0.25);
    h.umbrechen(k.buh ? C().ausgebuht : C().urteil[k.sterne], 200, 6).forEach((z, i) => h.text(z, 192, 76 + i * 8, 6, '#ffffff', 'center', false));
    h.text(k.punkte + ' Punkte' + (k.rekord ? '  NEUER REKORD!' : ''), 192, 99, 7.5, '#7ad8ff', 'center'); h.text('Perfekt ' + k.perfekt + ' · Gut ' + k.gut + ' · Verpasst ' + k.weg + ' · Beste Kombo ' + k.maxKombo, 192, 112, 5.2, '#d8c8e8', 'center', false);
    if (k.staub) h.text('+' + k.staub + ' Kartenstaub', 192, 123, 6.5, '#9ac8ff', 'center'); h.text('R nochmal · E Liederliste', 192, 143, 6, '#ffffff', 'center');
  }
  UI.registriere('konzert', { start, update, mal: () => ({ wahl: malWahl, spiel: malSpiel, fertig: malFertig })[k.phase]() });

  // ---------- Musik ----------
  // Ohne Wunschlied läuft in der Taverne das Album durch (nur mit eigenen MP3s)
  const radio = () => DATA.eigeneLieder && !Spiel.jukebox ? 'lied_' + DATA.lieder[radioNr % DATA.lieder.length].id : null;
  function musik() {
    if (UI.overlay !== 'konzert' || !k) return null;
    if (k.phase === 'wahl' && !eigen(DATA.lieder[k.sel].id)) return 'taverne';
    return k.phase === 'spiel' ? (k.spielt ? 'lied_' + k.lied.id : 'stille') : k.phase === 'wahl' ? 'lied_' + DATA.lieder[k.sel].id : 'taverne';
  }
  function klang() { const neu = DATA.liedKlang === '8bit' ? 'original' : '8bit'; DATA.setzeLiedKlang(neu); Sound.neustart(null); UI.toast('Klang der Lieder: ' + (neu === '8bit' ? '8-BIT' : 'ORIGINAL'), '#7ad8ff'); }
  // Welches Video gerade auf der Leinwand laufen soll (null = keins)
  function video() {
    if (Spiel.szene !== 'spiel' || Spiel.gebietId !== 'k3_taverne' || Spiel.fade || Spiel.zr) return null;
    if (UI.overlay === 'konzert') return k && k.phase === 'spiel' && k.film ? { id: k.lied.id, ort: 'konzert', nr: k.nr } : null;
    const id = (Spiel.jukebox || '').replace('lied_', ''); return !UI.overlay && !Regie.aktiv && id !== 'taverne' && id && !eigen(id) && Leinwand.geht(id) ? { id, ort: 'taverne', nr: 0 } : null;
  }
  return { video, musik, radio, naechstes: () => { radioNr++; }, klang, sterne, geschafft, get zustand() { return k; } };
})();
window.Konzert = Konzert;
