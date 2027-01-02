# Von z klietky

Online finančná hra pre mladých dospelých (17+) inšpirovaná CASHFLOW, zasadená do slovenského prostredia 2026.
Mini škrečky behajú po kruhovej dráhe s 56 poľami. Si von z klietky, keď ti pasívny príjem zaplatí všetky výdavky.

**Hrať:** https://vratislavr.github.io/von-z-klietky/ (po zapnutí GitHub Pages)

## Ako sa hrá

1. Vyber počet hráčov (1–4), každému meno, postavu (škrečok / škrečica) a farbu oblečenia. Ktorýkoľvek hráč môže byť počítač.
2. Každý si vylosuje povolanie – mzdu, výdavky, dlh a štartovaciu hotovosť. V režime „Každý si vyberie sám“ si povolanie zvolí hráč.
3. Hádžeš kockou, škrečok beží po poliach. Vpravo vidíš svoju **finančnú rozvahu**: príjmy a výdavky, tri čísla A / B / C, koeficient slobody a súvahu (majetok a dlhy).
4. Po hode a vyhodnotení poľa ťah ukončíš tlačidlom **Ukončiť ťah** – dovtedy môžeš v banke splácať alebo si požičať.
5. Hra končí v 65 rokoch, alebo keď majú všetci hráči koeficient aspoň 1,00 (dohrá sa kolo). Potom bodovanie a debrief.

Hra sa hrá na jednom zariadení (počítač alebo projektor v triede). Rozohratá hra sa ukladá v prehliadači.

## Pravidlá v skratke

Úplné pravidlá: [docs/dizajn-hry-v1.md](docs/dizajn-hry-v1.md). V hre sú implementované všetky polia dizajnu v1.0:
Príležitosť (malá / veľká), Extra výdaj, Výplata (3 × cashflow), Trh, Rodina, Strata práce, Zdravie, Vzdelanie, Dobročinnosť, Výhra v lotto,
banka (pôžičky po 500 €, 2 % mesačne, limit 12 × cashflow), núdzová rezerva, bankrot a záverečné bodovanie.

Odchýlky od papierového dizajnu (rozhodnuté pri programovaní, na diskusiu):

- **Inflácia** zvýši výdavky aj mzdy o 5 %; pasívny príjem sa nezmení, takže koeficient slobody klesá.
- **Kusy:** automaty, stánky, 3D tlač, kolobežky, stany, garsónky, byty a finančné aktíva (ETF, akcie, dlhopis, zlato, krypto) sa dajú kúpiť po 1 – 3 kusoch a dokupovať. Domy, garáže, firmy, fotovoltika rodičom či podiel v e-shope kamaráta sa dajú vlastniť len raz.
- **Splácanie dlhov:** každá výplata (= štvrťrok) splatí z každého dlhu 3 mesačné splátky – časť ide na úrok, zvyšok znižuje istinu.
  Keď je dlh splatený, splátka z výdavkov zmizne. Pôžička z banky: 2 % mesačne pri úroku 11 % (≈ 5,5 roka). Štartovacie dlhy majú vlastné úroky (2 – 15 %).
  Hypotéky v kartách nehnuteľností: 3,8 % na 30 rokov, úvery firiem 6 % na 10 rokov – istina klesá, po splatení stúpne cashflow.
- **Hodnota majetku sa mení každý štvrťrok:** ETF na S&P 500 ~9 % ročne, ETF na celý svet ~8 %, akcie ~6 %, zlato ~5 %, byty ~3 %, krypto bez trendu s veľkými výkyvmi.
  Karty Trh posúvajú ceny pre všetkých (napr. prepad −35 %) a ponúkajú predaj za trhovú cenu.
- **Riziko podnikania:** zaniknúť môžu len podnikania, ktoré vyžadujú tvoju prácu (kaviareň, pizzeria, food truck, e-shop, 3D tlač…): malý podnik 1,5 % za štvrťrok, firma 1 % (úver ostáva ako dlh).
  Každý z nich navyše zvyšuje šancu, že nestíhaš a štvrťrok z neho nemáš nič (4 % za podnik).
- **Nehnuteľnosti, automaty, prenájom vecí, chaty a penzión** zaniknúť nemôžu. Šanca 5 % za štvrťrok na každý, že jeden z nich mesiac nezarobí.
- **Bývanie:** nájom je samostatná položka výdavkov. S partnerom sa nájom delí na polovicu. Vlastný byt (míľnik vo veku 25) = koniec nájmu, ale hypotéka a nulový pasívny príjem.
- **Míľniky života podľa veku:** 20 auto alebo MHD, 22 spoločné bývanie, 24 svadba, 25 vlastné bývanie, 26 a 29 deti (dieťa ~250 € mesačne, daňový bonus ~100 €).
- **Kurzy na poli Vzdelanie:** odborný certifikát (1 200 €, +90 €), angličtina B2 (800 €, +60 €), rekvalifikácia (2 000 €, náhodné lepšie platené povolanie). Karta Rodina „Ponuka inej práce“ ponúkne náhodné povolanie.
- **Poistenie** (v karte hráča, dá sa uzavrieť aj zrušiť počas ťahu): domácnosť a elektronika 10 €/mes. (vybrané extra výdaje len so spoluúčasťou 50 €), PN a úraz 15 €/mes. (pri PN neprídeš o výplatu). Poistné sa pripočíta k výdavkom B.
- **Investičné životné poistenie** (karta M23, lekcia o nevýhodnom produkte): 50 € mesačne, prvé 2 roky zjedia poplatky, potom sa sporí 85 % platieb. Dá sa zrušiť v karte hráča za odkupnú hodnotu.
- **Celý život:** výplata je každý štvrťrok (3 × cashflow). Východ jedného hráča hru neukončí – hrá sa, kým nie sú von všetci alebo do 65 rokov.
- **Ponúknutie karty inému hráčovi** zatiaľ nie je.
- Jedno kolo ≈ 1/8 roka (okruh = 2 roky pri priemernom hode 3,5).

## Rytmus a pocit z hry

- **Súhrn roka:** po každom hernom roku obrazovka so správami zo sveta a zmenou majetku, pasívneho príjmu, výdavkov a koeficientu každého hráča.
- **Tempo:** pomalší pohyb škrečka, pás „Na ťahu“ pri striedaní hráčov, rýchlosť ťahov počítača (pomaly / normálne / rýchlo) v nastavení.
- **Peniaze:** sumy sa animovane pretočia k novej hodnote, pri výplate preletia mince ku kartičke hráča.
- **Zvuk:** hudba počas okien stíchne, jemné zvuky kliknutí a otvorenia karty, melódia pri súhrne roka.
- **Vzhľad:** jemnejšia paleta políčok, papierová textúra a mäkšie tiene.
- **Malá planéta:** hracia dráha je planéta, ktorá sa točí pod škrečkom na ťahu (`js/planeta.js`, `planeta.css`). Prechod cez Výplatu = nový štvrťrok a nové ročné obdobie (každý hráč má vlastné), majetok hráča na ťahu rastie okolo dráhy a mapka ukazuje celú dráhu. Prehľad ostáva v záložkách vpravo.
- **Postavičky:** elegantný 3D škrečok a škrečica (`js/par3d.js`). Po spustení ich vlákno na pozadí (`js/postavy-worker.js`) raz vykreslí do obrázkov, počas hry sa už 3D nepočíta. Bez WebGL sa použijú kreslené postavičky (`js/skrecok.js`).
- **Návrhy postavičiek:** [postavicky3d.html](postavicky3d.html) (3D, knižnica three.js 0.188 pod licenciou MIT je v `vendor/three`, zmenšená len na použité časti) a [postavicky.html](postavicky.html) (kreslené).
- **Návrhy nového vzhľadu:** [vzhlad.html](vzhlad.html) – malá planéta, mesto v noci, nora a bankovka.
- **Ukážka ďalších návrhov:** [ukazka.html](ukazka.html) – klietka v strede dosky (mreže miznú s koeficientom) a ikony namiesto textu na políčkach.

## Celý pracovný život a finančné zdravie

- **Každý hráč má vlastný vek:** štyri prechody cez Výplatu sú jeden rok. Ceny, inflácia, míľniky a bilancia sa riadia vekom hráča na ťahu. Kto má 65, ide do dôchodku a čaká, kým ostatní dohrajú. Učiteľ môže hru ukončiť skôr tlačidlom **Posledné kolo**.
- Ťahy počítača majú pevné, pokojné tempo.
- **Bilancia vo veku 30, 40, 50 a 60 rokov:** pre každého hráča úroveň podľa metodiky
  [7 stupňov finančného zdravia](https://www.anitaklimkova.sk/financne-sluzby/financne-zdravie/) (Mgr. Anita Klimková)
  so 6 ukazovateľmi (rezerva, dlh, bývanie, miera sporenia, pasívny príjem, majetok) a porovnanie čistého majetku
  s orientačným cieľom pre vek (1× ročný príjem v 30, 3× v 40, 6× v 50, 8× v 60). Úroveň je aj v záverečnej tabuľke.

## Život, peniaze a čas (schválené úpravy)

- **Inflácia 2 % ročne:** pri každej výplate rastú mzdy, výdavky, nájom, výdavky na deti aj nájomné z nehnuteľností.
  Ceny kariet (investície, výdavky, udalosti, kurzy, ponuky práce) sú vždy v dnešných cenách. Karty Inflácia na Trhu sú mimoriadne skoky navyše.
- **Strata práce a PN:** hráč nestojí, ale pri najbližšom prechode cez Výplatu nedostane výplatu za štvrťrok (záporný cashflow musí doplatiť). Platí aj pre SZČO. Pri PN to kryje poistenie PN a úrazu.
- **Mínus na účte:** keď nemáš na výdavok, účet ide do mínusu (úrok 15 % ročne) až po 3 mesačné mzdy; za hranicou osobný bankrot: banka predá majetok (vlastný byt až posledný, splatí sa hypotéka) a zvyšné dlhy sa odpíšu.
- **Doprava kedykoľvek:** v karte hráča sa dá počas ťahu prejsť medzi MHD, jazdeným autom a novým autom na úver. Auto je v súvahe, stráca 15 % ročne, predáva sa o 10 % pod trhovou cenou a splatí sa z neho úver. Povolania, ktoré auto potrebujú, na MHD prejsť nemôžu.
- **Hypotéka** je najviac na 30 rokov a splatená do 70. roku života. **Poistné** rastie s cenami.
- **Výhra v lotto:** na investovanie sú celé 2 ťahy, potom sa polovica minie.
- **Auto:** výdavky na auto (servis, pokuta, STK a PZP) len pre hráčov s autom, autoškola len bez auta. Automechanik, elektrikár a vodič majú auto od začiatku.
- **Kurzy** sa dajú absolvovať len raz. **Jednorazové udalosti** (pes, mačka, dedičstvo, svadba súrodenca) prídu najviac raz. Nové udalosti: pôžička kamarátovi, vytopený byt, zlomená noha, mačka, dovolenka snov, odmena za zlepšovák.
- **Predaj kedykoľvek:** ETF, akcie, dlhopisy, zlato a krypto za trhovú cenu s poplatkom 1 %. **Vlastný byt** sa dá predať (−3 % realitke, splatí sa hypotéka) a ísť do nájmu.
- **Dôchodok v 65:** záverečná tabuľka „Vyžiješ na dôchodku?“ – štátny dôchodok (orientačne polovica mzdy) + pasívny príjem oproti výdavkom.
- **Návod** v 15 krokoch na začiatku hry a tlačidlo **⛶** pre celú obrazovku.

## Povolania (16) a ich vlastnosti

Inšpirované finančným simulátorom autorov. Každé povolanie má popis a tri vlastnosti:

- **Istota práce** – na poli Strata práce prídeš o prácu s pravdepodobnosťou podľa povolania (sestra, policajt zriedka; čašník, kuchár, obchodník často).
- **Kariérny rast** – mzda rastie nad infláciu (0,5 – 2 % ročne) až po kariérny strop (×1,35 vodič … ×2,9 IT). Polovicu zvýšenia hráč „prežije“ vyšším životným štýlom.
- **Kolísanie príjmu** – provízie, prepitné a zákazky: výplata obchodníka, čašníka, kuchára či živnostníka zakaždým kolíše.

Nové povolania: obchodný zástupca, administratívny pracovník, kuchár, junior marketér.

## Štartovacie scenáre

Vyberajú sa v nastavení (platia pre všetkých hráčov), hra vždy končí v 65 rokoch:

| Scenár | Štart | Pravidlá |
|---|---|---|
| Prvá práca | 20 r. | klasický štart |
| Po strednej | 18 r. | mzda −10 %, bývanie u rodičov (príspevok 180 €), v 21 osamostatnenie: podnájom alebo spolubývanie |
| Absolvent VŠ | 24 r. | mzda +25 %, +500 €, pôžička od rodiny 4 000 € (2 %) |
| Remeselník na živnosti | 27 r. | mzda +35 %, výdavky +15 %, +2 200 € a auto; všetci SZČO |

Pre každého SZČO platí: väčšie kolísanie príjmu, štátny dôchodok 35 % mzdy namiesto 50 %.
Simulácia (100 partií na scenár): medián koeficientu 1,45 – 1,63, bankrot do 4 %.

## Vedľajšie biznisy

Malé príležitosti obsahujú aj vedľajšie biznisy s pasívnym príjmom 30 – 40 % ročne (krach a nedostatok času hrozí len tým, ktoré vyžadujú tvoju prácu):
podiel v samoobslužnej autoumyvárni, nabíjačka pre elektromobily, prenájom dodávky na sťahovanie, e-shop s digitálnymi šablónami,
automat na kvety pri nemocnici, požičovňa svadobnej výzdoby a skladová bunka na prenájom (nízky, ale bezpečný výnos).
**Fotovoltika na strechu rodičov** je zámerne zlá karta: elektrinu ušetria rodičia, hráč platí 15 € mesačne a panely strácajú 8 % hodnoty ročne.

## Generované príležitosti a životné otázky

- **Polovica príležitostí sa generuje:** byty v 12 slovenských mestách (cena a nájom za m², stav bytu, hypotéka 80 % a náklady v cashflow –
  v drahých mestách preto často vychádzajú do mínusu) a 12 typov vedľajších biznisov s realistickým výnosom (asi každý desiaty zámerne zlý).
  Ak hráč vytiahne kartu, ktorú už vlastní a druhýkrát kúpiť nemôže, vytiahne sa iná.
- **Podvody** nemajú vlastné pole, sú zamiešané medzi príležitosti (20 %) a vyzerajú ako ony. V skrátenej hre nie sú.
- **Dvojičky:** pri rozhodnutí pre dieťa je 2 % šanca na dvojičky – dvojnásobné výdavky, výbavička aj daňový bonus.
- **Dieťa:** hra sa s partnerom pýta každé 3 roky od 26 do 40. Dieťa stojí ~250 €/mes., daňový bonus ~100 €/mes., osamostatní sa po 24 rokoch.
- **Bývanie:** v 25 a potom každých 5 rokov od 30 do 60 – kúpa bytu alebo rodinného domu, majiteľ bytu ho môže vymeniť za dom.
- Majiteľ bytu nedostane extra výdaje „kaucia“ a „sťahovanie do podnájmu“.
- Počítačový hráč berie dieťa a bývanie len vtedy, keď ich cashflow utiahne.

## Kalibrácia ekonomiky

Meria sa simuláciou partií 4 počítačových hráčov (`node test/kalibracia.mjs 600 8`), ciele podľa dizajnu §13.
Počítačový hráč hrá „priemerne rozumne“ – kupuje investície s výnosom aspoň 8 %, občas sa nechá nalákať.

| Metrika (8 rokov) | Pred kalibráciou | Po kalibrácii |
|---|---|---|
| Bankrot počas hry | 28 % | **9 %** → po zavedení splácania dlhov **0 – 1 %** |
| Koeficient slobody – medián / horných 10 % | 0,04 / 0,45 | **0,12 / 0,60** |
| Prvá investícia (kolo, medián) | 23 | **9** |
| Hráči bez jedinej investície | 23 % | **5 %** |
| Výhry podľa profesie (férových je 25 %) | – | **18 – 34 %** |

Čo sa zmenilo oproti dizajnu v1.0:

- **Profesie:** výdavky na život upravené tak, aby C/B bolo 0,06 – 0,12 (dizajn chcel 0,03 – 0,15 a sám uvádzal, že automechanik s C = 20 € je priveľa).
  Mzdy, dlhy a hotovosť sú podľa §6. Najnižšie C je teraz 55 € (kaderník), najvyššie 130 € (účtovník).
- **Karta Dieťa:** k výdavkom 180 € pribudol daňový bonus 100 € mesačne (približne podľa slovenského daňového bonusu na dieťa do 15 rokov – treba overiť aktuálnu sumu). Bez neho jedno dieťa poslalo profesie s C pod 100 € do bankrotu.
- **Lacnejšie malé príležitosti:** akcie, fond, dlhopis, automat a kolobežky od 500 €, nové karty Požičovňa stanov (600 €) a 3D tlačiareň (900 €). Výnos v % sa nezmenil.
- **Malý biznis:** výnos 40 – 44 % ročne (horná hranica rozsahu 20 – 45 % z dizajnu).
- **PN:** výpadok výplaty za štvrťrok.

Dlhšia hra = viac hráčov von: pri 6 rokoch ~1 %, pri 8 rokoch ~4 %, pri 10 rokoch ~11 %. Celoživotná hra so štvrťročnou výplatou: medián 178 kôl, bankrot ~1 %, von z klietky sa dostanú všetci počítačoví hráči.

## Karty

Všetkých 105 kariet (12 profesií, 23 malých a 14 veľkých príležitostí, 16 Trh, 20 Extra výdaj, 12 Život, 8 Podvod) má vlastné texty
a ceny 2026. Sú v jednom súbore [js/data.js](js/data.js) – čísla sa dajú meniť priamo, ROI a súčty si hra dopočíta.

## Vývoj

```bash
npm test                          # pravidlá + strážca kalibrácie (300 partií)
node test/kalibracia.mjs 600 8   # tabuľka metrík po profesiách
npm start     # http://localhost:8000 (cez file:// sa moduly nenačítajú)
```

| Súbor | Čo robí |
|---|---|
| `index.html`, `hra.css`, `styles.css` | hra (téma Škrečky) |
| `js/engine.js` | pravidlá, banka, bankrot, bodovanie, počítačový hráč – bez DOM |
| `js/ui.js` | obrazovky, doska, figúrky, rozvaha, dialógy |
| `js/skrecok.js` | SVG škrečka |
| `js/hudba.js` | hudba (4 štýly: Marimba, Lo-fi, Chiptune, Jazz) a zvuky udalostí, generované vo Web Audio bez zvukových súborov |
| `js/data.js` | profesie a karty |
| `test/engine.test.mjs` | testy a kalibrácia |
| `navrhy.html` | pôvodné 4 návrhy dizajnu |

## Zverejnenie na github.io

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Autori

Ing. Vratislav Režo, PhD. a [Mgr. Anita Klimková](https://www.anitaklimkova.sk/)
