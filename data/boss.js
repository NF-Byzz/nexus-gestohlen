// =====================================================================
//  BOSSKAMPF – Einstellungen für den Grinch-Baron
//  Hier kannst du Schwierigkeit und Sprüche anpassen.
//  Ablauf: Phase 1 „Watch your feet“ → Phase 2 Smite-Duell → Phase 3 ff-Vote
//  Die Dialoge dazu stehen in dialoge.js (boss, boss_phase2, boss_phase3, boss_tod).
// =====================================================================
window.DATA = window.DATA || {};

DATA.boss = {
  name: 'GRINCH-BARON',
  arena: { links: 2, rechts: 17 },   // Spieler bleibt zwischen diesen Kachel-Spalten
  herzen: 3,                         // Treffer, bis man in Phase 1 neu startet
  wandFarbe: '220,70,200',           // Farbe der Arena-Wände (R,G,B)
  // Dialoge zwischen den Phasen (stehen in dialoge.js)
  dialoge: { nachFuesse: 'boss_phase2', nachSmite: 'boss_phase3', tod: 'boss_tod' },
  phasen: ['Phase 1: Watch your feet!', 'Phase 2: Smite-Duell', 'Phase 3: ff-Vote'],

  // Phase 1: Swirlies am Boden (Springen weicht aus) + fallende Geschenke (Schatten beachten)
  fuesse: {
    dauer: 22,            // Sekunden überleben
    swirlyTakt: 0.65,     // alle x Sekunden ein neuer Swirly
    geschenkTakt: 1.2,    // alle x Sekunden ein Geschenk
    geschenkWarn: 0.85,   // so lange ist der Schatten zu sehen, bevor es fällt
    // Marians Raid-Calls während Phase 1 (als Einblendung)
    rufe: [
      'Marian (Voice): WATCH YOUR FEET!',
      'Marian (Voice): Care with swirlies!',
      'Marian (Voice): Geschenke von oben! Spread out!',
      'David (Voice): Ich berechne den Gank-Winkel ...',
      'Julia (Voice): zzz ... watch ... feet ... zzz',
      'Timo (Voice): Was ist ein Swirly?',
      'Patze (Voice): Bin gleich da!',
    ],
  },

  // GEHEIME PHASE: Felix steigt aus dem Baron. Drei Mains, drei Angriffe:
  //  1. Dunkle Sphären rollen über den Boden → drüberspringen
  //  2. Mondsichel-Sprung: Markierung am Boden, dann springt er drauf → weglaufen
  //  3. Eis-Grab: friert sich selbst ein, danach OOM → hinlaufen und [E] drücken!
  felix: {
    name: 'FELIX (MID)',
    hp: 3,                 // so oft muss man ihn im OOM-Moment treffen
    sphaeren: 3,           // Sphären pro Runde (+1 pro Treffer)
    sphaereWarn: 0.7,      // so lange liegt die Sphäre still, bevor sie rollt
    sphaereTempo: 140,     // Pixel/Sekunde
    mondWarn: 0.85,        // Vorwarnzeit für den Mondsichel-Sprung
    mondSpruenge: 2,
    eisDauer: 1.6,
    oomDauer: 2.8,         // so lange ist er angreifbar (wird pro Treffer kürzer)
    sprueche: [
      '?',
      'Mid diff.',
      'Mond, Sphären oder Eis? Ich nehm einfach alle drei.',
      'Ich hab den Grinch die ganze Zeit von Mid aus gesteuert.',
      'Euer Jungler war kein einziges Mal mid. KEIN EINZIGES MAL.',
      'Ich roame nicht. Ich lasse roamen.',
      'Ping: ?   Ping: ?   Ping: ?',
    ],
    eis: 'EIS-GRAB! Unverwundbar! ... und bewegungsunfähig. Hm.',
    oom: 'OOM. ... Wer hat mein Mana geklaut?',
    manaZurueck: ['Mana ist zurück. Mid diff.', 'Blue Buff gefunden. Weiter geht\'s.'],
    treffer: [
      'Treffer! Felix tippt „?“ in den Chat.',
      'Treffer! Felix: „Lag.“',
      'Treffer! Felix: „Mein Mond hat getroffen, das war ein Bug.“',
    ],
    rufe: [
      'Marian (Voice): Watch your feet! Die Kugeln!',
      'David (Voice): Er ist OOM! Statistisch JETZT!',
      'Julia (Voice): Ich attache mich an dich. Viel Glück.',
      'Timo (Voice): Ist Felix ein Champion?',
      'Patze (Voice): Ich TP gleich. Ganz sicher.',
    ],
  },

  // Phase 2: Smite-Timing. Marker läuft hin und her, [E] im grünen Bereich drücken.
  smite: {
    treffer: 3,                  // so viele erfolgreiche Smites nötig
    tempo: [0.8, 1.15, 1.5],     // Marker-Geschwindigkeit pro Runde
    zone: 0.16,                  // Breite des grünen Bereichs (0–1)
    zoneDavid: 0.30,             // David ist Jungler: größeres Fenster
    hpStart: 30,                 // Boss-HP (in %) zu Beginn von Phase 2
    erfolg: ['SMITE! Gesichert!', 'Perfektes Timing!', 'Jungle Diff!'],
    fehlschlag: [
      'Daneben! Timo hat Smite gedrückt. Auf sich selbst.',
      'Zu früh! „Ich hatte Lag“ zählt nicht.',
      'Verpasst! Irgendwo weint ein Jungler.',
      'Daneben! {player} hat auf den Minion gesmitet.',
    ],
  },
};
