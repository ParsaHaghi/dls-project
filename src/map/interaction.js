/**
 * German Learning RPG MVP - Interactive Object & Vocabulary Registry (interaction.js)
 * 
 * Manages inspectable world props, German A1/A2 learning vocabulary dialogues,
 * grammatical articles (der/die/das), plural forms, contextual sentences,
 * grammar/cultural tips, and discovery rewards across all interior and exterior scenes.
 */

import { TILE_TYPES, getTile, getTileById, getTileByKey } from './tile-registry.js';

export const ARTICLE_GENDER = {
  DER: 'maskulin',
  DIE: 'feminin',
  DAS: 'neutral',
  PLURAL: 'plural'
};

export const GENDER_COLORS = {
  maskulin: '#3b82f6', // Blue for "der"
  feminin: '#ef4444',  // Red/Rose for "die"
  neutral: '#10b981',  // Green for "das"
  plural: '#f59e0b'    // Gold for plural "die"
};

/**
 * Master Catalog of Inspectable German Learning Props & Furniture
 */
export const PROP_VOCABULARY_REGISTRY = {
  // ===========================================================================
  // 1. SUPERMARKET & RETAIL PROPS
  // ===========================================================================
  SUPERMARKET_PFANDAUTOMAT: {
    tileKey: 'SUPERMARKET_PFANDAUTOMAT',
    tileId: 284,
    article: 'der',
    gender: 'maskulin',
    word: 'Pfandautomat',
    fullGerman: 'der Pfandautomat',
    plural: 'die Pfandautomaten',
    english: 'bottle deposit machine',
    sentenceDe: 'Ich gebe die leeren Flaschen in den Pfandautomaten und erhalte den Pfandbon.',
    sentenceEn: 'I put the empty bottles into the deposit machine and receive the deposit slip.',
    grammarTipTitle: 'Akkusativ maskulin & Komposita',
    grammarTipText: '„Der Pfandautomat“ setzt sich aus „das Pfand“ und „der Automat“ zusammen. Bei zusammengesetzten Nomen bestimmt das letzte Wort das Genus (der Automat ➔ der Pfandautomat). Im Akkusativ: „in den Pfandautomaten“.',
    culturalNote: 'In Deutschland gibt es ein Einweg- (25 Cent) und Mehrweg-Pfandsystem (8–15 Cent). Fast jeder Supermarkt besitzt Pfandautomaten am Eingang.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_PRODUCE_BIN: {
    tileKey: 'SUPERMARKET_PRODUCE_BIN',
    tileId: 282,
    article: 'die',
    gender: 'feminin',
    word: 'Gemüsekiste',
    fullGerman: 'die Gemüsekiste',
    plural: 'die Gemüsekisten',
    english: 'produce crate / vegetable box',
    sentenceDe: 'In der Gemüsekiste liegen frische Karotten, Äpfel und Bio-Kartoffeln.',
    sentenceEn: 'In the vegetable crate are fresh carrots, apples, and organic potatoes.',
    grammarTipTitle: 'Feminine Nomen auf -e & Plural mit -n',
    grammarTipText: 'Fast alle Nomen auf „-e“ sind feminin und bilden den Plural mit „-n“: die Kiste ➔ die Kisten.',
    culturalNote: 'Wochenmärkte und Supermärkte in Deutschland bieten eine große Auswahl an regionalem und saisonalem Gemüse.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_DAIRY_CASE: {
    tileKey: 'SUPERMARKET_DAIRY_CASE',
    tileId: 283,
    article: 'das',
    gender: 'neutral',
    word: 'Kühlregal',
    fullGerman: 'das Kühlregal',
    plural: 'die Kühlregale',
    english: 'dairy refrigerated case',
    sentenceDe: 'Im Kühlregal stehen frische Vollmilch, Butter, Naturjoghurt und deutscher Bergkäse.',
    sentenceEn: 'In the refrigerated shelf are fresh whole milk, butter, natural yogurt, and German mountain cheese.',
    grammarTipTitle: 'Neutrale Nomen & Plural mit -e',
    grammarTipText: '„Das Regal“ ist neutral. Zusammensetzungen wie „das Kühlregal“ bleiben neutral und bilden den Plural mit „-e“: die Kühlregale.',
    culturalNote: 'Milchprodukte wie Quark und Schmand sind wesentliche Zutaten der traditionellen deutschen Küche.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_AISLE_SHELF: {
    tileKey: 'SUPERMARKET_AISLE_SHELF',
    tileId: 285,
    article: 'das',
    gender: 'neutral',
    word: 'Warenregal',
    fullGerman: 'das Warenregal',
    plural: 'die Warenregale',
    english: 'supermarket grocery shelf',
    sentenceDe: 'Im Warenregal findet man Nudeln, Reis, Mehl, Zucker und Tomatensauce.',
    sentenceEn: 'On the grocery shelf you can find pasta, rice, flour, sugar, and tomato sauce.',
    grammarTipTitle: 'Dativ nach lokalen Präpositionen (in + dem = im)',
    grammarTipText: 'Wo findet man die Waren? ➔ Im (in dem) Warenregal (Dativ neutral).',
    culturalNote: 'In deutschen Supermärkten sind Grundnahrungsmittel nach Warengruppen geordnet und mit Preisen am Regalrand ausgezeichnet.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_CART_BAY: {
    tileKey: 'SUPERMARKET_CART_BAY',
    tileId: 286,
    article: 'der',
    gender: 'maskulin',
    word: 'Einkaufswagen',
    fullGerman: 'der Einkaufswagen',
    plural: 'die Einkaufswagen',
    english: 'shopping cart / cart bay',
    sentenceDe: 'Man steckt eine Ein-Euro-Münze in den Einkaufswagen, um die Kette zu lösen.',
    sentenceEn: 'You insert a one-euro coin into the shopping cart to release the chain.',
    grammarTipTitle: 'Maskuline Nomen auf -en & unveränderter Plural',
    grammarTipText: 'Maskuline Nomen auf „-en“ bleiben im Plural oft unverändert: der Wagen ➔ die Wagen, der Einkaufswagen ➔ die Einkaufswagen.',
    culturalNote: 'Einkaufswagen werden in Deutschland fast immer mit einer Pfandmünze (1€ oder 50 Cent) oder einem Plastikchip gesichert.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_BASKET_STACK: {
    tileKey: 'SUPERMARKET_BASKET_STACK',
    tileId: 287,
    article: 'der',
    gender: 'maskulin',
    word: 'Einkaufskorb',
    fullGerman: 'der Einkaufskorb',
    plural: 'die Einkaufskörbe',
    english: 'shopping basket',
    sentenceDe: 'Für den kleinen Einkauf nehme ich einen roten Einkaufskorb am Eingang.',
    sentenceEn: 'For quick shopping, I take a red shopping basket at the entrance.',
    grammarTipTitle: 'Umlaut im Plural (Korb ➔ Körbe)',
    grammarTipText: 'Maskuline Nomen mit Stammvokal „o“ bilden den Plural oft mit Umlaut „ö“ + „-e“: der Korb ➔ die Körbe.',
    culturalNote: 'Körbe eignen sich hervorragend für den schnellen Einkauf zwischendurch.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_CHECKOUT_LANE: {
    tileKey: 'SUPERMARKET_CHECKOUT_LANE',
    tileId: 288,
    article: 'das',
    gender: 'neutral',
    word: 'Kassenband',
    fullGerman: 'das Kassenband',
    plural: 'die Kassenbänder',
    english: 'checkout conveyor belt',
    sentenceDe: 'Die Kundin legt ihre Einkäufe auf das Kassenband und legt einen Warentrenner dahinter.',
    sentenceEn: 'The customer places her groceries on the conveyor belt and puts a grocery divider behind them.',
    grammarTipTitle: 'Akkusativ & Plural mit -er (Band ➔ Bänder)',
    grammarTipText: '„Auf das Kassenband“ steht im Akkusativ (Richtung/Wohin?). Der Plural lautet „die Kassenbänder“ (Umlaut + -er).',
    culturalNote: 'Das Benutzen des Warentrenners („Warentrennholz“) gilt an deutschen Kassen als geschätzte Höflichkeit.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_PROMO_ENDCAP: {
    tileKey: 'SUPERMARKET_PROMO_ENDCAP',
    tileId: 289,
    article: 'der',
    gender: 'maskulin',
    word: 'Aktionsaufsteller',
    fullGerman: 'der Aktionsaufsteller',
    plural: 'die Aktionsaufsteller',
    english: 'promotional display endcap',
    sentenceDe: 'Auf dem Aktionsaufsteller gibt es heute Schweizer Schokolade und Kaffee im Sonderangebot.',
    sentenceEn: 'On the promo display today there is Swiss chocolate and coffee on special offer.',
    grammarTipTitle: 'Dativ-Präpositionen (auf dem / im)',
    grammarTipText: '„Auf dem Aktionsaufsteller“ (Dativ maskulin) und „im Sonderangebot“ (in dem Sonderangebot, Dativ neutral).',
    culturalNote: 'Wöchentliche Prospekte mit Sonderangeboten werden in Deutschland von vielen Haushalten studiert.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_MAGAZINE_KIOSK: {
    tileKey: 'SUPERMARKET_MAGAZINE_KIOSK',
    tileId: 290,
    article: 'der',
    gender: 'maskulin',
    word: 'Zeitschriftenständer',
    fullGerman: 'der Zeitschriftenständer',
    plural: 'die Zeitschriftenständer',
    english: 'revolving magazine kiosk',
    sentenceDe: 'Am Zeitschriftenständer blättert ein Kunde in einer Kochzeitschrift.',
    sentenceEn: 'At the magazine stand, a customer browses through a cooking magazine.',
    grammarTipTitle: 'Präposition „an + dem“ = „am“',
    grammarTipText: '„Am Zeitschriftenständer“ verbindet die lokale Präposition „an“ mit dem Dativ-Artikel „dem“: an + dem = am.',
    culturalNote: 'In Deutschland herrscht die Buchpreisbindung, sodass Bücher überall genau den gleichen Preis haben.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },
  SUPERMARKET_CHECKOUT_COUNTER: {
    tileKey: 'SUPERMARKET_CHECKOUT_COUNTER',
    tileId: 244,
    article: 'die',
    gender: 'feminin',
    word: 'Kasse',
    fullGerman: 'die Kasse',
    plural: 'die Kassen',
    english: 'checkout counter / cash register',
    sentenceDe: 'An der Kasse frage ich höflich: „Kann ich bitte mit Karte bezahlen?“',
    sentenceEn: 'At the register I ask politely: "Can I please pay with card?"',
    grammarTipTitle: 'Höfliche Fragen beim Bezahlen',
    grammarTipText: '„Zahlen, bitte!“ oder „Kann ich mit Karte zahlen?“ sind alltägliche Redewendungen an der Kasse.',
    culturalNote: 'Kartenzahlung (Girocard/Debitkarte) ist in Deutschland inzwischen überall verbreitet, aber Bargeld bleibt beliebt.',
    category: 'supermarket',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 2. CAFÉ & BEVERAGE PROPS
  // ===========================================================================
  CAFE_ESPRESSO_GRINDER: {
    tileKey: 'CAFE_ESPRESSO_GRINDER',
    tileId: 276,
    article: 'die',
    gender: 'feminin',
    word: 'Kaffeemühle',
    fullGerman: 'die Kaffeemühle',
    plural: 'die Kaffeemühlen',
    english: 'espresso coffee grinder',
    sentenceDe: 'Die Kaffeemühle mahlt aromatische Bohnen frisch für jeden Espresso.',
    sentenceEn: 'The coffee grinder grinds aromatic beans fresh for every espresso.',
    grammarTipTitle: 'Zusammengesetzte Nomen (der Kaffee + die Mühle)',
    grammarTipText: 'Das Grundwort „die Mühle“ bestimmt das Genus: die Kaffeemühle. Plural mit „-n“: die Kaffeemühlen.',
    culturalNote: '„Kaffee und Kuchen“ am Nachmittag ist ein fester Bestandteil der deutschen Gemütlichkeit.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_ESPRESSO_BAR: {
    tileKey: 'CAFE_ESPRESSO_BAR',
    tileId: 247,
    article: 'die',
    gender: 'feminin',
    word: 'Espresso-Bar',
    fullGerman: 'die Espresso-Bar',
    plural: 'die Espresso-Bars',
    english: 'espresso bar counter',
    sentenceDe: 'An der Espresso-Bar bestellt der Gast einen Cappuccino mit Hafermilch.',
    sentenceEn: 'At the espresso bar, the guest orders a cappuccino with oat milk.',
    grammarTipTitle: 'Akkusativ maskulin: einen Cappuccino',
    grammarTipText: '„Bestellen“ verlangt den Akkusativ: der Cappuccino ➔ „Ich bestelle einen Cappuccino, bitte.“',
    culturalNote: 'In modernen deutschen Cafés sind pflanzliche Milchalternativen wie Hafer- oder Mandelmilch Standard.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_PASTRY_VITRINE: {
    tileKey: 'CAFE_PASTRY_VITRINE',
    tileId: 271,
    article: 'die',
    gender: 'feminin',
    word: 'Kuchenvitrine',
    fullGerman: 'die Kuchenvitrine',
    plural: 'die Kuchenvitrinen',
    english: 'pastry glass display case',
    sentenceDe: 'In der beleuchteten Kuchenvitrine stehen Sachertorte, Käsekuchen und Himbeertörtchen.',
    sentenceEn: 'In the illuminated pastry vitrine are Sachertorte, cheesecake, and raspberry tarts.',
    grammarTipTitle: 'Dativ feminin: in der Kuchenvitrine',
    grammarTipText: 'Wo stehen die Torten? ➔ In der Kuchenvitrine (in + die Vitrine ➔ in der Vitrine).',
    culturalNote: 'Deutscher Käsekuchen wird traditionell mit frischem Quark zubereitet, nicht mit Frischkäse.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_TABLE_SQUARE: {
    tileKey: 'CAFE_TABLE_SQUARE',
    tileId: 248,
    article: 'der',
    gender: 'maskulin',
    word: 'Bistrotisch',
    fullGerman: 'der Bistrotisch',
    plural: 'die Bistrotische',
    english: 'square café bistro table',
    sentenceDe: 'Am quadratischen Bistrotisch trinken zwei Studentinnen heiße Schokolade.',
    sentenceEn: 'At the square bistro table, two students drink hot chocolate.',
    grammarTipTitle: 'Adjektivdeklination im Dativ maskulin (-en)',
    grammarTipText: '„an dem quadratischen Bistrotisch“: Nach dem bestimmten Artikel im Dativ endet das Adjektiv immer auf „-en“.',
    culturalNote: 'Cafés sind beliebte Treffpunkte zum Lernen, Arbeiten oder Plaudern.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_CHAIR_UPHOLSTERED: {
    tileKey: 'CAFE_CHAIR_UPHOLSTERED',
    tileId: 249,
    article: 'der',
    gender: 'maskulin',
    word: 'Polsterstuhl',
    fullGerman: 'der Polsterstuhl',
    plural: 'die Polsterstühle',
    english: 'upholstered café chair',
    sentenceDe: 'Der bequeme Polsterstuhl aus Leder lädt zum stundenlangen Lesen ein.',
    sentenceEn: 'The comfortable leather upholstered chair invites you to read for hours.',
    grammarTipTitle: 'Umlaut-Plural (der Stuhl ➔ die Stühle)',
    grammarTipText: 'Maskuline Nomen auf „-uhl“ bilden den Plural mit Umlaut „ü“ + „-e“: der Stuhl ➔ die Stühle, der Polsterstuhl ➔ die Polsterstühle.',
    culturalNote: 'Wiener Kaffeehauskultur und Berliner Café-Flair prägen das Ambiente moderner Cafés.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_BOOTH_TABLE: {
    tileKey: 'CAFE_BOOTH_TABLE',
    tileId: 274,
    article: 'die',
    gender: 'feminin',
    word: 'Sitzecke',
    fullGerman: 'die Sitzecke',
    plural: 'die Sitzecken',
    english: 'café booth table & bench',
    sentenceDe: 'In der roten Sitzecke machen es sich die Gäste mit warmem Tee gemütlich.',
    sentenceEn: 'In the red booth seating area, guests make themselves comfortable with hot tea.',
    grammarTipTitle: 'Reflexive Verben: sich gemütlich machen',
    grammarTipText: '„Sich etwas gemütlich machen“: Ich mache es mir gemütlich, wir machen es uns gemütlich.',
    culturalNote: '„Gemütlichkeit“ ist ein deutsches Wort, das Wohlbehagen und entspannte Geselligkeit beschreibt.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_MENU_EASEL: {
    tileKey: 'CAFE_MENU_EASEL',
    tileId: 275,
    article: 'die',
    gender: 'feminin',
    word: 'Menüstaffelei',
    fullGerman: 'die Menüstaffelei',
    plural: 'die Menüstaffeleien',
    english: 'chalkboard menu easel',
    sentenceDe: 'Auf der Menüstaffelei steht das Tagesangebot: „Frischer Apfelkuchen mit Sahne für 4,50 €“.',
    sentenceEn: 'On the menu easel is today\'s special: "Fresh apple pie with cream for €4.50".',
    grammarTipTitle: 'Preise auf Deutsch nennen',
    grammarTipText: '„4,50 €“ spricht man: „Vier Euro fünfzig“ oder „Vier Euro und fünfzig Cent“.',
    culturalNote: 'Handgeschriebene Kreidetafeln zeigen die saisonalen Empfehlungen des Baristas.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_COAT_RACK: {
    tileKey: 'CAFE_COAT_RACK',
    tileId: 272,
    article: 'der',
    gender: 'maskulin',
    word: 'Kleiderständer',
    fullGerman: 'der Kleiderständer',
    plural: 'die Kleiderständer',
    english: 'coat rack / coat tree',
    sentenceDe: 'Die Besucher hängen ihre nassen Wintermäntel und Schals an den Kleiderständer.',
    sentenceEn: 'Visitors hang their wet winter coats and scarves on the coat rack.',
    grammarTipTitle: 'Wechselpräpositionen (an + Akkusativ = wohin?)',
    grammarTipText: 'Wohin hängen sie die Mäntel? ➔ An den Kleiderständer (Akkusativ maskulin: an + den).',
    culturalNote: 'In Restaurants und Cafés in Deutschland findet man Garderobenständer direkt im Eingangsbereich.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_MAGAZINE_RACK: {
    tileKey: 'CAFE_MAGAZINE_RACK',
    tileId: 273,
    article: 'der',
    gender: 'maskulin',
    word: 'Zeitungsständer',
    fullGerman: 'der Zeitungsständer',
    plural: 'die Zeitungsständer',
    english: 'wooden newspaper rack',
    sentenceDe: 'Im hölzernen Zeitungsständer liegen überregionale Tageszeitungen zur freien Lektüre bereit.',
    sentenceEn: 'In the wooden newspaper rack, national daily newspapers are available for reading.',
    grammarTipTitle: 'Dativ-Zusammensetzung (in + dem = im)',
    grammarTipText: '„Im hölzernen Zeitungsständer“: Adjektivendung „-en“ nach bestimmtem Dativ-Artikel.',
    culturalNote: 'Viele traditionelle Cafés abonnieren mehrere Zeitungen, die an Holzhaltern befestigt sind.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },
  CAFE_BAR_STOOL: {
    tileKey: 'CAFE_BAR_STOOL',
    tileId: 270,
    article: 'der',
    gender: 'maskulin',
    word: 'Barhocker',
    fullGerman: 'der Barhocker',
    plural: 'die Barhocker',
    english: 'leather bar stool',
    sentenceDe: 'Auf dem hohen Barhocker plaudert der Gast mit dem Barista über Kaffeeröstungen.',
    sentenceEn: 'On the tall bar stool, the guest chats with the barista about coffee roasts.',
    grammarTipTitle: 'Dativ maskulin (auf dem)',
    grammarTipText: 'Wo sitzt der Gast? ➔ Auf dem hohen Barhocker (Dativ maskulin).',
    culturalNote: 'An der Theke kann man in deutschen Städten oft schnell im Stehen oder auf Hocker einen Espresso trinken.',
    category: 'cafe',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 3. BAKERY & BREAD SHOP PROPS
  // ===========================================================================
  BAKERY_PRETZEL_WARMER: {
    tileKey: 'BAKERY_PRETZEL_WARMER',
    tileId: 279,
    article: 'der',
    gender: 'maskulin',
    word: 'Brezelwärmer',
    fullGerman: 'der Brezelwärmer',
    plural: 'die Brezelwärmer',
    english: 'pretzel warmer display',
    sentenceDe: 'Der Brezelwärmer hält knusprige bayerische Laugenbrezeln mit grobem Salz warm.',
    sentenceEn: 'The pretzel warmer keeps crispy Bavarian pretzels with coarse salt warm.',
    grammarTipTitle: 'Maskuline Nomen auf -er & unveränderter Plural',
    grammarTipText: 'Nomen auf „-er“ ändern im Plural meist nur den Artikel: der Brezelwärmer ➔ die Brezelwärmer.',
    culturalNote: 'Laugengebäck wie Brezeln, Laugenstangen und Laugencroissants sind deutsche Bäckerei-Klassiker.',
    category: 'bakery',
    rewardXp: 10,
    rewardCoins: 5
  },
  BAKERY_PREP_TABLE: {
    tileKey: 'BAKERY_PREP_TABLE',
    tileId: 277,
    article: 'der',
    gender: 'maskulin',
    word: 'Backtisch',
    fullGerman: 'der Backtisch',
    plural: 'die Backtische',
    english: 'baker dough preparation table',
    sentenceDe: 'Auf dem mehligen Backtisch rollt der Bäcker den Teig mit einem Nudelholz aus.',
    sentenceEn: 'On the floury baking table, the baker rolls out the dough with a rolling pin.',
    grammarTipTitle: 'Substantive mit -tisch (der Esstisch, der Backtisch)',
    grammarTipText: 'Alle Zusammensetzungen mit „-tisch“ sind maskulin (der Tisch) und bilden den Plural mit „-e“ (die Tische).',
    culturalNote: 'Deutsches Brot wird nach alter Handwerkstradition aus Natursauerteig und Getreide gebacken.',
    category: 'bakery',
    rewardXp: 10,
    rewardCoins: 5
  },
  BAKERY_FLOUR_SACKS: {
    tileKey: 'BAKERY_FLOUR_SACKS',
    tileId: 278,
    article: 'der',
    gender: 'maskulin',
    word: 'Mehlsack',
    fullGerman: 'der Mehlsack',
    plural: 'die Mehlsäcke',
    english: 'flour sack (Type 405/550)',
    sentenceDe: 'Die schweren Mehlsäcke enthalten feinstes Weizen- und Roggenmehl für die Backstube.',
    sentenceEn: 'The heavy flour sacks contain the finest wheat and rye flour for the bakery.',
    grammarTipTitle: 'Plural mit Umlaut (Sack ➔ Säcke)',
    grammarTipText: 'der Sack ➔ die Säcke, der Mehlsack ➔ die Mehlsäcke. Dativ Plural: „in den Mehlsäcken“.',
    culturalNote: 'In Deutschland werden Mehle nach Typen klassifiziert (z.B. Type 405 für Kuchen, Type 1050 für Vollkornbrot).',
    category: 'bakery',
    rewardXp: 10,
    rewardCoins: 5
  },
  BAKERY_RUSTIC_BREAD_RACK: {
    tileKey: 'BAKERY_RUSTIC_BREAD_RACK',
    tileId: 280,
    article: 'das',
    gender: 'neutral',
    word: 'Brotregal',
    fullGerman: 'das Brotregal',
    plural: 'die Brotregale',
    english: 'rustic wooden bread rack',
    sentenceDe: 'Im rustikalen Brotregal duftet es herrlich nach knusprigem Bauernbrot und Sonnenblumenbrot.',
    sentenceEn: 'In the rustic bread rack it smells wonderfully of crispy farmer\'s bread and sunflower seed bread.',
    grammarTipTitle: 'Unpersönliche Ausdrücke: „Es duftet nach...“',
    grammarTipText: '„Es duftet nach + Dativ“: Es duftet nach frischem Brot (das Brot ➔ nach frischem Brot).',
    culturalNote: 'Die deutsche Brotkultur mit über 3.000 verschiedenen Brotsorten ist als immaterielles UNESCO-Kulturerbe anerkannt.',
    category: 'bakery',
    rewardXp: 10,
    rewardCoins: 5
  },
  BAKERY_BRICK_OVEN_RUSTIC: {
    tileKey: 'BAKERY_BRICK_OVEN_RUSTIC',
    tileId: 281,
    article: 'der',
    gender: 'maskulin',
    word: 'Holzbackofen',
    fullGerman: 'der Holzbackofen',
    plural: 'die Holzbacköfen',
    english: 'traditional wood-fired brick oven',
    sentenceDe: 'Im glühenden Holzbackofen wird das Krustenbrot bei hoher Hitze goldbraun gebacken.',
    sentenceEn: 'In the glowing wood-fired oven, the crusty bread is baked golden brown at high heat.',
    grammarTipTitle: 'Passiv Präsens: „wird gebacken“',
    grammarTipText: 'Passivform: Subjekt + wird + Partizip II (Das Brot wird vom Bäcker im Ofen gebacken).',
    culturalNote: 'Holzofenbrot hat durch die direkte Hitze des Schamottesteins eine besonders aromatische Kruste.',
    category: 'bakery',
    rewardXp: 10,
    rewardCoins: 5
  },
  BAKERY_PASTRY_DISPLAY: {
    tileKey: 'BAKERY_PASTRY_DISPLAY',
    tileId: 246,
    article: 'die',
    gender: 'feminin',
    word: 'Kuchentheke',
    fullGerman: 'die Kuchentheke',
    plural: 'die Kuchentheken',
    english: 'cake display counter',
    sentenceDe: 'An der Kuchentheke wählt die Kundin zwei Stücke Apfelstrudel und eine Nussecke aus.',
    sentenceEn: 'At the cake counter, the customer selects two pieces of apple strudel and a nut corner.',
    grammarTipTitle: 'Zahlen & Mengenangaben: zwei Stücke',
    grammarTipText: '„Ein Stück Kuchen, zwei Stücke Kuchen“ (das Stück ➔ die Stücke).',
    culturalNote: 'Nussecken, Bienenstich und Franzbrötchen sind typisch deutsches Feingebäck.',
    category: 'bakery',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 4. PLAYER HOUSE & APARTMENT PROPS
  // ===========================================================================
  HOUSE_BED_DOUBLE: {
    tileKey: 'HOUSE_BED_DOUBLE',
    tileId: 259,
    article: 'das',
    gender: 'neutral',
    word: 'Doppelbett',
    fullGerman: 'das Doppelbett',
    plural: 'die Doppelbetten',
    english: 'comfortable double bed',
    sentenceDe: 'Im gemütlichen Doppelbett erholt sich der Spieler nach einem lehrreichen Abenteuertag.',
    sentenceEn: 'In the cozy double bed, the player rests after an educational adventure day.',
    grammarTipTitle: 'Neutrale Nomen & Plural mit -en (Bett ➔ Betten)',
    grammarTipText: 'das Bett ➔ die Betten, das Doppelbett ➔ die Doppelbetten.',
    culturalNote: 'Deutsche Betten haben meist separate Bettdecken für zwei Personen statt einer großen gemeinsamen Decke.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_STUDY_DESK_PC: {
    tileKey: 'HOUSE_STUDY_DESK_PC',
    tileId: 293,
    article: 'der',
    gender: 'maskulin',
    word: 'Schreibtisch',
    fullGerman: 'der Schreibtisch',
    plural: 'die Schreibtische',
    english: 'study desk with PC & German dictionary',
    sentenceDe: 'Am Schreibtisch lerne ich jeden Tag fleißig deutsche Grammatik und Vokabeln am Computer.',
    sentenceEn: 'At the study desk I diligently learn German grammar and vocabulary on the computer every day.',
    grammarTipTitle: 'Lokale Angaben: „am Schreibtisch sitzen“',
    grammarTipText: '„am Schreibtisch“ = an + dem Schreibtisch (Dativ). Wohin setze ich mich? ➔ An den Schreibtisch (Akkusativ).',
    culturalNote: 'Ein ruhiger Schreibtisch ist der ideale Ort für konzentriertes Deutschlernen und Üben.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_BOOKSHELF_FULL: {
    tileKey: 'HOUSE_BOOKSHELF_FULL',
    tileId: 294,
    article: 'das',
    gender: 'neutral',
    word: 'Bücherregal',
    fullGerman: 'das Bücherregal',
    plural: 'die Bücherregale',
    english: 'large bookshelf library',
    sentenceDe: 'Das große Bücherregal ist gefüllt mit deutschen Grammatikbüchern, Wörterbüchern und Romanen.',
    sentenceEn: 'The large bookshelf is filled with German grammar books, dictionaries, and novels.',
    grammarTipTitle: 'Zusammengesetzte Nomen mit Plural-Bestandteil',
    grammarTipText: '„das Buch“ (Plural: die Bücher) + „das Regal“ = das Bücherregal.',
    culturalNote: 'Der Duden ist das maßgebliche Nachschlagewerk für deutsche Rechtschreibung und Grammatik.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_WARDROBE_MIRROR: {
    tileKey: 'HOUSE_WARDROBE_MIRROR',
    tileId: 291,
    article: 'der',
    gender: 'maskulin',
    word: 'Kleiderschrank',
    fullGerman: 'der Kleiderschrank',
    plural: 'die Kleiderschränke',
    english: 'wooden wardrobe with full-length mirror',
    sentenceDe: 'Im geräumigen Kleiderschrank hängen saubere Hemden, Hosen, Pullover und Jacken.',
    sentenceEn: 'In the spacious wardrobe hang clean shirts, trousers, sweaters, and jackets.',
    grammarTipTitle: 'Umlaut-Plural (Schrank ➔ Schränke)',
    grammarTipText: 'der Schrank ➔ die Schränke, der Kleiderschrank ➔ die Kleiderschränke.',
    culturalNote: '„Kleider machen Leute“ ist ein bekanntes deutsches Sprichwort (nach der Novelle von Gottfried Keller).',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_NIGHTSTAND_LAMP: {
    tileKey: 'HOUSE_NIGHTSTAND_LAMP',
    tileId: 292,
    article: 'die',
    gender: 'feminin',
    word: 'Nachttischlampe',
    fullGerman: 'die Nachttischlampe',
    plural: 'die Nachttischlampen',
    english: 'nightstand reading lamp',
    sentenceDe: 'Die Nachttischlampe spendet sanftes, warmes Licht zum Lesen vor dem Einschlafen.',
    sentenceEn: 'The nightstand lamp provides soft, warm light for reading before falling asleep.',
    grammarTipTitle: 'Substantivierte Verben (das Einschlafen)',
    grammarTipText: '„vor dem Einschlafen“: Verben können durch Artikel zu Nomen werden (einschlafen ➔ das Einschlafen, Dativ: dem Einschlafen).',
    culturalNote: 'Gute-Nacht-Geschichten und Abendlektüre gehören für viele zum entspannten Ausklang des Tages.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_REFRIGERATOR_MODERN: {
    tileKey: 'HOUSE_REFRIGERATOR_MODERN',
    tileId: 295,
    article: 'der',
    gender: 'maskulin',
    word: 'Kühlschrank',
    fullGerman: 'der Kühlschrank',
    plural: 'die Kühlschränke',
    english: 'stainless steel modern refrigerator',
    sentenceDe: 'Im modernen Kühlschrank lagern frische Lebensmittel, Käse, Saft und Mineralwasser.',
    sentenceEn: 'In the modern refrigerator, fresh food, cheese, juice, and mineral water are stored.',
    grammarTipTitle: 'Präfix „kühl-“ (kühl + der Schrank = der Kühlschrank)',
    grammarTipText: 'Zusammensetzung aus Adjektiv „kühl“ und Nomen „der Schrank“. Plural: die Kühlschränke.',
    culturalNote: 'Mineralwasser mit Kohlensäure („Sprudelwasser“) ist in Deutschland das beliebteste Erfrischungsgetränk.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_KITCHEN_SINK: {
    tileKey: 'HOUSE_KITCHEN_SINK',
    tileId: 296,
    article: 'die',
    gender: 'feminin',
    word: 'Küchenspüle',
    fullGerman: 'die Küchenspüle',
    plural: 'die Küchenspülen',
    english: 'kitchen sink with water tap',
    sentenceDe: 'An der Küchenspüle spült man Teller, Tassen und Kochtöpfe mit heißem Wasser ab.',
    sentenceEn: 'At the kitchen sink, plates, cups, and cooking pots are washed with hot water.',
    grammarTipTitle: 'Trennbare Verben (abspülen: spült ... ab)',
    grammarTipText: '„abspülen“ ist ein trennbares Verb: Ich spüle das Geschirr ab. Er spült die Tasse ab.',
    culturalNote: 'Deutsches Leitungswasser hat Trinkwasserqualität und wird streng kontrolliert.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_ARMCHAIR_COZY: {
    tileKey: 'HOUSE_ARMCHAIR_COZY',
    tileId: 297,
    article: 'der',
    gender: 'maskulin',
    word: 'Lesesessel',
    fullGerman: 'der Lesesessel',
    plural: 'die Lesesessel',
    english: 'cozy armchair with warm blanket',
    sentenceDe: 'Im bequemen Lesesessel entspannt man sich am Wochenende mit einer Tasse Kaffee.',
    sentenceEn: 'In the comfortable armchair one relaxes on the weekend with a cup of coffee.',
    grammarTipTitle: 'Maskuline Nomen auf -el (der Sessel ➔ die Sessel)',
    grammarTipText: 'der Sessel ➔ die Sessel, der Lesesessel ➔ die Lesesessel (keine Pluralendung).',
    culturalNote: 'Das Wochenende („das Wochenende“) beginnt in Deutschland am Freitagabend und dient der Erholung.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_WALL_ARTWORK: {
    tileKey: 'HOUSE_WALL_ARTWORK',
    tileId: 298,
    article: 'das',
    gender: 'neutral',
    word: 'Wandgemälde',
    fullGerman: 'das Wandgemälde',
    plural: 'die Wandgemälde',
    english: 'framed landscape wall painting',
    sentenceDe: 'Das gerahmte Wandgemälde zeigt eine idyllische Berglandschaft in den bayerischen Alpen.',
    sentenceEn: 'The framed wall painting shows an idyllic mountain landscape in the Bavarian Alps.',
    grammarTipTitle: 'Neutrale Nomen mit Präfix Ge- (das Gemälde)',
    grammarTipText: 'Kollektivbildungen mit Ge- sind meist neutral: das Gemälde, das Gebirge, das Gebäude. Plural: die Gemälde.',
    culturalNote: 'Die Alpen im Süden Deutschlands sind ein beliebtes Ziel für Wanderer, Bergsteiger und Skifahrer.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_FIREPLACE_TOOLS: {
    tileKey: 'HOUSE_FIREPLACE_TOOLS',
    tileId: 299,
    article: 'das',
    gender: 'neutral',
    word: 'Kaminbesteck',
    fullGerman: 'das Kaminbesteck',
    plural: 'die Kaminbestecke',
    english: 'fireplace tool set & log basket',
    sentenceDe: 'Mit dem eisernen Kaminbesteck legt man neues Buchenholz auf das Kaminfeuer.',
    sentenceEn: 'With the iron fireplace tools, one puts new beech wood onto the fireplace fire.',
    grammarTipTitle: 'Präposition „mit“ verlangt immer Dativ',
    grammarTipText: '„mit dem eisernen Kaminbesteck“: Nach „mit“ folgt immer der Dativ (das Besteck ➔ mit dem Besteck).',
    culturalNote: 'Kaminholz wird in Deutschland oft nach Raummeter oder Schüttraummeter gemessen.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_DINING_TABLE_ROUND: {
    tileKey: 'HOUSE_DINING_TABLE_ROUND',
    tileId: 300,
    article: 'der',
    gender: 'maskulin',
    word: 'Esstisch',
    fullGerman: 'der Esstisch',
    plural: 'die Esstische',
    english: 'round wooden dining table',
    sentenceDe: 'Am runden Esstisch frühstückt die ganze Familie sonntags mit frischen Brötchen.',
    sentenceEn: 'At the round dining table, the whole family eats breakfast on Sundays with fresh rolls.',
    grammarTipTitle: 'Verben: frühstücken, zu Mittag essen, zu Abend essen',
    grammarTipText: '„Frühstücken“ ist ein regelmäßiges Verb: Ich frühstücke, du frühstückst, er frühstückt.',
    culturalNote: 'Ein ausgiebiges Sonntagsfrühstück mit Eiern, Aufschnitt, Marmelade und Kaffee ist eine beliebte deutsche Tradition.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOUSE_SHOE_RACK_ENTRY: {
    tileKey: 'HOUSE_SHOE_RACK_ENTRY',
    tileId: 301,
    article: 'die',
    gender: 'feminin',
    word: 'Schuhbank',
    fullGerman: 'die Schuhbank',
    plural: 'die Schuhbänke',
    english: 'entryway shoe bench & umbrella stand',
    sentenceDe: 'Auf der Schuhbank im Flur zieht man die Straßenschuhe aus und zieht Hausschuhe an.',
    sentenceEn: 'On the shoe bench in the hallway, you take off your street shoes and put on slippers.',
    grammarTipTitle: 'Gegensatzpaare: ausziehen vs. anziehen',
    grammarTipText: '„Schuhe ausziehen“ (take off) ↔ „Schuhe anziehen“ (put on). Beides sind trennbare Verben.',
    culturalNote: 'In deutschen Wohnungen ist es üblich, die Straßenschuhe im Flur auszuziehen und Hausschuhe („Pantoffeln“) zu tragen.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },
  FIREPLACE_BRICK_COZY: {
    tileKey: 'FIREPLACE_BRICK_COZY',
    tileId: 258,
    article: 'der',
    gender: 'maskulin',
    word: 'Kamin',
    fullGerman: 'der Kamin',
    plural: 'die Kamine',
    english: 'cozy brick fireplace with glowing fire',
    sentenceDe: 'Das knisternde Feuer im Kamin verbreitet wohlige Wärme und Gemütlichkeit im Raum.',
    sentenceEn: 'The crackling fire in the fireplace spreads pleasant warmth and coziness throughout the room.',
    grammarTipTitle: 'Maskuline Nomen & Plural mit -e (der Kamin ➔ die Kamine)',
    grammarTipText: 'der Kamin ➔ die Kamine. Dativ: „im Kamin“ (in + dem Kamin).',
    culturalNote: 'Schornsteinfeger („Glücksbringer“) überprüfen in Deutschland gesetzlich vorgeschrieben Kamine und Rauchabzüge.',
    category: 'house',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 5. AIRPORT TERMINAL & CONCOURSE PROPS
  // ===========================================================================
  AIRPORT_SECURITY_SCANNER: {
    tileKey: 'AIRPORT_SECURITY_SCANNER',
    tileId: 303,
    article: 'der',
    gender: 'maskulin',
    word: 'Sicherheitsscanner',
    fullGerman: 'der Sicherheitsscanner',
    plural: 'die Sicherheitsscanner',
    english: 'airport security body scanner arch',
    sentenceDe: 'Vor dem Abflug geht jeder Fluggast einzeln durch den Sicherheitsscanner.',
    sentenceEn: 'Before departure, each passenger walks individually through the security scanner.',
    grammarTipTitle: 'Präposition „vor“ mit Dativ (vor dem Abflug)',
    grammarTipText: 'Temporale Angaben mit „vor“ stehen immer im Dativ: vor dem Abflug (der Abflug ➔ dem Abflug).',
    culturalNote: 'An der Sicherheitskontrolle müssen Laptops und Flüssigkeiten in transparenten Beuteln separat vorgezeigt werden.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_XRAY_CONVEYOR: {
    tileKey: 'AIRPORT_XRAY_CONVEYOR',
    tileId: 252,
    article: 'das',
    gender: 'neutral',
    word: 'Röntgengerät',
    fullGerman: 'das Röntgengerät',
    plural: 'die Röntgengeräte',
    english: 'luggage X-ray conveyor scanner',
    sentenceDe: 'Das Handgepäck wird auf dem Förderband durch das Röntgengerät gefahren.',
    sentenceEn: 'The carry-on luggage is moved on the conveyor belt through the X-ray machine.',
    grammarTipTitle: 'Neutrale Nomen auf -gerät (das Gerät ➔ die Geräte)',
    grammarTipText: 'Alle Zusammensetzungen mit „-gerät“ sind neutral (das Röntgengerät, das Smartphone) und enden im Plural auf „-e“.',
    culturalNote: 'Wilhelm Conrad Röntgen entdeckte 1895 in Würzburg die nach ihm benannten Röntgenstrahlen (X-rays).',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_FLIGHT_MONITOR: {
    tileKey: 'AIRPORT_FLIGHT_MONITOR',
    tileId: 302,
    article: 'die',
    gender: 'feminin',
    word: 'Abflugtafel',
    fullGerman: 'die Abflugtafel',
    plural: 'die Abflugtafeln',
    english: 'digital flight departure monitor',
    sentenceDe: 'Auf der digitalen Abflugtafel sieht man Flugnummer, Zielort, Flugsteig und Abflugzeit.',
    sentenceEn: 'On the digital departure board you see flight number, destination, gate, and departure time.',
    grammarTipTitle: 'Uhrzeiten auf Deutsch verstehen',
    grammarTipText: '„Abflug um 14:30 Uhr“ ➔ „Vierzehn Uhr dreißig“ oder „halb drei (nachmittags)“.',
    culturalNote: 'Große deutsche Flughäfen wie Frankfurt (FRA) und München (MUC) sind wichtige internationale Drehkreuze.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_CHECKIN_DESK: {
    tileKey: 'AIRPORT_CHECKIN_DESK',
    tileId: 250,
    article: 'der',
    gender: 'maskulin',
    word: 'Check-in-Schalter',
    fullGerman: 'der Check-in-Schalter',
    plural: 'die Check-in-Schalter',
    english: 'airport check-in desk',
    sentenceDe: 'Am Check-in-Schalter zeigt der Passagier sein Ticket vor und gibt schwere Koffer auf.',
    sentenceEn: 'At the check-in desk, the passenger presents his ticket and checks in heavy suitcases.',
    grammarTipTitle: 'Trennbare Verben beim Reisen (vorzeigen, aufgeben)',
    grammarTipText: '„den Pass vorzeigen“ (er zeigt vor), „das Gepäck aufgeben“ (sie gibt auf).',
    culturalNote: 'Viele Fluggesellschaften empfehlen, mindestens zwei Stunden vor einem Europaflug am Schalter zu sein.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_CHECKIN_KIOSK: {
    tileKey: 'AIRPORT_CHECKIN_KIOSK',
    tileId: 306,
    article: 'der',
    gender: 'maskulin',
    word: 'Check-in-Automat',
    fullGerman: 'der Check-in-Automat',
    plural: 'die Check-in-Automaten',
    english: 'self-service check-in touchscreen kiosk',
    sentenceDe: 'Am modernen Touchscreen-Automaten druckt man seine Bordkarte schnell selbst aus.',
    sentenceEn: 'At the modern touchscreen kiosk, you print your boarding pass quickly yourself.',
    grammarTipTitle: 'N-Deklination (der Automat ➔ des Automaten, dem Automaten)',
    grammarTipText: '„Der Automat“ gehört zur schwachen N-Deklination: dem Automaten (Dativ), den Automaten (Akkusativ).',
    culturalNote: 'Mit der elektronischen Bordkarte auf dem Smartphone kann man direkt zur Sicherheitskontrolle gehen.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_PASSPORT_CONTROL: {
    tileKey: 'AIRPORT_PASSPORT_CONTROL',
    tileId: 305,
    article: 'die',
    gender: 'feminin',
    word: 'Passkontrolle',
    fullGerman: 'die Passkontrolle',
    plural: 'die Passkontrollen',
    english: 'federal police passport control booth',
    sentenceDe: 'An der Passkontrolle prüft die Bundespolizei den Reisepass und das Einreisevisum.',
    sentenceEn: 'At passport control, the federal police checks the passport and entry visa.',
    grammarTipTitle: 'Feminine Substantive auf -kontrolle',
    grammarTipText: 'die Kontrolle ➔ die Kontrollen, die Passkontrolle ➔ die Passkontrollen.',
    culturalNote: 'Innerhalb des Schengen-Raums gibt es im Normalfall keine Grenzkontrollen an europäischen Binnengrenzen.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_BAGGAGE_CAROUSEL: {
    tileKey: 'AIRPORT_BAGGAGE_CAROUSEL',
    tileId: 304,
    article: 'das',
    gender: 'neutral',
    word: 'Gepäckband',
    fullGerman: 'das Gepäckband',
    plural: 'die Gepäckbänder',
    english: 'baggage claim carousel',
    sentenceDe: 'Nach der Landung warten die Reisenden am rotierenden Gepäckband auf ihre Koffer.',
    sentenceEn: 'After landing, travelers wait at the rotating baggage carousel for their luggage.',
    grammarTipTitle: 'Präposition „nach“ verlangt Dativ (nach der Landung)',
    grammarTipText: '„nach der Landung“ (die Landung ➔ nach der Landung, Dativ feminin).',
    culturalNote: 'Falls ein Koffer verloren geht, wendet man sich an den „Lost and Found“-Schalter im Flughafen.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_LOUNGE_SEATS: {
    tileKey: 'AIRPORT_LOUNGE_SEATS',
    tileId: 254,
    article: 'die',
    gender: 'plural',
    word: 'Wartesitze',
    fullGerman: 'die Wartesitze',
    plural: 'die Wartesitze',
    english: 'airport departure lounge seats',
    sentenceDe: 'In den blauen Wartesitzen am Gate ruhen sich die Passagiere bis zum Einsteigen aus.',
    sentenceEn: 'In the blue lounge seats at the gate, passengers rest until boarding.',
    grammarTipTitle: 'Dativ Plural Endung -n: in den Sitzen',
    grammarTipText: 'Im Dativ Plural erhalten fast alle Nomen ein zusätzliches „-n“: die Sitze ➔ in den Sitzen.',
    culturalNote: '„Boarding“ wird im Deutschen oft als „Einsteigen“ oder „Aufruf zum Flugsteig“ durchgesagt.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_QUEUE_STANCHION: {
    tileKey: 'AIRPORT_QUEUE_STANCHION',
    tileId: 307,
    article: 'das',
    gender: 'neutral',
    word: 'Absperrband',
    fullGerman: 'das Absperrband',
    plural: 'die Absperrbänder',
    english: 'crowd queue stanchion belt',
    sentenceDe: 'Das rote Absperrband leitet die Passagiere geordnet zur Passkontrolle.',
    sentenceEn: 'The red stanchion belt guides passengers in an orderly fashion to passport control.',
    grammarTipTitle: 'Akkusativ & Adjektivdeklination: das rote Absperrband',
    grammarTipText: 'Nominativ/Akkusativ neutral nach bestimmtem Artikel: das rote Band (Endung -e).',
    culturalNote: 'Geordnetes Anstehen in der Warteschlange („Schlangestehen“) gehört zur Reiseetiquette.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_LUGGAGE_CART: {
    tileKey: 'AIRPORT_LUGGAGE_CART',
    tileId: 308,
    article: 'der',
    gender: 'maskulin',
    word: 'Gepäckwagen',
    fullGerman: 'der Gepäckwagen',
    plural: 'die Gepäckwagen',
    english: 'airport luggage trolley / cart depot',
    sentenceDe: 'Mit dem stabilen Gepäckwagen transportiert man mehrere schwere Koffer mühelos zum Ausgang.',
    sentenceEn: 'With the sturdy luggage trolley you transport multiple heavy suitcases effortlessly to the exit.',
    grammarTipTitle: 'Plural von Koffer (der Koffer ➔ die Koffer)',
    grammarTipText: 'der Koffer ➔ die Koffer (unveränderte Pluralform).',
    culturalNote: 'Gepäckwagen stehen am Flughafen meist in Depots in der Ankunftshalle bereit.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_DUTY_FREE_STAND: {
    tileKey: 'AIRPORT_DUTY_FREE_STAND',
    tileId: 309,
    article: 'das',
    gender: 'neutral',
    word: 'Duty-Free-Regal',
    fullGerman: 'das Duty-Free-Regal',
    plural: 'die Duty-Free-Regale',
    english: 'duty-free presentation shelf',
    sentenceDe: 'Im Duty-Free-Regal gibt es zollfreie Parfüms, Schokolade und Souvenirs zu kaufen.',
    sentenceEn: 'On the duty-free shelf there are tax-free perfumes, chocolates, and souvenirs to buy.',
    grammarTipTitle: 'Infinitiv mit „zu“: „gibt es ... zu kaufen“',
    grammarTipText: '„Es gibt etwas zu tun / zu kaufen“ drückt eine Möglichkeit oder Notwendigkeit aus.',
    culturalNote: 'Duty-Free-Einkäufe sind bei Flügen außerhalb der Europäischen Union zoll- und steuerfrei.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },
  AIRPORT_FICUS_PLANTER: {
    tileKey: 'AIRPORT_FICUS_PLANTER',
    tileId: 310,
    article: 'die',
    gender: 'feminin',
    word: 'Topfpflanze',
    fullGerman: 'die Topfpflanze',
    plural: 'die Topfpflanzen',
    english: 'large ficus potted plant',
    sentenceDe: 'Die grüne Ficus-Topfpflanze im großen Pflanzkübel sorgt für frische Luft im Terminal.',
    sentenceEn: 'The green ficus potted plant in the large planter provides fresh air in the terminal.',
    grammarTipTitle: 'Feminine Komposita (der Topf + die Pflanze = die Topfpflanze)',
    grammarTipText: 'Das zweite Wort bestimmt das Geschlecht: die Pflanze ➔ die Topfpflanze.',
    culturalNote: 'Begrünung in öffentlichen Gebäuden verbessert das Raumklima und schafft eine angenehme Atmosphäre.',
    category: 'airport',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 6. RATHAUS & CIVIC PROPS
  // ===========================================================================
  TOWNHALL_BANNER_FLAG: {
    tileKey: 'TOWNHALL_BANNER_FLAG',
    tileId: 313,
    article: 'die',
    gender: 'feminin',
    word: 'Bundesflagge',
    fullGerman: 'die Bundesflagge',
    plural: 'die Bundesflaggen',
    english: 'German federal banner & city coat of arms',
    sentenceDe: 'Die deutsche Bundesflagge mit den Farben Schwarz, Rot und Gold weht stolz im Rathaus.',
    sentenceEn: 'The German federal flag with the colors black, red, and gold hangs proudly in the town hall.',
    grammarTipTitle: 'Adjektivdeklination: die deutsche Bundesflagge',
    grammarTipText: 'Nominativ feminin mit bestimmtem Artikel: die deutsche Flagge (Endung -e).',
    culturalNote: 'Schwarz-Rot-Gold sind die Bundesfarben der Bundesrepublik Deutschland und stehen für Einigkeit, Recht und Freiheit.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_REGISTRY_DESK: {
    tileKey: 'TOWNHALL_REGISTRY_DESK',
    tileId: 311,
    article: 'der',
    gender: 'maskulin',
    word: 'Bürgerschalter',
    fullGerman: 'der Bürgerschalter',
    plural: 'die Bürgerschalter',
    english: 'citizen service registry desk',
    sentenceDe: 'Am Bürgerschalter meldet man seinen neuen Wohnsitz an und beantragt einen Reisepass.',
    sentenceEn: 'At the citizen service desk you register your new residence and apply for a passport.',
    grammarTipTitle: 'Amtliche Verben: anmelden, beantragen',
    grammarTipText: '„den Wohnsitz anmelden“ (Akkusativ maskulin), „ein Dokument beantragen“ (Akkusativ neutral).',
    culturalNote: 'In Deutschland besteht eine gesetzliche Meldepflicht: Nach jedem Umzug muss man sich innerhalb von zwei Wochen beim Bürgeramt anmelden.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_ARCHIVE_CABINET: {
    tileKey: 'TOWNHALL_ARCHIVE_CABINET',
    tileId: 312,
    article: 'der',
    gender: 'maskulin',
    word: 'Aktenschrank',
    fullGerman: 'der Aktenschrank',
    plural: 'die Aktenschränke',
    english: 'steel archive document cabinet',
    sentenceDe: 'Im stählernen Aktenschrank werden wichtige Urkunden, Verträge und Stadtakten archiviert.',
    sentenceEn: 'In the steel filing cabinet, important certificates, contracts, and city files are archived.',
    grammarTipTitle: 'Umlaut-Plural (der Schrank ➔ die Schränke)',
    grammarTipText: 'der Aktenschrank ➔ die Aktenschränke. Dativ Plural: „in den Aktenschränken“.',
    culturalNote: 'Deutsche Stadtarchive bewahren jahrhundertealte historische Dokumente und Geburtsurkunden auf.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_NOTICE_BOARD: {
    tileKey: 'TOWNHALL_NOTICE_BOARD',
    tileId: 314,
    article: 'der',
    gender: 'maskulin',
    word: 'Aushangkasten',
    fullGerman: 'der Aushangkasten',
    plural: 'die Aushangkästen',
    english: 'official municipal notice showcase',
    sentenceDe: 'Im Aushangkasten des Rathauses hängen amtliche Bekanntmachungen und Wahlergebnisse.',
    sentenceEn: 'In the town hall notice box hang official announcements and election results.',
    grammarTipTitle: 'Genitiv: des Rathauses',
    grammarTipText: '„des Rathauses“ ist Genitiv maskulin/neutral (das Rathaus ➔ des Rathauses).',
    culturalNote: 'Amtliche Bekanntmachungen werden in Deutschland öffentlich im Schaukasten und digital im Amtsblatt veröffentlicht.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_EXECUTIVE_CHAIR: {
    tileKey: 'TOWNHALL_EXECUTIVE_CHAIR',
    tileId: 315,
    article: 'der',
    gender: 'maskulin',
    word: 'Ratssessel',
    fullGerman: 'der Ratssessel',
    plural: 'die Ratssessel',
    english: 'green leather council armchair',
    sentenceDe: 'Im grünen Ratssessel sitzt die Bürgermeisterin während der Stadtratssitzung.',
    sentenceEn: 'In the green council chair sits the mayor during the city council meeting.',
    grammarTipTitle: 'Weibliche Berufsbezeichnungen auf -in',
    grammarTipText: 'der Bürgermeister ➔ die Bürgermeisterin (Plural: die Bürgermeisterinnen).',
    culturalNote: 'Der Stadtrat („der Gemeinderat“) beschließt wichtige kommunale Projekte und Satzungen der Gemeinde.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_QUEUE_DISPENSER: {
    tileKey: 'TOWNHALL_QUEUE_DISPENSER',
    tileId: 316,
    article: 'der',
    gender: 'maskulin',
    word: 'Wartemarkenautomat',
    fullGerman: 'der Wartemarkenautomat',
    plural: 'die Wartemarkenautomaten',
    english: 'queue number ticket dispenser',
    sentenceDe: 'Man zieht eine Wartenummer am Automaten und schaut auf die digitale Aufrufanzeige.',
    sentenceEn: 'You draw a queue ticket at the machine and watch the digital calling display.',
    grammarTipTitle: 'N-Deklination (der Automat ➔ am Automaten)',
    grammarTipText: '„am Automaten“ = an + dem Automaten (Dativ). Schwache Nomen erhalten im Dativ/Akkusativ/Genitiv ein „-en“.',
    culturalNote: 'Beim Besuch im Bürgeramt zieht man eine Wartenummer oder bucht vorab einen Online-Termin.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_BROCHURE_RACK: {
    tileKey: 'TOWNHALL_BROCHURE_RACK',
    tileId: 317,
    article: 'der',
    gender: 'maskulin',
    word: 'Prospektständer',
    fullGerman: 'der Prospektständer',
    plural: 'die Prospektständer',
    english: 'civic information brochure display',
    sentenceDe: 'Der Prospektständer bietet kostenlose Broschüren über Kultur, Volkshochschule und Umwelt.',
    sentenceEn: 'The brochure rack offers free brochures about culture, adult education, and the environment.',
    grammarTipTitle: 'Substantive mit -ständer (der Ständer)',
    grammarTipText: 'der Prospektständer, der Schirmständer, der Notenständer. Plural: die Prospektständer.',
    culturalNote: 'Die Volkshochschule (VHS) ist eine bedeutende deutsche Institution für Weiterbildung und Deutsch-Integrationskurse.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_PORTRAIT_WALL: {
    tileKey: 'TOWNHALL_PORTRAIT_WALL',
    tileId: 318,
    article: 'das',
    gender: 'neutral',
    word: 'Bürgermeisterporträt',
    fullGerman: 'das Bürgermeisterporträt',
    plural: 'die Bürgermeisterporträts',
    english: 'historical mayoral oil portrait',
    sentenceDe: 'Das historische Ölgemälde porträtiert den ersten Bürgermeister von Sprachburg aus dem 19. Jahrhundert.',
    sentenceEn: 'The historic oil painting portraits the first mayor of Sprachburg from the 19th century.',
    grammarTipTitle: 'Ordnungszahlen (aus dem 19. Jahrhundert)',
    grammarTipText: '„aus dem neunzehnten Jahrhundert“: Ordnungszahlen mit Punkt (19.) und Dativendung „-en“.',
    culturalNote: 'Historische Rathäuser in Deutschland haben oft kunstvolle Ratssäle mit Porträtgalerien verdienter Bürger.',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOWNHALL_GRANDFATHER_CLOCK: {
    tileKey: 'TOWNHALL_GRANDFATHER_CLOCK',
    tileId: 257,
    article: 'die',
    gender: 'feminin',
    word: 'Standuhr',
    fullGerman: 'die Standuhr',
    plural: 'die Standuhren',
    english: 'antique grandfather pendulum clock',
    sentenceDe: 'Die antike Standuhr aus massivem Eichenholz schlägt zu jeder vollen Stunde mit melodischem Gong.',
    sentenceEn: 'The antique grandfather clock of solid oak strikes every full hour with a melodic chime.',
    grammarTipTitle: 'Zeitangaben: zu jeder vollen Stunde',
    grammarTipText: '„zu jeder vollen Stunde“ (Dativ feminin nach Präposition „zu“: die Stunde ➔ zur / zu der Stunde).',
    culturalNote: 'Die Uhrmacherkunst hat im Schwarzwald eine lange weltberühmte Tradition (z.B. Kuckucksuhren).',
    category: 'rathaus',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 7. EXTERIOR URBAN STREETSCAPE PROPS
  // ===========================================================================
  BEER_GARDEN_TABLE_BENCH: {
    tileKey: 'BEER_GARDEN_TABLE_BENCH',
    tileId: 320,
    article: 'die',
    gender: 'feminin',
    word: 'Bierzeltgarnitur',
    fullGerman: 'die Bierzeltgarnitur',
    plural: 'die Bierzeltgarnituren',
    english: 'beer garden wooden table & benches',
    sentenceDe: 'An der sonnigen Bierzeltgarnitur im Biergarten sitzen Einheimische und Gäste zusammen.',
    sentenceEn: 'At the sunny beer garden set, locals and visitors sit together.',
    grammarTipTitle: 'Feminine Nomen auf -ur (die Garnitur ➔ die Garnituren)',
    grammarTipText: 'Nomen mit der Endung „-ur“ sind feminin und bilden den Plural mit „-en“: die Bierzeltgarnituren.',
    culturalNote: 'Biergärten sind im Sommer ein Zentrum des geselligen Lebens in Süddeutschland.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  STREET_LAMP_ORNATE_GAS: {
    tileKey: 'STREET_LAMP_ORNATE_GAS',
    tileId: 321,
    article: 'die',
    gender: 'feminin',
    word: 'Gaslaterne',
    fullGerman: 'die Gaslaterne',
    plural: 'die Gaslaternen',
    english: 'historic ornate cast-iron gas lamp',
    sentenceDe: 'Die historische Gaslaterne aus Gusseisen beleuchtet das alte Kopfsteinpflaster mit warmem Licht.',
    sentenceEn: 'The historic cast-iron gas lamp illuminates the old cobblestones with warm light.',
    grammarTipTitle: 'Feminine Nomen auf -e (die Laterne ➔ die Laternen)',
    grammarTipText: 'die Gaslaterne ➔ die Gaslaternen. Dativ: „mit der Gaslaterne“.',
    culturalNote: 'Gaslaternen verbreiten in vielen historischen Altstädten ein unverwechselbares, warmes Abendlicht.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  MARKET_STALL_STRIPED: {
    tileKey: 'MARKET_STALL_STRIPED',
    tileId: 319,
    article: 'der',
    gender: 'maskulin',
    word: 'Marktstand',
    fullGerman: 'der Marktstand',
    plural: 'die Marktstände',
    english: 'striped canopy market stall',
    sentenceDe: 'Am rot-weiß gestreiften Marktstand verkauft der Markthändler frische regionale Äpfel und Birnen.',
    sentenceEn: 'At the red-and-white striped market stall, the vendor sells fresh regional apples and pears.',
    grammarTipTitle: 'Umlaut-Plural (der Stand ➔ die Stände)',
    grammarTipText: 'der Marktstand ➔ die Marktstände. Akkusativ: „Ich sehe den Marktstand.“',
    culturalNote: 'Der Wochenmarkt findet in deutschen Städten meist mittwochs und samstags auf dem Marktplatz statt.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  MARKET_STALL_FLOWERS: {
    tileKey: 'MARKET_STALL_FLOWERS',
    tileId: 335,
    article: 'der',
    gender: 'maskulin',
    word: 'Blumenstand',
    fullGerman: 'der Blumenstand',
    plural: 'die Blumenstände',
    english: 'flower market stall with bouquets',
    sentenceDe: 'Am duftenden Blumenstand kaufe ich einen bunten Blumenstrauß für meine Nachbarin.',
    sentenceEn: 'At the fragrant flower stall I buy a colorful flower bouquet for my neighbor.',
    grammarTipTitle: 'Akkusativ maskulin: einen Blumenstrauß',
    grammarTipText: '„kaufen“ verlangt den Akkusativ: der Blumenstrauß ➔ einen bunten Blumenstrauß.',
    culturalNote: 'Blumen sind in Deutschland ein beliebtes Gastgeschenk bei Einladungen zum Abendessen.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  PLANTER_STONE_CARVED: {
    tileKey: 'PLANTER_STONE_CARVED',
    tileId: 322,
    article: 'der',
    gender: 'maskulin',
    word: 'Blumentrog',
    fullGerman: 'der Blumentrog',
    plural: 'die Blumentröge',
    english: 'carved stone flower planter',
    sentenceDe: 'Der behauene steinerne Blumentrog ist üppig mit roten Geranien und Efeu bepflanzt.',
    sentenceEn: 'The carved stone flower trough is lavishly planted with red geraniums and ivy.',
    grammarTipTitle: 'Umlaut-Plural (der Trog ➔ die Tröge)',
    grammarTipText: 'der Blumentrog ➔ die Blumentröge (Umlaut „ö“ + „-e“).',
    culturalNote: 'Blumenschmuck an Fenstern und Plätzen wird in vielen deutschen Gemeinden mit Preisen ausgezeichnet.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  BICYCLE_RACK_STATION: {
    tileKey: 'BICYCLE_RACK_STATION',
    tileId: 323,
    article: 'der',
    gender: 'maskulin',
    word: 'Fahrradständer',
    fullGerman: 'der Fahrradständer',
    plural: 'die Fahrradständer',
    english: 'bicycle parking rack station',
    sentenceDe: 'Am Fahrradständer schließen Radfahrer ihre Fahrräder und E-Bikes mit einem Schloss an.',
    sentenceEn: 'At the bike rack, cyclists lock their bicycles and e-bikes with a lock.',
    grammarTipTitle: 'Verben mit festen Präpositionen: „anschließen an + Akkusativ“',
    grammarTipText: '„das Fahrrad an den Ständer anschließen“ (Wohin? ➔ Akkusativ: an den Fahrradständer).',
    culturalNote: 'Fahrradfahren („Radfahren“) ist in Deutschland eines der wichtigsten Verkehrsmittel im Nahverkehr.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  RECYCLING_BIN_MODERN: {
    tileKey: 'RECYCLING_BIN_MODERN',
    tileId: 324,
    article: 'die',
    gender: 'feminin',
    word: 'Wertstoffinsel',
    fullGerman: 'die Wertstoffinsel',
    plural: 'die Wertstoffinseln',
    english: 'modern 4-compartment recycling station',
    sentenceDe: 'An der Wertstoffinsel trennt man Abfälle sauber nach Papier, Glas, Plastik und Restmüll.',
    sentenceEn: 'At the recycling station, waste is sorted cleanly into paper, glass, plastic, and general waste.',
    grammarTipTitle: 'Präposition „nach“ mit Dativ (nach den Wertstoffen)',
    grammarTipText: '„trennen nach + Dativ“: Müll trennen nach Material und Wertstoff.',
    culturalNote: 'Mülltrennung und Recycling („Der Grüne Punkt“) sind in Deutschland gesetzlich geregelt und gesellschaftlich tief verankert.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  TOURIST_INFO_KIOSK: {
    tileKey: 'TOURIST_INFO_KIOSK',
    tileId: 325,
    article: 'die',
    gender: 'feminin',
    word: 'Touristeninformation',
    fullGerman: 'die Touristeninformation',
    plural: 'die Touristeninformationen',
    english: 'tourist info kiosk & city map stele',
    sentenceDe: 'Die digitale Touristeninformation zeigt einen interaktiven Stadtplan von Sprachburg mit allen Sehenswürdigkeiten.',
    sentenceEn: 'The digital tourist information displays an interactive city map of Sprachburg with all sights.',
    grammarTipTitle: 'Feminine Nomen auf -ion (die Information ➔ die Informationen)',
    grammarTipText: 'Substantive mit der Endung „-ion“ sind immer feminin und bilden den Plural mit „-en“.',
    culturalNote: 'Touristeninformationen bieten kostenlose Stadtpläne, Audio-Guides und Tickets für Stadtführungen an.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  MAILBOX_YELLOW: {
    tileKey: 'MAILBOX_YELLOW',
    tileId: 55,
    article: 'der',
    gender: 'maskulin',
    word: 'Briefkasten',
    fullGerman: 'der Briefkasten',
    plural: 'die Briefkästen',
    english: 'yellow German Post mailbox',
    sentenceDe: 'Ich werfe eine Ansichtskarte mit Briefmarke in den gelben Briefkasten der Deutschen Post.',
    sentenceEn: 'I drop a picture postcard with stamp into the yellow mailbox of Deutsche Post.',
    grammarTipTitle: 'Umlaut-Plural (der Kasten ➔ die Kästen)',
    grammarTipText: 'der Briefkasten ➔ die Briefkästen. Akkusativ: „in den Briefkasten werfen“.',
    culturalNote: 'Die gelben Briefkästen der Deutschen Post werden werktags regelmäßig geleert.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  FOUNTAIN_BASIN: {
    tileKey: 'FOUNTAIN_BASIN',
    tileId: 35,
    article: 'der',
    gender: 'maskulin',
    word: 'Marktbrunnen',
    fullGerman: 'der Marktbrunnen',
    plural: 'die Marktbrunnen',
    english: 'historic town square fountain basin',
    sentenceDe: 'Am historischen Marktbrunnen plätschert klares, erfrischendes Quellwasser in das Steinbecken.',
    sentenceEn: 'At the historic market fountain, clear refreshing spring water trickles into the stone basin.',
    grammarTipTitle: 'Maskuline Nomen auf -en (der Brunnen ➔ die Brunnen)',
    grammarTipText: 'der Brunnen ➔ die Brunnen (unveränderte Pluralform).',
    culturalNote: 'Viele historische Marktbrunnen dienten im Mittelalter als zentrale Trinkwasserquelle der Stadt.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  SIGNPOST_DIRECTIONS: {
    tileKey: 'SIGNPOST_DIRECTIONS',
    tileId: 52,
    article: 'der',
    gender: 'maskulin',
    word: 'Wegweiser',
    fullGerman: 'der Wegweiser',
    plural: 'die Wegweiser',
    english: 'directional wooden signpost',
    sentenceDe: 'Der hölzerne Wegweiser zeigt nach links zum Rathaus und geradeaus zum Marktplatz.',
    sentenceEn: 'The wooden signpost points left to the town hall and straight ahead to the marketplace.',
    grammarTipTitle: 'Richtungsangaben: nach links, nach rechts, geradeaus',
    grammarTipText: '„nach links“ (left), „nach rechts“ (right), „geradeaus“ (straight ahead).',
    culturalNote: 'In deutschen Wandergebieten sind Wanderwege mit einheitlichen Schildern und Schwierigkeitsgraden markiert.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  NOTICE_BOARD: {
    tileKey: 'NOTICE_BOARD',
    tileId: 54,
    article: 'das',
    gender: 'neutral',
    word: 'Schwarze Brett',
    fullGerman: 'das Schwarze Brett',
    plural: 'die Schwarzen Bretter',
    english: 'community notice bulletin board',
    sentenceDe: 'Am Schwarzen Brett suchen Sprachschüler nach Tandempartnern für deutsche Konversation.',
    sentenceEn: 'On the bulletin board, language students look for tandem partners for German conversation.',
    grammarTipTitle: 'Feste Wendungen & Adjektiv: das Schwarze Brett',
    grammarTipText: '„am Schwarzen Brett“ = an + dem Schwarzen Brett (Dativ neutral).',
    culturalNote: 'Sprachtandems, bei denen zwei Personen gegenseitig ihre Muttersprachen üben, sind an deutschen Unis sehr beliebt.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },
  BENCH_PARK: {
    tileKey: 'BENCH_PARK',
    tileId: 53,
    article: 'die',
    gender: 'feminin',
    word: 'Parkbank',
    fullGerman: 'die Parkbank',
    plural: 'die Parkbänke',
    english: 'wooden park bench',
    sentenceDe: 'Auf der schattigen Parkbank ruht sich ein älteres Ehepaar unter den Eichen aus.',
    sentenceEn: 'On the shady park bench, an elderly married couple rests under the oak trees.',
    grammarTipTitle: 'Umlaut-Plural (die Bank ➔ die Bänke)',
    grammarTipText: 'Achtung: „die Parkbank“ (Sitzgelegenheit) bildet den Plural „die Bänke“, während „die Geldbank“ (Finanzinstitut) im Plural „die Banken“ heißt!',
    culturalNote: 'Öffentliche Parks und Grünanlagen („Stadtparks“) sind Oasen der Erholung in deutschen Städten.',
    category: 'exterior_urban',
    rewardXp: 10,
    rewardCoins: 5
  },

  // ===========================================================================
  // 8. HOMESTEAD & NATURE PROPS
  // ===========================================================================
  HOMESTEAD_BEEHIVE: {
    tileKey: 'HOMESTEAD_BEEHIVE',
    tileId: 331,
    article: 'der',
    gender: 'maskulin',
    word: 'Bienenstock',
    fullGerman: 'der Bienenstock',
    plural: 'die Bienenstöcke',
    english: 'beehive wooden colony box',
    sentenceDe: 'Im bunten Bienenstock summen tausende fleißige Bienen und produzieren aromatischen Blütenhonig.',
    sentenceEn: 'In the colorful beehive, thousands of busy bees buzz and produce aromatic blossom honey.',
    grammarTipTitle: 'Umlaut-Plural (der Stock ➔ die Stöcke)',
    grammarTipText: 'der Bienenstock ➔ die Bienenstöcke. Dativ: „im Bienenstock“ (in + dem).',
    culturalNote: '„Deutscher Imkerhonig“ mit dem grünen Gewährverschluss steht für strenge Qualitätsstandards.',
    category: 'homestead',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOMESTEAD_GARDEN_SHED: {
    tileKey: 'HOMESTEAD_GARDEN_SHED',
    tileId: 328,
    article: 'das',
    gender: 'neutral',
    word: 'Gartenhaus',
    fullGerman: 'das Gartenhaus',
    plural: 'die Gartenhäuser',
    english: 'wooden garden shed',
    sentenceDe: 'Im hölzernen Gartenhaus lagern Gartengeräte wie Spaten, Harke, Rasenmäher und Gießkannen.',
    sentenceEn: 'In the wooden garden shed, garden tools like spades, rakes, lawnmowers, and watering cans are stored.',
    grammarTipTitle: 'Umlaut-Plural mit -er (das Haus ➔ die Häuser)',
    grammarTipText: 'das Gartenhaus ➔ die Gartenhäuser (Umlaut „äu“ + „-er“).',
    culturalNote: 'Kleingärten („Schrebergärten“) haben in Deutschland eine über 150-jährige Geschichte als Naherholung für Stadtbewohner.',
    category: 'homestead',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOMESTEAD_WHEELBARROW: {
    tileKey: 'HOMESTEAD_WHEELBARROW',
    tileId: 329,
    article: 'die',
    gender: 'feminin',
    word: 'Schubkarre',
    fullGerman: 'die Schubkarre',
    plural: 'die Schubkarren',
    english: 'garden wheelbarrow with soil',
    sentenceDe: 'Mit der Schubkarre transportiert der Gärtner fruchtbare Komposterde in das Blumenbeet.',
    sentenceEn: 'With the wheelbarrow, the gardener transports fertile compost soil into the flower bed.',
    grammarTipTitle: 'Feminine Nomen auf -e (die Karre ➔ die Karren)',
    grammarTipText: 'die Schubkarre ➔ die Schubkarren. Dativ: „mit der Schubkarre“.',
    culturalNote: 'Kompostierung und organischer Gartenbau sind feste Bestandteile des nachhaltigen Gärtnerns in Deutschland.',
    category: 'homestead',
    rewardXp: 10,
    rewardCoins: 5
  },
  HOMESTEAD_FIREWOOD_STACK: {
    tileKey: 'HOMESTEAD_FIREWOOD_STACK',
    tileId: 330,
    article: 'der',
    gender: 'maskulin',
    word: 'Holzstapel',
    fullGerman: 'der Holzstapel',
    plural: 'die Holzstapel',
    english: 'stacked beech firewood',
    sentenceDe: 'Der ordentlich geschichtete Holzstapel aus trockenem Buchenholz trocknet an der Hauswand.',
    sentenceEn: 'The neatly stacked firewood pile of dry beech wood dries against the house wall.',
    grammarTipTitle: 'Maskuline Nomen auf -el (der Stapel ➔ die Stapel)',
    grammarTipText: 'der Holzstapel ➔ die Holzstapel (keine Pluralendung).',
    culturalNote: 'Kaminholz muss vor dem Verbrennen mindestens ein bis zwei Jahre an einem luftigen Ort gelagert werden.',
    category: 'homestead',
    rewardXp: 10,
    rewardCoins: 5
  },
  NATURE_PICNIC_TABLE: {
    tileKey: 'NATURE_PICNIC_TABLE',
    tileId: 334,
    article: 'der',
    gender: 'maskulin',
    word: 'Picknicktisch',
    fullGerman: 'der Picknicktisch',
    plural: 'die Picknicktische',
    english: 'wooden forest picnic table',
    sentenceDe: 'Wanderer packen ihre Rucksäcke aus und machen eine stärkende Brotzeit am Picknicktisch.',
    sentenceEn: 'Hikers unpack their backpacks and have a strengthening snack at the picnic table.',
    grammarTipTitle: 'Dativ nach lokaler Präposition (an dem = am)',
    grammarTipText: 'Wo machen sie Pause? ➔ Am Picknicktisch (Dativ maskulin: an + dem Tisch).',
    culturalNote: 'Eine traditionelle „Brotzeit“ (oder „Vesper“) besteht aus herzhaftem Schwarzbrot, Butter, Käse, Schinken und Essiggurken.',
    category: 'nature',
    rewardXp: 10,
    rewardCoins: 5
  },
  NATURE_MOSSY_LOG: {
    tileKey: 'NATURE_MOSSY_LOG',
    tileId: 332,
    article: 'der',
    gender: 'maskulin',
    word: 'Baumstamm',
    fullGerman: 'der Baumstamm',
    plural: 'die Baumstämme',
    english: 'mossy fallen tree log with wild mushrooms',
    sentenceDe: 'Auf dem moosbewachsenen Baumstamm im Schwarzwald wachsen kleine braune Waldpilze.',
    sentenceEn: 'On the moss-covered tree log in the Black Forest, small brown wild mushrooms grow.',
    grammarTipTitle: 'Umlaut-Plural (der Stamm ➔ die Stämme)',
    grammarTipText: 'der Stamm ➔ die Stämme, der Baumstamm ➔ die Baumstämme.',
    culturalNote: 'Pilzesammeln („in die Pilze gehen“) nach warmen Herbstregen ist in Deutschland ein beliebtes Naturerlebnis.',
    category: 'nature',
    rewardXp: 10,
    rewardCoins: 5
  },
  NATURE_BOULDER_GRANITE: {
    tileKey: 'NATURE_BOULDER_GRANITE',
    tileId: 333,
    article: 'der',
    gender: 'maskulin',
    word: 'Felsbrocken',
    fullGerman: 'der Felsbrocken',
    plural: 'die Felsbrocken',
    english: 'weathered granite boulder',
    sentenceDe: 'Der uralte Granit-Felsbrocken zeugt von der Kraft der eiszeitlichen Gletscher in Mitteleuropa.',
    sentenceEn: 'The ancient granite boulder testifies to the power of ice-age glaciers in Central Europe.',
    grammarTipTitle: 'Maskuline Nomen auf -en (der Brocken ➔ die Brocken)',
    grammarTipText: 'der Felsbrocken ➔ die Felsbrocken (unveränderte Pluralform).',
    culturalNote: 'Große Felsblöcke („Findlinge“) stehen in Deutschland oft als geschützte Naturdenkmäler unter Naturschutz.',
    category: 'nature',
    rewardXp: 10,
    rewardCoins: 5
  },
  DOCK_ROWBOAT_TIED: {
    tileKey: 'DOCK_ROWBOAT_TIED',
    tileId: 327,
    article: 'das',
    gender: 'neutral',
    word: 'Ruderboot',
    fullGerman: 'das Ruderboot',
    plural: 'die Ruderboote',
    english: 'wooden rowboat tied to pier',
    sentenceDe: 'Das hölzerne Ruderboot ist mit einem dicken Tau sicher am Holzsteg vertäut.',
    sentenceEn: 'The wooden rowboat is securely tied to the wooden pier with a thick rope.',
    grammarTipTitle: 'Neutrale Nomen auf -boot (das Boot ➔ die Boote)',
    grammarTipText: 'das Boot ➔ die Boote, das Ruderboot ➔ die Ruderboote. Dativ: „im Ruderboot“.',
    culturalNote: 'An vielen deutschen Seen und Flüssen kann man im Sommer Ruderboote oder Kajaks für Ausflüge mieten.',
    category: 'exterior_water',
    rewardXp: 10,
    rewardCoins: 5
  },
  DOCK_MOORING_POST: {
    tileKey: 'DOCK_MOORING_POST',
    tileId: 326,
    article: 'der',
    gender: 'maskulin',
    word: 'Hafenpoller',
    fullGerman: 'der Hafenpoller',
    plural: 'die Hafenpoller',
    english: 'dock mooring bollard with rope',
    sentenceDe: 'Am massiven Hafenpoller befestigt der Bootsführer das Schiffstau beim Anlegen.',
    sentenceEn: 'To the solid mooring bollard, the boat master fastens the ship\'s rope when docking.',
    grammarTipTitle: 'Maskuline Nomen auf -er (der Poller ➔ die Poller)',
    grammarTipText: 'der Poller ➔ die Poller, der Hafenpoller ➔ die Hafenpoller.',
    culturalNote: 'Häfen wie in Hamburg, Rostock oder an den bayerischen Seen haben eine reiche maritime Schifffahrtstradition.',
    category: 'exterior_water',
    rewardXp: 10,
    rewardCoins: 5
  }
};

/**
 * Fast lookup maps initialized on module evaluation
 */
const VOCAB_MAP_BY_KEY = new Map();
const VOCAB_MAP_BY_ID = new Map();

for (const [key, item] of Object.entries(PROP_VOCABULARY_REGISTRY)) {
  VOCAB_MAP_BY_KEY.set(key, item);
  if (typeof item.tileId === 'number') {
    VOCAB_MAP_BY_ID.set(item.tileId, item);
  }
}

/**
 * Retrieves the vocabulary metadata for a tile by ID or key.
 * @param {number|string} tileIdOrKey
 * @returns {Object|null}
 */
export function getPropVocabulary(tileIdOrKey) {
  if (typeof tileIdOrKey === 'number') {
    return VOCAB_MAP_BY_ID.get(tileIdOrKey) || null;
  }
  if (typeof tileIdOrKey === 'string') {
    return VOCAB_MAP_BY_KEY.get(tileIdOrKey) || null;
  }
  return null;
}

/**
 * Checks whether a given tile is registered as an inspectable German learning prop.
 * @param {number|string} tileIdOrKey
 * @returns {boolean}
 */
export function isInspectableProp(tileIdOrKey) {
  return getPropVocabulary(tileIdOrKey) !== null;
}

/**
 * Returns an array of all registered inspectable German props.
 * @returns {Object[]}
 */
export function getAllInspectableProps() {
  return Array.from(VOCAB_MAP_BY_KEY.values());
}

/**
 * Scans the active map's obstacle and decor layers to find the closest inspectable prop
 * within a given proximity radius (default 44px).
 * 
 * @param {number} playerX - World X position of player
 * @param {number} playerY - World Y position of player
 * @param {Object} mapData - Active map data containing layers and dimensions
 * @param {number} [radius=44] - Proximity detection radius in pixels
 * @returns {Object|null} Closest nearby prop metadata with coordinates and distance, or null
 */
export function getNearbyInspectableProp(playerX, playerY, mapData, radius = 44) {
  if (!mapData || !mapData.layers) return null;

  const tileSize = mapData.tileSize || 32;
  const playerCenterX = playerX + 16;
  const playerCenterY = playerY + 22; // Center near player feet/torso

  const minCol = Math.max(0, Math.floor((playerCenterX - radius) / tileSize));
  const maxCol = Math.min((mapData.cols || 72) - 1, Math.floor((playerCenterX + radius) / tileSize));
  const minRow = Math.max(0, Math.floor((playerCenterY - radius) / tileSize));
  const maxRow = Math.min((mapData.rows || 56) - 1, Math.floor((playerCenterY + radius) / tileSize));

  let closestProp = null;
  let minDistance = Infinity;

  const checkLayers = ['obstacle', 'decor'];

  for (const layerKey of checkLayers) {
    const grid = mapData.layers[layerKey];
    if (!grid) continue;

    for (let r = minRow; r <= maxRow; r++) {
      if (!grid[r]) continue;
      for (let c = minCol; c <= maxCol; c++) {
        const tileId = grid[r][c];
        if (!tileId || tileId === 0) continue;

        const vocab = getPropVocabulary(tileId);
        if (vocab) {
          const propCenterX = c * tileSize + 16;
          const propCenterY = r * tileSize + 16;
          const dist = Math.hypot(playerCenterX - propCenterX, playerCenterY - propCenterY);

          if (dist <= radius && dist < minDistance) {
            minDistance = dist;
            closestProp = {
              tileId,
              tileKey: vocab.tileKey,
              col: c,
              row: r,
              tileCol: c,
              tileRow: r,
              worldX: c * tileSize,
              worldY: r * tileSize,
              distance: dist,
              vocabulary: vocab
            };
          }
        }
      }
    }
  }

  return closestProp;
}

/**
 * Finds an inspectable prop at or near specific world coordinates (e.g. mouse click or tap).
 * 
 * @param {number} worldX 
 * @param {number} worldY 
 * @param {Object} mapData 
 * @param {number} [radius=32] 
 * @returns {Object|null}
 */
export function getInspectablePropAt(worldX, worldY, mapData, radius = 32) {
  if (!mapData || !mapData.layers) return null;

  const tileSize = mapData.tileSize || 32;
  const col = Math.floor(worldX / tileSize);
  const row = Math.floor(worldY / tileSize);

  if (col < 0 || col >= (mapData.cols || 72) || row < 0 || row >= (mapData.rows || 56)) {
    return null;
  }

  const checkLayers = ['obstacle', 'decor'];
  for (const layerKey of checkLayers) {
    const grid = mapData.layers[layerKey];
    if (grid && grid[row] && grid[row][col]) {
      const tileId = grid[row][col];
      const vocab = getPropVocabulary(tileId);
      if (vocab) {
        return {
          tileId,
          tileKey: vocab.tileKey,
          col,
          row,
          tileCol: col,
          tileRow: row,
          worldX: col * tileSize,
          worldY: row * tileSize,
          distance: Math.hypot(worldX - (col * tileSize + 16), worldY - (row * tileSize + 16)),
          vocabulary: vocab
        };
      }
    }
  }

  // Check nearby neighboring tiles if clicked within tolerance radius
  return getNearbyInspectableProp(worldX - 16, worldY - 16, mapData, radius);
}

/**
 * Executes a prop examination interaction, marks discovery progress,
 * and calculates German learning rewards (+XP, +Coins).
 * 
 * @param {number|string} tileIdOrKey 
 * @param {Object} [player] - Player object from GameEngine
 * @returns {Object} Structured examination result
 */
export function examineProp(tileIdOrKey, player = null) {
  const vocab = getPropVocabulary(tileIdOrKey);
  if (!vocab) {
    return {
      success: false,
      error: `No vocabulary registered for prop: ${tileIdOrKey}`
    };
  }

  let isFirstDiscovery = false;
  let coinsAwarded = 0;
  let xpAwarded = 0;

  if (player) {
    if (!player.discoveredProps) {
      player.discoveredProps = [];
    }

    if (!player.discoveredProps.includes(vocab.tileKey)) {
      player.discoveredProps.push(vocab.tileKey);
      isFirstDiscovery = true;
      coinsAwarded = vocab.rewardCoins || 5;
      xpAwarded = vocab.rewardXp || 10;

      if (typeof player.addCoins === 'function') {
        player.addCoins(coinsAwarded);
      }
      if (typeof player.addXp === 'function') {
        player.addXp(xpAwarded);
      }
    } else {
      // Repeat review reward
      coinsAwarded = 1;
      xpAwarded = 2;
      if (typeof player.addCoins === 'function') {
        player.addCoins(coinsAwarded);
      }
      if (typeof player.addXp === 'function') {
        player.addXp(xpAwarded);
      }
    }
  }

  return {
    success: true,
    tileKey: vocab.tileKey,
    tileId: vocab.tileId,
    vocabulary: vocab,
    isFirstDiscovery,
    rewardCoins: coinsAwarded,
    rewardXp: xpAwarded
  };
}

/**
 * Prop Interaction & Discovered Vocabulary Tracker
 */
export class PropInteractionManager {
  constructor(initialDiscovered = []) {
    this.discoveredProps = new Set(initialDiscovered);
    this.totalPropsCount = Object.keys(PROP_VOCABULARY_REGISTRY).length;
  }

  /**
   * Records a prop discovery.
   * @param {string} tileKey 
   * @returns {boolean} True if newly discovered
   */
  discover(tileKey) {
    if (!this.discoveredProps.has(tileKey)) {
      this.discoveredProps.add(tileKey);
      return true;
    }
    return false;
  }

  /**
   * Checks if a prop has been examined/discovered.
   * @param {string} tileKey 
   * @returns {boolean}
   */
  hasDiscovered(tileKey) {
    return this.discoveredProps.has(tileKey);
  }

  /**
   * Returns count of discovered props.
   * @returns {number}
   */
  getDiscoveredCount() {
    return this.discoveredProps.size;
  }

  /**
   * Returns total count of registered vocabulary props.
   * @returns {number}
   */
  getTotalCount() {
    return this.totalPropsCount;
  }

  /**
   * Returns discovery progress percentage (0..100).
   * @returns {number}
   */
  getProgressPercentage() {
    if (this.totalPropsCount === 0) return 100;
    return Math.min(100, Math.round((this.discoveredProps.size / this.totalPropsCount) * 100));
  }

  /**
   * Returns all discovered props grouped by category.
   * @returns {Object.<string, Object[]>}
   */
  getDiscoveredGroupedByCategory() {
    const grouped = {};
    for (const key of this.discoveredProps) {
      const vocab = getPropVocabulary(key);
      if (vocab) {
        const cat = vocab.category || 'general';
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(vocab);
      }
    }
    return grouped;
  }

  /**
   * Serializes discovered prop keys array for storage.
   * @returns {string[]}
   */
  serialize() {
    return Array.from(this.discoveredProps);
  }

  /**
   * Restores discovered prop keys from saved array.
   * @param {string[]} data 
   */
  deserialize(data) {
    if (Array.isArray(data)) {
      this.discoveredProps = new Set(data);
    }
  }
}
