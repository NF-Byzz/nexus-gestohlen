// =====================================================================
//  KARTEN – Pack-Opening, Sammlung und Kartenduell (Kapitel 3, Kamin-Taverne)
//  Karten, Packs, Ereignisse und Decks stehen in data/kapitel3/karten.js
//  Gespeichert wird in Spiel.stats: sammlung { id: { n, g } }, staub, packs, packsNach
// =====================================================================
(() => {
  const SELTEN_FARBE = { gewoehnlich: '#b8b8c4', selten: '#4a9aff', episch: '#b45aff', legendaer: '#ff9a2a' };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const K = id => DATA.karten[id];
  const jetzt = () => performance.now() / 1000;
  const fuell = (x, y, w, hh, c) => { const h = UI.h; h.M.fillStyle = c; h.M.fillRect(h.X(x), h.Y(y), w * h.S, hh * h.S); };

  // ---------- Kartenbild (Porträt) ----------
  function malPortraet(k, x, y, b, hoch) {
    const h = UI.h;
    if (Monster.gibt(k.bild)) { const im = Monster.bild(k.bild), f = Math.min(b / 24, hoch / 20); h.bild(im, 0, 0, 24, 20, x + (b - 24 * f) / 2, y + (hoch - 20 * f), 24 * f, 20 * f); return; }
    const def = DATA.figuren[k.bild] || DATA.npcs[k.bild]; if (!def) return;
    const sy = def.vorlage === 'minion' ? 3 : 1, f = Math.min(b / 18, hoch / 14);
    h.bild(Sprites.figur(k.bild, def).idle.r, 0, sy, 18, 14, x + (b - 18 * f) / 2, y + hoch - 14 * f, 18 * f, 14 * f);
  }

  // Zeichnet eine Karte (x/y/b in Spiel-Pixeln, Höhe = b * 1.4). opt.drehung 0..1 = Umdreh-Animation
  function malKarte(k, x, y, b, opt = {}) {
    const h = UI.h, hoehe = b * 1.4, zeit = jetzt();
    if (opt.drehung != null && opt.drehung < 1) { const w = Math.abs(Math.cos(opt.drehung * Math.PI)); if (opt.drehung < 0.5) opt = Object.assign({}, opt, { verdeckt: true }); const nb = Math.max(2, b * w); if (nb < b * 0.75) { h.panel(x + (b - nb) / 2, y, nb, hoehe, '#ffffff', opt.verdeckt ? '#2a1a4a' : '#4a3a5a'); return; } }
    if (opt.verdeckt) {
      const c = SELTEN_FARBE[k.seltenheit || 'gewoehnlich'];
      if (opt.markiert) { h.M.globalAlpha = 0.35 + 0.2 * Math.sin(zeit * 7); fuell(x - 3, y - 3, b + 6, hoehe + 6, c); h.M.globalAlpha = 1; }   // Seltenheit schimmert durch
      h.panel(x, y, b, hoehe, opt.markiert ? '#ffffff' : '#8a6ac8', '#2a1a4a');
      for (let i = 0; i < 9; i++) { const w = i * 0.7 + zeit * 1.5, q = b * 0.03 * i; fuell(x + b / 2 + Math.cos(w) * q - 1, y + hoehe / 2 + Math.sin(w) * q - 1, 2.4, 2.4, i % 2 ? '#7ad8ff' : '#c89aff'); }
      return;
    }
    const rahmen = opt.golden ? '#ffd24a' : SELTEN_FARBE[k.seltenheit || 'gewoehnlich'];
    if (k.spott && opt.brett) { fuell(x - 3, y + 2, b + 6, hoehe - 4, 'rgba(170,176,200,.75)'); fuell(x + 3, y - 3, b - 6, hoehe + 6, 'rgba(170,176,200,.75)'); }
    h.panel(x, y, b, hoehe, opt.markiert ? '#ffffff' : rahmen, opt.golden ? '#4a3a10' : '#2a2030');
    fuell(x + 2, y + 2, b - 4, b * 0.66, opt.golden ? '#6a5418' : '#3a3450');
    malPortraet(k, x + 3, y + 3, b - 6, b * 0.64);
    if (k.seltenheit === 'legendaer') { fuell(x + b * 0.2, y - 2, b * 0.6, 2, rahmen); fuell(x + b * 0.4, y - 4, b * 0.2, 2, rahmen); }
    if (opt.golden) { const gx = (zeit * 40) % (b + 30) - 10; if (gx > 0 && gx < b - 4) fuell(x + gx, y, 4, hoehe, 'rgba(255,240,170,0.4)'); }
    const gr = Math.max(3.6, b * 0.1);
    const name = h.umbrechen(k.name, b - 4, gr);
    name.slice(0, 2).forEach((z, i) => h.text(z, x + b / 2, y + b * 0.7 + i * gr, gr, '#ffffff', 'center', false));
    if (b >= 50) h.umbrechen(k.text || '', b - 6, gr * 0.85).slice(0, 4).forEach((z, i) => h.text(z, x + b / 2, y + b * 0.76 + Math.min(2, name.length) * gr + i * gr * 0.95, gr * 0.82, '#d8d0f0', 'center', false));
    const kreis = (cx, cy, wert, farbe, txt = '#ffffff') => { h.panel(cx - gr * 0.9, cy - gr * 0.9, gr * 1.8, gr * 1.8, '#150d1c', farbe); h.text(String(wert), cx, cy - gr * 0.55, gr, txt, 'center', false); };
    if (!opt.brett) kreis(x + gr, y + gr, opt.mana != null ? opt.mana : k.mana, '#2a5ac8', opt.mana != null && opt.mana < k.mana ? '#9aff9a' : '#ffffff');
    const a = opt.atk != null ? opt.atk : k.atk, l = opt.hp != null ? opt.hp : k.hp;
    kreis(x + gr, y + hoehe - gr, a, '#c8a02a', a > k.atk ? '#9aff9a' : '#ffffff');
    kreis(x + b - gr, y + hoehe - gr, l, '#c83a3a', l < k.hp ? '#ffd0a0' : '#ffffff');
  }

  // Auswahl-Markierung: dicker, pulsierender Rahmen mit Ecken und hüpfendem Zeiger darüber
  function auswahl(x, y, b, hh, farbe = '#ffd24a', oben = true) {
    const z = jetzt(), p = 2 + Math.sin(z * 7) * 0.7, F = (X, Y, B2, H2, c) => fuell(X, Y, B2, H2, c);
    const ring = (r, d, c) => { F(x - r, y - r, b + r * 2, d, c); F(x - r, y + hh + r - d, b + r * 2, d, c); F(x - r, y - r, d, hh + r * 2, c); F(x + b + r - d, y - r, d, hh + r * 2, c); };
    ring(p + 1.6, 1.6, '#120a18'); ring(p, 2, farbe);
    for (const [cx, cy, sx, sy] of [[x - p, y - p, 1, 1], [x + b + p, y - p, -1, 1], [x - p, y + hh + p, 1, -1], [x + b + p, y + hh + p, -1, -1]]) { F(sx > 0 ? cx - 1 : cx - 6, sy > 0 ? cy - 1 : cy - 1.5, 7, 2.5, '#ffffff'); F(sx > 0 ? cx - 1 : cx - 1.5, sy > 0 ? cy - 1 : cy - 6, 2.5, 7, '#ffffff'); }
    const mx = x + b / 2, my = (oben ? y - p - 12 : y + hh + p + 12) + Math.abs(Math.sin(z * 5)) * (oben ? -3 : 3);
    for (const [r, c] of [[1.6, '#120a18'], [0, farbe]]) for (let i = 0; i < 7; i++) { const w = 13 - i * 2 + r * 2; F(mx - w / 2, oben ? my + i * 1.3 - r : my - i * 1.3 - r, w, 1.4 + r * 2, c); }
  }

  // =================================================================
  //  SAMMLUNG
  // =================================================================
  const st = () => { const s = Spiel.stats; s.sammlung = s.sammlung || {}; s.staub = s.staub || 0; return s; };
  const packbar = () => Object.keys(DATA.karten).filter(id => !K(id).token);
  const besitzt = id => !!st().sammlung[id];
  function einsammeln(id, golden) {
    const s = st(), e = s.sammlung[id] = s.sammlung[id] || { n: 0, g: 0 };
    const max = K(id).seltenheit === 'legendaer' ? 1 : 2, neu = e.n === 0;
    if (golden && !e.g) { e.g = 1; e.n++; return { neu, staub: 0 }; }
    if (e.n >= max) { const w = DATA.packs.taverne.staub[K(id).seltenheit] * (golden ? 4 : 1); s.staub += w; return { neu: false, staub: w }; }
    e.n++; return { neu, staub: 0 };
  }

  // =================================================================
  //  PACK-OPENING
  // =================================================================
  let pk = null;
  const P = () => DATA.packs.taverne;
  function packStart(arg) {
    const s = st(); s.packsNach = s.packsNach || 0;
    pk = { phase: 'zu', t: 0, ladung: 0, karten: [], offen: [], offenT: [], sel: 0, danach: arg && arg.danach, msg: Spiel.flag('sockgoth_gezogen') ? 'Nur noch eins. Wirklich. Nur noch eins.' : P().start, funken: [], ereignis: null, kopf: 0, album: false, seite: 0 };
    neuesPack();
  }
  function zufallsKarte() {
    const c = P().chancen, w = Math.random(); let sel = w < c.legendaer ? 'legendaer' : w < c.legendaer + c.episch ? 'episch' : w < c.legendaer + c.episch + c.selten ? 'selten' : 'gewoehnlich';
    return { id: rnd(packbar().filter(id => K(id).seltenheit === sel)), golden: Math.random() < P().goldChance };
  }
  function neuesPack() {
    const s = st(), hat = Spiel.flag('sockgoth_gezogen');
    Object.assign(pk, { phase: 'zu', t: 0, ladung: 0, sel: 0, offen: [false, false, false, false, false], offenT: [0, 0, 0, 0, 0], ereignis: null, ausgewertet: false, fress: 0, rad: null });
    pk.nr = (s.packs || 0) + 1;
    pk.karten = Array.from({ length: 5 }, zufallsKarte);
    if (!hat) { if (pk.nr >= P().goldenImPack) pk.karten[4] = { id: P().legendaer, golden: true }; else pk.karten.forEach(k => { if (k.id === P().legendaer) k.id = 'schleimi' in DATA.karten ? 'ruelpser' : k.id; }); return; }
    const n = s.packsNach + 1;
    let e = P().ereignisse[n] || (n > 12 && Math.random() < P().zufallChance ? rnd(P().zufall) : null);
    if (!e && Math.random() < P().gottChance) e = 'gott';
    pk.ereignis = e;
    const setz = liste => { pk.karten = liste.map(x => typeof x === 'string' ? { id: x, golden: false } : x); };
    if (e === 'murloc') setz(['raider', 'rufer', 'raider', { id: 'rufer', golden: true }, 'raider']);
    if (e === 'huhn') setz(['huhn', 'huhn', { id: 'huhn', golden: true }, 'huhn', 'huhn']);
    if (e === 'kripp') setz(['wisp', 'wisp', 'wisp', 'wisp', 'wisp']);
    if (e === 'yogg') pk.karten[4] = { id: 'yogg', golden: false };
    if (e === 'zweiter') pk.karten[4] = { id: 'soggoth', golden: true };
    if (e === 'cthun') pk.karten[4] = { id: 'cthun', golden: true };
    if (e === 'gott') {   // fünf verschiedene goldene Legendarys, fehlende zuerst
      const l = packbar().filter(id => K(id).seltenheit === 'legendaer' && !['felix', 'soggoth', 'cthun', 'yogg'].includes(id)).sort((a, b) => (besitzt(a) - besitzt(b)) || Math.random() - 0.5);
      setz(l.slice(0, 5).map(id => ({ id, golden: true })));
    }
  }
  function funken(x, y, n, farben, v = 90) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.3, q = v * (0.3 + Math.random()); pk.funken.push({ x, y, vx: Math.cos(w) * q, vy: Math.sin(w) * q - 20, t: 0, d: 0.6 + Math.random() * 0.8, c: rnd(farben) }); } }
  function aufdecken(i) {
    if (pk.offen[i]) return;
    const k = pk.karten[i], kd = K(k.id), x = 52 + i * 70;
    pk.offen[i] = true; pk.offenT[i] = 0;
    k.info = einsammeln(k.id, k.golden);
    if (kd.seltenheit === 'legendaer') { Sound.sfx('legendaer'); UI.wackeln(9); pk.blitz = 0.5; funken(x, 74, 50, ['#ffd24a', '#ff9a2a', '#ffffff']); pk.msg = k.id === 'soggoth' && !Spiel.flag('sockgoth_gezogen') ? P().legendaerText : rnd(P().gut); if (kd.spruch) pk.zwischenruf = { t: 2.2, text: kd.spruch }; }
    else if (k.golden) { Sound.sfx('fertig'); funken(x, 74, 20, ['#ffd24a', '#fff0b0']); pk.msg = P().goldText; }
    else { Sound.sfx('karte'); if (kd.seltenheit === 'episch') { funken(x, 74, 14, ['#b45aff', '#e0b0ff']); Sound.sfx('item'); } }
    if (kd.murloc) Sound.sfx('murloc');
    if (k.id === 'soggoth') Spiel.setze('sockgoth_gezogen');
  }
  function auswerten() {   // alle fünf offen: Ereignis auslösen
    pk.ausgewertet = true; pk.t = 0;
    const s = st(), e = pk.ereignis, E = P().ereignisText;
    Spiel.zaehle('packs'); if (pk.zaehlt) s.packsNach++;
    if (e) { Spiel.zaehle('packEreignisse'); pk.msg = E[e] || pk.msg; }
    else if (!pk.karten.some(k => K(k.id).seltenheit === 'legendaer' || k.golden)) pk.msg = rnd(P().schlecht);
    if (e === 'frisst') { pk.fress = 0.01; pk.opfer = Math.floor(Math.random() * 5); s.staub += 400; Sound.sfx('fluestern'); }
    if (e === 'murloc') { Sound.sfx('murloc'); UI.wackeln(8); }
    if (e === 'augen') Sound.sfx('fluestern');
    if (e === 'gott') { Spiel.setze('godpack'); Sound.sfx('chor'); Sound.sfx('knall'); UI.wackeln(16); funken(192, 90, 160, ['#ffd24a', '#ffffff', '#ff9a2a', '#9ae8ff'], 170); Welt.effektBei('spieler', 'konfetti'); UI.toast('GOD PACK!', '#ffd24a'); }
    if (e === 'zweiter') Sound.sfx('chor');
    if (e === 'yogg') { pk.rad = { t: 0, wahl: rnd(Object.keys(P().yoggText)) }; Sound.sfx('fluestern'); }
    if (e === 'absturz') { s.staub += 66062; pk.absturz = 4.5; Sound.sfx('daneben'); }
    if (e === 'cthun') { Sound.sfx('fluestern'); UI.wackeln(14); }
    if (['soggoth', 'yogg', 'cthun'].every(besitzt) && !Spiel.flag('goetter_wach')) { Spiel.setze('goetter_wach'); UI.toast('Unter der Taverne regt sich etwas ... (Rede mit Krippenparian)', '#b8ff9a'); }
    const n = packbar().filter(besitzt).length, alle = packbar().length;
    if (n === alle && !Spiel.flag('sammlung_voll')) { Spiel.setze('sammlung_voll'); UI.toast('SAMMLUNG KOMPLETT! ' + alle + '/' + alle, '#ffd24a'); Sound.sfx('fertig'); }
    Spiel.speichern();
  }
  function herstellen() {
    const s = st(), fehlt = packbar().filter(id => K(id).seltenheit === 'legendaer' && !besitzt(id) && id !== 'cthun' && id !== P().legendaer);
    if (!Spiel.flag('sockgoth_gezogen')) { pk.msg = 'Erst den goldenen Soggoth finden!'; return Sound.sfx('daneben'); }
    if (s.staub < P().herstellen) { pk.msg = 'Eine Legendary kostet ' + P().herstellen + ' Staub. Du hast ' + s.staub + '.'; return Sound.sfx('daneben'); }
    if (!fehlt.length) { pk.msg = 'Dir fehlt nichts mehr, was man herstellen kann. Krippenparian schaut weg.'; return Sound.sfx('daneben'); }
    const id = rnd(fehlt); s.staub -= P().herstellen; einsammeln(id, false);
    Sound.sfx('legendaer'); funken(192, 90, 90, ['#9ac8ff', '#ffffff', '#ffd24a'], 130); pk.msg = 'HERGESTELLT: ' + K(id).name + '! Sofort in deinem Deck.'; Spiel.speichern();
  }
  function packUpdate(dt) {
    pk.t += dt; pk.kopf = Math.max(0, pk.kopf - dt); pk.blitz = Math.max(0, (pk.blitz || 0) - dt);
    if (pk.zwischenruf && (pk.zwischenruf.t -= dt) <= 0) pk.zwischenruf = null;
    for (let i = pk.funken.length - 1; i >= 0; i--) { const f = pk.funken[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 90 * dt; if (f.t > f.d) pk.funken.splice(i, 1); }
    pk.offen.forEach((o, i) => { if (o) pk.offenT[i] += dt; });
    if (pk.absturz > 0) { pk.absturz -= dt; if (pk.absturz <= 0) { pk.absturz = 0; pk.msg = 'Krippenparian: „Bei mir ist damals auch alles eingefroren. Willkommen im Club.“ +66.062 Staub!'; } return; }   // „eingefroren“
    if (pk.album) {
      const n = Math.ceil(packbar().length / 12);
      if (Input.pressed('left') || Input.pressed('right')) { pk.seite = (pk.seite + (Input.pressed('right') ? 1 : n - 1)) % n; Sound.sfx('klick'); }
      if (Input.pressed('ability') || Input.pressed('pause') || Input.pressed('act')) pk.album = false;
      return;
    }
    if (pk.rad) {   // Yoggs Rad
      const alt = Math.floor(pk.rad.t * 8); pk.rad.t += dt;
      if (pk.rad.t < 2 && Math.floor(pk.rad.t * 8) !== alt) Sound.sfx('klick');
      if (pk.rad.t >= 2 && !pk.rad.fertig) {
        pk.rad.fertig = true; const w = pk.rad.wahl; pk.msg = P().yoggText[w]; Sound.sfx('knall'); UI.wackeln(10); funken(192, 90, 60, ['#c86aff', '#ffd24a', '#8aff9a']);
        if (w === 'kopf') pk.kopf = 7;
        if (w === 'staub') st().staub += 777;
        if (w === 'huhn') pk.karten.forEach(k => { k.id = 'huhn'; });
        if (w === 'selbst') pk.karten[4] = { id: 'wisp', golden: false };
        if (w === 'karte') { const l = rnd(packbar().filter(id => K(id).seltenheit === 'legendaer' && id !== 'cthun')); pk.karten[4] = { id: l, golden: true }; einsammeln(l, true); }
      }
      if (pk.rad.t > 2.6) pk.rad = null;
      return;
    }
    if (pk.fress > 0 && pk.fress < 1) { pk.fress = Math.min(1, pk.fress + dt / 1.6); return; }
    if (Input.pressed('pause')) { UI.schliessen(); if (Spiel.flag('sockgoth_gezogen') && pk.danach) Dialog.start(pk.danach); return; }
    if (Input.pressed('ability')) { pk.album = true; Sound.sfx('karte'); return; }
    if (Input.pressed('ult')) return herstellen();
    if (pk.phase === 'zu') {   // E halten: Pack zittert und platzt
      if (Input.held('act') || Input.pressed('act')) { pk.ladung += dt / 0.55; if (Math.random() < 0.3) funken(192 + Math.random() * 40 - 20, 90, 1, ['#7ad8ff', '#c89aff'], 60); }
      else pk.ladung = Math.max(0, pk.ladung - dt * 2);
      if (pk.ladung >= 1) { pk.phase = 'karten'; pk.t = 0; pk.zaehlt = Spiel.flag('sockgoth_gezogen'); Sound.sfx('knall'); UI.wackeln(7); funken(192, 90, 70, pk.ereignis === 'gott' ? ['#ffd24a', '#ffffff'] : ['#7ad8ff', '#c89aff', '#ffffff'], 140); }
      return;
    }
    if (pk.t < 0.35 && !pk.ausgewertet) return;
    if (Input.pressed('left')) pk.sel = (pk.sel + 4) % 5;
    if (Input.pressed('right')) pk.sel = (pk.sel + 1) % 5;
    if (Input.pressed('bauen')) for (let i = 0; i < 5; i++) aufdecken(i);
    if (pk.ausgewertet && pk.t < 0.4) return;
    if (Input.pressed('act')) {
      if (pk.ausgewertet) { neuesPack(); return; }
      if (pk.offen[pk.sel]) pk.sel = Math.max(0, pk.offen.indexOf(false));
      aufdecken(pk.sel);
    }
    if (!pk.ausgewertet && pk.offen.every(o => o) && Math.min(...pk.offenT) > 0.3) auswerten();
  }
  function malPackHuelle(x, y, gott) {
    const h = UI.h, z = pk.ladung, t = jetzt(), w = z > 0 ? (Math.random() - 0.5) * z * 7 : Math.sin(t * 2) * 1.5; x += w; y += z ? (Math.random() - 0.5) * z * 5 : Math.cos(t * 1.7) * 2;
    h.M.globalAlpha = 0.25 + z * 0.5; for (let i = 0; i < 10; i++) { const q = i / 10 * 6.28 + t; fuell(x + Math.cos(q) * (38 + z * 16) - 2, y + Math.sin(q) * (50 + z * 14) - 2, 4, 4, gott ? '#ffd24a' : '#7ad8ff'); } h.M.globalAlpha = 1;
    h.panel(x - 30, y - 42, 60, 84, gott ? '#ffd24a' : '#c8a05a', gott ? '#6a4a10' : '#23407a'); fuell(x - 30, y - 42, 60, 9, gott ? '#ffe68a' : '#8a5a2a'); fuell(x - 30, y + 33, 60, 9, gott ? '#ffe68a' : '#8a5a2a');
    for (let i = 0; i < 34; i++) { const q = i * 0.36 + t * 1.2, d = i * 0.6; fuell(x + Math.cos(q) * d - 1.5, y + Math.sin(q) * d - 1.5, 3, 3, i % 3 ? (gott ? '#fff0b0' : '#6ac8ff') : '#ffffff'); }
    if (z > 0) for (let i = 0; i < 6; i++) if (z > i / 7) fuell(x - 20 + i * 8, y - 38 + (i % 2) * 9, 2, 18 * z, '#ffffff');
  }
  function packMal() {
    const h = UI.h, M = h.M, zeit = jetzt(), s = st();
    fuell(0, 0, 384, 208, 'rgba(14,8,24,.93)');
    if (pk.album) return malAlbum();
    M.save();
    if (pk.kopf > 0) { M.translate(h.X(192), h.Y(104)); M.rotate(Math.PI); M.translate(-h.X(192), -h.Y(104)); }
    // Tisch der Taverne, Zuschauer am Rand reagieren
    fuell(0, 150, 384, 58, '#4a2e1a'); fuell(0, 150, 384, 2, '#8a5c34');
    if (['augen', 'cthun', 'frisst'].includes(pk.ereignis) && (pk.phase !== 'zu' || pk.ladung > 0.2)) for (let i = 0; i < 7; i++) { const x = 24 + i * 56, y = 22 + (i * 37) % 100, auf = Math.sin(zeit * 0.9 + i * 1.7) > -0.5; if (auf) { fuell(x - 8, y, 16, 7, 'rgba(255,200,60,.55)'); fuell(x - 1 + Math.sin(zeit + i) * 3, y, 3, 7, '#1a0510'); } }
    if (pk.ereignis === 'gott' && pk.phase !== 'zu') { M.globalAlpha = 0.2; for (let i = 0; i < 12; i++) { const w = i / 12 * 6.28 + zeit * 0.5; M.fillStyle = i % 2 ? '#ffd24a' : '#ffffff'; M.beginPath(); M.moveTo(h.X(192), h.Y(90)); M.lineTo(h.X(192 + Math.cos(w) * 260), h.Y(90 + Math.sin(w) * 260)); M.lineTo(h.X(192 + Math.cos(w + 0.22) * 260), h.Y(90 + Math.sin(w + 0.22) * 260)); M.fill(); } M.globalAlpha = 1; }
    if (pk.ereignis === 'murloc' && pk.ausgewertet) for (let i = 0; i < 12; i++) { const y = ((zeit * 70 + i * 53) % 240) - 20; h.bild(Monster.bild(i % 2 ? 'raider' : 'rufer'), 0, 0, 24, 20, (i * 71) % 370, y, 18, 15); }
    ['krippenparian', 'timo', 'gastwirt', 'trumpfhs'].forEach((id, i) => { const jub = pk.ausgewertet && ((pk.ereignis && pk.ereignis !== 'kripp') || pk.karten.some(k => K(k.id).seltenheit === 'legendaer')); const img = Sprites.figur(id, DATA.npcs[id]).idle[i < 2 ? 'r' : 'l']; h.bild(img, 0, 0, img.width, 17, [6, 30, 330, 354][i], 160 - (jub ? Math.abs(Math.sin(zeit * 9 + i)) * 8 : 0), 24, 24); });
    if (!pk.zwischenruf) h.text('PACK ' + pk.nr, 192, 5, 9, h.GOLD, 'center');
    h.text('Staub ' + s.staub + '   Sammlung ' + packbar().filter(besitzt).length + '/' + packbar().length, 378, 6, 5, '#9ac8ff', 'right', false);
    if (pk.phase === 'zu') malPackHuelle(192, 84, pk.ereignis === 'gott');
    else pk.karten.forEach((k, i) => {
      const flug = Math.min(1, pk.t / 0.35), rein = pk.ausgewertet || pk.offen.some(o => o) ? 1 : flug;
      const x = 192 - 30 + (22 + i * 70 - 162) * rein, y = 32 + (i === pk.sel && !pk.offen[i] ? -4 : 0) + Math.sin(zeit * 2 + i) * 1.5;
      if (pk.ereignis === 'frisst' && pk.ausgewertet && i === pk.opfer && pk.fress > 0.55) return;
      const kd = K(k.id);
      if (pk.offen[i] && (k.golden || kd.seltenheit === 'legendaer')) { M.globalAlpha = 0.3 + 0.15 * Math.sin(zeit * 6); fuell(x - 6, y - 6, 72, 96, k.golden ? '#ffd24a' : '#ff9a2a'); M.globalAlpha = 1; }
      if (i === pk.sel && !pk.offen[i]) auswahl(x, y, 60, 84, '#7ad8ff');
      malKarte(kd, x, y, 60, { verdeckt: !pk.offen[i], golden: k.golden, markiert: i === pk.sel && !pk.offen[i], drehung: pk.offen[i] ? pk.offenT[i] / 0.25 : null });
      if (pk.offen[i] && k.info && pk.offenT[i] > 0.3) { if (k.info.neu) { h.panel(x + 18, y + 84, 24, 9, '#7aff9a', '#1a4a2a'); h.text('NEU', x + 30, y + 86, 4.6, '#9affb0', 'center', false); } else if (k.info.staub) h.text('+' + k.info.staub + ' Staub', x + 30, y + 86, 4.6, '#9ac8ff', 'center', false); }
    });
    if (pk.fress > 0 && pk.fress < 1) {   // Tentakel greift sich eine Karte
      const p = pk.fress, x = 52 + pk.opfer * 70, tief = p < 0.5 ? p * 2 : (1 - p) * 2; for (let i = 0; i < 26; i++) { const y = 208 - i * 6 * tief; fuell(x - 7 + i * 0.2 + Math.sin(zeit * 6 + i * 0.4) * 6, y, 14 - i * 0.35, 7, i % 3 ? '#3a8a5a' : '#5ab87a'); }
      if (p > 0.5) malKarte(K(pk.karten[pk.opfer].id), x - 20, 208 - 156 * tief, 40, {});
    }
    if (pk.rad) { const R = 40, n = 5; for (let i = 0; i < n * 8; i++) { const w = i / (n * 8) * 6.28 + Math.min(pk.rad.t, 2) * (6 - pk.rad.t * 2); for (let q = 1; q < 5; q++) fuell(192 + Math.cos(w) * R * q / 4 - 3, 84 + Math.sin(w) * R * q / 4 - 3, 6, 6, ['#c83a5a', '#ffd24a', '#5ab45a', '#4a8ae8', '#b45aff'][Math.floor(i / 8)]); } h.bild(Monster.bild('yogg'), 0, 0, 24, 20, 168, 62, 48, 40); fuell(190, 36, 4, 9, '#ffffff'); }
    pk.funken.forEach(f => { M.globalAlpha = Math.max(0, 1 - f.t / f.d); fuell(f.x, f.y, 2.5, 2.5, f.c); }); M.globalAlpha = 1;
    if (pk.blitz > 0) fuell(0, 0, 384, 208, `rgba(255,230,160,${pk.blitz})`);
    if (pk.zwischenruf) { const g = 13 + Math.sin(zeit * 20); h.text(pk.zwischenruf.text, 192, 12, h.breite(pk.zwischenruf.text, g) > 360 ? 8 : g, '#ffe68a', 'center'); }
    h.umbrechen(pk.msg || '', 250, 6.5).forEach((z, i) => h.text(z, 192, 158 + i * 9, 6.5, '#ffffff', 'center'));
    const da = Spiel.flag('sockgoth_gezogen');
    const tipp = pk.phase === 'zu' ? 'E halten: aufreißen' : !pk.ausgewertet ? 'A/D wählen · E aufdecken · F alle' : 'E: noch ein Pack!';
    h.text(tipp + ' · Q Sammlung' + (da ? ' · R Legendary herstellen (1600)' : '') + ' · ESC ' + (da ? 'fertig' : 'zurück'), 192, 197, 5, 'rgba(255,255,255,.7)', 'center', false);
    M.restore();
    if (pk.absturz > 0) { fuell(0, 0, 384, 208, 'rgba(230,234,244,.55)'); h.panel(92, 70, 200, 60, '#4a5a7a', '#eef0f6'); fuell(92, 70, 200, 11, '#3a5a9a'); h.text('Kamin-Taverne (Keine Rückmeldung)', 97, 72.5, 5.5, '#ffffff', 'left', false); h.text('Es liegen zu viele Staubkörner auf dem Tisch.', 192, 92, 5.5, '#1a2030', 'center', false); h.text('Bitte warten ... ' + Math.min(99, Math.floor((4.5 - pk.absturz) * 24)) + ' %', 192, 106, 5.5, '#1a2030', 'center', false); }
  }
  function malAlbum() {
    const h = UI.h, alle = packbar(), s = st();
    h.text('SAMMLUNG  ' + alle.filter(besitzt).length + '/' + alle.length, 192, 5, 9, h.GOLD, 'center');
    alle.slice(pk.seite * 12, pk.seite * 12 + 12).forEach((id, i) => {
      const x = 14 + (i % 6) * 61, y = 22 + Math.floor(i / 6) * 84, e = s.sammlung[id];
      if (e) malKarte(K(id), x, y, 52, { golden: !!e.g }); else { h.panel(x, y, 52, 73, '#3a3050', 'rgba(20,14,34,.9)'); h.text('?', x + 26, y + 26, 16, '#4a4068', 'center', false); }
      if (e) h.text('×' + e.n, x + 26, y + 74.5, 4.6, '#c8c0e0', 'center', false);
    });
    h.text('A/D blättern (' + (pk.seite + 1) + '/' + Math.ceil(alle.length / 12) + ') · Q zurück', 192, 197, 5, 'rgba(255,255,255,.7)', 'center', false);
  }
  UI.registriere('packs', { start: packStart, update: packUpdate, mal: packMal });

  // =================================================================
  //  KARTENDUELL
  // =================================================================
  let d = null, uid = 0;
  const mischen = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const PLATZ = 5;
  function seite(deck, hp, mana) { return { hp, max: hp, maxMana: mana - 1, mana: 0, deck: mischen(deck.slice()), hand: [], brett: [], heldenkraft: false, eis: false, tote: [], wackel: 0 }; }
  function ziehen(s) { if (s.deck.length && s.hand.length < 7) s.hand.push(s.deck.pop()); }
  const regel = n => !!d && !!d.regel && d.regel.id === n;
  const kosten = id => regel('billig') ? 1 : K(id).mana;
  function diener(id) {
    const m = dienerRoh(id);
    if (regel('riesen')) { m.atk += 2; m.hp += 2; m.maxHp += 2; }
    if (regel('tausch')) { const a = m.atk; m.atk = m.hp; m.hp = m.maxHp = Math.max(1, a); }
    if (regel('ansturm')) m.bereit = true;
    return m;
  }
  function dienerRoh(id) { const k = K(id); return { nr: ++uid, id, atk: k.atk, hp: k.hp, maxHp: k.hp, spott: !!k.spott, schild: !!k.schild, bereit: !!k.ansturm, eis: 0, treffer: 0, neu: 0.35 }; }
  const gegenueber = s => s === d.ich ? d.er : d.ich;
  const angriff = m => m.atk + (K(m.id).wut && m.hp < m.maxHp ? 5 : 0);

  function duellStart(arg) {
    const D = DATA.duelle[arg.duell], deck = DATA.spielerDeck.slice();
    // Gezogene Legendarys wandern ins Deck (höchstens sechs, die billigsten zuerst; Soggoth immer)
    const l = Object.keys(st().sammlung).filter(id => K(id) && K(id).seltenheit === 'legendaer' && id !== 'felix').sort((a, b) => (b === 'soggoth') - (a === 'soggoth') || K(a).mana - K(b).mana).slice(0, 6);
    deck.push(...l);
    d = { cfg: D, st: arg, ich: seite(deck, D.leben >= 30 ? 30 : D.leben, D.startMana), er: seite(D.gegnerDeck, D.leben, D.startMana), zone: 'hand', sel: 0, angreifer: null, zug: 'ich', runde: 0, aiT: 0, log: D.start, logT: 3, vorbei: null, stoss: null, zahlen: [], funken: [], tote: [], strahl: null, phase2: false, zeit: 0, wut: 0 };
    if (D.chaos) {   // Kartenchaos: jedes Mal eine andere Regel
      const n = Spiel.stats.chaosNr = (Spiel.stats.chaosNr || 0) + 1, R = DATA.chaosRegeln; d.regel = arg.regel ? R.find(x => x.id === arg.regel) : R[(n - 1) % R.length];
      if (regel('timo')) { const alle = packbar(); for (const s of [d.ich, d.er]) s.deck = Array.from({ length: 16 }, () => rnd(alle)); }
    }
    for (let i = 0; i < 3; i++) { ziehen(d.ich); ziehen(d.er); } ziehen(d.er);
    // Pflichtduelle werden nach jeder Niederlage leichter, damit niemand in der Geschichte hängen bleibt
    d.trost = D.trost ? Math.min(3, (Spiel.stats.duellPech || {})[arg.duell] || 0) : 0;
    if (d.trost) { d.ich.hp = d.ich.max += d.trost * 4; d.er.hp = d.er.max -= d.trost * 3; for (let i = 1; i < d.trost; i++) ziehen(d.ich); d.log = D.trost[d.trost - 1]; d.logT = 5; }
    zugStart(d.ich);
    if (window.Regie) Regie.intro({ name: d.regel ? d.regel.name : D.gegnerName, titel: d.regel ? 'Kartenchaos! Heutige Regel:' : arg.duell === 'goetter' ? 'Geheimer Boss' : 'Kartenduell', farbe: D.goetter ? '#b83a6a' : '#c8a05a', bild: D.bild, dauer: d.regel ? 3.4 : 2.3, spruch: d.regel && d.regel.text });
  }
  function zugStart(s) {
    s.maxMana = Math.min(d.cfg.maxMana, s.maxMana + 1); s.mana = s.maxMana; s.heldenkraft = false; s.tote = [];
    s.brett.forEach(m => { m.bereit = true; }); ziehen(s);
    if (s === d.er && d.cfg.value) ziehen(s);
    if (regel('besuch')) { const m = beschwoeren(s, rnd(packbar().filter(id => K(id).mana <= 5))); if (m) m.neu = 0.6; }
    if (s === d.ich) d.runde++;
  }
  function zugEnde(s) {
    const g = gegenueber(s);
    for (const m of s.brett.slice()) {
      const e = K(m.id).zugende; if (!e || m.hp <= 0) continue;
      if (e === 'feuerball') { const z = rnd(g.brett.concat(['held'])); fx(m, z === 'held' ? g : z, '#ff8a2a'); schadenAn(g, z, 8); Sound.sfx('rumms'); UI.wackeln(8); }
      if (e === 'traum' && s.hand.length < 7) { s.hand.push(rnd(packbar().filter(id => K(id).mana >= 4))); sagen('Ysera träumt eine Karte herbei.'); }
      if (e === 'kel') s.tote.filter(id => id !== 'kelthuzad').slice(0, 3).forEach(id => beschwoeren(s, id));
    }
    s.brett.forEach(m => { if (m.eis > 0) m.eis--; });
    aufraeumen();
  }
  function sagen(t) { d.log = Spiel.text(t); d.logT = 2.6; }
  function zahl(z, n, c = '#ff6a6a') { d.zahlen.push({ z, n, c, t: 0 }); }
  function fx(von, zu, c) { d.strahl = { von, zu, c, t: 0 }; }
  function beschwoeren(s, id) {
    if (s.brett.length >= PLATZ) return null;
    const m = diener(id); s.brett.push(m);
    if (K(id).murloc) s.brett.forEach(x => { if (x !== m && x.id === 'rufer') x.atk++; });
    return m;
  }
  // z = Diener oder 'held'
  function schadenAn(s, z, n) {
    if (n <= 0) return;
    if (z === 'held') { s.hp -= n; s.wackel = 0.4; zahl(s, '-' + n); if (n >= 5) UI.wackeln(Math.min(14, n + 2)); return; }
    if (z.schild) { z.schild = false; zahl(z, 'SCHILD', '#ffe68a'); return; }
    z.hp -= n; z.treffer = 0.4; zahl(z, '-' + n);
    if (z.hp > 0 && K(z.id).patron) z.vermehrt = true;
  }
  const YOGG = ['feuer', 'heil', 'ziehen', 'huhn', 'frost', 'tentakel'];
  function schrei(s, m, k) {
    const g = gegenueber(s);
    switch (k.schrei) {
      case 'ziehen': ziehen(s); break;
      case 'bloodlust': s.brett.forEach(x => { if (x !== m) { x.atk++; zahl(x, '+1', '#9aff9a'); } }); break;
      case 'flamme': g.brett.forEach(x => schadenAn(g, x, 2)); Sound.sfx('rumms'); break;
      case 'bots': beschwoeren(s, 'boombot'); beschwoeren(s, 'boombot'); break;
      case 'welpen': beschwoeren(g, 'welpe'); beschwoeren(g, 'welpe'); break;
      case 'cthun': for (let i = 0; i < 6; i++) { const z = rnd(g.brett.filter(x => x.hp > 0).concat(['held'])); schadenAn(g, z, 1); } fx(m, g, '#ffb03a'); Sound.sfx('knall'); UI.wackeln(12); break;
      case 'ende': s.brett = s.brett.filter(x => x === m); d.tote.push(...g.brett.map(x => ({ m: x, t: 0 }))); g.brett = []; s.hand = []; Sound.sfx('knall'); UI.wackeln(18); d.wut = 0.8; break;
      case 'yogg': {
        const was = [];
        for (let i = 0; i < 5; i++) {
          const q = rnd(YOGG), ziel = Math.random() < 0.6 ? g : s;
          if (q === 'feuer') { schadenAn(ziel, rnd(ziel.brett.concat(['held'])), 4); was.push('Feuerball'); }
          if (q === 'heil') { ziel.hp = Math.min(ziel.max, ziel.hp + 5); zahl(ziel, '+5', '#9aff9a'); was.push('Heilung'); }
          if (q === 'ziehen') { ziehen(ziel); ziehen(ziel); was.push('Karten'); }
          if (q === 'huhn' && ziel.brett.length) { const x = rnd(ziel.brett); Object.assign(x, diener('huhn'), { nr: x.nr, bereit: x.bereit }); was.push('Huhn'); }
          if (q === 'frost') { ziel.brett.forEach(x => { x.eis = 1; }); was.push('Frost'); }
          if (q === 'tentakel') { beschwoeren(ziel, 'tentakel'); was.push('Tentakel'); }
        }
        sagen('Yogg zaubert: ' + was.join(', ') + '!'); Sound.sfx('fluestern'); UI.wackeln(12); break;
      }
    }
  }
  function ausspielen(s, idx) {
    const id = s.hand[idx], k = K(id);
    if (kosten(id) > s.mana || s.brett.length >= PLATZ) return false;
    s.mana -= kosten(id); s.hand.splice(idx, 1);
    const m = beschwoeren(s, id); Sound.sfx('karte');
    if (k.mana >= 7) { UI.wackeln(8); Sound.sfx('rumms'); d.wut = 0.4; }
    if (k.spruch) sagen(k.spruch);
    schrei(s, m, k); aufraeumen();
    if (s === d.ich && d.cfg.klagen && k.mana >= 5 && Math.random() < 0.7) UI.toast(d.cfg.gegnerName + ': ' + rnd(d.cfg.klagen), '#ffb4b4');
    return true;
  }
  function aufraeumen() {
    for (let runde = 0; runde < 12; runde++) {   // Todesröcheln können weitere Tode auslösen
      let was = false;
      for (const s of [d.ich, d.er]) {
        const g = gegenueber(s);
        for (const m of s.brett.filter(x => x.vermehrt && x.hp > 0)) { m.vermehrt = false; if (beschwoeren(s, 'kunde')) sagen('„ALLE HIER REIN!“ Noch ein Patron!'); }
        const tot = s.brett.filter(m => m.hp <= 0); if (!tot.length) continue;
        was = true; s.brett = s.brett.filter(m => m.hp > 0);
        for (const m of tot) {
          s.tote.push(m.id); d.tote.push({ m, t: 0 });
          if (regel('huhn') && m.id !== 'huhn') beschwoeren(s, 'huhn');
          switch (K(m.id).tod) {
            case 'ziehen': ziehen(s); break;
            case 'zwei': beschwoeren(s, rnd(packbar().filter(id => K(id).mana === 2 && !DATA.figuren[id]))); break;
            case 'schleim': beschwoeren(s, 'schleimi'); break;
            case 'geheimnis': schadenAn(g, 'held', 2); break;
            case 'bumm': schadenAn(g, rnd(g.brett.concat(['held'])), 1 + Math.floor(Math.random() * 4)); Sound.sfx('rumms'); break;
            case 'klauen': if (g.brett.length && s.brett.length < PLATZ) { const x = rnd(g.brett.filter(y => y.hp > 0)); if (x) { g.brett = g.brett.filter(y => y !== x); x.bereit = false; s.brett.push(x); sagen('Sylvanas nimmt ' + K(x.id).name + ' mit!'); } } break;
          }
        }
      }
      if (!was) break;
    }
    pruefeEnde();
  }
  function angreifen(s, m, ziel) { m.bereit = false; d.stoss = { s, m, ziel, t: 0, dran: false }; }
  function stossTreffer(q) {
    const g = gegenueber(q.s), a = angriff(q.m), gross = a >= 6;
    if (q.ziel === 'held') { schadenAn(g, 'held', a); if (K(q.m.id).frost) g.eis = true; }
    else { const b = angriff(q.ziel); schadenAn(g, q.ziel, a); schadenAn(q.s, q.m, b); if (K(q.m.id).frost) q.ziel.eis = 1; if (K(q.ziel.id).frost) q.m.eis = 1; }
    Sound.sfx(gross ? 'rumms' : q.ziel === 'held' ? 'aua' : 'smite'); if (gross) UI.wackeln(9);
    aufraeumen();
  }
  function ziele(g) { const sp = g.brett.filter(m => m.spott); return sp.length ? sp : g.brett.concat(['held']); }
  function pruefeEnde() {
    if (d.vorbei) return;
    if (d.cfg.goetter && !d.phase2 && d.er.hp > 0 && d.er.hp <= d.er.max / 2) {
      d.phase2 = true; for (let i = 0; i < 2; i++) beschwoeren(d.er, 'tentakel'); d.wut = 1; UI.wackeln(16); Sound.sfx('knall'); Sound.sfx('fluestern'); sagen('DAS AUGE ÖFFNET SICH GANZ. Ab jetzt starrt es dich jede Runde an.');
      if (window.Regie) Regie.phase('DAS AUGE ERWACHT', '#ff5a8a');
    }
    if (d.er.hp <= 0) { d.vorbei = 'sieg'; d.endeT = 0; sagen(d.cfg.sieg); Sound.sfx('fertig'); Sound.sfx('knall'); UI.wackeln(16); for (let i = 0; i < 60; i++) d.funken.push({ x: 44, y: 18, vx: Math.random() * 300 - 60, vy: Math.random() * 200 - 120, t: 0, c: rnd(['#ffd24a', '#ff6a3a', '#ffffff']) }); }
    else if (d.ich.hp <= 0) { d.vorbei = 'niederlage'; d.endeT = 0; sagen(d.cfg.niederlage); Sound.sfx('tod'); Spiel.zaehle('arenaNiederlagen'); }
  }

  // Jeder Sieg bringt Staub, jeder dritte eine goldene Legendary, die dir noch fehlt
  function chaosLohn() {
    Spiel.zaehle('chaosSiege'); st().staub += 400; UI.toast('KARTENCHAOS GEWONNEN! +400 Staub', '#9ac8ff');
    if (Spiel.stats.chaosSiege % 3) return UI.toast('Noch ' + (3 - Spiel.stats.chaosSiege % 3) + ' bis zur goldenen Legendary', '#ffd24a');
    const leg = packbar().filter(id => K(id).seltenheit === 'legendaer'), fehlt = leg.filter(id => !besitzt(id)), id = rnd(fehlt.length ? fehlt : leg);
    einsammeln(id, true); Sound.sfx('legendaer'); UI.toast('GOLDENE LEGENDARY: ' + K(id).name + '!', '#ffd24a');
  }
  function duellUpdate(dt) {
    d.zeit += dt; d.wut = Math.max(0, d.wut - dt); d.logT = Math.max(0, d.logT - dt);
    d.ich.brett.concat(d.er.brett).forEach(m => { m.treffer = Math.max(0, m.treffer - dt); m.neu = Math.max(0, m.neu - dt); });
    [d.ich, d.er].forEach(s => { s.wackel = Math.max(0, s.wackel - dt); });
    for (const [l, max] of [[d.zahlen, 1], [d.tote, 0.5], [d.funken, 1.4]]) for (let i = l.length - 1; i >= 0; i--) { const q = l[i]; q.t += dt; if (q.vx != null) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt; } if (q.t > max) l.splice(i, 1); }
    if (d.strahl && (d.strahl.t += dt) > 0.5) d.strahl = null;
    if (d.vorbei) {
      d.endeT += dt;
      if (d.endeT > 0.8 && Input.pressed('act')) {
        UI.schliessen();
        const sieg = d.vorbei === 'sieg', dia = sieg ? d.st.sieg : d.st.niederlage;
        const pech = Spiel.stats.duellPech = Spiel.stats.duellPech || {}; pech[d.st.duell] = sieg ? 0 : (pech[d.st.duell] || 0) + 1;
        if (sieg) { Spiel.setze('duell_' + d.st.duell + '_gewonnen'); Spiel.zaehle('duellSiege'); }
        if (sieg && d.regel) chaosLohn();
        Spiel.speichern(); if (dia) Dialog.start(dia);
      }
      return;
    }
    if (d.stoss) { const q = d.stoss; q.t += dt; if (q.t > 0.18 && !q.dran) { q.dran = true; stossTreffer(q); } if (q.t > 0.4) d.stoss = null; return; }
    if (d.zug === 'er') return gegnerZug(dt);
    const s = d.ich;
    if (Input.pressed('ability') && !s.heldenkraft && s.mana >= 2) { s.mana -= 2; s.heldenkraft = true; fx(s, d.er, '#ff8a2a'); schadenAn(d.er, 'held', 2); Sound.sfx('aua'); sagen('Feuerstoß! Direkt ins Gesicht.'); pruefeEnde(); return; }
    if (d.zone === 'ziel') {
      const z = ziele(d.er);
      if (Input.pressed('left')) { d.sel = (d.sel + z.length - 1) % z.length; Sound.sfx('klick'); }
      if (Input.pressed('right')) { d.sel = (d.sel + 1) % z.length; Sound.sfx('klick'); }
      if (Input.pressed('pause') || Input.pressed('down')) { d.zone = 'brett'; d.sel = 0; return; }
      if (Input.pressed('act')) { angreifen(s, d.angreifer, z[Math.min(d.sel, z.length - 1)]); d.zone = 'brett'; d.sel = 0; }
      return;
    }
    const n = d.zone === 'hand' ? s.hand.length + 1 : s.brett.length;   // +1 = „Zug beenden“
    if (Input.pressed('up')) { d.zone = 'brett'; d.sel = Math.max(0, s.brett.findIndex(kannAngreifen)); return; }
    if (Input.pressed('down')) { d.zone = 'hand'; d.sel = 0; return; }
    if (n === 0) { d.zone = 'hand'; return; }
    d.sel = Math.min(d.sel, n - 1);
    if (Input.pressed('left')) { d.sel = (d.sel + n - 1) % n; Sound.sfx('klick'); }
    if (Input.pressed('right')) { d.sel = (d.sel + 1) % n; Sound.sfx('klick'); }
    if (!Input.pressed('act')) return;
    if (d.zone === 'hand') {
      if (d.sel === s.hand.length) { zugEnde(s); if (d.vorbei) return; d.zug = 'er'; d.aiT = 0.8; zugStart(d.er); sagen(d.cfg.gegnerZug); return; }
      if (ausspielen(s, d.sel)) { if (s.hand.length) d.sel = Math.min(d.sel, s.hand.length - 1); }   // nie versehentlich auf „Zug beenden“ rutschen
      else { Sound.sfx('daneben'); sagen(s.brett.length >= PLATZ ? 'Das Brett ist voll.' : 'Nicht genug Mana.'); }
    } else {
      const m = s.brett[d.sel];
      if (m && kannAngreifen(m)) { d.angreifer = m; d.zone = 'ziel'; d.sel = 0; }
      else { Sound.sfx('daneben'); sagen(m && m.eis ? 'Eingefroren!' : m && K(m.id).nie ? 'Der greift nie an. Der wartet aufs Zugende.' : 'Dieser Diener kann gerade nicht angreifen.'); }
    }
  }
  const kannAngreifen = m => m.bereit && !m.eis && !K(m.id).nie && angriff(m) > 0;

  // Gegner: cfg.klug 0 = zufällig (Timo) … 1 = tauscht sinnvoll
  function gegnerZug(dt) {
    d.aiT -= dt; if (d.aiT > 0) return;
    d.aiT = 0.75;
    const s = d.er, C = d.cfg, w = C.gegnerName, klug = Math.random() < C.klug;
    if (C.verwirrt && !d.gefragt && Math.random() < C.verwirrt) { d.gefragt = true; sagen(w + ': ' + rnd(C.sprueche)); d.aiT = 1.3; return; }
    if (d.phase2 && !d.starrt) { d.starrt = true; fx(s, d.ich, '#ff5a8a'); const z = rnd(d.ich.brett.concat(['held'])); schadenAn(d.ich, z, 3); Sound.sfx('smite'); sagen('Das Auge starrt ' + (z === 'held' ? 'dich' : K(z.id).name) + ' an. 3 Schaden.'); d.aiT = 1; aufraeumen(); return; }
    const spielbar = s.hand.map((id, i) => [id, i]).filter(([id]) => kosten(id) <= s.mana && !(id === 'todesschwinge' && s.brett.length >= d.ich.brett.length));
    if (spielbar.length && s.brett.length < PLATZ) {
      const [id, i] = klug ? spielbar.sort((a, b) => K(b[0]).mana - K(a[0]).mana)[0] : rnd(spielbar);
      sagen(w + ' spielt ' + K(id).name + '. ' + (K(id).spruch || '')); ausspielen(s, i); return;
    }
    const m = s.brett.find(kannAngreifen);
    if (m) {
      const z = ziele(d.ich); let ziel = rnd(z);
      if (klug) {   // tödlicher Schaden? sonst guter Tausch, sonst Gesicht
        const summe = s.brett.filter(kannAngreifen).reduce((a, x) => a + angriff(x), 0);
        const tausch = z.filter(x => x !== 'held' && !x.schild && x.hp <= angriff(m) && (angriff(x) < m.hp || angriff(x) >= angriff(m) + 1)).sort((a, b) => angriff(b) - angriff(a))[0];
        ziel = z.includes('held') && (summe >= d.ich.hp || !tausch) ? 'held' : tausch || z[0];
      }
      sagen(ziel === 'held' ? w + ' greift dein Gesicht an.' : w + ' greift ' + K(ziel.id).name + ' an.');
      angreifen(s, m, ziel); return;
    }
    if (!s.heldenkraft && s.mana >= 2 && klug) { s.mana -= 2; s.heldenkraft = true; fx(s, d.ich, '#7ad8ff'); schadenAn(d.ich, 'held', 1); sagen(w + ' nutzt die Heldenkraft: 1 Schaden.'); pruefeEnde(); return; }
    zugEnde(s); if (d.vorbei) return;
    d.gefragt = d.starrt = false; d.zug = 'ich'; d.zone = 'hand'; d.sel = 0; zugStart(d.ich); sagen(C.deinZug);
  }

  // Bildschirm-Mitte eines Ziels
  const B = 33, BH = B * 1.4, ABST = 42;
  function ort(z) {
    if (z === d.ich) return { x: 43, y: 184 }; if (z === d.er) return { x: 43, y: 18 };
    for (const [s, y] of [[d.er, 30], [d.ich, 98]]) { const i = s.brett.indexOf(z); if (i >= 0) return { x: 206 - s.brett.length * ABST / 2 + i * ABST + B / 2, y: y + BH / 2 }; }
    return z.letzt || { x: 200, y: 88 };
  }
  // Zeiger auf Brett, Ziel und Knopf, Zielpfeil und große Vorschau links
  function zeigeAuswahl(s, e, zl, ab, nichts) {
    const h = UI.h, M = h.M, zeit = jetzt(), ich = d.zug === 'ich';
    let karte = null, kopf = '', unten = [], farbe = '#ffd24a';
    if (ich && d.zone === 'hand' && d.sel === s.hand.length) { auswahl(334, 164, 45, 24, '#ffd24a'); kopf = 'ZUG BEENDEN'; unten = [nichts ? 'Nichts mehr zu tun.' : 'Du kannst noch etwas tun!']; }
    else if (ich && d.zone === 'hand') { const id = s.hand[d.sel], k = K(id), geht = kosten(id) <= s.mana; karte = [k, { mana: kosten(id), golden: id === 'soggoth' }]; kopf = 'DEINE HAND'; farbe = geht ? '#ffd24a' : '#ff6a5a'; unten = [geht ? (s.brett.length >= PLATZ ? 'Das Brett ist voll' : 'E = ausspielen') : 'Zu teuer: ' + kosten(id) + ' Mana']; }
    else if (ich && d.zone === 'brett' && s.brett[d.sel]) {
      const m = s.brett[d.sel], o = ort(m), kann = kannAngreifen(m); if (!d.stoss) auswahl(o.x - B / 2, o.y - BH / 2, B, BH, kann ? '#ffd24a' : '#b0a8c0');
      karte = [K(m.id), { atk: angriff(m), hp: m.hp, mana: K(m.id).mana }]; kopf = 'DEIN BRETT'; farbe = kann ? '#ffd24a' : '#b0a8c0'; unten = [kann ? 'E = angreifen' : m.eis ? 'Eingefroren' : 'Kann gerade nicht'];
    } else if (ich && d.zone === 'ziel' && zl.length) {
      const z = zl[Math.min(d.sel, zl.length - 1)], m = d.angreifer, a = ort(m), feld = x => x === 'held' ? [5, 3, 76, 30] : [ort(x).x - B / 2, ort(x).y - BH / 2, B, BH], zf = feld(z), b = { x: zf[0] + zf[2] / 2, y: zf[1] + zf[3] / 2 };
      zl.forEach(x => { if (x !== z) { const q = feld(x); M.globalAlpha = 0.6; fuell(q[0] - 2, q[1] - 2, q[2] + 4, 1.5, '#ff6a5a'); fuell(q[0] - 2, q[1] + q[3] + 0.5, q[2] + 4, 1.5, '#ff6a5a'); fuell(q[0] - 2, q[1] - 2, 1.5, q[3] + 4, '#ff6a5a'); fuell(q[0] + q[2] + 0.5, q[1] - 2, 1.5, q[3] + 4, '#ff6a5a'); M.globalAlpha = 1; } });
      for (let i = 0; i < 18; i++) { const p = ((i / 18) + zeit * 0.6) % 1, X = a.x + (b.x - a.x) * p, Y = a.y + (b.y - a.y) * p - Math.sin(p * Math.PI) * 16; fuell(X - 3, Y - 3, 6, 6, '#120a18'); fuell(X - 2, Y - 2, 4, 4, '#ff5a4a'); }
      auswahl(a.x - B / 2, a.y - BH / 2, B, BH, '#6aff6a', false); auswahl(zf[0], zf[1], zf[2], zf[3], '#ff5a4a', z !== 'held');
      kopf = 'ZIEL WÄHLEN'; farbe = '#ff5a4a'; const n = angriff(m);
      if (z === 'held') unten = [n + ' Schaden', e.hp - n <= 0 ? 'DAS IST DER SIEG!' : 'Danach: ' + (e.hp - n) + ' Leben'];
      else { karte = [K(z.id), { atk: angriff(z), hp: z.hp, mana: K(z.id).mana }]; unten = [z.schild ? 'Schild fängt es ab' : z.hp <= n ? 'Ziel stirbt' : 'Ziel überlebt', m.schild ? 'Dein Schild hält' : m.hp <= angriff(z) ? 'Deiner stirbt auch' : 'Deiner überlebt']; }
    }
    if (!kopf) { h.text(ich ? '' : 'Gegner ist dran ...', 43, 96, 5.5, '#b0a8c0', 'center', false); return; }
    h.panel(5, 36, 76, 10, farbe, 'rgba(20,12,28,.95)'); h.text(kopf, 43, 38.3, 5.4, farbe, 'center', false);
    if (karte) malKarte(karte[0], 9, 49, 68, karte[1]);
    else if (d.zone === 'ziel') malPortraet({ bild: d.cfg.bild }, 13, 62, 60, 50);
    unten.forEach((t, i) => h.text(t, 43, 150 + i * 8, Math.min(5.6, 5.6 * 74 / h.breite(t, 5.6)), i ? '#ffffff' : farbe, 'center', false));
  }
  function duellMal() {
    const h = UI.h, M = h.M, s = d.ich, e = d.er, zeit = jetzt(), G = d.cfg.goetter;
    // Spielbrett: Holztisch mit Deko an den Ecken
    fuell(0, 0, 384, 208, G ? '#170a1c' : '#2c190c'); fuell(84, 26, 296, 124, G ? '#3a1a34' : '#a8804a'); fuell(87, 29, 290, 118, G ? '#2a1228' : '#c09a5e');
    for (let i = 0; i < 9; i++) fuell(87 + i * 33, 29, 1, 118, G ? '#3a1a34' : '#b08a50');
    fuell(87, 87, 290, 2, G ? '#b83a6a' : '#8a6234');
    if (G) for (let i = 0; i < 9; i++) { const q = Math.sin(zeit * 2 + i) * 5; for (let k = 0; k < 9; k++) fuell(92 + i * 34 + Math.sin(zeit * 2 + i + k * 0.5) * k * 0.7, 150 - k * 5 * (d.phase2 ? 1.6 : 0.7), 9 - k * 0.8, 7, k % 2 ? '#5a2a4a' : '#4a1e3e'); }
    else { fuell(352, 32, 18, 14, '#8a8a94'); fuell(350, 28, 5, 5, '#8a8a94'); fuell(359, 28, 5, 5, '#8a8a94'); fuell(368, 28, 4, 5, '#8a8a94'); fuell(94, 130, 22, 12, '#7a4a2a'); fuell(97 + Math.sin(zeit) * 2, 126, 3, 5, '#5aa83a'); fuell(105, 125 + Math.sin(zeit * 1.3), 3, 6, '#5aa83a'); fuell(111, 127, 3, 4, '#e83a5a'); }
    if (G) h.bild(Monster.bild('cthun', d.phase2 ? undefined : 0), 0, 0, 24, 20, 196, 32 + Math.sin(zeit) * 2, 72, 56), M.fillStyle = 'rgba(23,10,28,.55)', M.fillRect(h.X(180), h.Y(28), 110 * h.S, 60 * h.S);
    const zl = d.zone === 'ziel' && d.zug === 'ich' ? ziele(e) : [];
    const held = (y, name, sd, bild, ziel) => {
      const wx = sd.wackel > 0 ? (Math.random() - 0.5) * 6 : 0;
      h.panel(5 + wx, y, 76, 30, ziel ? '#ffffff' : h.GOLD, ziel ? 'rgba(140,30,30,.95)' : 'rgba(30,20,40,.95)');
      malPortraet({ bild }, 7 + wx, y + 2, 26, 26);
      h.umbrechen(name, 46, 4.8).slice(0, 2).forEach((z, i) => h.text(z, 35 + wx, y + 2 + i * 5, 4.8, h.GOLD, 'left', false));
      h.text('♥' + Math.max(0, sd.hp), 35 + wx, y + 13, 7, sd.hp <= 8 && zeit % 0.6 < 0.3 ? '#ffffff' : '#ff8a8a', 'left', false);
      h.text('◆' + sd.mana + '/' + sd.maxMana, 35 + wx, y + 21, 5.5, '#7ab4ff', 'left', false);
    };
    held(3, d.cfg.gegnerName, e, d.cfg.bild, zl[Math.min(d.sel, zl.length - 1)] === 'held');
    held(174, Spiel.figurDef().name, s, Spiel.figur, false);
    for (let i = 0; i < e.hand.length; i++) { h.panel(150 + i * 13, 1 + Math.sin(zeit * 2 + i) * 1, 12, 17, '#8a6ac8', '#2a1a4a'); }
    h.text('[Q] Feuerstoß (2 Mana)', 378, 5, 5, s.heldenkraft || s.mana < 2 ? '#666' : '#ffd27a', 'right', false);
    h.text('Deck ' + s.deck.length + ' · Gegner ' + e.deck.length, 378, 13, 4.6, '#9aa4c8', 'right', false);
    const brett = (sd, y, istIch) => sd.brett.forEach((m, i) => {
      let x = 206 - sd.brett.length * ABST / 2 + i * ABST, yy = y - (m.neu > 0 ? m.neu * 60 : 0); m.letzt = { x: x + B / 2, y: y + BH / 2 };
      if (d.stoss && d.stoss.m === m) { const z = d.stoss.ziel === 'held' ? ort(gegenueber(sd)) : ort(d.stoss.ziel), p = Math.sin(Math.min(1, d.stoss.t / 0.4) * Math.PI) * 0.85; x += (z.x - x - B / 2) * p; yy += (z.y - yy - BH / 2) * p; }
      if (m.treffer > 0) x += (Math.random() - 0.5) * 5;
      const mark = istIch ? (d.zone === 'brett' && d.sel === i && d.zug === 'ich') || (d.zone === 'ziel' && d.angreifer === m) : zl[Math.min(d.sel, zl.length - 1)] === m;
      if (istIch && kannAngreifen(m) && d.zug === 'ich') { M.globalAlpha = 0.5 + 0.3 * Math.sin(zeit * 5); fuell(x - 2, yy - 2, B + 4, BH + 4, '#6aff6a'); M.globalAlpha = 1; }
      malKarte(K(m.id), x, yy, B, { atk: angriff(m), hp: m.hp, markiert: mark, brett: true, golden: m.id === 'soggoth' && istIch });
      if (m.schild) { M.globalAlpha = 0.28 + 0.1 * Math.sin(zeit * 4); fuell(x - 2, yy - 2, B + 4, BH + 4, '#ffe68a'); M.globalAlpha = 1; }
      if (m.eis) { fuell(x, yy, B, BH, 'rgba(140,210,255,.5)'); for (let k = 0; k < 4; k++) fuell(x + 3 + k * 8, yy + BH - 5 - (k % 2) * 4, 2, 6, '#e8f8ff'); }
      if (m.treffer > 0) fuell(x, yy, B, BH, 'rgba(255,60,60,.4)');
    });
    brett(e, 30, false); brett(s, 98, true);
    for (const q of d.tote) { const o = q.m.letzt || { x: 200, y: 88 }; M.globalAlpha = 1 - q.t * 2; malKarte(K(q.m.id), o.x - B / 2, o.y - BH / 2 + q.t * 14, B, { brett: true, atk: q.m.atk, hp: 0 }); M.globalAlpha = 1; for (let k = 0; k < 6; k++) fuell(o.x + Math.cos(k) * q.t * 70, o.y + Math.sin(k) * q.t * 50, 3, 3, '#e8e0d0'); }
    if (d.strahl) { const a = ort(d.strahl.von), b = ort(d.strahl.zu), p = Math.min(1, d.strahl.t / 0.25); for (let k = 0; k < 14; k++) { const q = Math.max(0, p - k * 0.03); fuell(a.x + (b.x - a.x) * q - 4 + k * 0.2, a.y + (b.y - a.y) * q - 4 + Math.sin(k) * 2, 8 - k * 0.4, 8 - k * 0.4, k < 3 ? '#ffffff' : d.strahl.c); } }
    h.panel(92, 81.5, 284, 12, '#8a6a4a', 'rgba(20,12,8,.92)');
    let info = d.log || '';
    if (d.regel) h.text('Regel: ' + d.regel.kurz, 300, 13, 4.8, '#d890ff', 'right', false);
    if (!d.logT && d.zug === 'ich' && !d.vorbei) {
      const id = d.zone === 'hand' ? s.hand[d.sel] : d.zone === 'brett' ? (s.brett[d.sel] || {}).id : null;
      if (id) { const k = K(id); info = k.name + ' (' + kosten(id) + ' Mana): ' + k.text; } else if (d.zone === 'hand' && d.sel === s.hand.length) info = 'Zug beenden.';
    }
    h.text(info, 234, 84.5, Math.min(5.2, 5.2 * 276 / Math.max(1, h.breite(info, 5.2))), '#ffe8c8', 'center', false);
    const ab = Math.min(38, 236 / Math.max(1, s.hand.length));
    s.hand.forEach((id, i) => {
      const mark = d.zone === 'hand' && d.sel === i && d.zug === 'ich', kann = kosten(id) <= s.mana && d.zug === 'ich', x = 88 + i * ab, y = 157 - (mark ? 7 : 0);
      if (mark) return;
      if (kann) { M.globalAlpha = 0.55; fuell(x - 1.5, y - 1.5, B + 3, BH + 3, '#6aff6a'); M.globalAlpha = 1; }
      malKarte(K(id), x, y, B, { golden: id === 'soggoth', mana: kosten(id) }); if (!kann) fuell(x, y, B, BH, 'rgba(0,0,0,.55)');
    });
    if (d.zone === 'hand' && d.sel < s.hand.length && d.zug === 'ich' && !d.vorbei) {   // gewählte Handkarte: größer, vorn, mit Zeiger
      const id = s.hand[d.sel], x = 88 + d.sel * ab - 2, kann = kosten(id) <= s.mana;
      auswahl(x, 148, B + 6, (B + 6) * 1.4, kann ? '#ffd24a' : '#ff6a5a'); malKarte(K(id), x, 148, B + 6, { markiert: true, golden: id === 'soggoth', mana: kosten(id) });
    }
    const nichts = d.zug === 'ich' && !s.hand.some(id => kosten(id) <= s.mana) && !s.brett.some(kannAngreifen);
    h.panel(334, 164, 45, 24, d.zone === 'hand' && d.sel === s.hand.length ? '#ffffff' : nichts && zeit % 0.8 < 0.4 ? '#ffffff' : '#7aff7a', d.zug === 'ich' ? 'rgba(20,70,30,.95)' : 'rgba(50,50,50,.95)');
    h.text(d.zug === 'ich' ? 'Zug' : 'Gegner', 356.5, 168, 5.5, '#ffffff', 'center', false); h.text(d.zug === 'ich' ? 'beenden' : 'ist dran', 356.5, 176, 5.5, '#ffffff', 'center', false);
    if (!d.vorbei) zeigeAuswahl(s, e, zl, ab, nichts);
    for (const q of d.zahlen) { const o = ort(q.z), g = 9 + (q.t < 0.15 ? 5 : 0); M.globalAlpha = Math.max(0, 1 - q.t); h.text(q.n, o.x, o.y - 6 - q.t * 18, g, q.c, 'center'); M.globalAlpha = 1; }
    d.funken.forEach(f => fuell(f.x, f.y, 3, 3, f.c));
    if (d.wut > 0) fuell(0, 0, 384, 208, `rgba(255,${G ? 60 : 200},${G ? 120 : 90},${d.wut * 0.5})`);
    if (d.vorbei) {
      fuell(0, 0, 384, 208, 'rgba(0,0,0,.6)');
      h.text(d.vorbei === 'sieg' ? 'SIEG!' : 'NIEDERLAGE', 192, 66, 20 + Math.max(0, 0.4 - d.endeT) * 40, d.vorbei === 'sieg' ? h.GOLD : '#ff6a6a', 'center');
      h.umbrechen(d.log, 330, 6.5).forEach((z, i) => h.text(z, 192, 98 + i * 9, 6.5, '#ffffff', 'center')); h.text('E: weiter', 192, 124, 6, 'rgba(255,255,255,.7)', 'center');
    } else if (d.zug === 'ich') h.text(d.zone === 'ziel' ? 'A/D Ziel · E angreifen · S abbrechen' : 'W Brett · S Hand · A/D wählen · E spielen/angreifen', 234, 21, 4.6, 'rgba(255,255,255,.6)', 'center', false);
  }
  UI.registriere('duell', { start: duellStart, update: duellUpdate, mal: duellMal });

  // Musik + Zustand für main.js, Tests und die Reise-Chronik
  window.KartenDuell = {
    get d() { return d; }, get pk() { return pk; }, packbar, besitzt, anzahl: () => packbar().filter(besitzt).length,
    musik: () => UI.overlay === 'duell' && d ? (d.phase2 && d.cfg.musik2) || (!d.cfg.goetter && DATA.eigeneLieder && (Spiel.jukebox && Spiel.jukebox !== 'taverne' ? Spiel.jukebox : d.cfg.lied && 'lied_' + d.cfg.lied)) || d.cfg.musik : null,
  };
})();
