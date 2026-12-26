// =====================================================================
//  BOSSKAMPF – Grinch-Baron, 3 Phasen (Einstellungen: data/boss.js)
//   'fuesse' : Swirlies + fallende Geschenke überleben
//   'smite'  : Timing-Minispiel mit [E]
//   'ff'     : ff-Vote als Dialog (boss_phase3), endet mit aktion 'bossSieg'
// =====================================================================
const BossKampf = {
  aktiv: false, phase: null, t: 0, herzen: 3, bossHP: 100,
  swirlies: [], geschenke: [], spawnS: 0, spawnG: 0, rufT: 3,
  smite: null, trefferT: 0,

  SWIRLY: { WARN: 0.9, AKTIV: 0.35, RADIUS: 11 },

  reset() {
    this.aktiv = false; this.phase = null; this.swirlies = []; this.geschenke = []; this.smite = null; this.felix = null; this.sphaeren = [];
    this.elo = null; this.faeuste = []; this.wellen = []; this.briefe = [];
  },

  // Welcher Boss? 'boss' = Grinch-Baron (Kapitel 1), 'eloboss' = Elo-Hell-Wächter (Kapitel 2)
  cfgKey: 'boss',
  get cfg() { return DATA[this.cfgKey] || DATA.boss; },
  start(key) {
    this.cfgKey = key || 'boss';
    this.pech = 0; this.geschafft = 0;
    this.aktiv = true;
    this.felix = null;
    this.elo = null;
    if (this.cfg.typ === 'elo') return this.eloStart();
    this.starteFuesse();
  },
  // Wer oft stirbt, bekommt in der Geschichte bis zu zwei Herzen dazu (nicht in der Arcade, da zählt die Zeit)
  maxHerzen() { return this.cfg.herzen + (Spiel.arcade ? 0 : Math.min(2, Math.floor((this.pech || 0) / 2))); },
  starteFuesse() {
    Object.assign(this, { phase: 'fuesse', t: Spiel.arcade ? 0 : this.geschafft || 0, herzen: this.maxHerzen(), swirlies: [], geschenke: [], spawnS: 1, spawnG: 1.8, rufT: 2, bossHP: 100 });
    Welt.spieler.unverwundbar = 1;
  },
  starteSmite() {
    this.phase = 'smite';
    this.swirlies = []; this.geschenke = [];
    this.bossHP = this.cfg.smite.hpStart;
    this.smite = { runde: 0, p: 0, richtung: 1, zone: this.neueZone(), feedback: '', feedbackT: 0, pauseT: 0.6, fertig: false };
  },
  neueZone() {
    const c = this.cfg.smite;
    const w = Spiel.figur === 'david' ? c.zoneDavid : c.zone;
    const mitte = 0.25 + Math.random() * 0.5;
    return { a: mitte - w / 2, b: mitte + w / 2 };
  },
  // In Smite- und ff-Phase steht die Figur still
  sperrtSpieler() { return this.aktiv && !['fuesse', 'felix', 'inhibs', 'reflect', 'klettern'].includes(this.phase); },

  zufall(arr) { return arr[Math.floor(Math.random() * arr.length)]; },

  update(dt) {
    if (!this.aktiv) return;
    const s = Welt.spieler, A = this.cfg.arena;
    this.trefferT = Math.max(0, this.trefferT - dt);
    const rechts = this.phase === 'klettern' ? (this.cfg.kletterRechts || A.rechts) : A.rechts;
    s.x = Math.max(A.links * 16 + 8, Math.min(rechts * 16 + 8, s.x));
    if (this.elo) this.eloT += dt;
    if (this.phase === 'inhibs') this.updateInhibs(dt);
    else if (this.phase === 'reflect') this.updateReflect(dt);
    else if (this.phase === 'klettern') this.updateKlettern(dt);
    if (this.phase === 'fuesse') this.updateFuesse(dt);
    else if (this.phase === 'smite') this.updateSmite(dt);
    else if (this.phase === 'felix') this.updateFelix(dt);
  },

  // ---------------- Phase 1 ----------------
  updateFuesse(dt) {
    const c = this.cfg.fuesse, s = Welt.spieler, A = this.cfg.arena, W = this.SWIRLY;
    const x0 = A.links * 16 + 8, x1 = A.rechts * 16 + 8;
    const klemm = x => Math.max(x0, Math.min(x1, x));
    const boden = Welt.bodenPixel(A.links);
    this.t += dt;
    this.bossHP = 100 - (100 - this.cfg.smite.hpStart) * Math.min(1, this.t / c.dauer);

    this.spawnS -= dt;
    if (this.spawnS <= 0) {
      this.spawnS = c.swirlyTakt * (0.7 + Math.random() * 0.6);
      const kx = Math.random() < 0.4 ? s.x + s.vx * 0.6 + (Math.random() - 0.5) * 16 : x0 + Math.random() * (x1 - x0);
      this.swirlies.push({ x: klemm(kx), t: 0 });
    }
    this.spawnG -= dt;
    if (this.spawnG <= 0) {
      this.spawnG = c.geschenkTakt * (0.7 + Math.random() * 0.6);
      const gx = Math.random() < 0.5 ? s.x : x0 + Math.random() * (x1 - x0);
      const b = c.buchstaben ? c.buchstaben[Math.floor(Math.random() * c.buchstaben.length)] : null;
      this.geschenke.push({ x: klemm(gx), t: 0, farbe: this.zufall(['#d02a2a', '#2a8a4a', '#3a5ab8', '#c8a02a']), gelandet: false, buchstabe: b });
    }

    for (let i = this.swirlies.length - 1; i >= 0; i--) {
      const k = this.swirlies[i];
      k.t += dt;
      const aktiv = k.t > W.WARN && k.t < W.WARN + W.AKTIV;
      if (aktiv && s.amBoden && s.y >= boden - 1 && Math.abs(s.x - k.x) < W.RADIUS + 3) {
        this.treffer();
        if (this.phase !== 'fuesse') return;   // gestorben → Listen wurden geleert
      }
      if (k.t > W.WARN + W.AKTIV + 0.25) this.swirlies.splice(i, 1);
    }
    const FALL = 0.3;
    for (let i = this.geschenke.length - 1; i >= 0; i--) {
      const g = this.geschenke[i];
      g.t += dt;
      if (!g.gelandet && g.t >= c.geschenkWarn + FALL) {
        g.gelandet = true;
        if (Math.abs(s.x - g.x) < 12 && s.y > boden - 34) {
          this.treffer();
          if (this.phase !== 'fuesse') return;
        }
      }
      if (g.t > c.geschenkWarn + FALL + 0.5) this.geschenke.splice(i, 1);
    }

    this.rufT -= dt;
    if (this.rufT <= 0) { this.rufT = 3.5 + Math.random() * 2.5; UI.toast(this.zufall(c.rufe), '#ff9ad0'); }

    if (this.t >= c.dauer) {
      this.phase = 'zwischen';
      this.swirlies = []; this.geschenke = [];
      Dialog.start(this.cfg.dialoge.nachFuesse, { danach: () => this.starteSmite() });
    }
  },

  treffer() {
    const s = Welt.spieler;
    if (s.unverwundbar > 0 || !['fuesse', 'felix', 'inhibs', 'reflect', 'klettern'].includes(this.phase)) return;
    this.herzen--;
    Sound.sfx('aua');
    s.unverwundbar = 1.3;
    UI.wackeln(5);
    Spiel.zaehle('bossTreffer');
    if (this.herzen <= 0) {
      Spiel.zaehle('bossTode');
      const vorher = this.maxHerzen(); this.pech = (this.pech || 0) + 1;
      if (this.maxHerzen() > vorher) UI.toast('Marian reicht dir ein Monster White: +1 Herz!', '#ff9ab0');
      Sound.sfx('tod');
      const warFelix = this.phase === 'felix';
      const eloPhase = this.elo ? this.phase : null;
      if (this.phase === 'fuesse') this.geschafft = this.t / 2;   // die halbe Zeit bleibt stehen
      this.phase = 'zwischen';
      this.swirlies = []; this.geschenke = []; this.sphaeren = [];
      if (eloPhase) { this.eloAufraeumen(); Dialog.start(this.cfg.dialoge.tod, { danach: () => this.eloPhase(eloPhase) }); }
      else if (warFelix) Dialog.start('felix_tod', { danach: () => this.starteFelix(true) });
      else Dialog.start(this.cfg.dialoge.tod, { danach: () => this.starteFuesse() });
    }
  },

  // ---------------- Phase 2 ----------------
  updateSmite(dt) {
    const c = this.cfg.smite, sm = this.smite;
    sm.feedbackT = Math.max(0, sm.feedbackT - dt);
    if (sm.pauseT > 0) { sm.pauseT -= dt; return; }
    if (sm.fertig) {
      this.phase = 'ff';
      this.bossHP = 1;
      Dialog.start(this.cfg.dialoge.nachSmite);
      return;
    }
    const tempo = c.tempo[Math.min(sm.runde, c.tempo.length - 1)];
    sm.p += sm.richtung * tempo * dt;
    if (sm.p > 1) { sm.p = 1; sm.richtung = -1; }
    if (sm.p < 0) { sm.p = 0; sm.richtung = 1; }
    if (Input.pressed('act')) {
      if (sm.p >= sm.zone.a && sm.p <= sm.zone.b) {
        sm.runde++;
        this.trefferT = 0.5;
        UI.wackeln(7);
        this.bossHP = Math.max(1, c.hpStart * (1 - sm.runde / c.treffer));
        Sound.sfx('smite');
        sm.feedback = this.zufall(c.erfolg); sm.feedbackGut = true; sm.feedbackT = 1.2; sm.pauseT = 0.9;
        if (sm.runde >= c.treffer) sm.fertig = true;
        else sm.zone = this.neueZone();
      } else {
        Spiel.zaehle('smiteFails');
        Sound.sfx('daneben');
        sm.feedback = Spiel.text(this.zufall(c.fehlschlag)); sm.feedbackGut = false; sm.feedbackT = 1.6; sm.pauseT = 0.7;
      }
    }
  },

  // ================= GEHEIME PHASE: FELIX =================
  // Zustände: 'sphaeren' → 'mond' → 'eis' → 'oom' (angreifbar) → von vorn
  starteFelix(fortsetzen = false) {
    const c = DATA.boss.felix;
    this.aktiv = true;
    this.phase = 'felix';
    this.herzen = this.maxHerzen();
    this.sphaeren = []; this.swirlies = []; this.geschenke = [];
    this.rufT = 3;
    Spiel.setze('felix_kampf');
    if (!fortsetzen || !this.felix) {
      this.felix = { x: 19 * 16 + 8, hp: c.hp, frei: true, typ: 'felix', px: 0, py: 0 };
    }
    Object.assign(this.felix, { zustand: 'sphaeren', t: -1, gespawnt: 0, monde: 0, ziel: null, spruchT: 2 });
    this.bossHP = 100 * this.felix.hp / c.hp;
    Welt.spieler.unverwundbar = 1;
  },

  updateFelix(dt) {
    const c = DATA.boss.felix, F = this.felix, s = Welt.spieler, A = this.cfg.arena;
    const x0 = A.links * 16 + 8, x1 = A.rechts * 16 + 8;
    const boden = Welt.bodenPixel(A.links);
    const stufe = c.hp - F.hp;                 // 0, 1, 2 … wird schneller
    const tempo = 1 + stufe * 0.22;
    F.t += dt;
    F.px = F.x; F.py = boden;
    F.blick = Math.sign(s.x - F.x) || -1;

    // Sprüche & Team-Rufe
    F.spruchT -= dt;
    if (F.spruchT <= 0) { F.spruchT = 4 + Math.random() * 3; UI.blase(F, this.zufall(c.sprueche), 2.4); }
    this.rufT -= dt;
    if (this.rufT <= 0) { this.rufT = 5 + Math.random() * 3; UI.toast(this.zufall(c.rufe), '#d8a0ff'); }

    // Sphären bewegen (in allen Zuständen)
    for (let i = this.sphaeren.length - 1; i >= 0; i--) {
      const k = this.sphaeren[i];
      k.t += dt;
      if (k.t > c.sphaereWarn) k.x += k.dir * c.sphaereTempo * tempo * dt;
      if (k.t > c.sphaereWarn && Math.abs(s.x - k.x) < 9 && s.y > boden - 12) {
        this.treffer();
        if (this.phase !== 'felix') return;
      }
      if (k.x < x0 - 30 || k.x > x1 + 30) this.sphaeren.splice(i, 1);
    }

    switch (F.zustand) {
      case 'sphaeren': {
        const anzahl = c.sphaeren + stufe;
        if (F.t >= 0 && F.gespawnt < anzahl && F.t >= F.gespawnt * 0.5 / tempo) {
          // Sphäre erscheint auf Felix' Seite und rollt Richtung Spieler
          const start = Math.max(x0, Math.min(x1, F.x + (Math.random() - 0.5) * 50));
          this.sphaeren.push({ x: start, t: 0, dir: Math.sign(s.x - start) || -1 });
          F.gespawnt++;
        }
        if (F.gespawnt >= anzahl && this.sphaeren.length === 0) { F.zustand = 'mond'; F.t = -0.3; F.monde = 0; F.ziel = null; }
        break;
      }
      case 'mond':
        if (F.t < 0) break;
        if (F.ziel == null) { F.ziel = Math.max(x0, Math.min(x1, s.x)); F.t = 0; }
        if (F.t >= c.mondWarn / tempo) {
          F.x = F.ziel;
          UI.wackeln(6);
          Sound.sfx('rumms');
          Welt.effekt('staub', F.x, boden);
          if (Math.abs(s.x - F.ziel) < 18 && s.y > boden - 22) { this.treffer(); if (this.phase !== 'felix') return; }
          F.monde++; F.ziel = null; F.t = -0.45;
          if (F.monde >= c.mondSpruenge) { F.zustand = 'eis'; F.t = 0; UI.blase(F, c.eis, 2); }
        }
        break;
      case 'eis':
        if (F.t >= c.eisDauer) { F.zustand = 'oom'; F.t = 0; UI.blase(F, c.oom, 2.2); }
        break;
      case 'oom':
        if (Input.pressed('act') && Math.abs(s.x - F.x) < 30) {
          F.hp--;
          Sound.sfx('smite');
          this.trefferT = 0.5;
          UI.wackeln(8);
          this.bossHP = 100 * F.hp / c.hp;
          UI.toast(this.zufall(c.treffer), '#9aff9a');
          if (F.hp <= 0) {
            this.phase = 'zwischen';
            this.sphaeren = [];
            Dialog.start('felix_sieg');
            return;
          }
          F.zustand = 'sphaeren'; F.t = -0.8; F.gespawnt = 0;
          Welt.effekt('teleport', F.x, boden);
          F.x = Math.random() < 0.5 ? x0 + 20 : x1 - 20;   // weg-teleportieren
          Welt.effekt('lilaflamme', F.x, boden);
        } else if (F.t >= c.oomDauer - stufe * 0.4) {
          F.zustand = 'sphaeren'; F.t = -0.4; F.gespawnt = 0;
          UI.blase(F, this.zufall(c.manaZurueck), 2);
        }
        break;
    }
  },

  malFelix(g) {
    const F = this.felix;
    if (!F) return;
    const c = DATA.boss.felix, A = this.cfg.arena;
    const boden = Welt.bodenPixel(A.links);
    const zeit = performance.now() / 1000;
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };

    // Sphären: dunkle Kugeln mit lila Rand
    for (const k of this.sphaeren) {
      const wart = k.t < c.sphaereWarn;
      const rad = wart ? 2 + Math.round(4 * k.t / c.sphaereWarn) : 6;
      const y = boden - rad - 1;
      g.fillStyle = '#b060ff';
      for (let dy = -rad - 1; dy <= rad + 1; dy++) { const w = Math.round(Math.sqrt((rad + 1) ** 2 - dy * dy)); g.fillRect(Math.round(k.x - w), Math.round(y + dy), w * 2, 1); }
      g.fillStyle = '#1a0a26';
      for (let dy = -rad; dy <= rad; dy++) { const w = Math.round(Math.sqrt(rad * rad - dy * dy)); g.fillRect(Math.round(k.x - w), Math.round(y + dy), w * 2, 1); }
      r(k.x - 2, y - 2, 2, 2, '#e8b0ff');
      if (!wart) { g.fillStyle = 'rgba(176,96,255,0.3)'; g.fillRect(Math.round(k.x - k.dir * 14), Math.round(y - 2), 10, 4); }
    }
    // Mondsichel-Markierung am Boden + Sichel darüber
    if (F.zustand === 'mond' && F.ziel != null) {
      const p = Math.min(1, F.t / (c.mondWarn / (1 + (c.hp - F.hp) * 0.22)));
      g.fillStyle = `rgba(200,220,255,${0.3 + p * 0.5})`;
      g.fillRect(Math.round(F.ziel - 18), boden - 2, 36, 2);
      g.fillStyle = '#e8eeff';
      g.beginPath(); g.arc(F.ziel, boden - 40 - (1 - p) * 30, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1a1030';
      g.beginPath(); g.arc(F.ziel + 4, boden - 42 - (1 - p) * 30, 8, 0, Math.PI * 2); g.fill();
    }
    // Lila Aura (Flammen)
    g.fillStyle = 'rgba(170,70,255,0.22)';
    g.fillRect(Math.round(F.x - 18), boden - 40, 36, 40);
    g.fillStyle = 'rgba(200,110,255,0.18)';
    g.fillRect(Math.round(F.x - 12), boden - 32, 24, 32);
    for (let i = 0; i < 16; i++) {
      const p = (zeit * 0.9 + i / 16) % 1;
      const ax = F.x + Math.sin(i * 2.3 + zeit * 2) * 15;
      g.fillStyle = `rgba(220,120,255,${0.85 * (1 - p)})`;
      g.fillRect(Math.round(ax), Math.round(boden - 4 - p * 46), 2, 4);
    }
    // Felix selbst
    const fr = Sprites.figur('felix', DATA.npcs.felix);
    const blink = F.zustand === 'oom' && Math.floor(zeit * 8) % 2;
    const img = fr.idle[F.blick < 0 ? 'l' : 'r'];
    const wack = this.trefferT > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    g.globalAlpha = blink ? 0.55 : 1;
    g.drawImage(img, Math.round(F.x - img.width / 2 + wack), boden - 24);
    g.globalAlpha = 1;
    // Eis-Grab
    if (F.zustand === 'eis') {
      g.fillStyle = 'rgba(170,220,255,0.55)';
      g.fillRect(Math.round(F.x - 12), boden - 30, 24, 30);
      r(F.x - 12, boden - 30, 24, 1, '#e8f8ff'); r(F.x - 12, boden - 30, 1, 30, '#e8f8ff'); r(F.x + 11, boden - 30, 1, 30, '#e8f8ff');
      r(F.x - 6, boden - 26, 2, 10, '#ffffff');
    }
  },

  // Riesiger roter Pixel-Buchstabe (für „REPORT“-Regen)
  malBuchstabe(g, p, yUnten) {
    const MUSTER = {
      R: ['111.', '1..1', '111.', '1.1.', '1..1'], E: ['1111', '1...', '111.', '1...', '1111'],
      P: ['111.', '1..1', '111.', '1...', '1...'], O: ['.11.', '1..1', '1..1', '1..1', '.11.'],
      T: ['1111', '.11.', '.11.', '.11.', '.11.'], '?': ['.11.', '1..1', '..1.', '....', '..1.'],
    };
    const m = MUSTER[p.buchstabe] || MUSTER['?'];
    const z = 3, x0 = Math.round(p.x - 6), y0 = Math.round(yUnten - 15);
    g.fillStyle = '#150d1c'; g.fillRect(x0 - 1, y0 - 1, 14, 17);
    m.forEach((zeile, yy) => [...zeile].forEach((ch, xx) => { if (ch === '1') { g.fillStyle = '#ff3a4a'; g.fillRect(x0 + xx * z, y0 + yy * z, z, z); } }));
  },

  // ================= ELO-HELL-WÄCHTER (Kapitel 2) =================
  //  'inhibs'   : 3 Inhibitoren mit [E] zerstören, dabei Fäusten (weglaufen) und Bodenwellen (springen) ausweichen
  //  'reflect'  : REPORT-Buchstaben mit [E] zurückschlagen, lila „?“-Pings überspringen
  //  'klettern' : Fäuste schleudern Felsbrocken hoch → raufklettern → Schwachstelle mit [E] treffen
  eloStart() {
    const c = this.cfg;
    this.elo = {
      inhibs: c.inhibitoren.map(i => ({ x: i.x * 16 + 8, y: i.y * 16, hp: c.inhibHP, trefferT: 0 })),
      reflektiert: 0, kletterTreffer: 0, eCd: 0,
    };
    this.eloT = 0;
    this.eloPhase('inhibs');
  },
  eloAufraeumen() {
    Object.assign(this, { faeuste: [], wellen: [], briefe: [] });
    if (this.phase !== 'klettern') Welt.setzePlattformen([]);
  },
  eloPhase(p) {
    const E = this.elo;
    this.phase = p;
    this.herzen = this.maxHerzen();
    Welt.spieler.unverwundbar = 1;
    Object.assign(this, { faeuste: [], wellen: [], briefe: [], faustT: 1.5, welleT: 3, briefT: 1.2 });
    if (p === 'inhibs') this.bossHP = 100;
    if (p === 'reflect') this.bossHP = 100 - E.reflektiert * (50 / this.cfg.reflektierenNoetig);
    if (p === 'klettern') { E.brocken = []; E.brockenT = 0.8; E.brockenIdx = 0; this.bossHP = 50 - E.kletterTreffer * (50 / this.cfg.kletterTreffer); Welt.setzePlattformen([]); }
  },
  bodenY() { return Welt.bodenPixel(this.cfg.arena.links); },
  bossX() { const b = Welt.objekte.find(o => o.typ === 'boss'); return b ? b.px : 21 * 16 + 8; },

  // --- gemeinsame Angriffe: Faust (Telegraph → Einschlag) und Bodenwelle ---
  updateAngriffe(dt, faustTakt, welleTakt, nurBoden) {
    const s = Welt.spieler, boden = this.bodenY(), A = this.cfg.arena;
    const x0 = A.links * 16 + 8, x1 = A.rechts * 16 + 8;
    if (faustTakt) {
      this.faustT -= dt;
      if (this.faustT <= 0) {
        this.faustT = faustTakt * (0.8 + Math.random() * 0.4);
        this.faeuste.push({ x: Math.max(x0, Math.min(x1, s.x + (Math.random() - 0.5) * 20)), t: 0, eingeschlagen: false });
      }
    }
    const WARN = this.cfg.faustWarn;
    for (let i = this.faeuste.length - 1; i >= 0; i--) {
      const f = this.faeuste[i];
      f.t += dt;
      if (!f.eingeschlagen && f.t >= WARN) {
        f.eingeschlagen = true;
        UI.wackeln(6); Sound.sfx('rumms'); Welt.effekt('staub', f.x, boden);
        const amBoden = s.y > boden - 6;
        if (Math.abs(s.x - f.x) < 20 && (!nurBoden || amBoden)) { this.treffer(); if (!this.elo || !['inhibs', 'reflect', 'klettern'].includes(this.phase)) return true; }
      }
      if (f.t > WARN + 0.6) this.faeuste.splice(i, 1);
    }
    if (welleTakt) {
      this.welleT -= dt;
      if (this.welleT <= 0) { this.welleT = welleTakt * (0.8 + Math.random() * 0.4); this.wellen.push({ x: x1 + 20, t: 0 }); }
    }
    for (let i = this.wellen.length - 1; i >= 0; i--) {
      const w = this.wellen[i];
      w.t += dt; w.x -= this.cfg.welleTempo * dt;
      if (Math.abs(s.x - w.x) < 8 && s.y > boden - 10) { this.treffer(); if (!['inhibs', 'reflect', 'klettern'].includes(this.phase)) return true; }
      if (w.x < x0 - 30) this.wellen.splice(i, 1);
    }
    return false;
  },

  // --- Phase 1: Inhibitoren ---
  updateInhibs(dt) {
    const E = this.elo, s = Welt.spieler, c = this.cfg;
    E.eCd = Math.max(0, E.eCd - dt);
    E.inhibs.forEach(i => { i.trefferT = Math.max(0, i.trefferT - dt); });
    if (this.updateAngriffe(dt, c.faustTakt, c.welleTakt, false)) return;
    const ziel = E.inhibs.find(i => i.hp > 0 && Math.abs(s.x - i.x) < 22 && Math.abs(s.y - i.y) < 30);
    if (ziel && Input.pressed('act') && E.eCd <= 0) {
      E.eCd = 0.25; ziel.hp--; ziel.trefferT = 0.25;
      Sound.sfx('smite'); Welt.effekt('glanz', ziel.x, ziel.y);
      if (ziel.hp <= 0) { Welt.effekt('lilaflamme', ziel.x, ziel.y); UI.toast('Inhibitor zerstört!', '#9aff9a'); }
    }
    const rest = E.inhibs.filter(i => i.hp > 0).length;
    if (rest === 0) {
      this.phase = 'zwischen'; this.eloAufraeumen();
      Dialog.start(c.dialoge.nachInhibs, { danach: () => this.eloPhase('reflect') });
    }
  },

  // --- Phase 2: Zurückschlagen ---
  updateReflect(dt) {
    const E = this.elo, s = Welt.spieler, c = this.cfg, boden = this.bodenY(), bx = this.bossX();
    E.eCd = Math.max(0, E.eCd - dt);
    if (this.updateAngriffe(dt, 0, c.welleTakt * 1.6, true)) return;
    const tempo = c.briefTempo * (1 + E.reflektiert * 0.12);
    this.briefT -= dt;
    if (this.briefT <= 0) {
      this.briefT = c.briefTakt * (1 - E.reflektiert * 0.06);
      const ping = Math.random() < c.pingAnteil;
      this.briefe.push({ x: bx - 26, y: boden - 14, vx: -tempo, ping, zurueck: false, b: ping ? '?' : 'REPOT'[Math.floor(Math.random() * 5)] });
    }
    for (let i = this.briefe.length - 1; i >= 0; i--) {
      const b = this.briefe[i];
      b.x += b.vx * dt;
      const dx = b.x - s.x;
      b.imFenster = !b.zurueck && !b.ping && dx > -4 && dx < 34 && s.y > boden - 30;
      if (b.imFenster && Input.pressed('act') && E.eCd <= 0) {
        E.eCd = 0.2; b.zurueck = true; b.vx = Math.abs(b.vx) * 1.6;
        Sound.sfx('smite'); Welt.effekt('glanz', b.x, b.y + 8);
      }
      if (!b.zurueck && Math.abs(dx) < 7 && s.y > b.y - 2) {    // getroffen (nicht drübergesprungen)
        this.briefe.splice(i, 1); this.treffer();
        if (this.phase !== 'reflect') return;
        continue;
      }
      if (b.zurueck && b.x >= bx - 20) {
        this.briefe.splice(i, 1);
        E.reflektiert++; this.trefferT = 0.5; UI.wackeln(6); Sound.sfx('rumms');
        this.bossHP = 100 - E.reflektiert * (50 / c.reflektierenNoetig);
        UI.toast('Zurückgeschlagen! ' + E.reflektiert + '/' + c.reflektierenNoetig, '#9aff9a');
        if (E.reflektiert >= c.reflektierenNoetig) {
          this.phase = 'zwischen'; this.eloAufraeumen();
          Dialog.start(c.dialoge.nachReflect, { danach: () => this.eloPhase('klettern') });
          return;
        }
        continue;
      }
      if (b.x < c.arena.links * 16 - 30) this.briefe.splice(i, 1);
    }
  },

  // --- Phase 3: Klettern ---
  updateKlettern(dt) {
    const E = this.elo, s = Welt.spieler, c = this.cfg, boden = this.bodenY();
    E.eCd = Math.max(0, E.eCd - dt);
    if (this.updateAngriffe(dt, 0, c.welleTakt * 1.2, true)) return;
    // Fäuste schleudern nacheinander die Felsbrocken hoch
    if (E.brockenIdx < c.brocken.length) {
      E.brockenT -= dt;
      if (E.brockenT <= 0) {
        const b = c.brocken[E.brockenIdx++];
        const p = { x: b.x * 16, y: b.y * 16, w: b.w * 16 };   // b.x = linke Kachel-Spalte
        E.brocken.push(p);
        Welt.setzePlattformen(E.brocken.slice());
        Welt.effekt('staub', p.x + p.w / 2, boden); Sound.sfx('rumms'); UI.wackeln(4);
        E.brockenT = c.brockenTakt;
      }
    }
    const sp = this.schwachstelle();
    E.nahSchwach = Math.abs(s.x - sp.x) < 30 && Math.abs((s.y - 12) - sp.y) < 26;
    if (E.nahSchwach && Input.pressed('act') && E.eCd <= 0) {
      E.eCd = 0.5;
      E.kletterTreffer++; this.trefferT = 0.6; UI.wackeln(10);
      Sound.sfx('smite'); Welt.effekt('lilaflamme', sp.x, sp.y + 20);
      this.bossHP = 50 - E.kletterTreffer * (50 / c.kletterTreffer);
      if (E.kletterTreffer >= c.kletterTreffer) {
        this.phase = 'zwischen'; this.eloAufraeumen(); Welt.setzePlattformen([]);
        this.bossHP = 1;
        Dialog.start(c.dialoge.sieg);
        return;
      }
      // Brocken zerbröseln, alles von vorn (schneller)
      UI.toast('Volltreffer! ' + E.kletterTreffer + '/' + c.kletterTreffer + ' – die Brocken zerbröseln!', '#9aff9a');
      E.brocken.forEach(p => Welt.effekt('staub', p.x + p.w / 2, p.y));
      E.brocken = []; E.brockenIdx = 0; E.brockenT = 1.2;
      Welt.setzePlattformen([]);
    }
  },
  schwachstelle() { return { x: this.bossX() - 26, y: this.bodenY() - 62 }; },

  // Hinweis „[E]“ über dem aktuellen Ziel (für die Anzeige)
  eloHinweis() {
    if (!this.elo) return null;
    const s = Welt.spieler, E = this.elo;
    if (this.phase === 'inhibs') {
      const i = E.inhibs.find(i => i.hp > 0 && Math.abs(s.x - i.x) < 22 && Math.abs(s.y - i.y) < 30);
      return i ? { x: i.x, y: i.y - 40, text: '[E] Zerstören' } : null;
    }
    if (this.phase === 'reflect') {
      const b = this.briefe.find(b => b.imFenster);
      return b ? { x: b.x, y: b.y - 16, text: '[E] ZURÜCK!' } : null;
    }
    if (this.phase === 'klettern' && E.nahSchwach) { const sp = this.schwachstelle(); return { x: sp.x, y: sp.y - 20, text: '[E] SCHWACHSTELLE!' }; }
    return null;
  },

  // --- Zeichnen der Elo-Phasen ---
  malElo(g) {
    const E = this.elo, c = this.cfg, boden = this.bodenY(), zeit = performance.now() / 1000;
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const bx = this.bossX();
    // Inhibitoren + Schild
    const lebend = E.inhibs.filter(i => i.hp > 0);
    if (lebend.length && this.phase !== 'reflect' && this.phase !== 'klettern') {
      g.fillStyle = `rgba(90,200,255,${0.18 + 0.08 * Math.sin(zeit * 4)})`;
      g.beginPath(); g.arc(bx, boden - 40, 46, 0, Math.PI * 2); g.fill();
    }
    E.inhibs.forEach(i => {
      r(i.x - 8, i.y - 6, 16, 6, '#3a3a52');
      if (i.hp <= 0) { r(i.x - 4, i.y - 10, 8, 4, '#4a3a6a'); return; }
      if (this.phase === 'inhibs') {   // Energiestrahl zum Boss
        g.strokeStyle = `rgba(150,220,255,${0.3 + 0.2 * Math.sin(zeit * 8)})`; g.lineWidth = 1;
        g.beginPath(); g.moveTo(i.x, i.y - 20); g.lineTo(bx, boden - 40); g.stroke();
      }
      const p = 1 + Math.sin(zeit * 3 + i.x) * 1.5, flash = i.trefferT > 0;
      for (let k = 0; k < 18; k++) {
        const w = Math.round((k < 9 ? k : 18 - k) * 0.8) + 1;
        r(i.x - w, i.y - 26 - p + k, w * 2, 1, flash ? '#ffffff' : k < 6 ? '#e0c8ff' : k < 12 ? '#b070ff' : '#6a30b0');
      }
      for (let k = 0; k < c.inhibHP; k++) r(i.x - 7 + k * 5, i.y - 34, 4, 2, k < i.hp ? '#ff6a9a' : '#3a2a3a');
    });
    // Felsbrocken (Phase 3)
    (E.brocken || []).forEach(p => {
      r(p.x, p.y, p.w, 7, '#5a4a5a'); r(p.x, p.y, p.w, 2, '#8a7a8a'); r(p.x + 3, p.y + 7, p.w - 6, 3, '#3a2e3a');
      g.fillStyle = 'rgba(200,120,255,0.25)'; g.fillRect(p.x, p.y + 10, p.w, 3);
    });
    if (this.phase === 'klettern') {   // leuchtende Schwachstelle an der Stirn
      const sp = this.schwachstelle(), puls = 0.5 + 0.5 * Math.sin(zeit * 6);
      g.fillStyle = `rgba(255,220,80,${0.3 + puls * 0.3})`; g.fillRect(sp.x - 9, sp.y - 9, 18, 18);
      r(sp.x - 4, sp.y - 4, 8, 8, '#ffd24a'); r(sp.x - 2, sp.y - 2, 4, 4, '#ffffff');
    }
    // Fäuste
    (this.faeuste || []).forEach(f => {
      const WARN = c.faustWarn;
      if (f.t < WARN) {
        const q = f.t / WARN;
        g.fillStyle = `rgba(255,60,60,${0.15 + q * 0.35})`; g.fillRect(Math.round(f.x - 20), 0, 40, boden);
        g.fillStyle = `rgba(255,60,60,${0.5 + q * 0.5})`; g.fillRect(Math.round(f.x - 20), boden - 3, 40, 3);
        if (Math.floor(zeit * 10) % 2) r(f.x - 1, boden - 30, 3, 14, '#ff4a4a');
      }
      const y = f.t < WARN ? -60 + (f.t / WARN) * 20 : Math.min(boden - 30, -40 + (f.t - WARN) * 2000);
      r(f.x - 16, y, 32, 30, '#150d1c'); r(f.x - 15, y + 1, 30, 28, '#661828');
      for (let k = 0; k < 4; k++) r(f.x - 13 + k * 7, y + 22, 5, 6, '#8a2838');
    });
    // Bodenwellen
    (this.wellen || []).forEach(w => {
      for (let k = 0; k < 4; k++) r(w.x - 6 + k * 3, boden - 4 - (k % 2) * 4, 3, 4 + (k % 2) * 4, k % 2 ? '#ff6a4a' : '#c03a5a');
      g.fillStyle = 'rgba(255,100,80,0.25)'; g.fillRect(Math.round(w.x - 8), boden - 12, 16, 12);
    });
    // Buchstaben (Phase 2)
    (this.briefe || []).forEach(b => {
      if (b.imFenster) { g.fillStyle = 'rgba(255,220,80,0.4)'; g.fillRect(Math.round(b.x - 10), b.y - 2, 20, 18); }
      g.save();
      if (b.ping) { r(b.x - 7, b.y - 1, 14, 17, '#150d1c'); r(b.x - 6, b.y, 12, 15, '#7a3ab0'); }
      this.malBuchstabe(g, { x: b.x, buchstabe: b.b }, b.y + 15);
      g.restore();
    });
  },

  sieg() {
    this.phase = 'sieg';
    this.bossHP = 0;
    Spiel.setze('boss_besiegt');
  },

  // ---------------- Zeichnen (Welt-Ebene) ----------------
  // Sichtbare Energie-Wände an den Arena-Grenzen (Farbe: cfg.wandFarbe)
  malWaende(g, kam) {
    const A = this.cfg.arena, s = Welt.spieler, boden = Welt.bodenPixel(A.links);
    const farbe = this.cfg.wandFarbe || '200,80,255';
    const zeit = performance.now() / 1000;
    const rechts = this.phase === 'klettern' ? (this.cfg.kletterRechts || A.rechts) : A.rechts;
    const waende = [A.links * 16 - 1, rechts * 16 + 14];
    g.save(); g.translate(-Math.round(kam), 0);
    waende.forEach((wx, i) => {
      const nah = Math.max(0, 1 - Math.abs(s.x - wx) / 40);       // leuchtet stärker, wenn man davor steht
      g.fillStyle = `rgba(${farbe},${0.12 + nah * 0.25})`;
      g.fillRect(wx - (i ? 0 : 6), 0, 6, boden);
      for (let k = 0; k < 7; k++) {
        const a = 0.35 + 0.35 * Math.sin(zeit * 5 + k + i * 2) + nah * 0.3;
        g.fillStyle = `rgba(${farbe},${Math.min(1, a)})`;
        g.fillRect(wx - 1, (k * 31 + zeit * 40) % boden, 2, 12);
      }
      g.fillStyle = `rgba(${farbe},0.9)`; g.fillRect(wx - 3, boden - 6, 6, 6);   // Sockel
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(wx - 1, boden - 5, 2, 2);
    });
    g.restore();
  },

  malWelt(g, kam) {
    if (!this.aktiv) return;
    this.malWaende(g, kam);
    if (this.elo) { g.save(); g.translate(-Math.round(kam), 0); this.malElo(g); g.restore(); }
    if (this.felix && (this.phase === 'felix' || this.phase === 'zwischen')) {
      g.save(); g.translate(-Math.round(kam), 0); this.malFelix(g); g.restore();
    }
    const A = this.cfg.arena, W = this.SWIRLY, c = this.cfg.fuesse;
    const boden = Welt.bodenPixel(A.links);
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const zeit = performance.now() / 1000;
    g.save();
    g.translate(-Math.round(kam), 0);
    for (const k of this.swirlies) {
      if (k.t < W.WARN) {
        const p = k.t / W.WARN, n = 6 + Math.floor(p * 10);
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2 + zeit * 4;
          r(k.x + Math.cos(a) * W.RADIUS * (0.5 + p * 0.5), boden - 2 + Math.sin(a) * 3, 2, 1, p > 0.7 ? '#ff6ad8' : '#b07aff');
        }
      } else if (k.t < W.WARN + W.AKTIV) {
        g.fillStyle = 'rgba(255,90,210,0.85)';
        for (let dy = -3; dy <= 3; dy++) {
          const w = Math.round(W.RADIUS * Math.sqrt(1 - (dy * dy) / 10));
          g.fillRect(Math.round(k.x - w), boden - 2 + dy, w * 2, 1);
        }
        g.fillStyle = 'rgba(255,160,240,0.35)';
        g.fillRect(Math.round(k.x - W.RADIUS), boden - 26, W.RADIUS * 2, 24);
      }
    }
    const FALL = 0.3;
    for (const p of this.geschenke) {
      if (p.t < c.geschenkWarn + FALL) {
        // Schatten wird größer, dann fällt das Geschenk
        const q = Math.min(1, p.t / c.geschenkWarn);
        const w = Math.round(4 + q * 10);
        g.fillStyle = `rgba(0,0,0,${0.25 + q * 0.4})`;
        g.fillRect(Math.round(p.x - w), boden - 2, w * 2, 3);
        if (q > 0.5 && Math.floor(zeit * 10) % 2) r(p.x - 1, boden - 12, 2, 6, '#ff4a4a');
        if (p.t > c.geschenkWarn) {
          const f = (p.t - c.geschenkWarn) / FALL;
          const y = -12 + (boden + 12) * f;
          if (p.buchstabe) this.malBuchstabe(g, p, y);
          else { r(p.x - 7, y - 10, 14, 10, p.farbe); r(p.x - 1, y - 10, 2, 10, '#ffd24a'); r(p.x - 7, y - 6, 14, 2, '#ffd24a'); }
        }
      } else {
        g.globalAlpha = Math.max(0, 1 - (p.t - c.geschenkWarn - FALL) * 2);
        if (p.buchstabe) this.malBuchstabe(g, p, boden);
        else { r(p.x - 8, boden - 7, 16, 7, p.farbe); r(p.x - 1, boden - 7, 2, 7, '#ffd24a'); }
        for (let i = 0; i < 4; i++) r(p.x - 10 + i * 6, boden - 12 - (i % 2) * 4, 2, 2, '#fff6c0');
        g.globalAlpha = 1;
      }
    }
    g.restore();
  },
};
