// =====================================================================
//  UI – Dialogsystem, Sprechblasen, HUD, Menüs, Bildschirme
//  Text wird in voller Auflösung gezeichnet (scharf), die Welt in Pixeln.
// =====================================================================

// ---------------------------------------------------------------------
//  DIALOG – arbeitet die Schritte aus data/dialoge.js ab
// ---------------------------------------------------------------------
const Dialog = {
  aktiv: false, d: null, label: 'start', i: 0, cur: null, opts: {},

  start(id, opts = {}) {
    if (Spiel.arcade && Arcade.dialog(id, opts)) return;   // in der Arcade wird nicht geredet
    const d = DATA.dialoge[id];
    if (!d) { console.warn('Dialog fehlt:', id); return; }
    this.starteDaten(d, opts);
  },
  // Einzelner Text ohne eigenen Dialog-Eintrag (Schilder etc.)
  einzeln(sprecher, text, opts = {}) {
    this.starteDaten({ start: [{ s: sprecher, t: text }] }, opts);
  },
  starteDaten(d, opts) {
    this.d = d; this.opts = opts; this.label = 'start'; this.i = 0; this.cur = null; this.aktiv = true;
    this.weiter();
  },

  weiter() {
    for (let schutz = 0; schutz < 500; schutz++) {
      const steps = this.d[this.label];
      if (!steps) { console.warn('Dialog-Label fehlt:', this.label); return this.ende(); }
      if (this.i >= steps.length) return this.ende();
      const st = steps[this.i++];
      if (!Spiel.bedingung(st)) continue;
      Spiel.aktionen(st);
      if (st.ende && st.t === undefined) return this.ende();
      if (st.aktion) { Spiel.hook(st.aktion, st); if (!this.aktiv) return; }
      if (st.t !== undefined) { this.zeige(st); return; }
      if (st.go) { this.springe(st.go); continue; }
    }
    this.ende();
  },
  springe(label) { this.label = label; this.i = 0; },

  zeige(st) {
    const sp = Spiel.sprecher(st.s);
    const text = Spiel.text(st.t);
    this.cur = {
      s: st.s, name: sp.name, bild: sp.bild, kopf: sp.kopf, text, n: 0, zeilen: null,
      wahl: st.wahl ? st.wahl.filter(w => Spiel.bedingung(w)) : null, sel: 0, go: st.go, ende: !!st.ende,
    };
  },

  bestaetigen() {
    const c = this.cur;
    if (c.n < c.text.length) { c.n = c.text.length; return; }
    if (c.wahl && c.wahl.length) {
      const w = c.wahl[c.sel];
      this.cur = null;
      Spiel.aktionen(w);
      if (w.go) this.springe(w.go);
      this.weiter();
      return;
    }
    this.cur = null;
    if (c.ende) return this.ende();
    if (c.go) this.springe(c.go);
    this.weiter();
  },

  ende() {
    this.aktiv = false; this.cur = null;
    const f = this.opts.danach; this.opts = {};
    if (f) f();
    Spiel.speichern();
  },

  update(dt) {
    const c = this.cur;
    if (!c) return;
    const vorher = Math.floor(c.n);
    c.n = Math.min(c.text.length, c.n + dt * 60);
    if (Math.floor(c.n) > vorher && c.text[vorher] && c.text[vorher] !== ' ') Sound.piep(c.s === 'player' ? Spiel.figur : c.s);
    if (c.wahl && c.n >= c.text.length) {
      if (Input.menuHoch()) { c.sel = (c.sel + c.wahl.length - 1) % c.wahl.length; Sound.sfx('klick'); }
      if (Input.menuRunter()) { c.sel = (c.sel + 1) % c.wahl.length; Sound.sfx('klick'); }
    }
    if (Input.pressed('act') || Input.pressed('jump') && !c.wahl) this.bestaetigen();
  },
};

// ---------------------------------------------------------------------
//  UI
// ---------------------------------------------------------------------
const UI = (() => {
  let M = null, S = 1, OX = 0, OY = 0;
  const FONT = 'Consolas, "Lucida Console", Menlo, "Courier New", monospace';
  const GOLD = '#ffd24a', HELL = '#f4e6c8', LILA = 'rgba(20,12,34,.93)';

  const blasen = [], toasts = [];
  let overlay = null, overlaySel = 0;
  let auswahlSel = 0;
  let gebietsTitel = null;
  let wackelT = 0, wackelStaerke = 0;

  function setze(ctx, s, ox, oy) { M = ctx; S = s; OX = ox; OY = oy; }
  const X = v => OX + v * S, Y = v => OY + v * S;

  function font(sz) { M.font = `bold ${Math.round(sz * S)}px ${FONT}`; }
  function text(str, x, y, sz = 7, farbe = '#fff', align = 'left', schatten = true) {
    font(sz);
    M.textAlign = align; M.textBaseline = 'top';
    if (schatten) {
      M.fillStyle = 'rgba(0,0,0,.65)';
      const o = Math.max(1, Math.round(S * 0.6));
      M.fillText(str, X(x) + o, Y(y) + o);
    }
    M.fillStyle = farbe;
    M.fillText(str, X(x), Y(y));
  }
  function breite(str, sz) { font(sz); return M.measureText(str).width / S; }
  function umbrechen(str, maxW, sz) {
    font(sz);
    const out = [];
    for (const absatz of String(str).split('\n')) {
      let zeile = '';
      for (const wort of absatz.split(' ')) {
        const t = zeile ? zeile + ' ' + wort : wort;
        if (M.measureText(t).width > maxW * S && zeile) { out.push(zeile); zeile = wort; }
        else zeile = t;
      }
      out.push(zeile);
    }
    return out;
  }
  function panel(x, y, w, h, rand = HELL, fuell = LILA) {
    M.fillStyle = fuell;
    M.fillRect(X(x), Y(y), w * S, h * S);
    const lw = Math.max(1, Math.round(S * 0.75));
    M.lineWidth = lw; M.strokeStyle = rand;
    M.strokeRect(X(x) + lw / 2, Y(y) + lw / 2, w * S - lw, h * S - lw);
  }
  function bild(img, sx, sy, sw, sh, x, y, w, h) {
    M.imageSmoothingEnabled = false;
    M.drawImage(img, sx, sy, sw, sh, X(x), Y(y), w * S, h * S);
  }

  // ---------------- Sprechblasen & Toasts ----------------
  function blase(ziel, txt, dauer = 3) {
    for (let i = blasen.length - 1; i >= 0; i--) if (blasen[i].ziel === ziel) blasen.splice(i, 1);
    blasen.push({ ziel, text: Spiel.text(txt), t: dauer });
  }
  const hatBlase = ziel => blasen.some(b => b.ziel === ziel);
  function toast(txt, farbe = '#fff') { const da = toasts.find(o => o.text === txt); if (da) { da.t = 3.2; return; } toasts.push({ text: txt, t: 3.2, farbe }); if (toasts.length > 4) toasts.shift(); }
  function zeigeGebiet(name) { gebietsTitel = { name, t: 2.6 }; }
  function wackeln(st) { wackelT = 0.3; wackelStaerke = st; }
  function wackelOffset() { return wackelT > 0 ? Math.round((Math.random() - 0.5) * wackelStaerke) : 0; }

  function update(dt) {
    for (let i = blasen.length - 1; i >= 0; i--) if ((blasen[i].t -= dt) <= 0) blasen.splice(i, 1);
    for (let i = toasts.length - 1; i >= 0; i--) if ((toasts[i].t -= dt) <= 0) toasts.splice(i, 1);
    if (gebietsTitel && (gebietsTitel.t -= dt) <= 0) gebietsTitel = null;
    wackelT = Math.max(0, wackelT - dt);
  }

  function malBlasen() {
    for (const b of blasen) {
      if (b.ziel !== Welt.spieler && !Welt.objekte.includes(b.ziel) && !b.ziel.frei) continue;
      if (b.ziel === Welt.spieler && Welt.spieler.attached) continue;
      const p = Welt.bildschirmPos(b.ziel);
      const sz = 5.5;
      const zeilen = umbrechen(b.text, 130, sz);
      const w = Math.max(...zeilen.map(z => breite(z, sz))) + 8;
      const h = zeilen.length * 7 + 5;
      let bx = Math.max(2, Math.min(Welt.VW - w - 2, p.x - w / 2));
      let by = Math.max(2, p.y - h - 4);
      const lw = Leinwand.flaeche(), drunter = lw && bx < lw.x1 && bx + w > lw.x0 && by < lw.y1 && by + h + 4 > lw.y0;   // hinter der Leinwand? Dann unter die Füße
      if (drunter) by = Math.min(206 - h, p.y + 32);
      M.globalAlpha = Math.min(1, b.t * 3);
      M.fillStyle = '#150d1c'; M.fillRect(X(bx) - S * 0.75, Y(by) - S * 0.75, (w + 1.5) * S, (h + 1.5) * S);
      M.fillStyle = '#fff8e8'; M.fillRect(X(bx), Y(by), w * S, h * S);
      // Spitze
      M.fillStyle = '#fff8e8';
      M.beginPath(); M.moveTo(X(p.x - 3), Y(drunter ? by : by + h)); M.lineTo(X(p.x + 3), Y(drunter ? by : by + h)); M.lineTo(X(p.x), Y(drunter ? by - 4 : by + h + 4)); M.fill();
      zeilen.forEach((z, i) => text(z, bx + 4, by + 3 + i * 7, sz, '#1a1020', 'left', false));
      M.globalAlpha = 1;
    }
  }

  function malToasts() {
    const ty = Spiel.szene === 'ende' ? 189 - (toasts.length - 1) * 14 : Leinwand.flaeche() ? 142 : 80;   // Meldungen nicht hinter die Leinwand malen
    toasts.forEach((t, i) => {
      M.globalAlpha = Math.min(1, t.t * 2);
      const w = breite(t.text, 6) + 12;
      panel(192 - w / 2, ty + i * 14, w, 12, GOLD);
      text(t.text, 192, ty + 2.5 + i * 14, 6, t.farbe, 'center', false);
      M.globalAlpha = 1;
    });
    if (gebietsTitel) {
      M.globalAlpha = Math.min(1, gebietsTitel.t * 1.5, (2.6 - gebietsTitel.t) * 3);
      text('~ ' + gebietsTitel.name + ' ~', 192, 140, 12, GOLD, 'center');
      M.globalAlpha = 1;
    }
  }

  // ---------------- HUD ----------------
  function malHUD() {
    const g = Welt.gebiet;
    text(g.name, 6, 4, 7, GOLD);
    const q = BossKampf.aktiv ? null : Spiel.aktiveQuest();
    if (q) {
      text('▸ ' + q.titel, 6, 14, 6, '#ffffff');
      umbrechen(q.schritt, 170, 5.5).forEach((z, i) => text(z, 12, 22 + i * 7, 5.5, '#d8d0f0'));
    }
    const s = Welt.spieler;
    const qy = Finale.aktiv() ? 22 : 4;   // im Finale sitzt oben rechts die Leiste des Patch-Gotts
    text('[Q] ' + Kraefte.name(), 378, qy, 6, s.cd > 0 ? '#8a8a9a' : '#ffffff', 'right');
    if (s.cd > 0) {
      M.fillStyle = 'rgba(255,255,255,.2)'; M.fillRect(X(330), Y(qy + 9), 48 * S, 2 * S);
      M.fillStyle = GOLD; M.fillRect(X(330), Y(qy + 9), 48 * S * (1 - s.cd / s.cdMax), 2 * S);
    }
    if (!Input.finger) text(Spiel.arcade ? 'M Ton · Esc Pause' : 'I Inventar · J Quests · M Ton · Esc Menü', 378, 199, 5, 'rgba(255,255,255,.45)', 'right', false);
    if (Spiel.hatLP() && !Spiel.arcade) malRang();

    // Labels über Objekten (z. B. SHOP)
    for (const e of Welt.objekte) {
      const lab = Welt.label(e);
      if (!lab || !Welt.sichtbar(e)) continue;
      const p = Welt.bildschirmPos(e);
      if (p.x < -40 || p.x > 424) continue;
      if (e.typ === 'taste') text(lab, p.x, p.y, 5, '#ffffff', 'center', false);   // Beschriftung auf der Taste
      else text(lab, p.x, p.y - (e.typ === 'camp' ? 4 : 26), 6, GOLD, 'center');
    }

    // Interaktions-Hinweis
    const z = Welt.ziel;
    if (z && !Dialog.aktiv) {
      const p = Welt.bildschirmPos(z);
      const name = Welt.zielName(z);
      const w = breite(name, 5.5) + 16;
      const bx = Math.max(2, Math.min(Welt.VW - w - 2, p.x - w / 2));
      const by = p.y - 14 + Math.sin(performance.now() / 200) * 1;
      panel(bx, by, w, 10, GOLD);
      M.fillStyle = GOLD; M.fillRect(X(bx + 2), Y(by + 2), 6 * S, 6 * S);
      text('E', bx + 5, by + 2.3, 5.5, '#1a1020', 'center', false);
      text(name, bx + 11, by + 2.3, 5.5, '#ffffff', 'left', false);
    }
  }

  // ---------------- Ranked: Rangabzeichen ----------------
  function malRang() {
    const R = DATA.ranked, farbe = (R.farben || [])[Spiel.liga] || '#aaaaaa';
    const x = 296, y = 18;
    panel(x, y, 82, 22, farbe);
    // kleines Wappen
    M.fillStyle = farbe;
    M.beginPath(); M.moveTo(X(x + 9), Y(y + 3)); M.lineTo(X(x + 15), Y(y + 7)); M.lineTo(X(x + 13), Y(y + 17)); M.lineTo(X(x + 9), Y(y + 20)); M.lineTo(X(x + 5), Y(y + 17)); M.lineTo(X(x + 3), Y(y + 7)); M.closePath(); M.fill();
    text(Spiel.ligaName() + ' IV', x + 19, y + 3, 6, farbe);
    const anteil = Math.min(1, Spiel.lp / R.promoAb);
    M.fillStyle = 'rgba(255,255,255,.15)'; M.fillRect(X(x + 19), Y(y + 13), 58 * S, 3 * S);
    M.fillStyle = anteil >= 1 ? GOLD : '#7ad8ff'; M.fillRect(X(x + 19), Y(y + 13), 58 * S * anteil, 3 * S);
    text(Spiel.lp + ' LP', x + 78, y + 3.5, 5, '#ffffff', 'right', false);
  }

  // ---------------- Zahlenschloss (Escape Room) ----------------
  // DATA.schloesser.id = { code: '357', flag, dialogRichtig, titel, hinweis }
  let schloss = null;
  function oeffneSchloss(id) {
    const d = (DATA.schloesser || {})[id];
    if (!d) return;
    schloss = { id, d, ziffern: new Array(d.code.length).fill(0), sel: 0, msg: d.hinweis || '', falschT: 0 };
    overlay = 'schloss';
  }
  function schlossUpdate(dt) {
    const s = schloss;
    s.falschT = Math.max(0, s.falschT - dt);
    if (Input.pressed('pause')) { overlay = null; return; }
    if (Input.pressed('left')) { s.sel = (s.sel + s.ziffern.length - 1) % s.ziffern.length; Sound.sfx('klick'); }
    if (Input.pressed('right')) { s.sel = (s.sel + 1) % s.ziffern.length; Sound.sfx('klick'); }
    if (Input.pressed('up')) { s.ziffern[s.sel] = (s.ziffern[s.sel] + 1) % 10; Sound.sfx('klick'); }
    if (Input.pressed('down')) { s.ziffern[s.sel] = (s.ziffern[s.sel] + 9) % 10; Sound.sfx('klick'); }
    if (Input.pressed('act')) {
      if (s.ziffern.join('') === s.d.code) {
        overlay = null;
        Spiel.setze(s.d.flag);
        Sound.sfx('fertig');
        if (s.d.dialogRichtig) Dialog.start(s.d.dialogRichtig);
      } else {
        Spiel.zaehle('schlossFehler');
        Sound.sfx('daneben'); UI.wackeln(3);
        s.falschT = 1.2;
        s.msg = (s.d.falsch || ['Falsch.'])[Math.floor(Math.random() * (s.d.falsch || ['x']).length)];
      }
    }
  }
  function malSchlossUI() {
    const s = schloss, n = s.ziffern.length;
    M.fillStyle = 'rgba(0,0,0,.55)'; M.fillRect(X(0), Y(0), 384 * S, 208 * S);
    panel(92, 30, 200, 148, GOLD, 'rgba(40,28,16,.97)');
    text(s.d.titel || 'ZAHLENSCHLOSS', 192, 36, 9, GOLD, 'center');
    const bw = 26, start = 192 - (n * bw + (n - 1) * 8) / 2;
    s.ziffern.forEach((z, i) => {
      const x = start + i * (bw + 8), a = i === s.sel;
      panel(x, 62, bw, 34, a ? GOLD : '#8a7a5a', s.falschT > 0 ? 'rgba(120,20,20,.9)' : 'rgba(20,14,8,.95)');
      text(String(z), x + bw / 2, 68, 16, a ? GOLD : '#ffffff', 'center');
      if (a) { text('▲', x + bw / 2, 52, 6, GOLD, 'center', false); text('▼', x + bw / 2, 98, 6, GOLD, 'center', false); }
    });
    umbrechen(s.msg, 180, 5.8).forEach((z, i) => text(z, 192, 116 + i * 8, 5.8, s.falschT > 0 ? '#ff9a9a' : '#e8dcc0', 'center'));
    text('A/D Stelle · W/S Ziffer · E öffnen · Esc zurück', 192, 166, 5.2, 'rgba(255,255,255,.6)', 'center', false);
  }

  // ---------------- Mini-Spiel: Höher oder Tiefer (Patzes Karten) ----------------
  const KARTEN_NAME = { 11: 'B', 12: 'D', 13: 'K', 14: 'A' };
  const FARBEN_K = ['♥', '♦', '♠', '♣'];
  let karten = null;
  const neueKarte = () => ({ wert: 2 + Math.floor(Math.random() * 13), farbe: FARBEN_K[Math.floor(Math.random() * 4)] });
  function kartenStart() { karten = { jetzt: neueKarte(), naechste: null, serie: 0, zeigeT: 0, msg: 'Höher oder tiefer? Patze geht immer all in.' }; }
  function kartenUpdate(dt) {
    const k = karten, K = DATA.ranked.karten;
    if (Input.pressed('pause') || Input.pressed('inv')) { overlay = null; return; }
    if (k.zeigeT > 0) {
      k.zeigeT -= dt;
      if (k.zeigeT <= 0) { k.jetzt = k.naechste; k.naechste = null; }
      return;
    }
    const hoeher = Input.pressed('right'), tiefer = Input.pressed('left');
    if (!hoeher && !tiefer) return;
    const n = neueKarte();
    k.naechste = n; k.zeigeT = 1.1;
    const richtig = hoeher ? n.wert > k.jetzt.wert : n.wert < k.jetzt.wert;
    if (richtig) {
      k.serie++; Sound.sfx('item');
      k.msg = Spiel.text(K.richtig[Math.floor(Math.random() * K.richtig.length)]);
      if (k.serie >= K.serieZumSieg) {
        const erster = !Spiel.flag('karten_gewonnen');
        Spiel.setze('karten_gewonnen');
        Spiel.lpAendern(erster ? K.lpErster : K.lpWeitere);
        Spiel.zaehle('kartenSiege');
        k.msg = Spiel.text(K.sieg); k.serie = 0; Sound.sfx('fertig');
      }
    } else {
      k.serie = 0; Sound.sfx('daneben'); Spiel.zaehle('kartenNiederlagen');
      k.msg = Spiel.text(K.falsch[Math.floor(Math.random() * K.falsch.length)]);
    }
  }
  function malKarte(c, x, y, verdeckt) {
    panel(x, y, 34, 48, '#1a1020', verdeckt ? '#8a2a3a' : '#f4f0e8');
    if (verdeckt) { text('?', x + 17, y + 16, 14, '#f4c0c8', 'center', false); return; }
    const rot = c.farbe === '♥' || c.farbe === '♦';
    const name = KARTEN_NAME[c.wert] || String(c.wert);
    text(name, x + 4, y + 3, 8, rot ? '#c8203a' : '#1a1020', 'left', false);
    text(c.farbe, x + 17, y + 18, 14, rot ? '#c8203a' : '#1a1020', 'center', false);
  }
  function malKarten() {
    const k = karten, K = DATA.ranked.karten;
    M.fillStyle = 'rgba(0,0,0,.5)'; M.fillRect(X(0), Y(0), 384 * S, 208 * S);
    panel(72, 26, 240, 156, GOLD, 'rgba(20,40,24,.96)');
    text('HÖHER ODER TIEFER', 192, 32, 9, GOLD, 'center');
    text('Feierabend-Runde mit Patze', 192, 44, 5.5, '#b8e0b8', 'center');
    malKarte(k.jetzt, 132, 58, false);
    if (k.naechste) malKarte(k.naechste, 218, 58, false); else malKarte(null, 218, 58, true);
    text('→', 192, 74, 12, '#ffffff', 'center');
    for (let i = 0; i < K.serieZumSieg; i++) text(i < k.serie ? '●' : '○', 180 + i * 12, 112, 8, GOLD, 'center', false);
    umbrechen(k.msg, 220, 6).forEach((z, i) => text(z, 192, 126 + i * 8, 6, '#ffffff', 'center'));
    text('A = tiefer   ·   D = höher   ·   Esc = aufhören', 192, 170, 5.5, 'rgba(255,255,255,.6)', 'center', false);
  }

  // ---------------- Dialogbox ----------------
  function malDialog() {
    const c = Dialog.cur;
    if (!c) return;
    // Box oben, damit die Figuren am Boden sichtbar bleiben
    const x = 8, y = 6, w = 368, h = 64;
    feld(0, 0, 384, 208, () => { if (!c.wahl || c.n < c.text.length) Input.tippe('act'); });
    panel(x, y, w, h);
    let tx = x + 8;
    if (c.bild) {
      panel(x + 6, y + 6, 34, 34, HELL, 'rgba(70,46,100,.95)');
      const [sy, sh] = c.kopf;
      bild(c.bild, 0, sy, 18, sh, x + 8, y + 8 + (30 - 30 * sh / 18) / 2, 30, 30 * sh / 18);
      tx = x + 46;
    }
    const erz = c.s === 'erzaehler' || c.s === 'schild';
    let ty = y + 7;
    if (c.name && !erz) { text(c.name, tx, ty, 7, GOLD); ty += 10; }
    else if (c.s === 'schild') { text('Schild', tx, ty, 7, '#c8b890'); ty += 10; }
    const sz = 7;
    if (!c.zeilen) c.zeilen = umbrechen(c.text, x + w - tx - 8, sz);
    let rest = Math.floor(c.n);
    const maxZeilen = Math.floor((y + h - ty - 4) / 9);
    c.zeilen.slice(0, maxZeilen + 1).forEach((z, i) => {
      if (rest <= 0) return;
      const sicht = z.slice(0, rest);
      rest -= z.length + 1;
      text(sicht, tx, ty + i * 9, sz, erz ? '#d8ccff' : '#ffffff');
    });
    const fertig = c.n >= c.text.length;
    if (fertig && !c.wahl && Math.floor(performance.now() / 350) % 2) text('▼', x + w - 10, y + h - 10, 6, GOLD);

    // Auswahl-Optionen in eigenem Kasten darüber
    if (c.wahl && fertig) {
      const oz = 6.2;
      const ow = Math.max(...c.wahl.map(o => breite(o.t, oz))) + 22;
      const oh = c.wahl.length * 10 + 6;
      const ox = x + w - ow, oy = y + h + 3;
      panel(ox, oy, ow, oh, GOLD);
      c.wahl.forEach((o, i) => {
        const aktiv = i === c.sel;
        text((aktiv ? '▸ ' : '  ') + o.t, ox + 6, oy + 4 + i * 10, oz, aktiv ? GOLD : '#cfc6e8');
        feld(ox, oy + 2 + i * 10, ow, 10, () => { c.sel = i; Input.tippe('act'); });
      });
    }
  }

  // ---------------- Overlays: Inventar, Questlog, Pause ----------------
  // Zusätzliche Overlays (Mini-Spiele aus eigenen Dateien): UI.registriere('name', { start, update, mal })
  const extra = {};
  function registriere(name, def) { extra[name] = def; }
  function oeffne(name, arg) {
    overlay = name; overlaySel = 0;
    if (name === 'karten') kartenStart();
    if (extra[name] && extra[name].start) extra[name].start(arg);
  }
  function schliessen() { overlay = null; }
  function overlayUpdate(dt) {
    if (extra[overlay]) return extra[overlay].update(dt || 1 / 60);
    if (overlay === 'karten') return kartenUpdate(dt || 1 / 60);
    if (overlay === 'schloss') return schlossUpdate(dt || 1 / 60);
    if (overlay === 'inventar') {
      const n = Spiel.inv.length;
      if (Input.pressed('left') && n) overlaySel = (overlaySel + n - 1) % n;
      if (Input.pressed('right') && n) overlaySel = (overlaySel + 1) % n;
      if (Input.pressed('inv') || Input.pressed('pause') || Input.pressed('act')) overlay = null;
    } else if (overlay === 'questlog') {
      if (Input.pressed('log') || Input.pressed('pause') || Input.pressed('act')) overlay = null;
    } else if (overlay === 'pause') {
      const opt = PAUSE_OPT;
      overlaySel = menuNav(opt, overlaySel);
      if (Input.pressed('pause')) overlay = null;
      if (Input.pressed('act')) {
        const o = opt[overlaySel];
        if (o === 'Weiter') overlay = null;
        else if (o === '/ff') { Spiel.zaehle('ffVersuche'); toast(Spiel.text(DATA.texte.ffVote)); overlay = null; }
        else if (o === 'Speichern & zum Titel') { Spiel.speichern(); overlay = null; Spiel.szene = 'titel'; }
      }
    }
  }

  function malInventar() {
    panel(60, 22, 264, 164, GOLD);
    text('INVENTAR', 192, 28, 9, GOLD, 'center');
    const inv = Spiel.inv;
    if (!inv.length) { text(DATA.texte.leeresInventar, 192, 90, 6, '#cfc6e8', 'center'); }
    inv.forEach((id, i) => {
      const sx = 72 + (i % 8) * 30, sy = 44 + Math.floor(i / 8) * 30;
      panel(sx, sy, 26, 26, i === overlaySel ? GOLD : '#6a5a8a', 'rgba(50,34,74,.95)');
      const ic = Sprites.icon(id);
      if (ic) bild(ic, 0, 0, ic.width, ic.height, sx + 13 - ic.width, sy + 13 - ic.height, ic.width * 2, ic.height * 2);
    });
    const it = DATA.items[inv[overlaySel]];
    if (it) {
      text(it.name, 72, 108, 7, '#ffffff');
      let yy = 119;
      umbrechen(it.info, 240, 5.8).forEach(z => { text(z, 72, yy, 5.8, '#d8d0f0'); yy += 7.5; });
      if (it.timo) {
        yy += 3;
        umbrechen('Timo liest vor: ' + it.timo, 240, 5.5).forEach(z => { text(z, 72, yy, 5.5, '#9ad0a0'); yy += 7; });
      }
    }
    text('A/D wählen · I schließen', 192, 177, 5, 'rgba(255,255,255,.5)', 'center', false);
  }

  function malQuestlog() {
    panel(40, 16, 304, 176, GOLD);
    text('QUESTLOG', 192, 22, 9, GOLD, 'center');
    let yy = 38;
    const liste = Spiel.questReihenfolge.slice().reverse();
    if (!liste.length) text('Noch keine Quests. Rede mit Leuten!', 192, 90, 6, '#cfc6e8', 'center');
    for (const id of liste) {
      const q = DATA.quests[id], st = Spiel.quests[id];
      if (!q || yy > 176) continue;
      if (st.fertig) {
        text('✔ ' + q.titel, 52, yy, 6.5, '#7aa07a'); yy += 11;
      } else {
        text('▸ ' + q.titel, 52, yy, 6.5, GOLD); yy += 9;
        umbrechen(q.schritte[st.schritt] || '', 270, 5.8).forEach(z => { text(z, 60, yy, 5.8, '#ffffff'); yy += 7.5; });
        yy += 4;
      }
    }
    text('J schließen', 192, 183, 5, 'rgba(255,255,255,.5)', 'center', false);
  }

  function malPause() {
    M.fillStyle = 'rgba(0,0,0,.4)'; M.fillRect(X(0), Y(0), 384 * S, 208 * S);
    panel(117, 38, 150, 126, GOLD);
    text('PAUSE', 192, 44, 10, GOLD, 'center');
    PAUSE_OPT.forEach((o, i) => { malMenuZeile(o, i === overlaySel, 192, 64 + i * 15, 7, '#ffffff'); feld(117, 60 + i * 15, 150, 15, x => { overlaySel = i; Input.tippe(!REGLER.includes(o) ? 'act' : x < 192 ? 'left' : 'right'); }); });
    text(Input.finger ? 'Antippen · Lautstärke: linke Hälfte leiser, rechte lauter' : 'W/S wählen · A/D Lautstärke · E bestätigen', 192, 155, 4.8, 'rgba(255,255,255,.5)', 'center', false);
  }

  // ---------------- Menüs mit Lautstärke-Reglern ----------------
  const REGLER = ['Musik', 'Effekte'];
  const PAUSE_OPT = ['Weiter', 'Musik', 'Effekte', '/ff', 'Speichern & zum Titel'];
  const reglerArt = o => o === 'Musik' ? 'musik' : 'effekte';

  // Hoch/Runter wählt, Links/Rechts verstellt Regler (bei normalen Einträgen: wählt auch)
  function menuNav(opt, sel) {
    const regler = REGLER.includes(opt[sel]);
    const hoch = Input.pressed('up') || (!regler && Input.pressed('left'));
    const runter = Input.pressed('down') || (!regler && Input.pressed('right'));
    if (hoch) { sel = (sel + opt.length - 1) % opt.length; Sound.sfx('klick'); }
    else if (runter) { sel = (sel + 1) % opt.length; Sound.sfx('klick'); }
    else if (regler && (Input.pressed('left') || Input.pressed('right'))) {
      const art = reglerArt(opt[sel]);
      Sound.setzeStufe(art, Sound.stufen[art] + (Input.pressed('right') ? 1 : -1));
      Sound.sfx('klick');
    }
    return sel;
  }

  function malMenuZeile(o, aktiv, cx, y, sz, farbe) {
    if (!REGLER.includes(o)) {
      text((aktiv ? '▸ ' : '') + o + (aktiv ? ' ◂' : ''), cx, y, sz, aktiv ? GOLD : farbe, 'center');
      return;
    }
    const wert = Sound.stufen[reglerArt(o)];
    const breiteBalken = 10 * 6, x0 = cx - 46;
    text(o, x0, y, sz * 0.85, aktiv ? GOLD : farbe);
    const bx = x0 + 40, by = y + sz * 0.15;
    if (aktiv) text('◂', bx - 6, y, sz * 0.85, GOLD);
    for (let i = 0; i < 10; i++) {
      M.fillStyle = i < wert ? (aktiv ? GOLD : '#d8d0f0') : 'rgba(255,255,255,.18)';
      M.fillRect(X(bx + i * 6), Y(by), 5 * S, sz * 0.7 * S);
    }
    if (aktiv) text('▸', bx + breiteBalken + 2, y, sz * 0.85, GOLD);
    text(wert === 0 ? 'aus' : String(wert), bx + breiteBalken + 12, y, sz * 0.75, aktiv ? GOLD : farbe);
  }

  // ---------------- Figurenwahl ----------------
  function auswahlUpdate() {
    const ids = Object.keys(DATA.figuren);
    if (Input.pressed('left')) auswahlSel = (auswahlSel + ids.length - 1) % ids.length;
    if (Input.pressed('right')) auswahlSel = (auswahlSel + 1) % ids.length;
    if (Input.pressed('pause')) { Spiel.szene = 'titel'; Titel.zurueck(); }
    if (Input.pressed('act')) { if (Titel.modus) Arcade.start(Titel.modus, ids[auswahlSel]); else Spiel.neuesSpiel(ids[auswahlSel]); }
  }
  function malAuswahl() {
    const ids = Object.keys(DATA.figuren);
    const t = performance.now() / 1000;
    text(Titel.modus ? DATA.arcade.modi[Titel.modus].name.toUpperCase() + ': WER TRITT AN?' : 'WÄHLE DEINE FIGUR', 192, 10, 11, GOLD, 'center');
    const bw = 86, gap = 6, start = 192 - (ids.length * bw + (ids.length - 1) * gap) / 2;
    ids.forEach((id, i) => {
      const f = DATA.figuren[id], a = i === auswahlSel;
      const x = start + i * (bw + gap), y = 30;
      panel(x, y, bw, 150, a ? GOLD : '#5a4a7a', a ? 'rgba(50,30,80,.95)' : LILA);
      feld(x, y, bw, 150, () => { if (auswahlSel === i) Input.tippe('act'); else { auswahlSel = i; Sound.sfx('klick'); } });
      const frames = Sprites.figur(id, f);
      const fr = a ? (Math.floor(t * 8) % 2 ? 'lauf1' : 'lauf2') : ((t + i) % 3 < 0.12 ? 'blink' : 'idle');
      const img = frames[fr].r;
      bild(img, 0, 0, img.width, img.height, x + bw / 2 - 27, y + 6 + (a ? Math.sin(t * 6) * 1 : 0), 54, 78);
      text(f.name, x + bw / 2, y + 88, 8, a ? GOLD : '#ffffff', 'center');
      text(f.rolle, x + bw / 2, y + 98, 5.5, '#b8e0ff', 'center');
      umbrechen(f.info, bw - 8, 4).slice(0, 4).forEach((z, k) => text(z, x + 4, y + 105 + k * 5, 4, '#d8d0f0', 'left', false));
      const kr = Kraefte.def(id);   // je Kapitel eine andere Fähigkeit
      text('[Q] ' + kr.name, x + bw / 2, y + 126, 5, a ? GOLD : '#9a8aba', 'center', false);
      umbrechen(kr.info, bw - 8, 4.4).slice(0, 3).forEach((z, k) => text(z, x + bw / 2, y + 133 + k * 5.4, 4.4, a ? '#ffe8a8' : '#8a7aa8', 'center', false));
    });
    if (!Titel.modus && Spiel.hatSpielstand()) text('Achtung: Ein neues Spiel überschreibt deinen Spielstand in diesem Kapitel.', 192, 185, 5.5, '#ff9a9a', 'center');
    feld(0, 186, 384, 22, () => Input.tippe('pause'));
    text(Input.finger ? 'Figur antippen, noch mal antippen: los! · Hier: zurück' : 'A/D wählen · E bestätigen · Esc zurück', 192, 194, 5.5, 'rgba(255,255,255,.6)', 'center');
  }

  // Fortschritt in den Elo-Phasen als kurzer Text
  function eloFortschritt(B) {
    const E = B.elo, c = B.cfg;
    if (!E) return '';
    if (B.phase === 'inhibs') return 'noch ' + E.inhibs.filter(i => i.hp > 0).length + ' / ' + E.inhibs.length;
    if (B.phase === 'reflect') return E.reflektiert + ' / ' + c.reflektierenNoetig;
    if (B.phase === 'klettern') return E.kletterTreffer + ' / ' + c.kletterTreffer;
    return '';
  }

  // ---------------- Bosskampf-Anzeige ----------------
  function malBossUI() {
    const B = BossKampf;
    if (!B.aktiv) return;
    // Boss-Lebensbalken
    const istFelix = B.phase === 'felix' || (B.felix && B.phase === 'zwischen');
    panel(112, 3, 160, 18, istFelix ? '#c070ff' : '#ff6a6a');
    text(istFelix ? DATA.boss.felix.name : B.cfg.name, 192, 5, 5.5, istFelix ? '#e0b8ff' : '#ffb0b0', 'center', false);
    M.fillStyle = 'rgba(255,255,255,.15)'; M.fillRect(X(118), Y(13), 148 * S, 4 * S);
    M.fillStyle = istFelix ? '#a050e0' : '#e03a4a'; M.fillRect(X(118), Y(13), 148 * S * Math.max(0, B.bossHP) / 100, 4 * S);
    const P = B.cfg.phasen || [];
    const ph = !B.cfg.phasen && !B.cfg.phasenText ? '' : B.phase === 'fuesse' ? P[0] + '  ' + Math.max(0, Math.ceil(B.cfg.fuesse.dauer - B.t)) + 's'
      : B.phase === 'smite' ? P[1] + '  ' + B.smite.runde + '/' + B.cfg.smite.treffer
      : B.phase === 'ff' ? (P[2] || '')
      : (B.cfg.phasenText && B.cfg.phasenText[B.phase]) ? B.cfg.phasenText[B.phase] + '  ' + eloFortschritt(B)
      : istFelix ? 'GEHEIME PHASE: Mid Diff' : '';
    text(ph, 192, 23, 5.5, '#ffffff', 'center');
    // Herzen (nur Phase 1)
    if (['fuesse', 'felix', 'zwischen', 'inhibs', 'reflect', 'klettern'].includes(B.phase)) {
      for (let i = 0; i < B.maxHerzen(); i++) text('♥', 8 + i * 11, 14, 10, i < B.herzen ? '#ff4a6a' : '#4a3a4a');
    }
    // Elo-Hell-Wächter: [E]-Hinweis über dem aktuellen Ziel
    const h = B.eloHinweis && B.eloHinweis();
    if (h) {
      const sx = h.x - Welt.kamX, puls = Math.floor(performance.now() / 180) % 2;
      const w = breite(h.text, 6) + 10;
      panel(sx - w / 2, h.y - 2, w, 11, puls ? GOLD : '#ffffff');
      text(h.text, sx, h.y, 6, puls ? GOLD : '#ffffff', 'center', false);
    }
    // Felix ist OOM → [E]-Hinweis über ihm
    if (B.phase === 'felix' && B.felix && B.felix.zustand === 'oom') {
      const sx = B.felix.x - Welt.kamX, sy = Welt.bodenPixel(B.cfg.arena.links) - 40;
      const puls = Math.floor(performance.now() / 180) % 2;
      panel(sx - 20, sy - 2, 40, 11, puls ? GOLD : '#ffffff');
      text('OOM! [E]', sx, sy, 6, puls ? GOLD : '#ffffff', 'center', false);
    }
    // Smite-Leiste
    if (B.phase === 'smite' && B.smite) {
      const sm = B.smite;
      panel(92, 80, 200, 50, GOLD);
      text('[E]  ' + (B.cfg.smite.titel || 'SMITE!'), 192, 84, 8, GOLD, 'center');
      const bx = 102, by = 100, bw = 180;
      M.fillStyle = '#2a1a3a'; M.fillRect(X(bx), Y(by), bw * S, 9 * S);
      M.fillStyle = '#3ac46a'; M.fillRect(X(bx + bw * sm.zone.a), Y(by), bw * (sm.zone.b - sm.zone.a) * S, 9 * S);
      M.fillStyle = '#ffffff'; M.fillRect(X(bx + bw * sm.p - 1), Y(by - 3), 2 * S, 15 * S);
      if (sm.feedbackT > 0) text(sm.feedback, 192, 116, 6, sm.feedbackGut ? '#9aff9a' : '#ff9a9a', 'center');
    }
  }

  // ---------------- Ende: Sieg + Post-Game-Lobby ----------------
  // Abspann: erst die persönliche Grußkarte, dann die Post-Game-Lobby
  let endeSeite = 'lobby';
  function endeStart() { toasts.length = 0; blasen.length = 0; endeSeite = (DATA.gruesse && DATA.gruesse.aktiv) ? 'gruss' : 'lobby'; }
  function endeUpdate() {
    if (!Input.pressed('act')) return;
    if (endeSeite === 'gruss') { endeSeite = 'lobby'; Sound.sfx('klick'); return; }
    Spiel.szene = 'titel';
  }
  function malGruss() {
    const t = performance.now() / 1000;
    const G = DATA.gruesse || {}, f = Spiel.figurDef();
    const txt = (G[Spiel.figur] || '').trim() || G.alle || '';
    M.fillStyle = 'rgba(8,4,16,.82)'; M.fillRect(X(0), Y(0), 384 * S, 208 * S);
    // Karte
    panel(46, 18, 292, 172, GOLD, 'rgba(60,14,24,.96)');
    panel(50, 22, 284, 164, '#f4e6c8', 'rgba(60,14,24,0)');
    // Deko: Sterne und Tannen-Symbole am Rand
    for (let i = 0; i < 12; i++) {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
      M.globalAlpha = a;
      text(i % 3 ? '✦' : '❄', 58 + i * 24, 27, 6, i % 2 ? GOLD : '#ffffff', 'center', false);
      text(i % 3 ? '❄' : '✦', 58 + i * 24, 175, 6, i % 2 ? '#ffffff' : GOLD, 'center', false);
      M.globalAlpha = 1;
    }
    text('Frohe Weihnachten, ' + f.name + '!', 192, 38 + Math.sin(t * 2), 12, GOLD, 'center');
    let yy = 62;
    umbrechen(txt, 230, 7).forEach(z => { text(z, 192, yy, 7, '#fff4e0', 'center'); yy += 10; });
    text('– ' + (G.absender || ''), 300, Math.max(yy + 6, 140), 8, GOLD, 'right');
    // Figur + Absender hüpfen links und rechts
    const hops = [[Spiel.figur, f, 60], ['felix', DATA.npcs.felix, 306]];
    hops.forEach(([id, d, x], i) => {
      const fr = Sprites.figur(id, d);
      const img = (Math.floor(t * 4 + i) % 2 ? fr.lauf1 : fr.lauf2).r;
      bild(img, 0, 0, img.width, img.height, x, 140 - Math.abs(Math.sin(t * 4 + i * 1.5)) * 6, 18, 26);
    });
    text('E: weiter zur Post-Game-Lobby', 192, 196, 5.5, 'rgba(255,255,255,.6)', 'center');
  }
  function malEnde() {
    if (endeSeite === 'gruss') return malGruss();
    const t = performance.now() / 1000;
    M.fillStyle = 'rgba(10,6,20,.72)'; M.fillRect(X(0), Y(0), 384 * S, 208 * S);
    // Abspann-Texte pro Kapitel (kapitel.js → abspann), sonst Kapitel-1-Standard
    const A = Spiel.kapitelDef().abspann || {};
    text(A.titel || 'SIEG!  FROHE WEIHNACHTEN!', 192, 6 + Math.sin(t * 2) * 1.5, 15, GOLD, 'center');
    text(A.untertitel || 'Der Nexus ist zurück. Die Kluft leuchtet. Danke fürs Spielen!', 192, 26, 6, '#d8d0f0', 'center');

    // Statistik
    panel(10, 38, 180, 128, GOLD);
    text('POST-GAME-LOBBY', 100, 43, 7, GOLD, 'center');
    const st = Spiel.stats, f = Spiel.figurDef();
    const min = Math.floor((st.spielzeit || 0) / 60), sek = Math.floor((st.spielzeit || 0) % 60);
    const extra = (A.stats || [['Falsche Timo-Antworten', 'falscheAntworten'], ['Turm-Fehlversuche', 'turmFehler'],
      ['Jungle-Routen vergeigt', 'routeFehler'], ['In Swirlies gestanden', 'swirlyTreffer'], ['Vom Boss getroffen', 'bossTreffer'],
      ['Smite daneben', 'smiteFails'], ['ff-Versuche', 'ffVersuche'], ['Decafs getrunken', 'decafs']]).map(([k, key]) => [k, typeof key === 'function' ? key() : st[key] || 0]);
    const zeilen = [
      ['Gespielt als', f.name + ' (' + f.rolle + ')'],
      ['Spielzeit', min + ':' + String(sek).padStart(2, '0')],
      ['Abgestürzt', st.tode || 0],
    ].concat(extra);
    const zh = Math.min(9.6, 110 / zeilen.length);
    zeilen.forEach(([k, v], i) => {
      text(k, 18, 54 + i * zh, 5.5, '#d8d0f0');
      text(String(v), 182, 54 + i * zh, 5.5, '#ffffff', 'right');
    });

    // Ehrungen
    panel(194, 38, 180, 128, GOLD);
    text('EHRUNGEN', 284, 43, 7, GOLD, 'center');
    let yy = 56;
    for (const e of (A.ehrungen || DATA.texte.ehrungen)) {
      const eigene = e.startsWith(f.name);
      umbrechen('★ ' + e, 164, 5.5).forEach(z => { text(z, 202, yy, 5.5, eigene ? GOLD : '#ffffff'); yy += 8; });
      yy += 4;
    }

    // Alle hüpfen
    const leute = Object.keys(DATA.figuren).map(id => [id, DATA.figuren[id]]).concat([['timo', DATA.npcs.timo], ['nele', DATA.npcs.nele], ['felix', DATA.npcs.felix]]);
    leute.forEach(([id, d], i) => {
      const fr = Sprites.figur(id, d);
      const img = (Math.floor(t * 4 + i) % 2 ? fr.lauf1 : fr.lauf2).r;
      const hop = Math.abs(Math.sin(t * 5 + i)) * 6;
      const x = 192 - leute.length * 13 + i * 26;
      bild(img, 0, 0, img.width, img.height, x, 168 - hop, 18, 26);
    });
    text('E: Zurück zum Titel', 378, 199, 5, 'rgba(255,255,255,.6)', 'right', false);
  }

  // ---------------- Alles zeichnen ----------------
  // ---------------- Antippen / Anklicken ----------------
  // Beim Zeichnen meldet jedes Menü seine Felder an: feld(x, y, b, h, funktion). Das zuletzt angemeldete liegt oben.
  let felder = [];
  const feld = (x, y, w, h, f) => felder.push([x, y, w, h, f]);
  window.addEventListener('pointerdown', e => {
    if (e.target.id !== 'spiel') return;
    const q = window.devicePixelRatio || 1, x = (e.clientX * q - X(0)) / S, y = (e.clientY * q - Y(0)) / S;
    for (let i = felder.length - 1; i >= 0; i--) { const [a, b, w, h, f] = felder[i]; if (x >= a && x <= a + w && y >= b && y <= b + h) return f(x, y); }
  });

  let letzteSzene = 'titel';
  function mal(szene) {
    felder = [];
    if (szene !== letzteSzene) { if (szene === 'titel') { toasts.length = 0; gebietsTitel = null; } letzteSzene = szene; }   // alte Meldungen nicht mit ins Titelbild nehmen
    const box = document.getElementById('touch'), art = szene === 'titel' || szene === 'auswahl' ? 'menue' : szene === 'schnee' ? 'schnee' : Spiel.arcade ? 'arcade' : 'spiel';
    if (box && box.dataset.szene !== art) box.dataset.szene = art;
    if (szene === 'titel') { Titel.mal(); return malToasts(); }
    if (szene === 'auswahl') return malAuswahl();
    if (szene === 'ende') { malEnde(); feld(0, 0, 384, 208, () => Input.tippe('act')); return malToasts(); }
    if (szene === 'schnee') { Schneeball.mal(); return malToasts(); }
    malBlasen();
    if (!overlay && !Dialog.cur && !Spiel.zr) { malHUD(); malBossUI(); }
    if (Spiel.zr) return;          // während des Zeitstrudels nur die Animation zeigen
    malDialog();
    malToasts();
    if (overlay === 'inventar') malInventar();
    if (overlay === 'questlog') malQuestlog();
    if (overlay === 'pause') malPause();
    if (overlay === 'karten') malKarten();
    if (extra[overlay]) extra[overlay].mal();
    if (overlay === 'schloss') malSchlossUI();
  }

  return {
    setze, mal, update, blase, hatBlase, toast, zeigeGebiet, wackeln, wackelOffset,
    oeffne, oeffneSchloss, overlayUpdate, registriere, schliessen,
    // Zeichen-Helfer für Mini-Spiele in eigenen Dateien
    h: { text: (...a) => text(...a), panel: (...a) => panel(...a), bild: (...a) => bild(...a), umbrechen: (...a) => umbrechen(...a),
      breite: (...a) => breite(...a), X: v => X(v), Y: v => Y(v), get S() { return S; }, get M() { return M; }, GOLD }, auswahlStart: () => { auswahlSel = 0; }, auswahlUpdate, endeUpdate, endeStart,
    get overlay() { return overlay; }, feld,
  };
})();
