// =====================================================================
//  KARTEN – Pack-Opening und Kartenduell (Kapitel 3, Kamin-Taverne)
//  Karten, Packs und Gegner-Decks stehen in data/kapitel3/taverne.js
// =====================================================================
(() => {
  const SELTEN_FARBE = { gewoehnlich: '#b8b8c4', selten: '#4a9aff', episch: '#b45aff', legendaer: '#ff9a2a' };

  // ---------- Kartenbild (Porträt) ----------
  const SOCKGOTH = [
    '...gggggggg.....', '..gggggggggg....', '.ggwwgggwwggg...', '.ggwegggweggg...', '.gggggggggggg...',
    '.gggmmmmmmggg...', '..gggggggggg....', '.g.g.gggg.g.g...', 'g..g..gg..g..g..', 'g.g...gg...g.g..',
    '.....wwww.......', '.....wrrw.......', '.....wwww.......', '.....wwwwww.....',
  ];
  function portraet(karte) {
    if (karte.bild === 'sockgoth') return { img: Sprites.muster('sockgoth', SOCKGOTH, { g: '#4a9a4a', w: '#f4f4f4', e: '#1a1020', m: '#1a3a1a', r: '#d02a2a' }), sy: 0, sh: 16 };
    const def = DATA.figuren[karte.bild] || DATA.npcs[karte.bild];
    if (!def) return null;
    const fr = Sprites.figur(karte.bild, def).idle.r;
    return { img: fr, sy: def.vorlage === 'minion' ? 3 : 1, sh: 14 };
  }

  // Zeichnet eine Karte (x/y/b in Spiel-Pixeln, Höhe = b * 1.4)
  function malKarte(k, x, y, b, opt = {}) {
    const h = UI.h, M = h.M, S = h.S, hoehe = b * 1.4, zeit = performance.now() / 1000;
    if (opt.verdeckt) {
      h.panel(x, y, b, hoehe, '#1a1020', '#5a3a6a');
      h.text('?', x + b / 2, y + hoehe / 2 - 7, b * 0.35, '#e0c8ff', 'center', false);
      return;
    }
    const rahmen = opt.golden ? '#ffd24a' : SELTEN_FARBE[k.seltenheit || 'gewoehnlich'];
    h.panel(x, y, b, hoehe, opt.markiert ? '#ffffff' : rahmen, opt.golden ? '#4a3a10' : '#2a2030');
    const p = portraet(k);
    if (p) {
      M.fillStyle = '#1a1424'; M.fillRect(h.X(x + 3), h.Y(y + 3), (b - 6) * S, (b * 0.6) * S);
      h.bild(p.img, 0, p.sy, 18, p.sh, x + b * 0.18, y + 4, b * 0.64, b * 0.64 * p.sh / 18);
    }
    if (opt.golden) {   // goldener Glanz, der über die Karte wandert
      const gx = x + ((zeit * 40) % (b + 20)) - 10;
      M.fillStyle = 'rgba(255,240,170,0.35)'; M.fillRect(h.X(gx), h.Y(y), 4 * S, hoehe * S);
    }
    const gr = Math.max(4, b * 0.11);
    h.text(k.name, x + b / 2, y + b * 0.66, gr, '#ffffff', 'center', false);
    if (b >= 50) h.umbrechen(k.text || '', b - 6, gr * 0.85).slice(0, 3).forEach((z, i) => h.text(z, x + b / 2, y + b * 0.8 + i * gr, gr * 0.85, '#d8d0f0', 'center', false));
    // Mana (blau), Angriff (gelb), Leben (rot)
    const kreis = (cx, cy, wert, farbe) => { h.panel(cx - gr * 0.9, cy - gr * 0.9, gr * 1.8, gr * 1.8, '#150d1c', farbe); h.text(String(wert), cx, cy - gr * 0.55, gr, '#ffffff', 'center', false); };
    kreis(x + gr, y + gr, k.mana, '#2a5ac8');
    if (k.atk != null) { kreis(x + gr, y + hoehe - gr, opt.atk != null ? opt.atk : k.atk, '#c8a02a'); kreis(x + b - gr, y + hoehe - gr, opt.hp != null ? opt.hp : k.hp, '#c83a3a'); }
  }

  // =================================================================
  //  PACK-OPENING
  // =================================================================
  let pk = null;
  function packStart(st) {
    const P = DATA.packs.taverne;
    pk = { nr: 0, karten: [], offen: [], sel: 0, danach: st && st.danach, msg: P.start, fertig: false };
    neuesPack();
  }
  function neuesPack() {
    const P = DATA.packs.taverne;
    pk.nr++;
    const golden = pk.nr >= P.goldenImPack;   // manipuliert: spätestens hier kommt Sockgoth
    pk.karten = [];
    for (let i = 0; i < 5; i++) {
      const id = (golden && i === 4) ? P.legendaer : P.pool[Math.floor(Math.random() * P.pool.length)];
      pk.karten.push({ id, golden: golden && i === 4 });
    }
    pk.offen = [false, false, false, false, false];
    pk.sel = 0;
    Spiel.zaehle('packs');
  }
  function packUpdate() {
    const P = DATA.packs.taverne;
    if (Input.pressed('left')) pk.sel = (pk.sel + 4) % 5;
    if (Input.pressed('right')) pk.sel = (pk.sel + 1) % 5;
    if (!Input.pressed('act')) return;
    if (pk.fertig) { UI.schliessen(); if (pk.danach) Dialog.start(pk.danach); return; }
    if (pk.offen.every(o => o)) {   // alle offen → nächstes Pack oder fertig
      if (pk.karten.some(k => k.golden)) {
        pk.fertig = true; Spiel.setze('sockgoth_gezogen');
        pk.msg = P.fertig;
      } else { neuesPack(); pk.msg = P.timo[Math.min(pk.nr - 2, P.timo.length - 1)]; }
      return;
    }
    if (pk.offen[pk.sel]) pk.sel = pk.offen.indexOf(false);
    pk.offen[pk.sel] = true;
    const k = pk.karten[pk.sel], kd = DATA.karten[k.id];
    if (k.golden) { Sound.sfx('legendaer'); UI.wackeln(6); pk.msg = P.legendaerText; Welt.effektBei('spieler', 'konfetti'); }
    else { Sound.sfx('karte'); if (kd.seltenheit === 'gewoehnlich') pk.msg = P.staub[Math.floor(Math.random() * P.staub.length)]; }
  }
  function packMal() {
    const h = UI.h, M = h.M, S = h.S, zeit = performance.now() / 1000;
    M.fillStyle = 'rgba(10,6,20,.82)'; M.fillRect(h.X(0), h.Y(0), 384 * S, 208 * S);
    h.text('PACK-OPENING  ·  Pack ' + pk.nr, 192, 8, 9, h.GOLD, 'center');
    pk.karten.forEach((k, i) => {
      const x = 22 + i * 70, y = 32 + (i === pk.sel && !pk.offen[i] ? -4 : 0);
      if (pk.offen[i] && k.golden) {
        M.fillStyle = `rgba(255,180,60,${0.25 + 0.15 * Math.sin(zeit * 6)})`; M.fillRect(h.X(x - 6), h.Y(y - 6), 72 * S, 98 * S);
      }
      malKarte(DATA.karten[k.id], x, y, 60, { verdeckt: !pk.offen[i], golden: k.golden, markiert: i === pk.sel });
    });
    h.umbrechen(pk.msg || '', 340, 6.5).forEach((z, i) => h.text(z, 192, 128 + i * 9, 6.5, '#ffffff', 'center'));
    const alleOffen = pk.offen.every(o => o);
    h.text(pk.fertig || (alleOffen && pk.karten.some(k => k.golden)) ? 'E: weiter' : alleOffen ? 'E: nächstes Pack öffnen' : 'A/D wählen · E aufdecken', 192, 194, 5.5, 'rgba(255,255,255,.65)', 'center', false);
  }
  UI.registriere('packs', { start: packStart, update: packUpdate, mal: packMal });

  // =================================================================
  //  KARTENDUELL
  // =================================================================
  let d = null;
  const mischen = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function seite(deck, hp) { return { hp, maxMana: 0, mana: 0, deck: mischen(deck.slice()), hand: [], brett: [], heldenkraft: false }; }
  function ziehen(s) { if (s.deck.length && s.hand.length < 6) s.hand.push(s.deck.pop()); }
  function diener(id) { const k = DATA.karten[id]; return { id, atk: k.atk, hp: k.hp, maxHp: k.hp, spott: k.effekt === 'spott', bereit: k.effekt === 'ansturm', treffer: 0 }; }

  function duellStart(st) {
    const D = DATA.duelle[st.duell];
    const deck = D.spielerDeck.slice();
    if (Spiel.flag('sockgoth_gezogen')) deck.push('sockgoth');
    d = {
      cfg: D, st, ich: seite(deck, D.leben), er: seite(D.gegnerDeck, D.leben),
      zone: 'hand', sel: 0, angreifer: null, zug: 'ich', aiT: 0, log: D.start, vorbei: null, verwirrt: D.timoVerwirrt,
    };
    for (let i = 0; i < 3; i++) { ziehen(d.ich); ziehen(d.er); }
    zugStart(d.ich);
  }
  function zugStart(s) {
    s.maxMana = Math.min(d.cfg.maxMana, s.maxMana + 1); s.mana = s.maxMana; s.heldenkraft = false;
    s.brett.forEach(m => { m.bereit = true; });
    ziehen(s);
  }
  function sagen(t) { d.log = Spiel.text(t); d.logT = 2.5; }

  function ausspielen(s, gegner, idx) {
    const id = s.hand[idx], k = DATA.karten[id];
    if (k.mana > s.mana || s.brett.length >= 4) return false;
    s.mana -= k.mana; s.hand.splice(idx, 1);
    const m = diener(id);
    s.brett.push(m);
    Sound.sfx('karte');
    // Kampfschreie
    if (k.effekt === 'ziehen') ziehen(s);
    if (k.effekt === 'bloodlust') s.brett.forEach(x => { if (x !== m) x.atk++; });
    if (k.effekt === 'flamme') { gegner.brett.forEach(x => { x.hp -= 2; x.treffer = 0.4; }); aufraeumen(); Sound.sfx('rumms'); }
    if (k.spruch) sagen(k.spruch);
    return true;
  }
  function aufraeumen() { [d.ich, d.er].forEach(s => { s.brett = s.brett.filter(m => m.hp > 0); }); pruefeEnde(); }
  function angreifen(s, gegner, m, ziel) {   // ziel = Diener oder 'held'
    m.bereit = false;
    if (ziel === 'held') { gegner.hp -= m.atk; Sound.sfx('aua'); }
    else { ziel.hp -= m.atk; m.hp -= ziel.atk; ziel.treffer = 0.4; m.treffer = 0.4; Sound.sfx('smite'); }
    aufraeumen();
  }
  function ziele(gegner) {
    const spott = gegner.brett.filter(m => m.spott);
    return spott.length ? spott : gegner.brett.concat(['held']);
  }
  function pruefeEnde() {
    if (d.vorbei) return;
    if (d.er.hp <= 0) { d.vorbei = 'sieg'; sagen(d.cfg.sieg); Sound.sfx('fertig'); }
    else if (d.ich.hp <= 0) { d.vorbei = 'niederlage'; sagen(d.cfg.niederlage); Sound.sfx('tod'); Spiel.zaehle('arenaNiederlagen'); }
  }

  function duellUpdate(dt) {
    d.ich.brett.concat(d.er.brett).forEach(m => { m.treffer = Math.max(0, m.treffer - dt); });
    d.logT = Math.max(0, (d.logT || 0) - dt);
    if (d.vorbei) {
      if (Input.pressed('act')) {
        UI.schliessen();
        const dia = d.vorbei === 'sieg' ? d.st.sieg : d.st.niederlage;
        if (d.vorbei === 'sieg') Spiel.setze('duell_' + d.st.duell + '_gewonnen');
        if (dia) Dialog.start(dia);
      }
      return;
    }
    if (d.zug === 'er') return gegnerZug(dt);
    const s = d.ich;
    // Heldenkraft „Face is the place“ (Q)
    if (Input.pressed('ability') && !s.heldenkraft && s.mana >= 2) {
      s.mana -= 2; s.heldenkraft = true; d.er.hp -= 2; Sound.sfx('aua'); sagen(d.cfg.heldenkraftText); pruefeEnde(); return;
    }
    if (d.zone === 'ziel') {
      const z = ziele(d.er);
      if (Input.pressed('left')) d.sel = (d.sel + z.length - 1) % z.length;
      if (Input.pressed('right')) d.sel = (d.sel + 1) % z.length;
      if (Input.pressed('pause') || Input.pressed('down')) { d.zone = 'brett'; d.sel = 0; return; }
      if (Input.pressed('act')) { angreifen(s, d.er, d.angreifer, z[d.sel]); d.zone = 'brett'; d.sel = 0; }
      return;
    }
    const n = d.zone === 'hand' ? s.hand.length + 1 : s.brett.length;   // +1 = „Zug beenden“
    if (Input.pressed('up')) { d.zone = 'brett'; d.sel = 0; }
    if (Input.pressed('down')) { d.zone = 'hand'; d.sel = 0; }
    if (n === 0) return;
    d.sel = Math.min(d.sel, n - 1);
    if (Input.pressed('left')) d.sel = (d.sel + n - 1) % n;
    if (Input.pressed('right')) d.sel = (d.sel + 1) % n;
    if (!Input.pressed('act')) return;
    if (d.zone === 'hand') {
      if (d.sel === s.hand.length) { d.zug = 'er'; d.aiT = 0.8; zugStart(d.er); sagen(d.cfg.gegnerZug); return; }
      if (!ausspielen(s, d.er, d.sel)) { Sound.sfx('daneben'); sagen(s.brett.length >= 4 ? 'Das Brett ist voll.' : 'Nicht genug Mana.'); }
    } else {
      const m = s.brett[d.sel];
      if (m && m.bereit && m.atk > 0) { d.angreifer = m; d.zone = 'ziel'; d.sel = 0; }
      else { Sound.sfx('daneben'); sagen('Dieser Diener kann gerade nicht angreifen.'); }
    }
  }

  // Timo spielt … eigenwillig
  function gegnerZug(dt) {
    d.aiT -= dt;
    if (d.aiT > 0) return;
    d.aiT = 0.8;
    const s = d.er, C = d.cfg;
    if (Math.random() < d.verwirrt) { sagen(C.timoSprueche[Math.floor(Math.random() * C.timoSprueche.length)]); d.aiT = 1.2; d.verwirrt *= 0.5; return; }
    const spielbar = s.hand.map((id, i) => [id, i]).filter(([id]) => DATA.karten[id].mana <= s.mana);
    if (spielbar.length && s.brett.length < 4) {
      const [id, i] = spielbar[Math.floor(Math.random() * spielbar.length)];
      ausspielen(s, d.ich, i); sagen('Timo spielt ' + DATA.karten[id].name + '. ' + (DATA.karten[id].spruch || '')); return;
    }
    const m = s.brett.find(x => x.bereit && x.atk > 0);
    if (m) {
      const z = ziele(d.ich), ziel = z[Math.floor(Math.random() * z.length)];
      angreifen(s, d.ich, m, ziel);
      sagen(ziel === 'held' ? 'Timo greift dein Gesicht an. „Ist das Face?“' : 'Timo greift ' + DATA.karten[ziel.id].name + ' an.');
      return;
    }
    d.verwirrt = C.timoVerwirrt;
    d.zug = 'ich'; zugStart(d.ich); sagen(C.deinZug);
  }

  function duellMal() {
    const h = UI.h, M = h.M, S = h.S, s = d.ich, e = d.er;
    M.fillStyle = 'rgba(40,24,12,.96)'; M.fillRect(h.X(0), h.Y(0), 384 * S, 208 * S);
    M.fillStyle = 'rgba(90,60,30,.6)'; M.fillRect(h.X(0), h.Y(28), 384 * S, 120 * S);     // Tisch
    const zielListe = d.zone === 'ziel' ? ziele(e) : [];
    // Helden-Panels (Name, Leben, Mana)
    const held = (y, name, hp, seite, ziel) => {
      h.panel(6, y, 74, 26, ziel ? '#ffffff' : h.GOLD, ziel ? 'rgba(120,30,30,.95)' : 'rgba(30,20,40,.95)');
      h.text(name, 12, y + 3, 6, h.GOLD);
      h.text('♥ ' + hp, 12, y + 12, 6, '#ff8a8a');
      h.text('◆ ' + seite.mana + '/' + seite.maxMana, 44, y + 12, 6, '#7ab4ff');
    };
    held(4, d.cfg.gegnerName, e.hp, e, zielListe[d.sel] === 'held');
    held(176, Spiel.figurDef().name, s.hp, s, false);
    h.text('[Q] Face is the place (2 Mana)', 378, 5, 5, s.heldenkraft ? '#666' : '#ffd27a', 'right', false);
    h.text('Timo: ' + e.hand.length + ' Karten auf der Hand', 378, 13, 5, '#9aa4c8', 'right', false);
    // Bretter
    const B = 34, BH = B * 1.4, ABST = 40;
    const brett = (liste, y, istIch) => liste.forEach((m, i) => {
      const x = 200 - liste.length * ABST / 2 + i * ABST;
      const mark = istIch ? (d.zone === 'brett' && d.sel === i) : (zielListe[d.sel] === m);
      if (m.spott) { M.fillStyle = 'rgba(200,200,220,.45)'; M.fillRect(h.X(x - 2), h.Y(y - 2), (B + 4) * S, (BH + 4) * S); }
      malKarte(DATA.karten[m.id], x, y, B, { atk: m.atk, hp: m.hp, markiert: mark, golden: m.id === 'sockgoth' });
      if (m.treffer > 0) { M.fillStyle = 'rgba(255,60,60,.4)'; M.fillRect(h.X(x), h.Y(y), B * S, BH * S); }
      if (istIch && m.bereit && d.zug === 'ich') h.text('●', x + B / 2, y + BH + 1, 4, '#7aff7a', 'center', false);
    });
    brett(e.brett, 30, false);
    brett(s.brett, 98, true);
    // Log zwischen den Brettern
    h.panel(92, 81, 216, 13, '#8a6a4a', 'rgba(20,12,8,.9)');
    // Ohne frische Meldung: Kartentext der markierten Karte zeigen
    let info = d.log || '';
    if (!d.logT && d.zug === 'ich' && !d.vorbei) {
      const id = d.zone === 'hand' ? s.hand[d.sel] : d.zone === 'brett' ? (s.brett[d.sel] || {}).id : null;
      if (id) { const k = DATA.karten[id]; info = k.name + ' (' + k.mana + ' Mana): ' + k.text; }
      else if (d.zone === 'hand' && d.sel === s.hand.length) info = 'Zug beenden – dann ist Timo dran.';
    }
    h.text(info, 200, 84, 5.3, '#ffe8c8', 'center', false);
    // Hand
    s.hand.forEach((id, i) => {
      const x = 92 + i * 38, mark = d.zone === 'hand' && d.sel === i;
      const spielbar = DATA.karten[id].mana <= s.mana && d.zug === 'ich';
      malKarte(DATA.karten[id], x, 156 - (mark ? 6 : 0), B, { markiert: mark, golden: id === 'sockgoth' });
      if (!spielbar) { M.fillStyle = 'rgba(0,0,0,.35)'; M.fillRect(h.X(x), h.Y(156 - (mark ? 6 : 0)), B * S, BH * S); }
    });
    const endX = 92 + s.hand.length * 38;
    h.panel(endX, 164, 44, 22, d.zone === 'hand' && d.sel === s.hand.length ? '#ffffff' : '#7aff7a', 'rgba(20,60,30,.95)');
    h.text('Zug', endX + 22, 167, 5.5, '#ffffff', 'center', false); h.text('beenden', endX + 22, 175, 5.5, '#ffffff', 'center', false);
    if (d.vorbei) {
      M.fillStyle = 'rgba(0,0,0,.6)'; M.fillRect(h.X(0), h.Y(0), 384 * S, 208 * S);
      h.text(d.vorbei === 'sieg' ? 'SIEG!' : 'NIEDERLAGE', 192, 70, 20, d.vorbei === 'sieg' ? h.GOLD : '#ff6a6a', 'center');
      h.text(d.log, 192, 100, 6.5, '#ffffff', 'center');
      h.text('E: weiter', 192, 120, 6, 'rgba(255,255,255,.7)', 'center');
    } else if (d.zug === 'ich') {
      h.text(d.zone === 'ziel' ? 'A/D Ziel wählen · E angreifen · S abbrechen' : 'W Brett · S Hand · A/D wählen · E spielen/angreifen', 200, 21, 4.8, 'rgba(255,255,255,.6)', 'center', false);
    }
  }
  UI.registriere('duell', { start: duellStart, update: duellUpdate, mal: duellMal });

  // Für Tests: aktuelles Duell
  window.KartenDuell = { get d() { return d; }, get pk() { return pk; } };
})();
