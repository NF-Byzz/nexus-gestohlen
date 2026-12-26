// =====================================================================
//  MAIN – Spielzustand, Speichern, Hauptschleife
// =====================================================================
const Spiel = {
  SPEICHER_KEY: 'nexusGestohlen_v1',
  szene: 'titel',          // 'titel' | 'auswahl' | 'spiel' | 'ende'
  kapitel: 'k1',           // gewähltes Kapitel (siehe data/kapitel.js)
  figur: null,
  lp: 0,                   // Ranked-LP (Kapitel 2)
  liga: 0,
  gebietId: null,
  spawn: null,
  flags: {},
  inv: [],
  quests: {},
  questReihenfolge: [],
  stats: {},
  fade: null,
  jukebox: null,           // gewähltes Lied in der Taverne
  arcade: null,            // läuft gerade ein Arcade-Modus? (engine/arcade.js)

  // ---------------- Spielstart ----------------
  kapitelDef(id = this.kapitel) { return DATA.kapitel.find(k => k.id === id) || DATA.kapitel[0]; },
  // Kapitel 1 behält den alten Speicher-Schlüssel (alte Spielstände bleiben gültig)
  speicherKey(id = this.kapitel) { return id === 'k1' ? this.SPEICHER_KEY : this.SPEICHER_KEY + '_' + id; },

  neuesSpiel(figur) {
    this.arcade = null;
    Object.assign(this, { figur, flags: {}, inv: [], quests: {}, questReihenfolge: [], stats: { spielzeit: 0 }, lp: 0, liga: 0 });
    this.szene = 'spiel';
    const st = this.kapitelDef().start;
    this.wechsleGebiet(st.gebiet, st.spawn, true);
  },
  weiterSpielen() {
    this.arcade = null;
    if (!this.ladeSpielstand()) return this.neuesSpiel('david');
    this.szene = 'spiel';
    this.wechsleGebiet(this.gebietId, this.spawn, true);
  },

  // ---------------- Speichern / Laden (localStorage) ----------------
  speichern() {
    if (!this.figur || this.szene === 'titel' || this.arcade) return;   // Arcade rührt keine Spielstände an
    const daten = {
      figur: this.figur, gebietId: this.gebietId, spawn: this.spawn, flags: this.flags,
      inv: this.inv, quests: this.quests, questReihenfolge: this.questReihenfolge, stats: this.stats,
      lp: this.lp, liga: this.liga,
    };
    try { localStorage.setItem(this.speicherKey(), JSON.stringify(daten)); } catch (e) { /* z. B. privater Modus */ }
  },
  hatSpielstand(id = this.kapitel) {
    try { return !!localStorage.getItem(this.speicherKey(id)); } catch (e) { return false; }
  },
  ladeSpielstand() {
    try {
      const d = JSON.parse(localStorage.getItem(this.speicherKey()));
      if (!d || !DATA.figuren[d.figur] || !DATA.gebiete[d.gebietId]) return false;
      Object.assign(this, { lp: 0, liga: 0 }, d);
      this.stats = this.stats || {};
      return true;
    } catch (e) { return false; }
  },

  // ---------------- Gebietswechsel mit Überblendung ----------------
  wechsleGebiet(id, spawn, sofort = false) {
    const laden = () => {
      BossKampf.reset(); Regie.reset();
      this.gebietId = id; this.spawn = spawn;
      Welt.laden(id, spawn);
      UI.zeigeGebiet(DATA.gebiete[id].name);
      this.speichern();
      const def = DATA.gebiete[id];
      if (def.beimBetreten && !this.flag('betreten_' + id)) {
        this.setze('betreten_' + id);
        Dialog.start(def.beimBetreten);
      }
    };
    if (sofort) { laden(); this.fade = { t: 0.35, phase: 'ein' }; return; }
    this.fade = { t: 0, phase: 'aus', danach: laden };
  },
  // ---------------- Zeitreise (Zeitstrudel-Animation + Gebietswechsel) ----------------
  // { aktion: 'zeitreise', zu: 'k3_taverne', spawn: 'start' }
  zr: null,
  zeitreise(zu, spawn) {
    this.zr = { t: 0, zu, spawn, geladen: false };
    Sound.sfx('zeitreise');
  },
  updateZeitreise(dt) {
    const zr = this.zr;
    zr.t += dt;
    if (!zr.geladen && zr.t >= 2.0) {
      zr.geladen = true;
      this.wechsleGebiet(zr.zu, zr.spawn, true);
      this.fade = null;
      Sound.sfx('knall');
    }
    if (zr.t >= 2.9) this.zr = null;
  },

  updateFade(dt) {
    const f = this.fade;
    if (f.phase === 'aus') {
      f.t += dt;
      if (f.t >= 0.35) { f.danach(); this.fade = { t: 0.35, phase: 'ein' }; }
    } else {
      f.t -= dt;
      if (f.t <= 0) this.fade = null;
    }
  },

  // ---------------- Flags, Items, Quests ----------------
  flag(n) { return !!this.flags[n]; },
  setze(n) { this.flags[n] = true; },
  loesche(n) { delete this.flags[n]; },
  hat(id) { return this.inv.includes(id); },
  gib(id) {
    if (this.hat(id)) return;
    this.inv.push(id);
    Sound.sfx('item');
    UI.toast('Erhalten: ' + ((DATA.items[id] || {}).name || id), '#ffd24a');
  },
  nimm(id) {
    const i = this.inv.indexOf(id);
    if (i >= 0) this.inv.splice(i, 1);
  },
  zaehle(name) { this.stats[name] = (this.stats[name] || 0) + 1; if (name === 'ffVersuche' && this.stats[name] >= 5) Rekorde.erfolg('ff'); },

  // ---------------- Ranked (Kapitel mit lp: true) ----------------
  hatLP() { return !!this.kapitelDef().lp && !!DATA.ranked; },
  ligaName(i = this.liga) { return ((DATA.ranked && DATA.ranked.ligen) || [])[i] || '?'; },
  lpAendern(d) {
    if (!this.hatLP() || !d) return;
    const vorher = this.lp, R = DATA.ranked;
    this.lp = Math.max(0, this.lp + d);
    if (d > 0) {
      UI.toast('+' + d + ' LP', '#7ad8ff');
      if (vorher < R.promoAb && this.lp >= R.promoAb) { UI.toast('PROMO VERFÜGBAR! Zum Promo-Wächter!', '#ffd24a'); Sound.sfx('quest'); }
    } else {
      Welt.lpVerloren(vorher - this.lp);
      UI.toast((this.lp === 0 && vorher + d < 0) ? d + ' LP (Abstiegsschutz greift)' : d + ' LP', '#ff8a8a');
    }
  },
  aufsteigen() {
    this.liga++;
    this.lp = 0;
    delete this.stats.lpWeg; Welt.lpVerloren(0);   // neue Liga, alte Verluste vergessen
    Welt.effektBei('spieler', 'goldsaeule');
    Sound.sfx('fertig');
    UI.toast('BEFÖRDERT: ' + this.ligaName() + ' IV!', '#ffd24a');
  },

  questSchritt(id, n) {
    const q = DATA.quests[id];
    if (!q) return console.warn('Quest fehlt:', id);
    if (!this.quests[id]) {
      this.quests[id] = { schritt: n, fertig: false };
      this.questReihenfolge.push(id);
      UI.toast('Neue Quest: ' + q.titel, '#ffd24a');
      Sound.sfx('quest');
    } else if (this.quests[id].schritt !== n) {
      this.quests[id].schritt = n;
      UI.toast('Quest aktualisiert: ' + q.titel);
      Sound.sfx('quest');
    }
  },
  questFertig(id) {
    const q = DATA.quests[id];
    if (!q) return;
    if (!this.quests[id]) { this.quests[id] = { schritt: 0 }; this.questReihenfolge.push(id); }
    if (!this.quests[id].fertig) {
      this.quests[id].fertig = true;
      UI.toast('Quest abgeschlossen: ' + q.titel + ' ✔', '#9ad0a0');
      Sound.sfx('fertig');
      Welt.effektBei('spieler', 'glanz');
      if (this.hatLP()) this.lpAendern(DATA.ranked.lpQuest);
    }
  },
  aktiveQuest() {
    for (let i = this.questReihenfolge.length - 1; i >= 0; i--) {
      const id = this.questReihenfolge[i], st = this.quests[id];
      if (st && !st.fertig) return { titel: DATA.quests[id].titel, schritt: DATA.quests[id].schritte[st.schritt] || '' };
    }
    return null;
  },

  // ---------------- Dialog-Helfer ----------------
  bedingung(st) {
    const L = v => v == null ? [] : (Array.isArray(v) ? v : [v]);
    if (!L(st.wennFlag).every(f => this.flag(f))) return false;
    if (L(st.wennNichtFlag).some(f => this.flag(f))) return false;
    if (!L(st.wennItem).every(i => this.hat(i))) return false;
    if (L(st.wennNichtItem).some(i => this.hat(i))) return false;
    if (st.wennFigur && !L(st.wennFigur).includes(this.figur)) return false;
    if (st.wennNichtFigur && L(st.wennNichtFigur).includes(this.figur)) return false;
    if (st.wennLP != null && this.lp < st.wennLP) return false;
    if (st.wennNichtLP != null && this.lp >= st.wennNichtLP) return false;
    return true;
  },
  aktionen(st) {
    const L = v => v == null ? [] : (Array.isArray(v) ? v : [v]);
    L(st.setze).forEach(f => this.setze(f));
    L(st.loesche).forEach(f => this.loesche(f));
    L(st.gib).forEach(i => this.gib(i));
    L(st.nimm).forEach(i => this.nimm(i));
    L(st.zaehle).forEach(z => this.zaehle(z));
    if (st.lp) this.lpAendern(st.lp);           // { lp: 20 }
    if (st.ton) Sound.sfx(st.ton);               // { ton: 'chor' }
    if (st.aufstieg) this.aufsteigen();          // { aufstieg: true }
    // { effekt: 'lilaflamme', bei: 21 }  bei = Kachel-Spalte, Objekt-id oder 'spieler'
    if (st.effekt) {
      Welt.effektBei(st.bei != null ? st.bei : 'spieler', st.effekt);
      if (st.effekt === 'lilaflamme') Sound.sfx('rumms');
      if (st.effekt === 'teleport') Sound.sfx('faehigkeit');
    }
    if (st.quest) {
      if (st.fertig) this.questFertig(st.quest);
      else if (st.schritt != null) this.questSchritt(st.quest, st.schritt);
    }
  },
  // Text auflösen: Zufall, figurabhängig, Platzhalter
  text(t) {
    if (t == null) return '';
    if (Array.isArray(t)) t = t[Math.floor(Math.random() * t.length)];
    if (typeof t === 'object') t = t[this.figur] != null ? t[this.figur] : t.default;
    if (Array.isArray(t)) t = t[Math.floor(Math.random() * t.length)];
    if (t == null) return '';
    const name = this.figur ? DATA.figuren[this.figur].name : '';
    return String(t).replace(/\{player\}/g, name).replace(/\{lp\}/g, this.lp).replace(/\{liga\}/g, this.ligaName());
  },
  sprecher(s) {
    if (!s || s === 'erzaehler') return { name: '', bild: null };
    if (s === 'schild') return { name: 'Schild', bild: null };
    const id = s === 'player' ? this.figur : s;
    const bot = s !== 'player' && s === this.figur;
    const def = DATA.figuren[id] || DATA.npcs[id];
    if (!def) return { name: s, bild: null };
    let bild = null, kopf = [1, 14];
    if (def.vorlage !== 'boss' && def.vorlage !== 'keins') {
      bild = Sprites.figur(id, def, bot).idle.r;
      if (def.vorlage === 'minion') kopf = [3, 14];
    }
    return { name: def.name + (bot ? ' (Bot)' : ''), bild, kopf };
  },
  figurDef() { return DATA.figuren[this.figur]; },

  // Spezialaktionen aus Dialogen: { aktion: 'name' }
  hook(name, st = {}) {
    const HOOKS = {
      ende: () => { Dialog.aktiv = false; Dialog.cur = null; BossKampf.reset(); this.speichern(); this.szene = 'ende'; UI.endeStart(); Rekorde.melde('kapitel', { id: this.kapitel, figur: this.figur }); },
      bosskampf: () => {   // { aktion: 'bosskampf', boss: 'eloboss' }
        const e = DATA.arcade.rush.find(q => q.boss === (st.boss || 'boss')), boss = Welt.objekte.find(o => o.typ === 'boss');
        Regie.intro(Object.assign({}, e.intro, { titel: 'Bosskampf', bild: boss && Welt.objektBild(boss, 104, 100), danach: () => BossKampf.start(st.boss) }));
      },
      bossSieg: () => BossKampf.sieg(),
      felixKampf: () => Regie.intro(Object.assign({}, DATA.arcade.rush.find(q => q.felix).intro, { titel: 'Geheimer Endboss', danach: () => BossKampf.starteFelix() })),
      zeitreise: () => this.zeitreise(st.zu, st.spawn),
      // Klötzchenwelt
      werkbank: () => {
        if (this.hat('spitzhacke')) return Dialog.einzeln('erzaehler', 'Du hast schon eine Spitzhacke. Mehr braucht kein Mensch.');
        if (Bloecke.anzahl('holzInv') < 3) return Dialog.einzeln('erzaehler', 'Eine Werkbank. Für eine Spitzhacke brauchst du 3 Holz. Du hast ' + Bloecke.anzahl('holzInv') + '. (Baumstamm mit E abbauen)');
        Bloecke.aendern('holzInv', -3);
        Dialog.start(st.dialog || 'k3_werkbank');
      },
      tntStelle: () => {
        if (!this.hat('tnt')) return Dialog.einzeln('erzaehler', 'Hier könnte man TNT anbringen. Wenn man welches hätte. Raphael hat bestimmt welches.');
        Dialog.start(st.dialog || 'k3_tnt');
      },
      // { aktion: 'explosion', x, y, r, obsidian: true }
      explosion: () => Bloecke.explosion(st.x, st.y, st.r || 3, !!st.obsidian),
      fund: () => Kulisse.fund(st),                      // Easter Egg: { typ: 'aktion', aktion: 'fund', fund: 'id' }
      jukebox: () => { this.jukebox = st.lied || null; }, // { aktion: 'jukebox', lied: 'lied_chugga1' }
      konzert: () => UI.oeffne('konzert'),   // Rhythmus-Spiel mit dem Barden-Hai
      liedklang: () => Konzert.klang(),
      potg: () => UI.oeffne('potg', st),
      karussell: () => Karussell.starte('karussell', st),
      tftshop: () => Karussell.starte('tftshop', st),
      finaleStart: () => Finale.start(),      // { aktion: 'potg', danach: 'dialogId' }
      packopening: () => UI.oeffne('packs', st),     // { aktion: 'packopening', danach: 'dialogId' }
      kartenduell: () => UI.oeffne('duell', st),     // { aktion: 'kartenduell', duell: 'timo', sieg: 'dialogId', niederlage: 'dialogId' }
      kartenspiel: () => UI.oeffne('karten'),
      // { aktion: 'spawn', spawn: 'ueberGraben' } – mit Überblendung an einen Spawn im selben Gebiet
      spawn: () => this.wechsleGebiet(this.gebietId, st.spawn),
      schloss: () => UI.oeffneSchloss(st.schloss),
    };
    if (HOOKS[name]) HOOKS[name]();
    else if (window.Reise && Reise.aktion(name, st)) return;
    else console.warn('Unbekannte Aktion:', name);
  },
};

// =====================================================================
//  Hauptschleife
// =====================================================================
(() => {
  const cv = document.getElementById('spiel');
  const M = cv.getContext('2d');
  const buf = document.createElement('canvas');
  buf.width = 384; buf.height = 208;
  const G = buf.getContext('2d');
  let S = 1, OX = 0, OY = 0;

  function groesse() {
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
    let s = Math.min(cv.width / 384, cv.height / 208);
    if (s >= 2) s = Math.floor(s);
    S = s;
    OX = Math.floor((cv.width - 384 * S) / 2);
    OY = Math.floor((cv.height - 208 * S) / 2);
  }
  window.addEventListener('resize', groesse);
  groesse();

  let letzte = performance.now(), zeit = 0;

  // Welche Musik gerade laufen soll
  function musikWaehlen() {
    const sz = Spiel.szene;
    const video = Konzert.video(); Leinwand.zeige(video); if (video && Leinwand.aktiv) return Sound.musik('stille');   // Ton kommt vom Video
    if (sz === 'schnee') return Sound.musik(Schneeball.musik());
    if (sz === 'titel' || sz === 'auswahl' || sz === 'ende') return Sound.musik('titel');
    if (BossKampf.aktiv) return Sound.musik(BossKampf.felix ? 'felix' : (BossKampf.cfg.musik || 'boss'));
    // Kämpfe in Kapitel 3 wählen ihre Musik selbst und wechseln sie mit der Phase
    const kz = Konzert.musik(); if (kz) return Sound.musik(kz);
    const kampf = [KartenDuell, Karussell, Eskorte, Sturm, Finale].map(m => m.musik && m.musik()).find(n => n && DATA.musik[n]);
    if (kampf) return Sound.musik(kampf);
    if (Spiel.jukebox && Spiel.gebietId === 'k3_taverne') return Sound.musik(Spiel.jukebox);   // Wunschlied des Barden-Hais
    if (Spiel.gebietId === 'k3_taverne' && Konzert.radio()) return Sound.musik(Konzert.radio(), Konzert.naechstes);
    Sound.musik((DATA.musikGebiet || {})[Spiel.gebietId] || 'lane');
  }

  function update(dt) {
    if (Input.pressed('mute')) {
      const an = Sound.umschalten();
      if (Spiel.szene === 'spiel') UI.toast(an ? 'Ton an' : 'Ton aus');
    }
    musikWaehlen();
    if (Spiel.fade && Spiel.szene !== 'spiel') Spiel.fade = null;   // Überblendung nur im Spiel
    switch (Spiel.szene) {
      case 'titel': Titel.update(dt); break;
      case 'auswahl': UI.auswahlUpdate(dt); break;
      case 'ende': UI.update(dt); UI.endeUpdate(dt); break;
      case 'schnee': Schneeball.update(dt); break;
      case 'spiel':
        Spiel.stats.spielzeit = (Spiel.stats.spielzeit || 0) + dt;
        UI.update(dt); Reise.update(dt); Kraefte.update(dt, Dialog.aktiv || !!UI.overlay || !!Spiel.zr || !!Spiel.fade || Regie.aktiv);
        if (Regie.update(dt, Dialog.aktiv)) break;   // Boss-Vorstellung oder Trefferstopp
        if (Spiel.zr) { Spiel.updateZeitreise(dt); Welt.update(dt, true); break; }
        if (Spiel.fade) { Spiel.updateFade(dt); Welt.update(dt, true); break; }
        if (UI.overlay) { UI.overlayUpdate(dt); break; }
        if (Dialog.aktiv) { Dialog.update(dt); Welt.update(dt, true); Bloecke.update(dt, true); Eskorte.update(dt, true); Sturm.update(dt, true); Finale.update(dt, true); break; }
        if (Input.pressed('pause')) { UI.oeffne(Spiel.arcade ? 'arcade_pause' : 'pause'); break; }
        if (Input.pressed('inv') && !Spiel.arcade) { UI.oeffne('inventar'); break; }
        if (Input.pressed('log') && !Spiel.arcade) { UI.oeffne('questlog'); break; }
        Welt.update(dt, BossKampf.sperrtSpieler());
        BossKampf.update(dt);
        Bloecke.update(dt, false);
        Eskorte.update(dt, false);
        Kulisse.update(dt);
        Sturm.update(dt, false);
        Finale.update(dt, false);
        Arcade.update(dt);
        break;
    }
  }

  // Zeitstrudel: Bild dreht und zoomt sich in einen Strudel, dann weißer Blitz
  const strudelBuf = document.createElement('canvas');
  strudelBuf.width = 384; strudelBuf.height = 208;
  const SG = strudelBuf.getContext('2d');
  function malZeitstrudel(zr) {
    const t = zr.t;
    if (t < 2.0) {
      const p = t / 2.0;
      SG.clearRect(0, 0, 384, 208); SG.drawImage(buf, 0, 0);
      G.fillStyle = '#0a0418'; G.fillRect(0, 0, 384, 208);
      // Szene dreht sich und wird in die Mitte gezogen
      G.save();
      G.translate(192, 104);
      G.rotate(p * p * 4);
      const sk = 1 - p * 0.7;
      G.scale(sk, sk);
      G.globalAlpha = 1 - p * 0.5;
      G.drawImage(strudelBuf, -192, -104);
      G.restore();
      G.globalAlpha = 1;
      // Tunnelringe, die nach innen laufen
      for (let k = 0; k < 6; k++) {
        const r = ((k * 40 - t * 120) % 240 + 240) % 240;
        G.strokeStyle = `rgba(${k % 2 ? '120,220,255' : '220,140,255'},${Math.min(1, p * 2) * (r / 240)})`;
        G.lineWidth = 2;
        G.beginPath(); G.ellipse(192, 104, r, r * 0.6, t * 2, 0, Math.PI * 2); G.stroke();
      }
      // Drei leuchtende Spiralarme
      const farben = ['#d890ff', '#7ad8ff', '#ffd24a'];
      for (let a = 0; a < 3; a++) for (let k = 0; k < 40; k++) {
        const r = ((k * 6 - t * 90) % 240 + 240) % 240;
        const w = a * Math.PI * 2 / 3 + k * 0.22 + t * 5;
        G.globalAlpha = Math.min(1, p * 3) * (0.3 + 0.7 * r / 240);
        G.fillStyle = farben[a];
        G.fillRect(Math.round(192 + Math.cos(w) * r) - 1, Math.round(104 + Math.sin(w) * r * 0.6) - 1, 3, 3);
      }
      G.globalAlpha = 1;
      // Die eigene Figur wird drehend ins Zentrum gesogen
      const fr = Sprites.figur(Spiel.figur, Spiel.figurDef()).sprung.r;
      G.save(); G.translate(192, 104); G.rotate(t * 10); const ps = Math.max(0.05, 1.6 * (1 - p)); G.scale(ps, ps);
      G.drawImage(fr, -9, -13); G.restore();
      if (t > 1.5) { G.fillStyle = `rgba(255,255,255,${(t - 1.5) / 0.5})`; G.fillRect(0, 0, 384, 208); }
    } else {
      G.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (t - 2.0) / 0.9)})`; G.fillRect(0, 0, 384, 208);
    }
  }

  function render() {
    G.imageSmoothingEnabled = false;
    if (Spiel.szene === 'spiel' || Spiel.szene === 'ende') { Welt.mal(G); BossKampf.malWelt(G, Welt.kamX); Bloecke.malWelt(G); Eskorte.malWelt(G); Sturm.malWelt(G); Finale.malWelt(G); Kraefte.malWelt(G); Kobold.malWelt(G); Leinwand.malWelt(G); Welt.malEffekte(G); Regie.malWelt(G); }
    else if (Spiel.szene === 'schnee') Schneeball.malWelt(G);
    else Titel.malWelt(G);
    if (Spiel.zr) malZeitstrudel(Spiel.zr);

    M.fillStyle = '#05030a';
    M.fillRect(0, 0, cv.width, cv.height);
    M.imageSmoothingEnabled = false;
    const w = UI.wackelOffset() * S;
    M.drawImage(buf, OX + w, OY, 384 * S, 208 * S);

    UI.setze(M, S, OX, OY);
    UI.mal(Spiel.szene);
    Bloecke.malHUD();
    Eskorte.malHUD();
    Sturm.malHUD();
    Finale.malHUD();
    if (Spiel.szene === 'spiel') { Arcade.malHUD(); Regie.mal(); }

    if (Spiel.fade) {
      M.fillStyle = `rgba(5,3,10,${Math.min(1, Spiel.fade.t / 0.35)})`;
      M.fillRect(0, 0, cv.width, cv.height);
    }
  }

  function schleife(jetzt) {
    const dt = Math.min(1 / 30, (jetzt - letzte) / 1000);
    letzte = jetzt;
    zeit += dt; Titel.zeitVor(dt);
    // Ein Fehler in einem Frame darf nie das ganze Spiel einfrieren: melden und weiterlaufen
    try { Input.update(); update(dt); render(); }
    catch (e) { console.error('Fehler im Frame:', e); if (!schleife.gemeldet) { schleife.gemeldet = true; UI.toast('Interner Fehler – Spiel läuft weiter. (F12 → Konsole)', '#ff9a9a'); } }
    requestAnimationFrame(schleife);
  }
  // Für Debugging in der Browser-Konsole: Spiel, Welt, DATA
  window.Spiel = Spiel;
  Titel.init();
  requestAnimationFrame(schleife);

  // Für Tests: n Frames ohne Bildschirm weiterschalten
  window.Takt = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) { Input.update(); update(dt); } render(); };
})();
