// =====================================================================
//  KAPITEL 3 – DETAILS: Deko, Easter Eggs und die Lieder des Barden-Hais
//  Hier kannst du die Maps weiter füllen:
//   - DATA.details[gebiet]  Objekte, die zusätzlich in das Gebiet kommen
//   - DATA.funde            Texte der Easter Eggs
//   - DATA.lieder           Lieder-Auswahl (Musik + eigene MP3s)
//  Die Zeichnungen dazu stehen in engine/kulisse.js.
// =====================================================================
window.DATA = window.DATA || {};
// Seite mit ?online öffnen = so tun, als gäbe es keine eigenen MP3s (wie auf der Webseite)
if (/[?&]online\b/.test(location.search)) { delete DATA.lieder8bit; delete DATA.eigeneLieder; }
(() => {

DATA.npcs.gastwirt = { name: 'Der Gastwirt', vorlage: 'mensch', frisur: ['bart'],
  farben: { h: '#c8622a', v: '#c8622a', s: '#f0c09a', e: '#1a1020', t: '#3a6a4a', p: '#4a3020', b: '#1a1210' },
  barks: ['Willkommen am Feuer!', 'Setz dich, ist noch ein Hocker frei.', 'Wer hat das Katapult geladen?', 'Heute wieder volles Haus!'] };

const deko = (art, x, mehr) => Object.assign({ typ: 'deko', art, x }, mehr);
const fund = (id, art, x, name, mehr) => Object.assign({ typ: 'aktion', aktion: 'fund', fund: id, art, x, name }, mehr);

DATA.details = {
  k3_party: [
    deko('girlande', 10), deko('girlande', 18), deko('girlande', 26), deko('ballons', 6), deko('ballons', 22), deko('ballons', 33), deko('schneemann2', 1),
    fund('raclette', 'buffet', 26, 'Raclette'),
  ],
  k3_gruendung: [deko('pokal', 31), fund('ping', 'roehre', 18, 'Röhrenmonitor')],
  k3_taverne: [
    deko('gemaelde', 11), deko('leuchter', 14), deko('leuchter', 27), deko('leuchter', 43),
    fund('saft', 'safttisch', 8, 'Orangensaft'), fund('staub', 'staubberg', 14, 'Staubberg'), fund('hund', 'schlafhund', 21, 'Hund streicheln'),
    deko('stammtisch', 24), deko('theke', 30), deko('faesser', 36), { typ: 'npc', id: 'gastwirt', x: 32, dialog: 'k3_gastwirt', blick: -1 },
    deko('tafel', 39), fund('katapult', 'spielbrett', 45, 'Katapult'), deko('buehne', 51), deko('stammtisch', 57),
    fund('truhe', 'arenatruhe', 64, 'Arena-Truhe'),
  ],
  k3_kloetzchen: [
    deko('blumen', 3), deko('blumen', 12), deko('blumen', 24), deko('schaf', 6), fund('schwein', 'schwein', 16, 'Schwein'), deko('blumen', 28),
    fund('kuchen', 'kuchen', 44, 'Kuchen'), deko('fackel', 48, { y: 6 }), deko('fackel', 53, { y: 6 }), deko('fackel', 65, { y: 6 }), deko('fackel', 74, { y: 6 }),
  ],
  k3_eskorte: [
    deko('wohnhaus', 6), deko('spielhalle', 13), fund('automat', 'automat', 9, 'Automat „Sturm-Kämpfer“'),
    deko('ramenladen', 21), fund('murloc', 'froschschild', 25, 'Froschwesen-Schild'),
    deko('burgtor', 30), deko('burgmauer', 38), deko('kirschbaum', 35), fund('glocke', 'glocke', 39, 'Glocke'), deko('kirschbaum', 43), deko('steinlaterne', 33), deko('steinlaterne', 41),
    deko('dojo', 50), fund('rolle', 'schriftrolle', 45, 'Schriftrolle'), fund('schwert', 'schwertstaender', 53, 'Schwert'),
    deko('burgmauer', 62), deko('burgmauer', 70, { y: 11 }), deko('kirschbaum', 60), deko('kirschbaum', 75), deko('steinlaterne', 57), deko('steinlaterne', 66), deko('schriftrolle', 64),
  ],
  k3_sturm: [
    deko('ruine', 14), deko('kuerbisse', 19), fund('grab', 'grabstein', 26, 'Grabstein'), deko('grabstein', 28), deko('grabstein', 29), deko('kuerbisse', 35),
    fund('scheuche', 'vogelscheuche', 42, 'Vogelscheuche'), deko('grabstein', 51), deko('grabstein', 53), deko('ruine', 57), deko('kuerbisse', 64), deko('vogelscheuche', 71), deko('ruine', 81), deko('kuerbisse', 88),
  ],
  k3_karussell: [
    deko('ambossbank', 5), deko('tribuene', 17), fund('zinsen', 'zinsen', 28, '50 Gold'), fund('pinguin', 'pinguin', 37, 'Kleiner Begleiter'), deko('tribuene', 47), deko('ambossbank', 57),
  ],
  k3_finale: [deko('girlande', 9), deko('girlande', 20), deko('girlande', 31)],
};
for (const id in DATA.details) DATA.gebiete[id].objekte.push(...DATA.details[id]);

// ---------------------------------------------------------------------
//  EASTER EGGS  (ton = Soundeffekt aus engine/sound.js)
// ---------------------------------------------------------------------
const E = t => ({ s: 'erzaehler', t }), S = t => ({ s: 'player', t });
Object.assign(DATA.funde = DATA.funde || {}, {
  raclette: { name: 'Raclette um 23:58', ton: 'item', start: [E('Raclette. Seit 19 Uhr. Das Pfännchen ganz hinten gehört Timo. Es ist leer. Er wartet trotzdem.'), S({ default: 'Um Mitternacht riecht hier alles nach Käse.', julia: 'Ich ess noch eins und dann schlaf ich im Käse.', patze: 'Fünf Pfännchen gleichzeitig. All in.' })] },
  ping: { name: 'Ping 999', ton: 'daneben', start: [E('PING: 999. Im Haus telefoniert gerade jemand.'), S({ default: 'Das war also nie mein Skill. Ich wusste es.', david: 'Eine Latenz von einer Sekunde erklärt höchstens 30 Prozent meiner Tode.' })] },
  saft: { name: 'Reduzierter Orangensaft', ton: 'item', start: [E('Orangensaft. Rotes Preisschild: REDUZIERT. Daneben eine halbe Falafel.'), { s: 'krippenparian', t: 'Finger weg, das ist das komplette Streaming-Budget. Orangensaft und Falafel. Mehr braucht man nicht.' }] },
  staub: { name: '660.620 Staub', ton: 'staub', start: [E('Ein Berg aus arkanem Staub. Auf dem Zettel steht: 660.620.'), { s: 'krippenparian', t: 'Ich hab mal meine ganze Sammlung auf einmal entzaubert. Da ist das Spiel eingefroren.' }, E('Bild eingefroren. Bitte warten ...'), S({ default: 'Haha. ... Moment, ist es jetzt wirklich eingefroren?', david: '660.620 durch 1.600 ... das sind 412 legendäre Karten. Und er spielt Arena.' })] },
  hund: { name: 'Lilo am Kamin', ton: 'item', start: [E('Ein schwarzer Hund schläft auf dem Teppich. Verdächtig vertraut.'), S({ default: 'Lilo? Was machst du denn in dieser Epoche?', marian: 'LILO! Wer hat dich durch den Zeitstrudel gelassen?!' }), E('*wedel*')] },
  katapult: { name: 'Das Katapult am Brettrand', ton: 'rumms', start: [E('KLACK. Das kleine Katapult feuert quer übers Spielbrett. Es bringt gar nichts. Man macht es trotzdem jede Runde.'), { s: 'gastwirt', t: 'Spielzüge überlegt ihr zwei Sekunden. Aber an der Deko klickt ihr stundenlang rum.' }] },
  truhe: { name: '0-3-Truhe', ton: 'karte', start: [E('Die Arena-Truhe. Drei rote Kreuze. Inhalt: ein Pack und etwas Staub.'), S({ default: '0 zu 3. Unser Klassiker.', patze: '0-3 in elf Minuten. Persönliche Bestzeit.' })] },
  schwein: { name: 'Das Schwein', ton: 'item', start: [E('Ein Schwein. Es ist eckig. Es ist glücklich. Es hat keinen Sattel.'), S({ default: 'Darf ich reiten?', marian: 'Wenn das ein Mount ist, will ich es haben. 0,1 Prozent Droprate?' })] },
  kuchen: { name: 'Der Kuchen ist echt', ton: 'item', start: [E('Ein eckiger Kuchen. Davor ein Schild: „Für Raphael, wenn Emolgo fertig ist.“'), S({ default: 'Ein Stück merkt keiner.', julia: 'Ein Stück Kuchen und ein Bett. Mehr will ich von diesem Spiel nicht.' })] },
  automat: { name: 'Sturm-Kämpfer', ton: 'fertig', start: [E('Ein Prügelspiel mit allen Helden aus dem Sturm-Nexus. Highscore: DAVID. Platz 2: DAVID. Platz 3: DAVID.'), S({ default: 'Er war also schon hier.', david: 'Das Spiel lebt! Hier! In einem anderen Spiel! ICH WUSSTE ES!' })] },
  murloc: { name: 'Mrglglgl!', ton: 'murloc', start: [E('Mrglglglgl! Das Schild vom Ramenladen gurgelt, wenn man draufdrückt. Oder draufschießt. (F)')] },
  glocke: { name: 'Die Tempelglocke', ton: 'glocke', start: [E('DONNNNG. Im ganzen Viertel fliegen die Vögel auf. Irgendwo ruft jemand: „Gruppiert euch!“')] },
  rolle: { name: 'Drachenkopf, Schlangenschwanz', ton: 'chor', start: [E('Vier Zeichen: „Drachenkopf, Schlangenschwanz.“ Heißt: fängt groß an und hört klein auf.'), S({ default: 'Also wie jedes unserer Ranked-Spiele.', david: 'Also mein Studium.', patze: 'Also Level 1 All-in.' })] },
  schwert: { name: 'Das zurückgelassene Schwert', ton: 'smite', start: [E('Ein Schwert, seit Jahren unberührt. Dazu Räucherstäbchen und ein Zettel: „In Gedenken an meinen Bruder.“'), S({ default: 'Der Bruder steht draußen. Lebendig. Soll es ihm jemand sagen?', david: 'Er lebt. Leider. Ich hab ihn zwölfmal im Gegnerteam gehabt.' })] },
  grab: { name: 'Das leere Grab', ton: 'chor', start: [E('„HIER RUHT DER STURM-NEXUS. Totgesagt seit 2018.“ Ein Geist schaut heraus und schüttelt den Kopf.'), S({ default: 'Sag das bloß nicht David.', david: 'DAS GRAB IST LEER! WEIL ES NICHT TOT IST!' })] },
  scheuche: { name: 'Die Vogelscheuche', ton: 'daneben', start: [E('Eine Vogelscheuche. Im Reich des Krähenkönigs. Auf ihrem Arm sitzt eine Krähe.'), { s: 'kraehenkoenig', t: 'Krah. Wir nennen ihn Günther. Er ist jetzt einer von uns.' }] },
  zinsen: { name: '50 Gold', ton: 'legendaer', start: [E('Genau 50 Gold. Maximale Zinsen. Ein Schild: „NICHT ANFASSEN“, unterschrieben von Marian.'), S({ default: 'Ich könnte ein einziges Mal rollen ...', david: 'Fass es nicht an. Rolle es nicht. Atme nicht mal in die Richtung.', patze: 'Schade um die 50 Gold. Hätte man alles runterrollen können.' })] },
  pinguin: { name: 'Der tanzende Begleiter', ton: 'fertig', start: [E('Der kleine Pinguin tanzt. Er verliert jede Runde und tanzt trotzdem.'), S({ default: 'Mein neues Vorbild.', julia: 'So viel Energie. Um diese Uhrzeit.' })] },
});

// ---------------------------------------------------------------------
//  BARDEN-HAI: Liederauswahl
//  Titel wie auf dem Album des Vorbilds. Liegt musik/eigene/lieder8bit.js auf
//  deinem Rechner (aus den Songs umgewandelt, nur privat, nicht im Repo),
//  spielt der Hai diese 8-Bit-Fassungen. Sonst die eigenen Melodien hier.
// ---------------------------------------------------------------------
DATA.lieder = [
  { id: 'chugga1', titel: 'The Little Chugga That Could', bpm: 152, spruch: '♪ Zwei Mana, ein Kessel, die Kohle ist knapp – ich schnauf euch das Board und die Gegner schlapp! ♪',
    stimmen: [
      ['square', 0.045, 'G4:1 B4:1 D5:1 B4:1 G4:1 B4:1 D5:2 C5:1 E5:1 G5:1 E5:1 D5:2 B4:2 G4:1 B4:1 D5:1 G5:1 F#5:1 E5:1 D5:2 C5:1 B4:1 A4:1 F#4:1 G4:4'],
      ['triangle', 0.09, 'G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 C3:1 G3:1 C3:1 G3:1 G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 E3:1 B2:1 E3:1 B2:1 A2:1 E3:1 D3:1 A2:1 G2:1 D3:1 G2:2'],
      ['rauschen', 0.05, 'C4:0.5 C4:0.25 C4:0.25'] ] },
  { id: 'jeeves', titel: 'Jeeves Just Wants to Help', bpm: 116, spruch: '♪ Darf es noch eine Karte sein? Die Hand ist leer, ich schenke ein! ♪',
    stimmen: [
      ['square', 0.04, 'C5:0.5 D5:0.5 E5:1 G5:1 E5:1 F5:0.5 E5:0.5 D5:1 A4:2 D5:0.5 E5:0.5 F5:1 A5:1 F5:1 E5:0.5 D5:0.5 C5:1 G4:2'],
      ['triangle', 0.09, 'C3:1 G3:1 E3:1 G3:1 D3:1 A3:1 F3:1 A3:1 D3:1 A3:1 G2:1 B2:1 C3:1 G3:1 C3:2'] ] },
  { id: 'thrall', titel: 'Thrall\'s Theme', bpm: 100, spruch: '♪ Blitz! Kette! Überladen! Nächste Runde hab ich kein Mana – das ist der Schaden. ♪',
    stimmen: [
      ['sawtooth', 0.04, 'E4:1.5 G4:0.5 A4:1 B4:1 D5:1.5 B4:0.5 A4:2 E4:1.5 G4:0.5 A4:1 G4:1 E4:1 D4:1 E4:2'],
      ['triangle', 0.1, 'E2:1 E2:0.5 E2:0.5 E2:1 B2:1 D3:1 D3:0.5 D3:0.5 A2:2'], ['rauschen', 0.11, 'C4:1.5 C4:0.5 C4:1 C4:0.5 C4:0.5'] ] },
  { id: 'chugga2', titel: 'The Little Chugga Strikes Back (Jaina\'s Theme)', bpm: 168, spruch: '♪ Sie dachten, ich steh auf dem Abstellgleis – jetzt komm ich zurück und mach alles zu Eis! ♪',
    stimmen: [
      ['square', 0.045, 'E5:1 G5:1 B5:1 G5:1 A5:1 G5:1 F#5:2 E5:1 G5:1 B5:1 E6:1 D6:2 B5:2 C6:1 B5:1 A5:1 G5:1 F#5:1 A5:1 D6:2 B5:1 A5:1 G5:1 F#5:1 E5:4'],
      ['sine', 0.05, 'B5:0.5 E6:0.5 G6:1 -:6 A5:0.5 D6:0.5 F#6:1 -:6'],
      ['triangle', 0.09, 'E2:1 E3:1 E2:1 E3:1 D2:1 D3:1 D2:1 D3:1 E2:1 E3:1 E2:1 E3:1 G2:1 G3:1 G2:1 G3:1 C3:1 G3:1 C3:1 G3:1 D2:1 D3:1 D2:1 D3:1 B2:1 F#3:1 B2:1 F#3:1 E2:1 E3:1 E2:2'], ['rauschen', 0.06, 'C4:0.5 C4:0.25 C4:0.25'] ] },
  { id: 'naxx', titel: 'Naxxramus Adventures (Kel\'thuzad\'s Theme)', bpm: 126, spruch: '♪ Im Keller der Burg, da klappert\'s gemein: Der Boss will nur jemanden zum Kartenspiel’n rein! ♪',
    stimmen: [
      ['square', 0.035, 'C5:1 Eb5:1 G5:1 Eb5:1 D5:1 F5:1 Ab5:2 G5:1 Eb5:1 C5:1 B4:1 C5:4 Ab4:1 C5:1 Eb5:1 C5:1 G4:1 B4:1 D5:2 F5:1 D5:1 B4:1 G4:1 C5:4'],
      ['sine', 0.08, 'C3:4 F2:4 G2:4 C3:4 Ab2:4 G2:4 G2:4 C3:4'], ['sine', 0.035, 'G4:4 Ab4:4 G4:4 Eb4:4'] ] },
  { id: 'feuer', titel: 'Holy Fire (Anduin\'s Theme)', bpm: 92, spruch: '♪ Ich heil dich, ich heil mich, ich klau deine Karte – dein bester Zug ist das, worauf ich warte! ♪',
    stimmen: [
      ['sine', 0.08, 'F4:2 A4:1 C5:1 D5:3 C5:1 Bb4:2 A4:1 G4:1 A4:4 F4:2 A4:1 C5:1 F5:3 E5:1 D5:2 C5:1 G4:1 F4:4'],
      ['triangle', 0.06, 'F3:1 C4:1 A3:1 C4:1 Bb2:1 F3:1 D3:1 F3:1 C3:1 G3:1 E3:1 G3:1 F3:1 C4:1 A3:1 C4:1'] ] },
  { id: 'gnome', titel: 'For the Gnomes!', bpm: 160, spruch: '♪ Wir sind klein, wir sind laut, unser Roboter raucht – es explodiert nur, wenn man\'s wirklich mal braucht! ♪',
    stimmen: [
      ['square', 0.04, 'D5:0.5 E5:0.5 F#5:1 D5:1 A5:1 F#5:1 D5:1 E5:0.5 F#5:0.5 G5:1 E5:1 A5:0.5 G5:0.5 F#5:1 C#5:1 D5:1 E5:1 D5:2'],
      ['triangle', 0.09, 'D3:1 A3:1 D3:1 A3:1 G2:1 D3:1 A2:1 E3:1 D3:1 A3:1 G2:1 A2:1 A2:1 E3:1 D3:2'], ['rauschen', 0.05, 'C4:1 C4:0.5 C4:0.5'] ] },
  { id: 'azeroth', titel: 'Just Another Day in Azeroth (Malfurion\'s Theme)', bpm: 104, spruch: '♪ Zehn Mana, ein Baum und ein Tag voller Ruh – ich hab keinen Plan, doch ich nick dabei zu. ♪',
    stimmen: [
      ['triangle', 0.08, 'A4:1 C5:0.5 D5:0.5 E5:2 G5:1 E5:1 D5:2 C5:1 D5:0.5 C5:0.5 A4:2 G4:1 A4:1 C5:2'],
      ['sine', 0.09, 'A2:2 E3:2 C3:2 G3:2 F2:2 C3:2 G2:2 C3:2'] ] },
];
for (const l of DATA.lieder) {
  DATA.musik['lied_' + l.id] = (DATA.lieder8bit || {})[l.id] || { bpm: l.bpm, stimmen: l.stimmen.map(([welle, lautstaerke, noten]) => ({ welle, lautstaerke, noten })) };
}
const liedDialog = { start: [
  { s: 'bardenhai', t: 'Ein Lied! Für die Nudelfüßler! Welches soll es sein?', wahl: DATA.lieder.map(l => ({ t: '♪ ' + l.titel, go: l.id })).concat([{ t: 'Wieder die Tavernenmusik, bitte', go: 'stopp' }]) },
], stopp: [{ aktion: 'jukebox', lied: null }, { s: 'bardenhai', t: 'Na gut. Die Laute ist auch schön. Nicht so schön wie ich. Aber schön.' }] };
for (const l of DATA.lieder) liedDialog[l.id] = [
  { aktion: 'jukebox', lied: 'lied_' + l.id }, { s: 'bardenhai', t: l.spruch },
  ...(l.id === 'chugga1' ? [{ s: 'erzaehler', t: 'Über der Bühne schnauft eine winzige Schneelok los. Alle Gegner frieren ein bisschen.' }] : []),
  ...(l.id === 'chugga2' ? [S({ default: 'Die Lok ist ZURÜCK!', patze: 'Zug! Zug! Zug! Das ist mein Lied!' })] : []),
];
DATA.dialoge.k3_bardenhai = liedDialog;

DATA.dialoge.k3_gastwirt = { start: [{ s: 'gastwirt', t: [
  'Willkommen, Freunde! Am Feuer ist noch Platz. Am Tisch von Timo auch. Da ist immer Platz.',
  'Der Hai auf der Bühne nimmt Musikwünsche an. Achtmal am Abend den Zug-Song. ACHTMAL.',
  'Die Regel hier: Wer am Katapult spielt, zahlt die nächste Runde.',
  'Bier? Für dich gibt es Traubensaft. Du öffnest heute noch Packs.' ],
  wahl: [{ t: 'KARTENCHAOS! (verrückte Regel)', go: 'chaos' }, { t: 'Was ist Kartenchaos?', go: 'erklaer' }, { t: 'Nur gucken.', go: 'tschuess' }] }],
  erklaer: [{ s: 'gastwirt', t: 'Jede Runde gilt eine andere verrückte Regel. Mal kostet alles nur 1 Mana, mal wird jeder Gefallene ein Huhn. Ein Sieg bringt 400 Staub, jeder dritte eine GOLDENE Legendary!', wahl: [{ t: 'Her damit!', go: 'chaos' }, { t: 'Später.', go: 'tschuess' }] }],
  chaos: [{ aktion: 'kartenduell', duell: 'chaos', sieg: 'k3_chaos_sieg', niederlage: 'k3_chaos_niederlage' }],
  tschuess: [{ s: 'gastwirt', t: 'Dann setz dich. Und Finger weg vom Katapult.' }] };
DATA.dialoge.k3_chaos_sieg = { start: [{ s: 'gastwirt', t: ['Ha! Das Dach steht noch und du hast gewonnen! Nächstes Mal gilt eine andere Regel.', 'Gewonnen! Und es ist nur EIN Stuhl kaputt!'] }] };
DATA.dialoge.k3_chaos_niederlage = { start: [{ s: 'gastwirt', t: ['Das Chaos gewinnt immer. Meistens. Noch eine Runde? Andere Regel!', 'Verloren, aber mit Stil. Der Stuhl geht auf mich.'] }] };

// Die Streamer-Parodien, näher am Vorbild
DATA.npcs.krippenparian.barks = ['Hey Leute, Krippenparian hier.', 'Nie Glück. Wirklich NIE.', 'Heute: Arena. Wie gestern. Wie morgen.', '*nippt an reduziertem Orangensaft*'];
DATA.npcs.trumpfhs.barks = ['Eine Karte für zwei Karten. Schön.', 'Willkommen zur nächsten Lektion.', 'Geduld. Value kommt von allein.', 'Als Bürgermeister von Value-Stadt sage ich: ja.'];
DATA.dialoge.k3_david_taverne.start[0].t = ['Nicht der. Er erklärt seit 40 Minuten, dass zwei mehr ist als eins. Und er hat RECHT. Das ist das Schlimme.', 'Ich studiere Mathe, und er steht da mit einer Tafel: „2 > 1“. Ohne Beweis!', 'Ich sitze extra weit weg von ihm. Rein statistisch nicht weit genug.'];
})();
