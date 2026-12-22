// =====================================================================
//  ZEITKOBOLD – springt aus dem Zeitriss, klaut etwas und rennt weg.
//  Dreimal berühren, dann lässt er die Beute fallen. Entwischt er, beutel er
//  alles in die nächste Epoche mit. Daten: data/kapitel3/kobold.js (DATA.kobold)
// =====================================================================
const Kobold = (() => {
  const T = 16, C = () => DATA.kobold, rnd = a => a[Math.floor(Math.random() * a.length)];
  const orte = () => Object.keys(C().beute);
  const hat = g => Spiel.flag('beute_' + g), anzahl = () => orte().filter(hat).length;
  // Alles, was er bis hierher eingesteckt hat und du noch nicht zurück hast
  const beutel = () => orte().slice(0, orte().indexOf(Welt.gebietId) + 1).filter(g => !hat(g));
  let k = null, wo = null, warte = 0;

  const boden = x => Welt.bodenPixel(Math.max(0, Math.min(Welt.breite - 1, Math.floor(x / T))));
  function start() {
    const riss = Welt.objekte.find(e => e.art === 'zeitriss'); if (!riss) return;
    k = { x: riss.px, y: riss.py, vy: -190, dir: Welt.spieler.x > riss.px ? -1 : 1, hits: 0, schutz: 1.2, pause: 0, lauf: 2, rufT: 0.8, luft: true, mitte: riss.px, t: 0, frei: true };
    Sound.sfx('zeitreise'); Regie.funken(riss.px, riss.py - 26, 50, ['#a86ae8', '#ffd24a', '#ffffff'], 130);
    UI.toast(C().auftritt.replace('{beute}', C().beute[Welt.gebietId].name), '#d8a0ff');
    if (!Spiel.flag('kobold_erklaert')) { Spiel.setze('kobold_erklaert'); UI.toast('Fang ihn! Dreimal berühren. Er bleibt manchmal stehen und lacht.', '#ffd24a'); }
  }
  function gefangen() {
    const liste = beutel(), s = Welt.spieler; liste.forEach(g => Spiel.setze('beute_' + g));
    Sound.sfx('legendaer'); Regie.stopp(0.15); UI.wackeln(8); Regie.funken(k.x, k.y - 12, 80, ['#ffd24a', '#ffffff', '#a86ae8'], 170);
    liste.forEach(g => UI.toast('ZURÜCKGEHOLT: ' + C().beute[g].name + '! ' + helferVon(g).name + ' hilft dir im Finale.', '#9aff9a'));
    if (anzahl() === 6) UI.toast('Alle sechs! Der Kobold ist beeindruckt. Vielleicht wechselt er die Seite ...', '#d8a0ff');
    UI.blase(s, 'Hab dich!', 1.6); k.weg = 0.01; k.vy = -260; Spiel.speichern();
  }
  function helferVon(g) { const b = C().beute[g]; return b.alt && b.helfer.bild === Spiel.figur ? Object.assign({}, b.helfer, b.alt) : b.helfer; }
  function helfer() { const l = orte().filter(hat).map(helferVon); if (anzahl() === 6) l.unshift(C().selbst); if (Spiel.flag('konzert_tour')) l.push(DATA.konzert.helfer); l.push(C().timo); return l; }

  function update(dt) {
    if (wo !== Welt.gebietId) { wo = Welt.gebietId; k = null; warte = 1.2; }
    if (Spiel.kapitel !== 'k3' || !C() || !C().beute[wo] || Dialog.aktiv || UI.overlay || Spiel.zr || Regie.aktiv) return;
    if (!k) { if (!Spiel.flag('riss_offen_' + wo) || hat(wo)) return; if ((warte -= dt) <= 0) start(); return; }
    const s = Welt.spieler, c = C(); k.t += dt; k.schutz = Math.max(0, k.schutz - dt);
    k.vy += 700 * dt; k.y += k.vy * dt;
    if (k.weg) { k.weg += dt; k.x += k.dir * 60 * dt; if (k.weg > 1.2) { k = null; warte = 1e9; } return; }
    const by = boden(k.x); k.luft = k.y < by - 1; if (k.y >= by) { k.y = by; k.vy = 0; }
    const d = k.x - s.x, l = Math.max(24, k.mitte - 230), r = Math.min(Welt.breite * T - 24, k.mitte + 230);
    if (k.pause > 0) k.pause -= dt;   // steht da und lacht
    else {
      k.lauf -= dt;
      if (Math.abs(d) < 110 || k.lauf > 0) { if (Math.abs(d) < 110 && !k.luft) k.dir = d >= 0 ? 1 : -1; k.x += k.dir * c.tempo * dt; }
      if (k.x < l || k.x > r) {   // Ende des Reviers: über dich hinweg zurückspringen
        k.x = Math.max(l, Math.min(r, k.x)); k.dir = k.x < k.mitte ? 1 : -1; if (!k.luft) { k.vy = -300; k.luft = true; k.y -= 2; k.lauf = 1.2; }
      }
      if (k.lauf <= 0) { k.lauf = 1.6 + Math.random() * 1.2; k.pause = 0.85; UI.blase(k, rnd(c.rufe), 1.3); }
      const vor = boden(k.x + k.dir * 10); if (!k.luft && vor < k.y - 4) { k.vy = -270; k.luft = true; k.y -= 2; }
    }
    if (!k.schutz && Math.abs(d) < 14 && Math.abs(k.y - s.y) < 26) {
      k.hits++; k.schutz = 1; Sound.sfx('aua'); Regie.stopp(0.07); Regie.zahl(k.x, k.y - 24, k.hits + '/' + c.treffer, '#ffd24a'); Regie.funken(k.x, k.y - 10, 24, ['#ffd24a', '#ffffff'], 110);
      if (k.hits >= c.treffer) return gefangen();
      UI.blase(k, c.aua[k.hits - 1], 1.4); k.pause = 0; k.lauf = 2; k.vy = -260; k.luft = true; k.y -= 2; k.dir = k.x - l > r - k.x ? -1 : 1;
    }
  }
  function malWelt(g) {
    if (!k || wo !== Welt.gebietId) return;
    const lacht = k.pause > 0, dy = lacht ? Math.abs(Math.sin(k.t * 16)) * 3 : 0;
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    if (k.weg) g.globalAlpha = Math.max(0, 1 - k.weg / 1.2);
    if (!k.schutz || Math.floor(k.t * 14) % 2) Monster.mal(g, 'kobold', Math.round(k.x), Math.round(k.y - dy), { blick: k.dir });
    if (!lacht && !k.weg && Math.random() < 0.3) Regie.funken(k.x - k.dir * 8, k.y - 6, 1, ['#ffd24a', '#d8a0ff'], 30);
    if (!k.weg) for (let i = 0; i < C().treffer; i++) { g.fillStyle = '#150d1c'; g.fillRect(Math.round(k.x) - 10 + i * 7, Math.round(k.y) - 28, 6, 5); g.fillStyle = i < C().treffer - k.hits ? '#c88aff' : '#4a4050'; g.fillRect(Math.round(k.x) - 9 + i * 7, Math.round(k.y) - 27, 4, 3); }
    g.restore();
  }
  return { update, malWelt, anzahl, helfer, get zustand() { return k; } };
})();
window.Kobold = Kobold;
