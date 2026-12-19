// Dáta hry Von z klietky: profesie a 92 kariet (+ 12 profesií = 104).
// Všetky sumy sú v eurách, ceny a mzdy Slovensko 2026. Texty sú vlastné.
// Úprava: stačí zmeniť čísla tu, hra si ROI a súčty dopočíta sama.

// m / z = názov povolania pre škrečka / škrečicu; zivot = mesačné výdavky na život (bez splátok); dlh = štartovací dlh zo školských čias.
export const PROFESIE = [
  { id: 'PR01', m: 'Predavač', z: 'Predavačka', mzda: 730, zivot: 660, dlh: null, hotovost: 150 },
  { id: 'PR02', m: 'Skladník', z: 'Skladníčka', mzda: 830, zivot: 725, dlh: { nazov: 'Mobil a televízor na splátky', suma: 800, splatka: 45 }, hotovost: 200 },
  { id: 'PR03', m: 'Čašník', z: 'Čašníčka', mzda: 850, zivot: 770, dlh: null, hotovost: 250 },
  { id: 'PR04', m: 'Kaderník (SZČO)', z: 'Kaderníčka (SZČO)', mzda: 900, zivot: 785, dlh: { nazov: 'Vybavenie salónu', suma: 2000, splatka: 60 }, hotovost: 300 },
  { id: 'PR05', m: 'Automechanik', z: 'Automechanička', mzda: 1050, zivot: 855, dlh: { nazov: 'Auto na úver', suma: 5000, splatka: 120 }, hotovost: 300 },
  { id: 'PR06', m: 'Zdravotný brat', z: 'Zdravotná sestra', mzda: 1150, zivot: 1030, dlh: null, hotovost: 400 },
  { id: 'PR07', m: 'Elektrikár (SZČO)', z: 'Elektrikárka (SZČO)', mzda: 1250, zivot: 1000, dlh: { nazov: 'Dodávka a náradie', suma: 7000, splatka: 160 }, hotovost: 500 },
  { id: 'PR08', m: 'Policajt', z: 'Policajtka', mzda: 1200, zivot: 1075, dlh: null, hotovost: 450 },
  { id: 'PR09', m: 'Učiteľ', z: 'Učiteľka', mzda: 1050, zivot: 900, dlh: { nazov: 'Študentská pôžička', suma: 3000, splatka: 50 }, hotovost: 350 },
  { id: 'PR10', m: 'Účtovník', z: 'Účtovníčka', mzda: 1250, zivot: 1120, dlh: null, hotovost: 500 },
  { id: 'PR11', m: 'Junior tester v IT', z: 'Junior testerka v IT', mzda: 1700, zivot: 1510, dlh: { nazov: 'Notebook a technika', suma: 3000, splatka: 90 }, hotovost: 700 },
  { id: 'PR12', m: 'Vodič kamiónu', z: 'Vodička kamiónu', mzda: 1450, zivot: 1150, dlh: { nazov: 'Auto na úver', suma: 9000, splatka: 200 }, hotovost: 600 },
];

// Typy aktív – podľa nich karta Trh vie, komu dáva ponuku.
export const TYPY = {
  etf: 'ETF fond', akcie: 'akcie', dlhopis: 'dlhopis', krypto: 'kryptomena', zlato: 'zlato',
  garaz: 'garáž / parkovanie', garsonka: 'garsónka', byt: 'byt', dom: 'dom / budova', pozemok: 'pozemok',
  'biznis-maly': 'malý biznis', biznis: 'firma', auto: 'auto', kurz: 'vzdelanie',
};
// Rastové aktíva neplatia mesačne, zarobia až pri predaji na poli Trh.
export const RASTOVE = ['etf', 'krypto', 'zlato', 'pozemok'];

// Príležitosť: cena, vklad (platíš hneď), uver (hypotéka/úver je už v cashflow), cf (mesačne).
// viac = dá sa kúpiť viac kusov (automaty, stánky...); bez neho sa nehnuteľnosť či firma dá vlastniť len raz.
const P = (id, nazov, typ, cena, vklad, uver, cf, popis, ef, viac) => ({ id, nazov, typ, cena, vklad, uver, cf, popis, ef, viac });

export const MALA = [
  P('M01', 'Pravidelná investícia do ETF na svetový index', 'etf', 500, 500, 0, 0, 'Tisíce firiem v jednom fonde. Nevypláca nič, hodnota rastie s trhom.'),
  P('M02', 'ETF na európske akcie', 'etf', 1000, 1000, 0, 0, 'Široko rozložené riziko, nízke poplatky. Zarobíš až pri predaji.'),
  P('M03', 'Akcie slovenskej energetickej firmy', 'akcie', 500, 500, 0, 2, 'Firma vypláca dividendu raz ročne.'),
  P('M04', 'Dividendový akciový fond', 'akcie', 1000, 1000, 0, 4, 'Fond vyberá firmy, ktoré pravidelne vyplácajú zisk.'),
  P('M05', 'Požičovňa stanov a spacákov na festivaly', 'biznis-maly', 600, 600, 0, 22, 'Lacný začiatok: výbavu požičiavaš cez inzerát, zarába hlavne v lete.', undefined, true),
  P('M06', 'Nová kryptomena, o ktorej sa hovorí na TikToku', 'krypto', 1000, 1000, 0, 0, 'Influencer sľubuje stonásobok. Projekt existuje tri týždne.'),
  P('M07', 'Investičné zlato – tehlička 20 g', 'zlato', 2200, 2200, 0, 0, 'Uchováva hodnotu, ale nič nevypláca.'),
  P('M08', 'Automat na kávu v autoservise', 'biznis-maly', 2500, 2500, 0, 85, 'Servis berie 15 % z tržby. Doplnenie raz týždenne.', undefined, true),
  P('M09', 'Použitý automat na snacky na internáte', 'biznis-maly', 900, 900, 0, 30, 'Kúpený z bazáru. Cez prázdniny nezarába nič.', undefined, true),
  P('M10', 'Požičovňa dvoch použitých elektrokolobežiek', 'biznis-maly', 1200, 1200, 0, 40, 'Sezónny biznis cez aplikáciu.', undefined, true),
  P('M11', 'Stánok s langošmi na letných festivaloch', 'biznis-maly', 4000, 4000, 0, 140, 'Víkendy v lete stojíš pri stánku, brigádnici robia zvyšok.', undefined, true),
  P('M12', 'Garáž v Košiciach na prenájom', 'garaz', 12000, 12000, 0, 60, 'Nájomník platí 60 € mesačne.'),
  P('M13', 'Parkovacie miesto v novostavbe v Bratislave', 'garaz', 18000, 18000, 0, 85, 'V centre je o parkovanie záujem.'),
  P('M14', 'Garsónka v Prievidzi na prenájom', 'garsonka', 68000, 14000, 54000, 55, 'Starší byt 28 m², nájomník už býva. Hypotéka je započítaná v cashflow.', undefined, true),
  P('M15', 'Garsónka v Lučenci', 'garsonka', 52000, 11000, 41000, 45, 'Lacný byt, nájom nízky. Hypotéka je započítaná v cashflow.', undefined, true),
  P('M16', 'Pozemok pri obci na Orave', 'pozemok', 6000, 6000, 0, 0, 'Zatiaľ orná pôda. Ak obec zmení územný plán, cena vyskočí.'),
  P('M17', 'Podiel v e-shope kamaráta', 'biznis-maly', 5000, 5000, 0, 170, 'Predáva doplnky pre hráčov. Rastie, ale nemá žiadnu rezervu.'),
  P('M18', 'Kurz a certifikát vo svojom odbore', 'kurz', 1200, 1200, 0, 0, 'Zvýši mzdu o 90 € mesačne. Pozor: mzda nie je pasívny príjem.', { mzda: 90 }),
  P('M19', 'Štátny dlhopis Slovenskej republiky', 'dlhopis', 500, 500, 0, 1, 'Bezpečné, ale výnos sotva pokryje infláciu.'),
  P('M20', 'Auto na lízing „kvôli odpisom“', 'auto', 22000, 4000, 18000, -60, 'Kamarát tvrdí, že sa to oplatí kvôli daniam. Ty nemáš firmu.'),
  P('M21', '3D tlačiareň a predaj výrobkov cez internet', 'biznis-maly', 900, 900, 0, 32, 'Tlačíš držiaky a hračky na objednávku, predaj beží cez e-shop.', undefined, true),
  P('M22', 'Fotovoltika na strechu rodičov', 'biznis-maly', 6000, 6000, 0, 45, 'Rodičia ti platia za ušetrenú elektrinu.'),
];

export const VELKA = [
  P('V01', 'Novostavba 2-izbového bytu v Žiline na prenájom', 'byt', 190000, 38000, 152000, -40, 'Nový, pekný, nájomník sa nájde hneď. Hypotéka je vyššia ako nájom.', undefined, true),
  P('V02', 'Starší 3-izbový byt v Nitre po rekonštrukcii', 'byt', 160000, 32000, 128000, 120, 'Prenajímaš ho rodine. Hypotéka je započítaná v cashflow.', undefined, true),
  P('V03', 'Dvojgarsónka pri univerzite v Trnave', 'byt', 140000, 28000, 112000, 140, 'Študenti sa striedajú každý rok, byt nestojí prázdny.', undefined, true),
  P('V04', 'Rodinný dom na Kysuciach s dvomi bytmi', 'dom', 210000, 42000, 168000, 260, 'V jednom byte nájomník, v druhom tiež. Údržba je na tebe.'),
  P('V05', 'Bytový dom so štyrmi bytmi v Rožňave', 'dom', 260000, 52000, 208000, 430, 'Lacné byty v meste, kde ľudia odchádzajú. Vysoký výnos, vyššie riziko.'),
  P('V06', 'Podiel v hoteli v Tatrách', 'biznis', 50000, 50000, 0, 100, 'Prestížne, ale výnos je len 2,4 % ročne.'),
  P('V07', 'Pizzeria s rozvozom v Banskej Bystrici', 'biznis', 95000, 45000, 50000, 1100, 'Zabehnutá prevádzka s manažérom. Úver na vybavenie je započítaný.'),
  P('V08', 'Autoumyváreň v Prešove', 'biznis', 120000, 60000, 60000, 1400, 'Bezkontaktná umyváreň, dvaja brigádnici.'),
  P('V09', 'Penzión na Liptove', 'biznis', 240000, 70000, 170000, 1250, 'V sezóne plný, v novembri prázdny. Úver je započítaný.'),
  P('V10', 'Franšíza kaviarne v nákupnom centre', 'biznis', 80000, 80000, 0, 1500, 'Značka a postupy sú hotové, platíš poplatok franšíze.'),
  P('V11', 'Malá účtovnícka firma na predaj', 'biznis', 30000, 30000, 0, 800, 'Majiteľ odchádza do dôchodku, klienti zostávajú.'),
  P('V12', 'Sklad na prenájom pri diaľnici D1', 'dom', 300000, 75000, 225000, 450, 'Dlhodobá zmluva s logistickou firmou.'),
  P('V13', 'Orná pôda 10 ha na Záhorí', 'pozemok', 60000, 25000, 35000, -50, 'Prenájom roľníkovi nepokryje splátku úveru. Pôda však zdražieva.'),
  P('V14', 'Apartmán pri mori v Chorvátsku na Airbnb', 'byt', 180000, 60000, 120000, 30, 'Krásne miesto na dovolenku. Výnos 0,6 % ročne.', undefined, true),
];

// Trh: ponuka = násobok kúpnej ceny pre daný typ aktíva (predaj je dobrovoľný), alebo udalosť pre všetkých.
const T = (id, nazov, popis, ef) => ({ id, nazov, popis, ...ef });
export const TRH = [
  T('T01', 'Záujemca o garsónky', 'Mladý pár hľadá prvý byt a ponúka o štvrtinu viac, než si zaplatil.', { ponuka: { garsonka: 1.25 } }),
  T('T02', 'Ceny bytov rastú', 'Kupci ponúkajú za byty o 15 % viac a za garáže o 20 % viac.', { ponuka: { byt: 1.15, garaz: 1.2 } }),
  T('T03', 'Banky sprísnili hypotéky', 'Kupcov je málo, ponúkajú o 10 % menej. Kto nemusí, nepredáva.', { ponuka: { byt: 0.9, garsonka: 0.9, dom: 0.9 } }),
  T('T04', 'Investičný fond skupuje domy', 'Za domy a budovy ponúka o 30 % viac.', { ponuka: { dom: 1.3 } }),
  T('T05', 'Obec mení územný plán', 'Z ornej pôdy budú stavebné pozemky. Cena 2,5-násobná.', { ponuka: { pozemok: 2.5 } }),
  T('T06', 'Akciové trhy rastú', 'ETF fondy sú o 40 % vyššie, akcie o 30 %, dlhopisy o 5 %.', { ponuka: { etf: 1.4, akcie: 1.3, dlhopis: 1.05 } }),
  T('T07', 'Prepad na burze', 'Akcie a ETF stratili tretinu hodnoty. Predaj je dobrovoľný – kto nepredá, nestratil nič.', { ponuka: { akcie: 0.65, etf: 0.65 } }),
  T('T08', 'Kryptobublina', 'Všetci chcú krypto. Ponuka je štvornásobok tvojej ceny.', { ponuka: { krypto: 4 } }),
  T('T09', 'Krach kryptoburzy', 'Burza zbankrotovala, kryptomeny stratili 90 %.', { ponuka: { krypto: 0.1 } }),
  T('T10', 'Neistota vo svete', 'Ľudia utekajú k zlatu. Ponuka je o 50 % vyššia.', { ponuka: { zlato: 1.5 } }),
  T('T11', 'Kupec na malé podniky', 'Podnikateľ ponúka trojnásobok toho, čo si zaplatil za malý biznis.', { ponuka: { 'biznis-maly': 3 } }),
  T('T12', 'Investor kupuje firmy', 'Za zabehnuté firmy ponúka o 50 % viac.', { ponuka: { biznis: 1.5 } }),
  T('T13', 'ECB zvýšila úrokové sadzby', 'Hypotéky zdraželi. Každej nehnuteľnosti s úverom klesne cashflow o 25 € mesačne.', { vsetci: { cfUver: -25 } }),
  T('T14', 'Inflácia', 'Ceny stúpli o 5 %. Mzdy ich dobehli, ale pasívne príjmy zostali rovnaké – koeficient slobody klesá.', { vsetci: { zivotPct: 5, mzdaPct: 5 } }),
  T('T15', 'Inflácia', 'Energie a nájmy zdraželi o 5 %, mzdy rovnako. Pasívne príjmy sa nezmenili.', { vsetci: { zivotPct: 5, mzdaPct: 5 } }),
  T('T16', 'Konkurencia', 'Do mesta prišiel veľký reťazec. Každý malý biznis stráca 30 % cashflow.', { vsetci: { cfTyp: { typ: 'biznis-maly', nasobok: 0.7 } } }),
];

const X = (id, nazov, suma) => ({ id, nazov, ef: { platba: suma } });
export const EXTRA = [
  X('E01', 'Rozbitý displej mobilu', 180), X('E02', 'Nový notebook – starý odišiel', 650), X('E03', 'Servis auta a nové pneumatiky', 420),
  X('E04', 'Pokuta za rýchlosť', 150), X('E05', 'Svadba kamaráta – dar a oblečenie', 250), X('E06', 'Dovolenka s partiou', 600),
  X('E07', 'Zubár – plomba a dentálna hygiena', 320), X('E08', 'Pokazená práčka', 380), X('E09', 'Black Friday „zľavy“', 290),
  X('E10', 'Vianočné darčeky', 350), X('E11', 'Lístky na festival a doprava', 220), X('E12', 'Nové okuliare', 260),
  X('E13', 'Ročná permanentka do posilňovne', 400), X('E14', 'Sťahovanie do nového podnájmu', 300), X('E15', 'Autoškola', 900),
  X('E16', 'Kaucia za nový podnájom', 700), X('E17', 'Oprava bicykla', 120), X('E18', 'Narodeninová oslava', 240),
  X('E19', 'Prispel si rodičom na nový kotol', 500), X('E20', 'Pokazená herná konzola – nová', 450),
];

// Život: buď jeden efekt, alebo voľby. ai = voľba počítačového hráča; aiAkMa = prednostná voľba, ak má toľko hotovosti.
export const ZIVOT = [
  { id: 'Z01', nazov: 'Narodilo sa ti dieťa', popis: 'Gratulujeme! Výdavky na dieťa sú 180 € mesačne, výbavička stojí 600 €. Štát ti vráti daňový bonus 100 € mesačne – pripočíta sa k mzde.', ef: { deti: 180, mzda: 100, platba: 600 } },
  { id: 'Z02', nazov: 'Svadba', popis: 'Aká bude?', volby: [
    { text: 'Veľká svadba pre 120 hostí (6 000 €)', ef: { platba: 6000 } },
    { text: 'Skromná svadba pre rodinu (1 500 €)', ef: { platba: 1500 }, ai: true }] },
  { id: 'Z03', nazov: 'Dedičstvo po starej mame', popis: 'Starká ti nechala úspory.', ef: { hotovost: 4000 } },
  { id: 'Z04', nazov: 'Povýšenie', popis: 'Šéf si všimol tvoju prácu. Mzda +150 € mesačne.', ef: { mzda: 150 } },
  { id: 'Z05', nazov: 'Povýšenie s presťahovaním', popis: 'Lepšie miesto v inom meste: mzda +250 €, ale nájom je o 120 € vyšší.', volby: [
    { text: 'Prijať', ef: { mzda: 250, zivot: 120 }, ai: true }, { text: 'Zostať', ef: {} }] },
  { id: 'Z06', nazov: 'Diaľkové štúdium popri práci', popis: 'Školné 900 €, po skončení mzda +120 €.', volby: [
    { text: 'Študovať (900 €)', ef: { platba: 900, mzda: 120 }, ai: true }, { text: 'Nie teraz', ef: {} }] },
  { id: 'Z07', nazov: 'Partner sa k tebe nasťahuje', popis: 'Delíte sa o nájom a energie. Výdavky −150 € mesačne.', ef: { zivot: -150 } },
  { id: 'Z08', nazov: 'Rozchod', popis: 'Byt na jedného je drahší. Výdavky +100 € mesačne.', ef: { zivot: 100 } },
  { id: 'Z09', nazov: 'Kamarát ti vrátil dlh', popis: 'Na peniaze si už ani nepamätal.', ef: { hotovost: 300 } },
  { id: 'Z10', nazov: 'Pes z útulku', popis: 'Nový člen rodiny. Očkovanie a výbava 300 €, krmivo a veterinár 40 € mesačne.', ef: { zivot: 40, platba: 300 } },
  { id: 'Z11', nazov: 'Trinásty plat', popis: 'Firma mala dobrý rok a vypláca ti jednu mzdu navyše.', ef: { trinasty: true } },
  { id: 'Z12', nazov: 'Potrebuješ auto', popis: 'Do novej práce sa nedá dostať autobusom.', volby: [
    { text: 'Nové auto na úver (18 000 €, splátka 320 €)', ef: { dlh: { nazov: 'Nové auto na úver', suma: 18000, splatka: 320 } } },
    { text: 'Jazdené auto za hotovosť (4 000 €)', ef: { platba: 4000 }, aiAkMa: 4000 },
    { text: 'Spolujazda s kolegom (+40 € mesačne)', ef: { zivot: 40 }, ai: true }] },
];

// Podvod: prvá voľba je vždy tá, ktorá naletí (podvod: true). strata = stratíš najviac toľko, koľko máš.
export const PODVOD = [
  { id: 'O01', nazov: 'SMS z „banky“', popis: '„Váš účet bol zablokovaný. Overte sa na odkaze bank-sk-overenie.com.“',
    volby: [{ text: 'Kliknúť a prihlásiť sa', ef: { strata: 1200, podvod: true } }, { text: 'Zavolať do banky na číslo z karty', ef: {} }],
    poucenie: 'Banka nikdy nepošle odkaz na prihlásenie v SMS.' },
  { id: 'O02', nazov: 'Platforma so zaručeným výnosom 20 % mesačne', popis: 'Kamarát ukazuje, že mu prvý mesiac naozaj vyplatili.',
    volby: [{ text: 'Vložiť 2 000 €', ef: { strata: 2000, podvod: true } }, { text: 'Nevložiť', ef: {} }],
    poucenie: 'Zaručený vysoký výnos neexistuje. Prvé výplaty sú z peňazí ďalších obetí.' },
  { id: 'O03', nazov: 'Reklama so známou osobnosťou', popis: 'Video, v ktorom známy moderátor odporúča investičnú aplikáciu.',
    volby: [{ text: 'Investovať 500 €', ef: { strata: 500, podvod: true } }, { text: 'Overiť si to', ef: {} }],
    poucenie: 'Video je deepfake. Známe tváre sa dajú falšovať.' },
  { id: 'O04', nazov: 'Kamarát chce, aby si mu ručil za úver', popis: '„Je to len formalita, splácať budem ja.“',
    volby: [{ text: 'Podpísať', ef: { dlh: { nazov: 'Ručenie za úver kamaráta', suma: 5000, splatka: 100 }, podvod: true } }, { text: 'Odmietnuť', ef: {} }],
    poucenie: 'Ručiteľ spláca, keď dlžník prestane. Kamarát prestal.' },
  { id: 'O05', nazov: 'Slúchadlá za tretinu ceny', popis: 'E-shop, ktorý existuje mesiac, platba iba prevodom.',
    volby: [{ text: 'Zaplatiť 90 € prevodom', ef: { strata: 90, podvod: true } }, { text: 'Kúpiť v overenom obchode', ef: {} }],
    poucenie: 'Falošný e-shop. Tovar nikdy nepríde.' },
  { id: 'O06', nazov: 'Zárobok z domu', popis: '„Skladaj perá doma, 800 € mesačne. Najprv zaplať 150 € za materiál.“',
    volby: [{ text: 'Zaplatiť 150 €', ef: { strata: 150, podvod: true } }, { text: 'Nezaplatiť', ef: {} }],
    poucenie: 'Ak musíš za prácu najprv platiť ty, nie je to práca.' },
  { id: 'O07', nazov: 'Skúšobné predplatné zadarmo', popis: 'Pred rokom si si zapol mesiac zadarmo. Odvtedy ti strhávajú peniaze.',
    volby: [{ text: 'Neriešiť to', ef: { zivot: 25, podvod: true } }, { text: 'Skontrolovať výpis a zrušiť', ef: {} }],
    poucenie: 'Raz za mesiac si prejdi výpis z účtu.' },
  { id: 'O08', nazov: 'Finančný poradca s istým fondom', popis: 'Sympatický poradca ponúka fond s istým výnosom 15 %.',
    volby: [{ text: 'Investovať 5 000 €', ef: { strata: 5000, podvod: true } }, { text: 'Overiť ho v registri NBS', ef: {} }],
    poucenie: 'Overenie v registri NBS je zadarmo. Tento poradca v ňom nebol.' },
];
