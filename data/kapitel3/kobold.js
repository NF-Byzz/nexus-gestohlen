// =====================================================================
//  KAPITEL 3 – ZEITKOBOLD, HELFER IM FINALE, KARTENCHAOS
//  DATA.kobold: Beute je Epoche. Wer sie zurückholt, bekommt im Finale einen Helfer (Taste R).
//   tut: 'stille' (Gott 6 s benommen) | 'revert' (alle Nerfs weg) | 'schutz' (+2 Schilde) | 'hammer' | 'zufall'
//   alt: Ersatz, wenn die Figur gerade selbst gespielt wird
//  Mechanik: engine/kobold.js und engine/finale.js (hilferuf)
// =====================================================================
window.DATA = window.DATA || {};
DATA.kobold = {
  tempo: 97, treffer: 3,
  auftritt: 'KICHER! Ein Zeitkobold springt aus dem Riss und klaut: {beute}!',
  rufe: ['Hihihi! Zu langsam!', 'Meins! Meins! MEINS!', 'Du läufst wie Season 3!', 'Fang mich, Nudelfuß!', 'Skill issue!', 'Ich hab 0 Ping, hihi!'],
  aua: ['Autsch! Unfair!', 'Hey! Das petz ich dem Patch-Gott!', 'Na gut! NIMM ES! Ich krieg das nächste!'],
  beute: {
    k3_gruendung: { name: 'Felix\' Kristallkugel', helfer: { name: 'Felix', bild: 'felix', farbe: '#d890ff', titel: 'FELIX: „VORHERGESEHEN!“', spruch: 'Ich wusste, dass du rufst.', tut: 'revert', wirkung: 'Felix hat alle Nerfs vorhergesehen. Und entfernt.' } },
    k3_taverne: { name: 'Krippenparians Orangensaft', helfer: { name: 'Krippenparian', bild: 'krippenparian', farbe: '#ffb04a', titel: 'KRIPPENPARIAN: „IMMER ICH!“', spruch: 'Natürlich trifft der Strahl MICH.', tut: 'stille', wirkung: 'Krippenparian zieht das ganze Pech auf sich. Der Gott ist verwirrt.' } },
    k3_kloetzchen: { name: 'Emolgos linkes Ohr', helfer: { name: 'Raphael', bild: 'raphael', farbe: '#ffd24a', titel: 'RAPHAEL: „AUS OBSIDIAN!“', spruch: 'DAS SPRENGT KEINER MEHR!', tut: 'schutz', wirkung: 'Raphael baut dir zwei Schilde aus Obsidian.' } },
    k3_eskorte: { name: 'das heilige Stirnband', helfer: { name: 'Bruder Pfeil', bild: 'bogenbruder', farbe: '#7ac8ff', titel: 'DIE BRÜDER: „DRACHEN!“', spruch: 'Ehre. Familie. Hotfix.', tut: 'stille', wirkung: 'Die Drachen beißen in die Patchnotes. Der Gott ist benommen.' } },
    k3_sturm: { name: 'Davids Decaff-Kanne', helfer: { name: 'David', bild: 'david', farbe: '#9ad8ff', titel: 'DAVID: „FÜR DEN NEXUS!“', spruch: 'Statistisch bist du fällig!', tut: 'stille', wirkung: 'David rechnet dem Gott vor, warum er unrecht hat. Das dauert.' }, alt: { name: 'der Krähenkönig', bild: 'kraehenkoenig', titel: 'KRÄHENKÖNIG: „KRAH!“', spruch: 'EIN FLUCH AUF DEINEN PATCH!', wirkung: 'Der Krähenkönig verflucht den Patch-Gott.' } },
    k3_karussell: { name: 'Marians Ersatz-Pfannenwender', helfer: { name: 'Marian', bild: 'marian', farbe: '#ff9ac0', titel: 'MARIAN: „NO PIVOT!“', spruch: 'BLOODLUST! ALLE DRAUF!', tut: 'schutz', wirkung: 'Marian zieht die Aggro. Zwei Schilde für dich.' }, alt: { name: 'Julia', bild: 'julia', titel: 'JULIA: „ICH BIN WACH!“', spruch: 'Wer hat mich GEWECKT?!', wirkung: 'Julia ist wach. Der Gott weicht zurück. Zwei Schilde!' } },
  },
  timo: { name: 'Timo', bild: 'timo', farbe: '#9aff9a', titel: 'TIMO: „WELCHER KNOPF?“', spruch: 'Ich drück einfach mal alle!', tut: 'zufall' },
  // Alle sechs Beutestücke: Der Kobold wechselt die Seite
  selbst: { name: 'der Zeitkobold', bild: 'kobold', farbe: '#c88aff', titel: 'ZEITKOBOLD: „DEIN HAMMER? MEINS!“', spruch: 'Hihi! Der Hammer gehört jetzt mir!', tut: 'hammer', wirkung: 'Der Kobold hat den Balancing-Hammer geklaut! Er kommt nicht wieder.' },
};

// ---------------------------------------------------------------------
//  KARTENCHAOS beim Gastwirt: die Regeln wechseln der Reihe nach
// ---------------------------------------------------------------------
DATA.chaosRegeln = [
  { id: 'billig', name: 'ALLES 1 MANA', kurz: 'Alles kostet 1', text: 'Jede Karte kostet 1 Mana. Ja, auch die Drachen.' },
  { id: 'huhn', name: 'HÜHNERHOF', kurz: 'Tote werden Hühner', text: 'Wer stirbt, kommt als Huhn zurück. Hühner bleiben tot. Zum Glück.' },
  { id: 'ansturm', name: 'ALLE LEEROY', kurz: 'Alle greifen sofort an', text: 'Alle Diener dürfen sofort angreifen. Patze weint vor Glück.' },
  { id: 'tausch', name: 'VERKEHRTE WELT', kurz: 'Angriff ↔ Leben', text: 'Angriff und Leben sind vertauscht. Timo hat das Schild falsch herum aufgehängt.' },
  { id: 'besuch', name: 'TAG DER OFFENEN TÜR', kurz: 'Jeden Zug ein Gast', text: 'Zu Beginn jedes Zuges stolpert ein zufälliger Diener herein.' },
  { id: 'riesen', name: 'PROTEIN-WOCHE', kurz: 'Alle +2/+2', text: 'Alle Diener bekommen +2/+2. Gesponsert von Duettgesang.' },
  { id: 'timo', name: 'TIMO BAUT DEIN DECK', kurz: 'Zufallsdecks', text: 'Timo hat beide Decks gebaut. Er weiß nicht mehr, was drin ist.' },
];
DATA.duelle.chaos = {
  gegnerName: 'Gastwirt', bild: 'gastwirt', leben: 26, startMana: 2, maxMana: 10, musik: 'duell', klug: 0.9, chaos: true, verwirrt: 0,
  gegnerDeck: ['knappe', 'raider', 'rufer', 'ingenieurin', 'hamster', 'nervobot', 'schredder', 'yeti', 'troll', 'wasser', 'ruelpser', 'kunde', 'kunde', 'oger', 'boom', 'leeroy'],
  klagen: ['„Vorsicht mit den Stühlen!“', '„HA! Das nenn ich Stimmung!“', '„Das zahlst du!“'],
  start: 'Gastwirt: „Alle Mann an die Tische! Heute gilt eine besondere Regel!“', gegnerZug: 'Der Gastwirt krempelt die Ärmel hoch.', deinZug: 'Du bist dran.',
  sieg: 'Gastwirt: „Was für ein Spiel! Die nächste Runde geht auf mich!“', niederlage: 'Gastwirt: „Das Haus gewinnt! Aber knapp.“',
};
