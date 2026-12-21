// =====================================================================
//  INPUT – Tastatur + Touch-Buttons → einheitliche Aktionen
//  Tastenbelegung hier anpassen.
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
  let held = {}, pressed = {};

  const ALLE = new Set(Object.values(BELEGUNG).flat());

  window.addEventListener('keydown', e => {
    if (ALLE.has(e.code)) e.preventDefault();
    if (!e.repeat) neu.add(e.code);
    gehalten.add(e.code);
  });
  window.addEventListener('keyup', e => gehalten.delete(e.code));
  window.addEventListener('blur', () => gehalten.clear());

  // Touch-Buttons (nur sichtbar auf Touch-Geräten)
  function touchEinrichten() {
    const box = document.getElementById('touch');
    if (!box) return;
    const istTouch = ('ontouchstart' in window) || matchMedia('(pointer: coarse)').matches;
    if (istTouch) box.classList.add('an');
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
    for (const a in BELEGUNG) {
      held[a] = BELEGUNG[a].some(c => gehalten.has(c)) || !!touchGehalten[a];
      pressed[a] = BELEGUNG[a].some(c => neu.has(c)) || touchNeu.has(a);
    }
    neu.clear();
    touchNeu.clear();
  }

  return {
    update,
    held: a => !!held[a],
    pressed: a => !!pressed[a],
    // In Menüs: hoch/runter auch mit links/rechts (praktisch für Touch)
    menuHoch: () => !!(pressed.up || pressed.left),
    menuRunter: () => !!(pressed.down || pressed.right),
  };
})();
