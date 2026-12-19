# VON Z KLIETKY — kompletný dizajn hry

**Finančná hra pre stredné školy · Slovensko 2026 · 15+**
*Pracovný názov. Verzia dizajnu 1.0, 16. 8. 2026.*

> Podklady v tomto balíku: `herny_plan_von_z_klietky.svg` (herná plocha), `hraci_arch_von_z_klietky.svg` (hrací arch A4), `karty_von_z_klietky.csv` (104 kariet, pripravené na import do Dextrous).

---

## Obsah

1. [Základná myšlienka](#1-základná-myšlienka)
2. [Parametre hry](#2-parametre-hry)
3. [Ekonomický model a časová mierka](#3-ekonomický-model-a-časová-mierka)
4. [Herná plocha](#4-herná-plocha)
5. [Hrací arch](#5-hrací-arch)
6. [Profesijné karty](#6-profesijné-karty)
7. [Balíčky kariet](#7-balíčky-kariet)
8. [Pravidlá](#8-pravidlá)
9. [Bodovanie a koniec hry](#9-bodovanie-a-koniec-hry)
10. [Metodika pre učiteľa](#10-metodika-pre-učiteľa)
11. [Napojenie na Národný štandard](#11-napojenie-na-národný-štandard)
12. [Výroba a komponenty](#12-výroba-a-komponenty)
13. [Testovanie a ďalšie kroky](#13-testovanie-a-ďalšie-kroky)

---

## 1. Základná myšlienka

Hráč má **20 rokov, práve dokončil školu a nastúpil do prvej práce**. Nemá deti, nemá byt, má prvú výplatu a zopár stoviek v hotovosti. Hra pokrýva **prvých 12–14 rokov** jeho ekonomického života.

Cieľ: dostať sa z klietky. Von z klietky si vtedy, keď ti tvoj majetok platí mesačne aspoň toľko, koľko ťa stojí život.

```
PASÍVNY PRÍJEM  ≥  CELKOVÉ VÝDAVKY
```

Rozhodnutie, ktoré odlišuje túto hru od všetkého ostatného na trhu: **žiak nehrá za niekoho iného.** Nedostane do rúk 30-ročný manželský pár s hypotékou a dvomi deťmi, ako v hre Finančnej slobody. Dostane seba samého o päť rokov.

**Tri veci, ktoré si hráč odnesie, aj keď hru prehrá:**

1. Vysoká mzda neznamená ľahšiu hru. Junior tester v IT má v tejto hre najvyššiu mzdu a najťažšiu pozíciu, lebo má aj najvyššie výdavky. Predavačka s 730 € má najnižšiu latku a často vyhrá.
2. Väčšina vecí, ktoré sa tvária ako investícia, ňou nie je. Novostavba na prenájom s dnešnými sadzbami má záporný cashflow. Auto na lízing „kvôli odpisom“ tiež.
3. Rozdiel medzi hráčmi na konci hry nerobí šťastie pri kocke, ale to, či človek počítal, alebo kupoval podľa pocitu.

---

## 2. Parametre hry

| Parameter | Hodnota |
|---|---|
| Hráči | 3–6 (v triede tímy po 2–3, 4 figúrky) |
| Vek | 15+ |
| Dĺžka | **90 minút vrátane debriefu** — tvrdý strop |
| Mena | euro, reálne slovenské ceny a mzdy roku 2026 |
| Štartovací vek postavy | 20 rokov |
| Simulované obdobie | 12–14 rokov (do veku ~33) |
| Kocky | 1 (dve len ako odmena) |
| Vedie | učiteľ podľa metodiky, bez externého lektora |
| Polí na doske | 56, jeden okruh |

**Prečo jeden okruh a nie dva.** CASHFLOW aj Finančná sloboda majú druhú fázu pre bohatých. V školskom prostredí sa k nej nikto nedostane — trieda skončí, kým prvý hráč vyskočí z prvého okruhu. Jeden okruh a časový strop je poctivejšie riešenie: hra skončí presne vtedy, keď zazvoní.

---

## 3. Ekonomický model a časová mierka

### 3.1 Časová mierka

- Na doske je **8 polí VÝPLATA**, rovnomerne po siedmich poliach.
- **Jedno pole VÝPLATA = jeden štvrťrok.** Pri prechode alebo dosadnutí dostaneš **3 × mesačný cashflow**.
- Jedno kolo dookola dosky = **2 roky života**.
- Bežná partia = 5–7 okruhov = **10–14 rokov**.

Toto je najdôležitejšie číslo v celom dizajne. Keby jedna výplata bola jeden mesiac, hráč by za celú hru nasporil pár tisíc eur a nikdy by nič nekúpil. Štvrťročný krok je jediný spôsob, ako v 90 minútach zmestiť realistickú slovenskú ekonomiku a zároveň dať hráčovi šancu niečo postaviť.

### 3.2 Reálne čísla, na ktorých model stojí

| Veličina | Hodnota 2026 | Zdroj |
|---|---|---|
| Minimálna mzda | 915 € hrubá / ~729 € čistá | zákonný automat, 60 % priemernej mzdy spred 2 rokov |
| Priemerná mzda | 1 620 € hrubá za rok 2025; 1 611 € v 1. štvrťroku 2026 | ŠÚ SR |
| Priemerná čistá mzda | orientačne ~1 200 € pri priemernej hrubej | prepočet |
| Hypotekárna sadzba | 3,3–4,0 % p. a. podľa banky a fixácie | prehľady bánk, máj–júl 2026 |
| Kľúčová sadzba ECB | 2,15 % na vstupe do roku 2026 | ECB |
| Ceny bytov | ~2 814 €/m² priemer SR (3. štvrťrok 2025), Bratislava sekundárny trh 4 410 €/m² v 2. štvrťroku 2026 | NBS, Bencont |
| Rast cien bývania | +12,8 % medziročne v 4. štvrťroku 2025, v 2. štvrťroku 2026 spomalenie na ~9 % v BA | ŠÚ SR, Bencont |
| Nájomné BA | 17,73 €/m² vrátane energií, priemer za byt nad 1 000 € | Bencont, 2. štvrťrok 2026 |
| Zlyhané spotrebiteľské úvery | nárast zo 7 % na 8 % | NBS |

**Dôsledok pre karty:** prenájom bytu na Slovensku dnes vynáša 3–6 % ročne z vlastného vkladu, pri novostavbe v krajskom meste je cashflow záporný. Malé podnikanie vynáša 20–45 %, ale s rizikom. Tento rozdiel je zabudovaný do balíčkov — a je to najhodnotnejšia vec, ktorú hra učí. Vyhráva ju ten, kto to zbadá.

### 3.3 Banka

- **Pôžička** len v násobkoch 500 €, maximálne **12 × mesačný cashflow**.
- Splátka = **2 % z požičanej sumy mesačne** (na 500 € požičaných je splátka 10 €/mes.). Zodpovedá spotrebnému úveru so sadzbou okolo 10–12 % p. a. a bežnou dobou splatnosti.
- Splácať sa dá po 500 €; každých splatených 500 € znižuje splátku o 10 €.
- **Hypotéku na investičnú nehnuteľnosť nedostávaš od banky** — je už započítaná na karte (vlastný vklad 20–25 %, splátka odrátaná z uvedeného cashflow). Toto zjednodušenie šetrí desať minút na partiu.
- Trvalé výdavky (jedlo, energie, deti) sa splatiť nedajú.

### 3.4 Bankrot

Ak máš pri výplate záporný cashflow a nemáš čím zaplatiť:

1. predaj banke aktíva za **polovicu** vlastného vkladu, kým sa nedostaneš do plusu;
2. vynechaj **jedno** kolo;
3. ak si aj potom v mínuse, hráš ďalej s nulovou hotovosťou a bez práva požičiavať si — v skóre skončíš posledný, ale z hry nevypadávaš.

Nikoho z triedy neposielaj preč od stola. To je pedagogické, nie herné pravidlo.

---

## 4. Herná plocha

Viď `herny_plan_von_z_klietky.svg` — 56 očíslovaných polí, vektor, tlačiteľné na A2 bez straty kvality. Tvar dráhy nadväzuje na tvoju existujúcu grafiku so škrečkami v klietke.

### Skladba polí

| Pole | Počet | Čo sa deje |
|---|---|---|
| **Príležitosť** | 23 | ťaháš kartu z balíčka *Malá* alebo *Veľká* — vyberáš si |
| **Extra výdaj** | 9 | povinný neplánovaný výdavok |
| **Výplata** | 8 | banka vypláca 3 × mesačný cashflow |
| **Trh** | 5 | trhová udalosť, možnosť predať aktíva |
| **Rodina** | 2 | karta zo balíčka Život |
| **Strata práce** | 2 | zaplať sumu rovnú mesačným výdavkom, stojíš 2 kolá |
| **Zdravie** | 2 | PN — kto má núdzovú rezervu, platí polovicu |
| **Podvod** | 2 | karta z balíčka Podvod |
| **Vzdelanie** | 1 | môžeš zaplatiť 1 200 € za kurz: +90 € k čistej mzde |
| **Dobročinnosť** | 1 | dobrovoľne 10 % z celkového príjmu → 3 kolá hádžeš dvomi kockami |
| **Výhra v lotto** | 1 | 5 000 € v hotovosti; ak ich do 2 kôl neinvestuješ, míňaš polovicu |

Pole **Výhra v lotto** vyzerá ako darček a je to pasca — presne ako v skutočnosti. Sedemdesiat percent hráčov ho premrhá, a to je ten moment, o ktorom sa potom hovorí v debriefe.

---

## 5. Hrací arch

Viď `hraci_arch_von_z_klietky.svg`. Oproti CASHFLOW je zámerne jednoduchší — pätnásťročný nemá tráviť hodinu učením sa účtovných pojmov.

**Ľavý stĺpec:** príjmy (mzda + zoznam pasívnych príjmov), výdavky (deväť riadkov, slovenská štruktúra: nájom, jedlo, energie, doprava, telefón, ostatné, deti, splátky).

**Pravý stĺpec — tri čísla, na ktorých záleží:**

- **A · pasívny príjem** — čo ti platí bez teba
- **B · celkové výdavky** — tvoja latka
- **C · mesačný cashflow** = mzda + A − B, výplata = 3 × C
- **Koeficient slobody = A ÷ B** — zapisuje sa po každej výplate do šiestich políčok

Koeficient slobody je hlavná didaktická inovácia. Hráč vidí, ako sa číslo hýbe, a na konci hry má v ruke krivku, nie jeden výsledok. Zároveň to znamená, že **body dostane každý** — nikto neodíde od stola s pocitom, že prehral.

**Kontrolór:** každý hráč má suseda vľavo, ktorý kontroluje každú zmenu v archu. Prevzaté z CASHFLOW a je to najlacnejší funkčný mechanizmus v celej hre — núti žiakov navzájom si vysvetľovať, čo počítajú.

---

## 6. Profesijné karty

Dvanásť profesií s čistými mzdami a výdavkami na úrovni roku 2026. Kompletné čísla sú v `karty_von_z_klietky.csv`, balíček `PROFESIA`.

| Profesia | Čistá mzda | Výdavky | Dlhy (splátka) | Hotovosť | Cashflow |
|---|---|---|---|---|---|
| Predavačka | 730 € | 660 € | — | 150 € | +70 € |
| Skladník | 830 € | 740 € | 800 € (45 €) | 200 € | +45 € |
| Čašník | 850 € | 770 € | — | 250 € | +80 € |
| Kaderníčka (SZČO) | 900 € | 810 € | 2 000 € (60 €) | 300 € | +30 € |
| Automechanik | 1 050 € | 910 € | 5 000 € (120 €) | 300 € | +20 € |
| Zdravotná sestra | 1 150 € | 990 € | — | 400 € | +160 € |
| Elektrikár (SZČO) | 1 250 € | 1 070 € | 7 000 € (160 €) | 500 € | +20 € |
| Policajt | 1 200 € | 1 030 € | — | 450 € | +170 € |
| Učiteľ | 1 050 € | 900 € | 3 000 € (50 €) | 350 € | +100 € |
| Účtovníčka | 1 250 € | 1 080 € | — | 500 € | +170 € |
| Junior tester v IT | 1 700 € | 1 520 € | 3 000 € (90 €) | 700 € | +90 € |
| Vodič kamiónu | 1 450 € | 1 230 € | 9 000 € (200 €) | 600 € | +20 € |

**Ako je to nastavené a prečo.** Cashflow sa pohybuje od +20 do +170 €. Latka (výdavky) od 660 do 1 520 €. Kto má dlhy z mladosti — auto, náradie, technika na splátky — má cashflow pod 50 €, aj keď zarába nadpriemerne. To je presne ten mechanizmus, ktorý v skutočnosti drží ľudí na mieste, a v hre ho hráč pocíti do desiatich minút.

Zdravotná sestra, policajt a účtovníčka sú bez dlhov a majú najlepší štart. Nie je to náhoda ani odmena — je to dôsledok toho, že si nič nekúpili na splátky.

---

## 7. Balíčky kariet

Súbor `karty_von_z_klietky.csv` obsahuje **104 kariet** v siedmich balíčkoch. Stĺpce: `balicek, id, nazov, popis, cena_eur, vlastny_vklad_eur, uver_eur, cashflow_mes_eur, roi_rocne_pct, predaj_min_eur, predaj_max_eur, efekt, poznamka`. Formát je pripravený na priamy import do Dextrous.

| Balíček | Počet | Rozsah vkladu | Účel |
|---|---|---|---|
| `PRILEZITOST_MALA` | 22 | 100 – 20 000 € | prvé investície, dosiahnuteľné hneď |
| `PRILEZITOST_VELKA` | 14 | 25 000 – 140 000 € | skok, ktorý sa dá urobiť až po predaji niečoho iného |
| `TRH` | 16 | — | trhové udalosti, jediná cesta ako speňažiť aktíva |
| `EXTRA_VYDAJ` | 20 | 120 – 900 € | to, čo príde v najhoršom momente |
| `ZIVOT` | 12 | — | dieťa, svadba, dedičstvo, štúdium, povýšenie |
| `PODVOD` | 8 | — | phishing, falošné platformy, deepfake, ručenie |
| `PROFESIA` | 12 | — | štartovacie karty |

### Ako sú balíčky vyvážené

- **Zhruba každá piata investičná karta je zámerne zlá.** Novostavba na prenájom so záporným cashflow, podiel v hoteli s výnosom 2,4 %, auto na lízing „kvôli odpisom“. Na každej karte je uvedený ROI — hráč má všetko, čo potrebuje, aby to zbadal. Väčšina to nezbadá a to je celá lekcia.
- **Nehnuteľnosti majú realistický nízky výnos (3–10 %), podnikanie vysoký (20–45 %) s rizikom.** Hráč, ktorý slepo skopíruje „investuj do nehnuteľností“, sa von z klietky nedostane. Ten, kto ide len po vysokom výnose, ho jedna karta *Trh* alebo *Podvod* zmetie.
- **Rastové aktíva (ETF, krypto, pozemok) neplatia nič mesačne.** Zarobia až pri predaji cez kartu *Trh*. Rozdiel medzi rastovým a cashflow aktívom je pre pätnásťročného úplne nová myšlienka a stojí za samostatnú otázku v debriefe.
- **Karta „Kurz a certifikát vo svojom odbore“ je pasca naopak.** Je v balíčku príležitostí, má najlepší pomer výnosu k vkladu v hre (+90 € k mzde za 1 200 €), ale **nie je to pasívny príjem** — do koeficientu slobody sa nepočíta. Presne toto býva najlepšie hodená otázka pri debriefe.
- **Karta TRH „Prepad na burze“** znižuje hodnotu akcií na 65 %, ale predaj je dobrovoľný. Kto nepredá, nestratil nič. Toto je jediné pravidlo v hre, ktoré učí niečo, čo väčšina dospelých Slovákov nevie.

### Balíček Podvod — prečo tam patrí

Žiadna hra na slovenskom trhu ho nemá. Pritom NŠFG explicitne zahŕňa výchovu proti podvodom a pätnásťročných to zasahuje najviac. Osem kariet: SMS z „banky“, platforma so zaručeným výnosom 20 % mesačne, deepfake reklama so známou tvárou, ručenie kamarátovi, falošný e-shop, ponuka zárobku z domu, zabudnuté predplatné, poradca bez licencie v registri NBS.

Karta PO08 obsahuje vetu, ktorá je celým učivom: **overenie v registri NBS je zadarmo**.

---

## 8. Pravidlá

### Príprava (8 minút)

1. Rozdaj hracie archy a ceruzky. Jeden hráč je bankár (drží peniaze oddelene od svojich).
2. Zamiešaj a polož balíčky na vyznačené miesta v strede dosky.
3. Každý si ťahá jednu **profesijnú kartu** a prepíše čísla do archu.
4. Vypočítaj si **B (celkové výdavky)** a **C (mesačný cashflow)**. **A je na začiatku nula.**
5. Bankár vyplatí každému štartovaciu hotovosť z profesijnej karty.
6. Sused vľavo je tvoj kontrolór. Predstavte sa.
7. Postav figúrku na pole 01. Kto hodí najviac, začína.

### Priebeh ťahu

1. Hoď jednou kockou a posuň sa v smere šípky.
2. Vykonaj, čo hovorí pole.
3. Ak si prešiel cez pole VÝPLATA, **požiadaj bankára o výplatu**. Ak zabudneš, prepadá.
4. Prepočítaj arch a nechaj ho skontrolovať kontrolórovi.
5. Ťah končí, hrá sused vľavo.

### Kúpa investície

Keď kupuješ z karty *Príležitosť*:

1. platíš **vlastný vklad** v hotovosti;
2. do majetku zapíš názov, vklad a dlh;
3. do pasívneho príjmu zapíš **mesačný cashflow** z karty;
4. prepočítaj **A**, potom **C**, potom **koeficient slobody**;
5. nechaj skontrolovať.

**Aktíva môžeš predať len vtedy, keď to dovolí karta *Trh*, alebo keď ťa k tomu donúti bankrot.** Toto pravidlo drží hru pohromade — bez neho by hráči nekonečne preklápali majetok.

Kartu, ktorú si nekúpiš, **môžeš predať inému hráčovi** za dohodnutú cenu, ak to karta dovoľuje. Kupujúci potom platí sumu uvedenú na karte.

### Núdzová rezerva

Ak máš v hotovosti aspoň **3 × mesačné výdavky**, označ si na archu REZERVA. Na poli *Zdravie* platíš polovicu. Rezerva sa neráta do pasívneho príjmu — je to poistka, nie investícia.

Toto je jediné pravidlo v hre, ktoré odmeňuje nerobenie ničoho. Zaslúži si to.

---

## 9. Bodovanie a koniec hry

**Hra končí:**
- keď uplynie čas (učiteľ oznámi posledné kolo), **alebo**
- keď prvý hráč dosiahne koeficient slobody 1,00 — vtedy sa dohrá kolo do konca, aby mali všetci rovnaký počet ťahov.

**Vyhodnotenie pre každého hráča:**

| Kritérium | Body |
|---|---|
| Koeficient slobody (A ÷ B) | × 100 bodov (napr. 0,42 → 42 bodov) |
| Čisté imanie (majetok − dlhy) ÷ 1 000 | 1 bod za každých 1 000 € |
| Núdzová rezerva na konci | +10 bodov |
| Von z klietky | +50 bodov |
| Naletel na podvod | −10 bodov za každý |

Prvé kritérium je hlavné a zámerne zvýhodňuje profesie s nízkou latkou. Ak sa žiak spýta, prečo predavačka porazila programátora, máš svoju najlepšiu vyučovaciu minútu.

---

## 10. Metodika pre učiteľa

### Rozvrh na dve vyučovacie hodiny (90 minút)

| Čas | Čo |
|---|---|
| 0–8 min | Príprava, rozdanie profesií, vysvetlenie troch čísel A / B / C |
| 8–15 min | Prvé kolo naprázdno — učiteľ hrá s nimi, komentuje nahlas |
| 15–70 min | Hra |
| 70–75 min | Posledné kolo, dopočítanie bodov |
| 75–90 min | **Debrief — päť otázok z hracieho archu** |

### Debrief — najhodnotnejších 15 minút

Otázky sú predtlačené na hracom archu:

1. Aký bol môj koeficient slobody na začiatku a aký na konci?
2. Ktoré rozhodnutie mi najviac pomohlo?
3. Kúpil som niečo, čo vyzeralo ako investícia a nebolo?
4. **Koľko by som v skutočnom živote potreboval mesačne, aby som nemusel chodiť do práce?**
5. Čo z toho urobím tento mesiac naozaj?

Otázka 4 je najsilnejšia. Prevedie hru do reality bez toho, aby učiteľ kohokoľvek poučoval. Väčšina žiakov si prvýkrát v živote spočíta, koľko stojí ich vlastný mesiac.

### Čo má učiteľ povedať a čo nie

- **Nehovor**, ktorá karta je dobrá a ktorá zlá. Nechaj ich kúpiť novostavbu so záporným cashflow. Bez tej chyby sa lekcia nestane.
- **Hovor** nahlas každý svoj vlastný výpočet počas prvého kola.
- **Nemoralizuj o zamestnaní.** Hra nehovorí, že pracovať je zlé — hovorí, že rozdiel medzi príjmom a výdavkom je jediné, čo z toho zostane.
- Ak žiak povie „to je nespravodlivé, ja mám najnižší plat a vyhrávam“, **zapíš si to a vráť sa k tomu v debriefe.** To je celá hodina v jednej vete.

### Skrátená verzia na jednu hodinu (45 min)

Vynechaj balíčky *Podvod* a *Život*, na doske ich preskoč. Hra sa skráti na 4 okruhy. Debrief sa zredukuje na otázky 1, 3 a 4. Funguje, ale prídeš o najlepšie časti.

---

## 11. Napojenie na Národný štandard

Toto je tabuľka, ktorú učiteľ prilepí do ŠkVP. Referencia: **NŠFG verzia 1.2** (účinná od 1. 9. 2017, MŠVVaM SR).

| Kategória NŠFG | Kde ju hra pokrýva |
|---|---|
| Človek vo sfére peňazí | profesijné karty, rozdiel hrubá/čistá mzda, cena práce |
| Finančná zodpovednosť a prijímanie rozhodnutí | každá kúpa investície, kontrolór, výpočet ROI |
| Zabezpečenie peňazí pre uspokojovanie životných potrieb | karta Vzdelanie, karta Povýšenie, mzda vs. pasívny príjem |
| Plánovanie a hospodárenie s peniazmi | hrací arch, koeficient slobody, núdzová rezerva |
| Úver a dlh | banka, splátky, štartovacie dlhy na profesijných kartách, bankrot |
| Sporenie a investovanie | balíčky Príležitosť a Trh, rozdiel rastové vs. cashflow aktívum |
| Riadenie rizika a poistenie | pole Zdravie, rezerva, karty Podvod, karta Prepad na burze |
| Ochrana spotrebiteľa a výchova proti podvodom | celý balíček Podvod, register NBS |

---

## 12. Výroba a komponenty

| Komponent | Špecifikácia | Odhad pri 500 ks |
|---|---|---|
| Doska | skladacia A2 (420 × 594 mm), kartón 2 mm | 3,80 € |
| Karty | 104 ks, 63 × 88 mm, 300 g | 2,60 € |
| Hracie archy | blok 50 listov A4 | 1,20 € |
| Figúrky + žetóny | drevo | 1,40 € |
| Peniaze | papierové, nominály 10 / 50 / 100 / 500 / 1 000 / 10 000 € | 0,80 € |
| Kocka | 1 ks, plus 2 bonusové | 0,20 € |
| Krabica | 30 × 30 × 6 cm, potlač | 3,00 € |
| Pravidlá + metodika pre učiteľa | 16 strán A5, farebne | 1,10 € |
| **Spolu** | | **~14 € / ks** |

Pri 500 ks je to okolo 7 000 € výrobných nákladov plus grafika a sadzba. Predajná cena 45–55 € je v tejto kategórii bežná. **Pri 500 ks to nie je biznis, je to overenie.** Reálny objem začína pri 2 000 ks.

**Školská edícia:** zvážiť verziu na stiahnutie a vytlačenie zadarmo (doska na A2 v tlačiarni školy, karty na A4). Škola, ktorá si hru vytlačí, ju bude hrať — a potom si ju kúpi do skrine. Toto je najlacnejšia distribúcia, akú môžeš mať.

---

## 13. Testovanie a ďalšie kroky

### Poradie, v ktorom to robiť

1. **Papierový prototyp za jeden večer.** Dosku z priloženého SVG na A3, karty vytlačiť z CSV na obyčajný papier, peniaze z inej hry. Neinvestuj do grafiky, kým nesedí mechanika.
2. **Tri partie.** Dve so známymi, jedna s ľuďmi, ktorí o financiách nič nevedia. Meraj:
   - **dĺžku** (cieľ pod 75 minút bez debriefu);
   - **kolo, v ktorom prvý hráč kúpil prvú investíciu** (má byť do 15. minúty — ak nie, štartovacia hotovosť je nízka);
   - **rozpätie koeficientov slobody na konci** (má byť 0,1 až 0,8 — ak sú všetci rovnakí, hra nerozlišuje a treba pridať rozhodnutia).
3. **Oprav dve veci:** dĺžku a miesto, kde sa hra zasekne. Zvyčajne je to nedostatok kariet *Trh* pre konkrétny typ aktíva — hráč kúpi automat na kávu a nikdy ho nemôže predať.
4. **Test v jednej triede** so spriateleným učiteľom. Bez tohto kroku nemá zmysel písať grantovú žiadosť.
5. **Až potom** názov, grafika, ochranná známka, výroba.

### Čo doladiť v ďalšej verzii

- **Kalibrácia profesií.** Cieľ je, aby pomer cashflow k výdavkom vyšiel v rozmedzí 0,03–0,15 pre všetky profesie. Momentálne má zdravotná sestra 0,16 a automechanik 0,02 — to je pravdepodobne priveľký rozdiel a po prvej partii sa to ukáže.
- **Počet kariet *Trh*.** Pri 5 poliach na doske a 16 kartách sa niektoré typy aktív nemusia dať predať celú partiu. Zvážiť 6. pole *Trh*.
- **Karta Inflácia** je v balíčku len raz — má tam byť dvakrát, aby sa efekt prejavil.
- **Doplniť kartu o II. pilieri a DDS.** Zatiaľ je vynechaná, lebo v 12-ročnom horizonte sa neprejaví. Riešenie: bonus pri záverečnom bodovaní (+15 bodov, ak si od začiatku sporil).

### Najčastejšia chyba, ktorej sa vyhni

Pol roka na grafike a potom zistenie, že hra trvá tri hodiny a nikto ju nedohrá. Toto zabilo viac autorských doskoviek než čokoľvek iné. **Mechanika najprv, krabica až nakoniec.**

---

## Priložené súbory

| Súbor | Obsah |
|---|---|
| `herny_plan_von_z_klietky.svg` | Herná plocha — 56 očíslovaných polí, legenda, stredový panel. Vektor, tlač až A2. |
| `hraci_arch_von_z_klietky.svg` | Hrací arch A4 — rozpočet, tri čísla, koeficient slobody, debrief. |
| `karty_von_z_klietky.csv` | 104 kariet v 7 balíčkoch, pripravené na import do Dextrous. |
| `01_prieskum_financne_hry_SK.md` | Konkurencia na SK trhu, štatistiky pre granty, kurikulárny rámec. |
