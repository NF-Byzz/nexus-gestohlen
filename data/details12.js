// =====================================================================
//  DETAILS FÜR KAPITEL 1 UND 2 – Deko und Easter Eggs
//  Zeichnungen dazu: engine/kulisse2.js. x = Kachel-Spalte, y (optional) = Kachel-Zeile.
//  vorn: true = steht vor der Spielfigur (Busch: Figur wird darin halb unsichtbar)
// =====================================================================
window.DATA = window.DATA || {};
(() => {
const D = (art, x, mehr) => Object.assign({ typ: 'deko', art, x }, mehr);
const B = (x, mehr) => D('busch', x, Object.assign({ vorn: true }, mehr));
const F = (id, art, x, name, mehr) => Object.assign({ typ: 'aktion', aktion: 'fund', fund: id, art, x, name }, mehr);

const NEU = {
  // ---------------- Kapitel 1 ----------------
  basis: [
    D('tannenwald', 1), D('fachwerk', 7), D('holzstapel', 14), F('gluehwein', 'gluehwein', 25, 'Glühwein'), D('fachwerk', 28), F('schlitten', 'schlitten', 34, 'Schlitten'),
    D('fachwerk', 38), D('tannenwald', 47), B(27), B(40),
  ],
  toplane: [
    D('banner', 3, { team: 'blau' }), D('ruinenmauer', 11), D('banner', 13, { team: 'blau' }), F('kanone', 'kanone', 25, 'Kanonen-Minion'), D('ruinenmauer', 27), D('banner', 33, { team: 'blau' }), D('tannenwald', 37),
    D('ruinenmauer', 46), D('banner', 51, { team: 'rot' }), D('kanone', 59), D('ruinenmauer', 61), F('topzelt', 'zelt', 66, 'Zelt', { team: 'rot' }), D('banner', 68, { team: 'rot' }), D('holzstapel', 73), D('tannenwald', 81), B(18), B(34), B(53),
  ],
  jungle: [
    D('farn', 3), D('pilze', 10), D('runenstein', 21), D('farn', 24), D('baumstumpf', 29), F('drachenei', 'drachennest', 33, 'Drachennest'), F('leuchtpilz', 'pilze', 40, 'Leuchtpilze'), D('farn', 42), D('farn', 48),
    D('runenstein', 57), D('pilze', 63), D('farn', 68), D('baumstumpf', 74), D('pilze', 78), D('farn', 82), B(15, { farbe: ['#16402a', '#24603a', '#3f8a50'] }), B(38, { farbe: ['#16402a', '#24603a', '#3f8a50'] }), B(76, { farbe: ['#16402a', '#24603a', '#3f8a50'] }),
  ],
  botlane: [
    D('steg', 2), D('ruderboot', 9), F('bett', 'bett', 13, 'Ein Bett'), F('eisloch', 'eisloch', 22, 'Eisangler'), D('steg', 28), D('ruderboot', 34), D('holzstapel', 39), F('raidplan', 'raidtafel', 44, 'Marians Taktiktafel'), D('zelt', 50), D('tannenwald', 55), B(18), B(41),
  ],
  baron: [D('knochen', 2), D('baronei', 4), F('geschenke', 'geschenkeberg', 9, 'Geklaute Geschenke'), D('knochen', 15), D('baronei', 17), D('geschenkeberg', 24), D('baronei', 28)],
  // ---------------- Kapitel 2 ----------------
  k2_eisen: [
    D('feuertonne', 2), D('ffgrab', 10), D('ffgrab', 12), D('schrott', 22), F('grauerbildschirm', 'monitor', 24, 'Grauer Bildschirm'), D('ffgrab', 26), D('ffgrab', 28), D('feuertonne', 33), D('foerderband', 39), D('schrott', 45), D('ffgrab', 49), D('monitor', 52),
    D('feuertonne', 58), F('ffgrab', 'ffgrab', 63, 'Grabstein'), D('schrott', 70),
  ],
  k2_bronze: [
    D('neon', 4, { text: 'BUNKER' }), D('neon', 14, { text: 'WARTEN', farbe: '#6ae0ff', licht: '80,200,255' }), D('bar', 25), D('neon', 25, { text: 'BAR' }), F('wasser', 'theke', 26, 'Bar', { unsichtbar: true }),
    F('dj', 'djpult', 48, 'DJ Unts'), D('neon', 53, { text: 'VIP', farbe: '#ffd24a', licht: '255,200,80' }), D('bar', 54),
  ],
  k2_silber: [
    D('ritter', 2), D('ritter', 7), F('raidlog', 'raidtafel', 10, 'Raid-Auswertung'), D('waffenstaender', 20), D('ritter', 24), D('ritter', 28), D('ritter', 48), D('waffenstaender', 52), D('zelt', 57), D('ritter', 60), D('ritter', 73), D('waffenstaender', 78),
  ],
  k2_gold: [
    D('goldsaeule2', 2), D('muenzen', 6), D('goldsaeule2', 11), D('crashpad', 20), D('crashpad', 24), F('muenzberg', 'muenzen', 28, 'Münzberg'), D('goldsaeule2', 30), D('goldsaeule2', 37), D('muenzen', 45), D('goldsaeule2', 48), D('muenzen', 54), D('goldsaeule2', 60), D('muenzen', 67),
  ],
  k2_platin: [
    D('kristallgross', 2), D('eisbogen', 12), F('spiegel', 'kristallgross', 15, 'Spiegelkristall'), D('kristallgross', 24), D('eisbogen', 34), D('kristallgross', 41), D('kristallgross', 50), D('eisbogen', 54), D('kristallgross', 60), D('kristallgross', 68),
  ],
  k2_diamant: [F('kamera', 'kamera', 3, 'Kameramann'), D('kamera', 28), D('pokalpodest', 26)],
};
for (const id in NEU) DATA.gebiete[id].objekte.push(...NEU[id]);

// ---------------------------------------------------------------------
//  EASTER EGGS (zählen pro Kapitel für sich)
// ---------------------------------------------------------------------
const E = t => ({ s: 'erzaehler', t }), S = t => ({ s: 'player', t });
Object.assign(DATA.funde = DATA.funde || {}, {
  gluehwein: { kapitel: 'k1', name: 'Glühwein, entkoffeiniert', ton: 'item', start: [E('Glühwein. Auf dem Kessel klebt ein Zettel: „Enthält Alkohol, Zimt und die Tränen eines ADCs.“'), S({ default: 'Einen für jeden, der heute nicht feedet. Also keinen.', david: 'Gibt es den auch als Decaf?', julia: 'Nach einem davon schlaf ich ein. Nach keinem auch.', patze: 'Zwölf bitte. All in.' })] },
  schlitten: { kapitel: 'k1', name: 'Schlitten mit Abo-Funktion', ton: 'fertig', start: [E('Ein Schlitten. Tempo: 400. Beschleunigung: erst nach dem dritten Meter. Auf der Kufe steht „NICHT IM KAMPF VERWENDEN“.'), S({ default: 'Also genau wie unsere Rotationen.', marian: 'Ist das ein Reittier? Muss ich dafür Ruf farmen?' })] },
  kanone: { kapitel: 'k1', name: 'Die Kanonen-Welle', ton: 'rumms', start: [E('Ein Kanonen-Minion. Es zählt im Kopf mit, wie oft es schon knapp daneben gelasthittet wurde. Stand heute: 4.812.'), S({ default: 'Ich hätte den gekriegt. Es war Lag.', patze: 'Ich krieg JEDEN Kanonen-Minion. Fragt nicht nach letzter Woche.', david: 'Bei 60 Gold pro Stück sind das ... oh. Das ist ein Kleinwagen.' })] },
  topzelt: { kapitel: 'k1', name: 'Patzes Zweitwohnsitz', ton: 'item', start: [E('Ein Zelt auf der Toplane. Drinnen: Schlafsack, Campingkocher, 31 ungelesene Teamchat-Nachrichten.'), S({ default: 'Er wohnt also wirklich hier.', patze: 'Nicht aufräumen. Das hat ein System.' })] },
  drachenei: { kapitel: 'k1', name: 'Niemand hat Drache gecallt', ton: 'daneben', start: [E('Ein Drachennest. Leer bis auf ein Ei und ein Schild: „War seit 35 Minuten offen. Ihr habt Top gekämpft.“'), S({ default: 'Wer hat Drache gecallt?', david: 'Ich hab gepingt. Elfmal. ELFMAL.' }), E('Das Ei wackelt. Es ist enttäuscht.')] },
  leuchtpilz: { kapitel: 'k1', name: 'Pilze, bitte nicht treten', ton: 'staub', start: [E('Leuchtende Pilze. Einer trägt eine kleine Mütze und grinst.'), S({ default: 'Den kenn ich. Auf den bin ich schon tausendmal draufgetreten.', marian: 'WATCH YOUR FEET! Endlich passt es mal.', julia: 'Sieht weich aus. *legt den Kopf drauf*' })] },
  bett: { kapitel: 'k1', name: 'Zwei Meter daneben', ton: 'item', start: [E('Ein frisch bezogenes Bett. Zwei Meter weiter liegt Julia im Schnee. Sie hat es fast geschafft.'), S({ default: 'So knapp.', julia: 'Das hätte man mir auch sagen können.' })] },
  eisloch: { kapitel: 'k1', name: 'Der Eisangler', ton: 'daneben', start: [E('Ein Minion angelt im Fluss. Seit Season 3. Gefangen: ein Stiefel, ein Ward und drei Chat-Sperren.'), S({ default: 'Beißt was?', patze: 'Kann ich hier auch splitangeln?' }), E('Der Minion sagt nichts. Er ist im Tunnel.')] },
  raidplan: { kapitel: 'k1', name: 'Der Schlachtplan', ton: 'karte', start: [E('Marians Taktiktafel. Phase 1: Watch your feet. Phase 2: Watch your feet. Phase 3: siehe Phase 1. Unten steht ganz klein: „Wo ist hier der Boss?“'), S({ default: 'Klarer wird es nicht.', marian: 'Drei Phasen, sauber ausgearbeitet. Und wer steht wieder drin? ALLE.' })] },
  geschenke: { kapitel: 'k1', name: 'An: Nudelfüßler', ton: 'chor', start: [E('Ein Berg geklauter Geschenke. Auf einem steht: „An: die Nudelfüßler. Von: F.“'), S({ default: 'F? Wer ist F?', david: 'F ... wie Funktion? Fakultät? FF?' }), E('Aus der Dunkelheit pingt jemand ein einzelnes Fragezeichen.')] },
  grauerbildschirm: { kapitel: 'k2', name: 'Der graue Bildschirm', ton: 'daneben', start: [E('Ein kaputter Monitor. Er zeigt seit Jahren dasselbe Grau und einen Countdown: Respawn in 47 Sekunden.'), S({ default: 'Mein häufigster Main.', patze: 'Den Bildschirm kenn ich auswendig.', julia: 'Endlich ein Spiel, bei dem ich nichts machen muss.' })] },
  ffgrab: { kapitel: 'k2', name: 'Hier ruht die Motivation', ton: 'chor', start: [E('„Hier ruht ein First-Time-Mid. Er wollte nur mal was ausprobieren.“ Davor liegen frische Reports.'), S({ default: 'Das hätte jeder von uns sein können. Das WAR jeder von uns.' })] },
  wasser: { kapitel: 'k2', name: 'Wasser, still, 9 Euro', ton: 'item', start: [E('Die Bar. Leitungswasser: 9 Euro. Mit Kohlensäure: Türsteher fragen.'), S({ default: 'Ich nehm eins und wir teilen durch fünf.', david: 'Habt ihr Decaf? ... Warum lachen alle?' })] },
  dj: { kapitel: 'k2', name: 'Unts Unts Unts', ton: 'fertig', start: [E('DJ Unts legt auf. Seit Donnerstag. Welcher Donnerstag, weiß keiner mehr.'), { s: 'player', t: { default: 'Hast du auch was Ruhiges?', julia: 'Zu diesem Beat schlaf ich am besten.' } }, E('Unts.')] },
  raidlog: { kapitel: 'k2', name: 'Die Auswertung', ton: 'daneben', start: [E('Raid-Auswertung. Schaden: 3 %. Heilung: 2 %. In Swirlies gestanden: 95 %.'), S({ default: 'Immerhin bei einer Sache fast perfekt.', marian: 'Ich hab das ausgedruckt. Und laminiert.' })] },
  muenzberg: { kapitel: 'k2', name: 'Exakt 50 Prozent', ton: 'item', start: [E('Ein Münzberg. Jede Münze landet genau zur Hälfte auf Kopf und zur Hälfte auf Zahl. Das ist die Goldene Regel.'), S({ default: 'Darum komm ich hier nie raus.', david: 'Das ist keine Verteilung, das ist eine Beleidigung.' })] },
  spiegel: { kapitel: 'k2', name: 'Spieglein, Spieglein', ton: 'chor', start: [E('Im Kristall spiegelt sich dein Rang. Er sieht genauso aus wie du. Nur in Diamant.'), S({ default: 'Eigentlich gehör ich da hin.', patze: 'Hinter mir steht einer. Der hat einen Mantel. ... Jetzt ist er weg.' })] },
  kamera: { kapitel: 'k2', name: 'Live vor 14 Zuschauern', ton: 'klick', start: [E('Der Kameramann hebt den Daumen. Ihr seid live. Zuschauer: 14. Davon 13 Timo in verschiedenen Tabs.'), S({ default: 'Hallo Mama!', julia: 'Können wir das Licht dimmen?' })] },
});

// Was die Figur sagt, wenn sie eine Weile im Busch steht
DATA.texte.busch = {
  david: ['Wenn ich mich nicht bewege, sinkt meine Wahrscheinlichkeit auf null.', 'Hier drin ist es ruhig. Wie in einer Vorlesung.'],
  marian: ['Stealth! ... Bin ich jetzt Schurke?', 'Keine Swirlies im Busch. Ich bleib hier.'],
  julia: ['*raschel* ... gemütlich.', 'Weckt mich, wenn der Gank kommt.'],
  patze: ['Ich warte hier auf ihren Mid. Seit Minute 4.', 'Cheese. Ganz klassisch.'],
};
})();
