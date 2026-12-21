// =====================================================================
//  KARUSSELL – Auto-Schach-Epoche (Kapitel 3)
//  Zwei Overlays, Texte und Zahlen in DATA.tft (data/kapitel3/karussell.js):
//   'karussell': Draufsicht. Gegenstände kreisen. Schnapp dir den Pfannenwender,
//                bevor die anderen ihn kriegen. WASD/Pfeile laufen.
//   'tftshop'  : Double Up mit Partner. Einheiten kaufen (3 gleiche = 2 Sterne),
//                neu würfeln, Kampf. Vier Runden, Teamleben 20.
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
      sachen: sachen.map((s, i) => ({ ...s, i, weg: false })),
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
      h.panel(p.x - 7, p.y - 7, 14, 14, gold ? '#ffd24a' : '#8a8ab8', gold ? 'rgba(90,70,10,.95)' : 'rgba(30,30,60,.95)');
      h.text(s.icon, p.x, p.y - 5, 7, gold ? '#ffe68a' : '#ffffff', 'center', false);
      if (gold && Math.floor(zeit * 4) % 2) { M.fillStyle = 'rgba(255,240,150,.5)'; M.fillRect(h.X(p.x + 5), h.Y(p.y - 9), 2 * S, 2 * S); }
    }
    // Figuren (kleine Kugeln mit Namen)
    const figur = (x, y, farbe, name, gross) => {
      M.fillStyle = farbe; M.fillRect(h.X(x - 4), h.Y(y - 4), 8 * S, 8 * S);
      M.fillStyle = '#ffffff'; M.fillRect(h.X(x - 2), h.Y(y - 2), 2 * S, 2 * S); M.fillRect(h.X(x + 1), h.Y(y - 2), 2 * S, 2 * S);
      h.text(name, x, y - 12, gross ? 5 : 4.2, gross ? '#ffffff' : '#c8c0e0', 'center', false);
    };
    for (const b of ka.bots) figur(b.x, b.y, b.farbe, b.name + (b.hat ? ' ✔' : ''));
    figur(ka.ich.x, ka.ich.y, '#9aff9a', Spiel.sprecher('player').name, true);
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
  //  SHOP + BRETT (Double Up)
  // =================================================================
  let sp = null;
  const einheit = id => D().einheiten.find(e => e.id === id);
  const plaetze = () => sp.runde + 2 + (Spiel.flag('pfannenwender') ? 1 : 0);
  const staerke = u => einheit(u.id).kosten * 2 * Math.pow(3, u.stern - 1);
  const brettStaerke = () => sp.brett.reduce((a, u) => a + staerke(u), 0);

  function sagen(wer, text) { sp.chat.unshift({ wer, text }); sp.chat.length = Math.min(sp.chat.length, 4); }
  function shopFuellen() {
    const pool = D().einheiten;
    sp.shop = Array.from({ length: 5 }, () => {
      const erlaubt = pool.filter(e => e.kosten <= Math.min(3, sp.runde + 1));
      return rnd(erlaubt).id;
    });
  }
  function shopStart(st) {
    const c = D().shop;
    sp = { runde: 1, gold: c.startGold, hp: c.teamLeben, brett: [], shop: [], sel: 0, reihe: 0, chat: [], phase: 'plan', kampf: null, rerolls: 0, st };
    shopFuellen();
    sagen(partnerName(), rnd(c.partnerStart));
    Sound.sfx('karte');
  }
  function kaufen(i) {
    const id = sp.shop[i];
    if (!id) return;
    const e = einheit(id);
    if (sp.gold < e.kosten) { sagen('Shop', 'Zu wenig Gold.'); Sound.sfx('daneben'); return; }
    // Passt es aufs Brett? (Ein Kauf, der zum Aufstieg führt, passt immer)
    const gleiche = sp.brett.filter(u => u.id === id && u.stern === 1).length;
    if (sp.brett.length >= plaetze() && gleiche < 2) { sagen('Shop', 'Brett voll! Verkaufe erst (↓ dann E).'); Sound.sfx('daneben'); return; }
    sp.gold -= e.kosten; sp.shop[i] = null;
    sp.brett.push({ id, stern: 1 });
    Sound.sfx('klick');
    zusammenfuegen(id);
  }
  function zusammenfuegen(id) {
    for (const stern of [1, 2]) {
      const gl = sp.brett.filter(u => u.id === id && u.stern === stern);
      if (gl.length >= 3) {
        let weg = 0; sp.brett = sp.brett.filter(u => !(u.id === id && u.stern === stern && weg++ < 3));
        sp.brett.push({ id, stern: stern + 1 });
        Sound.sfx('legendaer'); UI.wackeln(4);
        sagen(partnerName(), rnd(D().shop.partnerStern).replace('{einheit}', einheit(id).name).replace('{n}', stern + 1));
      }
    }
  }
  function verkaufen(i) {
    const u = sp.brett[i]; if (!u) return;
    sp.gold += einheit(u.id).kosten * Math.pow(3, u.stern - 1);
    sp.brett.splice(i, 1); Sound.sfx('staub');
    sp.sel = Math.min(sp.sel, Math.max(0, sp.brett.length - 1));
  }
  function wuerfeln() {
    const c = D().shop;
    if (sp.gold < c.rerollKosten) { sagen('Shop', 'Zu wenig Gold.'); Sound.sfx('daneben'); return; }
    sp.gold -= c.rerollKosten; sp.rerolls++; shopFuellen(); Sound.sfx('karte');
    if (sp.rerolls === 1 || sp.rerolls % 3 === 0) sagen('David', rnd(c.davidReroll));
    else if (sp.rerolls % 2 === 0) sagen(partnerName(), rnd(c.partnerReroll));
  }
  function kampfStart() {
    const c = D().shop, gegner = c.gegner[sp.runde - 1];
    const ich = Math.round(brettStaerke() * (0.92 + Math.random() * 0.16));
    sp.phase = 'kampf';
    sp.kampf = { t: 0, gegner, ich, sieg: ich >= gegner.staerke };
    Sound.sfx('rumms');
  }
  function kampfEnde() {
    const c = D().shop, K = sp.kampf;
    if (K.sieg) { sagen(partnerName(), rnd(c.partnerSieg)); Spiel.zaehle('tftSiege'); }
    else { sp.hp -= c.schadenNiederlage; sagen(partnerName(), rnd(c.partnerNiederlage)); }
    if (sp.hp <= 0) { sp.phase = 'aus'; Sound.sfx('tod'); return; }
    if (sp.runde >= c.gegner.length) { sp.phase = K.sieg ? 'gewonnen' : 'aus'; if (K.sieg) Sound.sfx('fertig'); return; }
    sp.runde++;
    const zins = Math.min(c.maxZins, Math.floor(sp.gold / 10));
    sp.gold += c.einkommen + zins + (K.sieg ? 1 : 0);
    if (Math.random() < 0.5) { sp.gold += 2; sagen(partnerName(), c.partnerGeschenk); }
    sp.phase = 'plan'; sp.kampf = null; shopFuellen();
  }
  function shopUpdate(dt) {
    if (sp.phase === 'kampf') {
      sp.kampf.t += dt;
      if (sp.kampf.t > 2.4 && Input.pressed('act')) kampfEnde();
      return;
    }
    if (sp.phase === 'aus' || sp.phase === 'gewonnen') {
      if (Input.pressed('act')) {
        UI.schliessen();
        const c = D().shop;
        if (sp.phase === 'gewonnen') { Spiel.setze('tft_gewonnen'); Dialog.start(c.dialogSieg); }
        else Dialog.start(c.dialogNiederlage);
        sp = null;
      }
      return;
    }
    // Planung: oben Shop (5) + Würfeln + Kampf, unten Brett
    const obenN = 7;
    if (Input.pressed('up')) { sp.reihe = 0; sp.sel = Math.min(sp.sel, obenN - 1); }
    if (Input.pressed('down') && sp.brett.length) { sp.reihe = 1; sp.sel = Math.min(sp.sel, sp.brett.length - 1); }
    const n = sp.reihe ? sp.brett.length : obenN;
    if (Input.pressed('left')) { sp.sel = (sp.sel + n - 1) % n; Sound.sfx('klick'); }
    if (Input.pressed('right')) { sp.sel = (sp.sel + 1) % n; Sound.sfx('klick'); }
    if (Input.pressed('ult')) wuerfeln();
    if (Input.pressed('act')) {
      if (sp.reihe === 1) verkaufen(sp.sel);
      else if (sp.sel < 5) kaufen(sp.sel);
      else if (sp.sel === 5) wuerfeln();
      else if (sp.brett.length) kampfStart();
      else { sagen(partnerName(), 'Ohne Einheiten? Mutig. Nein.'); Sound.sfx('daneben'); }
    }
    if (sp.reihe === 1 && !sp.brett.length) { sp.reihe = 0; sp.sel = 0; }
  }

  function malEinheit(id, x, y, b, stern, markiert) {
    const h = UI.h, e = einheit(id);
    const rahmen = ['#9a9aa6', '#5ab45a', '#4a8ae8', '#c85ae8'][e.kosten] || '#ffffff';
    h.panel(x, y, b, b * 1.15, markiert ? '#ffffff' : rahmen, markiert ? 'rgba(70,60,110,.98)' : 'rgba(30,24,50,.96)');
    const def = DATA.figuren[e.bild] || DATA.npcs[e.bild];
    if (def) { const img = Sprites.figur(e.bild, def).idle.r; h.bild(img, 0, 1, img.width, 15, x + b / 2 - 12, y + 3, 24, 20); }
    else h.text(e.icon || '?', x + b / 2, y + 6, 12, '#ffffff', 'center', false);
    h.text(e.name, x + b / 2, y + b * 1.15 - 12, 4.2, '#ffffff', 'center', false);
    h.text(stern ? '★'.repeat(stern) : e.kosten + ' G', x + b / 2, y + b * 1.15 - 6.5, 4.5, stern ? '#ffd24a' : '#ffe68a', 'center', false);
  }
  function shopMal() {
    const h = UI.h, M = h.M, c = D().shop;
    M.fillStyle = 'rgba(12,10,30,.95)'; M.fillRect(0, 0, M.canvas.width, M.canvas.height);
    h.text('DOUBLE UP · RUNDE ' + sp.runde + '/' + c.gegner.length, 8, 4, 7, '#ffd24a', 'left');
    h.text('Gold ' + sp.gold + '   Teamleben ' + sp.hp + '   Stärke ' + brettStaerke(), 376, 5, 6, '#ffffff', 'right', false);
    h.text('mit ' + partnerName() + ' · Gegner: ' + c.gegner[sp.runde - 1].name + ' (Stärke ~' + c.gegner[sp.runde - 1].staerke + ')', 8, 15, 5, '#c8c0e0', 'left', false);
    // Brett
    h.text('BRETT ' + sp.brett.length + '/' + plaetze() + (Spiel.flag('pfannenwender') ? '  (+1 dank Pfannenwender)' : ''), 8, 26, 5.5, '#9ad8ff', 'left', false);
    for (let i = 0; i < plaetze(); i++) {
      const x = 8 + i * 42, y = 34, u = sp.brett[i];
      if (u) malEinheit(u.id, x, y, 38, u.stern, sp.reihe === 1 && sp.sel === i);
      else h.panel(x, y, 38, 43.7, '#3a3a5a', 'rgba(20,18,36,.8)');
    }
    // Shop
    h.text('SHOP', 8, 86, 5.5, '#ffe68a', 'left', false);
    sp.shop.forEach((id, i) => {
      const x = 8 + i * 44, y = 94;
      if (id) malEinheit(id, x, y, 40, 0, sp.reihe === 0 && sp.sel === i);
      else h.panel(x, y, 40, 46, sp.reihe === 0 && sp.sel === i ? '#ffffff' : '#2a2a3a', 'rgba(20,18,36,.6)');
    });
    const knopf = (i, txt, farbe) => { const an = sp.reihe === 0 && sp.sel === i; h.panel(232 + (i - 5) * 72, 104, 66, 26, an ? '#ffffff' : farbe, an ? 'rgba(70,60,110,.98)' : 'rgba(30,24,50,.96)'); h.text(txt, 265 + (i - 5) * 72, 113, 5.5, '#ffffff', 'center', false); };
    knopf(5, 'Würfeln (' + c.rerollKosten + ' G)', '#c85ae8');
    knopf(6, 'KAMPF!', '#ff6a6a');
    // Chat
    sp.chat.forEach((m, i) => h.text(m.wer + ': ' + m.text, 8, 148 + i * 9, 5, i ? 'rgba(220,210,255,.55)' : '#ffffff', 'left', false));
    h.text('A/D wählen · E kaufen/drücken · S Brett (E verkauft) · W Shop · R würfeln', 192, 198, 4.8, 'rgba(255,255,255,.55)', 'center', false);
    // Kampf / Ende
    if (sp.phase === 'kampf') {
      const K = sp.kampf, p = Math.min(1, K.t / 2);
      h.panel(62, 60, 260, 84, K.t > 2 ? (K.sieg ? '#9aff9a' : '#ff6a6a') : '#ffd24a', 'rgba(16,12,32,.98)');
      h.text('KAMPF gegen ' + K.gegner.name, 192, 66, 6.5, '#ffffff', 'center', false);
      const anteil = K.ich / (K.ich + K.gegner.staerke);
      const mitte = 72 + 240 * (0.5 + (anteil - 0.5) * p);
      M.fillStyle = '#5ab45a'; M.fillRect(h.X(72), h.Y(84), (mitte - 72) * h.S, 10 * h.S);
      M.fillStyle = '#c84a4a'; M.fillRect(h.X(mitte), h.Y(84), (312 - mitte) * h.S, 10 * h.S);
      h.text('Ihr ' + K.ich, 76, 97, 5, '#9aff9a', 'left', false); h.text(K.gegner.staerke + ' ' + K.gegner.name, 308, 97, 5, '#ff9a9a', 'right', false);
      if (K.t > 2) {
        h.text(K.sieg ? 'SIEG!' : 'NIEDERLAGE (−' + c.schadenNiederlage + ' Teamleben)', 192, 108, 8, K.sieg ? '#9aff9a' : '#ff9a9a', 'center');
        h.text('„' + (K.sieg ? K.gegner.sieg : K.gegner.niederlage) + '“', 192, 124, 5, '#e0d8ff', 'center', false);
        h.text('[E] Weiter', 192, 134, 5, 'rgba(255,255,255,.6)', 'center', false);
      }
    }
    if (sp.phase === 'aus' || sp.phase === 'gewonnen') {
      const g = sp.phase === 'gewonnen';
      h.panel(72, 66, 240, 60, g ? '#ffd24a' : '#ff6a6a', 'rgba(16,12,32,.98)');
      h.text(g ? 'PLATZ 1!' : 'RAUS. Platz 8.', 192, 74, 11, g ? '#ffd24a' : '#ff9a9a', 'center');
      h.text(g ? c.textPlatz1 : c.textRaus, 192, 98, 5.5, '#ffffff', 'center', false);
      h.text('[E] Weiter', 192, 114, 5, 'rgba(255,255,255,.6)', 'center', false);
    }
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

  return { starte, get shop() { return sp; }, get rund() { return ka; } };
})();
window.Karussell = Karussell;
