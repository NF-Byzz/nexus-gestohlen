// =====================================================================
//  DIALOGE
//  Jeder Dialog besteht aus „Labels“ (start, frage1, ...). Jedes Label ist
//  eine Liste von Schritten, die der Reihe nach abgearbeitet werden.
//
//  SCHRITT-BAUSTEINE (beliebig kombinierbar):
//   s: 'timo'            Sprecher: 'player' (= gewählte Figur), 'erzaehler',
//                        'schild' oder eine ID aus figuren.js
//   t: 'Text'            Text. {player} = Name der gewählten Figur
//   t: ['A', 'B']        zufällig einer davon
//   t: { david: '...', julia: '...', default: '...' }
//                        je nach gewählter Figur (default = alle anderen)
//   wahl: [ { t: 'Antwort', go: 'label' }, ... ]   Auswahlmöglichkeiten
//   go: 'label'          springe zu Label
//   ende: true           Dialog sofort beenden
//
//   BEDINGUNGEN (Schritt wird übersprungen, wenn nicht erfüllt):
//   wennFlag / wennNichtFlag / wennItem / wennNichtItem / wennFigur
//
//   AKTIONEN:
//   setze: 'flag'  loesche: 'flag'  gib: 'itemId'  nimm: 'itemId'
//   quest: 'q0', schritt: 2      bzw.   quest: 'q0', fertig: true
//   zaehle: 'statistikName'      aktion: 'ende' (Spezialfunktion)
// =====================================================================
window.DATA = window.DATA || {};

DATA.dialoge = {

  // ------------------------------------------------------------------
  //  INTRO (läuft beim ersten Betreten der Basis)
  // ------------------------------------------------------------------
  intro: {
    start: [
      { s: 'erzaehler', t: 'Heiligabend, 23:47 Uhr. Eure Gruppe queued für „nur noch eine Runde“.' },
      { s: 'erzaehler', t: 'Dann: Disconnect. Der GRINCH-BARON hat den Nexus geklaut. Einfach so. Mit bloßen Händen. Er hat nicht mal Hände.' },
      { s: 'erzaehler', t: 'Ohne Nexus kein Spiel. Ohne Spiel kein Weihnachten. Ohne Weihnachten ... naja, mehr Zeit für Ranked?' },
      { s: 'player', t: {
        david: 'Okay. Erst ein Decaaaaaff. Dann löse ich das. Analytisch.',
        marian: 'Alles klar Leute: Bloodlust on pull, watch your feet! ... Wo ist der Raid?',
        julia: '*gähnt* Weckt mich, wenn wir beim Baron sind.',
        patze: 'Kein Ding. Ich splitpush mich einfach bis zur Baron-Grube.',
      } },
      { s: 'erzaehler', t: 'Steuerung: A/D laufen · W/Leertaste springen · E reden · Q Fähigkeit · I Inventar · J Questlog · Esc Menü' },
      { quest: 'q0', schritt: 0 },
    ],
  },

  // ------------------------------------------------------------------
  //  SHOP-ELF
  // ------------------------------------------------------------------
  shopelf: {
    start: [
      { wennFlag: 'ward_erhalten', go: 'danach' },
      { wennFlag: 'timo_quiz_fertig', go: 'belohnung' },
      { wennFlag: 'shop_gesprochen', go: 'warten' },
      { s: 'shopelf', t: 'Willkommen im Shop! Wir haben heute: nichts. Weil zu.' },
      { s: 'player', t: {
        david: 'Warum zu? Es ist Heiligabend, da ist die Nachfrage maximal.',
        marian: 'Zu? Ist der Vendor despawnt?',
        julia: 'Okay. *legt sich vor den Tresen*',
        default: 'Warum zu?',
      } },
      { s: 'shopelf', t: 'Timo steht seit 14 Minuten vorm Tresen und fragt, ob „Lebensdieb“ ein Item oder eine Beleidigung ist.' },
      { s: 'shopelf', t: 'Beantworte ihm seine Fragen, dann geht er vielleicht. Vielleicht.' },
      { setze: 'shop_gesprochen' },
      { quest: 'q0', schritt: 1 },
    ],
    warten: [
      { s: 'shopelf', t: [
        'Timo ist noch da. Ich spür das.',
        'Man kann Timo nicht reporten. Er ist ein Naturereignis.',
        'Er hat gerade gefragt, ob der Shop auch Döner hat.',
      ] },
    ],
    belohnung: [
      { s: 'shopelf', t: 'Du hast Timo zum Gehen gebracht?! Legendär. Hier, geht aufs Haus:' },
      { gib: 'ward' },
      { setze: 'ward_erhalten' },
      { quest: 'q0', schritt: 3 },
      { s: 'shopelf', t: 'Ein Kontrollwächter. Der Türsteher-Minion am Tor lässt niemanden ohne Vision raus. „Vision wins games“, sagt er. Ständig.' },
    ],
    danach: [
      { s: 'shopelf', t: [
        'Frohe Weihnachten! Wir haben jetzt wieder offen. Wir haben aber nichts.',
        'Psst. Der Schneemann da hinten sieht alles.',
        'Wenn du den Grinch-Baron siehst: Er schuldet mir noch 3000 Gold.',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  TIMO – das LoL-Quiz (Quest 0)
  // ------------------------------------------------------------------
  timo: {
    start: [
      { wennFlag: 'timo_quiz_fertig', go: 'danach' },
      { wennNichtFlag: 'shop_gesprochen', go: 'vorher' },
      { s: 'timo', t: 'Ey {player}! Gut, dass du da bist. Ich hab nur gaaanz kurz ein paar Fragen.' },
      { s: 'player', t: {
        david: 'Wie viele genau? Ich brauche eine obere Schranke.',
        marian: 'Okay, aber schnell, gleich ist Pull.',
        julia: '*legt sich hin* Frag ruhig. Ich hör zu. zzz',
        patze: 'Mach schnell, meine Welle crasht gleich.',
      } },
      { s: 'timo', t: 'Okay. Frage 1.', go: 'f1' },
    ],
    vorher: [
      { s: 'timo', t: [
        'Weißt du, ob der Shop offen hat? Ich steh hier nur so.',
        'Wofür ist eigentlich der Brunnen? Zum Trinken?',
        'Was heißt „Recall“? Zurückrufen? Wen ruft man da an?',
      ] },
    ],

    f1: [
      { s: 'timo', t: 'Was bedeutet „ff15“?', wahl: [
        { t: 'Frohes Fest, 15 Geschenke.', go: 'f1_a' },
        { t: 'Ab Minute 15 kann man aufgeben.', go: 'f1_ok' },
        { t: 'Final Fantasy 15.', go: 'f1_b' },
      ] },
    ],
    f1_a: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'Oh, wie schön! Das hätte ich jetzt auch gesagt. ... Moment, ist das richtig?' },
      { s: 'erzaehler', t: 'Es ist nicht richtig.', go: 'f1' },
    ],
    f1_b: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'DAS hab ich auch gedacht! Und dann hat Patze mich im Voice angeschrien.', go: 'f1' },
    ],
    f1_ok: [
      { s: 'timo', t: 'Aaah. Aufgeben. Ab Minute 15. Und ... vorher?' },
      { s: 'player', t: { default: 'Vorher nicht, Timo.', julia: 'zzz ... vorher nicht ... zzz' } },
      { s: 'timo', t: 'Krass. Okay, Frage 2.', go: 'f2' },
    ],

    f2: [
      { s: 'timo', t: 'Wenn der Jungler zu mir auf die Lane kommt, um mir zu helfen – wie nennt man das?', wahl: [
        { t: 'Besuch.', go: 'f2_a' },
        { t: 'Hausfriedensbruch.', go: 'f2_b' },
        { t: 'Ein Gank.', go: 'f2_ok' },
      ] },
    ],
    f2_a: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'Ich biete ihm immer Kaffee an. Er nimmt nie welchen. Er sagt, er hat Decaf dabei.', go: 'f2' },
    ],
    f2_b: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'So nennt Patze das, wenn David zum dritten Mal top kommt. Aber die wohnen ja auch nebeneinander.', go: 'f2' },
    ],
    f2_ok: [
      { s: 'timo', t: 'Gank! Wie „Gans“, nur mit k! Voll weihnachtlich. Frage 3.', go: 'f3' },
    ],

    f3: [
      { s: 'timo', t: 'Was ist ein „Kontrollwächter“?', wahl: [
        { t: 'Ein Control Ward. Haben wir dir 20x erklärt.', go: 'f3_ok' },
        { t: 'Ein Security-Typ vom Weihnachtsmarkt.', go: 'f3_a' },
        { t: 'Keine Ahnung, ehrlich.', go: 'f3_b' },
      ] },
    ],
    f3_a: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'Ach so! Der mit der Mütze? ... Nee, oder?', go: 'f3' },
    ],
    f3_b: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'ENDLICH jemand auf meinem Niveau! ... Ich frag dich trotzdem nochmal.', go: 'f3' },
    ],
    f3_ok: [
      { s: 'timo', t: 'Ein Control Ward! Dann jetzt 21 Mal erklärt. Ich zähl mit.' },
      { s: 'timo', t: 'Okay, und nochmal gaaanz kurz zu Frage 1 ...', wahl: [
        { t: 'NEIN.', go: 'quiz_ende' },
        { t: 'ff15 heißt AUFGEBEN, Timo.', go: 'quiz_ende' },
      ] },
    ],
    quiz_ende: [
      { s: 'timo', t: 'Okay, okay! Ich geh ja schon. Ich stell mich woanders hin. Vors Tor oder so.' },
      { setze: 'timo_quiz_fertig' },
      { quest: 'q0', schritt: 2 },
      { s: 'erzaehler', t: 'Timo zieht ab. In der Ferne fragt er einen Baum, was „Prio“ heißt.' },
    ],

    // Timo liest Item-Namen auf Deutsch vor (Wutköder!)
    danach: [
      { s: 'timo', t: [
        '„Klinge des gestürzten Weihnachtsmanns“. Klingt teuer. Brauch ich das?',
        '„Unendlichkeitskante“ ... ist das eine Kante? Kann man da runterfallen?',
        'Was macht nochmal Smite? ... Nein, sag nichts, ich google das. ... Was macht Smite?',
        'Warum heißt das Toplane, wenn man nach rechts läuft?',
        '„Lebensdieb“. Finde ich, sollte man reporten können.',
        'Ist der Nexus eigentlich wichtig? Also so richtig?',
        '„Blutdürster“. Klingt wie Marians WoW-Gilde.',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  NELE & TILDA (Marians Frau und Tochter)
  // ------------------------------------------------------------------
  nele: {
    start: [
      { wennFigur: 'marian', go: 'marian' },
      { wennFlag: 'nele_gesprochen', go: 'nochmal' },
      { s: 'nele', t: 'Oh, hi {player}! Hast du Marian gesehen? Er wollte nur kurz „die Weekly machen“. Das war um 18 Uhr.' },
      { s: 'tilda', t: 'Ba-ron! Ba-ron!' },
      { s: 'nele', t: 'Ihr erstes Wort war übrigens „gg“. Marian war sehr stolz. Ich weniger.' },
      { s: 'player', t: {
        david: 'Statistisch gesehen ist „gg“ ein sehr solides erstes Wort.',
        julia: 'Darf ich mich zu Tilda legen? Wir schlafen beide gern.',
        patze: 'Ich hätt ihr „Splitpush“ beigebracht.',
        default: 'Respekt, Tilda.',
      } },
      { s: 'tilda', t: 'Pull!' },
      { s: 'nele', t: '... Das hat sie definitiv von ihm.' },
      { setze: 'nele_gesprochen' },
    ],
    marian: [
      { s: 'nele', t: 'Marian. Du hast gesagt, du bist „nur kurz AFK“.' },
      { s: 'player', t: 'Schatz, das ist quasi ein World-First. Der Nexus ist weg! Ich rette Weihnachten!' },
      { s: 'nele', t: 'Dann nimm wenigstens eine Mütze mit. Und bring Glühwein mit, wenn du schon rausgehst.' },
      { s: 'tilda', t: 'Bloodlust!' },
      { s: 'nele', t: '... Das hat sie von dir. Wir reden später darüber.' },
    ],
    nochmal: [
      { s: 'nele', t: [
        'Wenn du Marian siehst: Die Weekly läuft nicht weg. Weihnachten schon.',
        'Tilda hat heute schon zwei Control Wards gegessen. Die waren aus Lebkuchen. Hoffe ich.',
        'Ich hab Marian einmal gefragt, was ein Nexus ist. Er hat 40 Minuten über WoW geredet.',
      ] },
      { s: 'tilda', t: ['gg!', 'Ba-ron!', 'ff!', 'Wääärd!'] },
    ],
  },

  // ------------------------------------------------------------------
  //  TÜRSTEHER-MINION am Tor der Basis
  // ------------------------------------------------------------------
  tuersteher: {
    start: [
      { wennFlag: 'tor_basis_offen', go: 'offen' },
      { wennItem: 'ward', go: 'mitWard' },
      { s: 'tuersteher', t: 'HALT. Hier geht\'s zum Fluss. Ohne Ward kommt hier keiner durch.' },
      { s: 'tuersteher', t: 'Vision wins games. Das ist kein Spruch. Das ist Gesetz.' },
      { s: 'player', t: {
        david: 'Rein statistisch sterben Leute ohne Ward öfter. Fair.',
        marian: 'Kann ich nicht einfach mit Bloodlust durch?',
        julia: 'Kannst du mich nicht einfach durchtragen?',
        patze: 'Ich brauch keine Vision. Ich bin top. Da ist nie jemand.',
      } },
      { s: 'tuersteher', t: { default: 'Nein.', patze: 'Genau deshalb wirst du ständig gegankt.' } },
    ],
    mitWard: [
      { s: 'tuersteher', t: 'Ist das ... ein Kontrollwächter? Endlich mal jemand mit Vision!' },
      { nimm: 'ward' },
      { s: 'erzaehler', t: 'Du platzierst den Ward. Der Türsteher-Minion wischt sich eine Träne weg.' },
      { setze: 'tor_basis_offen' },
      { quest: 'q0', fertig: true },
      { quest: 'q1', schritt: 0 },
      { s: 'tuersteher', t: 'Das Tor ist offen. Auf der Toplane steht seit 40 Minuten einer und splitpusht. Nimm ihn mit. Bitte.' },
    ],
    offen: [
      { s: 'tuersteher', t: [
        'Vision wins games.',
        'Ich hab heute schon drei Leute ohne Ward weggeschickt. Alle Supports.',
        'Frohe Weihnachten. Platzier mal nen Ward.',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  TOPLANE
  // ------------------------------------------------------------------
  toplane_ankunft: {
    start: [
      { s: 'erzaehler', t: 'TOPLANE. Kalt. Einsam. Irgendwo weiter rechts splitpusht jemand.' },
      { s: 'player', t: { default: 'Patze? PATZE?!', patze: 'Moment. Da hinten steh ... ich? Was?' } },
    ],
  },

  chatlog_lesen: {
    start: [
      { s: 'erzaehler', t: 'Du findest einen ausgedruckten Chat-Log. Wer druckt bitte Chat-Logs aus?!' },
      { s: 'erzaehler', t: '[All] Grinch-Baron: lol ich hab eure Türme eingefroren. Die GLOCKE läutet nie als Erste!' },
      { s: 'erzaehler', t: '[All] Grinch-Baron: Und der STERN leuchtet immer DIREKT vor der KUGEL. Viel Glück, ihr Eisen-Spieler.' },
      { s: 'erzaehler', t: '[Team] Timo: was ist ein turm' },
      { s: 'player', t: {
        david: 'Zwei Bedingungen, drei Türme. Eindeutig lösbar. Herrlich.',
        marian: 'Das ist wie die Mechanik beim dritten Boss ... egal, ich les nochmal.',
        julia: 'Zu viel Text. *legt sich hin*',
        patze: 'Der Baron flamet im All-Chat? Respekt eigentlich.',
      } },
      { s: 'erzaehler', t: '(Den Chat-Log kannst du jederzeit im Inventar [I] nochmal lesen.)' },
    ],
  },

  timo_top: {
    start: [
      { wennFlag: 'tuerme_geloest', go: 'danach' },
      { wennFlag: 'chatlog_gefunden', go: 'mitlog' },
      { s: 'timo', t: 'Die Türme hier sind eingefroren. Ist das schlimm? Sind Türme wichtig?' },
      { s: 'player', t: { default: 'Ja, Timo. Türme sind wichtig.', julia: 'zzz ... ja ... wichtig ... zzz' } },
      { s: 'timo', t: 'Da hinten auf der Holzplattform lag so ein Zettel. Hab ihn nicht gelesen. Lesen ist anstrengend.' },
    ],
    mitlog: [
      { s: 'timo', t: [
        'Muss man die Türme in einer bestimmten Reihenfolge anmachen? ... Steht das auf dem Zettel?',
        'Was heißt „DIREKT davor“? Wie direkt ist direkt?',
        'Kannst du mir den Zettel vorlesen? Aber langsam.',
      ] },
    ],
    danach: [
      { s: 'timo', t: [
        'Die Türme leuchten! Warst du das? Wie?',
        'Was macht eigentlich ein Turm, wenn keiner hinguckt?',
      ] },
    ],
  },

  patze: {
    start: [
      { wennFlag: 'patze_ok', go: 'danach' },
      { wennFlag: 'tuerme_geloest', go: 'geloest' },
      { wennFlag: 'patze_gesprochen', go: 'warten' },
      { s: 'patze', t: {
        default: 'Was? Ich bin beschäftigt. Splitpush.',
        patze: 'Bip. Bop. Splitpush. Ich bin Patze (Bot). Ich spiele genau wie du. Also allein.',
      } },
      { s: 'player', t: {
        david: 'Patze, ich bin\'s. Dein Nachbar. Ich hör dich durch die Wand flamen. Komm mit.',
        marian: 'Patze! Wir brauchen dich im Raid. Ähm. Im Fight. Bloodlust on pull!',
        julia: '*hängt sich an Patze* Trag mich zum Baron. Danke. zzz',
        patze: 'Ich hab mich selbst gefunden. Und ich bin ehrlich gesagt ziemlich nervig.',
      } },
      { s: 'patze', t: {
        default: 'Nexus weg? Egal, ich hab Prio. Aber der Grinch hat die Türme eingefroren. Wenn die Türme Eis sind, kann ich nicht pushen.',
        patze: 'Nexus: irrelevant. Türme: eingefroren. Pushen: unmöglich. Bip.',
      } },
      { s: 'patze', t: {
        default: 'Die müssen in einer bestimmten Reihenfolge wieder an. Hab nicht zugehört, ich war im WoW-Discord.',
        patze: 'Reihenfolge: unbekannt. Ich war im WoW-Discord. Genau wie du.',
      } },
      { setze: 'patze_gesprochen' },
      { quest: 'q1', schritt: 1 },
    ],
    warten: [
      { s: 'patze', t: {
        default: [
          'Noch nicht fertig? Ich farm hier solange.',
          'Ich wär ja mitgekommen, aber ... nein.',
          'Wer hat eigentlich Drache gecallt? Niemand? Typisch.',
          'Tipp: Der Baron labert im All-Chat. Vielleicht steht da was.',
        ],
        patze: ['Bip. Warte. Bop.', 'Autopilot aktiv. Wie in Ranked.'],
      } },
    ],
    geloest: [
      { s: 'patze', t: {
        default: 'Die Türme tauen! Okay, okay. Ich komm mit.',
        patze: 'Türme: aufgetaut. Ich komme mit. Widerwillig. Wie immer.',
      } },
      { s: 'patze', t: 'Hier, nimm meine Teleport-Rune. Ich hab eh Flash auf D. Ich TP dann zum Baron. Nur noch eine Welle.' },
      { gib: 'tprune' },
      { setze: 'patze_ok' },
      { quest: 'q1', fertig: true },
      { quest: 'q2', schritt: 0 },
      { s: 'erzaehler', t: 'Das Inhibitor-Tor hinter Patze öffnet sich. Dahinter: der Jungle. Patze pusht weiter. Natürlich.' },
    ],
    danach: [
      { s: 'patze', t: [
        'Nur noch eine Welle, ich schwör.',
        'Geh schon mal vor, ich bin gleich da. (Er ist nicht gleich da.)',
        'Ich TP, sobald ... ach, Cooldown.',
      ] },
    ],
  },

  tuerme_richtig: {
    start: [
      { s: 'erzaehler', t: '*KLING* Alle drei Türme leuchten! Das Eis schmilzt.' },
      { s: 'player', t: {
        david: 'Eindeutige Lösung. War ja klar.',
        marian: 'Mechanik gecleart! Next Boss!',
        julia: 'Hab ich das gemacht? Ich war kurz weg.',
        patze: 'Easy. Jetzt kann ich wieder pushen. Also der Bot. Also ich.',
      } },
      { quest: 'q1', schritt: 2 },
    ],
  },

  tuerme_falsch: {
    start: [
      { zaehle: 'turmFehler' },
      { s: 'erzaehler', t: '*KNACK* Alle Türme frieren wieder ein.' },
      { s: 'grinchbaron', t: [
        'lol. Eisen 4 confirmed.',
        'Falsche Reihenfolge. Hast du den Chat überhaupt gelesen?',
        'Report {player}: Turm-Inting.',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  JUNGLE (Quest q2 „Jungle Diff“)
  // ------------------------------------------------------------------
  jungle_ankunft: {
    start: [
      { s: 'erzaehler', t: 'Der JUNGLE. Dunkel, kalt, und irgendwo schnarcht ein Mathestudent.' },
      { s: 'player', t: {
        david: 'Mein Revier. Normalerweise. Heute riecht es nach Counterjungle.',
        marian: 'Okay, das ist eindeutig ein Dungeon. Wo ist der Trash-Pull?',
        julia: 'Hier ist es schön dunkel. Perfekt für ein Nickerchen.',
        patze: 'Ich war noch nie im Jungle. Ich bin top. Da ist es hell.',
      } },
    ],
  },

  david: {
    start: [
      { wennFlag: 'david_ok', go: 'danach' },
      { wennItem: 'knoedel', go: 'knoedel' },
      { wennFlag: 'route_geloest', go: 'kochen' },
      { wennFlag: 'david_gesprochen', go: 'warten' },
      { s: 'erzaehler', t: 'Vor dem Lagerfeuer liegt jemand bäuchlings im Schnee.' },
      { s: 'david', t: {
        default: '*stöhnt* ... {player}? Ich wurde gecounterjungled. Der Grinch hat meine Buffs geklaut. UND mein Frühstück.',
        david: 'Bip. Bop. Unterzucker. Ich bin David (Bot). Ich wurde gecounterjungled. Wie du.',
      } },
      { s: 'player', t: {
        david: 'Ich liege da. Und ich stehe hier. Statistisch extrem unwahrscheinlich.',
        marian: 'David! Steh auf, wir brauchen dich im Raid! ... Im Jungle! Egal!',
        julia: '*legt sich daneben* Endlich mal jemand, der mich versteht.',
        patze: 'Durch die Wand hör ich dich sonst immer. Heute bist du so leise.',
      } },
      { s: 'david', t: 'Ich kann nicht clearen. Unterzucker. Aber ich hab die optimale Route berechnet. Hier.' },
      { gib: 'notiz' },
      { s: 'david', t: 'EXAKT 100 XP aus GENAU 3 Camps. Mehr ist ineffizient, weniger ist Feeden. Und du fängst mit einem Buff an. Das ist nicht verhandelbar.' },
      { s: 'david', t: 'Die XP stehen über den Camps. Es gibt genau eine Lösung. Ich hab es bewiesen. Auf einer Serviette.' },
      { setze: 'david_gesprochen' },
      { quest: 'q2', schritt: 1 },
    ],
    warten: [
      { s: 'david', t: [
        'Das ist reine Addition. Du schaffst das.',
        'Wenn du jetzt einen Full-Clear machst, weine ich.',
        'Buffs sind die zwei Golems. Rot und Blau. Nur so als Tipp.',
        'Ich würde ja helfen, aber ich bin gerade sehr horizontal.',
      ] },
    ],
    kochen: [
      { s: 'david', t: 'Route gecleart. Jungle Diff. Aber ich hab immer noch Hunger.' },
      { s: 'david', t: 'Ich brauche Marillenknödel. Wintermarille, Topfenteig und Butterbrösel. Gekocht hier am Lagerfeuer.' },
      { s: 'david', t: 'Die Marille wächst oben auf dem Baum. Für die Brösel frag Timo. Der hat immer irgendwas Komisches in der Tasche.' },
    ],
    knoedel: [
      { s: 'david', t: '*schnuppert* ... Sind das ... MARILLENKNÖDEL?!' },
      { nimm: 'knoedel' },
      { s: 'erzaehler', t: 'David isst drei Knödel in vier Sekunden. Ein neuer Weltrekord. Inoffiziell.' },
      { s: 'david', t: {
        default: 'Okay. Ich bin wieder da. Jungle Diff incoming. Hier, nimm mein Smite, ich hab noch eins.',
        david: 'Systeme wieder online. Bip. Nimm mein Smite. Ich bin ja eh du.',
      } },
      { gib: 'smite' },
      { setze: 'david_ok' },
      { quest: 'q2', fertig: true },
      { quest: 'q3', schritt: 0 },
      { s: 'erzaehler', t: 'David holt sich einen Decaaaaaff. Er wirkt nicht. Hinten öffnet sich ein Inhibitor-Tor.' },
      { s: 'david', t: 'Auf der Botlane ist es verdächtig ruhig. Nimm meinen Decaf mit. Für Julia. Der weckt Tote.' },
      { gib: 'decaf' },
      { setze: 'decaf_erhalten' },
      { s: 'david', t: 'Geh schon mal vor. Ich ganke dann von hinten. Mit perfektem Timing.' },
    ],
    danach: [
      // Sicherheitsnetz für alte Spielstände: Decaf nachreichen
      { wennNichtFlag: 'decaf_erhalten', gib: 'decaf', setze: 'decaf_erhalten', s: 'david', t: 'Ach, fast vergessen: Nimm meinen Decaf. Für Julia.' },
      { s: 'david', t: [
        'Ich ganke gleich. Ich berechne nur noch den optimalen Winkel.',
        'Die Knödel waren 10/10. Die Route auch.',
        'Patze hat angerufen. Er kommt gleich. Er kommt nie gleich.',
        'Decaaaaaff?',
      ] },
    ],
  },

  route_richtig: {
    start: [
      { s: 'erzaehler', t: '*DING* LEVEL 3! Exakt 100 XP. Kein einziger XP-Punkt verschwendet.' },
      { s: 'david', t: '*ruft von weitem* JUNGLE DIFF! Ich hab doch gesagt, es gibt genau eine Lösung!' },
      { s: 'erzaehler', t: 'Die Krampus-Kröte droppt: Topfenteig. Jungle-Logik.' },
      { gib: 'topfenteig' },
      { s: 'david', t: '*ruft* Und jetzt MARILLENKNÖDEL! Marille, Topfenteig, Butterbrösel! Ans Lagerfeuer!' },
      { quest: 'q2', schritt: 2 },
    ],
  },
  route_start: {
    start: [
      { zaehle: 'routeFehler' },
      { s: 'erzaehler', t: 'Du hast ohne Buff angefangen. Die Camps respawnen beleidigt.' },
      { s: 'david', t: '*ruft von weitem* OHNE BUFF?! Das ist kein Jungle-Pfad, das ist ein Hilfeschrei!' },
    ],
  },
  route_zuviel: {
    start: [
      { zaehle: 'routeFehler' },
      { s: 'erzaehler', t: 'Über 100 XP. Viel zu lange gefarmt. Alle Lanes sind inzwischen tot. Die Camps respawnen.' },
      { s: 'david', t: '*ruft* Das ist ineffizient! Ich spüre jeden verschwendeten XP-Punkt in meinen Knochen!' },
    ],
  },
  route_zuwenig: {
    start: [
      { zaehle: 'routeFehler' },
      { s: 'erzaehler', t: 'Drei Camps, aber keine 100 XP. Underleveled. Die Camps respawnen.' },
      { s: 'david', t: '*ruft* Rechne nochmal nach! Drei Zahlen, Summe 100. Das ist Grundschule!' },
    ],
  },

  knoedel_gekocht: {
    start: [
      { s: 'erzaehler', t: 'Du kochst. Es dampft. Es duftet nach Omas Küche und ein bisschen nach Jungle.' },
      { s: 'player', t: {
        david: 'Ich könnte weinen. Das ist das stärkste Item im ganzen Spiel.',
        marian: 'Crafting-Skill gelevelt! ... Gibt es hier Crafting-Skills?',
        julia: 'Die riechen so gut. Ich leg mich nur kurz daneben ...',
        patze: 'Okay, das ist besser als Splitpushen. Knapp.',
      } },
      { quest: 'q2', schritt: 3 },
    ],
  },

  timo_jungle: {
    start: [
      { wennFlag: 'broesel_erhalten', go: 'danach' },
      { wennFlag: 'timo_jungle_gesprochen', go: 'handel' },
      { s: 'timo', t: 'Hier ist es so dunkel. Ist das der Jungle? Wo sind hier die Lanes?' },
      { s: 'player', t: { default: 'Im Jungle gibt es keine Lanes, Timo.', julia: 'zzz ... keine Lanes ... zzz' } },
      { s: 'timo', t: 'Krass. Ich hab übrigens Butterbrösel dabei. Für Notfälle. Was ist eigentlich ein Notfall?' },
      { setze: 'timo_jungle_gesprochen' },
      { go: 'handel' },
    ],
    handel: [
      { s: 'timo', t: 'Ich geb dir meine Brösel, wenn du mir EINMAL erklärst, was Smite macht.', wahl: [
        { t: 'Smite ist ein Tanzstil.', go: 'falsch' },
        { t: 'Ich hab\'s dir 20x erklärt, Timo.', go: 'genervt' },
        { t: 'Viel Schaden an Monstern. Für Buffs, Drache, Baron.', go: 'richtig' },
      ] },
    ],
    falsch: [
      { zaehle: 'falscheAntworten' },
      { s: 'timo', t: 'Wusste ich\'s! Ein Tanzstil! ... Nee, warte. Dann würde David ja tanzen. David tanzt nicht.', go: 'handel' },
    ],
    genervt: [
      { s: 'timo', t: 'Und? Dann erklär\'s halt ein 21. Mal. Ich hab Zeit. Ich hab IMMER Zeit.', go: 'handel' },
    ],
    richtig: [
      { s: 'timo', t: 'Ahhh. Schaden an Monstern. Und warum heißt das dann nicht einfach „Monster-Schaden“?' },
      { s: 'player', t: { default: '...', david: 'Timo. Ich bin Jungler. Bitte geh.', julia: 'zzz' } },
      { s: 'timo', t: 'Okay, okay. Hier, die Brösel. Ich frag dich morgen nochmal.' },
      { gib: 'broesel' },
      { setze: 'broesel_erhalten' },
    ],
    danach: [
      { s: 'timo', t: [
        'Was ist eigentlich ein Buff? Ist das wie ein Bus?',
        'Die Wölfe haben Mützen. Sind das Weihnachtswölfe?',
        'Warum heißt die Kröte Krampus? Ist sie böse? Sie guckt so lieb.',
        'Ich hab gerade „Smite“ gegoogelt. Da kam was über Götter. Stimmt das?',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  BOTLANE (Quest q3 „AFK im Bot“)
  // ------------------------------------------------------------------
  botlane_ankunft: {
    start: [
      { s: 'erzaehler', t: 'Die BOTLANE. Mittendrin liegt jemand. Weiter hinten brüllt jemand Raid-Ansagen ins Leere.' },
      { s: 'player', t: {
        david: 'Wie erwartet: Bot ist komplett AFK. Statistisch der Normalzustand.',
        marian: 'Das ... bin ja ich da hinten? Und ich klinge sehr kompetent.',
        julia: 'Da liegt ... ich? Ich seh gemütlich aus.',
        patze: 'Botlane. Hier spielen die, die zu zweit sein müssen. Schwach.',
      } },
    ],
  },

  julia: {
    start: [
      { wennFlag: 'julia_wach', go: 'danach' },
      { wennItem: 'kaffee', go: 'kaffee' },
      { wennFlag: 'julia_gesprochen', go: 'schlaeft' },
      { s: 'erzaehler', t: 'Julia liegt mitten auf der Lane. Sie hat nichts gesagt. Sie hat sich einfach hingelegt.' },
      { s: 'player', t: {
        david: 'Julia? JULIA. Der Nexus ist weg. Rein rechnerisch wäre jetzt ein guter Zeitpunkt aufzuwachen.',
        marian: 'Julia, wir sind mitten im Pull! ... Okay, wir waren mitten im Pull.',
        julia: 'Bin ... ich das? Ich seh friedlich aus. Ich will mich nicht stören.',
        patze: 'Ey. Aufstehen. Ich komm extra aus der Toplane hier runter.',
      } },
      { s: 'julia', t: {
        default: 'zzz ... nur noch ... fünf Minuten ... Kaffee ... zzz',
        julia: 'Bip ... Schlafmodus ... aktiviert ... Kaffee ... zzz',
      } },
      { setze: 'julia_gesprochen' },
      { wennItem: 'decaf', go: 'decaf' },
      { quest: 'q3', schritt: 1 },
    ],
    decaf: [
      { s: 'erzaehler', t: 'Du hältst Julia Davids Decaaaaaff unter die Nase.' },
      { s: 'julia', t: 'zzz ... das ... ist ... Decaf ... zzz' },
      { s: 'erzaehler', t: 'Selbst im Tiefschlaf erkennt sie Decaf. Respekt.' },
      { s: 'player', t: {
        david: 'Aber ... er wirkt doch sofort! ... Okay. Marian hat sicher echten Kaffee in seiner Raid-Tasche.',
        marian: 'Okay, echter Kaffee muss her. Mein Bot-Ich da hinten hat bestimmt Bohnen in der Raid-Tasche.',
        default: 'Okay. Es muss echter Kaffee her. Marian hat sicher was in seiner Raid-Tasche.',
      } },
      { quest: 'q3', schritt: 1 },
    ],
    schlaeft: [
      { s: 'julia', t: ['zzz ... Kaffee ... zzz', 'zzz ... *schmatzt* ... attach ... zzz', 'zzz ... nicht ... feeden ... zzz', 'zzz ... ff ... zzz'] },
    ],
    kaffee: [
      { s: 'erzaehler', t: 'Du hältst Julia einen echten, heißen Kaffee unter die Nase.' },
      { s: 'julia', t: '... *schnupper* ... ist das ... ECHTER Kaffee?!' },
      { nimm: 'kaffee' },
      { s: 'erzaehler', t: 'Julia trinkt den Kaffee in einem Zug. Sie steht auf. Ihre Augen sind sehr, sehr offen.' },
      { s: 'julia', t: {
        default: 'Ich bin wach! Ich war die ganze Zeit wach. Ich hab nur kurz die Augen ausgeruht. Seit dem Pull.',
        julia: 'Bip! Bot-Julia online! Ich war nie weg! Ich hab nur ... gebufft!',
      } },
      { s: 'player', t: {
        david: 'Der Kaffee war übrigens aus meinem Becher. Ein Decaf-Becher. Das ist fast dasselbe.',
        marian: 'Julia ist wach, alle sind da: Das ist ein Wipe-Recovery!',
        julia: 'Ich hab mich selbst geweckt. Das ist emotional sehr komplex.',
        patze: 'Gut. Jetzt sind wir zu fünft. Ich geh trotzdem top.',
      } },
      { s: 'julia', t: 'Okay, ich komm mit. Ich attache mich einfach an euch. Ihr lauft, ich chille.' },
      { s: 'marian', t: { default: '*ruft* Alle da?! Dann: BLOODLUST ON PULL! Ab zur Grube!', marian: '*ruft* Bip! Alle da! Bloodlust! Auch ich, als Bot!' } },
      { setze: 'julia_wach' },
      { quest: 'q3', fertig: true },
      { quest: 'q9', schritt: 0 },
      { s: 'erzaehler', t: 'Das Inhibitor-Tor zur Baron-Grube öffnet sich. Irgendwo hinter euch ruft Patze: „Bin gleich da!“' },
    ],
    danach: [
      { s: 'julia', t: ['Ich bin so wach. Ich sehe Farben.', 'Ich attache mich gleich. Lauf schon mal.', 'Wenn das vorbei ist, schlaf ich drei Tage.'] },
    ],
  },

  marian: {
    start: [
      { wennFlag: 'julia_wach', go: 'danach' },
      { wennFlag: 'bohnen_erhalten', go: 'nach' },
      { wennFlag: 'marian_gesprochen', go: 'bohnen' },
      { s: 'marian', t: {
        default: 'WATCH YOUR FEET! ... Oh, hi {player}. Ich bin im Raid. Also ... hier. Allein. Ich glaub, ich hab mich verlaufen.',
        marian: 'Bip. WATCH YOUR FEET. Ich bin Marian (Bot). Ich raide hier allein. Wie du jeden Dienstag.',
      } },
      { s: 'marian', t: 'Du bist durch die Swirlies gekommen? Ohne Bloodlust? Respekt. Das schafft mein Raid nicht.' },
      { s: 'player', t: {
        david: 'Ich bin den Swirlies nach einem optimalen Muster ausgewichen.',
        marian: 'Ich bin durch meine eigenen Swirlies gelaufen. Das tat weh, emotional.',
        julia: 'Ich bin einfach drübergelaufen. Ich glaub, ich hab geschlafen.',
        patze: 'Ich hab gedasht. Wie immer. Weg vom Problem.',
      } },
      { setze: 'marian_gesprochen' },
      { go: 'bohnen' },
    ],
    ohneJulia: [
      { s: 'marian', t: 'Was ist eigentlich mit Julia? Die liegt da vorne seit dem Pull. Ich dachte, das ist eine Mechanik.' },
    ],
    bohnen: [
      { wennNichtFlag: 'julia_gesprochen', go: 'ohneJulia' },
      { s: 'marian', t: 'Julia braucht Kaffee? Klar, Kaffeebohnen sind Pflicht-Consumable für jeden Raid. Hier.' },
      { gib: 'kaffeebohnen' },
      { setze: ['bohnen_erhalten', 'swirlies_aus'] },
      { quest: 'q3', schritt: 2 },
      { s: 'marian', t: 'Ich mach die Swirlies kurz aus. Mechanik ist gecleart. Und Nele hat angerufen, ich soll Glühwein mitbringen.' },
    ],
    nach: [
      { s: 'marian', t: [
        'Brau den Kaffee am Lagerfeuer vorne. Davids Becher geht. Er darf es nur nie erfahren.',
        'Wenn Julia wach ist, sind wir komplett. Fast. Patze ist ja nie komplett da.',
        'In WoW hätten wir jetzt einen Wipe. Hier haben wir ... Julia.',
      ] },
    ],
    danach: [
      { s: 'marian', t: ['Bloodlust on pull! Wann ist Pull? Jetzt?', 'Ich hab Nele versprochen, um eins zu Hause zu sein. Das wird knapp.', 'Watch your feet. Immer. Überall.'] },
    ],
  },

  kaffee_gekocht: {
    start: [
      { s: 'erzaehler', t: 'Du mahlst die Raid-Bohnen mit einem Stein und brühst sie im Kessel auf. In Davids Decaf-Becher. Die Ironie dampft.' },
      { s: 'player', t: {
        david: 'Das ist ... mein Becher. Mit ... ECHTEM Kaffee. Ich fühle mich verraten. Von mir selbst.',
        marian: 'Consumable gecraftet! +10 % Wachheit!',
        julia: 'Ich rieche Kaffee. Ich bin plötzlich ein kleines bisschen wacher. Komisch.',
        patze: 'Kaffee für Julia. Ich trink meinen schwarz. Wie mein Score.',
      } },
      { quest: 'q3', schritt: 3 },
    ],
  },

  timo_bot: {
    start: [
      { s: 'timo', t: [
        'Ist das hier die Botlane? Sind hier Bots? Bist du ein Bot?',
        'Was heißt ADC? Attack Damage ... Carrot?',
        'Da liegt Julia. Soll ich sie auch was fragen? ... Sie antwortet nicht.',
        'Was ist ein Swirly? Ist das ein Getränk?',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  BARON-GRUBE (Platzhalter für den Endboss)
  // ------------------------------------------------------------------
  grube_ankunft: {
    start: [
      { s: 'erzaehler', t: 'Die BARON-GRUBE. Es riecht nach Glühwein und Schwefel.' },
      { quest: 'q9', schritt: 1 },
    ],
  },

  boss: {
    start: [
      { wennFlag: 'boss_gesprochen', go: 'nochmal' },
      { s: 'grinchbaron', t: 'HO HO HO ... äh. Ich meine: GRRRAAAH! Ich bin der GRINCH-BARON!' },
      { s: 'grinchbaron', t: 'Euren Nexus hab ich. Passt perfekt in meine Grube. Zwischen die geklauten Geschenke und die Socken.' },
      { s: 'player', t: {
        david: 'Gib den Nexus zurück, oder ich rechne dir vor, wie schlecht deine Chancen stehen.',
        marian: 'Okay alle: Watch your feet, care with swirlies, Bloodlust on pull! ... Ich bin allein, oder?',
        julia: 'Ich bin wach! Ich bin wach! ... Ich bin so wach.',
        patze: 'Endlich. Ich hab dich die ganze Zeit gesucht. War nur ... beschäftigt.',
      } },
      { s: 'grinchbaron', t: 'Du willst mich alleine angreifen? Ohne Team? Das ist ja wie Solo-Queue.' },
      { setze: 'boss_gesprochen' },
      { go: 'auswahl' },
    ],
    nochmal: [
      { s: 'grinchbaron', t: ['Du schon wieder? Noch nicht genug?', 'Respawned? Süß.', 'Ah, mein Lieblings-Eisen-Spieler.'], go: 'auswahl' },
    ],
    auswahl: [
      { s: 'grinchbaron', t: 'Na? Was willst du tun?', wahl: [
        { t: 'Kämpfen. Für den Nexus!', go: 'kampf' },
        { t: '/ff', go: 'ff' },
      ] },
    ],
    ff: [
      { zaehle: 'ffVersuche' },
      { s: 'grinchbaron', t: 'Abstimmung gescheitert (1/5). Selbst dein Team will weiterspielen. Rührend.', go: 'auswahl' },
    ],
    kampf: [
      { s: 'grinchbaron', t: 'HAHA! Dann tanz für mich! WATCH YOUR FEET!' },
      { s: 'erzaehler', t: 'PHASE 1: Überlebe! Pinke Swirlies am Boden → springen. Schatten am Boden → da fällt gleich ein Geschenk, weglaufen! Du hast 3 Herzen.' },
      { aktion: 'bosskampf' },
    ],
  },

  boss_tod: {
    start: [
      { s: 'erzaehler', t: [
        'Du bist gestorben. Grau. Alles grau.',
        'Tot. Marian im Voice: „Ich hab doch gesagt: WATCH YOUR FEET.“',
        'Gestorben an: Geschenk. Weihnachten kann grausam sein.',
      ] },
      { s: 'grinchbaron', t: ['gg ez.', 'Watch your feet, hat man dir doch gesagt.', 'Report {player}: Geschenk-Inting.', 'Ich hab nicht mal Hände und gewinne trotzdem.'] },
      { s: 'erzaehler', t: 'Respawn! Phase 1 startet neu. (Tipp: Springen weicht den Swirlies aus.)' },
    ],
  },

  boss_phase2: {
    start: [
      { s: 'grinchbaron', t: 'GRAAAH! Ihr habt meine Swirlies überlebt?! Und wer hat mir die ganze Zeit Schaden gemacht? Ich seh doch niemanden!' },
      { s: 'erzaehler', t: 'Aus dem Gebüsch hört man jemanden „Gank-Winkel: optimal“ flüstern. Der Grinch-Baron ist in Smite-Range!' },
      { s: 'player', t: {
        david: 'Endlich. Mein Moment. Für mich ist das Fenster doppelt so groß. Jungle Diff.',
        marian: 'Smite? Ist das sowas wie ein Execute? Ich drück einfach im richtigen Moment.',
        julia: 'Ich hab noch nie gesmitet. Ich bin Katze. Ich hänge nur.',
        patze: 'Ich nehm nie Smite mit. Aber heute schon. Davids.',
      } },
      { s: 'erzaehler', t: 'PHASE 2 – SMITE-DUELL: Drück [E], wenn der Marker im grünen Bereich ist. Drei Treffer. Er wird jedes Mal schneller!' },
    ],
  },

  boss_phase3: {
    start: [
      { setze: 'boss_team' },
      // Das Team gankt herein (Teleport-Effekt bei jedem, außer der eigenen Figur)
      { wennNichtFigur: 'david', effekt: 'teleport', bei: 'david' },
      { wennNichtFigur: 'marian', effekt: 'teleport', bei: 'marian' },
      { wennNichtFigur: 'julia', effekt: 'teleport', bei: 'julia' },
      { effekt: 'teleport', bei: 'timo' },
      { s: 'erzaehler', t: '*SMITE!* Der Grinch-Baron wankt. Mit 1 HP startet er ... eine Kapitulations-Abstimmung!' },
      { s: 'grinchbaron', t: '/ff! Ich hab schon JA gedrückt! Ihr braucht 4 von 5 NEIN-Stimmen, sonst ... äh ... gewinn ich? Ich kenn die Regeln nicht.' },
      { s: 'erzaehler', t: {
        default: 'Plötzlich stehen deine Freunde hinter dir. Der Gank kommt. Mit perfektem Timing. Nur Patze fehlt.',
        patze: 'Plötzlich stehen deine Freunde hinter dir. Und du bist ausnahmsweise mal schon da. Historisch.',
      } },
      { s: 'erzaehler', t: 'PHASE 3 – ff-VOTE: Überzeug dein Team, mit NEIN zu stimmen!', go: 'david' },
    ],

    david: [
      { wennFigur: 'david', go: 'marian' },
      { s: 'david', t: 'Ich wäge noch ab. Die Datenlage ist uneindeutig. Überzeug mich.', wahl: [
        { t: 'Drück halt Ja, mir egal.', go: 'david_f' },
        { t: 'Statistisch gewinnt das Team mit dem Nexus.', go: 'david_ok' },
        { t: 'Danach gibt es Marillenknödel.', go: 'david_ok2' },
      ] },
    ],
    david_f: [{ zaehle: 'voteFehler' }, { s: 'david', t: 'Das ist kein Argument. Das ist Tilt.', go: 'david' }],
    david_ok: [{ s: 'david', t: 'Valides Argument. Ich stimme mit NEIN.', go: 'marian' }],
    david_ok2: [{ s: 'david', t: '... NEIN. Ich stimme sofort mit NEIN.', go: 'marian' }],

    marian: [
      { wennFigur: 'marian', go: 'julia' },
      { s: 'marian', t: 'Leute, ich seh einen Vote. Ist das ein Wipe? Callen wir den Wipe?', wahl: [
        { t: 'Kein Wipe! Bloodlust on pull!', go: 'marian_ok' },
        { t: 'Ja, wipen wir halt.', go: 'marian_f' },
        { t: 'Watch your feet!', go: 'marian_ok2' },
      ] },
    ],
    marian_f: [{ zaehle: 'voteFehler' }, { s: 'marian', t: 'Wipe?! ... Moment. Nele bringt mich um, wenn ich ohne Nexus heimkomme. Frag nochmal.', go: 'marian' }],
    marian_ok: [{ s: 'marian', t: 'BLOODLUST! Ich meine: NEIN zum ff! Und Bloodlust!', go: 'julia' }],
    marian_ok2: [{ s: 'marian', t: 'Ich watche meine Feet. Und meine Feet sagen NEIN.', go: 'julia' }],

    julia: [
      { wennFigur: 'julia', go: 'timo' },
      { s: 'julia', t: '*gähnt* ff klingt gut ... dann kann ich endlich schlafen ...', wahl: [
        { t: 'Ja, schlaf ruhig.', go: 'julia_f' },
        { t: 'Nach dem Sieg darfst du drei Tage schlafen.', go: 'julia_ok' },
        { t: 'Du hattest gerade echten Kaffee!', go: 'julia_ok2' },
      ] },
    ],
    julia_f: [{ zaehle: 'voteFehler' }, { s: 'julia', t: 'zzz ... *drückt im Schlaf auf JA* ... nein, warte, ich bin wach. Frag nochmal.', go: 'julia' }],
    julia_ok: [{ s: 'julia', t: 'Drei Tage? Deal. NEIN.', go: 'timo' }],
    julia_ok2: [{ s: 'julia', t: '... Stimmt. Ich bin SO wach. Ich kann Farben hören. NEIN!', go: 'timo' }],

    timo: [
      { s: 'timo', t: 'Moment. Was heißt nochmal „ff“?', wahl: [
        { t: 'Frohes Fest.', go: 'timo_f' },
        { t: 'Haben wir dir 21x erklärt.', go: 'timo_g' },
        { t: 'Aufgeben. Und wir geben NICHT auf, Timo.', go: 'timo_ok' },
      ] },
    ],
    timo_f: [{ zaehle: 'voteFehler' }, { s: 'timo', t: 'Oh, wie schön! Dann stimm ich mit JA! Frohes Fest! ... Moment, ff15 war doch was anderes. Frag nochmal.', go: 'timo' }],
    timo_g: [{ s: 'timo', t: 'Dann ist das jetzt das 22. Mal. Ich hab Zeit. Ich hab IMMER Zeit.', go: 'timo' }],
    timo_ok: [{ s: 'timo', t: 'Ahhh. AUFGEBEN. Nein! Ich stimme mit NEIN! ... War das richtig? NEIN!', go: 'ergebnis' }],

    ergebnis: [
      { s: 'erzaehler', t: 'ABSTIMMUNG GESCHEITERT (1/5).' },
      { s: 'grinchbaron', t: 'WAS?! Selbst TIMO stimmt mit Nein?! Das ... das ist unmöglich ...' },
      { s: 'grinchbaron', t: 'Mein Teamplay ... ist ... zu schlecht ... ich hätte ... mehr Wards kaufen sollen ...' },
      { s: 'erzaehler', t: 'Der Grinch-Baron sinkt in sich zusammen. Endlich. Der Nexus ist zum Greifen nah ...' },
      { s: 'erzaehler', t: '... Moment. Er bewegt sich noch. *KRRRACK* Der Baron reißt von innen auf. Lila Flammen schlagen heraus.' },
      { setze: 'felix_raus' },
      { effekt: 'lilaflamme', bei: 21 },
      { s: 'felix', t: 'Ihr dachtet wirklich, der BARON ist der Endboss?' },
      { s: 'felix', t: 'Ich bin FELIX. Ich bin Mid. Und Mid ist IMMER der Endboss.' },
      { s: 'player', t: {
        david: 'Felix?! Ich hab dich dreimal gegankt. Rein statistisch ... okay, nie. Ich war nie mid.',
        marian: 'Felix?! Das ist ... das ist ein Hidden Boss! Wir haben keine Taktik dafür!',
        julia: 'Felix? Du warst die ganze Zeit IM Baron? War es wenigstens gemütlich?',
        patze: 'Felix. Ich hab dich die ganze Zeit vermisst. Also nicht wirklich. Ich war top.',
      } },
      { s: 'felix', t: 'Der Grinch war nur mein Ward. Ich hab ihn gesteuert. Von Mid aus. Mit Q.' },
      { s: 'timo', t: 'Wer ist das? Ist das ein Champion? Ist das MID? Was ist Mid?' },
      { s: 'felix', t: 'Drei Mains. Mondsichel, dunkle Sphären, Eis. Und heute spiel ich ... ALLE GLEICHZEITIG.' },
      { s: 'erzaehler', t: 'GEHEIME PHASE – MID DIFF: Spring über die rollenden Sphären. Lauf vor der Mondsichel-Markierung weg. Wenn er sich einfriert und OOM ist: hinlaufen und [E]!' },
      { aktion: 'felixKampf' },
    ],
  },

  felix_tod: {
    start: [
      { s: 'felix', t: ['?', 'Mid diff.', 'gg ez. Nächstes Mal vielleicht mit Wards.', 'Report {player}: hat Mid unterschätzt.'] },
      { s: 'erzaehler', t: 'Respawn! Felix behält seinen Schaden – du kriegst deine Herzen zurück. (Tipp: Über Sphären springen, vor dem Mond weglaufen.)' },
    ],
  },

  felix_sieg: {
    start: [
      { effekt: 'glanz', bei: 19 },
      { s: 'erzaehler', t: 'Felix friert sich ein letztes Mal selbst ein. Diesmal aus Scham.' },
      { s: 'felix', t: '... okay. Okay. Das war kein Mid Diff. Das war Team Diff.' },
      { s: 'felix', t: 'Ich hab den Nexus übrigens nur ausgeliehen. Für Screenshots. Frohe Weihnachten.' },
      { setze: 'felix_besiegt' },
      { loesche: 'felix_kampf' },
      { aktion: 'bossSieg' },
      { s: 'erzaehler', t: 'Der Käfig springt auf. Der NEXUS schwebt frei!' },
      { wennNichtFigur: 'patze', effekt: 'teleport', bei: 'patze' },
      { wennNichtFigur: 'patze', s: 'patze', t: '*TP-Geräusch* BIN DA! Hab ich was verpasst? ... Felix?! ... Oh.' },
      { s: 'player', t: {
        david: 'Jungle Diff. Und Mathe Diff. Und Mid Diff, irgendwie.',
        marian: 'GG! Kein Wipe! Hidden Boss gelegt! Nele, ich komm heim!',
        julia: 'Kann ich jetzt schlafen? Drei Tage, war der Deal.',
        patze: 'Ich war die ganze Zeit hier. Also gedanklich. Also top.',
      } },
      { wennNichtFigur: 'david', s: 'david', t: 'Felix, ich komm nächstes Spiel mid. Versprochen. Statistisch wahrscheinlich nicht.' },
      { wennNichtFigur: 'marian', s: 'marian', t: 'GG WP! Ich muss heim, Nele wartet. Mit dem Glühwein, den ich vergessen hab.' },
      { wennNichtFigur: 'julia', s: 'julia', t: 'Ich leg mich jetzt hin. Direkt hier. Weckt mich an Silvester.' },
      { s: 'timo', t: 'Haben wir gewonnen? Was haben wir gewonnen? Ist Felix jetzt der Nexus?' },
      { s: 'felix', t: 'Nächstes Jahr bin ich wieder im Baron. Ihr werdet es nicht merken. Ihr wardet ja nie.' },
      { s: 'erzaehler', t: 'Der Nexus ist zurück. Die Kluft leuchtet. Irgendwo queued jemand für „nur noch eine Runde“.' },
      { effekt: 'konfetti', bei: 'spieler' },
      { s: 'erzaehler', t: 'FROHE WEIHNACHTEN!' },
      { quest: 'q9', fertig: true },
      { aktion: 'ende' },
    ],
  },

  felix_danach: {
    start: [
      { s: 'felix', t: ['?', 'Das war Team Diff. Nicht Mid Diff. Wichtig.', 'Ich hab mich dreimal selbst eingefroren. Das ist Strategie.', 'Nächstes Mal spiel ich nur eins von den dreien. Vielleicht.'] },
    ],
  },

  timo_grube: {
    start: [
      { s: 'timo', t: ['Haben wir gewonnen? Was haben wir gewonnen?', 'Ist der Nexus jetzt wieder da? Wofür war der nochmal?', 'Frohes Fest! Oder ff! Was war das nochmal?'] },
    ],
  },
};
