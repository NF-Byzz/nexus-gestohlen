// =====================================================================
//  KAPITEL 3 – FINALE: SILVESTER, 23:59 UHR – DER OBER-PATCH-GOTT
//  Mechanik in engine/finale.js:
//   - Patchnotes fallen → Nerf (Sprung / Tempo / Fähigkeit Q)
//   - Grüne Revert-Kristalle heben den ältesten Nerf auf
//   - Raketen zünden nacheinander: draufstellen, mitfliegen, oben E = Treffer
//   - Nach jedem Treffer kehrt eine Erinnerung zurück, die Uhr läuft auf 0:00
//   - Der letzte Treffer muss im Countdown sitzen
// =====================================================================
window.DATA = window.DATA || {};

DATA.quests.k3q7 = {
  titel: 'Der Ober-Patch-Gott',
  schritte: [
    'Revertet den Nostalgie-Nerf! Mit Raketen hoch zum Patch-Gott und E drücken. Patchnotes ausweichen!',
  ],
};

Object.assign(DATA.dialoge, {
  k3_finale_intro: {
    start: [
      { s: 'erzaehler', t: '31. Dezember. 23:59 Uhr und 10 Sekunden. Die Silvesterparty. Du bist zurück – mit sechs Erinnerungs-Fragmenten in der Tasche.' },
      { s: 'erzaehler', t: 'Die anderen stehen immer noch verwirrt herum. Am Himmel: ein gigantisches Patchnotes-Dokument. Und davor, mit Krone ...' },
      { s: 'phreek', t: 'Oh. Ihr habt die Fragmente gesammelt. Das ... stand nicht in den Patchnotes.' },
      { s: 'phreek', t: 'Kein Problem. PATCH 26.1b: Ich bin jetzt der OBER-PATCH-GOTT. Und ich nerfe euch. Live. Working as intended.' },
      { s: 'player', t: {
        david: 'Ein Patch, der den Patch patcht. Das ist rekursiv. Und illegal.',
        marian: 'Raid-Call: Wir patchen zurück! Alle auf den Gott!',
        julia: 'Ich will doch nur um Mitternacht wach sein. Ist das zu viel verlangt?',
        patze: 'Raketen hab ich genug. Ich geh all in.',
      } },
      { s: 'erzaehler', t: 'SO GEHT ES: Raketen zünden nacheinander. Stell dich drauf, flieg mit nach oben und drück am Patch-Gott E.' },
      { s: 'erzaehler', t: 'Fallende Patchnotes nerfen dich (Sprung, Tempo, Fähigkeit). Grüne Revert-Kristalle machen den Nerf rückgängig. Der letzte Treffer zählt nur im COUNTDOWN!' },
      { s: 'erzaehler', t: 'NEU: Mit R rufst du um Hilfe. Timo kommt immer. Die anderen kommen, wenn du ihre Sachen vom Zeitkobold zurückgeholt hast.' },
      { quest: 'k3q7', schritt: 0 },
      { aktion: 'finaleStart' },
    ],
  },
  // Nach Treffer 1–4 kommt jeweils eine Erinnerung zurück
  k3_finale_erinnerung1: {
    start: [
      { s: 'erzaehler', t: 'Ein Fragment leuchtet auf. Season 3. Eine Anmeldung. Ein Name ...' },
      { wennNichtFigur: 'david', s: 'david', t: 'Moment. NUDELFÜSSLER. Wir heißen Nudelfüßler! Nicht „Team 1“!' },
      { s: 'player', t: { default: 'Felix hat sich den Namen ausgedacht. Der Prophet.', david: 'NUDELFÜSSLER! Ich weiß es wieder! Felix, der Prophet!' } },
      { s: 'phreek', t: 'Generft. Äh. Wieso funktioniert das nicht?' },
    ],
  },
  k3_finale_erinnerung2: {
    start: [
      { s: 'erzaehler', t: 'Zwei Fragmente leuchten. Ein goldener Soggoth. Ein gelbes Flughörnchen. Eine Explosion.' },
      { wennNichtFigur: 'marian', s: 'marian', t: 'Raphael! Emolgo! Der war SO sauer. Ich weiß es wieder!' },
      { s: 'player', t: { default: 'Der goldene Soggoth! Und ... ach, Emolgo. Sorry, Raphael.', marian: 'Raphaels Emolgo! Drei Wochen! Ich weiß es wieder!' } },
      { s: 'phreek', t: 'Okay, Hotfix für den Hotfix. Mehr Patchnotes. SCHNELLER.' },
    ],
  },
  k3_finale_erinnerung3: {
    start: [
      { s: 'erzaehler', t: 'Zwei weitere Fragmente. Zwei dramatische Brüder. Ein Kern, der zerspringt. Ein David, der vor Glück weint.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Der Sturm-Nexus ... wir haben gegen REROLLER gewonnen. Ich hab geweint. Vor Glück. Decaff in den Augen.' },
      { s: 'player', t: { default: '„Mein Bruder ... ist er tot?“ – „Ich steh neben dir.“ Ich weiß es wieder!', david: 'Der Sturm-Nexus. Die Reroller. Ich hab geweint. Ich weiß ALLES wieder.' } },
      { s: 'phreek', t: 'Das ist ... statistisch nicht vorgesehen.' },
    ],
  },
  k3_finale_erinnerung4: {
    start: [
      { s: 'erzaehler', t: 'Das sechste Fragment. Ein Karussell. Ein Pfannenwender. Ein Streamer, der Curls macht.' },
      { wennNichtFigur: 'marian', s: 'marian', t: 'NO PIVOT! NO SCOUT! Felix und ich: Double-Up-Master!' },
      { s: 'player', t: { default: 'No pivot, no scout! Ich weiß wieder alles!', marian: 'NO PIVOT! NO SCOUT! Ich weiß es wieder! Felix, wir sind Master!' } },
      { s: 'phreek', t: 'Okay. Okay okay okay. Noch EIN Patch. Ich patche ... die Mitternacht weg.' },
    ],
  },
  k3_finale_countdown: {
    start: [
      { s: 'erzaehler', t: 'Die Uhr springt auf 23:59:45. Alle Erinnerungen sind zurück. Nur noch ein Treffer!' },
      { s: 'felix', t: 'Ich hab es vorhergesehen. Der letzte Treffer. Genau zum Countdown. Los!' },
      { s: 'erzaehler', t: 'COUNTDOWN läuft! Rakete rauf und den Patch-Gott treffen, bevor die Uhr auf null springt!' },
    ],
  },
  k3_finale_sieg: {
    start: [
      { s: 'erzaehler', t: '3 ... 2 ... 1 ... *HOTFIX* ... MITTERNACHT!' },
      { s: 'erzaehler', t: 'Der Himmel explodiert in Farben. Die Patchnotes zerfallen zu Konfetti. Es ist das neue Jahr.' },
      { s: 'phreek', t: 'Okay. Revert. Komplett. Nostalgie der Nudelfüßler wieder auf 100 %. ... Working as intended. Diesmal wirklich.' },
      { s: 'phreek', t: 'Patchnotes für nächstes Jahr: „Nudelfüßler – keine Änderungen. Die nerfen sich selbst.“ Frohes Neues!' },
      { s: 'felix', t: 'Nudelfüßler. Ich hab den Namen erfunden. Ich hab dieses Ende vorhergesehen. Ich sehe auch: Wir spielen gleich noch eine Runde.' },
      { wennNichtFigur: 'david', s: 'david', t: 'Frohes Neues. Ich stoß an. Mit Decaff. Und danach: eine Runde Sturm-Nexus? ... Nein? Okay.' },
      { wennNichtFigur: 'marian', s: 'marian', t: 'Frohes Neues! Monster White für alle! ... Nele, wo ist Tilda?' },
      { s: 'nele', t: 'Tilda ist um Mitternacht aufgewacht. Sie ist ALL IN gegangen. Und hat ... alles vollgespuckt. Frohes Neues.' },
      { wennNichtFigur: 'julia', s: 'julia', t: 'Ich bin wach. Um Mitternacht. VORSATZ ERFÜLLT. ... Ich geh jetzt schlafen.' },
      { wennNichtFigur: 'patze', s: 'patze', t: 'Ich hab noch einen Böller. Einen kleinen. ... Okay, einen großen. All in.' },
      { s: 'timo', t: 'Frohes Neues! ... Haben wir eigentlich gewonnen? Wogegen?' },
      { s: 'player', t: {
        david: 'Frohes Neues, Nudelfüßler. Rein rechnerisch das beste Jahr bisher.',
        marian: 'Frohes Neues, Leute. Nächstes Jahr: Double-Up-Challenger.',
        julia: 'Frohes Neues. Ich hab alles mitbekommen. Wirklich alles.',
        patze: 'Frohes Neues. Feierabendbier. Für alle.',
      } },
      { quest: 'k3q7', fertig: true },
      { aktion: 'ende' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_finale: {
    name: 'Silvesterparty – 23:59 Uhr',
    thema: 'party',
    beimBetreten: 'k3_finale_intro',
    spawns: { start: { x: 5 } },
    // ---------- Einstellungen für engine/finale.js ----------
    finale: {
      gottName: 'DER OBER-PATCH-GOTT',
      gottX: 20, gottY: 52,           // Spalte / Pixelhöhe des Gottes
      gottSchweben: 26,               // wie weit er hin und her schwebt (Pixel)
      gottNeugier: 40,                // so schnell schwebt er zu einer Rakete oben (Pixel/s)
      links: 2, rechts: 37,
      rampen: [12, 20, 28],           // Raketen-Rampen (Spalten), zünden der Reihe nach
      lunte: 1.6, raketenTempo: 72, raketenGipfel: 100, obenDauer: 1.6, rampeTakt: 1.0,
      trefferReichweite: 40, trefferNoetig: 6,
      noteTakt: 1.6, noteMin: 0.9, noteWarn: 0.7, noteTempo: 150,
      nerfSprung: 0.72, nerfTempo: 0.65,
      patchnotes: [
        { nerf: 'sprung', text: 'Sprunghöhe −30 %. Zu viel Mobilität.' },
        { nerf: 'tempo', text: 'Laufgeschwindigkeit −35 %. Ihr wart zu schnell am Buffet.' },
        { nerf: 'faehigkeit', text: 'Fähigkeit (Q) entfernt. Zu viel Spaß gemeldet.' },
        { nerf: 'sprung', text: 'Sprung: fühlt sich jetzt an wie Montagmorgen.' },
        { nerf: 'tempo', text: 'Nudelfüßler: Füße jetzt wirklich aus Nudeln.' },
        { nerf: 'faehigkeit', text: 'Q: „Working as intended.“ (funktioniert nicht)' },
      ],
      nerfNamen: { sprung: 'Sprung', tempo: 'Tempo', faehigkeit: 'Fähigkeit Q' },
      revertText: { sprung: 'Sprunghöhe wiederhergestellt.', tempo: 'Tempo wiederhergestellt.', faehigkeit: 'Fähigkeit Q ist zurück.' },
      uhrStart: 50, uhrProTreffer: 8,  // Sekunden bis Mitternacht beim Start / pro Treffer
      erinnerungen: ['k3_finale_erinnerung1', 'k3_finale_erinnerung2', 'k3_finale_erinnerung3', 'k3_finale_erinnerung4'],
      dialogCountdown: 'k3_finale_countdown',
      dialogSieg: 'k3_finale_sieg',
      countdownDauer: 20,             // Sekunden für den letzten Treffer
      countdownRufe: { 10: 'ALLE:', 9: 'Patze: ALL IN!', 8: 'Marian: No pivot!', 7: 'David: Decaff!', 6: 'Julia: Ich bin wach!', 5: 'Timo: Welche Zahl?', 4: 'Nele: Tilda, nicht!', 3: 'Felix: Vorhergesehen!', 2: 'ALLE:', 1: 'ALLE:' },
      zuSpaetText: 'Zu spät! Der Patch-Gott hat die Mitternacht weggepatcht. Countdown von vorn!',
    },
    karte: [
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      'X......................................X',
      '########################################',
      '========================================',
    ],
    objekte: [
      { typ: 'npc', id: 'timo', x: 2, dialog: 'k3_party_timo', blick: 1 },
      { typ: 'npc', id: 'david', x: 3, dialog: 'k3_finale_jubel', blick: 1, ohneSpieler: true },
      { typ: 'npc', id: 'marian', x: 4, dialog: 'k3_finale_jubel', blick: 1, ohneSpieler: true },
      { typ: 'deko', art: 'tanne', x: 7 },
      { typ: 'npc', id: 'julia', x: 33, dialog: 'k3_finale_jubel', blick: -1, ohneSpieler: true },
      { typ: 'npc', id: 'patze', x: 35, dialog: 'k3_finale_jubel', blick: -1, ohneSpieler: true },
      { typ: 'npc', id: 'nele', x: 36, dialog: 'k3_party_nele', blick: -1 },
      { typ: 'npc', id: 'felix', x: 37, dialog: 'k3_finale_jubel', blick: -1 },
    ],
  },
});

DATA.dialoge.k3_finale_jubel = {
  start: [{ s: 'erzaehler', t: ['Alle schauen gebannt nach oben. Jemand ruft „FACE IS THE PLACE!“', '„Hau ihn um!“, ruft jemand. Gemeint ist der Patch-Gott.', '„Wir glauben an dich!“ – „Wer ist „dich“ nochmal?“ – „Egal!“'] }],
};

// Episches Finale: Moll-Hymne, die im Refrain nach Dur kippt
DATA.musik.finale = { bpm: 140, stimmen: [
  { welle: 'sawtooth', lautstaerke: 0.035, noten: 'A4:1 C5:1 E5:1 A5:1 G5:2 E5:2 F5:1 E5:1 D5:1 C5:1 D5:4 C5:1 E5:1 G5:1 C6:1 B5:2 G5:2 A5:1 B5:1 C6:1 D6:1 E6:4' },
  { welle: 'square', lautstaerke: 0.03, noten: 'A2:1 A3:1 A2:1 A3:1 E2:1 E3:1 E2:1 E3:1 F2:1 F3:1 F2:1 F3:1 G2:1 G3:1 G2:1 G3:1 C2:1 C3:1 C2:1 C3:1 G2:1 G3:1 G2:1 G3:1 A2:1 A3:1 A2:1 A3:1 E2:1 E3:1 E2:1 E3:1' },
  { welle: 'sine', lautstaerke: 0.05, noten: 'E4:4 E4:4 C4:4 D4:4 E4:4 D4:4 E4:4 G#4:4' },
] };
DATA.musikGebiet.k3_finale = 'finale';
