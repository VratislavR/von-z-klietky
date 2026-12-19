// Dáta hry Škrečí sen (1. stupeň ZŠ). Sumy sú v celých eurách, vždy po 5 €, aby sa dali vyskladať bankovkami 5 – 100 €.
// Čísla sa dajú meniť priamo tu.

export const START_PENIAZE = 20;   // v peňaženke na začiatku
export const VRECKOVE = 30;        // pri prechode Štartom
export const ODMENA = [50, 5];     // prasiatko: za každých 50 € v ňom pridá 5 €
export const BANKOVKY = [100, 50, 20, 10, 5];

// Sen = cieľ sporenia, každý si jeden vylosuje.
export const SNY = [
  { ikona: '🚲', nazov: 'Bicykel', cena: 90 },
  { ikona: '🛼', nazov: 'Kolieskové korčule', cena: 70 },
  { ikona: '🛴', nazov: 'Kolobežka', cena: 60 },
  { ikona: '🏰', nazov: 'Stavebnica hrad', cena: 80 },
  { ikona: '🎸', nazov: 'Detská gitara', cena: 80 },
  { ikona: '🔭', nazov: 'Ďalekohľad', cena: 75 },
  { ikona: '⚽', nazov: 'Lopta a dres', cena: 60 },
  { ikona: '⛺', nazov: 'Stan na výlety', cena: 70 },
];

// Políčka dosky. t = typ (farba ako v hre Von z klietky):
// V štart, P príjem, E výdavok (potrebujem), D lákadlo (chcem), S tajomná karta, R prasiatko, T darovanie, O vynechaj kolo
const F = (t, ikona, nazov, suma = 0) => ({ t, ikona, nazov, suma });
export const DOSKA = [
  F('V', '🏁', 'Štart · vreckové', VRECKOVE),
  F('P', '🐕', 'Venčíš psa susedy', 10),
  F('D', '🍭', 'Cukríky v obchode', 5),
  F('S', '❓', 'Tajomná karta'),
  F('P', '🛒', 'Nakúpiš babke', 5),
  F('E', '✏️', 'Zošity a perá', 10),
  F('R', '🐷', 'Prasiatko'),
  F('P', '🍋', 'Stánok s limonádou', 20),
  F('D', '🎮', 'Hra do mobilu', 15),
  F('T', '🐶', 'Zbierka pre útulok', 5),
  F('S', '❓', 'Tajomná karta'),
  F('P', '🚗', 'Umyješ auto', 10),
  F('E', '🎁', 'Darček pre kamarátku', 10),
  F('O', '🤒', 'Chrípka – vynechaj kolo'),
  F('P', '🧸', 'Burza starých hračiek', 15),
  F('D', '🍦', 'Zmrzlina', 5),
  F('S', '❓', 'Tajomná karta'),
  F('E', '🚌', 'Výlet so školou', 15),
  F('R', '🐷', 'Prasiatko'),
  F('P', '🍂', 'Hrabeš lístie', 10),
  F('D', '🃏', 'Zberateľské kartičky', 10),
  F('S', '❓', 'Tajomná karta'),
  F('P', '🌷', 'Polievaš kvety susedovi', 5),
  F('T', '🎒', 'Zbierka pre deti v núdzi', 5),
  F('E', '🧢', 'Stratená čiapka – nová', 10),
  F('D', '🍟', 'Hranolky v bufete', 5),
  F('P', '📚', 'Predáš staré knihy', 10),
  F('S', '❓', 'Tajomná karta'),
];

// Tajomné karty. druh: prijem | platba (povinná) | lakadlo (voľba) | usmev | strata | zlava | drahsie | najdena | podvod | pocty | odmena
export const KARTY = [
  { id: 'K01', ikona: '👵', druh: 'prijem', suma: 20, nazov: 'Meniny', text: 'Babka ti na meniny dala 20 €.' },
  { id: 'K02', ikona: '🎂', druh: 'prijem', suma: 15, nazov: 'Narodeniny', text: 'Na narodeninovej oslave si dostal(a) 15 €.' },
  { id: 'K03', ikona: '🖍️', druh: 'prijem', suma: 10, nazov: 'Súťaž v kreslení', text: 'Tvoj obrázok vyhral! Odmena je 10 €.' },
  { id: 'K04', ikona: '👛', druh: 'najdena', suma: 10, nazov: 'Nájdená peňaženka', text: 'Na lavičke leží peňaženka s 10 € a kartičkou s menom. Čo urobíš?' },
  { id: 'K05', ikona: '🕳️', druh: 'strata', nazov: 'Diera vo vrecku', text: 'Na ihrisku sa ti z vrecka vytratila polovica peňazí z peňaženky.', poucenie: 'Peniaze v prasiatku sú doma v bezpečí.' },
  { id: 'K06', ikona: '🏷️', druh: 'zlava', suma: 10, nazov: 'Zľava!', text: 'Tvoj sen je v akcii. Je lacnejší o 10 €.' },
  { id: 'K07', ikona: '📈', druh: 'drahsie', suma: 5, nazov: 'Obchod zdražel', text: 'Tvoj sen zdražel o 5 €.', poucenie: 'Ceny sa časom menia. Väčšinou rastú.' },
  { id: 'K08', ikona: '🧢', druh: 'lakadlo', suma: 15, nazov: 'Rovnaká šiltovka', text: 'Kamarát chce, aby si si kúpil(a) rovnakú šiltovku ako on. Stojí 15 €.', poucenie: 'Nemusíš mať všetko, čo majú ostatní.' },
  { id: 'K09', ikona: '📺', druh: 'lakadlo', suma: 20, nazov: 'Reklama', text: 'V reklame vravia, že túto hračku MUSÍŠ mať. Stojí 20 €.', poucenie: 'Reklama chce, aby si míňal(a). Spýtaj sa: chcem to, alebo to potrebujem?' },
  { id: 'K10', ikona: '🔧', druh: 'platba', suma: 10, nazov: 'Pokazený bicykel', text: 'Spadla ti reťaz a praskla duša. Oprava stojí 10 €.', poucenie: 'Toto potrebuješ. Na také chvíle sa oplatí mať niečo odložené.' },
  { id: 'K11', ikona: '🧹', druh: 'usmev', nazov: 'Pomoc doma', text: 'Bez prosenia si upratal(a) izbu. Mamina sa usmieva.' },
  { id: 'K12', ikona: '📖', druh: 'usmev', nazov: 'Pomoc spolužiakovi', text: '{Pomohol|Pomohla} si spolužiakovi s úlohou.' },
  { id: 'K13', ikona: '🥐', druh: 'lakadlo', suma: 5, nazov: 'Desiata pre spolužiaka', text: 'Spolužiak zabudol desiatu. Kúpiš mu rožok za 5 €?', usmev: true },
  { id: 'K14', ikona: '🎩', druh: 'podvod', suma: 10, nazov: 'Zázračná ponuka', text: 'Neznámy pán sľubuje: „Daj mi 10 € a zajtra ti vrátim 20 €!“' },
  { id: 'K15', ikona: '🧮', druh: 'pocty', nazov: 'Počtárska karta', text: 'Vypočítaj a vyhraj 5 €.' },
  { id: 'K16', ikona: '🧮', druh: 'pocty', nazov: 'Počtárska karta', text: 'Vypočítaj a vyhraj 5 €.' },
  { id: 'K17', ikona: '🐷', druh: 'odmena', nazov: 'Prasiatko sa teší', text: 'Za sporenie dostaneš odmenu hneď teraz: 5 € za každých 50 € v prasiatku.' },
  { id: 'K18', ikona: '💧', druh: 'platba', suma: 5, nazov: 'Rozliaty čaj', text: 'Rozlial(a) si čaj na knihu z knižnice. Náhrada stojí 5 €.' },
];
