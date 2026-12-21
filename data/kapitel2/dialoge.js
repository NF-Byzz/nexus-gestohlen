// =====================================================================
//  KAPITEL 2: RANKED-RESET – Dialoge
//  Gleiche Bausteine wie in data/dialoge.js, dazu neu:
//   lp: 20            → LP geben (negativ = abziehen)
//   aufstieg: true    → eine Liga höher, LP zurück auf 0 (mit Goldsäule)
//   wennLP: 100       → nur wenn mindestens so viele LP
//   wennNichtLP: 100  → nur wenn weniger LP
//   effekt: 'lilaflamme', bei: 'smurf'  → Animation (bei = Spalte, Objekt-id oder 'spieler')
//   Platzhalter im Text: {lp} = aktuelle LP, {liga} = aktuelle Liga
// =====================================================================
window.DATA = window.DATA || {};

Object.assign(DATA.dialoge, {

  // ------------------------------------------------------------------
  //  EISEN – Intro
  // ------------------------------------------------------------------
  k2_intro: {
    start: [
      { s: 'erzaehler', t: '1. Januar, 00:01 Uhr. Neue Saison. Der RANKED-RESET schlägt zu.' },
      { s: 'erzaehler', t: 'Alle Ränge: zurückgesetzt. Die ganze Gruppe ist in der ELO-HÖLLE gelandet. Ganz unten. EISEN IV.' },
      { s: 'player', t: {
        david: 'Eisen? Ich hab eine Tabelle, die beweist, dass das statistisch unmöglich ist. Ich studier das seit Semester 1. Also seit einem Jahrhundert.',
        marian: 'Eisen ... ist das wie ein Raid auf Normal? Klingt machbar. Hat jemand ein Monster White?',
        julia: '*gähnt* Weckt mich in Diamant.',
        patze: 'Eisen. Passt. Ich hab eh gleich Spätschicht.',
      } },
      { s: 'erzaehler', t: 'NEU: LP! Berühr die blauen LP-Kristalle, erledige Quests – ab 100 LP darfst du in die Promo. Abstürzen kostet LP.' },
      { s: 'erzaehler', t: 'Gerüchten zufolge steht Patze am Ende der Liga. Er wurde ... auf SUPPORT gesetzt.' },
      { quest: 'k2p1', schritt: 0 },
      { quest: 'k2q1', schritt: 0 },
    ],
  },

  k2_feeder: {
    start: [
      { s: 'feeder', t: [
        'Ich lauf gleich wieder in den Turm. Ist so ein Gefühl.',
        '0/10 ist auch eine Statistik. Frag David.',
        'Mein Jungler ist schuld. Ich hab keinen Jungler. Trotzdem schuld.',
        'Ich bin seit Season 3 in Eisen. Ich hab hier ein Haus gebaut.',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  Nele & Tilda – geben Geduld
  // ------------------------------------------------------------------
  k2_nele: {
    start: [
      { wennFlag: 'geduld_erhalten', go: 'danach' },
      { wennNichtFlag: 'patze_k2_gesprochen', go: 'vorher' },
      { s: 'nele', t: {
        default: 'Oh, {player}! Ihr seid auch in Eisen gelandet? Tilda und ich sind nur zum Zuschauen hier.',
        marian: 'Marian. Du bist in Eisen. Ich sag nichts. Ich denk es nur. Sehr laut.',
      } },
      { s: 'tilda', t: 'Ei-sen!' },
      { s: 'player', t: { default: 'Ich brauch Geduld. Für Patze. Er wurde auf Support gesetzt.', julia: 'Geduld? Ich hab nur Schlaf. Brauch aber Geduld. Für Patze.' } },
      { s: 'nele', t: 'Geduld hab ich genug. Seit Tilda zahnt, hab ich praktisch unendlich davon. Hier, ein ganzes Glas.' },
      { gib: 'geduld' },
      { setze: 'geduld_erhalten' },
      { s: 'tilda', t: 'Sup-port!' },
      { s: 'nele', t: 'Und sag Patze, er soll nicht immer all in gehen. Tilda geht nämlich auch immer all in. Beim Brei.' },
      { s: 'nele', t: 'Ergebnis: Sie kotzt danach ALLES voll. Mich. Den Teppich. Gestern sogar Lilo.' },
      { s: 'tilda', t: 'All in! *bläh*' },
      { s: 'player', t: {
        david: 'Rein statistisch endet jedes All-in so. Danke, Tilda.',
        marian: 'Das hat sie von Patze. Eindeutig nicht von mir.',
        julia: 'Ich halte lieber Abstand. Ich hab heute nur ein Outfit.',
        patze: 'Respekt, Tilda. Volles Commitment. Ohne Rücksicht auf Verluste.',
      } },
    ],
    vorher: [
      { s: 'nele', t: [
        'Frohes neues Jahr! Tilda hat um Mitternacht „ff“ gesagt.',
        'Marian ist irgendwo in Silber. Er sagt, er raidet. Ich glaub ihm nicht.',
        'Lilo ist auch irgendwo hier. Wenn du einen Hund mit Monster-Dose siehst: Das ist sie.',
      ] },
      { s: 'tilda', t: ['Ei-sen!', 'ff!', 'Wääärd!'] },
    ],
    danach: [
      { s: 'nele', t: ['Viel Glück in der Promo!', 'Tilda sagt, Geduld wird überbewertet.', 'Wenn Tilda all in geht: Abstand halten. Mindestens zwei Meter.', 'Patze und Tilda haben dieselbe Taktik. Nur Tilda räumt danach nicht auf.'] },
    ],
  },

  // ------------------------------------------------------------------
  //  Eisen-Shop: Ward
  // ------------------------------------------------------------------
  k2_shop: {
    start: [
      { wennFlag: 'ward_k2', go: 'danach' },
      { s: 'shopelf', t: 'Willkommen im Eisen-Shop! Alles 50 % teurer, weil Eisen.' },
      { wennNichtFlag: 'patze_k2_gesprochen', s: 'shopelf', t: 'Kaufen tut hier eh keiner was. Komm wieder, wenn du einen Grund hast.', ende: true },
      { s: 'shopelf', t: 'Ein Ward für Patze? 75 Gold. Du hast ... 0 Gold. Eisen halt.' },
      { s: 'shopelf', t: 'Weißt du was? Nimm einfach. In Eisen wardet eh keiner. Ist quasi ein Sammlerstück.' },
      { gib: 'ward' },
      { setze: 'ward_k2' },
    ],
    danach: [
      { s: 'shopelf', t: ['Der Ward ist dein erster in dieser Saison. Und vermutlich der letzte.', 'Kontrollwächter heißt der übrigens. Sag das nicht zu Timo.'] },
    ],
  },

  k2_bier: {
    start: [
      { s: 'erzaehler', t: 'Ein eiskaltes FEIERABENDBIER. Auf einer Plattform. In der Elo-Hölle. Wir fragen nicht.' },
      { s: 'player', t: {
        david: 'Rein statistisch der beste Fund dieser Saison.',
        marian: 'Kein Monster White, aber ich nehm\'s für Patze mit.',
        julia: 'Bier um 00:15. Fühlt sich an wie Bunker um 6.',
        patze: 'Mein Bier. Ich hab es hier oben versteckt. Für genau diesen Moment.',
      } },
    ],
  },

  k2_timo: {
    start: [
      { s: 'timo', t: [
        'Ich war schon immer in Eisen. Ich dachte, das ist die höchste Liga. Weil Eisen so hart ist.',
        'Was sind LP? Lebens-Punkte? Lauf-Punkte? Lecker-Punkte?',
        'Patze steht da hinten und hält einen Ward wie ein rohes Ei.',
        'Ich hab gehört, ab Bronze bin ich Coach. 200 Euro die Stunde!',
        'Warum sind die Kristalle blau? Sind die kalt? Darf man die lecken?',
      ] },
    ],
  },

  // ------------------------------------------------------------------
  //  PATZE – Quest „Autofill“ + Kartenspiel
  // ------------------------------------------------------------------
  k2_patze: {
    start: [
      { wennFlag: 'patze_k2_ok', go: 'danach' },
      { wennItem: ['ward', 'bier', 'geduld'], go: 'kit' },
      { wennFlag: 'patze_k2_gesprochen', go: 'warten' },
      { s: 'erzaehler', t: 'Patze steht hinter einem halb fertigen Gartenzaun. Er hält einen Ward wie ein rohes Ei.' },
      { s: 'patze', t: {
        default: 'AUTOFILL. Support. ICH. Weißt du, was das heißt? Ich muss ... anderen ... helfen.',
        patze: 'Bip. Autofill erkannt. Rolle: Support. Emotionen: keine. Bip.',
      } },
      { s: 'player', t: {
        david: 'Rein mathematisch bist du der schlechteste Support-Kandidat der Gruppe. Aber leider der einzige.',
        marian: 'Support ist wie Heiler! Ich erklär dir die Heal-Rota. Also, es gibt keine Rota. Du bist allein.',
        julia: 'Willkommen im Club. Man hängt sich einfach an jemanden dran.',
        patze: 'Ich seh mich selbst als Support. Das ist schlimmer als jede Nachtschicht.',
      } },
      { s: 'patze', t: 'Ich mach das nur mit dem richtigen Kit. Ein Ward. Ein Feierabendbier. Und ... Geduld. Sehr viel Geduld.' },
      { s: 'patze', t: 'Ich hab Spätschicht ab zehn im Werk. Also beeil dich. Ich bau solange am Zaun weiter.' },
      { setze: 'patze_k2_gesprochen' },
      { quest: 'k2q1', schritt: 1 },
      { go: 'kartenfrage' },
    ],
    warten: [
      { s: 'patze', t: [
        'Noch nicht? Der Zaun ist schon halb fertig.',
        'Ohne Feierabendbier kein Feierabend. Ohne Feierabend kein Support. Logik.',
        'Geduld? Wer hat bitte Geduld? ... Nele vielleicht.',
        'Der Ward ist im Shop, das Bier liegt irgendwo da oben. Frag nicht, wer es da hingelegt hat.',
      ] },
      { go: 'kartenfrage' },
    ],
    kit: [
      { s: 'patze', t: 'Ward. Bier. Geduld. ... Okay. OKAY. Ich mach Support.' },
      { nimm: ['ward', 'bier', 'geduld'] },
      { s: 'erzaehler', t: 'Patze öffnet das Feierabendbier, setzt den Ward und trinkt die Geduld in einem Zug.' },
      { s: 'patze', t: 'Ich spür nichts. Außer dem Drang, all in zu gehen.' },
      { setze: 'patze_k2_ok' },
      { quest: 'k2q1', fertig: true },
      { s: 'patze', t: 'Der Promo-Wächter steht am Tor. Mit 100 LP lässt er uns rein. Wenn dir LP fehlen: Ich hab Karten dabei.' },
      { go: 'kartenfrage' },
    ],
    danach: [
      { s: 'patze', t: ['Ich bin Support. Ich bin ruhig. Ich bin ... ALL IN? Nein. Ruhig.', 'Der Zaun ist fertig. Die Toplane ist jetzt eingezäunt. Für immer.'] },
      { go: 'kartenfrage' },
    ],
    kartenfrage: [
      { s: 'patze', t: 'Bock auf eine Runde Höher oder Tiefer? Drei richtig am Stück bringen LP.', wahl: [
        { t: 'Her mit den Karten!', go: 'karten' },
        { t: 'Später.', go: 'nein' },
      ] },
    ],
    karten: [
      { s: 'patze', t: 'Ich misch. ... Ich misch all in.' },
      { aktion: 'kartenspiel' },
    ],
    nein: [
      { s: 'patze', t: 'Feigling. Also ... vernünftig. Auch okay.' },
    ],
  },

  // ------------------------------------------------------------------
  //  Felix' Smurf (Cameo in Eisen)
  // ------------------------------------------------------------------
  k2_smurf_eisen: {
    start: [
      { s: 'smurf', t: 'Oh. Hi. Ich bin ganz neu hier. xX_NeuHier_Xx. Mein erstes Spiel. Ever.' },
      { s: 'player', t: {
        david: 'Du hast lila Flammen an den Schuhen.',
        marian: 'FELIX?!',
        julia: 'Du siehst aus wie Felix. Mit Kappe.',
        patze: 'Felix. Ich erkenn dich am Ping.',
      } },
      { s: 'smurf', t: 'Felix? Kenn ich nicht. Nie gehört. Ich bin ganz neu hier. ... Ich muss los. Bronze ruft. Also, äh, Eisen. Egal.' },
      { effekt: 'lilaflamme', bei: 'smurf' },
      { setze: 'smurf_eisen' },
      { s: 'erzaehler', t: 'xX_NeuHier_Xx verschwindet in einer lila Flamme. Ganz normal für einen Neuling.' },
    ],
  },

  // ------------------------------------------------------------------
  //  PROMO-WÄCHTER Eisen → Bronze
  // ------------------------------------------------------------------
  k2_promo_eisen: {
    start: [
      { wennFlag: 'promo_eisen', go: 'danach' },
      { wennNichtFlag: 'patze_k2_ok', go: 'ohnePatze' },
      { wennNichtLP: 100, go: 'zuwenig' },
      { s: 'promowaechter', t: 'PROMO-SPIEL NACH BRONZE! Drei Fragen. Dein Support antwortet mit. Leider.' },
      { go: 'f1' },
    ],
    ohnePatze: [
      { s: 'promowaechter', t: 'Ohne vollständiges Team keine Promo. Dein Support steht da hinten und hält einen Ward wie ein rohes Ei.' },
    ],
    zuwenig: [
      { s: 'promowaechter', t: 'Du hast {lp} LP. Für die Promo brauchst du 100. Sammel Kristalle, erledige Quests – oder spiel Karten mit Patze.' },
    ],
    f1: [
      { s: 'promowaechter', t: 'Frage 1: Der gegnerische Jungler ist nirgends zu sehen. Was macht ein guter Support?', wahl: [
        { t: 'ALL IN!', go: 'f1_allin' },
        { t: 'Einen Ward setzen.', go: 'f1_ok' },
        { t: 'Den eigenen ADC flamen.', go: 'f1_flame' },
      ] },
    ],
    f1_allin: [{ zaehle: 'promoFehler' }, { s: 'patze', t: 'ALL IN! ... Warte. Auf wen eigentlich?' }, { s: 'promowaechter', t: 'Falsch. Nochmal.', go: 'f1' }],
    f1_flame: [{ zaehle: 'promoFehler' }, { s: 'promowaechter', t: 'Das ist kein Support. Das ist Eisen-Verhalten. Nochmal.', go: 'f1' }],
    f1_ok: [{ s: 'patze', t: 'Ward. Okay. Langweilig, aber okay.', go: 'f2' }],
    f2: [
      { s: 'promowaechter', t: 'Frage 2: Dein ADC hat noch 5 Leben. Das gegnerische Team kommt zu fünft. Was tust du?', wahl: [
        { t: 'ALL IN! Fünf gegen zwei ist fair.', go: 'f2_allin' },
        { t: 'Zurück zum Feierabendbier.', go: 'f2_bier' },
        { t: 'Schild auf den ADC und zurückziehen.', go: 'f2_ok' },
      ] },
    ],
    f2_allin: [{ zaehle: 'promoFehler' }, { s: 'patze', t: 'JA! ... Nein? Warum nicht? Es hätte episch sein können.' }, { s: 'promowaechter', t: 'Falsch.', go: 'f2' }],
    f2_bier: [{ zaehle: 'promoFehler' }, { s: 'promowaechter', t: 'Ehrlich gesagt verständlich. Aber falsch.', go: 'f2' }],
    f2_ok: [{ s: 'patze', t: 'Zurückziehen. Ich hab das Wort noch nie benutzt. Es fühlt sich komisch an.', go: 'f3' }],
    f3: [
      { s: 'promowaechter', t: 'Letzte Frage: Wann geht man all in?', wahl: [
        { t: 'Immer.', go: 'f3_immer' },
        { t: 'Nach der Spätschicht.', go: 'f3_schicht' },
        { t: 'Wenn das Team bereit ist und der Engage sitzt.', go: 'bestanden' },
      ] },
    ],
    f3_immer: [{ zaehle: 'promoFehler' }, { s: 'erzaehler', t: 'Patze nickt heftig.' }, { s: 'promowaechter', t: 'Trotzdem falsch.', go: 'f3' }],
    f3_schicht: [{ zaehle: 'promoFehler' }, { s: 'patze', t: 'Das ist eigentlich genau meine Antwort.' }, { s: 'promowaechter', t: 'Falsch.', go: 'f3' }],
    bestanden: [
      { s: 'promowaechter', t: 'BESTANDEN!' },
      { s: 'patze', t: 'Bestanden? Dann kann ich ja jetzt endlich ... ALL IN!' },
      { s: 'erzaehler', t: 'Patze rennt los, springt in die nächste Feed-Grube und respawnt beleidigt direkt neben dir.' },
      { effekt: 'teleport', bei: 'patze' },
      { s: 'patze', t: 'Hat sich trotzdem richtig angefühlt.' },
      { setze: 'promo_eisen' },
      { quest: 'k2p1', fertig: true },
      { aufstieg: true },
      { s: 'promowaechter', t: 'Willkommen in {liga} IV. Das Tor ist offen. Viel Glück. Ihr werdet es brauchen.' },
    ],
    danach: [
      { s: 'promowaechter', t: ['Bronze ist da lang. Beeil dich, die Queue dauert 47 Minuten.', 'Du bist jetzt {liga}. Benimm dich entsprechend.'] },
    ],
  },

});
