// =====================================================================
//  KAPITEL – erscheinen im Hauptmenü zur Auswahl
//  start: in welchem Gebiet das Kapitel beginnt
//  bereit: false = im Menü sichtbar, aber noch gesperrt („kommt bald“)
//  Jedes Kapitel hat seinen eigenen Spielstand.
// =====================================================================
window.DATA = window.DATA || {};

DATA.kapitel = [
  {
    id: 'k1',
    titel: 'Kapitel 1: Nexus gestohlen',
    untertitel: 'Ein Heiligabend auf der Kluft',
    start: { gebiet: 'basis', spawn: 'start' },
    bereit: true,
  },
  {
    id: 'k2',
    titel: 'Kapitel 2: Ranked-Reset',
    untertitel: 'Neue Saison, alte Probleme',
    start: { gebiet: 'k2_eisen', spawn: 'start' },
    lp: true,            // Ranked-LP-System aktiv
    bereit: true,
    // Abspann (Post-Game-Lobby) für dieses Kapitel
    abspann: {
      titel: 'DIAMANT IV ERREICHT!',
      untertitel: 'Die Elo-Hölle ist besiegt. Die nächste Saison startet morgen.',
      stats: [
        ['Promo-Fehler', 'promoFehler'], ['Karten gewonnen', 'kartenSiege'], ['Karten verloren', 'kartenNiederlagen'],
        ['Falsche Eurotasten', 'eurotasteFehler'], ['Falsche Escape-Codes', 'schlossFehler'], ['In Swirlies gestanden', 'swirlyTreffer'],
        ['Zurückgeflamet', 'flameFehler'], ['Vom Wächter getroffen', 'bossTreffer'],
      ],
      ehrungen: [
        'Patze – Erster Support ohne All-in (fast)',
        'Julia – 47 Min. Queue, davon 46 geschlafen',
        'Marian – Raidleader von drei Silber-Minions',
        'David – Escape Room in 4 Sekunden. Semester 47.',
        'Felix – Smurf enttarnt, trotzdem MVP',
        'Timo – Coach des Jahres (laut Timo)',
      ],
    },
  },
  {
    id: 'k3',
    titel: 'Kapitel 3: Silvester-Patch',
    untertitel: 'Die Chroniken der Nudelfüßler',
    start: { gebiet: 'k3_party', spawn: 'start' },
    bereit: true,
    abspann: {
      titel: 'FROHES NEUES!',
      untertitel: 'Die Nudelfüßler erinnern sich wieder. An alles. Leider auch an Emolgo.',
      stats: [
        ['Packs geöffnet', 'packs'], ['Arena-Niederlagen', 'arenaNiederlagen'], ['Blöcke abgebaut', 'abgebaut'],
        ['Von Zischern gesprengt', 'weggesprengt'], ['Tode an der Fracht', 'eskorteTode'], ['Tode am Kern', 'sturmTode'],
        ['Double-Up-Siege', 'tftSiege'], ['Generft worden', 'generft'], ['Easter Eggs', 'easterEggs'], ['Chronik-Sterne', () => Reise.gesamt() + '/' + Reise.maximal()], ['Konzert-Sterne', () => Konzert.sterne() + '/' + DATA.lieder.length * 3], ['Karten gesammelt', () => KartenDuell.anzahl() + '/' + KartenDuell.packbar().length],
      ],
      ehrungen: [
        'Felix – Prophet (laut Felix)',
        'David – 2.000 h Sturm-Nexus, 0 Rerolls',
        'Marian – No pivot, no scout',
        'Julia – Um Mitternacht wach!',
        'Patze – Zwei Böller, ein Zeitstrudel',
        'Raphael – Baut Emolgo neu. Aus Obsidian.',
        'Duettgesang – 14 Curls für 14 Monate',
      ],
    },
  },
];
