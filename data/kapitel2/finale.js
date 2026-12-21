// =====================================================================
//  KAPITEL 2 – LIGA PLATIN („Der Smurf“) + DIAMANT-FINALE
//  Platin: xX_NeuHier_Xx dreimal erwischen → es ist Felix.
//  Diamant: Bosskampf gegen den Elo-Hell-Wächter (Einstellungen: DATA.eloboss)
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  elowaechter: { name: 'Elo-Hell-Wächter', vorlage: 'boss', barks: ['Niemand verlässt die Elo-Hölle.', 'uninstall.', 'ez.'] },
});

DATA.quests.k2q5 = {
  titel: 'Der Smurf',
  schritte: [
    'Erwisch xX_NeuHier_Xx! (1/3)',
    'Er ist weiter oben. Erwisch ihn nochmal! (2/3)',
    'Ganz oben auf dem Turm! (3/3)',
  ],
};
DATA.quests.k2p5 = { titel: 'Promo nach Diamant', schritte: ['Mit 100 LP zum Promo-Wächter. Danach: das Finale.'] };
DATA.quests.k2q9 = { titel: 'Raus aus der Elo-Hölle', schritte: ['Besiege den Elo-Hell-Wächter.'] };

// ---------------------------------------------------------------------
//  Bosskampf: Elo-Hell-Wächter (gleiche Technik wie der Grinch-Baron)
// ---------------------------------------------------------------------
DATA.eloboss = {
  name: 'ELO-HELL-WÄCHTER',
  arena: { links: 2, rechts: 17 },
  herzen: 3,
  wandFarbe: '90,200,255',
  musik: 'eloboss',
  dialoge: { nachFuesse: 'k2_elo_flame', nachSmite: 'k2_elo_sieg', tod: 'k2_elo_tod' },
  phasen: ['Phase 1: Tilt-Welle', 'Phase 3: Team-Finisher', ''],
  fuesse: {
    dauer: 20,
    swirlyTakt: 0.75,
    geschenkTakt: 1.0,
    geschenkWarn: 0.8,
    buchstaben: ['R', 'E', 'P', 'O', 'T', '?'],   // fallende REPORT-Buchstaben statt Geschenke
    rufe: [
      'Marian (Voice): Watch your feet!',
      'David (Voice): Die Buchstaben fallen nach einem Muster. Glaub ich.',
      'Julia (Voice): Ich bin wach. Ich bin wach!',
      'Patze (Voice): Soll ich all in? Ich geh all in.',
      'xX_NeuHier_Xx (Voice): ?',
      'Coach Timo (Voice): Einfach nicht getroffen werden! Kostet 200 Euro.',
    ],
  },
  smite: {
    titel: 'TEAM-FINISHER!',
    treffer: 1,
    tempo: [1.0],
    zone: 0.24,
    zoneDavid: 0.34,
    hpStart: 30,
    erfolg: ['TEAM-FINISHER!'],
    fehlschlag: ['Zu früh! Patze war schon all in.', 'Daneben! Julia hat kurz geblinzelt.', 'Verpasst! Marian hat „Bloodlust“ zu früh gerufen.', 'Daneben, {player}! Nochmal!'],
  },
};

Object.assign(DATA.dialoge, {
  // ------------------------------------------------------------------
  //  PLATIN
  // ------------------------------------------------------------------
  k2_platin_intro: {
    start: [
      { s: 'erzaehler', t: 'PLATIN IV. Polarlicht. Stille. Und irgendwo da oben tippt jemand „?“ in den Chat.' },
      { quest: 'k2q5', schritt: 0 },
    ],
  },
  k2_smurf_p1: {
    start: [
      { s: 'smurf', t: 'Du schon wieder?! Ich bin ganz neu hier. Platin ist meine allererste Liga. Direkt nach dem Tutorial.' },
      { s: 'player', t: { default: 'Du warst in Eisen, Bronze UND Silber.', david: 'Rein statistisch ist niemand so schnell in Platin. Außer Smurfs.' } },
      { s: 'smurf', t: 'Zufall. Glück. Talent. Muss los. Meine Mama ruft. Ich hab eine Mama. Ganz normal.' },
      { effekt: 'lilaflamme', bei: 18 },
      { setze: 'smurf_p1' }, { lp: 10 }, { quest: 'k2q5', schritt: 1 },
    ],
  },
  k2_smurf_p2: {
    start: [
      { s: 'smurf', t: 'Du verfolgst mich? Das ist Stalking. Ich report dich. Grund: ... zu gut.' },
      { s: 'player', t: { default: 'Nimm die Kappe ab.', marian: 'Felix, Nele weiß Bescheid.', patze: 'Ich erkenn dich am Ping, Felix.' } },
      { s: 'smurf', t: 'Kappe? Welche Kappe? Das ist mein Kopf. Tschüss!' },
      { effekt: 'lilaflamme', bei: 38 },
      { setze: 'smurf_p2' }, { lp: 10 }, { quest: 'k2q5', schritt: 2 },
    ],
  },
  k2_smurf_p3: {
    start: [
      { s: 'smurf', t: '... Okay. OKAY.' },
      { effekt: 'lilaflamme', bei: 58 },
      { setze: 'smurf_p3' },
      { s: 'felix', t: 'Ich bin es. Felix. Mit Kappe. Smurfen in Eisen ist einfach zu leicht. Ich bin 47:0 gegangen. Langweilig.' },
      { s: 'player', t: {
        david: 'Semester 47, 47:0. Das Universum will uns was sagen.',
        marian: 'Felix! Wir sind in der Elo-Hölle gefangen und du SMURFST?',
        julia: 'Ich wusste es. Ich hab nur nichts gesagt. Ich hab geschlafen.',
        patze: 'Ich hab es am Ping erkannt. Am ersten Tag.',
      } },
      { s: 'felix', t: 'Der Elo-Hell-Wächter hält euch fest? Den kenn ich. Er hat mich mal Eisen genannt. Ich hab heute noch Albträume.' },
      { s: 'felix', t: 'Ich helf euch. Aber nur, weil Smurfen langweilig wird, wenn es klappt.' },
      { lp: 10 },
      { quest: 'k2q5', fertig: true },
      { quest: 'k2p5', schritt: 0 },
    ],
  },
  k2_felix_platin: {
    start: [{ s: 'felix', t: ['Der Promo-Wächter hat Angst vor mir. Zu Recht.', 'Ich bin nicht mehr Smurf. Nur noch ... Felix.', '?'] }],
  },
  k2_promo_platin: {
    start: [
      { wennFlag: 'promo_platin', go: 'danach' },
      { wennNichtFlag: 'smurf_p3', go: 'ohne' },
      { wennNichtLP: 100, go: 'zuwenig' },
      { s: 'promowaechter', t: 'Ihr habt einen Smurf überführt. Das reicht mir. Ehrlich gesagt hab ich Angst vor ihm.' },
      { s: 'felix', t: '?' },
      { s: 'promowaechter', t: 'Die Promo nach Diamant ist ... ein Bosskampf. Der Elo-Hell-Wächter wartet. Viel Glück.' },
      { setze: 'promo_platin' },
      { quest: 'k2p5', fertig: true },
      { quest: 'k2q9', schritt: 0 },
    ],
    ohne: [{ s: 'promowaechter', t: 'Da oben läuft ein verdächtiger Neuling rum. Erst den überführen, dann Promo.' }],
    zuwenig: [{ s: 'promowaechter', t: 'Du hast {lp} LP. Für die letzte Promo brauchst du 100.' }],
    danach: [{ s: 'promowaechter', t: 'Diamant ist da lang. Und der Wächter. Ich bleib hier.' }],
  },

  // ------------------------------------------------------------------
  //  DIAMANT – Finale
  // ------------------------------------------------------------------
  k2_diamant_intro: {
    start: [
      { s: 'erzaehler', t: 'DIE PROMO NACH DIAMANT. Ein kalter Saal. Ganz hinten lodert etwas Graues mit roten Augen.' },
    ],
  },
  k2_elo: {
    start: [
      { wennFlag: 'elo_gesprochen', go: 'nochmal' },
      { s: 'elowaechter', t: 'WILLKOMMEN IN DER PROMO NACH DIAMANT. Ich bin der ELO-HELL-WÄCHTER. Niemand verlässt die Elo-Hölle.' },
      { s: 'elowaechter', t: 'Ich habe dich beobachtet. Feed-Gruben. 47 Minuten Queue. Karten mit Patze. Erbärmlich.' },
      { s: 'player', t: {
        david: 'Statistisch gesehen hast du eine Schwäche. Ich weiß nur noch nicht, welche.',
        marian: 'Okay, Raid: Watch your feet, Bloodlust on pull ... ich bin wieder allein, oder?',
        julia: 'Ich bin so wach wie noch nie. Das wird dir leidtun.',
        patze: 'ALL IN. Ich hab gefragt. Niemand hat Nein gesagt.',
      } },
      { setze: 'elo_gesprochen' },
      { go: 'auswahl' },
    ],
    nochmal: [{ s: 'elowaechter', t: ['Zurück aus der Feed-Grube?', 'Noch eine Runde Leiden?'], go: 'auswahl' }],
    auswahl: [
      { s: 'elowaechter', t: 'Bereit für deine Promo?', wahl: [
        { t: 'Bereit. Raus aus der Elo-Hölle!', go: 'kampf' },
        { t: 'Noch nicht.', go: 'nein' },
      ] },
    ],
    nein: [{ s: 'elowaechter', t: 'Feigling. Ich warte. Ich hab Zeit. Ewig.' }],
    kampf: [
      { s: 'elowaechter', t: 'TILT-WELLE!' },
      { s: 'erzaehler', t: 'PHASE 1: Pinke Swirlies → springen. Schatten am Boden → da fällt ein REPORT-Buchstabe, weglaufen! 3 Herzen.' },
      { aktion: 'bosskampf', boss: 'eloboss' },
    ],
  },
  k2_elo_tod: {
    start: [
      { lp: -10 },
      { s: 'elowaechter', t: ['Abstieg! ... Nur Spaß. Abstiegsschutz. Nochmal.', 'gg ez. Report: Tilt.', 'Getötet von einem Buchstaben. Peinlich.'] },
      { s: 'erzaehler', t: 'Respawn! Phase 1 startet neu.' },
    ],
  },
  // Phase 2: Chat-Flame (Dialog)
  k2_elo_flame: {
    start: [
      { s: 'elowaechter', t: 'Du hast die Tilt-Welle überlebt?! Dann eben ... DER CHAT!' },
      { go: 'r1' },
    ],
    r1: [
      { s: 'elowaechter', t: '[All] Elo-Hell-Wächter: ihr seid alle Eisen. uninstall. ez.', wahl: [
        { t: '/all Du bist selber Eisen!', go: 'r1_f' },
        { t: '? ? ? ? ?', go: 'r1_p' },
        { t: '/mute all', go: 'r2' },
      ] },
    ],
    r1_f: [{ zaehle: 'flameFehler' }, { s: 'erzaehler', t: 'Der Wächter wächst. Flame füttert ihn.' }, { s: 'elowaechter', t: 'HAHA! Mehr! MEHR!', go: 'r1' }],
    r1_p: [{ zaehle: 'flameFehler' }, { s: 'elowaechter', t: '? ? ? ? ? ? ? ? ? ? ? ? ? ? ?', go: 'r1' }],
    r2: [
      { s: 'erzaehler', t: '/mute all. Stille. Der Wächter schrumpft ein Stück.', go: 'r2f' },
    ],
    r2f: [
      { s: 'elowaechter', t: 'Ha! Ich hab einen Zweitaccount! [All] EloHell2: ihr seid trotzdem schlecht.', wahl: [
        { t: 'Ihn im Flüsterchat beleidigen.', go: 'r2_f' },
        { t: 'Melden und weiterspielen.', go: 'r3' },
        { t: 'Das Spiel verlassen.', go: 'r2_g' },
      ] },
    ],
    r2_f: [{ zaehle: 'flameFehler' }, { s: 'elowaechter', t: 'Flüsterchat! Mein Lieblingschat! Ich werde stärker!', go: 'r2f' }],
    r2_g: [{ zaehle: 'flameFehler' }, { s: 'elowaechter', t: 'Verlassen? Dann bleibst du für immer in Eisen. Willst du das?', go: 'r2f' }],
    r3: [
      { s: 'erzaehler', t: 'Gemeldet. Weitergespielt. Der Wächter zuckt.', go: 'r3f' },
    ],
    r3f: [
      { s: 'elowaechter', t: 'Okay. Letzte Chance. Ihr solltet ... ff15.', wahl: [
        { t: 'Okay, ff.', go: 'r3_f' },
        { t: 'Was heißt ff?', go: 'r3_g' },
        { t: 'Niemals. Wir spielen das aus.', go: 'finisher' },
      ] },
    ],
    r3_f: [{ zaehle: 'flameFehler' }, { s: 'elowaechter', t: 'Abstimmung ... äh, du bist allein. Gescheitert. Trotzdem falsch.', go: 'r3f' }],
    r3_g: [{ s: 'coachtimo', t: '*irgendwo* Das frag ICH immer! 200 Euro!', go: 'r3f' }],
    finisher: [
      { s: 'elowaechter', t: 'Ihr ... ignoriert mich? Ihr flamet nicht zurück? Ihr habt ... SPASS?! Mein Tilt ... schwindet ...' },
      { s: 'erzaehler', t: 'Der Wächter ist bei 1 HP. Zeit für den TEAM-FINISHER!' },
      { setze: 'elo_team' },
      { wennNichtFigur: 'david', effekt: 'teleport', bei: 'david' },
      { wennNichtFigur: 'marian', effekt: 'teleport', bei: 'marian' },
      { wennNichtFigur: 'julia', effekt: 'teleport', bei: 'julia' },
      { wennNichtFigur: 'patze', effekt: 'teleport', bei: 'patze' },
      { effekt: 'lilaflamme', bei: 'felix' },
      { s: 'felix', t: 'Smurfen ist langweilig, wenn es klappt. Ich bin dabei.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Gank-Winkel: perfekt. Rein rechnerisch jetzt.' },
      { wennNichtFigur: 'marian', s: 'marian', t: 'BLOODLUST ON PULL!' },
      { wennNichtFigur: 'julia', s: 'julia', t: 'Ich attache mich an den Finisher. Los!' },
      { wennNichtFigur: 'patze', s: 'patze', t: 'ALL IN! Diesmal mit Erlaubnis!' },
      { s: 'erzaehler', t: 'PHASE 3 – TEAM-FINISHER: Drück [E], wenn der Marker im grünen Bereich ist!' },
    ],
  },
  k2_elo_sieg: {
    start: [
      { s: 'erzaehler', t: '*TEAM-FINISHER!* Alle treffen gleichzeitig. Der Elo-Hell-Wächter zerfällt in tausend graue LP.' },
      { s: 'elowaechter', t: 'Ich ... war nur ... ein Mechanismus ... um euch ... den Spaß zu verbieten ...' },
      { aktion: 'bossSieg' },
      { setze: 'elo_besiegt' },
      { effekt: 'konfetti', bei: 'spieler' },
      { aufstieg: true },
      { s: 'erzaehler', t: 'DIAMANT IV ERREICHT!' },
      { s: 'player', t: {
        david: 'Diamant. Wie es meine Statistik vorhergesagt hat. Ich hab die Seiten noch.',
        marian: 'GG! Raid gecleart! Nele, ich bin Diamant! ... Sie schläft. Es ist 4 Uhr.',
        julia: 'Diamant! Und jetzt: drei Tage schlafen. Wie versprochen.',
        patze: 'Diamant. Gut. Ich hab in 3 Stunden Frühschicht.',
      } },
      { s: 'felix', t: 'Nächste Saison smurf ich wieder. Ihr werdet es nicht merken. Ihr wardet ja nie.' },
      { s: 'tilda', t: '*irgendwo aus dem Babyfon* Dia-mant!' },
      { s: 'erzaehler', t: 'Die Elo-Hölle ist besiegt. Und morgen? Startet die nächste Saison.' },
      { quest: 'k2q9', fertig: true },
      { aktion: 'ende' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k2_platin: {
    name: 'Platin IV – Der Smurf',
    thema: 'platin',
    beimBetreten: 'k2_platin_intro',
    spawns: { links: { x: 3 }, rechts: { x: 66 } },
    karte: [
      '',
      '',
      '..........................................................PP',
      '',
      '',
      '.....................................PPP...............PP',
      '',
      '',
      '.......PPP.......PPP..............PP................PP',
      '',
      '',
      '##########################...################...######################',
      '==========================...================...======================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'k2_gold', spawn: 'rechts' },
      { typ: 'schild', x: 4, text: 'PLATIN IV. Hier haben alle einen Smurf. Oder sind einer.' },
      { typ: 'kristall', x: 8, y: 8 },
      { typ: 'npc', id: 'smurf', x: 18, y: 8, dialog: 'k2_smurf_p1', blick: -1, wennNicht: 'smurf_p1' },
      { typ: 'kristall', x: 21 },
      { typ: 'kristall', x: 27, y: 9 },
      { typ: 'deko', art: 'tanne', x: 31 },
      { typ: 'kristall', x: 35, y: 8 },
      { typ: 'npc', id: 'smurf', x: 38, y: 5, dialog: 'k2_smurf_p2', blick: -1, wenn: 'smurf_p1', wennNicht: 'smurf_p2' },
      { typ: 'kristall', x: 46, y: 9 },
      { typ: 'kristall', x: 52, y: 8 },
      { typ: 'kristall', x: 55, y: 5 },
      { typ: 'npc', id: 'smurf', x: 58, y: 2, dialog: 'k2_smurf_p3', blick: -1, wenn: 'smurf_p2', wennNicht: 'smurf_p3' },
      { typ: 'npc', id: 'felix', x: 61, dialog: 'k2_felix_platin', blick: 1, wenn: 'smurf_p3' },
      { typ: 'kristall', x: 63 },
      { typ: 'npc', id: 'promowaechter', x: 65, dialog: 'k2_promo_platin', blick: -1 },
      { typ: 'tor', x: 67, flag: 'promo_platin', text: 'PROMO-TOR nach Diamant. Dahinter: das Finale.' },
      { typ: 'ausgang', x: 69, zu: 'k2_diamant', spawn: 'links' },
    ],
  },

  k2_diamant: {
    name: 'Promo nach Diamant',
    thema: 'diamant',
    beimBetreten: 'k2_diamant_intro',
    spawns: { links: { x: 3 } },
    karte: [
      '', '', '', '', '', '', '', '', '', '', '',
      '##############################',
      '==============================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'k2_platin', spawn: 'rechts' },
      { typ: 'boss', id: 'elowaechter', x: 21, dialog: 'k2_elo', wennNicht: 'elo_besiegt' },
      // Das Team taucht beim Finisher auf
      { typ: 'npc', id: 'marian', x: 5, dialog: 'k2_marian', blick: 1, wenn: 'elo_team', ohneSpieler: true },
      { typ: 'npc', id: 'david', x: 7, dialog: 'k2_david', blick: 1, wenn: 'elo_team', ohneSpieler: true },
      { typ: 'npc', id: 'julia', x: 9, dialog: 'k2_julia', blick: 1, wenn: 'elo_team', ohneSpieler: true },
      { typ: 'npc', id: 'patze', x: 11, dialog: 'k2_patze', blick: 1, wenn: 'elo_team', ohneSpieler: true },
      { typ: 'npc', id: 'felix', x: 13, dialog: 'k2_felix_platin', blick: 1, wenn: 'elo_team' },
    ],
  },
});
