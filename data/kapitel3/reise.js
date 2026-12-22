// =====================================================================
//  KAPITEL 3 – REISE: Chronik, Sterne, Nebenaufgaben
//  DATA.epochen: eine Seite pro Epoche. sterne: { text, tipp, flag } oder { text, tipp, stat, ab }
//  Mechanik: engine/reise.js. Diese Datei wird nach details.js und karten.js geladen.
// =====================================================================
window.DATA = window.DATA || {};
(() => {
const E = t => ({ s: 'erzaehler', t }), P = t => ({ s: 'player', t });
const D = DATA.dialoge, G = DATA.gebiete;

DATA.epochen = [
  { gebiet: 'k3_gruendung', zu: 'k3_taverne', name: 'Die Gründung', weiter: 'Kamin-Taverne', bild: 'felix',
    text: 'Season 3. Fünf Leute, null Wards, ein Prophet. Hier wurde ein Name geboren, den man bis heute buchstabieren muss.',
    sterne: [
      { flag: 'rollen_sofort', text: 'Rollen beim ersten Versuch verteilt', tipp: 'Verteile die Rollen beim ersten Einreichen richtig.' },
      { stat: 'lasthits', ab: 9, text: 'Last-Hit-Lehrling (9 von 12 CS)', tipp: 'Schaffe 9 CS auf der Übungslane.' },
      { stat: 'teamnamenFehler', ab: 3, text: 'Drei schreckliche Teamnamen eingereicht', tipp: 'Es gab schlechtere Namen. Probier sie alle aus.' } ] },
  { gebiet: 'k3_taverne', zu: 'k3_kloetzchen', name: 'Die Kamin-Taverne', weiter: 'Klötzchenwelt', bild: 'soggoth',
    text: 'Staub, Glück und ein sehr glitschiger Schleicher. Krippenparian hat an diesem Abend neun Orangensäfte getrunken.',
    sterne: [
      { flag: 'duell_trumpf_gewonnen', text: 'Ehrenbürger von Value-Stadt', tipp: 'Besteh die Abschlussprüfung von TrumpfHS.' },
      { flag: 'godpack', text: 'GOD PACK gezogen', tipp: 'Öffne weiter Packs. Auch wenn du Soggoth schon hast. Gerade dann.' },
      { flag: 'duell_goetter_gewonnen', text: 'Die Alten Götter wieder schlafen gelegt', tipp: 'Was passiert, wenn drei Alte Götter in EINER Sammlung liegen?' } ] },
  { gebiet: 'k3_kloetzchen', zu: 'k3_eskorte', name: 'Die Klötzchenwelt', weiter: 'Hanamura', bild: 'raphael',
    text: 'Zweitausend Blöcke, drei Wochen Arbeit, eine Sekunde TNT. Raphael spricht seitdem lauter.',
    sterne: [
      { flag: 'diamanten_alle', text: 'Alle drei Diamanten gefunden', tipp: 'Drei Diamanten: im Hügel, in der Klippe und dort, wo nur Blätter sind.' },
      { flag: 'patze_fenster', text: 'Patze ein Fenster spendiert', tipp: 'Patze fehlt ein Stück Holz am Haus.' },
      { flag: 'raphael_versoehnt', text: 'Mit Raphael versöhnt', tipp: 'Was könnte ein gesprengtes Emolgo wiedergutmachen?' } ] },
  { gebiet: 'k3_eskorte', zu: 'k3_sturm', name: 'Hanamura', weiter: 'Sturm-Nexus', bild: 'ninjabruder',
    text: 'Zwei Brüder, sehr viel Dramatik und eine Fracht, die hier nie hingehörte.',
    sterne: [
      { flag: 'eskorte_makellos', text: 'Die Brüder ohne einen einzigen Tod besiegt', tipp: 'Bring Fracht und Bosskampf ohne Tod hinter dich.' },
      { flag: 'ult_dreifach', text: 'Drei Drohnen mit einer Ultimate', tipp: 'Heb dir die Ultimate für eine volle Welle auf.' },
      { flag: ['fund_rolle', 'fund_schwert'], text: 'Die Geschichte der Brüder gelesen', tipp: 'Im Dojo hängen eine Schriftrolle und ein Schwert.' } ] },
  { gebiet: 'k3_sturm', zu: 'k3_karussell', name: 'Der Sturm-Nexus', weiter: 'Karussell', bild: 'kraehenkoenig',
    text: 'David hat geweint. Er behauptet bis heute, es war Decaff.',
    sterne: [
      { flag: 'tribut_3_0', text: 'Drei Tribute, die Reroller keinen', tipp: 'Gewinne die Tribute 3 : 0.' },
      { flag: 'lager_beide', text: 'Beide Söldnerlager rekrutiert', tipp: 'Rekrutiere beide Söldnerlager.' },
      { flag: 'kern_makellos', text: 'Kern ohne Tod zerschlagen', tipp: 'Zerschlage den Kern, ohne zu sterben.' } ] },
  { gebiet: 'k3_karussell', zu: 'k3_finale', name: 'Das Karussell', weiter: 'Silvester, 23:59 Uhr', bild: 'gnar',
    text: 'No pivot, no scout. Marian hat den Satz an diesem Tag vierzehnmal gesagt.',
    sterne: [
      { flag: 'tft_ohne_reroll', text: 'Platz 1 ohne einen Reroll (David weint)', tipp: 'Gewinne am Brett, ohne ein einziges Mal zu würfeln.' },
      { flag: 'tft_perfekt', text: 'Platz 1 ohne Niederlage', tipp: 'Verliere keine einzige Runde.' },
      { flag: 'tft_dreistern', text: 'Eine Einheit mit drei Sternen', tipp: 'Neun gleiche Einheiten ergeben drei Sterne.' } ] },
];
const rissX = { k3_gruendung: { x: 24 }, k3_taverne: { x: 48 }, k3_kloetzchen: { x: 76, y: 6 }, k3_eskorte: { x: 63 }, k3_sturm: { x: 85 }, k3_karussell: { x: 48 } };
for (const id in rissX) G[id].objekte.push(Object.assign({ typ: 'aktion', aktion: 'reise', art: 'zeitriss', name: 'Zeitriss (Weiterreisen)', wenn: 'riss_offen_' + id }, rissX[id]));

// ---------------------------------------------------------------------
//  PROLOG: erst feiern, dann kommt der Patch
// ---------------------------------------------------------------------
DATA.quests.k3q0 = { titel: 'Generft!', schritte: [
  'Noch wird gefeiert! Raclette essen, Blei gießen und mit Nele anstoßen.',
  'Rede mit Patze. Er hat eine Idee. Eine schlechte.',
] };
const PATCH = [
  { setze: 'patch_war' },
  E('23:58 Uhr. Alle schauen zum Himmel. Jemand zählt schon mal probeweise runter. *PLING* Am Himmel erscheinen ... Patchnotes?'),
  { setze: 'patch_da' }, { effekt: 'teleport', bei: 'phreek' }, { ton: 'knall' },
  { s: 'phreek', t: 'Hi! Phreek vom Patch-Team. Kurzer Silvester-Hotfix. Wird euch nicht stören.' },
  { s: 'phreek', t: 'Patch 26.1: Die gemeinsame Nostalgie der Nudelfüßler war zu stark. Generft um 100 %. Working as intended.' },
  { ton: 'daneben' }, E('Die Musik stockt. Einer nach dem anderen lässt sein Glas sinken. Eben noch habt ihr über Emolgo gelacht. Worüber ... habt ihr gelacht?'),
  { wennNichtFigur: 'david', s: 'david', t: 'Wer ... seid ihr nochmal? Ich weiß nur noch, dass ich Decaf mag.' },
  { wennNichtFigur: 'marian', s: 'marian', t: 'Waren wir mal ein Raid? Oder ein Team? Oder ... Nachbarn?' },
  { s: 'timo', t: 'Ich weiß auch nichts mehr. Aber das ist normal.' },
  { s: 'phreek', t: 'Ach, und euer Gruppenname ist jetzt „Team 1“. Viel Spaß im neuen Jahr!' },
  { effekt: 'teleport', bei: 'phreek' }, { loesche: 'patch_da' }, { quest: 'k3q0', schritt: 1 },
];
D.k3_intro = { start: [
  E('31. Dezember, kurz vor Mitternacht. Silvesterparty der Nudelfüßler. Alle sind da. Sogar Timo hat hergefunden.'),
  P({ david: 'Raclette, Blei, Freunde. Statistisch der beste Abend des Jahres.', marian: 'Ich hab Monster White kalt gestellt. Und Glühwein. Für Nele.', julia: 'Ich bleib bis Mitternacht wach. Das ist mein Vorsatz. Für dieses Jahr.', patze: 'Ich hab einen Böller dabei. Einen großen. Einen ALL-IN-Böller.' }),
  { quest: 'k3q0', schritt: 0 },
] };
D.k3_raclette = { start: [
  { wennFlag: 'party_raclette', go: 'nochmal' },
  Object.assign(E('Raclette. Seit 19 Uhr. Ein Pfännchen ist frei. Was kommt rein?'), { wahl: [
    { t: 'Käse. Nur Käse.', go: 'kaese' }, { t: 'Samyang-Nudeln (Marian schaut stolz)', go: 'nudeln' }, { t: 'Was Timo empfiehlt', go: 'timo' } ] }),
], kaese: [{ ton: 'item' }, P({ default: 'Perfekt. Ein Klassiker.', julia: 'Käse und dann Bett. Mehr braucht ein Mensch nicht.' }), { go: 'fertig' }],
  nudeln: [{ ton: 'item' }, E('Es wird scharf. Sehr scharf. Kurz siehst du die Zukunft. Sie ist auch scharf.'), { wennNichtFigur: 'marian', s: 'marian', t: 'DAS ist Raclette. Hab ich dir doch gesagt.' }, { go: 'fertig' }],
  timo: [{ s: 'timo', t: 'Ich nehm immer Orangensaft. Der wird so schön warm.' }, { ton: 'daneben' }, E('Es wird warm. Es wird nicht schön.'), { go: 'fertig' }],
  nochmal: [E('Raclette. Das Pfännchen ganz hinten gehört Timo. Es ist leer. Er wartet trotzdem.')],
  fertig: [{ setze: 'party_raclette' }, { zaehle: 'easterEggs' }, { setze: 'fund_raclette' }, { aktion: 'partyCheck' }, { ende: true }], patch: PATCH };
D.k3_blei = { start: [
  { wennFlag: 'party_blei', go: 'nochmal' },
  E('Bleigießen. Ein Löffel, eine Kerze, eine Schüssel Wasser. *ZISCH*'), { ton: 'zischen' },
  E(['Es sieht aus wie ein TENTAKEL. Felix nickt wissend.', 'Es sieht aus wie ein ... eckiges Eichhörnchen? Mit Flügeln? Raphael wird blass.', 'Es sieht aus wie ZWEI DRACHEN. Der eine ist sehr viel dramatischer als der andere.', 'Es sieht aus wie eine KRÄHE mit Krone. Sie will irgendetwas. Drei davon.', 'Es sieht aus wie ein PFANNENWENDER. Marian fängt sofort an zu zittern.']),
  { s: 'timo', t: ['Meins ist eine Kugel. Ist das gut?', 'Ich hab meins aus Versehen gegessen.'] },
  { setze: 'party_blei' }, { aktion: 'partyCheck' },
], nochmal: [E('Das Blei ist aufgebraucht. Timo sucht seine Kugel.')], patch: PATCH };
D.k3_party_nele = { start: [
  { wennFlag: 'patch_war', go: 'nachher' }, { wennFlag: 'party_prost', go: 'nochmal' },
  { s: 'nele', t: 'Da bist du ja! Anstoßen, bevor Tilda einschläft. Oder Marian.' },
  { aktion: 'anstossen', danach: 'k3_prost' },
], nochmal: [{ s: 'nele', t: ['Noch eins? Um Mitternacht!', 'Tilda hat Marians Glas ausgetrunken. War zum Glück Wasser.'] }],
  nachher: [{ s: 'nele', t: ['Wer seid ihr nochmal? ... Ach egal, Prost!', 'Tilda weiß noch alles. Sie sagt nur nichts.', 'Marian hat gerade gefragt, wer ich bin. Er schläft heute auf dem Sofa.'] }, { s: 'tilda', t: ['Nu-del!', 'Füß-ler!', 'Bumm!'] }] };
D.k3_prost = { start: [
  { wennFlag: 'prost_profi', s: 'nele', t: 'Kein Tropfen daneben! Beeindruckend.' }, { wennNichtFlag: 'prost_profi', s: 'nele', t: 'Der Teppich hat auch was davon. Prost!' },
  { s: 'tilda', t: 'Pwost!' }, { setze: 'party_prost' }, { aktion: 'partyCheck' } ], patch: PATCH };
D.k3_party_freund.start.unshift({ wennNichtFlag: 'patch_war', go: 'vorher' });
D.k3_party_freund.vorher = [E(['„Weißt du noch, Emolgo?“ Alle lachen. Raphael lacht nicht.', '„Weißt du noch, wie Felix den Namen geträumt hat?“ – „Vorhergesehen. Nicht geträumt.“', '„Nächstes Jahr: Gold.“ Alle stoßen darauf an. Wie jedes Jahr.', '„Weißt du noch, der Pfannenwender?“ – „NO PIVOT!“, ruft es quer durch den Raum.'])];
D.k3_party_timo.start.unshift({ wennNichtFlag: 'patch_war', go: 'vorher' });
D.k3_party_timo.vorher = [{ s: 'timo', t: ['Ich hab Wunderkerzen dabei. Sie sind nass. Ich hab sie gewaschen.', 'Was feiern wir eigentlich?', 'Mein Vorsatz: mehr Wards. Was sind Wards?'] }];
D.k3_patze.start.unshift({ wennNichtFlag: 'patch_war', go: 'vorher' });
D.k3_patze.vorher = [{ s: 'patze', t: ['Finger weg vom Böller. Der ist für Mitternacht. ... Oder für Notfälle.', 'Hast du schon Raclette gegessen? Blei gegossen? Mit Nele angestoßen? Na dann los!'] }];
for (const o of G.k3_party.objekte) if (o.fund === 'raclette') { o.aktion = 'dialog'; o.dialog = 'k3_raclette'; delete o.fund; o.name = 'Raclette'; }
G.k3_party.objekte.push({ typ: 'aktion', aktion: 'dialog', dialog: 'k3_blei', art: 'bleischale', name: 'Bleigießen', x: 22 });

// ---------------------------------------------------------------------
//  GRÜNDUNG: Rollen verteilen, dann der Name. Dazu die Übungslane.
// ---------------------------------------------------------------------
DATA.rollen = {
  rollen: ['Top', 'Jungle', 'Mid', 'ADC', 'Support'],
  leute: [
    { id: 'david', name: 'David', rolle: 1, hinweis: 'Ich steh auf keiner Lane. Ich hab einen Plan. Er hat 47 Schritte und viele Bäume.', protest: 'Eine LANE? Mit Gegnern? Vor mir?' },
    { id: 'marian', name: 'Marian', rolle: 3, hinweis: 'Julia hat gesagt, sie steht hinter mir. Dann mach ich eben den Schaden. Ausnahmsweise.', protest: 'Und wer macht dann den Schaden? Timo?' },
    { id: 'julia', name: 'Julia', rolle: 4, hinweis: 'Irgendwas, bei dem ich mich auf jemanden draufsetzen und dösen kann.', protest: 'Da muss ich ja wach sein.' },
    { id: 'patze', name: 'Patze', rolle: 0, hinweis: 'Eine Insel. Nur ich. Niemand, der mir sagt, dass ich nicht all in gehen soll.', protest: 'Zu viele Menschen. Ich brauch meine Insel.' },
    { id: 'felix', name: 'Felix', rolle: 2, hinweis: 'Der Prophet steht in der MITTE. Alle Blicke auf ihn.', protest: 'Der Prophet steht nicht am Rand.' },
  ],
};
DATA.quests.k3q1.schritte = ['Melde euer erstes Ranked-Team an. Erst die Rollen, dann der Name.', 'Die Rollen stehen. Jetzt braucht ihr nur noch einen Namen.'];
D.k3_anmeldung.start = [
  { wennFlag: 'nudelfuessler', go: 'danach' }, { wennFlag: 'rollen_verteilt', go: 'wahl' },
  { s: 'anmeldung', t: 'Ranked-Team-Anmeldung. Ohne Rollenverteilung geht hier nichts. Wer spielt was?' },
  { s: 'player', t: { default: 'Das haben wir nie geklärt. Wir haben immer nur gleichzeitig „Mid“ geschrieben.' } },
  { aktion: 'rollen', danach: 'k3_rollen_fertig' },
];
D.k3_rollen_fertig = { start: [{ s: 'anmeldung', t: 'Fünf Leute, fünf Rollen, kein Streit. Das sehe ich hier zum ersten Mal.' }, { wennFlag: 'rollen_sofort', s: 'anmeldung', t: 'Und das beim ersten Versuch. Seid ihr sicher, dass ihr LoL spielt?' }, { quest: 'k3q1', schritt: 1 }, { s: 'anmeldung', t: 'Fehlt nur der Teamname. Sprich mich an, wenn ihr einen habt.' }] };
D.k3_lasthit = { start: [E('Ein Schild: „ÜBUNGSLANE. 12 Minions. Wer 9 schafft, darf angeben.“'), { aktion: 'lasthit', gut: 'k3_lasthit_gut', schlecht: 'k3_lasthit_schlecht' }] };
D.k3_lasthit_gut = { start: [P({ default: 'Saubere Farm. Merkt euch das Gefühl. Es kommt nie wieder.', david: 'Und das als Jungler. Ich fühl mich schmutzig.' })] };
D.k3_lasthit_schlecht = { start: [E('Weniger als 9. Season-3-Niveau. Also historisch korrekt.')] };
G.k3_gruendung.objekte.push({ typ: 'aktion', aktion: 'dialog', dialog: 'k3_lasthit', art: 'uebungslane', name: 'Übungslane', x: 30 });

// ---------------------------------------------------------------------
//  KLÖTZCHENWELT: Diamanten, Fenster, Versöhnung
// ---------------------------------------------------------------------
[{ x: 9, y: 5 }, { x: 31, y: 11 }, { x: 49, y: 11 }].forEach((o, i) => G.k3_kloetzchen.objekte.push(Object.assign({ typ: 'deko', art: 'diamant', nr: i + 1, wennNicht: 'diamant_' + (i + 1) }, o)));
G.k3_kloetzchen.objekte.push({ typ: 'deko', art: 'emolgo2', x: 58, y: 6, wenn: 'raphael_versoehnt' });
D.k3_patze_haus.start.unshift({ wennFlag: 'patze_fenster', go: 'fertig' }, { wennItem: 'spitzhacke', go: 'frage' });
Object.assign(D.k3_patze_haus, {
  frage: [{ s: 'patze', t: 'Mir fehlt genau EIN Stück Holz fürs Fenster. Hast du eins übrig?', wahl: [{ t: 'Hier, bitte. (1 Holz)', go: 'geben' }, { t: 'Gerade nicht.', go: 'nein' }] }],
  geben: [{ aktion: 'holzFuerPatze' }], keinHolz: [{ s: 'patze', t: 'Deine Taschen sind leer. Ein Stück vom Baum da vorne reicht mir.' }],
  nein: [{ s: 'patze', t: 'Kein Stress. Ich bau solange den zweiten Pool.' }],
  fenster: [{ ton: 'fertig' }, { s: 'patze', t: 'EIN FENSTER! Jetzt seh ich endlich den Garten. ... Ich brauch einen Garten.' }],
  fertig: [{ s: 'patze', t: ['Das Fenster ist der Wahnsinn. Man sieht den Creeper schon von Weitem.', 'Nächstes Projekt: ein Fenster fürs Fenster.'] }],
});
D.k3_raphael.start.unshift({ wennFlag: 'raphael_versoehnt', go: 'gut' }, { wennFlag: ['wand_gesprengt', 'diamanten_alle'], go: 'versoehnen' });
D.k3_raphael.versoehnen = [
  { s: 'raphael', t: 'Geh weg. Ich trauere. ... Moment. Sind das DIAMANTEN?' },
  P({ default: 'Drei Stück. Für einen neuen Emolgo. Es tut uns leid.', patze: 'Drei Stück. Ich hab sie nicht mal für mein Haus genommen. Das will was heißen.' }),
  { s: 'raphael', t: '... Ein Emolgo mit Diamant-Sockel. Explosionsgeschützt. *schnief* Okay. OKAY. Ihr seid gar nicht so schlimm.' },
  { setze: 'raphael_versoehnt' }, { ton: 'chor' }, { effekt: 'konfetti', bei: 'spieler' }, E('Emolgo ist zurück. Kleiner. Aber er funkelt.'),
];
D.k3_raphael.gut = [{ s: 'raphael', t: ['Emolgo 2. Explosionsgeschützt. Bitte trotzdem kein TNT.', 'Ich hab euch verziehen. Schriftlich. Mit Datum.'] }];

// ---------------------------------------------------------------------
//  Karussell: erneut spielen, ohne das Fragment nochmal zu bekommen
// ---------------------------------------------------------------------
D.k3_tft_nochmal = { start: [{ s: 'marian', t: ['Schon wieder Platz 1! Double-Up-MASTER!', 'NO PIVOT! Und der Kaffee geht auf Felix.'] }] };
})();
