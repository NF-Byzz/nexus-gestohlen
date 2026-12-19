// =====================================================================
//  MAIN – Spielzustand, Speichern, Hauptschleife
// =====================================================================
const Spiel = {
  SPEICHER_KEY: 'nexusGestohlen_v1',
  szene: 'titel',          // 'titel' | 'auswahl' | 'spiel' | 'ende'
  figur: null,
  gebietId: null,
  spawn: null,
  flags: {},
  inv: [],
  quests: {},
  questReihenfolge: [],
  stats: {},
  fade: null,

  // ---------------- Spielstart ----------------
  neuesSpiel(figur) {
    Object.assign(this, { figur, flags: {}, inv: [], quests: {}, questReihenfolge: [], stats: { spielzeit: 0 } });
    this.szene = 'spiel';
    this.wechsleGebiet('basis', 'start', true);
  },
  weiterSpielen() {
    if (!this.ladeSpielstand()) return this.neuesSpiel('david');
    this.szene = 'spiel';
    this.wechsleGebiet(this.gebietId, this.spawn, true);
  },

  // ---------------- Speichern / Laden (localStorage) ----------------
  speichern() {
    if (!this.figur || this.szene === 'titel') return;
    const daten = {
      figur: this.figur, gebietId: this.gebietId, spawn: this.spawn, flags: this.flags,
      inv: this.inv, quests: this.quests, questReihenfolge: this.questReihenfolge, stats: this.stats,
    };
    try { localStorage.setItem(this.SPEICHER_KEY, JSON.stringify(daten)); } catch (e) { /* z. B. privater Modus */ }
  },
  hatSpielstand() {
    try { return !!localStorage.getItem(this.SPEICHER_KEY); } catch (e) { return false; }
  },
  ladeSpielstand() {
    try {
      const d = JSON.parse(localStorage.getItem(this.SPEICHER_KEY));
      if (!d || !DATA.figuren[d.figur] || !DATA.gebiete[d.gebietId]) return false;
      Object.assign(this, d);
      this.stats = this.stats || {};
      return true;
    } catch (e) { return false; }
  },

  // ---------------- Gebietswechsel mit Überblendung ----------------
  wechsleGebiet(id, spawn, sofort = false) {
    const laden = () => {
      BossKampf.reset();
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
  zaehle(name) { this.stats[name] = (this.stats[name] || 0) + 1; },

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
    return true;
  },
  aktionen(st) {
    const L = v => v == null ? [] : (Array.isArray(v) ? v : [v]);
    L(st.setze).forEach(f => this.setze(f));
    L(st.loesche).forEach(f => this.loesche(f));
    L(st.gib).forEach(i => this.gib(i));
    L(st.nimm).forEach(i => this.nimm(i));
    L(st.zaehle).forEach(z => this.zaehle(z));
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
    return String(t).replace(/\{player\}/g, name);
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
  hook(name) {
    const HOOKS = {
      ende: () => { Dialog.aktiv = false; Dialog.cur = null; BossKampf.reset(); this.speichern(); this.szene = 'ende'; UI.endeStart(); },
      bosskampf: () => BossKampf.start(),
      bossSieg: () => BossKampf.sieg(),
      felixKampf: () => BossKampf.starteFelix(),
    };
    if (HOOKS[name]) HOOKS[name]();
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
    if (sz === 'titel' || sz === 'auswahl' || sz === 'ende') return Sound.musik('titel');
    if (BossKampf.aktiv) return Sound.musik(BossKampf.felix ? 'felix' : 'boss');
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
      case 'titel': UI.titelUpdate(dt); break;
      case 'auswahl': UI.auswahlUpdate(dt); break;
      case 'ende': UI.endeUpdate(dt); break;
      case 'spiel':
        Spiel.stats.spielzeit = (Spiel.stats.spielzeit || 0) + dt;
        UI.update(dt);
        if (Spiel.fade) { Spiel.updateFade(dt); Welt.update(dt, true); break; }
        if (UI.overlay) { UI.overlayUpdate(); break; }
        if (Dialog.aktiv) { Dialog.update(dt); Welt.update(dt, true); break; }
        if (Input.pressed('pause')) { UI.oeffne('pause'); break; }
        if (Input.pressed('inv')) { UI.oeffne('inventar'); break; }
        if (Input.pressed('log')) { UI.oeffne('questlog'); break; }
        Welt.update(dt, BossKampf.sperrtSpieler());
        BossKampf.update(dt);
        break;
    }
  }

  function render() {
    G.imageSmoothingEnabled = false;
    if (Spiel.szene === 'spiel' || Spiel.szene === 'ende') { Welt.mal(G); BossKampf.malWelt(G, Welt.kamX); }
    else Welt.malKulisse(G, zeit);

    M.fillStyle = '#05030a';
    M.fillRect(0, 0, cv.width, cv.height);
    M.imageSmoothingEnabled = false;
    const w = UI.wackelOffset() * S;
    M.drawImage(buf, OX + w, OY, 384 * S, 208 * S);

    UI.setze(M, S, OX, OY);
    UI.mal(Spiel.szene);

    if (Spiel.fade) {
      M.fillStyle = `rgba(5,3,10,${Math.min(1, Spiel.fade.t / 0.35)})`;
      M.fillRect(0, 0, cv.width, cv.height);
    }
  }

  function schleife(jetzt) {
    const dt = Math.min(1 / 30, (jetzt - letzte) / 1000);
    letzte = jetzt;
    zeit += dt;
    Input.update();
    update(dt);
    render();
    requestAnimationFrame(schleife);
  }
  requestAnimationFrame(schleife);

  // Für Debugging in der Browser-Konsole: Spiel, Welt, DATA
  window.Spiel = Spiel;
})();
