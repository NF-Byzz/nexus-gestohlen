// =====================================================================
//  KAPITEL 2 – LIGA BRONZE: „Der Bunker“ (Julia, Flexba, Coach Timo)
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  tryhard: { name: 'Tryhard-Minion', vorlage: 'minion',
    farben: { c: '#7ab4ec', e: '#ff4a4a', m: '#1a2a4a', t: '#1a1a22', p: '#2a2a34', b: '#1a1a2a', r: '#ff2a9a', w: '#ffffff' },
    barks: ['Nur LP zählen.', 'Ich hab einen Coach.'] },
  autofillminion: { name: 'Autofill-Minion', vorlage: 'minion',
    farben: { c: '#7ab4ec', e: '#fff6c0', m: '#1a2a4a', t: '#4a2a6a', p: '#2a2a34', b: '#1a1a2a', r: '#3ad0ff', w: '#ffffff' },
    barks: ['Alles außer Support.', '40 Minuten Queue ...'] },
  eisenminion: { name: 'Eisen-Minion', vorlage: 'minion',
    farben: { c: '#a8a8b4', e: '#fff6c0', m: '#2a2a34', t: '#5a5a66', p: '#3a3a44', b: '#1a1a2a', r: '#9a9aa6', w: '#c8c8d0' },
    barks: ['Eigentlich bin ich Eisen.', 'Die Musik hier ist besser.'] },
  flexba: { name: 'Flexba', vorlage: 'mensch', frisur: ['kurz', 'muetze', 'brille'],
    farben: { h: '#6a4a2a', s: '#f1c9a5', e: '#1a1020', t: '#6a4a32', p: '#3a3a48', b: '#2a1e1e', a: '#4a3420', g: '#c8a02a', L: '#9ad8ff' },
    barks: ['Pilotenschein: frisch.', 'Bitte anschnallen.'] },
  coachtimo: { name: 'Coach Timo (200 €/h)', vorlage: 'mensch', frisur: ['muetze', 'brille'],
    farben: { h: '#8a5a32', s: '#f1c9a5', e: '#1a1020', t: '#2a6a3a', p: '#4a3a2a', b: '#2a1e1e', a: '#2f8a3a', g: '#1a1a20', L: '#cfe8ff' },
    barks: ['Coaching! 200 Euro!', 'Ich hab ein Zertifikat. Selbst gedruckt.'] },
});

DATA.quests.k2q2 = {
  titel: 'Der Bunker',
  schritte: [
    'Finde Julia im Bunker.',
    'Bring die drei Leute vor Julia in der Queue zum Dodgen. Dann weck Julia.',
    'Lass dich von Flexba über den Elo-Graben fliegen.',
  ],
};
DATA.quests.k2p2 = { titel: 'Promo nach Silber', schritte: ['Sammle 100 LP und mach Coach Timos Promo-Prüfung.'] };

Object.assign(DATA.dialoge, {
  k2_bronze_intro: {
    start: [
      { s: 'erzaehler', t: 'BRONZE IV. Der Bunker. 6 Uhr morgens. Der Bass ist so laut, dass die LP-Kristalle mitvibrieren.' },
      { s: 'player', t: {
        david: 'Rein akustisch über 120 Dezibel. Ich hätte Ohrstöpsel einpacken sollen.',
        marian: 'Ist das ein Raid-Dungeon? Es fühlt sich an wie ein Raid-Dungeon.',
        julia: 'Der Bunker! Ich kenne jeden Song hier. Und jede Ecke zum Hinlegen.',
        patze: 'Ich hab um 14 Uhr Schicht. Das passt noch. Knapp.',
      } },
      { quest: 'k2q2', schritt: 0 },
    ],
  },

  // --- Die drei in der Queue ---
  k2_q_tryhard: {
    start: [
      { s: 'tryhard', t: 'Ich bin nur für LP hier. Nur LP. Ich hab sogar einen Coach. 200 Euro die Stunde.', wahl: [
        { t: 'Du bist toll!', go: 'f1' },
        { t: 'Euer Jungler hat 12 % Winrate.', go: 'ok' },
        { t: 'Hier gibt\'s Freibier.', go: 'f2' },
      ] },
    ],
    f1: [{ s: 'tryhard', t: 'Danke. Ich bleib trotzdem.' }],
    f2: [{ s: 'tryhard', t: 'In Bronze? Lüge. Ich bleibe.' }],
    ok: [
      { s: 'tryhard', t: '12 %?! Das ruiniert meine LP! ... DODGE!' },
      { effekt: 'teleport', bei: 'tryhard' }, { setze: 'dodge1' }, { lp: 10 },
      { s: 'erzaehler', t: 'Der Tryhard-Minion hat gedodged.' },
    ],
  },
  k2_q_autofill: {
    start: [
      { s: 'autofillminion', t: 'Ich warte seit 40 Minuten. Ich spiel alles. Wirklich alles. Außer Support.', wahl: [
        { t: 'Du wirst Mid.', go: 'f1' },
        { t: 'Patze ist auch in der Queue.', go: 'f2' },
        { t: 'Du wirst Support.', go: 'ok' },
      ] },
    ],
    f1: [{ s: 'autofillminion', t: 'Mid? GEIL. Ich bleibe.' }],
    f2: [{ s: 'autofillminion', t: 'Der Patze, der immer all in geht? ... Ich bleib trotzdem. Mutig.' }],
    ok: [
      { s: 'autofillminion', t: 'SUPPORT?! Niemals. Lieber zurück nach Eisen. DODGE!' },
      { effekt: 'teleport', bei: 'autofillminion' }, { setze: 'dodge2' }, { lp: 10 },
      { s: 'erzaehler', t: 'Der Autofill-Minion ist weg.' },
    ],
  },
  k2_q_eisen: {
    start: [
      { s: 'eisenminion', t: 'Ich bin eigentlich Eisen. Aber hier ist die Musik besser.', wahl: [
        { t: 'Die Musik in Eisen ist besser.', go: 'f1' },
        { t: 'Dein Promo-Wächter sucht dich.', go: 'ok' },
        { t: 'Techno ist zu laut.', go: 'f2' },
      ] },
    ],
    f1: [{ s: 'eisenminion', t: 'Ist sie nicht. In Eisen läuft nur trauriges Klavier.' }],
    f2: [{ s: 'eisenminion', t: 'Techno ist nicht laut. Techno ist LIEBE.' }],
    ok: [
      { s: 'eisenminion', t: 'Mein ... PROMO?! Ich hab Promo?! TSCHÜSS!' },
      { effekt: 'teleport', bei: 'eisenminion' }, { setze: 'dodge3' }, { lp: 10 },
      { s: 'erzaehler', t: 'Der Eisen-Minion ist weg.' },
    ],
  },

  // --- Julia ---
  k2_julia: {
    start: [
      { wennFlag: 'julia_k2_wach', go: 'danach' },
      { wennFlag: ['dodge1', 'dodge2', 'dodge3'], go: 'pop' },
      { wennFlag: 'julia_k2_gesprochen', go: 'schlaeft' },
      { s: 'erzaehler', t: 'Mitten auf der Tanzfläche liegt Julia. 6 Uhr morgens. Der Bass wummert. Sie schläft tief und fest.' },
      { s: 'player', t: {
        david: 'Rein akustisch dürfte hier niemand schlafen können. Respekt.',
        marian: 'Julia! Pull in zehn Sekunden! ... Okay, in zehn Minuten.',
        julia: 'Da liege ich. Auf einer Tanzfläche. Um 6 Uhr. Sehr ich.',
        patze: 'Ich würde ja all in gehen und sie wecken. ... Ich trau mich nicht.',
      } },
      { s: 'julia', t: { default: 'zzz ... Queue ... 47 Minuten ... weckt mich ... wenn\'s poppt ... zzz', julia: 'Bip ... Queue-Modus ... zzz ... Bip' } },
      { s: 'erzaehler', t: 'Vor Julia stehen noch drei Leute in der Queue. Wenn die dodgen, poppt das Match.' },
      { setze: 'julia_k2_gesprochen' },
      { quest: 'k2q2', schritt: 1 },
    ],
    schlaeft: [
      { s: 'julia', t: ['zzz ... unts unts unts ... zzz', 'zzz ... Flexba ... flieg tiefer ... zzz', 'zzz ... nur noch ein Lied ... zzz', 'zzz ... nicht ... dodgen ... zzz'] },
    ],
    pop: [
      { s: 'erzaehler', t: '*DING DING DING* – MATCH GEFUNDEN!' },
      { effekt: 'glanz', bei: 'julia' },
      { setze: 'julia_k2_wach' },
      { s: 'julia', t: 'AKZEPTIEREN! ... Wo bin ich? Warum ist es so laut? Warum bin ich in BRONZE?' },
      { s: 'player', t: {
        david: 'Ranked-Reset. Wir sind alle gefallen. Statistisch sehr tief.',
        marian: 'Willkommen zurück im Raid!',
        julia: 'Ich hab mich selbst geweckt. Das ist emotional verwirrend.',
        patze: 'Steh auf, ich muss um 14 Uhr zur Schicht.',
      } },
      { s: 'julia', t: 'Okay. Ich bin wach. Fast. Flexba wartet am Graben. Er fliegt uns rüber – er hat extra seinen Flugschein dafür gemacht.' },
      { quest: 'k2q2', schritt: 2 },
    ],
    danach: [
      { s: 'julia', t: ['Wenn ich wieder einschlafe: einfach Queue starten.', 'Der Bunker hat die beste Queue-Musik. Ehrlich.', 'Ich häng mich gleich wieder an jemanden dran.'] },
    ],
  },

  // --- Flexba fliegt über den Elo-Graben ---
  k2_flexba: {
    start: [
      { wennFlag: 'geflogen', go: 'danach' },
      { wennNichtFlag: 'julia_k2_wach', go: 'ohneJulia' },
      { s: 'flexba', t: 'Ihr seid Julias Team? Cool. Ich flieg euch über den Elo-Graben. Frisch gemachter Flugschein!' },
      { s: 'player', t: {
        david: 'Wie hoch ist die Absturzwahrscheinlichkeit?',
        marian: 'Ein Flugmount! Ich hab in LoL noch nie einen Flugmount gesehen!',
        julia: 'Darf ich im Cockpit schlafen? ... Kleiner Scherz. Halb.',
        patze: 'Kann man aus dem Ding all in springen?',
      } },
      { s: 'flexba', t: { default: 'Bitte anschnallen. Und nicht feeden während des Flugs.', david: 'Niedriger als bei deinem Jungle-Pfad. Anschnallen bitte.', patze: 'Nein. Bitte nicht.' } },
      { s: 'flexba', t: 'Alle LP-Kristalle auf dieser Seite eingesammelt?', wahl: [
        { t: 'Abflug!', go: 'flug' },
        { t: 'Moment, noch nicht.', go: 'warte' },
      ] },
    ],
    flug: [
      { s: 'erzaehler', t: 'Der Motor knattert. Julia schläft beim Start fast wieder ein. Unter euch: der Elo-Graben.' },
      { setze: 'geflogen' },
      { quest: 'k2q2', fertig: true },
      { quest: 'k2p2', schritt: 0 },
      { aktion: 'spawn', spawn: 'ueberGraben' },
    ],
    warte: [{ s: 'flexba', t: 'Kein Stress. Ich check solange die Propeller.' }],
    ohneJulia: [{ s: 'flexba', t: 'Ich flieg nur mit Julia. Sie hat versprochen, im Cockpit nicht einzuschlafen. ... Sie schläft gerade, oder?' }],
    danach: [
      { s: 'flexba', t: ['Guter Flug, oder? Landung: 10/10.', 'Wenn Julia einschläft, lande ich einfach. Hab ich geübt.'] },
      { wennFlag: 'promo_bronze', ende: true },
      { s: 'flexba', t: 'Noch LP-Kristalle auf der anderen Seite? Ich flieg euch rüber.', wahl: [
        { t: 'Nein, alles gut.', go: 'bleiben' },
        { t: 'Einmal zurück, bitte.', go: 'zurueck' },
      ] },
    ],
    bleiben: [{ s: 'flexba', t: 'Gut. Der Tank ist eh fast leer. ... War ein Witz.' }],
    zurueck: [
      { s: 'erzaehler', t: 'Der Motor knattert wieder. Diesmal schläft Julia schon vor dem Start.' },
      { loesche: 'geflogen' },
      { aktion: 'spawn', spawn: 'vorGraben' },
    ],
  },

  // --- Coach Timo: Promo nach Silber ---
  k2_coach: {
    start: [
      { wennFlag: 'promo_bronze', go: 'danach' },
      { wennNichtLP: 100, go: 'zuwenig' },
      { s: 'coachtimo', t: 'Willkommen zu deinem Coaching! 200 Euro die Stunde. Ich hab ein Zertifikat. Selbst ausgedruckt.' },
      { s: 'coachtimo', t: 'PROMO-PRÜFUNG! Ich geb dir drei Tipps. Mach genau, was ich sage. Das sagen Coaches so.' },
      { s: 'erzaehler', t: '(Kleiner Hinweis: Timos Tipps sind IMMER falsch. Wähl das Gegenteil.)', go: 'f1' },
    ],
    f1: [
      { s: 'coachtimo', t: 'Tipp 1: Ohne Vision einfach blind in den Fluss laufen. Das ist mutig!', wahl: [
        { t: 'Mach ich, Coach!', go: 'f1_f' },
        { t: 'Erst warden, dann reingehen.', go: 'f2' },
        { t: 'Kannst du das nochmal erklären?', go: 'f1_g' },
      ] },
    ],
    f1_f: [{ zaehle: 'promoFehler' }, { s: 'coachtimo', t: 'Genau! ... Moment, du bist gestorben. Hm. Nochmal.', go: 'f1' }],
    f1_g: [{ s: 'coachtimo', t: 'Gerne! ... Wie war die Frage?', go: 'f1' }],
    f2: [
      { s: 'coachtimo', t: 'Tipp 2: LP sind egal, es geht um Spaß. Deshalb: immer ff15!', wahl: [
        { t: 'ff15, Coach!', go: 'f2_f' },
        { t: 'Nicht aufgeben, das Spiel ist nicht vorbei.', go: 'f3' },
        { t: 'Was heißt ff?', go: 'f2_g' },
      ] },
    ],
    f2_f: [{ zaehle: 'promoFehler' }, { s: 'coachtimo', t: 'Super! ... Warum bist du jetzt in Eisen? Nochmal.', go: 'f2' }],
    f2_g: [{ s: 'coachtimo', t: 'DAS wollte ICH dich fragen!', go: 'f2' }],
    f3: [
      { s: 'coachtimo', t: 'Tipp 3: Smite benutzt man auf Minions. Die sind schwächer!', wahl: [
        { t: 'Smite auf Minions!', go: 'f3_f' },
        { t: 'Smite auf Timo.', go: 'f3_g' },
        { t: 'Smite für Drache und Baron aufheben.', go: 'bestanden' },
      ] },
    ],
    f3_f: [{ zaehle: 'promoFehler' }, { s: 'coachtimo', t: 'Perfekt! ... Warum hat der Gegner den Baron? Nochmal.', go: 'f3' }],
    f3_g: [{ s: 'coachtimo', t: 'Autsch. Verdient. Aber falsch.', go: 'f3' }],
    bestanden: [
      { s: 'coachtimo', t: 'BESTANDEN! Siehst du? Mein Coaching wirkt!' },
      { s: 'player', t: { default: 'Ich hab genau das Gegenteil gemacht.', julia: 'Ich hab die ganze Zeit das Gegenteil gemacht. Und kurz geschlafen.' } },
      { s: 'coachtimo', t: 'Das ist die fortgeschrittene Coaching-Methode. Macht 600 Euro.' },
      { setze: 'promo_bronze' },
      { quest: 'k2p2', fertig: true },
      { aufstieg: true },
      { s: 'erzaehler', t: '{liga} IV! Das Tor öffnet sich. Coach Timo schickt dir die Rechnung per Ping.' },
    ],
    zuwenig: [{ s: 'coachtimo', t: 'Für die Promo brauchst du 100 LP. Du hast {lp}. Das ist ... weniger. Glaub ich. Ich bin Coach, kein Mathematiker.' }],
    danach: [{ s: 'coachtimo', t: ['Meine Coaching-Stunden gibt\'s jetzt auch im Abo!', 'Silber ist da lang. Oder? Ich bin Coach, ich muss das nicht wissen.'] }],
  },

  k2_smurf_bronze: {
    start: [
      { s: 'smurf', t: 'Oh. Hi. Ich leg hier nur auf. Ich bin ganz neu im DJing. Und in League. Und in allem.' },
      { s: 'player', t: { default: 'Felix, du legst Techno auf und deine Augen leuchten lila.', marian: 'FELIX! Nele lässt grüßen!' } },
      { s: 'smurf', t: 'Wer ist Felix? Ich muss weg. Mein nächster Track ist ... Silber.' },
      { effekt: 'lilaflamme', bei: 56 },
      { setze: 'smurf_bronze' },
      { lp: 10 },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k2_bronze: {
    name: 'Bronze IV – Der Bunker',
    thema: 'bunker',
    beimBetreten: 'k2_bronze_intro',
    spawns: { links: { x: 3 }, ueberGraben: { x: 44 }, vorGraben: { x: 30 }, rechts: { x: 61 } },
    karte: [
      '',
      '',
      '',
      '',
      '',
      '...................PPP.................................PPP',
      '',
      '',
      '.........PP............PPPPPP.................PPP...PP',
      '',
      '',
      '#################################.........######################',
      '=================================.........======================',
    ],
    objekte: [
      { typ: 'ausgang', x: 0, zu: 'k2_eisen', spawn: 'rechts' },
      { typ: 'schild', x: 4, text: 'DER BUNKER – Bronze IV. Einlass ab 6 Uhr morgens. Dresscode: schwarz. Queue-Zeit: 47 Minuten.' },
      { typ: 'deko', art: 'boxen', x: 6 },
      { typ: 'kristall', x: 9, y: 8 },
      // Die Queue vor Julia
      { typ: 'npc', id: 'tryhard', x: 12, dialog: 'k2_q_tryhard', blick: 1, wennNicht: 'dodge1' },
      { typ: 'npc', id: 'autofillminion', x: 14, dialog: 'k2_q_autofill', blick: 1, wennNicht: 'dodge2' },
      { typ: 'npc', id: 'eisenminion', x: 16, dialog: 'k2_q_eisen', blick: 1, wennNicht: 'dodge3' },
      { typ: 'deko', art: 'discokugel', x: 18, y: 3 },
      { typ: 'kristall', x: 20, y: 5 },
      { typ: 'npc', id: 'julia', x: 22, dialog: 'k2_julia', blick: 1, liegtBis: 'julia_k2_wach', barks: ['zzz', 'zzz ... unts unts ... zzz', '*schnarcht im Takt*'] },
      { typ: 'kristall', x: 24, y: 8 },
      { typ: 'kristall', x: 27, y: 8 },
      { typ: 'deko', art: 'boxen', x: 29 },
      { typ: 'npc', id: 'flexba', x: 31, dialog: 'k2_flexba', blick: 1, wennNicht: 'geflogen' },
      { typ: 'deko', art: 'flugzeug', x: 32, y: 11, wennNicht: 'geflogen' },
      { typ: 'kristall', x: 37, y: 9 },
      { typ: 'deko', art: 'flugzeug', x: 43, y: 11, wenn: 'geflogen' },
      { typ: 'npc', id: 'flexba', x: 45, dialog: 'k2_flexba', blick: -1, wenn: 'geflogen' },
      { typ: 'kristall', x: 47, y: 8 },
      { typ: 'npc', id: 'coachtimo', x: 50, dialog: 'k2_coach', blick: -1 },
      { typ: 'kristall', x: 52, y: 8 },
      { typ: 'npc', id: 'smurf', x: 56, y: 5, dialog: 'k2_smurf_bronze', blick: -1, wennNicht: 'smurf_bronze' },
      { typ: 'deko', art: 'boxen', x: 58 },
      { typ: 'tor', x: 60, flag: 'promo_bronze', text: 'PROMO-TOR nach Silber. Coach Timo macht die Prüfung. Gegen Bezahlung.' },
      { typ: 'ausgang', x: 63, zu: 'k2_silber', spawn: 'links' },
    ],
  },
});
