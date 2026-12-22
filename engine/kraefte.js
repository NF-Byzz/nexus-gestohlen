// =====================================================================
//  KRÄFTE – die Q-Fähigkeiten aus Kapitel 2 und 3
//  Texte und Abklingzeiten: data/kraefte.js. Aufruf aus engine/welt.js (faehigkeit()).
//  Zustand am Spieler: wurf (fester Schwung), freiFlug (Sprung wird nicht gekürzt),
//  traumT, schildT, espT, crashT
// =====================================================================
const Kraefte = (() => {
  const T = 16, rnd = a => a[Math.floor(Math.random() * a.length)];
  let spur = [], spurT = 0, fahne = null, geist = [], ringe = [], wo = null;
  const def = (figur = Spiel.figur, kap = Spiel.kapitel) => ((DATA.kraefte || {})[kap] || {})[figur] || DATA.figuren[figur].faehigkeit;
  // Kämpfe mit Herzen, die die Rückrechnung mitnimmt
  const kampf = () => [Eskorte, Sturm].map(m => m.aktiv() && m.zustand).find(z => z && z.herzen != null);

  function reset() { spur = []; geist = []; ringe = []; fahne = null; Object.assign(Welt.spieler, { wurf: null, freiFlug: false, traumT: 0, schildT: 0, espT: 0, crashT: 0 }); }

  // Druckwelle: Geschosse weg, Gegner im Umkreis nehmen Schaden, der Zeitkobold erschrickt
  function welle(x, y, r, schaden, still) {
    if (!still) { ringe.push({ x, y, r, t: 0 }); Regie.funken(x, y - 4, 26, ['#ffd24a', '#ffffff', '#ff9a4a'], 130); UI.wackeln(7); }
    const weg = (l, dy = 0) => { if (l) for (let i = l.length - 1; i >= 0; i--) if (Math.hypot(l[i].x - x, (l[i].y || 0) + dy - (y - 10)) < r) { Regie.funken(l[i].x, l[i].y || y, 4, ['#ffffff', '#ffe68a'], 60); l.splice(i, 1); } };
    if (Eskorte.aktiv() && Eskorte.zustand) { weg(Eskorte.zustand.feindSchuesse); if (schaden) Eskorte.umkreis(x, y - 10, r, schaden); }
    if (Sturm.aktiv() && Sturm.zustand) { weg(Sturm.zustand.schuesse); weg(Sturm.zustand.pings); }
    if (Finale.aktiv()) weg(Finale.zustand.notes);
    if (BossKampf.aktiv && BossKampf.sphaeren) for (let i = BossKampf.sphaeren.length - 1; i >= 0; i--) if (Math.abs(BossKampf.sphaeren[i].x - x) < r) BossKampf.sphaeren.splice(i, 1);
    const k = Kobold.zustand; if (schaden && k && !k.weg && Math.hypot(k.x - x, k.y - y) < r + 20) { k.pause = 1.4; UI.blase(k, 'IIIEK!', 1.2); }
  }

  // Rückgabe: Abklingzeit in Sekunden
  function benutze(f) {
    const s = Welt.spieler; s.schlaeft = false;
    const ruf = l => UI.blase(s, rnd(l || f.ruf), 1.6);
    switch (f.typ) {
      case 'espresso': s.espT = 5; s.crashT = 0; ruf(); Regie.funken(s.x, s.y - 14, 24, ['#8a5a32', '#f4e8d0', '#ffd24a'], 90); return f.cd;
      case 'heldensprung': s.wurf = { v: s.blick * 235, t: 0, welle: true }; s.vy = -335; s.freiFlug = true; s.coyote = 0; ruf(); return f.cd;
      case 'katzensprung': s.vy = s.amBoden ? -400 : -330; s.freiFlug = true; s.coyote = 0; s.sprungPuffer = 0; Regie.funken(s.x, s.y, 12, ['#ffffff', '#f4b8d0'], 60); if (Math.random() < 0.3) ruf(); return f.cd;
      case 'splitpush':
        if (!fahne) { fahne = { x: s.x, y: s.y, t: 0 }; ruf(f.setzen); Sound.sfx('item'); return 0.6; }
        Welt.effektBei('spieler', 'teleport'); Regie.funken(s.x, s.y - 12, 30, ['#7ad8ff', '#ffffff'], 120);
        s.x = fahne.x; s.y = fahne.y; s.vx = s.vy = 0; fahne = null; Welt.effektBei('spieler', 'teleport'); ruf(); return f.cd;
      case 'rueckrechnung': {
        const p = spur.find(q => Welt.frei(q.x, q.y)); if (!p || spur.length < 8) { UI.blase(s, 'Zu wenig Daten.', 1.2); return 0.5; }
        geist = spur.map(q => ({ x: q.x, y: q.y, b: q.b, t: 0 })); s.x = p.x; s.y = p.y; s.vx = s.vy = 0; s.blick = p.b; s.unverwundbar = Math.max(s.unverwundbar, 0.6);
        const z = kampf(); if (z && p.h != null && p.h > z.herzen) { z.herzen = p.h; UI.toast('Herzen zurückgerechnet!', '#ff9ab0'); }
        spur = []; Sound.sfx('zeitreise'); Regie.funken(s.x, s.y - 12, 34, ['#7ad8ff', '#d8a0ff', '#ffffff'], 120); ruf(); return f.cd;
      }
      case 'gottesschild': s.schildT = 3; ruf(); Sound.sfx('glocke'); return f.cd;
      case 'schlafwandeln': s.traumT = 2.6; s.wurf = null; s.vy = -60; ruf(); return f.cd;
      case 'boeller': s.vy = -430; s.freiFlug = true; s.coyote = 0; s.wurf = { v: s.vx * 1.1, t: 0 }; Sound.sfx('knall'); welle(s.x, s.y, 58, 3); ruf(); return f.cd;
    }
    return 1;
  }

  const tempo = () => { const s = Welt.spieler; return s.espT > 0 ? 1.65 : s.crashT > 0 ? 0.6 : 1; };
  const sprung = () => { const s = Welt.spieler; return s.espT > 0 ? 1.18 : s.crashT > 0 ? 0.85 : 1; };

  // Läuft in updateSpieler() vor der Bewegung. true = Geschwindigkeit ist schon gesetzt
  function bewegung(dt, dir, blockiert) {
    const s = Welt.spieler;
    if (s.traumT > 0) {
      const hoch = !blockiert && (Input.held('jump') || Input.held('up')), runter = !blockiert && Input.held('down');
      s.vx += (dir * 95 - s.vx) * Math.min(1, dt * 7); s.vy += ((hoch ? -85 : runter ? 85 : Math.sin(s.traumT * 6) * 12) - s.vy) * Math.min(1, dt * 7); return true;
    }
    if (s.wurf) {
      s.wurf.t += dt; if (dir && Math.sign(s.wurf.v) !== dir) s.wurf.v += dir * 420 * dt; else if (dir && Math.abs(s.wurf.v) < 95) s.wurf.v = dir * 95;
      s.vx = s.wurf.v; s.vy = Math.min(420, s.vy + 900 * dt); return true;
    }
    return false;
  }
  // Nach der Bewegung
  function danach() {
    const s = Welt.spieler;
    if (s.vy >= 0) s.freiFlug = false;
    if (s.y < 24 && s.vy < 0) { s.y = Math.max(s.y, 23); s.vy = 0; }   // nicht über Arena-Wände hinweg
    if (s.wurf && s.wurf.t > 0.08 && s.amBoden) { if (s.wurf.welle) { welle(s.x, s.y, 48, 2); Sound.sfx('rumms'); s.landT = 0.18; } s.wurf = null; }
  }

  function update(dt, blockiert) {
    const s = Welt.spieler;
    if (wo !== Welt.gebiet) { wo = Welt.gebiet; reset(); }
    for (const l of [ringe, geist]) for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt) > 0.6) l.splice(i, 1);
    if (fahne) fahne.t += dt;
    if (blockiert) return;
    if (!Spiel.flag('kraft_erklaert') && (DATA.kraefte[Spiel.kapitel] || {})[Spiel.figur]) { Spiel.setze('kraft_erklaert'); const f = def(); UI.toast(DATA.kraefte.hinweis + f.name, '#ffd24a'); UI.toast(f.info, '#ffe8a8'); }
    if (def().typ === 'rueckrechnung' && (spurT -= dt) <= 0) { spurT = 0.1; const z = kampf(); spur.push({ x: s.x, y: s.y, b: s.blick, h: z ? z.herzen : null }); if (spur.length > 30) spur.shift(); }
    if (s.espT > 0 && (s.espT -= dt) <= 0) { s.espT = 0; s.crashT = 1.8; UI.blase(s, rnd(def().crash || ['Uff.']), 1.6); }
    s.crashT = Math.max(0, (s.crashT || 0) - dt);
    if (s.traumT > 0) { s.traumT = Math.max(0, s.traumT - dt); s.unverwundbar = Math.max(s.unverwundbar, 0.12); if (!s.traumT) UI.blase(s, 'Hm? Bin wach!', 1.2); }
    if (s.schildT > 0) { s.schildT = Math.max(0, s.schildT - dt); s.unverwundbar = Math.max(s.unverwundbar, 0.12); welle(s.x, s.y, 30, 0, true); }
  }

  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function malWelt(g) {
    const s = Welt.spieler, t = performance.now() / 1000;
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    if (fahne) { const { x, y } = fahne; r(g, x - 1, y - 34, 2, 34, '#c8a06a'); for (let i = 0; i < 16; i++) r(g, x + 1 + i, y - 34 + Math.sin(t * 6 - i * 0.5) * 1.5, 1, 11, '#b8322e'); g.fillStyle = '#ffffff'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('TOP', x + 9, y - 26); g.globalAlpha = 0.4 + 0.2 * Math.sin(t * 5); r(g, x - 10, y - 2, 20, 2, '#7ad8ff'); g.globalAlpha = 1; }
    const fr = Sprites.figur(Spiel.figur, Spiel.figurDef());
    geist.forEach((q, i) => { if (i % 3) return; g.globalAlpha = Math.max(0, 0.5 - q.t * 0.8); g.drawImage(fr.lauf1[q.b < 0 ? 'l' : 'r'], Math.round(q.x - 9), Math.round(q.y - 24)); g.globalAlpha = 1; });
    if (def().typ === 'rueckrechnung' && s.cd <= 0 && spur.length > 20) { const p = spur[0]; if (Math.hypot(p.x - s.x, p.y - s.y) > 14) { g.globalAlpha = 0.22; g.drawImage(fr.idle[p.b < 0 ? 'l' : 'r'], Math.round(p.x - 9), Math.round(p.y - 24)); g.globalAlpha = 0.7; r(g, p.x - 5, p.y + 1, 10, 1, '#7ad8ff'); g.globalAlpha = 1; } }
    for (const q of ringe) { const p = q.t / 0.6; g.strokeStyle = `rgba(255,220,130,${1 - p})`; g.lineWidth = 4 * (1 - p) + 1; g.beginPath(); g.ellipse(q.x, q.y - 4, q.r * (0.3 + p * 0.7), q.r * 0.5 * (0.3 + p * 0.7), 0, 0, 6.29); g.stroke(); }
    if (s.schildT > 0 && (s.schildT > 0.7 || Math.floor(t * 12) % 2)) {
      g.fillStyle = 'rgba(255,225,120,.25)'; g.beginPath(); g.ellipse(s.x, s.y - 12, 19, 21, 0, 0, 6.29); g.fill(); g.strokeStyle = '#ffe68a'; g.lineWidth = 2; g.stroke();
      for (let i = 0; i < 6; i++) { const w = t * 3 + i * 1.05; r(g, s.x + Math.cos(w) * 19 - 1, s.y - 13 + Math.sin(w) * 21, 3, 3, '#ffffff'); }
    }
    if (s.traumT > 0) for (let i = 0; i < 4; i++) { const p = (t * 0.7 + i / 4) % 1; g.globalAlpha = 1 - p; g.fillStyle = '#d8c8ff'; g.font = `bold ${6 + p * 5}px monospace`; g.fillText('z', s.x - s.blick * (6 + p * 18), s.y - 18 - p * 20); g.globalAlpha = 1; }
    if (s.espT > 0) for (let i = 0; i < 5; i++) r(g, s.x - s.blick * (8 + i * 6) + Math.sin(t * 40 + i) * 2, s.y - 4 - i * 4, 7, 1, i % 2 ? '#ffd24a' : '#c88a4a');
    if (s.crashT > 0) for (let i = 0; i < 3; i++) r(g, s.x + Math.cos(t * 5 + i * 2.1) * 9, s.y - 27 + Math.sin(t * 5 + i * 2.1) * 2, 2, 2, '#9a9ab4');
    g.restore();
  }
  // Zusatz für die Anzeige oben rechts
  const name = () => { const f = def(); return f.typ === 'splitpush' ? (fahne ? 'Zurück zu TOP' : 'Fahne setzen') : f.name; };
  return { def, benutze, bewegung, danach, update, malWelt, tempo, sprung, name, reset, get fahne() { return fahne; } };
})();
window.Kraefte = Kraefte;
