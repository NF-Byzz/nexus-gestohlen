// =====================================================================
//  KAPITEL 3 – KARTEN, PACKS UND DUELLE (Kamin-Taverne)
//  Werte (Mana/Angriff/Leben) der Monster wie in den ersten Jahren des Vorbilds,
//  Kartentexte selbst formuliert und an die Regeln hier angepasst.
//  Bilder: engine/monster.js (bild = Monster-ID) oder Figur/NPC-ID.
//
//  Eigenschaften:  spott, schild (erster Treffer egal), ansturm, frost, nie (kann nicht angreifen)
//   schrei: 'ziehen' 'bloodlust' 'flamme' 'bots' 'cthun' 'yogg' 'ende' 'welpen'
//   tod:    'ziehen' 'zwei' 'schleim' 'klauen' 'bumm' 'geheimnis'
//   zugende:'feuerball' 'traum' 'kel'       patron / wut / murloc = Sonderregeln
// =====================================================================
window.DATA = window.DATA || {};

DATA.karten = {
  // ---------- Die Nudelfüßler ----------
  patze: { name: 'Patze', bild: 'patze', mana: 1, atk: 2, hp: 1, ansturm: true, seltenheit: 'selten', text: 'Ansturm. Geht sofort all in.' },
  julia: { name: 'Julia', bild: 'julia', mana: 2, atk: 1, hp: 4, spott: true, seltenheit: 'selten', text: 'Spott. Schläft dabei.' },
  david: { name: 'David', bild: 'david', mana: 3, atk: 2, hp: 3, schrei: 'ziehen', seltenheit: 'episch', text: 'Kampfschrei: Zieh eine Karte. (Statistik.)' },
  marian: { name: 'Marian', bild: 'marian', mana: 3, atk: 3, hp: 3, schrei: 'bloodlust', seltenheit: 'episch', text: 'Kampfschrei: Deine Diener +1 Angriff. Bloodlust!' },
  felix: { name: 'Felix', bild: 'felix', mana: 5, atk: 4, hp: 5, schrei: 'flamme', seltenheit: 'legendaer', text: 'Kampfschrei: 2 Schaden an alle feindlichen Diener.' },

  // ---------- Gewöhnlich ----------
  wisp: { name: 'Wisp', bild: 'wisp', mana: 0, atk: 1, hp: 1, seltenheit: 'gewoehnlich', text: 'Kostet nichts. Kann nichts.' },
  raider: { name: 'Murloc Raider', bild: 'raider', mana: 1, atk: 2, hp: 1, murloc: true, seltenheit: 'gewoehnlich', text: 'Mrgl.' },
  knappe: { name: 'Argent Squire', bild: 'knappe', mana: 1, atk: 1, hp: 1, schild: true, seltenheit: 'gewoehnlich', text: 'Gottesschild.' },
  chugger: { name: 'Snowchugger', bild: 'chugger', mana: 2, atk: 2, hp: 3, frost: true, seltenheit: 'gewoehnlich', text: 'Friert jeden ein, den er trifft. Tschu tschu!', spruch: 'Tschu tschu! Die Schneelok rollt.' },
  nervobot: { name: 'Annoy-o-Tron', bild: 'nervobot', mana: 2, atk: 1, hp: 2, spott: true, schild: true, seltenheit: 'gewoehnlich', text: 'Spott. Gottesschild. HALLO! HALLO! HALLO!', spruch: '„HALLO! HALLO! HALLO!“' },
  hamster: { name: 'Loot Hoarder', bild: 'hamster', mana: 2, atk: 2, hp: 1, tod: 'ziehen', seltenheit: 'gewoehnlich', text: 'Todesröcheln: Zieh eine Karte.' },
  forscher: { name: 'Mad Scientist', bild: 'forscher', mana: 2, atk: 2, hp: 2, tod: 'geheimnis', seltenheit: 'gewoehnlich', text: 'Todesröcheln: 2 Schaden an den feindlichen Helden.' },
  ingenieurin: { name: 'Novice Engineer', bild: 'ingenieurin', mana: 2, atk: 1, hp: 1, schrei: 'ziehen', seltenheit: 'gewoehnlich', text: 'Kampfschrei: Zieh eine Karte.' },
  magma: { name: 'Magma Rager', bild: 'magma', mana: 3, atk: 5, hp: 1, seltenheit: 'gewoehnlich', text: '5 Angriff! ... und 1 Leben.' },
  schredder: { name: 'Piloted Shredder', bild: 'schredder', mana: 4, atk: 4, hp: 3, tod: 'zwei', seltenheit: 'gewoehnlich', text: 'Todesröcheln: Ein zufälliger 2-Mana-Diener steigt aus.' },
  yeti: { name: 'Chillwind Yeti', bild: 'yeti', mana: 4, atk: 4, hp: 5, seltenheit: 'gewoehnlich', text: 'Kein Text. Braucht er nicht.' },
  troll: { name: 'Sen\'jin Shieldmasta', bild: 'troll', mana: 4, atk: 3, hp: 5, spott: true, seltenheit: 'gewoehnlich', text: 'Spott.' },
  wasser: { name: 'Water Elemental', bild: 'wasser', mana: 4, atk: 3, hp: 6, frost: true, seltenheit: 'gewoehnlich', text: 'Friert jeden ein, den es trifft.' },
  oger: { name: 'Boulderfist Ogre', bild: 'oger', mana: 6, atk: 6, hp: 7, seltenheit: 'gewoehnlich', text: 'Groß. Ehrlich. Oger.' },
  // ---------- Selten ----------
  huhn: { name: 'Angry Chicken', bild: 'huhn', mana: 1, atk: 1, hp: 1, wut: true, seltenheit: 'selten', text: '+5 Angriff, wenn verletzt. Bei 1 Leben ein guter Plan.', spruch: '„BOOOK!“' },
  rufer: { name: 'Murloc Tidecaller', bild: 'rufer', mana: 1, atk: 1, hp: 2, murloc: true, seltenheit: 'selten', text: '+1 Angriff für jeden weiteren Murloc.' },
  kunde: { name: 'Grim Patron', bild: 'kunde', mana: 5, atk: 3, hp: 3, patron: true, seltenheit: 'selten', text: 'Überlebt er Schaden, kommt noch einer.', spruch: '„ALLE HIER REIN!“' },
  ruelpser: { name: 'Sludge Belcher', bild: 'ruelpser', mana: 5, atk: 3, hp: 5, spott: true, tod: 'schleim', seltenheit: 'selten', text: 'Spott. Todesröcheln: Schleim (1/2, Spott).' },
  // ---------- Legendär ----------
  patches: { name: 'Patches the Pirate', bild: 'patches', mana: 1, atk: 1, hp: 1, ansturm: true, schrei: 'ziehen', seltenheit: 'legendaer', text: 'Ansturm. Springt aus dem Deck, eine Karte kommt mit.', spruch: 'Patches ist jetzt für dich zuständig!' },
  leeroy: { name: 'Leeroy Jenkins', bild: 'leeroy', mana: 5, atk: 6, hp: 2, ansturm: true, schrei: 'welpen', seltenheit: 'legendaer', text: 'Ansturm. Der Gegner bekommt zwei Welpen (1/1).', spruch: 'LEEEEROOOOY!' },
  sylvanas: { name: 'Sylvanas Windrunner', bild: 'sylvanas', mana: 6, atk: 5, hp: 5, tod: 'klauen', seltenheit: 'legendaer', text: 'Todesröcheln: Nimmt einen feindlichen Diener mit auf deine Seite.' },
  boom: { name: 'Dr. Boom', bild: 'boom', mana: 7, atk: 7, hp: 7, schrei: 'bots', seltenheit: 'legendaer', text: 'Kampfschrei: Zwei Bots (1/1), die beim Tod explodieren.', spruch: 'Dr. Boom. Wer sonst.' },
  ragnaros: { name: 'Ragnaros the Firelord', bild: 'ragnaros', mana: 8, atk: 8, hp: 8, nie: true, zugende: 'feuerball', seltenheit: 'legendaer', text: 'Greift nicht an. Am Zugende: 8 Schaden an zufälligen Feind.', spruch: 'STIRB, INSEKT! (Er meint alle.)' },
  kelthuzad: { name: 'Kel\'Thuzad', bild: 'kelthuzad', mana: 8, atk: 6, hp: 8, zugende: 'kel', seltenheit: 'legendaer', text: 'Zugende: Deine in diesem Zug gestorbenen Diener kommen zurück.' },
  ysera: { name: 'Ysera', bild: 'ysera', mana: 9, atk: 4, hp: 12, zugende: 'traum', seltenheit: 'legendaer', text: 'Zugende: Du träumst dir eine Karte. (Julias Vorbild.)', spruch: 'Julia: „So will ich auch arbeiten.“' },
  soggoth: { name: 'Soggoth the Slitherer', bild: 'soggoth', mana: 9, atk: 5, hp: 9, spott: true, seltenheit: 'legendaer', text: 'Spott. Der Schleicher. Unfassbar glitschig.', spruch: 'SOGGOTH! Es wird glitschig.' },
  cthun: { name: 'C\'Thun', bild: 'cthun', mana: 10, atk: 6, hp: 6, schrei: 'cthun', seltenheit: 'legendaer', text: 'Kampfschrei: 6 Schaden, zufällig auf alle Feinde verteilt.', spruch: 'Dein Deck wird dich verraten ...' },
  yogg: { name: 'Yogg-Saron, Hope\'s End', bild: 'yogg', mana: 10, atk: 7, hp: 5, schrei: 'yogg', seltenheit: 'legendaer', text: 'Kampfschrei: Fünf zufällige Zauber. Auf irgendwen.', spruch: 'YOGG! Niemand weiß, was jetzt passiert. Auch Yogg nicht.' },
  todesschwinge: { name: 'Deathwing', bild: 'todesschwinge', mana: 10, atk: 12, hp: 12, schrei: 'ende', seltenheit: 'legendaer', text: 'Kampfschrei: Zerstört alles andere. Auch deine Hand.', spruch: 'ALLES BRENNT!' },

  // ---------- Nur im Kampf (nicht im Pack) ----------
  boombot: { name: 'Boom Bot', bild: 'boombot', mana: 1, atk: 1, hp: 1, tod: 'bumm', token: true, text: 'Todesröcheln: 1 bis 4 Schaden an zufälligen Feind.' },
  schleimi: { name: 'Schleim', bild: 'schleimi', mana: 1, atk: 1, hp: 2, spott: true, token: true, text: 'Spott. Blubb.' },
  welpe: { name: 'Welpe', bild: 'welpe', mana: 1, atk: 1, hp: 1, token: true, text: 'Viele Welpen! LINKS!' },
  tentakel: { name: 'Zappelnder Tentakel', bild: 'soggoth', mana: 2, atk: 2, hp: 2, token: true, text: 'Wackelt.' },
  // Timos Karten
  timokarte: { name: 'Timo', bild: 'timo', mana: 2, atk: 1, hp: 3, seltenheit: 'gewoehnlich', token: true, text: 'Fragt, was Spott ist.', spruch: '„Was macht die Karte?“' },
  coachkarte: { name: 'Coach Timo', bild: 'coachtimo', mana: 4, atk: 3, hp: 4, spott: true, seltenheit: 'selten', token: true, text: 'Spott. Kostet 200 € pro Runde.', spruch: '„Das macht 200 Euro!“' },
};

// ---------------------------------------------------------------------
//  PACKS
// ---------------------------------------------------------------------
DATA.packs = {
  taverne: {
    goldenImPack: 4,                       // hier kommt garantiert der goldene Soggoth
    legendaer: 'soggoth',
    chancen: { legendaer: 0.03, episch: 0.08, selten: 0.27 },   // Rest: gewöhnlich
    goldChance: 0.04, gottChance: 0.02,
    staub: { gewoehnlich: 5, selten: 20, episch: 100, legendaer: 400 },   // Entzauber-Werte
    herstellen: 1600,
    // Ereignisse nach dem goldenen Soggoth: Pack-Nummer danach → Ereignis
    ereignisse: { 1: 'weiter', 2: 'augen', 3: 'frisst', 4: 'murloc', 5: 'yogg', 6: 'huhn', 7: 'kripp', 8: 'gott', 10: 'zweiter', 12: 'cthun', 15: 'absturz' },
    zufall: ['augen', 'murloc', 'yogg', 'huhn', 'frisst', 'kripp'], zufallChance: 0.25,
    start: 'Irgendwo in diesem Stapel wartet der goldene Soggoth. Halte E gedrückt und reiß das Pack auf!',
    // Kommentare aus der Taverne (nach schlechten Packs)
    schlecht: [
      'Krippenparian: „Vierzig Staub. Das ist mehr, als ich heute hatte.“', 'Timo: „Nur graue Karten. Sind die selten?“', 'David: „Der Erwartungswert ist eine Lüge.“',
      'Timo: „Kann man Staub essen?“', 'Krippenparian: „Ja. So sieht mein Leben aus.“', 'Gastwirt: „Sieht nach einem Budget-Deck aus.“', 'TrumpfHS: „Fünf Karten für ein Pack. Technisch gesehen: Value.“',
    ],
    gut: ['LEGENDÄR! Die halbe Taverne steht auf den Stühlen.', 'Krippenparian: „Warum. Er. Und. Nicht. Ich.“', 'Der Gastwirt lässt ein Glas fallen. LEGENDÄR!', 'TrumpfHS nickt einmal langsam. Höchste Anerkennung.'],
    legendaerText: 'GOLDENER SOGGOTH!!! DER SCHLEICHER!!! Die ganze Taverne schreit!',
    ereignisText: {
      weiter: 'Krippenparian: „Du hast ihn schon ... und machst WEITER? Du bist jetzt einer von uns.“',
      augen: 'Es ist dunkler geworden. Hinter dem Pack ... blinzelt da etwas?',
      frisst: 'SCHLURP. Soggoth hat eine deiner Karten gefressen. Er entschuldigt sich mit feuchtem Staub.',
      murloc: 'MRGLGLGLGL! Ein Murloc-Pack! Die ganze Taverne gurgelt mit!',
      yogg: 'YOGG-SARON steckt im Pack! Das Rad dreht sich ...',
      huhn: 'Fünf Angry Chickens. Ein Zeichen. Wofür, weiß niemand.',
      kripp: 'Krippenparian reißt dir ein Pack weg. „Nur eins!“ ... Fünf Wisps. Er gibt es wortlos zurück.',
      gott: 'G O D   P A C K !!!  Fünf goldene Legendarys! Das passiert einmal im Leben!',
      zweiter: 'NOCH EIN SOGGOTH! Die beiden erkennen sich. Sie halten Tentakel. Alle weinen.',
      cthun: 'C\'THUN öffnet sein Auge. Drei Alte Götter in deiner Sammlung ... Etwas unter der Taverne wacht auf.',
      absturz: 'Zu viel Staub. Viel zu viel Staub.',
    },
    yoggText: {
      kopf: 'Yogg dreht die Welt auf den Kopf.', huhn: 'Yogg verwandelt alles in Hühner.', staub: 'Yogg niest. +777 Staub!', karte: 'Yogg schenkt dir eine Legendary. Aus Versehen.',
      selbst: 'Yogg zaubert auf sich selbst. Yogg verschwindet. Typisch.',
    },
    goldText: 'Goldene Karte!',
  },
};

// ---------------------------------------------------------------------
//  DUELLE   (hinweis: Decks bestehen aus Karten-IDs von oben)
// ---------------------------------------------------------------------
DATA.spielerDeck = ['patze', 'patze', 'julia', 'julia', 'knappe', 'chugger', 'chugger', 'nervobot', 'hamster', 'david', 'david', 'marian', 'yeti', 'schredder', 'wasser', 'troll', 'felix', 'oger'];
DATA.duelle = {
  timo: {
    gegnerName: 'Timo', bild: 'timo', leben: 18, startMana: 1, maxMana: 8, musik: 'duell', klug: 0,
    gegnerDeck: ['wisp', 'wisp', 'raider', 'raider', 'timokarte', 'timokarte', 'huhn', 'huhn', 'magma', 'magma', 'hamster', 'coachkarte', 'coachkarte', 'yeti', 'oger'],
    trost: ['Timo: „Du guckst so traurig. Nimm vier von meinen Herzen. Was sind Herzen?“', 'Timo: „Ich mach diesmal die Augen zu. Das ist fair, oder?“', 'Timo: „Ich hab mein Deck verlegt. Fang ruhig schon an.“'],   // Hilfe nach Niederlagen
    verwirrt: 0.35,   // Chance, dass Timo in einer Aktion nichts tut, sondern etwas fragt
    sprueche: ['„Muss ich jetzt was machen?“', '„Was ist Mana? Ist das wie Manna?“', '„Ich warte, bis du einen Fehler machst. Taktik.“', '„Darf ich eine Karte zurücklegen?“', '„Das Huhn hat fünf Angriff! ... Wann?“'],
    start: 'Timo: „Ich hab ein Deck gebaut! Lauter Karten, die ich nicht verstehe.“',
    gegnerZug: 'Timo ist dran. Er denkt nach. Hörbar.', deinZug: 'Du bist dran.',
    sieg: 'Timo: „Ich hab verloren? Ich dachte, ich gewinne, wenn ich Karten habe.“', niederlage: 'Gegen Timo verloren. Arena-Bilanz: legendär schlecht.',
  },
  kripp: {
    gegnerName: 'Krippenparian', bild: 'krippenparian', leben: 22, startMana: 2, maxMana: 10, musik: 'duell_ernst', klug: 0.75,
    gegnerDeck: ['knappe', 'chugger', 'nervobot', 'hamster', 'forscher', 'forscher', 'ingenieurin', 'schredder', 'schredder', 'yeti', 'wasser', 'ruelpser', 'kunde', 'sylvanas', 'boom', 'oger'],
    verwirrt: 0,
    trost: ['Krippenparian: „Der Chat will, dass ich dir helfe. Plus vier Leben. Danke, Chat.“', 'Krippenparian: „Ich hab nicht geschlafen. Das ist deine Chance.“ (Extra-Karte!)', 'Krippenparian: „Ich trink kurz Orangensaft. Mit beiden Händen.“ (Extra-Karten!)'],
    klagen: ['„Natürlich hat er die Karte.“', '„IMMER genau diese eine Karte!“', '„Nie Glück. Nicht einmal.“', '„Chat, seht ihr das? SEHT IHR DAS?“', '*trinkt sehr langsam Orangensaft*'],
    start: 'Krippenparian: „Arena-Deck. 11 Siege. Heute kommt der zwölfte. Der zwölfte kommt nie.“',
    gegnerZug: 'Krippenparian rechnet alle Möglichkeiten durch. Laut.', deinZug: 'Du bist dran.',
    sieg: 'Krippenparian: „Und da ist es. 11-3. Wie immer. Danke fürs Zuschauen.“', niederlage: 'Krippenparian: „Ich ... hab gewonnen? Das glaubt mir keiner.“',
  },
  trumpf: {
    gegnerName: 'TrumpfHS', bild: 'trumpfhs', leben: 24, startMana: 2, maxMana: 10, musik: 'duell_ernst', klug: 1, value: true,
    gegnerDeck: ['ingenieurin', 'hamster', 'hamster', 'nervobot', 'yeti', 'yeti', 'troll', 'wasser', 'wasser', 'ruelpser', 'ruelpser', 'sylvanas', 'boom', 'ragnaros', 'oger', 'schredder'],
    verwirrt: 0,
    klagen: ['„Ein guter Zug. Nicht der beste. Aber ein guter.“', '„Merkt euch: Eine Karte, zwei Karten.“', '„Ich notiere das. Lektion 214.“'],
    start: 'TrumpfHS: „Lektion 1: Ich ziehe jede Runde eine Karte mehr. Das nennt man Value.“',
    gegnerZug: 'TrumpfHS erklärt seinen Zug. Ausführlich.', deinZug: 'Du bist dran.',
    sieg: 'TrumpfHS: „Sehr sauber gespielt. Bestanden. Hier ist dein Schlüssel zu Value-Stadt.“', niederlage: 'TrumpfHS: „Nochmal von vorn. Lektion 1.“',
  },
  goetter: {
    gegnerName: 'DIE ALTEN GÖTTER', bild: 'cthun', leben: 34, startMana: 3, maxMana: 10, musik: 'goetter', musik2: 'goetter2', klug: 0.8, goetter: true,
    gegnerDeck: ['tentakel', 'tentakel', 'tentakel', 'schleimi', 'schleimi', 'ruelpser', 'ruelpser', 'forscher', 'soggoth', 'kelthuzad', 'todesschwinge', 'sylvanas', 'kunde'],
    verwirrt: 0,
    klagen: ['„DEIN MUT WIRD SCHWINDEN.“', '„DEINE FREUNDE WERDEN DICH VERLASSEN.“ – David: „Bin nur kurz Decaff holen.“', '„DU BIST SCHON TOT.“ – Timo: „Echt jetzt?“'],
    start: 'Der Boden der Taverne bricht auf. „ICH SEHE DICH.“ – Gastwirt: „Das zahlt ihr aber.“',
    gegnerZug: 'Etwas Uraltes bewegt sich.', deinZug: 'Du bist dran. Noch.',
    sieg: 'Das Auge schließt sich. Gastwirt: „Und wer wischt den Schleim weg?“', niederlage: '„TÖRICHT.“ ... Der Gastwirt zieht dich aus dem Loch.',
  },
};

// ---------------------------------------------------------------------
//  DIALOGE (ersetzen die alten Fassungen aus taverne.js / details.js)
// ---------------------------------------------------------------------
(() => {
  const K = 'krippenparian';
  const D = DATA.dialoge;
  DATA.quests.k3q2 = { titel: 'Die Kamin-Taverne', schritte: [
    'Hol dir bei Krippenparian ein paar Packs.',
    'Fordere Timo zum Kartenduell heraus (hinten am Tisch).',
    'Krippenparian will dich im Finale sehen. Neue Karten? Einfach weiter Packs öffnen!',
  ] };
  D.k3_kripp = {
    start: [
      { wennFlag: 'sockgoth_gezogen', go: 'menue' },
      { s: K, t: 'Hey Leute, Krippenparian hier. Heute öffnen wir Packs. Viele Packs. Zu viele Packs.' },
      { s: K, t: 'Ich hab noch einen Stapel übrig. Irgendwo da drin ist der goldene Soggoth. Ich hab ihn nie gezogen. Natürlich nicht.' },
      { s: 'player', t: {
        david: 'Die Wahrscheinlichkeit ist minimal. Ich mach es trotzdem.', marian: 'Loot-Truhen! Endlich was, das ich kenne.',
        julia: 'Ich mach nur eins auf und schlaf dann.', patze: 'Ich öffne alle. All in.' } },
      { quest: 'k3q2', schritt: 0 },
      { aktion: 'packopening', danach: 'k3_pack_fertig' },
    ],
    menue: [
      { wennFlag: 'goetter_wach', wennNichtFlag: 'duell_goetter_gewonnen', go: 'menue_goetter' },
      { s: K, t: ['Na? Noch ein Pack? Man sagt immer „nur noch eins“.', 'Ich hatte noch NIE Glück. Aber du ... mach mal auf.', 'Der Stapel wird nicht kleiner. Ich hab nachgezählt.'], wahl: [
        { t: 'Packs öffnen', go: 'packs' }, { t: 'Duell gegen dich!', go: 'duell' }, { t: 'Nur kurz Hallo sagen', go: 'reden' } ] },
    ],
    menue_goetter: [
      { s: K, t: 'Unter meinem Tisch ... flüstert es. Es kennt meine Sammlung. ALLE meine Karten.', wahl: [
        { t: 'Ins Loch schauen (Geheimer Boss)', go: 'goetter' }, { t: 'Packs öffnen', go: 'packs' }, { t: 'Duell gegen dich!', go: 'duell' }, { t: 'Lieber nicht', go: 'reden' } ] },
    ],
    packs: [{ aktion: 'packopening', danach: 'k3_pack_fertig' }],
    duell: [
      { wennNichtFlag: 'duell_timo_gewonnen', s: K, t: 'Erst Timo. Wer gegen Timo verliert, darf nicht gegen mich. Das ist die einzige Regel.', ende: true },
      { wennFlag: 'duell_kripp_gewonnen', s: K, t: 'Revanche? Okay. Diesmal hab ICH die eine Karte. Bestimmt.' },
      { s: K, t: 'Das Finale. Dein Deck gegen meins. Deine gezogenen Legendarys sind übrigens alle drin.' },
      { aktion: 'kartenduell', duell: 'kripp', sieg: 'k3_kripp_sieg', niederlage: 'k3_kripp_niederlage' },
    ],
    goetter: [{ aktion: 'kartenduell', duell: 'goetter', sieg: 'k3_goetter_sieg', niederlage: 'k3_goetter_niederlage' }],
    reden: [{ s: K, t: ['Ich hab früher Dämonen auf der höchsten Stufe gejagt. War entspannter als Arena.', 'Der Gegner hatte genau die eine Karte. Er hat IMMER genau die eine Karte.', 'Orangensaft war heute im Angebot. Bester Tag seit Langem.'] }],
  };
  D.k3_pack_fertig = { start: [
    { wennFlag: 'kripp_geschockt', ende: true, setze: 'kripp_geschockt' },
    { setze: 'kripp_geschockt' },
    { s: K, t: 'Der goldene SOGGOTH?! Leute, clippt das! CLIPPT DAS! ... Ich öffne seit Jahren. Seit JAHREN.' },
    { s: 'timo', t: '*von hinten* Sockgoth? Wegen der Socken?' },
    { s: 'player', t: { default: 'Er ist wunderschön. Und glitschig.', david: 'Die Wahrscheinlichkeit dafür ist ... egal, er ist golden.' } },
    { quest: 'k3q2', schritt: 1 },
    { s: K, t: 'Timo sitzt hinten am Tisch und wartet auf ein Duell. Und wenn du süchtig bist wie ich: Der Stapel hier liegt noch da. Manche sagen, tief unten sind ... andere Packs.' },
  ] };
  D.k3_timo_duell = {
    start: [
      { wennFlag: 'duell_timo_gewonnen', go: 'danach' },
      { wennNichtFlag: 'sockgoth_gezogen', go: 'vorher' },
      { s: 'timo', t: 'Ein Duell? Ich hab ein Deck! Ich weiß nicht, was drin ist, aber es ist ein Deck!' },
      { s: 'erzaehler', t: 'KARTENDUELL: W/S wechselt zwischen Hand und Brett, A/D wählt, E spielt Karten aus oder greift an, Q = Feuerstoß (2 Mana, 2 Schaden). Spott-Diener müssen zuerst fallen.' },
      { aktion: 'kartenduell', duell: 'timo', sieg: 'k3_duell_sieg', niederlage: 'k3_duell_niederlage' },
    ],
    vorher: [{ s: 'timo', t: 'Ich will ein Duell! Aber erst brauchst du Karten. Krippenparian hat welche. Glaub ich.' }],
    danach: [
      { s: 'timo', t: ['Revanche? Ich hab jetzt verstanden, was Mana ist. Glaub ich. Nein.', 'Ich hab ein neues Deck. Es ist dasselbe. Aber andersrum.'], wahl: [{ t: 'Revanche!', go: 'nochmal' }, { t: 'Später.', go: 'spaeter' }] },
    ],
    nochmal: [{ aktion: 'kartenduell', duell: 'timo', sieg: 'k3_timo_revanche', niederlage: 'k3_duell_niederlage' }],
    spaeter: [{ s: 'timo', t: 'Okay. Ich üb so lange Spott.' }],
  };
  D.k3_timo_revanche = { start: [{ s: 'timo', t: 'Zweimal verloren! Das ist eine Serie!' }] };
  D.k3_duell_sieg = { start: [
    { s: 'timo', t: 'Ich hab verloren. Aber es hat Spaß gemacht. Was war nochmal Spott?' },
    { s: K, t: '*steht auf* Moment. DU hast das Deck mit dem goldenen Soggoth. Ich hab elf Siege. Mir fehlt genau EINER.' },
    { s: 'gastwirt', t: 'Oho! Ein Finale! Alle Mann an die Tische! ... Und Finger weg vom Katapult!' },
    { quest: 'k3q2', schritt: 2 },
  ] };
  D.k3_kripp_niederlage = { start: [
    { zaehle: 'duellNiederlagen' }, { s: K, t: 'Zwölf Siege. ZWÖLF! ... Das zählt nicht, oder? Das zählt nie.' },
    { s: 'erzaehler', t: '(Tipp: Öffne weiter Packs. Jede Legendary wandert automatisch in dein Deck. Mit 1.600 Staub kannst du eine herstellen.)' },
  ] };
  D.k3_kripp_sieg = { start: [
    { wennFlag: 'fragment2_da', s: K, t: 'Schon wieder. Ich bin nicht mal mehr überrascht.', ende: true },
    { setze: 'fragment2_da' },
    { s: K, t: '11-3. Natürlich. Aber weißt du was? Das war das beste Spiel seit Monaten.' },
    { s: 'player', t: { default: 'Du hattest wirklich kein Glück.', david: 'Rein statistisch hättest du gewinnen müssen. Tut mir leid.', julia: 'Ich war die ganze Zeit wach. Fast.', patze: 'Gesicht ist der richtige Ort. War schon immer so.' } },
    { s: K, t: 'Hier. Das hab ich in einem Pack gefunden. Keine Karte. Aber es leuchtet, wenn man an früher denkt.' },
    { gib: 'fragment2' }, { quest: 'k3q2', fertig: true },
    { aktion: 'riss' },
  ] };
  D.k3_trumpf = { start: [
    { wennFlag: 'duell_trumpf_gewonnen', s: 'trumpfhs', t: ['Willkommen zurück, Ehrenbürger von Value-Stadt.', 'Heute üben wir: Nichts tun. Es ist oft der beste Zug.'], ende: true },
    { s: 'trumpfhs', t: 'Willkommen in Value-Stadt. Ich bin hier Bürgermeister. Lektion 1: Zwei Karten sind mehr als eine.' },
    { s: 'trumpfhs', t: ['Wir tauschen ruhig. Wir atmen. Der Gegner hat bald keine Karten mehr. Wir haben sieben.', 'Ins Gesicht hauen? Nein. Erst das Board. Dann die Hand. Dann, irgendwann, das Gesicht.'] },
    { wennNichtFlag: 'duell_timo_gewonnen', ende: true, s: 'trumpfhs', t: 'Für die Abschlussprüfung bist du noch nicht so weit. Üb erst mal mit Timo.' },
    { s: 'trumpfhs', t: 'Du hast geübt, das sehe ich. Bereit für die Abschlussprüfung?', wahl: [{ t: 'Prüfung antreten! (Duell)', go: 'los' }, { t: 'Ich muss noch lernen.', go: 'nein' }] },
  ], los: [{ aktion: 'kartenduell', duell: 'trumpf', sieg: 'k3_trumpf_sieg', niederlage: 'k3_trumpf_niederlage' }], nein: [{ s: 'trumpfhs', t: 'Geduld. Sehr gut. Das war schon die halbe Prüfung.' }] };
  D.k3_trumpf_sieg = { start: [
    { s: 'trumpfhs', t: 'Bestanden. Ich ernenne dich zum Ehrenbürger von Value-Stadt. Es gibt keine Feier. Feiern sind ineffizient.' },
    { wennNichtFigur: 'david', s: 'david', t: '*von hinten* Du hast den BÜRGERMEISTER besiegt?! Zwei ist doch nicht mehr als eins? ... Doch. Mist.' },
  ] };
  D.k3_trumpf_niederlage = { start: [{ s: 'trumpfhs', t: 'Du hast zu früh das Gesicht angegriffen. Ich habe es dir angesehen. Nochmal, wenn du willst.' }] };
  D.k3_goetter_sieg = { start: [
    { s: 'erzaehler', t: 'Das Auge schließt sich. Die Dielen rücken wieder zusammen. Übrig bleibt eine sehr große, sehr nasse Socke.' },
    { s: K, t: 'Das ... war der Clip des Jahrhunderts. Und meine Kamera war aus.' },
    { s: 'timo', t: 'Hab ich euch doch gesagt. SOCKgoth.' },
  ] };
  D.k3_goetter_niederlage = { start: [{ s: 'erzaehler', t: 'Alles wird dunkel. Und glitschig. (Das Loch unter dem Tisch ist noch da.)' }] };
})();
