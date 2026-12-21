// =====================================================================
//  KAPITEL 2: RANKED-RESET – Einstellungen, Items, NPCs, Quests
// =====================================================================
window.DATA = window.DATA || {};

// LP-System (gilt für Kapitel mit lp: true in kapitel.js)
DATA.ranked = {
  ligen: ['Eisen', 'Bronze', 'Silber', 'Gold', 'Platin', 'Diamant'],
  farben: ['#9a9aa6', '#c8804a', '#c4d0e0', '#ffd24a', '#4ad8c4', '#8ac4ff'],
  promoAb: 100,       // so viele LP braucht man für die Promo
  lpKristall: 10,     // pro LP-Kristall
  lpQuest: 30,        // pro abgeschlossener Quest
  lpTod: -10,         // pro Absturz

  // Patzes Kartenspiel „Höher oder Tiefer“
  karten: {
    serieZumSieg: 3,  // so viele richtige am Stück
    lpErster: 20,     // LP beim ersten Sieg
    lpWeitere: 10,    // LP bei jedem weiteren Sieg
    richtig: ['Patze: „Läuft.“', 'Patze: „Glück. Reines Glück.“', 'Patze: „Okay, noch eine. Dann Spätschicht.“'],
    falsch: ['Patze: „Haha! All in hätte geholfen.“', 'Patze: „Karten lügen nicht. Du schon.“', 'Patze: „Nächste Runde. Ich misch.“'],
    sieg: 'DREI AM STÜCK! Patze: „Okay, du darfst LP haben. Ich hab eh Feierabend.“',
  },
};

Object.assign(DATA.items, {
  bier: {
    name: 'Feierabendbier',
    info: 'Eiskalt. Lag auf einer Plattform in der Elo-Hölle. Ohne das macht Patze keinen Support.',
    timo: '„Feier-Abend-Bier. Gibt es auch Feier-Morgen-Bier?“',
    icon: [
      '..wwww..',
      '..gggg..',
      '..gggg..',
      '.gyyyyg.',
      '.gyrryg.',
      '.gyyyyg.',
      '.gggggg.',
      '.gggggg.',
    ],
    farben: { w: '#f4f4f4', g: '#3a7a3a', y: '#f0d070', r: '#c82a2a' },
  },
  geduld: {
    name: 'Ein Glas Geduld',
    info: 'Von Nele. „Seit Tilda zahnt, hab ich unendlich davon.“ Leicht klebrig.',
    timo: '„Geduld. Hab ich auch. Ich warte seit 20 Minuten auf eine Antwort.“',
    icon: [
      '.bbbbbb.',
      '.w....w.',
      'w.pppp.w',
      'w.pwpp.w',
      'w.pppp.w',
      'w.pppp.w',
      '.wwwwww.',
    ],
    farben: { b: '#c8a46a', w: '#d8e8f4', p: '#f4b8d0' },
  },
});

Object.assign(DATA.npcs, {
  feeder: {
    name: 'Feeder-Minion',
    vorlage: 'minion',
    farben: { c: '#e8a090', e: '#fff6c0', m: '#4a1a1a', t: '#b83a3a', p: '#4a2424', b: '#1a1a2a', r: '#6a6a74', w: '#9a9aa6' },
    barks: ['Ich geh mal kurz in den Turm.', '0/10 ist auch eine Statistik.', 'Mein Jungler ist schuld. Ich hab keinen Jungler.'],
  },
  promowaechter: {
    name: 'Promo-Wächter',
    vorlage: 'minion',
    farben: { c: '#7ab4ec', e: '#fff6c0', m: '#1a2a4a', t: '#c8a02a', p: '#5a4a1a', b: '#1a1a2a', r: '#ffd24a', w: '#fff4c0' },
    barks: ['Promo nur ab 100 LP.', 'Wer nicht wardet, steigt ab.'],
  },
  // Felix' Smurf-Account (Verkleidung: Kappe auf)
  smurf: {
    name: 'xX_NeuHier_Xx',
    vorlage: 'mensch',
    frisur: ['felix', 'kappe', 'mantel'],
    farben: { h: '#0e0c14', s: '#e6d2c6', e: '#1a1020', i: '#f090ff', t: '#2e2040', p: '#24203a', b: '#120e18', a: '#3a6ab8' },
    barks: ['Ich bin ganz neu hier.', 'Was ist ein Felix?', 'Erstes Spiel ever. Ehrlich.'],
  },
});

DATA.quests.k2q1 = {
  titel: 'Autofill',
  schritte: [
    'Finde Patze am Ende von Eisen.',
    'Sammle Patzes Support-Kit: Ward, Feierabendbier, Geduld.',
  ],
};
DATA.quests.k2p1 = {
  titel: 'Promo nach Bronze',
  schritte: [
    'Sammle 100 LP: LP-Kristalle, Quests – oder Karten mit Patze.',
  ],
};

DATA.musikGebiet = Object.assign(DATA.musikGebiet || {}, {
  k2_eisen: 'eisen', k2_bronze: 'techno', k2_silber: 'silber', k2_gold: 'gold', k2_platin: 'platin', k2_diamant: 'diamant',
});
