// =====================================================================
//  LEINWAND – offizielle Videos im YouTube-Player (Taverne und Konzert)
//  Es wird nichts kopiert: Der Player streamt vom Kanal des Künstlers.
//  Regeln von YouTube: mindestens 200 x 200 Pixel, immer sichtbar, nichts davor.
//  Deshalb pausiert das Video, sobald ein anderes Fenster (Duell, Inventar ...) aufgeht.
//  YouTube wird erst geladen, wenn man ein Lied auswählt. Daten: DATA.offiziell
// =====================================================================
const Leinwand = (() => {
  let box = null, pl = null, bereit = false, soll = null, laut = null, seit = 0, probe = { v: -1, t: 0 };
  const jetzt = () => performance.now() / 1000;
  const lied = id => (DATA.offiziell || {})[id];
  const geht = id => !!lied(id) && !lied(id).fehlt && /^https?:$/.test(location.protocol);

  function laden() {
    if (box) return;
    box = document.createElement('div'); box.id = 'leinwand';
    box.style.cssText = 'position:fixed;display:none;background:#000;z-index:5'; box.innerHTML = '<div id="leinwandPlayer"></div>'; document.body.appendChild(box);
    const bauen = () => { pl = new YT.Player('leinwandPlayer', { width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', videoId: soll ? lied(soll.id).yt : undefined,
      playerVars: { autoplay: 0, playsinline: 1, rel: 0, origin: location.origin }, events: { onReady: () => { bereit = true; laut = null; if (soll) starten(); }, onError: fehler, onStateChange: ende } }); };
    if (window.YT && YT.Player) return bauen();
    window.onYouTubeIframeAPIReady = bauen;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = fehler; document.head.appendChild(s);
  }
  // Video gesperrt, kein Netz oder Werbeblocker: eingebaute Melodie spielen
  function fehler() { if (!soll) return; if (lied(soll.id)) lied(soll.id).fehlt = true; soll = null; verstecken(); UI.toast('Das Video lädt nicht. Der Hai summt die Melodie selbst.', '#ffb0a0'); }
  function ende(e) { if (e.data === 0 && soll && soll.ort === 'taverne') { pl.seekTo(0, true); pl.playVideo(); } }
  function starten() { probe = { v: -1, t: 0 }; seit = jetzt(); platz(); pl.loadVideoById({ videoId: lied(soll.id).yt, startSeconds: 0 }); }
  function verstecken() { if (box) box.style.display = 'none'; if (bereit) pl.pauseVideo(); }
  function platz() {
    const h = UI.h, c = document.getElementById('spiel').getBoundingClientRect(), f = c.width / document.getElementById('spiel').width, u = h.S * f;   // u = CSS-Pixel pro Spielpixel
    const w = Math.max(200, 124 * u), hoch = Math.max(200, w * 9 / 16), touch = document.getElementById('touch').classList.contains('an');
    let y = h.Y(soll.ort === 'taverne' ? 72 : 54) * f; y = Math.max(4, Math.min(y, innerHeight - hoch - (touch ? 92 : 4)));
    let x = Math.max(0, h.X(3) * f); const unten = innerHeight - h.Y(208) * f, rand = h.X(0) * f;
    if (!touch && unten >= hoch + 8) { y = h.Y(208) * f + 4; x = (innerWidth - w) / 2; }        // hohes Fenster: unter das Spiel
    else if (rand >= w + 8) { x = rand - w - 4; y = (innerHeight - hoch) / 2; }                 // breites Fenster: links daneben
    Object.assign(box.style, { display: 'block', left: x + 'px', top: y + 'px', width: w + 'px', height: hoch + 'px' });
  }

  // Jeden Frame aus musikWaehlen(): gewünschtes Video oder null. ort: 'taverne' | 'konzert', nr: neuer Durchlauf
  function zeige(w) {
    if (!w) { if (soll) { if (soll.ort === 'taverne') pause = soll; soll = null; verstecken(); } return; }
    if (!soll || soll.id !== w.id || soll.ort !== w.ort || soll.nr !== w.nr) {
      const weiter = pause && w.ort === 'taverne' && pause.id === w.id; pause = null; soll = w; laden();
      if (bereit) { if (weiter) { platz(); seit = jetzt(); pl.playVideo(); } else starten(); } else seit = jetzt();
    }
    if (bereit) {
      platz(); const v = Sound.an ? Math.round(Sound.stufen.musik * 6) : 0; if (v !== laut) { laut = v; pl.setVolume(v); v ? pl.unMute() : pl.mute(); }
    } else if (jetzt() - seit > 12) fehler();
  }
  let pause = null;
  // Abspielposition in Sekunden, null solange nichts läuft (Laden, Werbung, Pause)
  function position() {
    if (!bereit || !soll || pl.getPlayerState() !== 1) { probe.v = -1; return null; }
    const v = pl.getCurrentTime(), t = jetzt(); if (!(v > 0)) return null;
    if (v !== probe.v) probe = { v, t };                      // YouTube meldet nur alle paar Zehntel, dazwischen selbst weiterzählen
    return probe.v + Math.min(0.6, t - probe.t);
  }
  // Klick ins Video: Tasten danach wieder ans Spiel geben
  addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (a && a.tagName === 'IFRAME') { a.blur(); window.focus(); } }, 250));
  return { zeige, position, geht, get aktiv() { return !!soll; }, get wartet() { return !!soll && position() == null; }, get zustand() { return { soll, bereit, st: bereit ? pl.getPlayerState() : null }; } };
})();
window.Leinwand = Leinwand;
