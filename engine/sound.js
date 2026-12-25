// =====================================================================
//  SOUND – 8-Bit-Musik und Effekte, komplett per WebAudio erzeugt
//  (keine Audiodateien). Taste M = Ton an/aus.
// =====================================================================
const Sound = (() => {
  let ctx = null, master = null, musikBus = null, sfxBus = null;
  let an = true;
  try { an = localStorage.getItem('nexusGestohlen_ton') !== 'aus'; } catch (e) { /* egal */ }
  // Lautstärke-Stufen 0–10 (werden gespeichert)
  const stufen = { musik: 7, effekte: 8 };
  try { Object.assign(stufen, JSON.parse(localStorage.getItem('nexusGestohlen_lautstaerke') || '{}')); } catch (e) { /* egal */ }
  const MUSIK_MAX = 1.3, EFFEKT_MAX = 1.25;   // Lautstärke bei Stufe 10
  const musikGain = () => MUSIK_MAX * stufen.musik / 10;
  const effektGain = () => EFFEKT_MAX * stufen.effekte / 10;
  function setzeStufe(art, wert) {
    stufen[art] = Math.max(0, Math.min(10, Math.round(wert)));
    try { localStorage.setItem('nexusGestohlen_lautstaerke', JSON.stringify(stufen)); } catch (e) { /* egal */ }
    if (datei) datei.volume = dateiLaut();
    if (ctx) {
      musikBus.gain.setTargetAtTime(musikGain(), ctx.currentTime, 0.02);
      sfxBus.gain.setTargetAtTime(effektGain(), ctx.currentTime, 0.02);
    }
    return stufen[art];
  }

  // Browser erlauben Ton erst nach einer Eingabe
  function entsperren() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = an ? 1 : 0; master.connect(ctx.destination);
      musikBus = ctx.createGain(); musikBus.gain.value = musikGain(); musikBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = effektGain(); sfxBus.connect(master);
      setInterval(planen, 25);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['keydown', 'pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, entsperren, { passive: true }));

  function umschalten() {
    an = !an;
    try { localStorage.setItem('nexusGestohlen_ton', an ? 'an' : 'aus'); } catch (e) { /* egal */ }
    if (master) master.gain.setTargetAtTime(an ? 1 : 0, ctx.currentTime, 0.02);
    if (datei) datei.volume = dateiLaut();
    return an;
  }

  // ---------- Noten ----------
  const HALBTON = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function frequenz(name) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) return 0;
    let n = HALBTON[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) + 1) * 12;
    return 440 * Math.pow(2, (n - 69) / 12);
  }
  function parse(text) {
    return text.trim().split(/\s+/).map(tok => {
      const [n, d] = tok.split(':');
      return { f: n === '-' ? 0 : frequenz(n), d: parseFloat(d || '1') };
    });
  }

  function ton(f, start, dauer, welle, vol, bus) {
    if (!ctx || !f) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = welle; o.frequency.value = f;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.01);
    g.gain.setValueAtTime(vol, start + Math.max(0.02, dauer * 0.7));
    g.gain.linearRampToValueAtTime(0, start + dauer);
    o.connect(g); g.connect(bus);
    o.start(start); o.stop(start + dauer + 0.02);
  }

  // ---------- Musik-Sequencer ----------
  let aktuell = null, spuren = [], cache = {};
  // Optionale eigene Musikdatei (musik: { datei: 'musik/eigene/x.mp3' }). Fehlt sie, spielt die 8-Bit-Melodie.
  let datei = null, synthStart = 0;
  const dateiFehlt = {};
  const dateiLaut = () => an ? Math.min(1, stufen.musik / 10 * 0.6) : 0;   // MP3s sind lauter als die Chip-Klänge
  function dateiStarten(name, pfad, einmal) {
    const a = datei = new Audio(pfad);
    a.loop = !einmal; a.volume = dateiLaut();
    a.onended = () => { if (datei === a && einmal) { datei = null; aktuell = null; einmal(); } };
    const ersatz = () => { if (dateiFehlt[pfad]) return; dateiFehlt[pfad] = true; if (datei === a) { datei = null; aktuell = null; musik(name); } };
    a.onerror = ersatz;
    a.play().catch(e => { if (e.name !== 'AbortError') ersatz(); });
  }
  // einmal: Funktion, die am Ende des Stücks gerufen wird (statt Wiederholung)
  function musik(name, einmal) {
    if (name === aktuell) return;
    aktuell = name;
    spuren = [];
    if (datei) { datei.pause(); datei = null; }
    const def = DATA.musik[name];
    if (!def || !ctx) return;
    if (def.datei && !dateiFehlt[def.datei]) return dateiStarten(name, def.datei, einmal);
    if (!cache[name]) cache[name] = def.stimmen.map(s => parse(s.noten));
    const schlag = 60 / def.bpm;
    const start = synthStart = ctx.currentTime + 0.1;
    spuren = def.stimmen.map((s, i) => ({ noten: cache[name][i], idx: 0, zeit: start, schlag, welle: s.welle, vol: s.lautstaerke }));
  }
  // Für das Konzert: Stück von vorn, Abspielposition in Sekunden (null = läuft nicht)
  function neustart(name) { if (datei) { datei.pause(); datei = null; } aktuell = null; spuren = []; if (name) musik(name); }
  const position = () => datei ? (datei.paused ? null : datei.currentTime) : spuren.length && ctx.state === 'running' ? ctx.currentTime - synthStart : null;
  function planen() {
    if (!ctx) return;
    // Musik nachholen, falls sie vor dem Entsperren gewählt wurde
    if (aktuell && !spuren.length && !datei && DATA.musik[aktuell]) { const n = aktuell; aktuell = null; musik(n); }
    const bis = ctx.currentTime + 0.15;
    for (const sp of spuren) {
      if (sp.zeit < ctx.currentTime - 0.2) sp.zeit = ctx.currentTime + 0.05;   // nach Tab-Pause nicht nachholen
      while (sp.zeit < bis) {
        const n = sp.noten[sp.idx];
        const dauer = n.d * sp.schlag;
        if (sp.welle === 'rauschen') { if (n.f) rauschen(Math.min(0.09, dauer * 0.5), sp.vol, sp.zeit, musikBus); }   // Schlagzeug
        else ton(n.f, sp.zeit, dauer * 0.92, sp.welle, sp.vol, musikBus);
        sp.zeit += dauer;
        sp.idx = (sp.idx + 1) % sp.noten.length;
      }
    }
  }

  // ---------- Effekte ----------
  function gleiten(f1, f2, dauer, welle, vol) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = welle;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dauer);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
    o.connect(g); g.connect(sfxBus);
    o.start(t); o.stop(t + dauer + 0.02);
  }
  function rauschen(dauer, vol, start, bus) {
    if (!ctx) return;
    const t = start || ctx.currentTime, n = Math.floor(ctx.sampleRate * dauer);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; g.gain.value = vol;
    src.connect(g); g.connect(bus || sfxBus); src.start(t);
  }
  function folge(noten, abstand, welle, vol) {
    if (!ctx) return;
    noten.forEach((n, i) => ton(frequenz(n), ctx.currentTime + i * abstand, abstand * 1.1, welle, vol, sfxBus));
  }

  const EFFEKTE = {
    sprung: () => gleiten(260, 620, 0.12, 'square', 0.07),
    klick: () => gleiten(900, 900, 0.04, 'square', 0.04),
    item: () => folge(['E6', 'B6'], 0.07, 'square', 0.06),
    quest: () => folge(['C5', 'E5', 'G5', 'C6'], 0.08, 'square', 0.06),
    fertig: () => folge(['G5', 'C6', 'E6', 'G6', 'C7'], 0.07, 'square', 0.06),
    aua: () => { gleiten(400, 90, 0.25, 'sawtooth', 0.09); rauschen(0.15, 0.08); },
    tod: () => folge(['G4', 'E4', 'C4', 'G3'], 0.12, 'triangle', 0.12),
    smite: () => { gleiten(1400, 120, 0.3, 'sawtooth', 0.1); rauschen(0.25, 0.12); },
    daneben: () => folge(['E4', 'Eb4'], 0.12, 'square', 0.06),
    faehigkeit: () => gleiten(300, 900, 0.18, 'triangle', 0.08),
    tor: () => folge(['C4', 'G4', 'C5'], 0.1, 'triangle', 0.1),
    rumms: () => { gleiten(160, 40, 0.3, 'sine', 0.2); rauschen(0.2, 0.08); },
    knall: () => { gleiten(220, 30, 0.6, 'sine', 0.3); rauschen(0.6, 0.25); },
    zeitreise: () => { gleiten(80, 2000, 2.0, 'sawtooth', 0.05); gleiten(120, 1600, 2.0, 'square', 0.03); rauschen(2.2, 0.04); },
    chor: () => { ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => ton(frequenz(n), ctx.currentTime + i * 0.05, 1.6, 'sine', 0.05, sfxBus)); },
    karte: () => gleiten(500, 900, 0.08, 'triangle', 0.06),
    legendaer: () => folge(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 0.09, 'square', 0.06),
    staub: () => folge(['E4', 'C4'], 0.1, 'triangle', 0.06),
    fluestern: () => { gleiten(90, 45, 1.4, 'sawtooth', 0.06); gleiten(620, 240, 1.2, 'sine', 0.05); rauschen(1.2, 0.05); },
    trommel: () => { gleiten(130, 38, 0.45, 'sine', 0.3); rauschen(0.12, 0.12); if (ctx) [0.18, 0.36].forEach(d => ton(62, ctx.currentTime + d, 0.25, 'triangle', 0.2, sfxBus)); },
    zischen: () => rauschen(1.2, 0.06),
    murloc: () => { for (let i = 0; i < 9; i++) ton(170 + (i % 3) * 70 + Math.random() * 60, ctx.currentTime + i * 0.07, 0.06, 'sawtooth', 0.07, sfxBus); },
    // Schneeballschlacht
    wurf: () => { gleiten(520, 240, 0.09, 'triangle', 0.07); rauschen(0.06, 0.04); },
    platsch: () => { gleiten(240, 90, 0.09, 'triangle', 0.12); rauschen(0.11, 0.13); },
    klirr: () => { folge(['E7', 'B6', 'G7'], 0.035, 'triangle', 0.07); rauschen(0.12, 0.05); },
    splitter: () => { folge(['G7', 'E7', 'C7', 'G6', 'E6'], 0.04, 'triangle', 0.08); rauschen(0.35, 0.18); gleiten(180, 40, 0.3, 'sine', 0.2); },
    miau: () => { gleiten(620, 980, 0.12, 'triangle', 0.1); setTimeout(() => gleiten(980, 520, 0.2, 'triangle', 0.09), 110); },
    schrei: () => { gleiten(700, 1250, 0.18, 'sawtooth', 0.07); setTimeout(() => gleiten(1250, 600, 0.35, 'sawtooth', 0.07), 150); },
    glocke: () => { [110, 221, 277, 440].forEach((f, i) => ton(f, ctx.currentTime, 3 - i * 0.5, 'sine', 0.12 / (i + 1), sfxBus)); },
  };
  function sfx(name) { if (ctx && EFFEKTE[name]) EFFEKTE[name](); }

  // Dialog-Gebrabbel: kurzer Piep pro Buchstabe, Tonhöhe je Sprecher
  let letzterPiep = 0;
  function piep(sprecher) {
    if (!ctx) return;
    const st = DATA.stimmen || {};
    const f = st[sprecher] != null ? st[sprecher] : st.default;
    if (!f || ctx.currentTime - letzterPiep < 0.045) return;
    letzterPiep = ctx.currentTime;
    ton(f * (0.92 + Math.random() * 0.16), ctx.currentTime, 0.035, 'square', 0.025, sfxBus);
  }

  return { neustart, position, fehlt: p => !!dateiFehlt[p], musik, sfx, piep, umschalten, setzeStufe, get an() { return an; }, get stufen() { return stufen; } };
})();
