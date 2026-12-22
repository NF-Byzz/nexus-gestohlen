// =====================================================================
//  KAPITEL 3 – EPOCHE 3: DIE KLÖTZCHENWELT (Adventure-Map)
//  E = abbauen, F = bauen (engine/bloecke.js). Holz → Werkbank → Spitzhacke.
//  Raphael, sein Elektro-Flughörnchen „Emolgo“ und das TNT …
//  Karten-Zeichen hier zusätzlich: H = Holzstamm, L = Laub, B = Obsidian (nur mit TNT)
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  raphael: { name: 'Raphael', vorlage: 'mensch', frisur: ['lang', 'sehrlang', 'schlaksig'],
    farben: { h: '#5a3a22', s: '#f1c9a5', e: '#1a1020', t: '#3a7a9a', p: '#3a4a6a', b: '#2a1e1e' },
    barks: ['Nicht anfassen, das ist Kunst.', 'Drei Wochen Arbeit!', 'Emolgo ist perfekt.'] },
});

Object.assign(DATA.items, {
  spitzhacke: {
    name: 'Spitzhacke', info: 'Aus 3 Holz gebaut. Baut Stein ab. Klötzchen-Logik.',
    timo: '„Spitz-Hacke. Ist das eine Hacke, die spitz ist? Oder eine Spitze, die hackt?“',
    icon: ['.ssss...', 's....s..', '...hs...', '..h.....', '.h......', 'h.......'],
    farben: { s: '#9a9aa6', h: '#8a5a38' },
  },
  tnt: {
    name: 'TNT', info: 'Von Raphael. „Aber NICHT in die Nähe von Emolgo!“',
    timo: '„T. N. T. Steht das für Timo nimmt Tee?“',
    icon: ['rrrrrr', 'rrrrrr', 'wkwkww', 'wwwwww', 'rrrrrr', 'rrrrrr'],
    farben: { r: '#d0302a', w: '#f4f4f4', k: '#1a1a1a' },
  },
  fragment3: {
    name: 'Erinnerungs-Fragment: Die Klötzchenwelt',
    info: 'Ein gelbes Flughörnchen. Eine Explosion. Ein sehr wütender Raphael.',
    timo: '„Warum ist Raphael eigentlich so sauer?“',
    icon: ['...cc...', '..cwwc..', '.cwccwc.', 'cwccccwc', '.cwccwc.', '..cwwc..', '...cc...'],
    farben: { c: '#5aaa3a', w: '#d8ffc8' },
  },
});

DATA.quests.k3q3 = {
  titel: 'Die Klötzchenwelt',
  schritte: [
    'Hau den Baumstamm ab (E) und bau dir an der Werkbank eine Spitzhacke.',
    'Grab dich durch die Steinmauer, bau eine Brücke über den Abgrund (F) und eine Treppe auf die Klippe.',
    'Raphael hat TNT. Spreng damit die Obsidian-Wand.',
  ],
};

Object.assign(DATA.dialoge, {
  k3_kloetzchen_intro: {
    start: [
      { s: 'erzaehler', t: 'Eine Welt aus Klötzchen. Eckige Sonne, eckige Wolken. Eine Adventure-Map der Nudelfüßler.' },
      { s: 'erzaehler', t: 'NEU: Mit E baust du Blöcke vor dir ab (mit „runter“ gedrückt: unter dir). Mit F setzt du Blöcke – vor dir als Brücke oder Stufe, im Sprung direkt unter dich.' },
      { s: 'player', t: {
        david: 'Ein Raster! Endlich eine Welt, die rechnet wie ich.',
        marian: 'Das ist wie Crafting in WoW. Nur ohne Auktionshaus.',
        julia: 'Ich bau mir als Erstes ein Bett. Aus Blöcken. Und schlafe.',
        patze: 'Ich bau ein Haus. Und einen Garten. Und dann noch ein Haus.',
      } },
      { quest: 'k3q3', schritt: 0 },
    ],
  },
  k3_werkbank: {
    start: [
      { s: 'erzaehler', t: 'Du legst 3 Holz auf die Werkbank. *klonk* Eine Spitzhacke. Frag nicht, wie.' },
      { gib: 'spitzhacke' },
      { s: 'player', t: { default: 'Jetzt fällt auch die Steinmauer.', david: 'Drei Holz ergeben eine Spitzhacke. Physikalisch fragwürdig. Spielerisch perfekt.' } },
      { quest: 'k3q3', schritt: 1 },
    ],
  },
  k3_patze_haus: {
    start: [
      { s: 'patze', t: [
        'Ich bau nur kurz das Dach fertig. Seit drei Stunden.',
        'Holz? Hau den Baum da vorne um. Aber nicht meinen Zaun. Ich hab einen Zaun geplant.',
        'Nach dem Dach kommt der Garten. Dann ein Pool. Dann ein zweites Haus für den Garten.',
        'Ich hab nach Schichtende noch zwei Stunden. Das reicht für ein Fenster.',
      ] },
    ],
  },
  k3_raphael: {
    start: [
      { wennFlag: 'wand_gesprengt', go: 'wuetend' },
      { wennFlag: 'tnt_erhalten', go: 'warten' },
      { s: 'raphael', t: 'Willkommen auf meiner Insel! Und das hier ist mein Meisterwerk: EMOLGO. 2.000 Blöcke. Drei Wochen Arbeit.' },
      { s: 'player', t: {
        david: 'Rein geometrisch ... beeindruckend. Wirklich.',
        marian: 'Ist das ein Mount? Kann man darauf fliegen?',
        julia: 'Das ist so süß. Darf ich mich davor hinlegen?',
        patze: 'Schön. Aber mein Haus wird größer.',
      } },
      { s: 'raphael', t: 'Da vorne ist eine Obsidian-Wand. Da kommt man nur mit TNT durch. Ich hab welches.' },
      { s: 'raphael', t: 'Aber versprecht mir eins: NICHT in die Nähe von Emolgo. Versprochen?', wahl: [
        { t: 'Versprochen.', go: 'tnt' },
        { t: 'Wir versuchen es.', go: 'versuchen' },
      ] },
    ],
    versuchen: [{ s: 'raphael', t: 'VERSUCHEN?! ... Okay. Aber vorsichtig.', go: 'tnt' }],
    tnt: [
      { gib: 'tnt' },
      { setze: 'tnt_erhalten' },
      { quest: 'k3q3', schritt: 2 },
      { s: 'raphael', t: 'Die TNT-Stelle ist direkt an der Wand. Ganz weit weg von Emolgo. Also ... drei Blöcke. Aber das reicht bestimmt.' },
    ],
    warten: [{ s: 'raphael', t: ['Ganz vorsichtig mit dem TNT.', 'Emolgo hat Gefühle. Also, ich hab Gefühle für Emolgo.', 'Drei Blöcke Abstand sind genug. Bestimmt.'] }],
    wuetend: [{ s: 'raphael', t: ['Sprecht mich nicht an.', 'Drei Wochen. DREI. WOCHEN.', 'Ich bau ihn wieder auf. Diesmal aus Obsidian.', 'Ich hab gesagt: NICHT IN DIE NÄHE.'] }],
  },
  k3_tnt: {
    start: [
      { s: 'erzaehler', t: 'Du platzierst das TNT an der Obsidian-Wand. Raphael schaut nervös rüber.', wahl: [
        { t: 'Zünden!', go: 'boom' },
        { t: 'Lieber nochmal überlegen.', go: 'nein' },
      ] },
    ],
    nein: [{ s: 'raphael', t: 'Gute Idee. Überleg lieber nochmal. Ganz lange.' }],
    boom: [
      { s: 'erzaehler', t: '*zischhhhhh* ...' },
      { aktion: 'explosion', x: 62, y: 4, r: 3, obsidian: true },
      { setze: ['wand_gesprengt', 'emolgo_weg'] },
      { nimm: 'tnt' },
      { s: 'erzaehler', t: 'Die Obsidian-Wand ist weg. Emolgo ... auch.' },
      { s: 'raphael', t: '... MEIN EMOLGO!!! DREI WOCHEN!!! DREI WOCHEN ARBEIT!!!' },
      { s: 'player', t: {
        david: 'Rein rechnerisch lagen da nur drei Blöcke dazwischen. Das ... war absehbar.',
        marian: 'Das war ... Friendly Fire. Passiert in jedem Raid.',
        julia: 'Ich war das nicht. Ich hab geschlafen. Fast.',
        patze: 'All in. Mit Kollateralschaden.',
      } },
      { s: 'raphael', t: 'Ich hab gesagt: NICHT. IN. DIE. NÄHE. VON. EMOLGO!' },
      { s: 'raphael', t: 'Ich spiel nie wieder mit euch. ... Bis morgen.' },
      { quest: 'k3q3', fertig: true },
    ],
  },
  k3_fragment3: {
    start: [
      { s: 'erzaehler', t: 'In der Truhe liegt ein Erinnerungs-Fragment. Darauf: ein gelbes Flughörnchen und eine Explosion.' },
      { aktion: 'riss' },
      { s: 'erzaehler', t: 'Ein Riss öffnet sich hinter der Truhe. Er kann warten. Hinter dir liegt noch eine ganze Insel. Und ein trauriger Raphael.' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_kloetzchen: {
    name: 'Die Klötzchenwelt',
    thema: 'kloetzchen',
    bauen: true,                         // E = abbauen, F = bauen
    beimBetreten: 'k3_kloetzchen_intro',
    spawns: { start: { x: 2 } },
    // Was einmal gesprengt wurde, bleibt gesprengt
    sprengzonen: [{ flag: 'wand_gesprengt', x0: 61, x1: 63, y0: 1, y1: 5 }],
    karte: [
      '.........................XX...................................BB',
      '.........................XX...................................BB',
      '.........................XX...................................BB',
      '.........................XX...................................BB',
      '.........................XX...................................BB',
      '........LLL..............XX...................................BB',
      '.......LLLLL.............XX...................##################################',
      '.......LLHLL.............XX...................==================================',
      '.........H...............XX..###..............==================================',
      '.........H...............XX..===..............XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
      '.........H...............XX..===..............XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
      '##################################........######################################',
      '==================================........======================================',
    ],
    objekte: [
      { typ: 'schild', x: 4, text: 'ADVENTURE-MAP: DIE NUDELFÜSSLER-INSEL. Regel 1: Nichts sprengen. Regel 2: Siehe Regel 1.' },
      { typ: 'aktion', aktion: 'werkbank', art: 'werkbank', name: 'Werkbank', x: 13 },
      { typ: 'deko', art: 'haus', x: 18 },
      { typ: 'npc', id: 'patze', x: 21, dialog: 'k3_patze_haus', blick: -1, ohneSpieler: true },
      { typ: 'schild', x: 23, text: 'Steinmauer. Mit der Hand: autsch. Mit Spitzhacke: kein Problem.' },
      { typ: 'schild', x: 32, text: 'Kein Weg? Bau dir einen. (F) Blöcke gibt es im Hügel und in der Mauer.' },
      { typ: 'zischer', x: 51, y: 6 },
      { typ: 'npc', id: 'raphael', x: 55, y: 6, dialog: 'k3_raphael', blick: 1, wennNicht: 'emolgo_weg' },
      { typ: 'npc', id: 'raphael', x: 55, y: 6, dialog: 'k3_raphael', blick: 1, wenn: 'emolgo_weg', barks: ['DREI WOCHEN!', 'Ich rede nicht mit euch.', '*schnieft*', 'Nie wieder TNT.'] },
      { typ: 'deko', art: 'emolgo', x: 58, y: 6 },
      { typ: 'aktion', aktion: 'tntStelle', art: 'tntkiste', name: 'TNT-Stelle', x: 61, y: 6, wennNicht: 'wand_gesprengt' },
      { typ: 'zischer', x: 68, y: 6 },
      { typ: 'deko', art: 'truhe', x: 72, y: 6 },
      { typ: 'item', item: 'fragment3', x: 72, y: 6, flag: 'fragment3_gefunden', dialog: 'k3_fragment3' },
    ],
  },
});

DATA.musik.kloetzchen = { bpm: 76, stimmen: [
  { welle: 'sine', lautstaerke: 0.07, noten: 'E5:1 G5:1 C6:2 B5:1 G5:1 E5:2 F5:1 A5:1 C6:2 G5:4' },
  { welle: 'triangle', lautstaerke: 0.07, noten: 'C3:4 E3:4 F3:4 G3:4' },
] };
DATA.musikGebiet.k3_kloetzchen = 'kloetzchen';
