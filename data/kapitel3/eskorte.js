// =====================================================================
//  KAPITEL 3 – EPOCHE 4: DIE FRACHT-ESKORTE (Hero-Shooter)
//  Mechanik in engine/eskorte.js:
//   - Fracht fährt nur, wenn du daneben stehst und keine Drohne in der Nähe ist
//   - F = schießen (automatische Zielhilfe), R = Ultimate (lädt durch Treffer + Schieben)
//   - 3 Herzen, Medipacks, Checkpoints
//  Am Ziel: die Drachenbrüder (Parodie-Duo mit sehr viel Dramatik).
//  Danach: PLAY OF THE GAME.
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.npcs, {
  // Der jüngere Bruder: Ninja-Anzug, Stirnband, Dash quer durch die Arena
  ninjabruder: { name: 'Bruder Klinge', vorlage: 'mensch', frisur: ['stachelig', 'stirnband'],
    farben: { h: '#2a2a2a', s: '#d8c8b0', e: '#7affd8', t: '#3ac85a', p: '#2a2a3a', b: '#1a1a1a', a: '#c8c8d8' },
    barks: ['Ich brauche Heilung. Emotional.', 'Bruder ...', '*schaut dramatisch in die Ferne*'] },
  // Der ältere Bruder: Bogen, Bart, halb offener Mantel
  bogenbruder: { name: 'Bruder Pfeil', vorlage: 'mensch', frisur: ['lang', 'bart', 'stirnband', 'mantel'],
    farben: { h: '#1a1a22', s: '#e0c09a', e: '#1a1020', t: '#3a5aa8', p: '#2a2a3a', b: '#1a1a1a', a: '#f4f4f4', v: '#1a1a22' },
    barks: ['Ehre. Familie. Pfeile.', 'Ich schieße nie daneben. Nur oft.', '*kniet sich auf einen Dachfirst*'] },
});

Object.assign(DATA.items, {
  fragment4: {
    name: 'Erinnerungs-Fragment: Die Fracht-Eskorte',
    info: 'Ein Güterwagen, zwei dramatische Brüder und ein Play of the Game, über das noch Jahre geredet wird.',
    timo: '„Fracht. Wie im Supermarkt? Ich hab da mal eine Palette Cola geschoben.“',
    icon: ['..oooo..', '.oyyyyo.', 'oyyooyyo', 'oyoyyoyo', 'oyyooyyo', '.oyyyyo.', '..oooo..'],
    farben: { o: '#ff7a3a', y: '#ffd24a' },
  },
});

DATA.quests.k3q4 = {
  titel: 'Die Fracht-Eskorte',
  schritte: [
    'Bring die Fracht ans Ziel. Stell dich daneben, damit sie fährt. Drohnen abschießen (F)!',
    'Besiege die Drachenbrüder. Rote Linie = SPRING! Drachen am Boden = SPRING NOCHMAL!',
  ],
};

Object.assign(DATA.dialoge, {
  k3_eskorte_intro: {
    start: [
      { s: 'erzaehler', t: 'Abendrot über einer Hafenstadt. Ein Güterwagen auf Schienen. Darauf: ein leuchtender Kristall. Und irgendwo ruft jemand „FRACHT!“' },
      { s: 'erzaehler', t: 'NEU: Stell dich neben die Fracht, dann fährt sie. Sind Drohnen in der Nähe, steht sie. F schießt (Zielhilfe: maximal), R zündet deine Ultimate, sobald sie voll ist.' },
      { s: 'player', t: {
        david: 'Ein Hero-Shooter. Bitte keine Ninjas. Bitte keine Bogenschützen. Bitte.',
        marian: 'Ich geh Tank. Ich geh immer Tank. Wer heilt?',
        julia: 'Ich setz mich einfach auf die Fracht. Die fährt ja eh.',
        patze: 'Fracht schieben. Wie in der Schicht. Nur mit Laser.',
      } },
      { quest: 'k3q4', schritt: 0 },
    ],
  },
  k3_eskorte_timo: {
    start: [
      { s: 'timo', t: [
        'Ich bin Heiler. Ich heile aber nur mich. Das ist effizienter.',
        'Ich hab „Gruppiert euch“ gerufen. Ich bin dann allein losgegangen.',
        'Was ist eine Fracht? Kann man die essen?',
        'Ich hab meine Ultimate schon benutzt. Im Spawn. Aus Versehen.',
      ] },
    ],
  },
  k3_eskorte_vorkampf: {
    start: [
      { s: 'erzaehler', t: 'Die Fracht erreicht das Ziel. Auf dem Dach: eine Silhouette. Im Schatten: eine zweite.' },
      { s: 'ninjabruder', t: 'Bruder. Sie haben die Fracht.' },
      { s: 'bogenbruder', t: 'Ich weiß. Ich spüre es. In meinem tätowierten Arm.' },
      { s: 'player', t: {
        david: 'NEIN. Nicht die zwei. Ich hasse die zwei. Ich hasse sie mathematisch belegbar.',
        marian: 'Wer von euch ist der Tank? ... Keiner? Typisch.',
        julia: 'Die sind so dramatisch. Ich schlaf gleich ein.',
        patze: 'Zwei gegen einen. Passt. Ich geh all in.',
      } },
      { s: 'bogenbruder', t: 'Mein Bruder ... ist er ... tot?' },
      { s: 'ninjabruder', t: 'Ich steh direkt neben dir.' },
      { s: 'bogenbruder', t: '... WER BIST DU?!' },
      { s: 'ninjabruder', t: 'Dein Bruder. Seit vierzig Sekunden. Wie jedes Mal.' },
      { s: 'bogenbruder', t: 'Dann kämpfen wir. Als Brüder. Mit sehr viel Dramatik.' },
      { s: 'erzaehler', t: 'Rote Linie am Boden: Bruder Klinge dasht gleich durch – SPRING! Drachen auf dem Boden: SPRING NOCHMAL! Schießen mit F.' },
      { quest: 'k3q4', schritt: 1 },
    ],
  },
  k3_eskorte_sieg: {
    start: [
      { s: 'ninjabruder', t: 'Wir ... wurden besiegt. Von Leuten, die einen Wagen schieben.' },
      { s: 'bogenbruder', t: 'Bruder ... ich sehe ein Licht.' },
      { s: 'ninjabruder', t: 'Das ist die Abendsonne.' },
      { s: 'bogenbruder', t: 'Dann ... sterbe ich ... im schönsten Licht ...' },
      { s: 'erzaehler', t: '(Sie sind nicht tot. Sie sind nur dramatisch. Sie spawnen in vierzig Sekunden wieder.)' },
      { s: 'player', t: {
        david: 'Das war das schönste Gefühl seit dem Beweis zum Satz von Stokes.',
        marian: 'Bester Raid seit Langem. Und keiner ist im Feuer gestanden.',
        julia: 'War ich das? Ich glaub, ich war wach.',
        patze: 'Feierabend. Für die beiden.',
      } },
      { aktion: 'potg', danach: 'k3_eskorte_ende' },
    ],
  },
  k3_eskorte_ende: {
    start: [
      { s: 'erzaehler', t: 'Auf der Fracht liegt ein Erinnerungs-Fragment. Darauf: dein Play of the Game. In Zeitlupe.' },
      { gib: 'fragment4' },
      { quest: 'k3q4', fertig: true },
      { s: 'player', t: {
        david: 'Ich lass mir das einrahmen. Neben die Matheklausur.',
        marian: 'Das zeig ich Nele. Und Tilda. Die checkt das noch nicht, aber egal.',
        julia: 'Schick ich Flexba. Der fliegt ja auch so gut wie ich ziele.',
        patze: 'Ein Bier auf mich. Ach, ich hab ja eins.',
      } },
      { s: 'erzaehler', t: 'Es zieht dich weiter ...' },
      { aktion: 'zeitreise', zu: 'k3_sturm', spawn: 'start' },
    ],
  },
});

Object.assign(DATA.gebiete, {
  k3_eskorte: {
    name: 'Die Fracht-Eskorte',
    thema: 'eskorte',
    beimBetreten: 'k3_eskorte_intro',
    spawns: { start: { x: 2 } },
    // ---------- Einstellungen für engine/eskorte.js ----------
    eskorte: {
      start: 6, ende: 56,                 // Fracht fährt von Spalte 6 bis 56
      tempo: 24,                          // Pixel pro Sekunde
      checkpoints: [22, 40],              // hier respawnst du
      wellen: [                           // Drohnen-Wellen (bei = Anteil der Strecke)
        { bei: 0.12, anzahl: 2 },
        { bei: 0.42, anzahl: 3 },
        { bei: 0.72, anzahl: 4 },
      ],
      wellenText: 'Feindliche Drohnen! Die Fracht steht, bis sie weg sind!',
      ultProTreffer: 6, ultProSekunde: 2,
      ults: {
        david: { name: 'Semester 47', ruf: 'Rein rechnerisch seid ihr alle schon tot!' },
        marian: { name: 'Monster-White-Rausch', ruf: 'RAID-CALL: ALLE DRAUF! JETZT!' },
        julia: { name: 'Bunker-Bass', ruf: 'DROP. THE. BASS.' },
        patze: { name: 'All in', ruf: 'ALL IN! Feierabend für euch alle!' },
      },
      rufe: [
        'Team: „FRACHT! Wer ist an der Fracht?!“',
        'Team: „Ich bin Heiler, aber ich heile nur mich.“',
        'Team: „Wir brauchen einen Tank!“ – „Ich bin Tank.“ – „Einen GUTEN Tank!“',
        'Team: „Alle zu mir!“ ... „Hallo?“',
        'Team: „Ich spiel nur noch eine Runde.“ (Runde 14)',
      ],
      todesTexte: ['Du wurdest gedrohnt. Respawn am Checkpoint.', 'Kein Heiler. Respawn.', 'Tod. Die Fracht wartet. Diesmal.'],
      brueder: { ninja: 66, bogen: { x: 71, y: 9 }, hp: 20 },   // Lebenspunkte je Bruder
      arenaLinks: 57, arenaRechts: 74,
      drachenRuf: 'DRACHEN! ... zwei kleine.',
      dialogVorKampf: 'k3_eskorte_vorkampf',
      dialogSieg: 'k3_eskorte_sieg',
      // Texte für das PLAY OF THE GAME
      potg: {
        titel: {
          david: 'Der Mathe-Fracht-Beweis',
          marian: 'Der Monster-White-Tank',
          julia: 'Die schlafende Scharfschützin',
          patze: 'Der All-in-Schichtarbeiter',
        },
        genau: 'Zielhilfe: maximal',
        fracht: 'Ganz allein an der Fracht',
        tode: 'Heiler war AFK',
        keineTode: 'Unsterblich. Fast.',
        ult: 'Highlight-reif',
      },
    },
    karte: [
      '..............................................................................',
      '..............................................................................',
      '..............................................................................',
      '..............................................................................',
      '..............................................................................',
      '..............................................................................',
      '.............................................................................X',
      '.............................................................................X',
      '.............................................................................X',
      '.....................................................................####....X',
      '.............................................................................X',
      '##############################################################################',
      '==============================================================================',
    ],
    objekte: [
      { typ: 'schild', x: 1, text: 'FRACHT-ESKORTE. Ziel: Wagen ans Ende bringen. Regel 1: An der Fracht stehen. Regel 2: Nicht vom Ninja dashen lassen.' },
      { typ: 'npc', id: 'timo', x: 3, dialog: 'k3_eskorte_timo', blick: 1 },
      { typ: 'medipack', x: 18 },
      { typ: 'medipack', x: 36 },
      { typ: 'medipack', x: 52 },
      { typ: 'deko', art: 'laterne', x: 12 },
      { typ: 'deko', art: 'laterne', x: 30 },
      { typ: 'deko', art: 'laterne', x: 48 },
      { typ: 'schild', x: 55, text: 'ZIEL. Achtung: Auf dem Dach sitzt seit drei Stunden jemand und schaut dramatisch.' },
    ],
  },
});

// Heldenhafte Fanfare in Moll, die nach Dur ausbricht
DATA.musik.eskorte = { bpm: 128, stimmen: [
  { welle: 'square', lautstaerke: 0.05, noten: 'A4:1 C5:1 E5:2 D5:1 C5:1 B4:2 G4:1 B4:1 D5:2 E5:4 A4:1 C5:1 E5:2 G5:1 F5:1 E5:2 D5:1 E5:1 F5:2 E5:4' },
  { welle: 'triangle', lautstaerke: 0.08, noten: 'A2:2 A2:2 E2:2 E2:2 G2:2 G2:2 E2:4 A2:2 A2:2 C3:2 C3:2 D3:2 D3:2 E3:4' },
  { welle: 'sine', lautstaerke: 0.04, noten: 'E4:4 E4:4 D4:4 B3:4 C4:4 E4:4 F4:4 G#4:4' },
] };
DATA.musikGebiet.k3_eskorte = 'eskorte';
