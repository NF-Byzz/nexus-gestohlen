// =====================================================================
//  KAPITEL 3: SILVESTER-PATCH – „Die Chroniken der Nudelfüßler“
//  Prolog (Silvesterparty) + Epoche 1 (Die Gründung)
//  Neu in Dialogen:  { aktion: 'zeitreise', zu: 'gebiet', spawn: 'start' }  → Zeitstrudel
//                    { ton: 'chor' }  → Sound abspielen
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  // Parodie auf das Balancing-Team
  phreek: { name: 'Phreek (Patch-Team)', vorlage: 'mensch', frisur: ['kurz'],
    farben: { h: '#c86a2a', s: '#f1c9a5', e: '#1a1020', t: '#b8202a', p: '#2a2a34', b: '#1a1a1a' },
    barks: ['Generft.', 'Working as intended.', 'Steht alles in den Patchnotes.'] },
  anmeldung: { name: 'Anmelde-Minion', vorlage: 'minion',
    farben: { c: '#c8b88a', e: '#fff6c0', m: '#3a2a1a', t: '#6a5a3a', p: '#4a3a24', b: '#2a1e14', r: '#8a7a5a', w: '#d8c89a' },
    barks: ['Teamname bitte.', 'Ranked-Team-Anmeldung, Season 3.'] },
});

Object.assign(DATA.items, {
  fragment1: {
    name: 'Erinnerungs-Fragment: Die Gründung',
    info: 'Season 3. Prophet Felix verkündet den Namen. Seitdem: Nudelfüßler.',
    timo: '„Nudel ... Füßler? Haben die Nudeln Füße? Seit wann?“',
    icon: ['...cc...', '..cwwc..', '.cwccwc.', 'cwccccwc', '.cwccwc.', '..cwwc..', '...cc...'],
    farben: { c: '#b070ff', w: '#f0d8ff' },
  },
});

DATA.quests.k3q0 = {
  titel: 'Generft!',
  schritte: ['Rede mit Patze. Er hat eine Idee. Eine schlechte.'],
};
DATA.quests.k3q1 = {
  titel: 'Die Gründung',
  schritte: ['Melde euer erstes Ranked-Team an. Ihr braucht nur noch einen Namen.'],
};

Object.assign(DATA.dialoge, {
  // ------------------------------------------------------------------
  //  PROLOG: Silvesterparty
  // ------------------------------------------------------------------
  k3_intro: {
    start: [
      { s: 'erzaehler', t: '31. Dezember, 23:58 Uhr. Silvesterparty der Nudelfüßler. Draußen knallt es schon.' },
      { s: 'player', t: {
        david: 'Noch zwei Minuten. Statistisch die beste Zeit für ein letztes Normal.',
        marian: 'Ich hab Monster White kalt gestellt. Und Glühwein. Für Nele.',
        julia: 'Ich bleib bis Mitternacht wach. Das ist mein Vorsatz. Für dieses Jahr.',
        patze: 'Ich hab einen Böller dabei. Einen großen. Einen ALL-IN-Böller.',
      } },
      { s: 'erzaehler', t: '*PLING* Am Himmel erscheinen ... Patchnotes?' },
      { setze: 'patch_da' },
      { effekt: 'teleport', bei: 'phreek' },
      { s: 'phreek', t: 'Hi! Phreek vom Patch-Team. Kurzer Silvester-Hotfix. Wird euch nicht stören.' },
      { s: 'phreek', t: 'Patch 26.1: Die gemeinsame Nostalgie der Nudelfüßler war zu stark. Generft um 100 %. Working as intended.' },
      { s: 'erzaehler', t: 'Plötzlich schauen sich alle verwirrt an.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Wer ... seid ihr nochmal? Ich weiß nur noch, dass ich Decaf mag.' },
      { wennNichtFigur: 'marian', s: 'marian', t: 'Waren wir mal ein Raid? Oder ein Team? Oder ... Nachbarn?' },
      { s: 'timo', t: 'Ich weiß auch nichts mehr. Aber das ist normal.' },
      { s: 'phreek', t: 'Ach, und euer Gruppenname ist jetzt „Team 1“. Viel Spaß im neuen Jahr!' },
      { effekt: 'teleport', bei: 'phreek' },
      { loesche: 'patch_da' },
      { quest: 'k3q0', schritt: 0 },
    ],
  },

  k3_patze: {
    start: [
      { s: 'patze', t: {
        default: 'Erinnerungen weg? Kein Problem. Ich hab die Lösung: Der ALL-IN-BÖLLER. Wenn der knallt, knallt ALLES zurück.',
        patze: 'Bip. Lösung gefunden: All-in-Böller. Erfolgswahrscheinlichkeit: hoch. Bip. Ich bin übrigens der Bot.',
      } },
      { s: 'player', t: {
        david: 'Das ist physikalisch kompletter Unsinn.',
        marian: 'Klingt nach einem Pull ohne Taktik. Ich bin dabei.',
        julia: 'Wenn es laut ist, bin ich wenigstens wach.',
        patze: 'Ich zünde mich quasi selbst. Das ist sehr ich.',
      } },
      { s: 'patze', t: 'Bereit?', wahl: [
        { t: 'Zünd ihn!', go: 'boom' },
        { t: 'Patze, NEIN.', go: 'nein' },
      ] },
    ],
    nein: [{ s: 'patze', t: 'Zu spät. Ich hab ihn schon angezündet. All in.', go: 'boom' }],
    boom: [
      { s: 'erzaehler', t: '*zischhhhh* ... *KAWUMMMM*' },
      { ton: 'knall' },
      { effekt: 'konfetti', bei: 'spieler' },
      { s: 'erzaehler', t: 'Der Knall reißt ein Loch in die Luft. Es dreht sich. Es saugt. Es riecht nach ... Season 3?' },
      { quest: 'k3q0', fertig: true },
      { aktion: 'zeitreise', zu: 'k3_gruendung', spawn: 'start' },
    ],
  },

  k3_party_nele: {
    start: [
      { s: 'nele', t: ['Wer seid ihr nochmal? ... Ach egal, Prost!', 'Tilda weiß noch alles. Sie sagt nur nichts.', 'Marian hat gerade gefragt, wer ich bin. Er schläft heute auf dem Sofa.'] },
      { s: 'tilda', t: ['Nu-del!', 'Füß-ler!', 'Bumm!'] },
    ],
  },
  k3_party_freund: {
    start: [{ s: 'erzaehler', t: ['Ein verwirrter Blick: „Kennen wir uns? Du kommst mir bekannt vor.“', '„Wir sind ... Freunde? Seit wann?“', '„Ich weiß nur noch, dass ich irgendwas main.“'] }],
  },
  k3_party_timo: {
    start: [{ s: 'timo', t: ['Ist das ein Patch oder ein Feuerwerk?', 'Ich hab meine Erinnerungen verloren. Ich merk keinen Unterschied.', 'Was heißt nochmal Silvester?'] }],
  },

  // ------------------------------------------------------------------
  //  EPOCHE 1: Die Gründung (Season 3)
  // ------------------------------------------------------------------
  k3_gruendung_intro: {
    start: [
      { s: 'erzaehler', t: 'SEASON 3. Alles ist etwas gelblich. Die Frisuren sind schlechter. Die Mains sind dieselben.' },
      { s: 'player', t: {
        david: 'Semester 3. Ich hatte damals noch Hoffnung.',
        marian: 'Damals war ich noch in LoL statt in WoW. Wilde Zeit.',
        julia: 'Ich war damals schon müde.',
        patze: 'Toplane. Damals wie heute. Allein.',
      } },
      { quest: 'k3q1', schritt: 0 },
    ],
  },
  k3_anmeldung: {
    start: [
      { wennFlag: 'nudelfuessler', go: 'danach' },
      { s: 'anmeldung', t: 'Ranked-Team-Anmeldung. Fünf Leute, ein Name. Wie soll euer Team heißen?', go: 'wahl' },
    ],
    wahl: [
      { s: 'anmeldung', t: 'Name?', wahl: [
        { t: 'Team Decaf', go: 'decaf' },
        { t: 'Die Feeder', go: 'feeder' },
        { t: '5 Leute, 1 Lane', go: 'lane' },
        { t: 'Wir fragen den Propheten.', go: 'prophet' },
      ] },
    ],
    decaf: [{ zaehle: 'teamnamenFehler' }, { s: 'anmeldung', t: 'Klingt nach einem Team ohne Energie. Abgelehnt.' }, { s: 'david', t: 'Hey. ... Okay, fair.', go: 'wahl' }],
    feeder: [{ zaehle: 'teamnamenFehler' }, { s: 'anmeldung', t: 'Zu ehrlich. Abgelehnt.', go: 'wahl' }],
    lane: [{ zaehle: 'teamnamenFehler' }, { s: 'anmeldung', t: 'Abgelehnt. Patze wäre trotzdem top.' }, { s: 'patze', t: 'Stimmt.', go: 'wahl' }],
    prophet: [
      { s: 'erzaehler', t: 'Ein Lichtstrahl fällt vom Himmel. Ein Chor singt. Auf dem Podest erscheint ...' },
      { setze: 'prophet_da' },
      { effekt: 'lilaflamme', bei: 'felix' },
      { ton: 'chor' },
      { s: 'felix', t: 'Ich habe es gesehen. In einem Traum. Fünf Füße. Aus Nudeln. Sie liefen gemeinsam ins Ranked.' },
      { s: 'felix', t: 'Euer Name ist ... NUDELFÜSSLER.' },
      { s: 'player', t: { default: '... was?', david: 'Das ergibt keinerlei Sinn. Ich liebe es.', julia: 'Nudelfüßler. Klingt gemütlich.' } },
      { s: 'felix', t: 'Es ist entschieden. Ich bin der Prophet. Diskussion beendet.' },
      { s: 'anmeldung', t: 'Team „Nudelfüßler“ registriert. Ranked-Spiel 1 von ... sehr vielen.' },
      { setze: 'nudelfuessler' },
      { gib: 'fragment1' },
      { quest: 'k3q1', fertig: true },
      { aktion: 'riss' },
      { s: 'erzaehler', t: 'Das Fragment leuchtet, und neben dem Podest reißt die Luft auf. Ein Zeitriss! Er bleibt offen. Du kannst dich also in Ruhe umsehen.' },
    ],
    danach: [{ s: 'anmeldung', t: 'Nudelfüßler. Ich hab den Namen dreimal geprüft. Er ist echt.' }],
  },
  k3_prophet: {
    start: [{ s: 'felix', t: ['Ich sehe eure Zukunft. Viel Feed. Viel Spaß.', 'Merkt euch den Namen. Für immer.', 'Ich bin nicht Felix. Ich bin DER PROPHET. ... Okay, ich bin Felix.'] }],
  },
  k3_jung: {
    start: [{ s: 'erzaehler', t: ['Season-3-Ich. Schlechtere Frisur, gleiche Mains.', 'Noch kein einziger Ward gekauft. Damals wie heute.', 'Damals dachten alle, Gold sei eine hohe Liga.'] }],
  },
});

Object.assign(DATA.gebiete, {
  k3_party: {
    name: 'Silvesterparty – 23:58 Uhr',
    thema: 'party',
    beimBetreten: 'k3_intro',
    spawns: { start: { x: 3 } },
    karte: ['', '', '', '', '', '', '', '', '', '', '', '#'.repeat(36), '='.repeat(36)],
    objekte: [
      { typ: 'schild', x: 5, text: 'SILVESTERPARTY DER NUDELFÜSSLER. Bitte keine Böller im Wohnzimmer. (Gilt nicht für Patze. Leider.)' },
      { typ: 'deko', art: 'tanne', x: 8 },
      { typ: 'npc', id: 'david', x: 11, dialog: 'k3_party_freund', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'marian', x: 13, dialog: 'k3_party_freund', blick: -1, ohneSpieler: true },
      { typ: 'npc', id: 'nele', x: 15, dialog: 'k3_party_nele', blick: -1 },
      { typ: 'npc', id: 'julia', x: 18, dialog: 'k3_party_freund', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'timo', x: 20, dialog: 'k3_party_timo', blick: -1 },
      { typ: 'npc', id: 'phreek', x: 24, dialog: 'k3_party_timo', blick: -1, wenn: 'patch_da' },
      { typ: 'deko', art: 'boeller', x: 29 },
      { typ: 'npc', id: 'patze', x: 31, dialog: 'k3_patze', blick: -1 },
      { typ: 'deko', art: 'laterne', x: 34 },
    ],
  },

  k3_gruendung: {
    name: 'Season 3 – Die Gründung',
    thema: 'retro',
    beimBetreten: 'k3_gruendung_intro',
    spawns: { start: { x: 3 } },
    karte: ['', '', '', '', '', '', '', '', '', '', '', '#'.repeat(34), '='.repeat(34)],
    objekte: [
      { typ: 'schild', x: 5, text: 'SEASON 3. Ranked-Team-Anmeldung hier entlang. Teamnamen bitte mit Verstand wählen.' },
      { typ: 'npc', id: 'david', x: 9, dialog: 'k3_jung', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'marian', x: 11, dialog: 'k3_jung', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'julia', x: 13, dialog: 'k3_jung', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'patze', x: 15, dialog: 'k3_jung', blick: 1, ohneSpieler: true },
      { typ: 'deko', art: 'shop', x: 21, label: 'ANMELDUNG' },
      { typ: 'npc', id: 'anmeldung', x: 21, dialog: 'k3_anmeldung', blick: -1 },
      { typ: 'deko', art: 'podest', x: 27 },
      { typ: 'npc', id: 'felix', x: 27, y: 11, dialog: 'k3_prophet', blick: -1, wenn: 'prophet_da' },
    ],
  },

  // Platzhalter: nächste Epoche (Klötzchenwelt) folgt in der nächsten Etappe
  k3_bald: {
    name: 'Zeitstrom',
    thema: 'retro',
    beimBetreten: 'k3_bald_text',
    spawns: { start: { x: 3 } },
    karte: ['', '', '', '', '', '', '', '', '', '', '', '#'.repeat(24), '='.repeat(24)],
    objekte: [{ typ: 'schild', x: 8, text: 'ZEITSTROM. Hier entsteht gerade: das Silvester-Finale. Der Ober-Patch-Gott schreibt schon die Patchnotes.' }],
  },
});
DATA.dialoge.k3_bald_text = { start: [{ s: 'erzaehler', t: 'Der Zeitstrom ist hier noch eine Baustelle. Die nächste Epoche kommt in der nächsten Etappe.' }] };

DATA.musikGebiet = Object.assign(DATA.musikGebiet || {}, { k3_party: 'party', k3_gruendung: 'retro', k3_taverne: 'taverne', k3_bald: 'retro' });
