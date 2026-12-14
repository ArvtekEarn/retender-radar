// "How the end date is estimated" page and the "I'd pay" signal, in en/fr/nl/de.
// The signal is a prefilled GitHub issue (label would-pay): countable through the public API, no server, no email.

export const DEFAULT_REPO = 'ArvtekEarn/retender-radar';

export const payUrl = (repo, code) =>
  `https://github.com/${repo}/issues/new?template=would-pay.yml&labels=would-pay&title=${encodeURIComponent(`Would pay: full ${code} country CSV`)}`;

export const M = {
  en: {
    methodLink: 'How the end date is estimated',
    payCta: (c) => `Would you pay for one spreadsheet with all sectors ${c}, every award since Oct 2023 and the incumbent index?`,
    payLink: 'Tell us you’d pay for the full country CSV',
    payNote: '(a GitHub issue, no email asked; it only counts interest, nothing is sold here)',
    title: 'How Re-tender Radar estimates when a public contract ends',
    desc: 'Source, method and limits of the estimated end dates: TED award notices, end date or start + duration, renewal options and early termination.',
    h1: 'How the end date is estimated',
    body: `
<h2>Source</h2>
<p>Contract award notices published on <a href="https://ted.europa.eu">TED</a> (Tenders Electronic Daily) in the eForms format, i.e. since 25 October 2023, for the buyer’s country. Only procedures above the EU thresholds are on TED: contracts published only on national portals are not in this list. The data is refreshed every Monday.</p>
<h2>The estimate</h2>
<ol>
<li>If the notice gives an <b>end date</b> for the contract, we use it. When a procedure has several lots, the latest end date wins.</li>
<li>Otherwise we take the <b>start date</b> (or, if missing, the date the contract was concluded) and add the <b>duration</b>. When the notice gives a duration without a unit, 10 or less is read as years and 11 to 120 as months.</li>
<li>Terms longer than 12 years are dropped as probable typos. Notices with neither an end date nor a duration are left out: about a third of all award notices, more in some countries.</li>
</ol>
<p>The “watch from” date, used in the calendar feeds, is 6 months before the estimated end: buyers usually publish the new call 3 to 9 months before a contract ends.</p>
<p>We checked samples against the notice XML in Belgium, France and Germany: 9 out of 9 matched.</p>
<h2>Limits: always check the notice</h2>
<ul>
<li><b>Renewal options and extensions.</b> Award notices give the initial term. Many contracts can be renewed (the CSV has a <code>max_renewals</code> column when the notice says so) or extended by amendment: the real end can be later.</li>
<li><b>Early termination.</b> A buyer can end a contract early or re-tender before the end: the new call can come sooner.</li>
<li><b>Framework agreements</b> often publish their ceiling as the value, not what was spent. We show the value as published and never add values up.</li>
<li><b>Lots</b> of one procedure are merged into one line, with all the winners.</li>
<li>TED data is as the buyer published it: names, dates and values can contain mistakes.</li>
</ul>
<p>Re-tender Radar is an independent tool, not affiliated with the European Union. Each line links to its notice on TED.</p>`,
  },
  fr: {
    methodLink: 'Comment la date de fin est estimée',
    payCta: (c) => `Paieriez-vous pour un seul tableur avec tous les secteurs ${c}, toutes les attributions depuis octobre 2023 et l’index des titulaires ?`,
    payLink: 'Dites-nous que vous paieriez pour le CSV complet du pays',
    payNote: '(une issue GitHub, sans e-mail ; elle sert seulement à compter l’intérêt, rien n’est vendu ici)',
    title: 'Comment Re-tender Radar estime la fin d’un marché public',
    desc: 'Source, méthode et limites des dates de fin estimées : avis d’attribution TED, date de fin ou début + durée, reconductions et résiliations anticipées.',
    h1: 'Comment la date de fin est estimée',
    body: `
<h2>Source</h2>
<p>Les avis d’attribution publiés sur <a href="https://ted.europa.eu">TED</a> (Tenders Electronic Daily) au format eForms, donc depuis le 25 octobre 2023, selon le pays de l’acheteur. Seules les procédures au-dessus des seuils européens sont sur TED : les marchés publiés uniquement sur les plateformes nationales n’y sont pas. Les données sont mises à jour chaque lundi.</p>
<h2>L’estimation</h2>
<ol>
<li>Si l’avis donne une <b>date de fin</b> du marché, nous la prenons. Quand une procédure a plusieurs lots, la date la plus tardive l’emporte.</li>
<li>Sinon nous prenons la <b>date de début</b> (ou, à défaut, la date de conclusion du marché) et ajoutons la <b>durée</b>. Quand l’avis donne une durée sans unité, 10 ou moins est lu en années et 11 à 120 en mois.</li>
<li>Les durées de plus de 12 ans sont écartées comme probables erreurs de saisie. Les avis sans date de fin ni durée sont laissés de côté : environ un tiers des avis d’attribution, davantage dans certains pays.</li>
</ol>
<p>La date « à surveiller dès », utilisée dans les calendriers, est 6 mois avant la fin estimée : les acheteurs publient en général le nouvel appel 3 à 9 mois avant la fin d’un marché.</p>
<p>Nous avons comparé des échantillons au XML des avis en Belgique, en France et en Allemagne : 9 sur 9 concordent.</p>
<h2>Limites : vérifiez toujours l’avis</h2>
<ul>
<li><b>Reconductions et prolongations.</b> L’avis d’attribution donne la durée initiale. Beaucoup de marchés peuvent être reconduits (la colonne <code>max_renewals</code> du CSV l’indique quand l’avis le précise) ou prolongés par avenant : la fin réelle peut être plus tardive.</li>
<li><b>Résiliation anticipée.</b> Un acheteur peut mettre fin au marché plus tôt ou relancer avant la fin : le nouvel appel peut arriver plus tôt.</li>
<li><b>Accords-cadres</b> : la valeur publiée est souvent le plafond, pas le montant dépensé. Nous la montrons telle quelle et ne faisons jamais de totaux.</li>
<li>Les <b>lots</b> d’une même procédure sont fusionnés en une ligne, avec tous les titulaires.</li>
<li>Les données TED sont celles publiées par l’acheteur : noms, dates et montants peuvent contenir des erreurs.</li>
</ul>
<p>Re-tender Radar est un outil indépendant, non affilié à l’Union européenne. Chaque ligne renvoie à son avis sur TED.</p>`,
  },
  nl: {
    methodLink: 'Hoe de einddatum wordt geschat',
    payCta: (c) => `Zou u betalen voor één spreadsheet met alle sectoren ${c}, alle gunningen sinds oktober 2023 en de index van opdrachtnemers?`,
    payLink: 'Laat ons weten dat u zou betalen voor de volledige CSV van het land',
    payNote: '(een GitHub-issue, zonder e-mail; het telt alleen interesse, hier wordt niets verkocht)',
    title: 'Hoe Re-tender Radar schat wanneer een overheidsopdracht afloopt',
    desc: 'Bron, methode en beperkingen van de geschatte einddata: gunningsaankondigingen op TED, einddatum of start + looptijd, verlengingsopties en vroegtijdige beëindiging.',
    h1: 'Hoe de einddatum wordt geschat',
    body: `
<h2>Bron</h2>
<p>Gunningsaankondigingen gepubliceerd op <a href="https://ted.europa.eu">TED</a> (Tenders Electronic Daily) in eForms-formaat, dus sinds 25 oktober 2023, volgens het land van de aanbestedende dienst. Alleen procedures boven de Europese drempels staan op TED: opdrachten die alleen op nationale platforms verschijnen, ontbreken. De gegevens worden elke maandag bijgewerkt.</p>
<h2>De schatting</h2>
<ol>
<li>Als de aankondiging een <b>einddatum</b> van de opdracht geeft, gebruiken we die. Bij meerdere percelen telt de laatste einddatum.</li>
<li>Anders nemen we de <b>startdatum</b> (of, als die ontbreekt, de datum van sluiting van de overeenkomst) plus de <b>looptijd</b>. Staat er een looptijd zonder eenheid, dan lezen we 10 of minder als jaren en 11 tot 120 als maanden.</li>
<li>Looptijden langer dan 12 jaar vallen weg als waarschijnlijke tikfouten. Aankondigingen zonder einddatum en zonder looptijd ontbreken: ongeveer een derde van alle gunningsaankondigingen, meer in sommige landen.</li>
</ol>
<p>De datum “opvolgen vanaf”, gebruikt in de agenda-feeds, ligt 6 maanden voor het geschatte einde: aanbestedende diensten publiceren de nieuwe oproep meestal 3 tot 9 maanden voor het einde van een opdracht.</p>
<p>We vergeleken steekproeven met de XML van de aankondigingen in België, Frankrijk en Duitsland: 9 op 9 klopten.</p>
<h2>Beperkingen: controleer altijd de aankondiging</h2>
<ul>
<li><b>Verlengingsopties.</b> De gunningsaankondiging geeft de initiële looptijd. Veel opdrachten kunnen verlengd worden (de CSV-kolom <code>max_renewals</code> vermeldt het als de aankondiging het zegt) of via een wijziging verlengd: het echte einde kan later liggen.</li>
<li><b>Vroegtijdige beëindiging.</b> Een aanbestedende dienst kan een opdracht vroeger beëindigen of eerder opnieuw aanbesteden: de nieuwe oproep kan sneller komen.</li>
<li><b>Raamovereenkomsten</b> publiceren vaak het plafond als waarde, niet wat besteed werd. We tonen de waarde zoals gepubliceerd en tellen nooit op.</li>
<li><b>Percelen</b> van één procedure worden samengevoegd tot één regel, met alle opdrachtnemers.</li>
<li>TED-gegevens zijn zoals de aanbestedende dienst ze publiceerde: namen, data en bedragen kunnen fouten bevatten.</li>
</ul>
<p>Re-tender Radar is een onafhankelijk hulpmiddel, niet verbonden aan de Europese Unie. Elke regel linkt naar de aankondiging op TED.</p>`,
  },
  de: {
    methodLink: 'Wie das Enddatum geschätzt wird',
    payCta: (c) => `Würden Sie für eine Tabelle mit allen Branchen ${c}, allen Vergaben seit Oktober 2023 und dem Verzeichnis der Auftragnehmer zahlen?`,
    payLink: 'Sagen Sie uns, dass Sie für die vollständige Länder-CSV zahlen würden',
    payNote: '(ein GitHub-Issue, ohne E-Mail; es zählt nur das Interesse, hier wird nichts verkauft)',
    title: 'Wie Re-tender Radar das Ende eines öffentlichen Auftrags schätzt',
    desc: 'Quelle, Methode und Grenzen der geschätzten Enddaten: TED-Vergabebekanntmachungen, Enddatum oder Beginn + Laufzeit, Verlängerungsoptionen und vorzeitige Kündigung.',
    h1: 'Wie das Enddatum geschätzt wird',
    body: `
<h2>Quelle</h2>
<p>Vergabebekanntmachungen auf <a href="https://ted.europa.eu">TED</a> (Tenders Electronic Daily) im eForms-Format, also seit dem 25. Oktober 2023, nach Land des Auftraggebers. Nur Verfahren oberhalb der EU-Schwellenwerte stehen auf TED: Aufträge, die nur auf nationalen Portalen erscheinen, fehlen. Die Daten werden jeden Montag aktualisiert.</p>
<h2>Die Schätzung</h2>
<ol>
<li>Nennt die Bekanntmachung ein <b>Enddatum</b> des Auftrags, nehmen wir es. Bei mehreren Losen zählt das späteste Enddatum.</li>
<li>Sonst nehmen wir den <b>Beginn</b> (oder, falls er fehlt, das Datum des Vertragsabschlusses) plus die <b>Laufzeit</b>. Steht eine Laufzeit ohne Einheit da, lesen wir 10 oder weniger als Jahre und 11 bis 120 als Monate.</li>
<li>Laufzeiten über 12 Jahre verwerfen wir als wahrscheinliche Tippfehler. Bekanntmachungen ohne Enddatum und ohne Laufzeit fehlen: etwa ein Drittel aller Vergabebekanntmachungen, in manchen Ländern mehr.</li>
</ol>
<p>Das Datum „beobachten ab“ in den Kalender-Feeds liegt 6 Monate vor dem geschätzten Ende: Auftraggeber veröffentlichen die neue Ausschreibung meist 3 bis 9 Monate vor Vertragsende.</p>
<p>Wir haben Stichproben mit dem XML der Bekanntmachungen in Belgien, Frankreich und Deutschland verglichen: 9 von 9 stimmten.</p>
<h2>Grenzen: prüfen Sie immer die Bekanntmachung</h2>
<ul>
<li><b>Verlängerungsoptionen.</b> Die Vergabebekanntmachung nennt die ursprüngliche Laufzeit. Viele Aufträge können verlängert werden (die CSV-Spalte <code>max_renewals</code> zeigt es, wenn die Bekanntmachung es angibt) oder per Änderung verlängert: das echte Ende kann später liegen.</li>
<li><b>Vorzeitige Kündigung.</b> Ein Auftraggeber kann früher kündigen oder vor dem Ende neu ausschreiben: die neue Ausschreibung kann früher kommen.</li>
<li><b>Rahmenvereinbarungen</b> veröffentlichen oft die Höchstsumme als Wert, nicht das tatsächlich Ausgegebene. Wir zeigen den Wert wie veröffentlicht und bilden nie Summen.</li>
<li><b>Lose</b> eines Verfahrens werden zu einer Zeile zusammengefasst, mit allen Auftragnehmern.</li>
<li>TED-Daten sind so, wie der Auftraggeber sie veröffentlicht hat: Namen, Daten und Beträge können Fehler enthalten.</li>
</ul>
<p>Re-tender Radar ist ein unabhängiges Werkzeug, nicht mit der Europäischen Union verbunden. Jede Zeile verweist auf ihre Bekanntmachung auf TED.</p>`,
  },
};
