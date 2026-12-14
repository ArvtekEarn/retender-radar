// Page languages: English (root), French, Dutch, German. Country names with their preposition, CPV division
// labels and every UI string. SEO wording follows what people type: "marchés publics qui expirent",
// "aflopende overheidsopdrachten", "auslaufende öffentliche Aufträge", "public contracts ending".
export const LANGS = ['en', 'fr', 'nl', 'de'];
export const LANG_NAMES = { en: 'English', fr: 'Français', nl: 'Nederlands', de: 'Deutsch' };

// name: plain; in: "in Belgium" form used inside sentences and titles.
export const COUNTRIES = {
  BEL: { en: ['Belgium', 'in Belgium'], fr: ['Belgique', 'en Belgique'], nl: ['België', 'in België'], de: ['Belgien', 'in Belgien'] },
  NLD: { en: ['Netherlands', 'in the Netherlands'], fr: ['Pays-Bas', 'aux Pays-Bas'], nl: ['Nederland', 'in Nederland'], de: ['Niederlande', 'in den Niederlanden'] },
  LUX: { en: ['Luxembourg', 'in Luxembourg'], fr: ['Luxembourg', 'au Luxembourg'], nl: ['Luxemburg', 'in Luxemburg'], de: ['Luxemburg', 'in Luxemburg'] },
  FRA: { en: ['France', 'in France'], fr: ['France', 'en France'], nl: ['Frankrijk', 'in Frankrijk'], de: ['Frankreich', 'in Frankreich'] },
  DEU: { en: ['Germany', 'in Germany'], fr: ['Allemagne', 'en Allemagne'], nl: ['Duitsland', 'in Duitsland'], de: ['Deutschland', 'in Deutschland'] },
};
export const countryName = (code, lang = 'en') => (COUNTRIES[code]?.[lang] || [code])[0];
export const countryIn = (code, lang = 'en') => (COUNTRIES[code]?.[lang] || [null, `${code}`])[1];

// CPV 2008 divisions, shortened. en = cpv-divisions.js.
export const CPV_I18N = {
  '03': { fr: 'Produits agricoles, de l’élevage, de la pêche et de la sylviculture', nl: 'Landbouw-, veeteelt-, visserij- en bosbouwproducten', de: 'Land-, Forst- und Fischereierzeugnisse' },
  '09': { fr: 'Produits pétroliers, combustibles, électricité et énergie', nl: 'Aardolieproducten, brandstof, elektriciteit en energie', de: 'Mineralölerzeugnisse, Brennstoffe, Strom und Energie' },
  14: { fr: 'Produits miniers et métaux de base', nl: 'Mijnbouwproducten en basismetalen', de: 'Bergbauerzeugnisse und unedle Metalle' },
  15: { fr: 'Produits alimentaires, boissons et tabac', nl: 'Voedingsmiddelen, dranken en tabak', de: 'Nahrungsmittel, Getränke und Tabak' },
  16: { fr: 'Machines agricoles', nl: 'Landbouwmachines', de: 'Landwirtschaftliche Maschinen' },
  18: { fr: 'Vêtements, chaussures et accessoires', nl: 'Kleding, schoeisel en toebehoren', de: 'Bekleidung, Schuhe und Zubehör' },
  19: { fr: 'Cuir, textiles, plastiques et caoutchouc', nl: 'Leder, textiel, kunststof en rubber', de: 'Leder, Textilien, Kunststoff und Gummi' },
  22: { fr: 'Imprimés et produits connexes', nl: 'Drukwerk en aanverwante producten', de: 'Drucksachen und verwandte Erzeugnisse' },
  24: { fr: 'Produits chimiques', nl: 'Chemische producten', de: 'Chemische Erzeugnisse' },
  30: { fr: 'Machines de bureau et matériel informatique', nl: 'Kantoormachines en computers', de: 'Büromaschinen und Computer' },
  31: { fr: 'Machines et appareils électriques, éclairage', nl: 'Elektrische machines en verlichting', de: 'Elektrische Maschinen und Beleuchtung' },
  32: { fr: 'Équipements radio, télévision et communication', nl: 'Radio-, televisie- en communicatieapparatuur', de: 'Funk-, Fernseh- und Kommunikationsgeräte' },
  33: { fr: 'Équipements médicaux et produits pharmaceutiques', nl: 'Medische apparatuur en farmaceutische producten', de: 'Medizinische Geräte und Arzneimittel' },
  34: { fr: 'Équipements de transport', nl: 'Vervoermaterieel', de: 'Transportmittel' },
  35: { fr: 'Équipements de sécurité, de lutte contre l’incendie, de police et de défense', nl: 'Veiligheids-, brandweer-, politie- en defensieuitrusting', de: 'Sicherheits-, Feuerwehr-, Polizei- und Verteidigungsausrüstung' },
  37: { fr: 'Instruments de musique, articles de sport, jeux', nl: 'Muziekinstrumenten, sportartikelen en spellen', de: 'Musikinstrumente, Sportartikel und Spiele' },
  38: { fr: 'Équipements de laboratoire, d’optique et de précision', nl: 'Laboratorium-, optische en precisieapparatuur', de: 'Labor-, optische und Präzisionsgeräte' },
  39: { fr: 'Mobilier, aménagement et produits de nettoyage', nl: 'Meubilair, inrichting en schoonmaakproducten', de: 'Möbel, Einrichtung und Reinigungsmittel' },
  41: { fr: 'Eau collectée et purifiée', nl: 'Verzameld en gezuiverd water', de: 'Gesammeltes und gereinigtes Wasser' },
  42: { fr: 'Machines industrielles', nl: 'Industriële machines', de: 'Industriemaschinen' },
  43: { fr: 'Machines pour l’exploitation minière et la construction', nl: 'Mijnbouw- en bouwmachines', de: 'Bergbau- und Baumaschinen' },
  44: { fr: 'Structures et matériaux de construction', nl: 'Bouwconstructies en bouwmaterialen', de: 'Konstruktionen und Baustoffe' },
  45: { fr: 'Travaux de construction', nl: 'Bouwwerkzaamheden', de: 'Bauarbeiten' },
  48: { fr: 'Logiciels et systèmes d’information', nl: 'Software en informatiesystemen', de: 'Software und Informationssysteme' },
  50: { fr: 'Services de réparation et d’entretien', nl: 'Reparatie- en onderhoudsdiensten', de: 'Reparatur- und Wartungsdienste' },
  51: { fr: 'Services d’installation', nl: 'Installatiediensten', de: 'Installationsdienste' },
  55: { fr: 'Hôtellerie, restauration et commerce de détail', nl: 'Hotel-, restaurant- en cateringdiensten', de: 'Hotel-, Gaststätten- und Cateringdienste' },
  60: { fr: 'Services de transport', nl: 'Vervoersdiensten', de: 'Transportdienste' },
  63: { fr: 'Services d’appui aux transports, agences de voyages', nl: 'Ondersteunende vervoersdiensten, reisbureaus', de: 'Hilfstätigkeiten im Verkehr, Reisebüros' },
  64: { fr: 'Services des postes et télécommunications', nl: 'Post- en telecommunicatiediensten', de: 'Post- und Telekommunikationsdienste' },
  65: { fr: 'Services publics (énergie, eau)', nl: 'Openbare nutsvoorzieningen', de: 'Öffentliche Versorgung' },
  66: { fr: 'Services financiers et d’assurance', nl: 'Financiële en verzekeringsdiensten', de: 'Finanz- und Versicherungsdienste' },
  70: { fr: 'Services immobiliers', nl: 'Vastgoeddiensten', de: 'Immobiliendienste' },
  71: { fr: 'Services d’architecture, d’ingénierie, de construction et d’inspection', nl: 'Architecten-, ingenieurs-, bouw- en inspectiediensten', de: 'Architektur-, Ingenieur-, Bau- und Prüfdienste' },
  72: { fr: 'Services informatiques', nl: 'IT-diensten', de: 'IT-Dienste' },
  73: { fr: 'Services de recherche et développement', nl: 'Onderzoeks- en ontwikkelingsdiensten', de: 'Forschung und Entwicklung' },
  75: { fr: 'Services de l’administration, de la défense et de la sécurité sociale', nl: 'Overheids-, defensie- en sociale zekerheidsdiensten', de: 'Dienste der Verwaltung, Verteidigung und Sozialversicherung' },
  76: { fr: 'Services liés à l’industrie du pétrole et du gaz', nl: 'Diensten voor de olie- en gasindustrie', de: 'Dienste für die Erdöl- und Erdgasindustrie' },
  77: { fr: 'Services agricoles, sylvicoles et horticoles', nl: 'Land-, bos- en tuinbouwdiensten', de: 'Land-, Forst- und Gartenbaudienste' },
  79: { fr: 'Services aux entreprises : droit, marketing, conseil, recrutement, impression, sécurité', nl: 'Zakelijke diensten: juridisch, marketing, advies, werving, drukwerk, beveiliging', de: 'Unternehmensdienste: Recht, Marketing, Beratung, Personal, Druck, Sicherheit' },
  80: { fr: 'Services d’enseignement et de formation', nl: 'Onderwijs en opleiding', de: 'Allgemeine und berufliche Bildung' },
  85: { fr: 'Services de santé et action sociale', nl: 'Gezondheidszorg en maatschappelijk werk', de: 'Gesundheits- und Sozialwesen' },
  90: { fr: 'Assainissement, déchets, nettoyage et environnement', nl: 'Riolering, afval, reiniging en milieu', de: 'Abwasser, Abfall, Reinigung und Umwelt' },
  92: { fr: 'Services récréatifs, culturels et sportifs', nl: 'Recreatieve, culturele en sportdiensten', de: 'Freizeit-, Kultur- und Sportdienste' },
  98: { fr: 'Autres services collectifs, sociaux et personnels', nl: 'Overige gemeenschaps-, sociale en persoonlijke diensten', de: 'Sonstige gemeinschaftliche, soziale und persönliche Dienste' },
};

const fmtInt = { en: 'en-GB', fr: 'fr-FR', nl: 'nl-NL', de: 'de-DE' };
export const num = (n, lang) => Number(n).toLocaleString(fmtInt[lang] || 'en-GB');

// Long date: "14 June 2028" / "14 juin 2028" / "14 juni 2028" / "14. Juni 2028".
export const longDate = (iso, lang) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(fmtInt[lang] || 'en-GB',
  { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// Money with the language's separators, short scale: "EUR 1.2 M" / "1,2 M EUR" / "€ 1,2 mln" / "1,2 Mio. EUR".
export function money(v, lang) {
  if (!v || !v.amount) return '';
  const a = v.amount; const cur = v.currency || 'EUR';
  const dec = (x, d) => x.toLocaleString(fmtInt[lang] || 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });
  let s;
  if (a >= 1e9) s = `${dec(a / 1e9, 1)} ${{ en: 'bn', fr: 'Md', nl: 'mld', de: 'Mrd.' }[lang]}`;
  else if (a >= 1e6) s = `${dec(a / 1e6, a >= 1e7 ? 0 : 1)} ${{ en: 'M', fr: 'M', nl: 'mln', de: 'Mio.' }[lang]}`;
  else if (a >= 1e3) s = `${dec(Math.round(a / 1e3), 0)} k`;
  else s = dec(Math.round(a), 0);
  return lang === 'en' ? `${cur} ${s}` : `${s} ${cur}`;
}

// UI strings. Functions take the values they need.
export const T = {
  en: {
    brand: 'Re-tender Radar',
    tagline: 'public contracts ending soon, so you can prepare before the call',
    homeTitle: 'Public contracts ending soon in Belgium, the Netherlands, Luxembourg, France and Germany',
    homeH1: 'Public contracts ending in the next 18 months',
    homeDesc: (n, until) => `${n} EU public contracts end by ${until}: buyer, incumbent supplier and awarded value, by country and sector. Free calendar feeds (.ics) and CSV, from TED award notices.`,
    homeIntro: 'When a public contract ends, the buyer usually publishes a new call 3 to 9 months before. This list shows contracts awarded on TED whose term ends soon: who buys, who holds it now, how much it was worth. Start talking to the buyer, or line up a partner, before the call is out.',
    countryTitle: (c) => `Public contracts ending soon ${c}, by sector`,
    countryH1: (c) => `Public contracts ending ${c} in the next 18 months`,
    countryDesc: (c, n, until) => `${n} public contracts ${c} end by ${until}. See the buyer, the incumbent and the awarded value for each sector, and subscribe to a free calendar feed.`,
    countryIntro: (c, n, v, until) => `${n} public contracts awarded ${c} and published on TED end between today and ${until}${v ? `, for a total awarded value of ${v}` : ''}. Pick a sector to see each contract, its buyer and the supplier that holds it now.`,
    divTitle: (s, c) => `${s}: public contracts ending ${c} (next 18 months)`,
    divH1: (s, c) => `${s}: contracts ending ${c}`,
    divDesc: (s, c, n, until) => `${n} public contracts for ${s} ${c} end by ${until}, with buyer, incumbent and awarded value. Free .ics calendar and CSV.`,
    divIntro: (s, c, n, first, until, v) => `${n} public contracts for ${s} ${c} end between ${first} and ${until}${v ? ` (awarded value ${v} in total)` : ''}. Their buyers will usually publish the new call 3 to 9 months before the end date.`,
    topBuyers: 'Buyers with the most contracts ending:', topIncumbents: 'Suppliers holding the most of them:',
    country: 'Country', contracts: 'Contracts ending', cpv: 'CPV', sector: 'Sector', feeds: 'Feeds', calendar: 'calendar',
    ends: 'Ends (estimate)', watchFrom: 'watch from', contract: 'Contract', buyer: 'Buyer', incumbent: 'Incumbent', value: 'Awarded value',
    framework: 'framework', subscribe: 'Subscribe in your calendar (.ics)', downloadCsv: 'Download CSV',
    feedNote: 'Calendar feeds put each contract on the date to start watching (6 months before its estimated end).',
    updated: (d) => `Updated ${d}.`, shown: (k, n) => `${k} soonest of ${n} contracts shown; the CSV and the calendar have them all.`,
    count: (n) => `${n} contracts.`,
    packCta: (c) => `All sectors ${c} in one spreadsheet, with every award since Oct 2023, the incumbent and buyer indexes:`, packLink: 'country data pack',
    footer: 'Data: <a href="https://ted.europa.eu">TED</a> award notices (eForms, published since 25 Oct 2023), © European Union, reused under <a href="https://eur-lex.europa.eu/eli/dec/2011/833/oj">Commission Decision 2011/833/EU</a>. End dates are estimates from the notice (end date, or start + duration); check the notice. Not affiliated with the EU.',
  },
  fr: {
    brand: 'Re-tender Radar',
    tagline: 'les marchés publics qui expirent bientôt, pour préparer la réponse avant l’appel d’offres',
    homeTitle: 'Marchés publics qui expirent bientôt en Belgique, aux Pays-Bas, au Luxembourg, en France et en Allemagne',
    homeH1: 'Marchés publics qui expirent dans les 18 prochains mois',
    homeDesc: (n, until) => `${n} marchés publics européens arrivent à échéance d’ici le ${until} : acheteur, titulaire actuel et montant attribué, par pays et par secteur. Calendrier (.ics) et CSV gratuits, d’après les avis d’attribution TED.`,
    homeIntro: 'Quand un marché public arrive à échéance, l’acheteur publie en général le nouvel appel d’offres 3 à 9 mois avant. Cette liste montre les marchés attribués sur TED qui expirent bientôt : qui achète, qui est titulaire, pour quel montant. Prenez contact avec l’acheteur, ou trouvez un partenaire, avant la publication.',
    countryTitle: (c) => `Marchés publics qui expirent ${c}, par secteur`,
    countryH1: (c) => `Marchés publics qui expirent ${c} dans les 18 prochains mois`,
    countryDesc: (c, n, until) => `${n} marchés publics ${c} arrivent à échéance d’ici le ${until}. Acheteur, titulaire et montant attribué par secteur, avec un calendrier gratuit.`,
    countryIntro: (c, n, v, until) => `${n} marchés publics attribués ${c} et publiés sur TED expirent d’ici le ${until}${v ? `, pour un montant attribué total de ${v}` : ''}. Choisissez un secteur pour voir chaque marché, son acheteur et l’entreprise titulaire.`,
    divTitle: (s, c) => `${s} : marchés publics qui expirent ${c} (18 mois)`,
    divH1: (s, c) => `${s} : marchés qui expirent ${c}`,
    divDesc: (s, c, n, until) => `${n} marchés publics « ${s} » ${c} arrivent à échéance d’ici le ${until}, avec acheteur, titulaire et montant attribué. Calendrier .ics et CSV gratuits.`,
    divIntro: (s, c, n, first, until, v) => `${n} marchés publics « ${s} » ${c} expirent entre le ${first} et le ${until}${v ? ` (montant attribué total : ${v})` : ''}. L’acheteur publie en général le nouvel appel d’offres 3 à 9 mois avant la fin du marché.`,
    topBuyers: 'Acheteurs avec le plus de marchés qui expirent :', topIncumbents: 'Titulaires qui en détiennent le plus :',
    country: 'Pays', contracts: 'Marchés qui expirent', cpv: 'CPV', sector: 'Secteur', feeds: 'Flux', calendar: 'calendrier',
    ends: 'Fin (estimée)', watchFrom: 'à suivre dès le', contract: 'Marché', buyer: 'Acheteur', incumbent: 'Titulaire', value: 'Montant attribué',
    framework: 'accord-cadre', subscribe: 'S’abonner dans votre agenda (.ics)', downloadCsv: 'Télécharger le CSV',
    feedNote: 'Les calendriers placent chaque marché à la date où commencer à suivre (6 mois avant sa fin estimée).',
    updated: (d) => `Mis à jour le ${d}.`, shown: (k, n) => `Les ${k} plus proches sur ${n} marchés ; le CSV et le calendrier les contiennent tous.`,
    count: (n) => `${n} marchés.`,
    packCta: (c) => `Tous les secteurs ${c} dans un seul tableur, avec toutes les attributions depuis octobre 2023 et les index titulaires et acheteurs :`, packLink: 'pack de données pays',
    footer: 'Données : avis d’attribution <a href="https://ted.europa.eu">TED</a> (eForms, publiés depuis le 25 oct. 2023), © Union européenne, réutilisés conformément à la <a href="https://eur-lex.europa.eu/eli/dec/2011/833/oj">décision 2011/833/UE de la Commission</a>. Les dates de fin sont estimées à partir de l’avis (date de fin, ou début + durée) ; vérifiez l’avis. Site non affilié à l’UE.',
  },
  nl: {
    brand: 'Re-tender Radar',
    tagline: 'aflopende overheidsopdrachten, zodat u zich voorbereidt vóór de nieuwe aanbesteding',
    homeTitle: 'Aflopende overheidsopdrachten in België, Nederland, Luxemburg, Frankrijk en Duitsland',
    homeH1: 'Overheidsopdrachten die de komende 18 maanden aflopen',
    homeDesc: (n, until) => `${n} Europese overheidsopdrachten lopen af vóór ${until}: aanbestedende dienst, huidige opdrachtnemer en gegunde waarde, per land en sector. Gratis agenda (.ics) en CSV, uit TED-gunningsaankondigingen.`,
    homeIntro: 'Als een overheidsopdracht afloopt, publiceert de aanbestedende dienst meestal 3 tot 9 maanden vooraf een nieuwe aanbesteding. Deze lijst toont opdrachten gegund via TED die binnenkort aflopen: wie koopt, wie de opdracht nu heeft en voor hoeveel. Leg contact met de koper, of zoek een partner, voordat de aanbesteding uit is.',
    countryTitle: (c) => `Aflopende overheidsopdrachten ${c}, per sector`,
    countryH1: (c) => `Overheidsopdrachten ${c} die de komende 18 maanden aflopen`,
    countryDesc: (c, n, until) => `${n} overheidsopdrachten ${c} lopen af vóór ${until}. Aanbestedende dienst, huidige opdrachtnemer en gegunde waarde per sector, met een gratis agenda.`,
    countryIntro: (c, n, v, until) => `${n} overheidsopdrachten gegund ${c} en gepubliceerd op TED lopen af vóór ${until}${v ? `, voor een totale gegunde waarde van ${v}` : ''}. Kies een sector om elke opdracht te zien, met de aanbestedende dienst en de huidige opdrachtnemer.`,
    divTitle: (s, c) => `${s}: aflopende overheidsopdrachten ${c} (18 maanden)`,
    divH1: (s, c) => `${s}: aflopende opdrachten ${c}`,
    divDesc: (s, c, n, until) => `${n} overheidsopdrachten voor ${s} ${c} lopen af vóór ${until}, met aanbestedende dienst, opdrachtnemer en gegunde waarde. Gratis .ics-agenda en CSV.`,
    divIntro: (s, c, n, first, until, v) => `${n} overheidsopdrachten voor ${s} ${c} lopen af tussen ${first} en ${until}${v ? ` (totale gegunde waarde: ${v})` : ''}. De aanbestedende dienst publiceert de nieuwe aanbesteding meestal 3 tot 9 maanden vóór het einde.`,
    topBuyers: 'Aanbestedende diensten met de meeste aflopende opdrachten:', topIncumbents: 'Opdrachtnemers met de meeste ervan:',
    country: 'Land', contracts: 'Aflopende opdrachten', cpv: 'CPV', sector: 'Sector', feeds: 'Feeds', calendar: 'agenda',
    ends: 'Einde (schatting)', watchFrom: 'volgen vanaf', contract: 'Opdracht', buyer: 'Aanbestedende dienst', incumbent: 'Huidige opdrachtnemer', value: 'Gegunde waarde',
    framework: 'raamovereenkomst', subscribe: 'Abonneren in uw agenda (.ics)', downloadCsv: 'CSV downloaden',
    feedNote: 'De agenda zet elke opdracht op de datum om te beginnen volgen (6 maanden vóór het geschatte einde).',
    updated: (d) => `Bijgewerkt op ${d}.`, shown: (k, n) => `De ${k} eerstvolgende van ${n} opdrachten; de CSV en de agenda bevatten ze allemaal.`,
    count: (n) => `${n} opdrachten.`,
    packCta: (c) => `Alle sectoren ${c} in één spreadsheet, met alle gunningen sinds oktober 2023 en de index van opdrachtnemers en kopers:`, packLink: 'datapakket per land',
    footer: 'Gegevens: gunningsaankondigingen op <a href="https://ted.europa.eu">TED</a> (eForms, gepubliceerd sinds 25 okt. 2023), © Europese Unie, hergebruikt volgens <a href="https://eur-lex.europa.eu/eli/dec/2011/833/oj">Besluit 2011/833/EU van de Commissie</a>. Einddata zijn schattingen uit de aankondiging (einddatum, of start + looptijd); controleer de aankondiging. Niet verbonden aan de EU.',
  },
  de: {
    brand: 'Re-tender Radar',
    tagline: 'auslaufende öffentliche Aufträge, damit Sie vor der Ausschreibung bereit sind',
    homeTitle: 'Auslaufende öffentliche Aufträge in Belgien, den Niederlanden, Luxemburg, Frankreich und Deutschland',
    homeH1: 'Öffentliche Aufträge, die in den nächsten 18 Monaten auslaufen',
    homeDesc: (n, until) => `${n} öffentliche Aufträge in der EU laufen bis ${until} aus: Auftraggeber, bisheriger Auftragnehmer und Auftragswert, nach Land und Branche. Kostenloser Kalender (.ics) und CSV aus TED-Vergabebekanntmachungen.`,
    homeIntro: 'Wenn ein öffentlicher Auftrag ausläuft, veröffentlicht der Auftraggeber die neue Ausschreibung meist 3 bis 9 Monate vorher. Diese Liste zeigt über TED vergebene Aufträge, die bald auslaufen: wer einkauft, wer den Auftrag jetzt hält und zu welchem Wert. Sprechen Sie den Auftraggeber an oder suchen Sie einen Partner, bevor die Ausschreibung erscheint.',
    countryTitle: (c) => `Auslaufende öffentliche Aufträge ${c}, nach Branche`,
    countryH1: (c) => `Öffentliche Aufträge ${c}, die in den nächsten 18 Monaten auslaufen`,
    countryDesc: (c, n, until) => `${n} öffentliche Aufträge ${c} laufen bis ${until} aus. Auftraggeber, bisheriger Auftragnehmer und Auftragswert je Branche, mit kostenlosem Kalender.`,
    countryIntro: (c, n, v, until) => `${n} ${c} vergebene und auf TED veröffentlichte öffentliche Aufträge laufen bis ${until} aus${v ? `, mit einem vergebenen Gesamtwert von ${v}` : ''}. Wählen Sie eine Branche, um jeden Auftrag mit Auftraggeber und bisherigem Auftragnehmer zu sehen.`,
    divTitle: (s, c) => `${s}: auslaufende öffentliche Aufträge ${c} (18 Monate)`,
    divH1: (s, c) => `${s}: auslaufende Aufträge ${c}`,
    divDesc: (s, c, n, until) => `${n} öffentliche Aufträge (${s}) ${c} laufen bis ${until} aus, mit Auftraggeber, Auftragnehmer und Auftragswert. Kostenloser .ics-Kalender und CSV.`,
    divIntro: (s, c, n, first, until, v) => `${n} öffentliche Aufträge (${s}) ${c} laufen zwischen ${first} und ${until} aus${v ? ` (vergebener Gesamtwert: ${v})` : ''}. Der Auftraggeber veröffentlicht die neue Ausschreibung meist 3 bis 9 Monate vor dem Ende.`,
    topBuyers: 'Auftraggeber mit den meisten auslaufenden Aufträgen:', topIncumbents: 'Auftragnehmer, die die meisten davon halten:',
    country: 'Land', contracts: 'Auslaufende Aufträge', cpv: 'CPV', sector: 'Branche', feeds: 'Feeds', calendar: 'Kalender',
    ends: 'Ende (geschätzt)', watchFrom: 'beobachten ab', contract: 'Auftrag', buyer: 'Auftraggeber', incumbent: 'Bisheriger Auftragnehmer', value: 'Auftragswert',
    framework: 'Rahmenvereinbarung', subscribe: 'Im Kalender abonnieren (.ics)', downloadCsv: 'CSV herunterladen',
    feedNote: 'Die Kalender setzen jeden Auftrag auf den Tag, ab dem Sie ihn beobachten sollten (6 Monate vor dem geschätzten Ende).',
    updated: (d) => `Aktualisiert am ${d}.`, shown: (k, n) => `Die ${k} nächsten von ${n} Aufträgen; CSV und Kalender enthalten alle.`,
    count: (n) => `${n} Aufträge.`,
    packCta: (c) => `Alle Branchen ${c} in einer Tabelle, mit allen Vergaben seit Oktober 2023 und den Verzeichnissen der Auftragnehmer und Auftraggeber:`, packLink: 'Länder-Datenpaket',
    footer: 'Daten: Vergabebekanntmachungen auf <a href="https://ted.europa.eu">TED</a> (eForms, veröffentlicht seit 25. Okt. 2023), © Europäische Union, weiterverwendet gemäß <a href="https://eur-lex.europa.eu/eli/dec/2011/833/oj">Beschluss 2011/833/EU der Kommission</a>. Enddaten sind Schätzungen aus der Bekanntmachung (Enddatum oder Beginn + Laufzeit); prüfen Sie die Bekanntmachung. Nicht mit der EU verbunden.',
  },
};
