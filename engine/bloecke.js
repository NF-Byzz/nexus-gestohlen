// =====================================================================
//  BLÖCKE – Abbauen und Bauen (Kapitel 3, Klötzchenwelt)
//  Aktiv in Gebieten mit  bauen: true
//   E  = Block vor dir abbauen (wenn niemand zum Anquatschen da ist)
//   F  = Block setzen (vor dir am Boden = Brücke, sonst als Stufe;
//        in der Luft direkt unter dir = Säule)
//  Stein braucht eine Spitzhacke, Obsidian nur TNT.
//  Zischer: laufen auf dich zu, zischen und explodieren.
// =====================================================================
const Bloecke = (() => {
  const T = 16;
  let ziel = null, bauZiel = null;

  const aktiv = () => !!(Welt.gebiet && Welt.gebiet.bauen);
  const inv = () => Spiel.stats;                   // Zähler stehen im Spielstand
  const anzahl = k => inv()[k] || 0;
  const aendern = (k, d) => { inv()[k] = Math.max(0, anzahl(k) + d); };

  function abbaubar(ch) { return '#=XHL'.includes(ch) && ch !== '.'; }

  function zieleBerechnen() {
    const s = Welt.spieler;
    const rg = Math.round(s.y / T);                   // Bodenzeile unter den Füßen
    const cx = Math.floor(s.x / T), fx = Math.floor((s.x + s.blick * 10) / T);
    // Abbauen: erst vor dir (unten, oben), dann der Boden vor dir, mit „runter“ unter dir
    const kandidaten = Input.held('down') ? [[cx, rg], [fx, rg]] : [[fx, rg - 1], [fx, rg - 2], [fx, rg - 3], [fx, rg]];
    ziel = null;
    for (const [tx, ty] of kandidaten) if (Welt.istFest(tx, ty) && Welt.kachel(tx, ty) !== '.') { ziel = { tx, ty }; break; }
    // Bauen
    bauZiel = null;
    const frei = (tx, ty) => Welt.kachel(tx, ty) === '.' && !ueberlapptSpieler(tx, ty) && ty >= 0 && ty < Welt.hoehe;
    if (!s.amBoden) {
      const ty = Math.ceil(s.y / T);
      if (frei(cx, ty)) bauZiel = { tx: cx, ty };
    } else {
      for (const [tx, ty] of [[fx, rg], [fx, rg - 1]]) if (frei(tx, ty)) { bauZiel = { tx, ty }; break; }
    }
  }
  function ueberlapptSpieler(tx, ty) {
    const s = Welt.spieler, l = s.x - s.w / 2, r = s.x + s.w / 2, o = s.y - s.h, u = s.y;
    return r > tx * T && l < tx * T + T && u > ty * T && o < ty * T + T;
  }

  function abbauen() {
    if (!ziel) return;
    const ch = Welt.kachel(ziel.tx, ziel.ty);
    if (ch === 'B') { UI.toast('Obsidian. Da hilft nur TNT.', '#d890ff'); Sound.sfx('daneben'); return; }
    if (ch === 'X' && !Spiel.hat('spitzhacke')) { UI.toast('Stein mit bloßen Händen? Bau dir erst eine Spitzhacke.', '#ff9a9a'); Sound.sfx('daneben'); return; }
    if (!abbaubar(ch)) return;
    Welt.setzeKachel(ziel.tx, ziel.ty, '.');
    Welt.effekt('staub', ziel.tx * T + 8, ziel.ty * T + 14);
    Sound.sfx('staub');
    if (ch === 'H') { aendern('holzInv', 1); UI.toast('+1 Holz (' + anzahl('holzInv') + ')', '#c8a06a'); }
    else { aendern('bloeckeInv', 1); Spiel.zaehle('abgebaut'); }
  }

  function bauen() {
    if (!bauZiel) return;
    if (anzahl('bloeckeInv') <= 0) { UI.toast('Keine Blöcke. Bau erst welche ab (E).', '#ff9a9a'); Sound.sfx('daneben'); return; }
    Welt.setzeKachel(bauZiel.tx, bauZiel.ty, '#');
    aendern('bloeckeInv', -1);
    Spiel.zaehle('gebaut');
    Sound.sfx('klick');
  }

  // Explosion: Kacheln im Radius entfernen (Obsidian nur, wenn mitObsidian)
  function explosion(tx, ty, r, mitObsidian) {
    for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) {
      if ((x - tx) ** 2 + (y - ty) ** 2 > r * r + 0.5) continue;
      const ch = Welt.kachel(x, y);
      if (abbaubar(ch) || (mitObsidian && ch === 'B')) Welt.setzeKachel(x, y, '.');
    }
    for (let i = 0; i < 6; i++) Welt.effekt('staub', tx * T + 8 + (i - 3) * 10, ty * T + 8 + (i % 2) * 10);
    Welt.effekt('lilaflamme', tx * T + 8, ty * T + 16);
    Sound.sfx('knall'); UI.wackeln(12);
  }

  // ---------- Zischer ----------
  function updateZischer(e, dt, blockiert) {
    if (e.weg || blockiert) return;
    const s = Welt.spieler, dx = s.x - e.px;
    if (e.zT == null) {
      if (Math.abs(dx) < 110 && Math.abs(s.y - e.py) < 60) {
        const neu = e.px + Math.sign(dx) * 28 * dt, tx = Math.floor(neu / T);
        // nur laufen, wo Boden ist (nicht in Gruben fallen)
        if (Welt.istFest(tx, Math.round(e.py / T))) e.px = neu;
        e.blickJetzt = Math.sign(dx) || 1;
      }
      if (Math.abs(dx) < 22 && Math.abs(s.y - e.py) < 28) { e.zT = 0; Sound.sfx('zischen'); UI.blase(e, 'Ssssss ...', 1.2); }
      return;
    }
    e.zT += dt;
    if (e.zT >= 1.3) {
      e.weg = true;
      explosion(Math.floor(e.px / T), Math.round(e.py / T) - 1, 2, false);
      if (Math.abs(s.x - e.px) < 46 && Math.abs(s.y - e.py) < 50) {
        s.vx = Math.sign(s.x - e.px || 1) * 260; s.vy = -280;
        Spiel.zaehle('weggesprengt');
        UI.toast(['Ssssss ... BOOM. Weggesprengt.', 'Du wurdest von Grünzeug gesprengt.', 'Ein Zischer hat dich erwischt. Klassiker.'][Math.floor(Math.random() * 3)], '#9aff9a');
      }
    }
  }
  const ZISCHER = ['.gggggggg.', '.gkgggkgg.', '.gkgggkgg.', '.ggggkggg.', '.gggkkkgg.', '.ggkkkkgg.', '.ggkgggkg.',
    '.gggggggg.', '..gggggg..', '..gLggLg..', '..gggggg..', '..gggggg..', '..gLggLg..', '..gggggg..', '..gggggg..',
    '..gggggg..', '.gg....gg.', '.gg....gg.'];
  function malZischer(g, e) {
    if (e.weg) return;
    const weiss = e.zT != null && Math.floor(e.zT * (6 + e.zT * 10)) % 2 === 0;
    const img = Sprites.muster('zischer' + (weiss ? 'w' : ''), ZISCHER, weiss ? { g: '#ffffff', k: '#c8c8c8', L: '#e8e8e8' } : { g: '#4aa84a', k: '#1a2a1a', L: '#6ac85a' });
    const sk = e.zT != null ? 1 + e.zT * 0.15 : 1;
    g.save(); g.translate(Math.round(e.px), e.py); g.scale(sk, sk); g.drawImage(img, -6, -20); g.restore();
  }

  // ---------- Hauptschleife ----------
  function update(dt, blockiert) {
    if (!aktiv()) return;
    for (const e of Welt.objekte) if (e.typ === 'zischer') updateZischer(e, dt, blockiert);
    if (blockiert) { ziel = bauZiel = null; return; }
    zieleBerechnen();
    if (Input.pressed('act') && !Welt.ziel) abbauen();
    if (Input.pressed('bauen')) bauen();
  }

  function malWelt(g) {
    if (!aktiv()) return;
    g.save(); g.translate(-Math.round(Welt.kamX), 0);
    for (const e of Welt.objekte) if (e.typ === 'zischer') malZischer(g, e);
    if (ziel && !Welt.ziel && !Dialog.aktiv) {
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1;
      g.strokeRect(ziel.tx * T + 0.5, ziel.ty * T + 0.5, T - 1, T - 1);
    }
    if (bauZiel && !Dialog.aktiv) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(bauZiel.tx * T, bauZiel.ty * T, T, T); }
    g.restore();
  }

  function malHUD() {
    if (!aktiv() || Spiel.szene !== 'spiel' || UI.overlay || Dialog.cur || Spiel.zr) return;
    const h = UI.h;
    h.panel(286, 18, 92, 30, '#8ac85a', 'rgba(20,30,20,.85)');
    h.text('Blöcke: ' + anzahl('bloeckeInv') + '   Holz: ' + anzahl('holzInv'), 292, 21, 5.5, '#ffffff', 'left', false);
    h.text(Spiel.hat('spitzhacke') ? 'Spitzhacke ✔' : 'Keine Spitzhacke', 292, 29, 5, Spiel.hat('spitzhacke') ? '#9aff9a' : '#c8c8c8', 'left', false);
    h.text('E abbauen · F bauen', 292, 38, 5, '#ffd27a', 'left', false);
  }

  return { update, malWelt, malHUD, explosion, aktiv, anzahl, aendern };
})();
