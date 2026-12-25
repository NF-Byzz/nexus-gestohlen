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

  // Erst bauen, wenn YouTube geladen ist UND noch ein Lied gewünscht wird (man kann vorher schon wieder weggegangen sein)
  function bauen() {
    if (pl || !soll || !(window.YT && YT.Player)) return;
    pl = new YT.Player('leinwandPlayer', { width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', videoId: lied(soll.id).yt,
      playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, playsinline: 1, rel: 0, origin: location.origin }, events: { onReady: () => { bereit = true; laut = null; if (soll) starten(); }, onError: fehler, onStateChange: ende } });
  }
  function laden() {
    if (box) return bauen();
    box = document.createElement('div'); box.id = 'leinwand';
    box.style.cssText = 'position:fixed;display:none;background:#000;z-index:5'; box.innerHTML = '<div id="leinwandPlayer"></div><i></i><i></i><i></i><i></i><b></b>'; document.body.appendChild(box);
    if (window.YT && YT.Player) return bauen();
    window.onYouTubeIframeAPIReady = bauen;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = fehler; document.head.appendChild(s);
  }
  // Video gesperrt, kein Netz oder Werbeblocker: eingebaute Melodie spielen
  function fehler() { if (!soll) return; if (lied(soll.id)) lied(soll.id).fehlt = true; soll = null; verstecken(); UI.toast('Das Video lädt nicht. Der Hai summt die Melodie selbst.', '#ffb0a0'); }
  function ende(e) { if (e.data === 0 && soll && soll.ort === 'taverne') { pl.seekTo(0, true); pl.playVideo(); } }
  function starten() { probe = { v: -1, t: 0 }; seit = jetzt(); einflug = 0; gespraech = Dialog.aktiv ? 1 : 0; platz(); pl.loadVideoById({ videoId: lied(soll.id).yt, startSeconds: 0 }); }
  function verstecken() { if (box) box.style.display = 'none'; if (bereit) pl.pauseVideo(); }

  // ---------- Aussehen: Holzrahmen mit Schild, in der Taverne getragen von zwei Boom-Bots ----------
  const BREIT = 119, KLEIN = 2.9;                 // Breite in Spielpixeln; unter KLEIN CSS-Pixeln pro Spielpixel wird es zu eng im Bild
  let ort = null, gespraech = 0, einflug = 0, tMal = 0, stil = '';
  const weich = p => p * p * (3 - 2 * p);
  function platz() {
    const h = UI.h, cv = document.getElementById('spiel'), f = cv.getBoundingClientRect().width / cv.width, u = h.S * f;   // u = CSS-Pixel pro Spielpixel
    const t = jetzt(), dt = Math.min(0.1, t - tMal); tMal = t;
    let w = Math.max(200, BREIT * u); const hoch = Math.max(200, w * 9 / 16), touch = document.getElementById('touch').classList.contains('an');
    let x, y; ort = null;
    if (soll.ort === 'konzert') { x = 4.5; y = 61; }
    else {
      // Hängt an der Bühne. Geht man weg, tragen die Bots sie am Bildrand mit. Bei Gesprächen machen sie Platz.
      gespraech = Math.max(0, Math.min(1, gespraech + (Dialog.aktiv ? dt : -dt) * 2.2)); einflug = Math.min(1, einflug + dt * 1.4);
      const b = Welt.objekte.find(o => o.art === 'buehne'), frei = Math.max(7, Math.min(384 - BREIT - 7, (b ? b.px : 192) - Welt.kamX - BREIT / 2)), p = weich(gespraech), e = weich(einflug);
      x = frei + (7 - frei) * p; const oben = Math.min(55, Math.max(30, 137 - hoch / u)); y = oben + (76 - oben) * p;   // kleine Fenster: höher hängen, damit niemand verdeckt wird
      x = (x + BREIT + 20) * e - BREIT - 20;
    }
    let px = h.X(x) * f, py = h.Y(y) * f; const unten = innerHeight - h.Y(208) * f, rand = h.X(0) * f, r = 5 * u;
    const aussen = u < KLEIN && (touch ? (h.Y(0) * f >= hoch + 14 * u + 58 ? 'oben' : null) : unten >= hoch + 14 * u ? 'unten' : rand >= w + 2 * r ? 'links' : null);
    if (aussen === 'unten') { w = Math.min(innerWidth - 2 * r, hoch * 16 / 9); px = (innerWidth - w) / 2; py = h.Y(208) * f + r + 4; }
    else if (aussen === 'oben') { w = Math.min(innerWidth - 2 * r, hoch * 16 / 9); px = (innerWidth - w) / 2; py = h.Y(0) * f - hoch - 13 * u; }   // Handy hochkant: über das Spiel, unter die Knöpfe
    else if (aussen === 'links') { px = rand - w - r; py = (innerHeight - hoch) / 2; }
    else { py = Math.max(r, Math.min(py, innerHeight - hoch - r - (touch ? 88 : 0))); ort = { x: (px / f - h.X(0)) / h.S, y: (py / f - h.Y(0)) / h.S, b: w / u, h: hoch / u }; }
    Object.assign(box.style, { display: 'block', left: Math.round(px) + 'px', top: Math.round(py) + 'px', width: Math.round(w) + 'px', height: Math.round(hoch) + 'px' });
    rahmen(u);
  }
  function rahmen(u) {
    const titel = soll.ort === 'konzert' ? '' : '♪ ' + (DATA.lieder.find(l => l.id === soll.id) || { titel: '' }).titel.replace(/\s*\(.*\)/, '') + ' · Bard Shark';
    const neu = u.toFixed(2) + titel; if (neu === stil) return; stil = neu; const q = n => n * u + 'px';
    box.style.boxShadow = [[1, '#150b08'], [2, '#5a3420'], [3.4, '#8a5c34'], [4, '#c88a54'], [5, '#150b08']].map(([n, c]) => `0 0 0 ${q(n)} ${c}`).join(',');
    box.querySelectorAll('i').forEach((b, i) => { b.style.cssText = `position:absolute;pointer-events:none;width:${q(2)};height:${q(2)};background:#ffd24a;box-shadow:${q(0.5)} ${q(0.5)} 0 #3a2212;${i % 2 ? 'right' : 'left'}:${q(-3.6)};${i < 2 ? 'top' : 'bottom'}:${q(-3.6)}`; });
    const s = box.querySelector('b'); s.textContent = titel;
    s.style.cssText = `position:absolute;pointer-events:none;display:${titel ? 'block' : 'none'};left:50%;transform:translateX(-50%);top:calc(100% + ${q(3.4)});padding:${q(1.2)} ${q(4)};white-space:nowrap;font:bold ${q(4.6)}/1 Consolas,"Lucida Console",Menlo,"Courier New",monospace;color:#ffd24a;background:#3a2212;box-shadow:0 0 0 ${q(0.8)} #c88a54,0 0 0 ${q(1.6)} #150b08`;
  }
  // In der Spielwelt: Lichtschein und die zwei Träger. Wird jeden Frame gezeichnet und setzt dabei auch den Player.
  function malWelt(g) {
    if (!soll || !bereit) { ort = null; return; }
    platz(); if (!ort || soll.ort !== 'taverne') return;
    const { x, y, b, h } = ort, t = jetzt(), mx = x + b / 2, an = pl.getPlayerState() === 1, fl = an ? 0.13 + 0.03 * Math.sin(t * 7) + 0.02 * Math.sin(t * 17) : 0.05;
    const v = g.createRadialGradient(mx, y + h / 2, 30, mx, y + h / 2, 105); v.addColorStop(0, `rgba(170,210,255,${fl * 1.6})`); v.addColorStop(1, 'rgba(170,210,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 384, 208);
    g.fillStyle = `rgba(190,220,255,${fl})`; g.beginPath(); g.ellipse(mx, 178, b * 0.55, 7, 0, 0, 6.29); g.fill();
    for (const s of [0, 1]) {
      const bx = Math.round(x + (s ? b - 14 : 14)), by = Math.round(y - 17 + Math.sin(t * 5 + s * 2) * 1.6);
      g.fillStyle = '#c8a06a'; g.fillRect(bx - 7, by, 1, Math.round(y - 4 - by)); g.fillRect(bx + 6, by, 1, Math.round(y - 4 - by));   // Seile
      Monster.mal(g, 'boombot', bx, by + 6, { blick: s ? -1 : 1 });
      const br = Math.abs(Math.sin(t * 38 + s)) * 9 + 2; g.fillStyle = '#d8d8e4'; g.fillRect(Math.round(bx - br), by - 16, Math.round(br * 2), 1); g.fillStyle = '#4a4a58'; g.fillRect(bx, by - 16, 1, 3);   // Propeller
    }
  }
  // Belegte Fläche in Spielpixeln (Sprechblasen und Meldungen weichen aus), null = nichts im Bild
  const flaeche = () => soll && bereit && ort ? { x0: ort.x - 6, y0: ort.y - 6, x1: ort.x + ort.b + 6, y1: ort.y + ort.h + (soll.ort === 'taverne' ? 14 : 6) } : null;

  // Jeden Frame aus musikWaehlen(): gewünschtes Video oder null. ort: 'taverne' | 'konzert', nr: neuer Durchlauf
  function zeige(w) {
    if (!w) { if (soll) { if (soll.ort === 'taverne') pause = soll; soll = null; verstecken(); } return; }
    if (!soll || soll.id !== w.id || soll.ort !== w.ort || soll.nr !== w.nr) {
      const weiter = pause && w.ort === 'taverne' && pause.id === w.id; pause = null; soll = w; laden();
      if (bereit) { if (weiter) { platz(); seit = jetzt(); pl.playVideo(); } else starten(); } else seit = jetzt();
    }
    if (bereit) {
      const v = Sound.an ? Math.round(Sound.stufen.musik * 6) : 0; if (v !== laut) { laut = v; pl.setVolume(v); v ? pl.unMute() : pl.mute(); }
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
  return { malWelt, flaeche, zeige, position, geht, get aktiv() { return !!soll; }, get wartet() { return !!soll && position() == null; }, get zustand() { return { soll, bereit, st: bereit ? pl.getPlayerState() : null }; } };
})();
window.Leinwand = Leinwand;
