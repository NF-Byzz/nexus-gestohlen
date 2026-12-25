// =====================================================================
//  ARCADE – Boss-Rush, „Watch your feet!“ endlos, Smite-Profi
//  REKORDE – Bestwerte und Trophäen (eigener Speicher, unabhängig vom Spielstand)
//  Herausforderungs-Links: ?c=feet-48.3-patze  (Modus – Wert – Figur, kein Server nötig)
// =====================================================================
const Rekorde = (() => {
  const KEY = 'nexusGestohlen_rekorde';
  let d = { best: {}, erfolge: {}, figuren: [] };
  try { d = Object.assign(d, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* leer anfangen */ }
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* privater Modus */ } };
  const T = () => DATA.arcade.trophaeen;

  function erfolg(id, leise) {
    if (!T()[id] || d.erfolge[id]) return false;
    d.erfolge[id] = 1; sichern();
    if (!leise) { UI.toast('★ TROPHÄE: ' + T()[id].name, '#ffd24a'); Sound.sfx('legendaer'); }
    return true;
  }
  // true = neuer Bestwert
  function best(modus, wert, figur, mehr = {}) {
    const a = d.best[modus], hoch = DATA.arcade.modi[modus].hoch;
    if (a && (hoch ? wert <= a.wert : wert >= a.wert)) return false;
    d.best[modus] = Object.assign({ wert, figur }, mehr); sichern(); return true;
  }
  const FALL = {
    kapitel(e, l) { erfolg(e.id, l); if (e.id === 'k1' && !d.figuren.includes(e.figur)) { d.figuren.push(e.figur); sichern(); } if (d.figuren.length >= 4) erfolg('vier', l); },
    funde(e, l) { erfolg({ k1: 'eier1', k2: 'eier2', k3: 'eier3' }[e.kapitel], l); },
    schneeSpiel(e) {
      if (e.menschen >= 2) erfolg('duell'); if (e.menschen >= 3) erfolg('lobby');
      for (const k of e.leute) if (k.geraet) { if (k.stat.ko >= 5) erfolg('penta'); if (k.stat.sturz >= 4) erfolg('sturz'); }
    },
  };
  const melde = (n, e, leise) => FALL[n] && FALL[n](e, leise);
  function leiter(punkte, stufe, zeit, figur) {
    if (!(punkte > 0)) return false;   // null Punkte sind kein Rekord
    if (stufe >= DATA.schnee.leiter.length) erfolg('leiter');
    Arcade.pruefe('leiter', punkte); return best('leiter', punkte, figur, { stufe });
  }
  // Wer schon vor den Trophäen gespielt hat, bekommt sie aus dem Spielstand nachgereicht
  function nachholen() {
    const FERTIG = { k1: 'felix_besiegt', k2: 'elo_besiegt', k3: 'finale_geschafft' };
    for (const k in FERTIG) {
      const s = spielstand(k); if (!s || !s.flags) continue;
      if (s.flags[FERTIG[k]] || (k === 'k3' && s.quests && s.quests.k3q7 && s.quests.k3q7.fertig)) melde('kapitel', { id: k, figur: s.figur }, true);
      const f = Object.keys(DATA.funde).filter(x => (DATA.funde[x].kapitel || 'k3') === k);
      if (f.every(x => s.flags['fund_' + x])) melde('funde', { kapitel: k }, true);
    }
  }
  function spielstand(k) { try { return JSON.parse(localStorage.getItem(Spiel.speicherKey(k))); } catch (e) { return null; } }
  return {
    erfolg, best, melde, leiter, nachholen, spielstand,
    hat: id => !!d.erfolge[id], anzahl: () => Object.keys(T()).filter(k => d.erfolge[k]).length, gesamt: () => Object.keys(T()).length,
    bestwert: m => d.best[m] || null,
    stand: () => ({ leiter: d.best.leiter ? { punkte: d.best.leiter.wert, stufe: d.best.leiter.stufe, figur: d.best.leiter.figur } : null }),
  };
})();
window.Rekorde = Rekorde;

const Arcade = (() => {
  const C = () => DATA.arcade, A = () => Spiel.arcade;
  let ende = null, pause = null, ziel = null;   // ziel = Herausforderung aus dem Link

  // ---------- Werte und Links ----------
  const zeit = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') + ',' + Math.floor(s * 10 % 10);
  function format(m, w) { const e = C().modi[m].einheit; return e === 'zeit' ? zeit(w) + ' min' : e === 's' ? String(w).replace('.', ',') + ' s' : w + ' ' + e; }
  function ausLink() {
    const r = /[?&]c=([a-z]+)-(\d{1,6}(?:\.\d)?)-([a-z]+)/.exec(location.search); if (!r) return null;
    const [, modus, w, figur] = r; if (!C().modi[modus] || !DATA.schnee.figuren[figur]) return null;
    return { modus, wert: +w, figur };
  }
  function link(m, w, figur) {
    const lokal = !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname);
    return (lokal ? C().webseite : location.origin + location.pathname) + '?c=' + m + '-' + w + '-' + figur;
  }
  function teilen(m, w, figur) {
    const name = (DATA.figuren[figur] || DATA.npcs[figur]).name, url = link(m, w, figur);
    const text = 'Nexus gestohlen: ' + C().modi[m].satz.replace('{w}', format(m, w)) + ' mit ' + name + '. Schlag das: ' + url;
    const fertig = () => { UI.toast('Kopiert! Jetzt ab damit in den Gruppenchat.', '#9aff9a'); Sound.sfx('quest'); };
    const haendisch = () => { try { window.prompt('Zum Kopieren:', text); } catch (e) { /* gesperrt */ } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(fertig, haendisch); else haendisch();
    return text;
  }
  // Herausforderung geschlagen? Ergebnis: null | { da: bool, wert, name }
  function pruefe(m, w) {
    if (!ziel || ziel.modus !== m) return null;
    const da = C().modi[m].hoch ? w > ziel.wert : w < ziel.wert; if (da) Rekorde.erfolg('herausforderung');
    return { da, wert: ziel.wert, name: (DATA.figuren[ziel.figur] || DATA.npcs[ziel.figur]).name };
  }

  // ---------- Start ----------
  function start(modus, figur) {
    Object.assign(Spiel, {
      arcade: { modus, figur, t: 0, tode: 0, etappe: -1, spaeter: null, vorher: (A() && A().vorher) || Spiel.kapitel, fertig: false },
      figur, flags: { betreten_baron: true, betreten_k2_diamant: true }, inv: [], quests: {}, questReihenfolge: [], stats: { spielzeit: 0 }, lp: 0, liga: 0, jukebox: null, szene: 'spiel', kapitel: 'k1',
    });
    Dialog.aktiv = false; Dialog.cur = null; if (UI.overlay) UI.schliessen();
    if (modus === 'rush') return naechste();
    Spiel.wechsleGebiet('baron', 'links', true); Spiel.fade = null;
    Welt.spieler.x = 9 * 16;
    const I = modus === 'feet' ? { name: 'WATCH YOUR FEET!', titel: 'Arcade · endlos', farbe: '#a02a8a', bild: 'marian', spruch: 'Marian: „Ich sag es nur EINMAL. Pro Sekunde.“' } : { name: 'SMITE-PROFI', titel: 'Arcade · endlos', farbe: '#2a7a4a', bild: 'david', spruch: 'David: „Das ist reine Statistik. Und Panik.“' };
    Regie.intro(Object.assign(I, { danach: () => { if (modus === 'feet') BossKampf.start('arcadeFeet'); else { BossKampf.cfgKey = 'arcadeSmite'; BossKampf.aktiv = true; BossKampf.felix = BossKampf.elo = null; BossKampf.starteSmite(); } } }));
  }
  function naechste() {
    const a = A(); a.etappe++; const e = C().rush[a.etappe];
    if (!e) return fertig(Math.round(a.t * 10) / 10);
    Spiel.kapitel = e.kapitel; BossKampf.aktiv = false;
    if (e.gebiet) { Spiel.wechsleGebiet(e.gebiet, 'links', true); Spiel.fade = null; }
    if (e.felix) Spiel.setze('felix_raus');
    const boss = Welt.objekte.find(o => o.typ === 'boss');
    Regie.intro(Object.assign({ bild: e.intro.bild || (boss && Welt.objektBild(boss, 104, 100)) }, e.intro, { danach: () => { if (e.felix) { BossKampf.cfgKey = 'boss'; BossKampf.elo = null; BossKampf.felix = null; BossKampf.starteFelix(); } else BossKampf.start(e.boss); } }));
  }
  // Die Boss-Kämpfe rufen zwischen den Phasen Dialoge auf. In der Arcade wird nicht geredet.
  function dialog(id, opts) {
    const a = A(); if (!a) return false;
    const elo = DATA.eloboss.dialoge;
    if (a.modus === 'feet') { if (id === 'boss_tod') fertig(Math.floor(BossKampf.t * 10) / 10); return true; }
    if (id === 'boss_phase3' || id === 'felix_sieg' || id === elo.sieg) { a.spaeter = { t: 0.9, f: naechste }; Sound.sfx('legendaer'); Welt.effektBei('spieler', 'konfetti'); return true; }
    if (id === 'boss_tod' || id === 'felix_tod' || id === elo.tod) { a.tode++; UI.toast(Spiel.text(C().todSpruch), '#ff9a9a'); }
    a.spaeter = { t: 0.6, f: opts.danach || (() => {}) };
    return true;
  }
  function update(dt) {
    const a = A(); if (!a || a.fertig) return;
    if (BossKampf.aktiv) a.t += dt;
    if (a.spaeter && (a.spaeter.t -= dt) <= 0) { const f = a.spaeter.f; a.spaeter = null; f(); }
    if (a.modus === 'feet') { const c = DATA.arcadeFeet.fuesse, t = BossKampf.t; c.swirlyTakt = Math.max(0.2, 0.72 - t * 0.0065); c.geschenkTakt = Math.max(0.42, 1.3 - t * 0.011); c.geschenkWarn = Math.max(0.55, 0.9 - t * 0.004); }
    if (a.modus === 'smite' && BossKampf.smite) {
      const s = DATA.arcadeSmite.smite, n = BossKampf.smite.runde; s.zone = s.zoneDavid = Math.max(0.055, 0.2 - n * 0.008);
      if ((Spiel.stats.smiteFails || 0) >= 3) fertig(n);
    }
  }
  function fertig(wert) {
    const a = A(); a.fertig = true; a.wert = wert; BossKampf.reset(); Regie.reset();
    a.duell = pruefe(a.modus, wert); a.rekord = wert > 0 && Rekorde.best(a.modus, wert, a.figur, { tode: a.tode });
    if (a.modus === 'rush') { Rekorde.erfolg('rush'); if (!a.tode) Rekorde.erfolg('rushClean'); }
    if (a.modus === 'feet' && wert >= 45) Rekorde.erfolg('feet');
    if (a.modus === 'smite' && wert >= 12) Rekorde.erfolg('smite');
    Sound.sfx(a.modus === 'rush' || a.rekord ? 'legendaer' : 'tod'); UI.oeffne('arcade_ende');
  }
  function zumTitel() {
    const a = A(); if (a) Spiel.kapitel = a.vorher; Spiel.arcade = null; BossKampf.reset(); Regie.reset(); if (UI.overlay) UI.schliessen();
    Object.assign(Spiel, { figur: null, flags: {}, szene: 'titel', fade: null }); Titel.zurueck();
  }

  // ---------- Anzeige ----------
  function malHUD() {
    const a = A(); if (!a || a.fertig || UI.overlay) return; const h = UI.h, m = C().modi[a.modus];
    const w = a.modus === 'rush' ? zeit(a.t) : a.modus === 'feet' ? (Math.floor(BossKampf.t * 10) / 10).toFixed(1).replace('.', ',') + ' s' : (BossKampf.smite ? BossKampf.smite.runde : 0) + ' Smites';
    h.panel(300, 18, 80, 26, h.GOLD, 'rgba(14,8,26,.85)'); h.text(m.name, 340, 20.5, 4.8, '#cfc6e8', 'center', false); h.text(w, 340, 27, 10, '#ffffff', 'center');
    if (a.modus === 'rush') h.text('Tode: ' + a.tode, 340, 38, 4.4, '#ff9a9a', 'center', false);
    if (a.modus === 'smite') for (let i = 0; i < 3; i++) h.text('♥', 8 + i * 11, 14, 10, i < 3 - (Spiel.stats.smiteFails || 0) ? '#ff4a6a' : '#4a3a4a');
    if (ziel && ziel.modus === a.modus) h.text('Ziel: ' + format(ziel.modus, ziel.wert), 340, 46, 5, h.GOLD, 'center');
  }
  const KNOEPFE = ['Nochmal', 'Freunde herausfordern', 'Zum Titel'];
  UI.registriere('arcade_ende', {
    start() { ende = { t: 0, sel: 0 }; },
    update(dt) {
      ende.t += dt; const a = A(); if (!a) return UI.schliessen();
      if (Input.pressed('up') || Input.pressed('left')) { ende.sel = (ende.sel + 2) % 3; Sound.sfx('klick'); }
      if (Input.pressed('down') || Input.pressed('right')) { ende.sel = (ende.sel + 1) % 3; Sound.sfx('klick'); }
      if (Input.pressed('pause')) return zumTitel();
      if (ende.t > 0.7 && Input.pressed('act')) { if (ende.sel === 0) start(a.modus, a.figur); else if (ende.sel === 1) teilen(a.modus, a.wert, a.figur); else zumTitel(); }
    },
    mal() {
      const a = A(); if (!a) return; const h = UI.h, M = h.M, m = C().modi[a.modus], b = Rekorde.bestwert(a.modus);
      M.fillStyle = 'rgba(8,4,18,.78)'; M.fillRect(h.X(0), h.Y(0), 384 * h.S, 208 * h.S); h.panel(82, 22, 220, 164, a.rekord ? h.GOLD : '#8a6ac0', 'rgba(30,18,52,.96)');
      h.text(m.name.toUpperCase(), 192, 29, 10, h.GOLD, 'center'); Regie.malBild(a.figur, 162, 44, 60, 44);
      h.text(format(a.modus, a.wert), 192, 92 - Math.max(0, 0.25 - ende.t) * 40, 17, '#ffffff', 'center');
      if (a.rekord) h.text('NEUER BESTWERT!', 192, 112, 8, Math.floor(ende.t * 4) % 2 ? h.GOLD : '#ffffff', 'center'); else if (b) h.text('Dein Bestwert: ' + format(a.modus, b.wert), 192, 113, 6, '#b8e0ff', 'center');
      if (a.duell) h.text(a.duell.da ? 'HERAUSFORDERUNG GESCHLAGEN! ' + a.duell.name + ' hatte ' + format(a.modus, a.duell.wert) : a.duell.name + ' liegt noch vorn: ' + format(a.modus, a.duell.wert), 192, 124, 5.6, a.duell.da ? '#9aff9a' : '#ff9a9a', 'center', false);
      else if (a.modus === 'rush') h.text(a.tode ? 'Tode: ' + a.tode : 'Ohne Tod! Marian weint vor Freude.', 192, 124, 5.6, a.tode ? '#ff9a9a' : '#9aff9a', 'center', false);
      KNOEPFE.forEach((k, i) => { UI.feld(82, 135 + i * 13, 220, 13, () => { if (ende.t > 0.7) { ende.sel = i; Input.tippe('act'); } }); h.text((i === ende.sel ? '▸ ' : '') + k + (i === ende.sel ? ' ◂' : ''), 192, 138 + i * 13, 7.5, i === ende.sel ? h.GOLD : '#d8d0f0', 'center'); });
    },
  });
  const P = ['Weiter', 'Neu starten', 'Zum Titel'];
  UI.registriere('arcade_pause', {
    start() { pause = { sel: 0 }; },
    update() {
      if (Input.pressed('up')) { pause.sel = (pause.sel + 2) % 3; Sound.sfx('klick'); } if (Input.pressed('down')) { pause.sel = (pause.sel + 1) % 3; Sound.sfx('klick'); }
      if (Input.pressed('pause')) return UI.schliessen();
      if (Input.pressed('act')) { const a = A(); UI.schliessen(); if (pause.sel === 1) start(a.modus, a.figur); if (pause.sel === 2) zumTitel(); }
    },
    mal() { const h = UI.h; h.panel(122, 64, 140, 72, h.GOLD); h.text('PAUSE', 192, 70, 10, h.GOLD, 'center'); P.forEach((o, i) => { UI.feld(122, 87 + i * 13, 140, 13, () => { pause.sel = i; Input.tippe('act'); }); h.text((i === pause.sel ? '▸ ' : '') + o + (i === pause.sel ? ' ◂' : ''), 192, 90 + i * 13, 7, i === pause.sel ? h.GOLD : '#ffffff', 'center'); }); },
  });

  return { start, update, dialog, malHUD, format, zeit, teilen, pruefe, zumTitel, link, ausLink, get ziel() { return ziel; }, set ziel(z) { ziel = z; } };
})();
window.Arcade = Arcade;
