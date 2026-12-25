// =====================================================================
//  INPUT – Tastatur + Touch-Buttons → einheitliche Aktionen
//  Tastenbelegung hier anpassen. Controller (Gamepad) funktioniert überall mit.
// =====================================================================
const Input = (() => {
  const BELEGUNG = {
    left: ['ArrowLeft', 'KeyA'],
    right: ['ArrowRight', 'KeyD'],
    up: ['ArrowUp', 'KeyW'],
    down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'ArrowUp', 'KeyW'],
    act: ['KeyE', 'Enter'],
    ability: ['KeyQ'],
    inv: ['KeyI'],
    log: ['KeyJ'],
    pause: ['Escape', 'KeyP'],
    mute: ['KeyM'],
    bauen: ['KeyF'],
    ult: ['KeyR'],              // Ultimate (Fracht-Eskorte), Heroische (Sturm-Nexus), Würfeln (Karussell)
    reiten: ['KeyZ', 'KeyY'],   // Reittier (Sturm-Nexus); beide, damit QWERTZ und QWERTY passen
  };

  const gehalten = new Set();   // aktuell gedrückte Tasten (code)
  const neu = new Set();        // seit letztem Frame neu gedrückt
  const touchGehalten = {};
  const touchNeu = new Set();
  let held = {}, pressed = {}, neuJetzt = new Set(), touchJetzt = new Set();

  const ALLE = new Set(Object.values(BELEGUNG).flat());

  // ---------- Getrennte Eingabe für mehrere Spieler (Schneeballschlacht) ----------
  //  l/r = laufen, s = springen, u/d = nach oben/unten zielen (d = ducken), w = werfen, k = Fähigkeit
  const GERAETE = {
    wasd: { l: ['KeyA'], r: ['KeyD'], s: ['KeyW', 'Space'], u: ['KeyW'], d: ['KeyS'], w: ['KeyE', 'KeyF'], k: ['KeyQ'] },
    pfeile: { l: ['ArrowLeft'], r: ['ArrowRight'], s: ['ArrowUp'], u: ['ArrowUp'], d: ['ArrowDown'], w: ['Period', 'Enter', 'Numpad0'], k: ['Slash', 'ShiftRight', 'NumpadDecimal'] },
  };
  GERAETE.tasten = {};   // allein an der Tastatur: beide Hälften gelten
  for (const a in GERAETE.wasd) GERAETE.tasten[a] = GERAETE.wasd[a].concat(GERAETE.pfeile[a]);
  const TOUCH = { l: 'left', r: 'right', u: 'up', d: 'down', s: 'jump', w: 'act', k: 'ability' };
  const SPIEL_TASTEN = new Set(Object.values(GERAETE.tasten).flat());

  // ---------- Controller ----------
  //  Belegung nach „Standard“-Layout: 0=A 1=B 2=X 3=Y 4=LB 5=RB 7=RT 8=Zurück 9=Start 12–15=Steuerkreuz
  const pads = {};          // Nummer → { jetzt: {…}, vorher: {…} }
  let padGesehen = false;
  function padsLesen() {
    let liste = [];
    try { liste = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* gesperrt */ }
    for (let i = 0; i < 4; i++) {
      const p = liste[i];
      if (!p || !p.connected) { delete pads[i]; continue; }
      const b = n => !!(p.buttons[n] && p.buttons[n].pressed), ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      const jetzt = { l: ax < -0.4 || b(14), r: ax > 0.4 || b(15), u: ay < -0.5 || b(12), d: ay > 0.5 || b(13), s: b(0), w: b(2) || b(1) || b(5) || b(7), k: b(3) || b(4),
        a: b(0), b: b(1), x: b(2), y: b(3), lb: b(4), rb: b(5), rt: b(7), zurueck: b(8), start: b(9) };
      if (!padGesehen && Object.values(jetzt).some(Boolean)) padGesehen = true;
      pads[i] = { jetzt, vorher: pads[i] ? pads[i].jetzt : jetzt };
    }
  }
  // Im normalen Spiel steuert jeder Controller die Figur. In Menüs und Dialogen bestätigt A.
  function padAktion(a, p) {
    const menue = Spiel.szene !== 'spiel' || !!UI.overlay || Dialog.aktiv;
    switch (a) {
      case 'left': return p.l; case 'right': return p.r; case 'up': return p.u; case 'down': return p.d;
      case 'jump': return p.a; case 'act': return p.x || p.b || (menue && p.a); case 'ability': return p.y;
      case 'ult': return p.rb; case 'reiten': return p.lb; case 'bauen': return p.rt; case 'inv': return p.zurueck; case 'pause': return p.start;
    }
    return false;
  }

  window.addEventListener('keydown', e => {
    if (ALLE.has(e.code) || (window.Spiel && window.Spiel.szene === 'schnee' && SPIEL_TASTEN.has(e.code))) e.preventDefault();
    if (!e.repeat) neu.add(e.code);
    gehalten.add(e.code);
  });
  window.addEventListener('keyup', e => gehalten.delete(e.code));
  window.addEventListener('blur', () => gehalten.clear());

  // Touch-Buttons (nur sichtbar auf Touch-Geräten)
  let istFinger = false;
  function touchEinrichten() {
    const box = document.getElementById('touch');
    if (!box) return;
    const istTouch = ('ontouchstart' in window) || matchMedia('(pointer: coarse)').matches;
    if (istTouch) { box.classList.add('an'); istFinger = true; }
    box.querySelectorAll('[data-k]').forEach(el => {
      const k = el.dataset.k;
      const an = e => { e.preventDefault(); touchGehalten[k] = true; touchNeu.add(k); el.classList.add('gedrueckt'); };
      const aus = e => { e.preventDefault(); touchGehalten[k] = false; el.classList.remove('gedrueckt'); };
      el.addEventListener('pointerdown', an);
      el.addEventListener('pointerup', aus);
      el.addEventListener('pointercancel', aus);
      el.addEventListener('pointerleave', aus);
    });
  }
  window.addEventListener('DOMContentLoaded', touchEinrichten);

  // Einmal pro Frame aufrufen
  function update() {
    held = {}; pressed = {};
    padsLesen();
    neuJetzt = new Set(neu); touchJetzt = new Set(touchNeu);
    for (const a in BELEGUNG) {
      held[a] = BELEGUNG[a].some(c => gehalten.has(c)) || !!touchGehalten[a];
      pressed[a] = BELEGUNG[a].some(c => neu.has(c)) || touchNeu.has(a);
      for (const i in pads) { const j = padAktion(a, pads[i].jetzt); if (j) { held[a] = true; if (!padAktion(a, pads[i].vorher)) pressed[a] = true; } }
    }
    neu.clear();
    touchNeu.clear();
  }

  // Zustand eines Geräts: 'tasten' | 'wasd' | 'pfeile' | 'pad0' … 'pad3'.  x = gehalten, xP = gerade gedrückt
  function geraet(id) {
    const o = {};
    if (id && id.startsWith('pad')) {
      const p = pads[+id.slice(3)];
      for (const a of ['l', 'r', 's', 'u', 'd', 'w', 'k']) { o[a] = !!p && p.jetzt[a]; o[a + 'P'] = !!p && p.jetzt[a] && !p.vorher[a]; }
      return o;
    }
    const G = GERAETE[id] || {};
    for (const a in G) {
      const t = id !== 'pfeile' && TOUCH[a];
      o[a] = G[a].some(c => gehalten.has(c)) || !!(t && touchGehalten[t]);
      o[a + 'P'] = G[a].some(c => neuJetzt.has(c)) || !!(t && touchJetzt.has(t));
    }
    return o;
  }

  return {
    update, geraet,
    neuTaste: c => neuJetzt.has(c),
    tippe: a => { touchNeu.add(a); },          // Antippen eines Menüpunkts wirkt wie die passende Taste
    get finger() { return istFinger; },        // Handy/Tablet? Dann andere Hinweistexte
    get pads() { return Object.keys(pads).map(i => 'pad' + i); },
    get padGenutzt() { return padGesehen; },
    held: a => !!held[a],
    pressed: a => !!pressed[a],
    // In Menüs: hoch/runter auch mit links/rechts (praktisch für Touch)
    menuHoch: () => !!(pressed.up || pressed.left),
    menuRunter: () => !!(pressed.down || pressed.right),
  };
})();
