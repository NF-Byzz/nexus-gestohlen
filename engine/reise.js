// =====================================================================
//  REISE – Zeitriss, Chronik mit Sternen und kleine Mini-Spiele (Kapitel 3)
//  Nach jedem Fragment öffnet sich ein Zeitriss. Du entscheidest selbst, wann
//  du weiterreist. Pro Epoche gibt es 3 freiwillige Sterne; je 3 Sterne geben
//  dir im Finale einen Schild. Daten: data/kapitel3/reise.js (DATA.epochen)
//   Overlays: chronik, anstossen, rollen, lasthit
// =====================================================================
const Reise = (() => {
  const E = () => DATA.epochen;
  const hier = () => E().find(e => e.gebiet === Welt.gebietId);
  const f = (x, y, w, hh, c) => { const h = UI.h; h.M.fillStyle = c; h.M.fillRect(h.X(x), h.Y(y), w * h.S, hh * h.S); };
  const hat = s => s.flag ? [].concat(s.flag).every(n => Spiel.flag(n)) : (Spiel.stats[s.stat] || 0) >= s.ab;
  const anzahl = e => e.sterne.filter(hat).length;
  const gesamt = () => E().reduce((a, e) => a + anzahl(e), 0);
  const maximal = () => E().reduce((a, e) => a + e.sterne.length, 0);

  function oeffneRiss() {
    const e = hier(); if (!e) return;
    Spiel.setze('riss_offen_' + e.gebiet); Sound.sfx('zeitreise'); UI.wackeln(8);
    UI.toast('Ein Zeitriss ist aufgegangen! Reise weiter, wann DU willst.', '#d8a0ff'); Spiel.speichern();
  }
  // Sterne während des Spielens melden
  let letzte = null, pruefT = 0;
  let hinweisT = 0;
  function diamanten(dt) {
    hinweisT = Math.max(0, hinweisT - dt); const s = Welt.spieler;
    for (const e of Welt.objekte) {
      if (e.art !== 'diamant' || Spiel.flag('diamant_' + e.nr) || Math.abs(e.px - s.x) > 22 || Math.abs(e.py - s.y) > 26) continue;
      if (Welt.istFest(Math.floor(e.px / 16), Math.floor((e.py - 8) / 16))) { if (!hinweisT) { hinweisT = 6; UI.toast('Da glitzert etwas IM Stein. Abbauen!', '#9ae8ff'); } continue; }
      if (Math.abs(e.px - s.x) > 13) continue;
      Spiel.setze('diamant_' + e.nr); Sound.sfx('legendaer'); Welt.effektBei('spieler', 'glanz');
      const n = [1, 2, 3].filter(i => Spiel.flag('diamant_' + i)).length; UI.toast('DIAMANT! ' + n + '/3', '#9ae8ff');
      if (n === 3) { Spiel.setze('diamanten_alle'); UI.toast('Drei Diamanten. Raphael würde sich freuen ...', '#9ae8ff'); } Spiel.speichern();
    }
  }
  function update(dt) {
    diamanten(dt); Kobold.update(dt);
    if ((pruefT -= dt) > 0 || !E() || Spiel.kapitel !== 'k3') return;
    pruefT = 0.5;
    const jetzt = E().flatMap(e => e.sterne.filter(hat).map(s => e.gebiet + s.text));
    if (letzte && letzte.figur === Spiel.figur) for (const e of E()) for (const s of e.sterne) if (hat(s) && !letzte.l.includes(e.gebiet + s.text)) {
      UI.toast('★ STERN: ' + s.text + ' (' + gesamt() + '/' + maximal() + ')', '#ffd24a'); Sound.sfx('legendaer'); Welt.effektBei('spieler', 'glanz');
    }
    letzte = { figur: Spiel.figur, l: jetzt };
  }
  function stern(x, y, r, an) { const h = UI.h, M = h.M; M.fillStyle = an ? '#ffd24a' : 'rgba(70,50,90,.55)'; M.beginPath(); for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; M.lineTo(h.X(x + Math.cos(w) * q), h.Y(y + Math.sin(w) * q)); } M.fill(); if (an) f(x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.25, '#ffffff'); }

  // ---------- Chronik (Buch) ----------
  let c = null;
  UI.registriere('chronik', {
    start() { c = { t: 0, sel: 0, e: hier() }; Sound.sfx('karte'); },
    update(dt) {
      c.t += dt;
      if (Input.pressed('up') || Input.pressed('down')) { c.sel = 1 - c.sel; Sound.sfx('klick'); }
      if (Input.pressed('pause')) return UI.schliessen();
      if (c.t > 0.5 && Input.pressed('act')) { UI.schliessen(); if (c.sel === 0) { Spiel.jukebox = null; Spiel.zeitreise(c.e.zu, 'start'); } }
    },
    mal() {
      const h = UI.h, e = c.e, auf = Math.min(1, c.t / 0.3), t = performance.now() / 1000;
      f(0, 0, 384, 208, 'rgba(8,4,20,.86)');
      const b = 172 * auf; h.panel(192 - b, 14, b * 2, 180, '#6a4a2a', '#3a2414'); f(192 - b + 5, 19, b * 2 - 10, 170, '#efe2c0'); f(190.5, 19, 3, 170, '#c8b48a'); if (auf < 1) return;
      const dunkel = '#3a2414';
      h.text('CHRONIK DER NUDELFÜSSLER', 106, 25, 6.5, '#8a3a2a', 'center', false); h.text(e.name, 106, 36, 9, dunkel, 'center', false);
      Regie.malBild(e.bild, 62, 48, 88, 52);
      h.umbrechen(e.text, 150, 5.4).forEach((z, i) => h.text(z, 106, 106 + i * 7, 5.4, dunkel, 'center', false));
      e.sterne.forEach((s, i) => { const da = hat(s); stern(38, 147 + i * 15, da ? 6 + Math.sin(t * 4 + i) * 0.6 : 5.5, da); h.umbrechen(da ? s.text : s.tipp, 134, 5).slice(0, 2).forEach((z, j) => h.text(z, 48, 142 + i * 15 + j * 6, 5, da ? '#7a5a0a' : '#7a6a54', 'left', false)); });
      h.text('DEINE REISE', 278, 25, 6.5, '#8a3a2a', 'center', false);
      E().forEach((x, i) => { const da = x === e, war = Spiel.flag('betreten_' + x.gebiet); if (da) f(204, 35 + i * 14, 150, 12, 'rgba(200,140,60,.35)'); h.text(war ? x.name : '???', 208, 38 + i * 14, 5.6, war ? dunkel : '#a8987a', 'left', false); for (let k = 0; k < x.sterne.length; k++) stern(322 + k * 12, 41 + i * 14, 4.2, hat(x.sterne[k])); });
      const n = gesamt(), schilde = Math.floor(n / 3);
      h.text(n + ' von ' + maximal() + ' Sternen', 278, 124, 6.5, dunkel, 'center', false);
      h.text('Schilde im Finale: ' + schilde + (n < maximal() ? '  (nächster bei ' + (schilde + 1) * 3 + ')' : ''), 278, 133, 5, '#7a5a0a', 'center', false);
      { const n = Kobold.anzahl(); h.text('Zurückgeholte Beute: ' + n + '/6', 278, 139.5, 4.6, n ? '#2a7a4a' : '#a8987a', 'center', false); }
      ['Durch den Riss: ' + e.weiter, 'Noch hierbleiben'].forEach((s, i) => { const an = c.sel === i; h.panel(206, 146 + i * 18, 146, 15, an ? '#ffd24a' : '#a88a5a', an ? '#5a3a8a' : '#8a7050'); h.text((an ? '▸ ' : '') + s, 279, 150.5 + i * 18, 5.8, '#ffffff', 'center', false); });
    },
  });

  // ---------- Anstoßen: Gläser im richtigen Moment ----------
  let a = null;
  UI.registriere('anstossen', {
    start(st) { a = { t: 0, st, runde: 0, treffer: 0, x: 0, pause: 0, msg: 'E drücken, wenn sich die Gläser treffen!' }; },
    update(dt) {
      a.t += dt; if (a.pause > 0) { a.pause -= dt; if (a.pause <= 0 && a.runde >= 4) { UI.schliessen(); if (a.treffer >= 3) Spiel.setze('prost_profi'); Dialog.start(a.st.danach); } return; }
      a.x += dt * (1.6 + a.runde * 0.55);
      if (Input.pressed('act') && a.t > 0.4) {
        const d = Math.abs(Math.cos(a.x)); a.runde++; a.pause = 0.9; const wer = ['Nele', 'David', 'Timo', 'Tilda (Fläschchen)'][a.runde - 1];
        if (d < 0.3) { a.treffer++; a.klirr = 1; Sound.sfx('glocke'); UI.wackeln(4); a.msg = 'KLIRR! Prost, ' + wer + '!'; } else { Sound.sfx('daneben'); a.msg = 'Daneben. ' + wer + ' steht jetzt im Sekt.'; }
      }
    },
    mal() {
      const h = UI.h, d = Math.abs(Math.cos(a.x)) * 90; f(0, 0, 384, 208, 'rgba(14,8,34,.9)');
      h.text('ANSTOSSEN', 192, 20, 12, h.GOLD, 'center');
      const glas = (x, c2) => { f(x - 10, 74, 20, 30, 'rgba(220,240,255,.35)'); f(x - 8, 84, 16, 19, c2); f(x - 1.5, 104, 3, 22, 'rgba(220,240,255,.7)'); f(x - 9, 126, 18, 3, 'rgba(220,240,255,.7)'); for (let i = 0; i < 5; i++) f(x - 6 + i * 3, 100 - ((a.t * 14 + i * 5) % 15), 1, 1, '#ffffff'); };
      glas(180 - d / 1, '#ffe06a'); glas(204 + d / 1, '#ff9ac0'); if (a.pause > 0 && a.klirr) for (let i = 0; i < 10; i++) f(192 + Math.cos(i * 0.63) * (0.9 - a.pause) * 60, 82 + Math.sin(i * 0.63) * (0.9 - a.pause) * 40, 2.5, 2.5, '#ffffff'); if (a.pause <= 0) a.klirr = 0;
      h.text(a.msg, 192, 150, 7, '#ffffff', 'center'); h.text('Runde ' + Math.min(4, a.runde + 1) + '/4 · Getroffen: ' + a.treffer, 192, 166, 5.5, '#c8c0e0', 'center', false);
    },
  });

  // ---------- Rollenverteilung (Logikrätsel, Season 3) ----------
  let ro = null;
  UI.registriere('rollen', {
    start(st) { ro = { st, sel: 0, wahl: [2, 2, 2, 2, 2], fehler: 0, msg: 'Alle haben gleichzeitig „Mid“ geschrieben. Das müsst ihr klären.' }; },
    update() {
      const R = DATA.rollen, n = R.leute.length;
      if (Input.pressed('up')) ro.sel = (ro.sel + n - 1) % n; if (Input.pressed('down')) ro.sel = (ro.sel + 1) % n;
      const d = Input.pressed('right') ? 1 : Input.pressed('left') ? n - 1 : 0;
      if (d) { ro.wahl[ro.sel] = (ro.wahl[ro.sel] + d) % n; Sound.sfx('klick'); }
      if (Input.pressed('pause')) return UI.schliessen();
      if (Input.pressed('act') && new Set(ro.wahl).size < n) { ro.msg = 'Eine Rolle ist doppelt besetzt (rot). So kennt man euch.'; Sound.sfx('daneben'); return; }
      if (Input.pressed('act')) {
        const falsch = R.leute.filter((l, i) => ro.wahl[i] !== l.rolle);
        if (!falsch.length) { UI.schliessen(); Spiel.setze('rollen_verteilt'); if (!ro.fehler) Spiel.setze('rollen_sofort'); Sound.sfx('fertig'); Dialog.start(ro.st.danach); }
        else { ro.fehler++; ro.msg = falsch[0].name + ': „' + falsch[0].protest + '“ (' + (n - falsch.length) + ' von ' + n + ' zufrieden)'; Sound.sfx('daneben'); UI.wackeln(4); }
      }
    },
    mal() {
      const h = UI.h, R = DATA.rollen; f(0, 0, 384, 208, 'rgba(30,24,14,.95)'); h.text('ANMELDEFORMULAR 3-B: ROLLEN', 192, 8, 10, h.GOLD, 'center');
      R.leute.forEach((l, i) => { const y = 26 + i * 29, an = ro.sel === i; h.panel(14, y, 356, 26, an ? '#ffffff' : '#8a7a54', an ? 'rgba(90,74,40,.96)' : 'rgba(54,44,26,.96)'); Regie.malBild(l.id, 18, y + 2, 24, 23); h.text(l.name, 48, y + 4, 6.5, '#ffffff', 'left', false); h.umbrechen('„' + l.hinweis + '“', 196, 5).slice(0, 2).forEach((z, j) => h.text(z, 48, y + 12.5 + j * 6, 5, '#e8dcb8', 'left', false)); const dop = ro.wahl.filter(w => w === ro.wahl[i]).length > 1; h.panel(272, y + 5, 90, 16, dop ? '#ff6a5a' : h.GOLD, dop ? '#4a1a14' : '#2a2414'); h.text('◂ ' + R.rollen[ro.wahl[i]] + ' ▸', 317, y + 9.5, 7, h.GOLD, 'center', false); });
      h.text(ro.msg, 192, 178, Math.min(5.8, 5.8 * 360 / h.breite(ro.msg, 5.8)), '#ffffff', 'center', false); h.text('W/S Person · A/D Rolle · E einreichen · ESC zurück', 192, 194, 5, 'rgba(255,255,255,.6)', 'center', false);
    },
  });

  // ---------- Last-Hits (Übungslane) ----------
  let l = null;
  UI.registriere('lasthit', {
    start(st) { l = { st, t: 0, spawn: 1, nr: 0, cs: 0, minis: [], hieb: 0, ende: 0, sel: 0, msg: 'E = Last-Hit. Erst drücken, wenn der Balken im goldenen Bereich ist!' }; },
    update(dt) {
      l.t += dt; l.hieb = Math.max(0, l.hieb - dt);
      if (l.nr < 12 && (l.spawn -= dt) <= 0) { l.nr++; l.spawn = 1.15 - l.nr * 0.035; l.minis.push({ hp: 1, tempo: 0.4 + Math.random() * 0.28 + l.nr * 0.012, x: 300, tot: 0, kanone: l.nr % 6 === 0 }); }
      for (const m of l.minis) { m.x += ((150 + l.minis.filter(q => !q.tot).indexOf(m) * 38) - m.x) * Math.min(1, dt * 5); if (m.tot) m.tot += dt; else if (m.x < 290) { m.hp -= m.tempo * dt; if (m.hp <= 0) { m.tot = 0.01; m.verpasst = true; l.msg = m.kanone ? 'DIE KANONE! Er hat die Kanone verpasst!' : 'Verpasst. Der eigene Minion war schneller.'; Sound.sfx('daneben'); } } }
      l.minis = l.minis.filter(m => m.tot < 0.6);
      if (Input.pressed('act') && l.hieb <= 0 && !l.ende) {
        l.hieb = 0.28; const m = l.minis.find(q => !q.tot);
        if (m) { if (m.hp <= 0.27) { m.tot = 0.01; m.gold = true; l.cs++; l.msg = '+' + (m.kanone ? 60 : 21) + ' Gold!'; Sound.sfx('item'); } else { m.hp -= 0.12; l.msg = 'Zu früh! Der lebt noch.'; Sound.sfx('klick'); } }
      }
      if (Input.pressed('pause')) return UI.schliessen();
      if (l.nr >= 12 && !l.minis.length) { l.ende += dt; if (l.ende > 0.6 && Input.pressed('act')) { UI.schliessen(); if (l.cs > (Spiel.stats.lasthits || 0)) Spiel.stats.lasthits = l.cs; Dialog.start(l.cs >= 9 ? l.st.gut : l.st.schlecht); } }
    },
    mal() {
      const h = UI.h; f(0, 0, 384, 208, '#c8d8a0'); f(0, 120, 384, 88, '#8aa858'); f(0, 118, 384, 3, '#6a8a40'); f(0, 0, 384, 22, 'rgba(40,34,20,.9)');
      h.text('ÜBUNGSLANE – SEASON 3', 8, 6, 8, h.GOLD, 'left'); h.text('CS ' + l.cs + '/' + Math.min(12, l.nr), 376, 6, 8, '#ffffff', 'right');
      Regie.malBild(Spiel.figur, 70 + (l.hieb > 0.14 ? 26 : 0), 76, 40, 46);
      for (const m of l.minis) { const y = 92 - (m.kanone ? 8 : 0), b = m.kanone ? 42 : 30; if (m.tot) h.M.globalAlpha = Math.max(0, 1 - m.tot * 1.8); Regie.malBild(m.kanone ? 'krug' : 'vasall', m.x - b / 2, y, b, 122 - y); if (!m.tot) { f(m.x - 15, y - 8, 30, 5, '#2a1a1a'); f(m.x - 15, y - 8, 8, 5, '#8a6a10'); f(m.x - 14, y - 7, 28 * Math.max(0, m.hp), 3, m.hp <= 0.27 ? '#ffd24a' : '#e04a3a'); } if (m.gold) h.text('+' + (m.kanone ? 60 : 21), m.x, y - 14 - m.tot * 20, 8, '#a87a00', 'center', false); h.M.globalAlpha = 1; }
      h.panel(40, 150, 304, 20, '#8a7a54', 'rgba(40,34,20,.94)'); h.text(l.ende ? 'Fertig: ' + l.cs + ' von 12. ' + (l.cs >= 9 ? 'Sauber!' : 'Für den Stern brauchst du 9.') + ' (E)' : l.msg, 192, 156, 6, '#ffffff', 'center', false);
    },
  });

  // ---------- Zeichnungen für die Welt ----------
  const r = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  window.DekoExtra = Object.assign(window.DekoExtra || {}, {
    zeitriss(g, x, y) {
      const t = performance.now() / 1000, p = Math.sin(t * 2) * 2;
      for (let i = 0; i < 34; i++) { const q = i / 33, w = Math.sin(q * Math.PI) * (10 + p), z = Math.sin(t * 5 + i * 0.9) * 2; r(g, x - w - 3 + z, y - 50 + i * 1.5, w * 2 + 6, 2, 'rgba(190,110,255,.45)'); r(g, x - w + z, y - 50 + i * 1.5, w * 2, 2, i % 4 === Math.floor(t * 6) % 4 ? '#f0d8ff' : '#2a0a4a'); }
      for (let i = 0; i < 12; i++) { const w = t * 2 + i * 0.52, q = 8 + ((i * 7 + t * 16) % 20); r(g, x + Math.cos(w) * q, y - 26 + Math.sin(w) * q * 1.4, 2, 2, ['#d890ff', '#7ad8ff', '#ffd24a'][i % 3]); }
      g.save(); g.globalCompositeOperation = 'lighter'; const v = g.createRadialGradient(x, y - 26, 2, x, y - 26, 44); v.addColorStop(0, 'rgba(180,100,255,.4)'); v.addColorStop(1, 'rgba(180,100,255,0)'); g.fillStyle = v; g.fillRect(x - 44, y - 70, 88, 88); g.restore();
    },
    bleischale(g, x, y, e) { const t = performance.now() / 1000; r(g, x - 14, y - 14, 28, 3, '#8a5c34'); r(g, x - 12, y - 11, 3, 11, '#6a4424'); r(g, x + 9, y - 11, 3, 11, '#6a4424'); r(g, x - 9, y - 19, 18, 5, '#c8ccdc'); r(g, x - 7, y - 19, 14, 2, '#5ab4ff'); r(g, x + 10, y - 20, 2, 6, '#f4f0e0'); r(g, x + 10, y - 23 - Math.floor(t * 8) % 2, 2, 3, '#ffb04a'); },
    uebungslane(g, x, y) { r(g, x - 16, y - 28, 32, 14, '#6a5430'); r(g, x - 14, y - 26, 28, 10, '#f0e6c8'); r(g, x - 1, y - 14, 3, 14, '#5a4024'); g.fillStyle = '#5a3a1a'; g.font = '7px monospace'; g.textAlign = 'center'; g.fillText('12 CS', x, y - 18); Monster.mal(g, 'vasall', x + 24, y, { blick: -1 }); },
    diamant(g, x, y, e) { const t = performance.now() / 1000 + x; for (let i = 0; i < 7; i++) { const w = i < 3 ? 6 + i * 2 : (7 - i) * 2.5; r(g, x - w / 2, y - 13 + i, w, 1, i < 3 ? '#c8fff8' : '#5ae8e0'); } if (Math.sin(t * 3) > 0.6) { r(g, x + 3, y - 16, 1, 5, '#ffffff'); r(g, x + 1, y - 14, 5, 1, '#ffffff'); } },
    emolgo2(g, x, y) { const t = performance.now() / 1000, s = Math.round(Math.sin(t * 2)); r(g, x - 8, y - 18, 16, 18, '#f4f4f4'); r(g, x - 15, y - 14 + s, 7, 9, '#ffd24a'); r(g, x + 8, y - 14 + s, 7, 9, '#ffd24a'); r(g, x - 7, y - 26, 14, 9, '#1a1a22'); r(g, x - 5, y - 23, 10, 6, '#f4f4f4'); r(g, x - 4, y - 21, 2, 2, '#1a1a22'); r(g, x + 2, y - 21, 2, 2, '#1a1a22'); r(g, x - 6, y - 19, 2, 2, '#ffd24a'); r(g, x + 4, y - 19, 2, 2, '#ffd24a'); r(g, x - 8, y - 30, 4, 5, '#1a1a22'); r(g, x + 4, y - 30, 4, 5, '#1a1a22'); if (t % 2 < 0.2) r(g, x + 10, y - 26, 2, 5, '#ffff8a'); r(g, x - 12, y - 1, 24, 3, '#5ae8e0'); },
  });

  // Aktionen aus Dialogen und Objekten (main.js reicht sie hierher weiter)
  const AKTIONEN = {
    riss: oeffneRiss,
    reise: () => UI.oeffne('chronik'),
    anstossen: st => UI.oeffne('anstossen', st), rollen: st => UI.oeffne('rollen', st), lasthit: st => UI.oeffne('lasthit', st),
    dialog: st => Dialog.start(st.dialog),
    partyCheck: () => { if (['party_raclette', 'party_blei', 'party_prost'].every(n => Spiel.flag(n)) && !Spiel.flag('patch_war')) { Dialog.springe('patch'); } },
    holzFuerPatze: () => { if (Bloecke.anzahl('holzInv') < 1) return Dialog.springe('keinHolz'); Bloecke.aendern('holzInv', -1); Spiel.setze('patze_fenster'); Dialog.springe('fenster'); },
  };
  return { get spiele() { return { a, ro, l }; }, update, gesamt, maximal, schilde: () => Math.floor(gesamt() / 3), aktion: (n, st) => { if (!AKTIONEN[n]) return false; AKTIONEN[n](st); return true; } };
})();
window.Reise = Reise;
