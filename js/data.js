// Dáta hry Von z klietky: 16 profesií a karty.
// Všetky sumy sú v eurách, ceny a mzdy Slovensko 2026. Texty sú vlastné.
// Úprava: stačí zmeniť čísla tu, hra si ROI a súčty dopočíta sama.

// lay = ročné riziko prepúšťania, rast = rast mzdy nad infláciu, strop = kariérny strop (× nástupná mzda),
// kolis = kolísanie príjmu (provízie, prepitné, zákazky); inšpirované finančným simulátorom autorov.
// auto = povolanie, ktoré už má auto (na úver) – hráč nevolí medzi MHD a autom;
// m / z = názov povolania pre škrečka / škrečicu; zivot = mesačné výdavky na život (bez splátok); dlh = štartovací dlh zo školských čias.
export const PROFESIE = [
  { id: 'PR01', m: 'Predavač', z: 'Predavačka', mzda: 730, zivot: 660, dlh: null, hotovost: 150, lay: 0.06, rast: 0.006, strop: 1.4, kolis: 0.02, popis: 'Vstupná práca v obchode. Nízky plat, ale novú prácu nájdeš rýchlo.' },
  { id: 'PR02', m: 'Skladník', z: 'Skladníčka', mzda: 830, zivot: 725, dlh: { nazov: 'Mobil a televízor na splátky', suma: 800, splatka: 45, urok: 0.15 }, hotovost: 200, lay: 0.065, rast: 0.005, strop: 1.45, kolis: 0.02, popis: 'Nízky vstup, málo priestoru na rast. Automatizácia tlačí na miesta.' },
  { id: 'PR03', m: 'Čašník', z: 'Čašníčka', mzda: 850, zivot: 770, dlh: null, hotovost: 250, lay: 0.085, rast: 0.008, strop: 1.65, kolis: 0.09, popis: 'Časť príjmu v prepitnom, silná sezónnosť a najvyššia fluktuácia.' },
  { id: 'PR04', m: 'Kaderník (SZČO)', z: 'Kaderníčka (SZČO)', mzda: 900, zivot: 785, dlh: { nazov: 'Vybavenie salónu', suma: 2000, splatka: 60, urok: 0.1 }, hotovost: 300, lay: 0.03, rast: 0.012, strop: 1.9, kolis: 0.1, popis: 'Živnosť: príjem podľa počtu klientov, bez nemocenskej od zamestnávateľa.' },
  { id: 'PR05', auto: true, m: 'Automechanik', z: 'Automechanička', mzda: 1050, zivot: 855, dlh: { nazov: 'Auto na úver', suma: 5000, splatka: 120, urok: 0.08 }, hotovost: 300, lay: 0.03, rast: 0.012, strop: 1.8, kolis: 0.03, popis: 'Remeslo s dopytom, s praxou rastie aj plat.' },
  { id: 'PR06', m: 'Zdravotný brat', z: 'Zdravotná sestra', mzda: 1150, zivot: 1030, dlh: null, hotovost: 400, lay: 0.006, rast: 0.01, strop: 1.6, kolis: 0.03, popis: 'Nedostatkové povolanie, nadčasy a služby zvyšujú príjem.' },
  { id: 'PR07', auto: true, m: 'Elektrikár (SZČO)', z: 'Elektrikárka (SZČO)', mzda: 1250, zivot: 1000, dlh: { nazov: 'Dodávka a náradie', suma: 7000, splatka: 160, urok: 0.08 }, hotovost: 500, lay: 0.025, rast: 0.014, strop: 2.05, kolis: 0.06, popis: 'Remeslo s dopytom. Na živnosti zarába viac, ale zákazky kolíšu.' },
  { id: 'PR08', m: 'Policajt', z: 'Policajtka', mzda: 1200, zivot: 1075, dlh: null, hotovost: 450, lay: 0.008, rast: 0.008, strop: 1.5, kolis: 0.02, popis: 'Istota a výsluhový dôchodok, ale nízky kariérny strop.' },
  { id: 'PR09', m: 'Učiteľ', z: 'Učiteľka', mzda: 1050, zivot: 900, dlh: { nazov: 'Študentská pôžička', suma: 3000, splatka: 50, urok: 0.02 }, hotovost: 350, lay: 0.012, rast: 0.008, strop: 1.5, kolis: 0.015, popis: 'Vysoká istota, tabuľkový plat, prázdniny. Rast je pomalý.' },
  { id: 'PR10', m: 'Účtovník', z: 'Účtovníčka', mzda: 1250, zivot: 1120, dlh: null, hotovost: 500, lay: 0.04, rast: 0.012, strop: 2.1, kolis: 0.03, popis: 'Stabilný odbor, príjem rastie s certifikátmi a skúsenosťami.' },
  { id: 'PR11', m: 'Junior tester v IT', z: 'Junior testerka v IT', mzda: 1700, zivot: 1510, dlh: { nazov: 'Notebook a technika', suma: 3000, splatka: 90, urok: 0.12 }, hotovost: 700, lay: 0.05, rast: 0.02, strop: 2.9, kolis: 0.07, popis: 'Najvyšší strop, ale zručnosti rýchlo zastarávajú.' },
  { id: 'PR12', auto: true, m: 'Vodič kamiónu', z: 'Vodička kamiónu', mzda: 1450, zivot: 1150, dlh: { nazov: 'Auto na úver', suma: 9000, splatka: 200, urok: 0.08 }, hotovost: 600, lay: 0.04, rast: 0.006, strop: 1.35, kolis: 0.05, popis: 'Slušný štart, ale strop príde skoro. Veľa času mimo domova.' },
  { id: 'PR13', m: 'Obchodný zástupca', z: 'Obchodná zástupkyňa', mzda: 950, zivot: 860, dlh: null, hotovost: 300, lay: .075, rast: .016, strop: 2.7, kolis: .2, popis: 'Nízky základ plus provízie. Vysoký strop, ale príjem poriadne kolíše.' },
  { id: 'PR14', m: 'Administratívny pracovník', z: 'Administratívna pracovníčka', mzda: 980, zivot: 900, dlh: null, hotovost: 350, lay: .055, rast: .009, strop: 1.6, kolis: .02, popis: 'Stabilné, pokojné miesto, ale najviac ohrozené automatizáciou.' },
  { id: 'PR15', m: 'Kuchár', z: 'Kuchárka', mzda: 900, zivot: 820, dlh: null, hotovost: 250, lay: .085, rast: .008, strop: 1.65, kolis: .09, popis: 'Sezóna, víkendy a prepitné. Šikovní kuchári sa vypracujú, prevádzky však často končia.' },
  { id: 'PR16', m: 'Junior marketér', z: 'Junior marketérka', mzda: 1050, zivot: 940, dlh: { nazov: 'Notebook a kurzy na splátky', suma: 1500, splatka: 60, urok: 0.12 }, hotovost: 400, lay: .065, rast: .012, strop: 2.0, kolis: .05, popis: 'Zaujímavá práca so sociálnymi sieťami, ale pri škrtoch v kríze ide ako prvá.' },
];

// Typy aktív – podľa nich karta Trh vie, komu dáva ponuku.
export const TYPY = {
  etf: 'ETF fond', akcie: 'akcie', dlhopis: 'dlhopis', krypto: 'kryptomena', zlato: 'zlato',
  garaz: 'garáž / parkovanie', garsonka: 'garsónka', byt: 'byt', dom: 'dom / budova', pozemok: 'pozemok',
  'biznis-maly': 'malý biznis', biznis: 'firma', auto: 'auto', kurz: 'vzdelanie', domov: 'vlastné bývanie', doprava: 'vlastné auto', izp: 'investičné životné poistenie', fotovoltika: 'fotovoltika (u rodičov)',
};
// Hodnota aktív sa mení každú výplatu (štvrťrok): [priemerný rast ročne, výkyv za štvrťrok].
// Dlhodobé priemery: akcie USA (S&P 500) ~9-10 % ročne, svetové akcie ~8 %, Európa ~6 %, zlato ~5 %, byty na SK ~3-5 %.
export const RAST = {
  etf: [0.08, 0.07], akcie: [0.06, 0.09], dlhopis: [0.03, 0.01], zlato: [0.05, 0.06], krypto: [0, 0.3],
  izp: [0.02, 0.01], fotovoltika: [-0.08, 0], pozemok: [0.04, 0.02], garsonka: [0.03, 0.02], byt: [0.03, 0.02], dom: [0.03, 0.02], domov: [0.03, 0.02], garaz: [0.02, 0.01], doprava: [-0.15, 0],
};
// Úver v cene aktíva sa spláca anuitne: [úrok ročne, roky]. Splátka je už odrátaná v cashflow karty.
export const UVERY = { garsonka: [0.038, 30], byt: [0.038, 30], dom: [0.038, 30], pozemok: [0.05, 15], biznis: [0.06, 10], auto: [0.07, 5] };
// Podnikanie: šanca krachu za štvrťrok a šanca, že nestíhaš (za každý podnik).
// vypadok = šanca za štvrťrok, že nehnuteľnosť, automat či prenájom jeden mesiac nezarobí (zaniknúť nemôžu).
export const RIZIKO = { 'biznis-maly': 0.015, biznis: 0.01, cas: 0.04, vypadok: 0.05 };
export const NEHNUTELNOSTI = ['garsonka', 'byt', 'dom', 'garaz'];
// Biznisy bez tvojej každodennej práce: automaty, prenájom vecí a ubytovanie. Podľa názvu, aby platilo aj pre generované karty a staré uložené hry.
const BEZ_PRACE = /^(Automat|Použitý automat|Nabíjačka|Výdajný box|Bilbord|Požičovňa|Prenájom|Chata|Penzión|Podiel v hoteli|Podiel v samoobslužnej)/;
export const rizikovy = a => (a.typ === 'biznis-maly' || a.typ === 'biznis') && !BEZ_PRACE.test(a.nazov);
export const moznyVypadok = a => a.cf > 0 && (NEHNUTELNOSTI.includes(a.typ) || (!!RIZIKO[a.typ] && !rizikovy(a)));
// Rastové aktíva neplatia mesačne, zarobia až pri predaji na poli Trh.
export const RASTOVE = ['etf', 'krypto', 'zlato', 'pozemok'];

// Príležitosť: cena, vklad (platíš hneď), uver (hypotéka/úver je už v cashflow), cf (mesačne).
// viac = dá sa kúpiť viac kusov (automaty, stánky...); bez neho sa nehnuteľnosť či firma dá vlastniť len raz.
const P = (id, nazov, typ, cena, vklad, uver, cf, popis, ef, viac, rast) => ({ id, nazov, typ, cena, vklad, uver, cf, popis, ef, viac, rast });

export const MALA = [
  P('M01', 'ETF na index S&P 500 (500 najväčších firiem USA)', 'etf', 500, 500, 0, 0, 'Za posledných 50 rokov v priemere ~9 – 10 % ročne. V zlom roku však aj −35 %. Nevypláca nič, zarába rastom hodnoty.', undefined, true, 0.09),
  P('M02', 'ETF na celý svet (MSCI World)', 'etf', 1000, 1000, 0, 0, 'Najpopulárnejší fond pre začiatočníkov: 1 500 firiem z 23 krajín. Dlhodobo ~8 % ročne, nízke poplatky.', undefined, true, 0.08),
  P('M03', 'Akcie slovenskej energetickej firmy', 'akcie', 500, 500, 0, 2, 'Firma vypláca dividendu raz ročne. Jedna firma = väčšie riziko ako fond.'),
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
  P('M18', 'Kurz a certifikát vo svojom odbore', 'kurz', 1200, 1200, 0, 0, 'Zvýši mzdu o 90 € mesačne. Pozor: mzda nie je pasívny príjem.', { mzda: 90, kurz: 'certifikat' }),
  P('M19', 'Štátny dlhopis Slovenskej republiky', 'dlhopis', 500, 500, 0, 1, 'Bezpečné, ale výnos sotva pokryje infláciu.'),
  P('M20', 'Auto na lízing „kvôli odpisom“', 'auto', 22000, 4000, 18000, -60, 'Kamarát tvrdí, že sa to oplatí kvôli daniam. Ty nemáš firmu.'),
  P('M21', '3D tlačiareň a predaj výrobkov cez internet', 'biznis-maly', 900, 900, 0, 32, 'Tlačíš držiaky a hračky na objednávku, predaj beží cez e-shop.', undefined, true),
  P('M22', 'Fotovoltika na strechu rodičov', 'fotovoltika', 6000, 6000, 0, -15, 'Znie to ako investícia, ale elektrinu ušetria rodičia, nie ty. Ty platíš len poistenie a servis a panely každý rok strácajú hodnotu.'),
  P('M23', 'Investičné životné poistenie od známeho poradcu', 'izp', 0, 0, 0, -50, 'Poradca sľubuje poistenie aj zhodnotenie v jednom: 50 € mesačne na 20 rokov, nič neplatíš vopred. Z platieb prvých dvoch rokov však ide takmer všetko na jeho províziu a poplatky.'),
  // vedľajšie biznisy (pasívny príjem popri práci, zaniknúť môžu len tie, ktoré vyžadujú tvoju prácu – pozri rizikovy())
  P('M24', 'Podiel v samoobslužnej autoumyvárni (1 box)', 'biznis-maly', 8000, 8000, 0, 230, 'Kamarát prevádzkuje umyváreň, ty financuješ jeden box. Funguje na mince a karty, nikto pri tom nemusí stáť.'),
  P('M25', 'Nabíjačka pre elektromobily pri penzióne', 'biznis-maly', 3500, 3500, 0, 95, 'Majiteľ penziónu dá miesto, ty nabíjačku. Zarába, keď hostia nabíjajú.'),
  P('M26', 'Prenájom dodávky na sťahovanie cez aplikáciu', 'biznis-maly', 7000, 7000, 0, 190, 'Jazdená dodávka, rezervácie cez internet. Pozor na servis a škody od zákazníkov.'),
  P('M27', 'E-shop s digitálnymi šablónami', 'biznis-maly', 600, 600, 0, 20, 'Raz vyrobíš šablóny na faktúry a plánovače, potom sa predávajú samy.', undefined, true),
  P('M28', 'Automat na kvety a darčeky pri nemocnici', 'biznis-maly', 3000, 3000, 0, 85, 'Doplníš ho dvakrát týždenne, predáva aj v noci.', undefined, true),
  P('M29', 'Skladová bunka (self-storage) na prenájom', 'garaz', 4500, 4500, 0, 45, 'Bezpečný, nudný príjem: ľudia si v nej skladujú veci pri sťahovaní.'),
  P('M30', 'Požičovňa svadobnej výzdoby a stanov', 'biznis-maly', 2500, 2500, 0, 70, 'V sezóne každý víkend na svadbách, v zime nič.'),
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
  T('T01', 'Záujemca o garsónky', 'Mladý pár hľadá prvý byt a ponúka o 15 % viac, než je trhová cena.', { ponuka: { garsonka: 1.15 } }),
  T('T02', 'Ceny bytov rastú', 'Kupci ponúkajú za byty a garáže o 10 % viac, než je trhová cena.', { ponuka: { byt: 1.1, garaz: 1.1 } }),
  T('T03', 'Banky sprísnili hypotéky', 'Kupcov je málo, ponúkajú o 10 % menej. Kto nemusí, nepredáva.', { ponuka: { byt: 0.9, garsonka: 0.9, dom: 0.9 } }),
  T('T04', 'Investičný fond skupuje domy', 'Za domy a budovy ponúka o 15 % viac, než je trhová cena.', { ponuka: { dom: 1.15 } }),
  T('T05', 'Obec mení územný plán', 'Z ornej pôdy budú stavebné pozemky. Cena 2,5-násobná.', { ponuka: { pozemok: 2.5 } }),
  T('T06', 'Akciové trhy rastú', 'Rekordy na burzách: ETF a akcie sú o 15 % vyššie. Môžeš predať za trhovú cenu.', { vsetci: { cenaTyp: { etf: 1.15, akcie: 1.15 } }, ponuka: { etf: 1, akcie: 1, dlhopis: 1 } }),
  T('T07', 'Prepad na burze', 'ETF a akcie stratili tretinu hodnoty. Predaj je dobrovoľný – kto nepredá a počká, o nič nepríde. Trhy sa historicky vždy zotavili.', { vsetci: { cenaTyp: { etf: 0.65, akcie: 0.65 } }, ponuka: { etf: 1, akcie: 1 } }),
  T('T08', 'Kryptobublina', 'Všetci chcú krypto, cena sa strojnásobila. Môžeš predať za trhovú cenu.', { vsetci: { cenaTyp: { krypto: 3 } }, ponuka: { krypto: 1 } }),
  T('T09', 'Krach kryptoburzy', 'Burza zbankrotovala, kryptomeny stratili 90 %.', { vsetci: { cenaTyp: { krypto: 0.1 } }, ponuka: { krypto: 1 } }),
  T('T10', 'Neistota vo svete', 'Ľudia utekajú k zlatu, cena stúpla o 30 %. Môžeš predať za trhovú cenu.', { vsetci: { cenaTyp: { zlato: 1.3 } }, ponuka: { zlato: 1 } }),
  T('T11', 'Kupec na malé podniky', 'Podnikateľ ponúka trojnásobok ceny, za ktorú bol malý biznis kúpený.', { ponuka: { 'biznis-maly': 3 } }),
  T('T12', 'Investor kupuje firmy', 'Za zabehnuté firmy ponúka o 50 % viac.', { ponuka: { biznis: 1.5 } }),
  T('T13', 'ECB zvýšila úrokové sadzby', 'Hypotéky zdraželi. Každej nehnuteľnosti s úverom klesne cashflow o 25 € mesačne.', { vsetci: { cfUver: -25 } }),
  T('T14', 'Inflácia', 'Ceny stúpli o 5 %. Mzdy ich dobehli, ale pasívne príjmy zostali rovnaké – koeficient slobody klesá.', { vsetci: { zivotPct: 5, mzdaPct: 5 } }),
  T('T15', 'Inflácia', 'Energie a nájmy zdraželi o 5 %, mzdy rovnako. Pasívne príjmy sa nezmenili.', { vsetci: { zivotPct: 5, mzdaPct: 5 } }),
  T('T16', 'Konkurencia', 'Do mesta prišiel veľký reťazec. Každý malý biznis stráca 30 % cashflow.', { vsetci: { cfTyp: { typ: 'biznis-maly', nasobok: 0.7 } } }),
];

// auto = výdavok len pre toho, kto má auto (MHD cestujúci ho nedostane)
// bezAuta = len pre toho, kto auto nemá (autoškola); najomnik = len pre toho, kto býva v nájme
const X = (id, nazov, suma, auto, bezAuta) => ({ id, nazov, ef: { platba: suma }, auto, bezAuta });
export const EXTRA = [
  X('E01', 'Rozbitý displej mobilu', 180), X('E02', 'Nový notebook – starý odišiel', 650), X('E03', 'Servis auta a nové pneumatiky', 420, true),
  X('E04', 'Pokuta za rýchlosť', 150, true), X('E05', 'Svadba kamaráta – dar a oblečenie', 250), X('E06', 'Dovolenka s partiou', 600),
  X('E07', 'Zubár – plomba a dentálna hygiena', 320), X('E08', 'Pokazená práčka', 380), X('E09', 'Black Friday „zľavy“', 290),
  X('E10', 'Vianočné darčeky', 350), X('E11', 'Lístky na festival a doprava', 220), X('E12', 'Nové okuliare', 260),
  X('E13', 'Ročná permanentka do posilňovne', 400), { ...X('E14', 'Sťahovanie do nového podnájmu', 300), najomnik: true }, X('E15', 'Autoškola', 900, false, true),
  { ...X('E16', 'Kaucia za nový podnájom', 700), najomnik: true }, X('E17', 'Oprava bicykla', 120), X('E18', 'Narodeninová oslava', 240),
  X('E19', 'Príspevok rodičom na nový kotol', 500), X('E20', 'Pokazená herná konzola – nová', 450),
  X('E21', 'STK, emisná kontrola a povinné zmluvné poistenie auta', 280, true),
];

// Život: buď jeden efekt, alebo voľby. raz = udalosť príde hráčovi najviac raz; poistka = ktorá poistka ju kryje.
// Život: buď jeden efekt, alebo voľby. ai = voľba počítačového hráča; aiAkMa = prednostná voľba, ak má toľko hotovosti.
export const ZIVOT = [
  { id: 'Z01', nazov: 'Bonus za projekt', popis: 'Projekt, na ktorom si pracoval(a), dopadol výborne.', ef: { hotovost: 800 } },
  { id: 'Z02', raz: true, nazov: 'Svadba súrodenca', popis: 'Dar, oblek a cesta na svadbu.', ef: { platba: 400 } },
  { id: 'Z03', raz: true, nazov: 'Dedičstvo po starej mame', popis: 'Starká ti nechala úspory.', ef: { hotovost: 4000 } },
  { id: 'Z04', nazov: 'Povýšenie', popis: 'Šéf si všimol tvoju prácu. Mzda +150 € mesačne.', ef: { mzda: 150 } },
  { id: 'Z05', nazov: 'Ponuka inej práce', popis: 'Ozval sa ti headhunter s ponukou úplne inej práce.', novaPraca: true },
  { id: 'Z06', raz: true, nazov: 'Diaľkové štúdium popri práci', popis: 'Školné 900 €, po skončení mzda +120 €.', volby: [
    { text: 'Študovať (900 €)', ef: { platba: 900, mzda: 120 }, ai: true }, { text: 'Nie teraz', ef: {} }] },
  { id: 'Z07', nazov: 'Víkendová brigáda', popis: 'Kamarát potreboval pomôcť so sťahovaním firmy.', ef: { hotovost: 500 } },
  { id: 'Z08', nazov: 'Zdraženie energií', popis: 'Dodávateľ zvýšil ceny elektriny a plynu. Výdavky +40 € mesačne.', ef: { zivot: 40 } },
  { id: 'Z09', nazov: 'Kamarát ti vrátil dlh', popis: 'Na peniaze si už ani nepamätal.', ef: { hotovost: 300 } },
  { id: 'Z10', raz: true, nazov: 'Pes z útulku', popis: 'Nový člen rodiny. Očkovanie a výbava 300 €, krmivo a veterinár 40 € mesačne.', ef: { zivot: 40, platba: 300 } },
  { id: 'Z11', nazov: 'Trinásty plat', popis: 'Firma mala dobrý rok a vypláca ti jednu mzdu navyše.', ef: { trinasty: true } },
  { id: 'Z12', nazov: 'Rodičia potrebujú pomoc', popis: 'Prispel(a) si na opravu strechy u rodičov.', ef: { platba: 600 } },
  { id: 'Z13', nazov: 'Kamarát si chce požičať 1 000 €', popis: 'Vraj ti ich vráti o mesiac. Zmluvu nechce podpísať – „veď sme kamaráti“.', volby: [
    { text: 'Požičať 1 000 €', ef: { strata: 1000 } }, { text: 'Odmietnuť', ef: {}, ai: true }] },
  { id: 'Z14', nazov: 'Susedia ti vytopili byt', popis: 'Oprava podlahy a nábytku stojí 900 €. Poistenie domácnosti kryje škodu, platíš len spoluúčasť.', ef: { platba: 900 }, poistka: 'domacnost' },
  { id: 'Z15', nazov: 'Zlomená noha na lyžovačke', popis: 'Mesiac PN a rehabilitácia – výpadok príjmu 400 €. Poistenie PN a úrazu ho preplatí.', ef: { platba: 400 }, poistka: 'pn' },
  { id: 'Z16', raz: true, nazov: 'Mačka z útulku', popis: 'Očkovanie a výbava 200 €, krmivo a veterinár 30 € mesačne.', ef: { zivot: 30, platba: 200 } },
  { id: 'Z17', nazov: 'Dovolenka snov', popis: 'Partia plánuje dovolenku. Kam pôjdeš?', volby: [
    { text: 'Exotika na dva týždne (3 000 €)', ef: { platba: 3000 } }, { text: 'Chata na Slovensku (400 €)', ef: { platba: 400 }, ai: true }] },
  { id: 'Z18', nazov: 'Odmena za zlepšovák', popis: 'Tvoj nápad ušetril firme peniaze, dostávaš odmenu.', ef: { hotovost: 700 } },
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
    volby: [{ text: 'Podpísať', ef: { dlh: { nazov: 'Ručenie za úver kamaráta', suma: 5000, splatka: 100, urok: 0.08 }, podvod: true } }, { text: 'Odmietnuť', ef: {} }],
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

// Druhy dopravy (ceny 2026): MHD je vo výdavkoch na život, auto má navyše prevádzku 90 € mesačne.
export const DOPRAVA = [
  { id: 'mhd', nazov: 'MHD a bicykel', cena: 0, uver: 0, splatka: 0 },
  { id: 'jazdene', nazov: 'Jazdené auto', cena: 4000, uver: 0, splatka: 0 },
  { id: 'nove', nazov: 'Nové auto na úver', cena: 0, uver: 18000, splatka: 360, urok: 0.07 },
];

// Míľniky života: prídu raz, keď hráč dosiahne vek (začína ako 20-ročný). podmienka = stav hráča.
// ai = voľba počítačového hráča; ak voľba stojí vklad, hra ju ponúkne len tomu, kto na ňu má.
export const MILNIKY = [
  { id: 'doprava', vek: 20, podmienka: 'bezAuta', nazov: 'Ako budeš chodiť do práce?', popis: 'Mesačník na MHD už máš vo výdavkoch (~50 €). Auto stojí viac než len kúpa: benzín, PZP, servis a STK. Zmeniť to môžeš kedykoľvek počas ťahu v karte hráča.', volby: [
    { text: 'MHD a bicykel', ef: { doprava: 'mhd' }, ai: true },
    { text: 'Jazdené auto za 4 000 € (+90 € mesačne prevádzka)', ef: { doprava: 'jazdene' } },
    { text: 'Nové auto na úver 18 000 € (splátka 360 € + 90 € prevádzka)', ef: { doprava: 'nove' } }] },
  { id: 'odchod', vek: 21, podmienka: 'uRodicov', nazov: 'Odsťahovať sa od rodičov', popis: 'Je čas postaviť sa na vlastné nohy. Kde budeš bývať?', volby: [
    { text: 'Vlastný podnájom (plný nájom)', ef: { odRodicov: 1 } },
    { text: 'Spolubývanie s kamarátom (nájom o tretinu nižší)', ef: { odRodicov: 0.65 }, ai: true }] },
  { id: 'partner', vek: 22, nazov: 'Spoločné bývanie', popis: 'S partnerom / partnerkou uvažujete, že sa k sebe nasťahujete. Nájom sa delí na polovicu, ale spoločný život stojí niečo navyše.', volby: [
    { text: 'Nasťahovať sa k sebe (nájom na polovicu, +60 € ostatné výdavky)', ef: { najomPct: -50, zivot: 60, partner: true }, ai: true },
    { text: 'Zatiaľ bývať každý zvlášť', ef: {} }] },
  { id: 'svadba', vek: 24, podmienka: 'partner', nazov: 'Svadba', popis: 'Priemerná svadba na Slovensku stojí 8 000 € až 15 000 €. Dá sa aj skromne.', volby: [
    { text: 'Veľká svadba pre 120 hostí (9 000 €)', ef: { platba: 9000 } },
    { text: 'Skromná svadba pre rodinu (2 000 €)', ef: { platba: 2000 }, ai: true },
    { text: 'Zatiaľ nie', ef: {} }] },
  { id: 'byvanie', vek: 25, nazov: 'Vlastné bývanie alebo nájom?', popis: 'Vlastný byt nie je investícia, ktorá ti platí – stále platíš hypotéku, len namiesto nájmu. Ale splátka znižuje dlh a byt ti ostane.', volby: [
    { text: 'Ostať v nájme', ef: {}, ai: true },
    { text: 'Starší 2-izbový byt 120 000 € (vklad 12 000 €)', ef: { domov: { nazov: 'Vlastný byt – starší 2-izbový', cena: 120000, vklad: 12000 } } },
    { text: 'Nový 2-izbový byt 180 000 € (vklad 18 000 €)', ef: { domov: { nazov: 'Vlastný byt – novostavba', cena: 180000, vklad: 18000 } } }] },
];

// Pole Vzdelanie: kurzy zvyšujú mzdu (nie pasívny príjem!); rekvalifikácia = náhodné nové, lepšie platené povolanie.
export const KURZY = [
  { id: 'certifikat', nazov: 'Odborný certifikát vo svojom odbore', cena: 1200, mzda: 90 },
  { id: 'jazyk', nazov: 'Kurz angličtiny na úroveň B2', cena: 800, mzda: 60 },
  { id: 'rekval', nazov: 'Rekvalifikácia na nové povolanie', cena: 2000, rekvalifikacia: true },
];

// Poistenie: mesačné poistné sa pripočíta k výdavkom B. Kryje vybrané udalosti.
export const POISTENIA = [
  { id: 'domacnost', nazov: 'Poistenie domácnosti a elektroniky', mesacne: 10, spoluucast: 50, kryje: ['E01', 'E02', 'E08', 'E20'],
    popis: 'Rozbitý mobil, notebook, práčka či konzola: zaplatíš len spoluúčasť 50 €.' },
  { id: 'pn', nazov: 'Poistenie PN a úrazu', mesacne: 15, popis: 'Na poli Zdravie neprídeš o výplatu – výpadok príjmu preplatí poisťovňa.' },
];

// 7 stupňov finančného zdravia – metodika Mgr. Anity Klimkovej (anitaklimkova.sk/financne-sluzby/financne-zdravie/)
export const ZDRAVIE = [
  { t: 'Finančná kríza', c: '#c0392b', d: 'Výdavky presahujú príjmy. Každý mesiac sa zadlžuješ alebo čerpáš úspory – dlhodobo neudržateľné.', tip: 'Zostav rozpočet, zastav zbytočné výdavky a hľadaj vyšší príjem.' },
  { t: 'Prežívanie – od výplaty k výplate', c: '#e67e22', d: 'Príjmy pokrývajú výdavky, ale bez rezervy. Akákoľvek neočakávaná udalosť môže spôsobiť problém.', tip: 'Buduj núdzový fond – aspoň 1 mesačný výdavok.' },
  { t: 'Stabilita – záchranná sieť', c: '#d4a106', d: 'Máš malú rezervu na neočakávané výdavky, ale ešte nie si plne zabezpečený.', tip: 'Doplň rezervu na 3 – 6 mesačných výdavkov a začni pravidelne investovať.' },
  { t: 'Bezpečnosť – finančný vankúš', c: '#2e9e5b', d: 'Máš núdzový fond a pokryješ výdavky aj pri výpadku príjmu na niekoľko mesiacov.', tip: 'Zvýš investície na 15 – 20 % príjmu a rozlož zdroje príjmov.' },
  { t: 'Sloboda výberu – flexibilita', c: '#1a8a3e', d: 'Investície vytvárajú pasívny príjem, ktorý pokrýva časť výdavkov. Máš slobodu v rozhodnutiach.', tip: 'Zameraj sa na rast pasívneho príjmu a reinvestuj výnosy.' },
  { t: 'Finančná nezávislosť', c: '#185FA5', d: 'Pasívny príjem pokrýva väčšinu výdavkov. Práca je voľbou, nie nutnosťou.', tip: 'Chráň a rozkladaj majetok, optimalizuj dane.' },
  { t: 'Finančná sloboda a prosperita', c: '#7f4fc2', d: 'Majetok a pasívny príjem ti umožňujú žiť bez finančných obmedzení. Majetok rastie, aj keď spíš.', tip: 'Chráň a rozvíjaj bohatstvo, zdieľaj skúsenosti.' },
];
// Orientačné pravidlo: koľkonásobok ročného čistého príjmu by mal mať človek v danom veku ako čistý majetok.
export const CIEL_MAJETKU = { 30: 1, 40: 3, 50: 6, 60: 8 };

// Štartovacie scenáre (inšpirované finančným simulátorom autorov). Platia pre všetkých hráčov v hre.
// mzda / zivot = násobok mzdy a výdavkov povolania; szco = všetci sú živnostníci (kolísanie, bez nemocenskej, nižší dôchodok).
export const SCENARE = [
  { id: 'prva', nazov: 'Prvá práca (20 rokov)', vek: 20, popis: 'Máš 20 rokov a prvú prácu. Klasický štart.' },
  { id: 'po-strednej', nazov: 'Po strednej (18 rokov)', vek: 18, mzda: 0.9, uRodicov: true,
    popis: 'Nastupuješ hneď po maturite: o 10 % nižšia mzda, ale 2 roky času navyše. Bývaš u rodičov a prispievaš im 180 € mesačne, v 21 sa osamostatníš.' },
  { id: 'absolvent', nazov: 'Absolvent VŠ (24 rokov)', vek: 24, mzda: 1.25, hotovost: 500, dlh: { nazov: 'Pôžička od rodiny na štúdium', suma: 4000, splatka: 70, urok: 0.02 },
    popis: 'Diplom = o 25 % vyššia mzda. Ale 4 roky štúdia bez príjmu, pôžička od rodiny 4 000 € a o 4 roky menej času.' },
  { id: 'zivnostnik', nazov: 'Remeselník na živnosti (27 rokov)', vek: 27, mzda: 1.35, zivot: 1.15, hotovost: 2200, szco: true, auto: true,
    popis: 'Na živnosti +35 % k príjmu, 2 200 € na účte a auto. Zákazky však kolíšu, nemocenskú ti nik neplatí a dôchodok bude nižší.' },
];

// ---------- generátor príležitostí: typické slovenské ceny 2026 (orientačne) ----------
// cena a nájom za m² podľa mesta (bez energií); stav bytu mení cenu aj nájom
export const MESTA = [
  { v: 'v Bratislave', cena: 4400, najom: 15 }, { v: 'v Košiciach', cena: 2700, najom: 11 }, { v: 'v Žiline', cena: 3000, najom: 11.5 },
  { v: 'v Trnave', cena: 2900, najom: 11 }, { v: 'v Nitre', cena: 2600, najom: 10.5 }, { v: 'v Banskej Bystrici', cena: 2400, najom: 10 },
  { v: 'v Prešove', cena: 2300, najom: 9.5 }, { v: 'v Trenčíne', cena: 2500, najom: 10 }, { v: 'v Poprade', cena: 2600, najom: 10.5 },
  { v: 'v Martine', cena: 2000, najom: 8.5 }, { v: 'v Prievidzi', cena: 1500, najom: 7 }, { v: 'v Lučenci', cena: 1100, najom: 6 },
];
export const BYTY = [{ n: 'Garsónka', m2: 28, typ: 'garsonka' }, { n: '1-izbový byt', m2: 38, typ: 'byt' }, { n: '2-izbový byt', m2: 55, typ: 'byt' }, { n: '3-izbový byt', m2: 72, typ: 'byt' }];
export const STAV = [{ n: 'v pôvodnom stave', cena: 0.85, najom: 0.9 }, { n: 'po rekonštrukcii', cena: 1, najom: 1 }, { n: 'v novostavbe', cena: 1.2, najom: 1.1 }];
// biznisy: vklad [od, do], výnos ročne [od, do]
export const BIZNISY = [
  { n: 'Automat na kávu', kde: ['v autoservise', 'na vrátnici fabriky', 'v nemocnici', 'na internáte'], vklad: [1500, 4000], roi: [0.25, 0.4], popis: 'Kávu doplní servisák, ty len vyberáš tržbu.' },
  { n: 'Požičovňa elektrobicyklov', kde: ['v Tatrách', 'pri Dunaji', 'na Liptove', 'v Malej Fatre'], vklad: [3000, 9000], roi: [0.2, 0.38], popis: 'Sezónny biznis, zarába hlavne v lete.' },
  { n: 'Podiel v kaviarni', kde: ['v Žiline', 'v Nitre', 'v Košiciach', 'v Trnave'], vklad: [5000, 20000], roi: [0.12, 0.32], popis: 'Kamarát vedie kaviareň, ty máš tichý podiel na zisku.' },
  { n: 'Food truck', kde: ['na festivaloch', 'pri univerzite', 'v priemyselnom parku'], vklad: [8000, 18000], roi: [0.18, 0.4], popis: 'Burgre z dodávky. Zarába, keď je kuchár spoľahlivý.' },
  { n: 'Bilbord na prenájom', kde: ['pri ceste I/18', 'pri diaľnici D1', 'pri obchodnom centre'], vklad: [4000, 9000], roi: [0.1, 0.18], popis: 'Reklamná plocha, nájomca platí raz za štvrťrok.' },
  { n: 'Chata na prenájom', kde: ['na Orave', 'v Slovenskom raji', 'pri Šírave', 'na Kysuciach'], vklad: [25000, 50000], roi: [0.06, 0.14], popis: 'Víkendové pobyty cez internet. Upratovanie a údržba ostávajú na tebe.', velka: true },
  { n: 'Podiel v pizzerii', kde: ['v Prešove', 'v Trenčíne', 'v Martine', 'v Poprade'], vklad: [25000, 60000], roi: [0.15, 0.3], popis: 'Zabehnutá prevádzka s rozvozom, majiteľ hľadá spoločníka.', velka: true },
  { n: 'Malá práčovňa a čistiareň', kde: ['na sídlisku', 'pri internátoch'], vklad: [30000, 70000], roi: [0.14, 0.28], popis: 'Samoobslužné práčky a sušičky, jedna brigádnička.', velka: true },
  { n: 'Podiel vo fitness centre', kde: ['v Žiline', 'v Banskej Bystrici', 'v Nitre'], vklad: [30000, 80000], roi: [0.1, 0.25], popis: 'Permanentky predáva recepcia, ty financuješ nové stroje.', velka: true },
  { n: 'Prenájom náradia a stavebných strojov', kde: ['pri stavebninách', 'na okraji mesta'], vklad: [6000, 15000], roi: [0.2, 0.35], popis: 'Vŕtačky, miešačky a lešenie na deň či týždeň.' },
  { n: 'Podiel v mobilnej aplikácii', kde: ['startupu z Bratislavy', 'študentov z Košíc'], vklad: [2000, 10000], roi: [-0.1, 0.5], popis: 'Môže to vyletieť, alebo skončiť nulou. Väčšina startupov skončí.' },
  { n: 'Výdajný box na balíky', kde: ['na tvojom dvore', 'pri obchode rodičov'], vklad: [500, 1500], roi: [0.25, 0.4], popis: 'Kuriérska firma platí za miesto a elektrinu.' },
];
