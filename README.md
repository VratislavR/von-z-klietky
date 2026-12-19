# Von z klietky

Online finančná hra pre stredné školy (15+) inšpirovaná CASHFLOW, zasadená do slovenského prostredia 2026.
Mini škrečky behajú po kruhovej dráhe s 56 poľami. Si von z klietky, keď ti pasívny príjem zaplatí všetky výdavky.

**Hrať:** https://vratislavr.github.io/von-z-klietky/ (po zapnutí GitHub Pages)

## Ako sa hrá

1. Vyber počet hráčov (1–4), každému meno, postavu (škrečok / škrečica) a farbu oblečenia. Ktorýkoľvek hráč môže byť počítač.
2. Každý si vylosuje povolanie – mzdu, výdavky, dlh a štartovaciu hotovosť. V režime „Každý si vyberie sám“ si povolanie zvolí hráč.
3. Hádžeš kockou, škrečok beží po poliach. Vpravo vidíš svoju **finančnú rozvahu**: príjmy a výdavky, tri čísla A / B / C, koeficient slobody a súvahu (majetok a dlhy).
4. Po hode a vyhodnotení poľa ťah ukončíš tlačidlom **Ukončiť ťah** – dovtedy môžeš v banke splácať alebo si požičať.
5. Hra končí po zvolenom počte rokov, alebo keď niekto dosiahne koeficient 1,00 (dohrá sa kolo). Potom bodovanie a debrief.

Hra sa hrá na jednom zariadení (počítač alebo projektor v triede). Rozohratá hra sa ukladá v prehliadači.

## Pravidlá v skratke

Úplné pravidlá: [docs/dizajn-hry-v1.md](docs/dizajn-hry-v1.md). V hre sú implementované všetky polia dizajnu v1.0:
Príležitosť (malá / veľká), Extra výdaj, Výplata (3 × cashflow), Trh, Rodina, Strata práce, Zdravie, Podvod, Vzdelanie, Dobročinnosť, Výhra v lotto,
banka (pôžičky po 500 €, 2 % mesačne, limit 12 × cashflow), núdzová rezerva, bankrot a záverečné bodovanie.

Odchýlky od papierového dizajnu (rozhodnuté pri programovaní, na diskusiu):

- **Núdzová pôžička:** keď nemáš na povinný výdavok, banka požičia aj nad limit. Bankrot (§3.4) nastáva až pri výplate so záporným cashflow.
- **Inflácia** zvýši výdavky aj mzdy o 5 %; pasívny príjem sa nezmení, takže koeficient slobody klesá.
- **Kusy:** automaty, stánky, 3D tlač, kolobežky, stany, garsónky, byty a finančné aktíva (ETF, akcie, dlhopis, zlato, krypto) sa dajú kúpiť po 1 – 3 kusoch a dokupovať. Domy, garáže, firmy, fotovoltika rodičom či podiel v e-shope kamaráta sa dajú vlastniť len raz.
- **Splácanie dlhov:** každá výplata (= štvrťrok) splatí z každého dlhu 3 mesačné splátky – časť ide na úrok, zvyšok znižuje istinu.
  Keď je dlh splatený, splátka z výdavkov zmizne. Pôžička z banky: 2 % mesačne pri úroku 11 % (≈ 5,5 roka). Štartovacie dlhy majú vlastné úroky (2 – 15 %).
  Hypotéky v kartách nehnuteľností: 3,8 % na 30 rokov, úvery firiem 6 % na 10 rokov – istina klesá, po splatení stúpne cashflow.
- **Hodnota majetku sa mení každý štvrťrok:** ETF na S&P 500 ~9 % ročne, ETF na celý svet ~8 %, akcie ~6 %, zlato ~5 %, byty ~3 %, krypto bez trendu s veľkými výkyvmi.
  Karty Trh posúvajú ceny pre všetkých (napr. prepad −35 %) a ponúkajú predaj za trhovú cenu.
- **Riziko podnikania:** malý podnik skrachuje s pravdepodobnosťou 1,5 % za štvrťrok, firma 1 % (úver ostáva ako dlh).
  Každý podnik navyše zvyšuje šancu, že popri práci nestíhaš a štvrťrok z neho nemáš nič (4 % za podnik).
- **Bývanie:** nájom je samostatná položka výdavkov. S partnerom sa nájom delí na polovicu. Vlastný byt (míľnik vo veku 25) = koniec nájmu, ale hypotéka a nulový pasívny príjem.
- **Míľniky života podľa veku:** 20 auto alebo MHD, 22 spoločné bývanie, 24 svadba, 25 vlastné bývanie, 26 a 29 deti (dieťa ~250 € mesačne, daňový bonus ~100 €).
- **Kurzy na poli Vzdelanie:** odborný certifikát (1 200 €, +90 €), angličtina B2 (800 €, +60 €), rekvalifikácia (2 000 €, náhodné lepšie platené povolanie). Karta Rodina „Ponuka inej práce“ ponúkne náhodné povolanie.
- **Poistenie** (v karte hráča, dá sa uzavrieť aj zrušiť počas ťahu): domácnosť a elektronika 10 €/mes. (vybrané extra výdaje len so spoluúčasťou 50 €), PN a úraz 15 €/mes. (Zdravie zadarmo). Poistné sa pripočíta k výdavkom B.
- **Investičné životné poistenie** (karta M23, lekcia o nevýhodnom produkte): 50 € mesačne, prvé 2 roky zjedia poplatky, potom sa sporí 85 % platieb. Dá sa zrušiť v karte hráča za odkupnú hodnotu.
- **Dlhé hry (20, 30, 40 rokov):** výplata je raz ročne (12 × cashflow), za rok sa naraz splatí 12 splátok a započíta ročný rast a riziká.
  40 rokov tak trvá 80 kôl ako 10-ročná hra. Východ z klietky hru neukončí – hrá sa do konca, aby bolo vidieť celý pracovný život.
  Simulácia 40 rokov: medián koeficientu 1,9, von z klietky ~90 % hráčov, spodných 10 % pod 0,1. Míľnik vo veku 50: deti sa osamostatnia.
- **Ponúknutie karty inému hráčovi** zatiaľ nie je.
- Jedno kolo ≈ 1/8 roka (okruh = 2 roky pri priemernom hode 3,5).

## Rytmus a pocit z hry

- **Súhrn roka:** po každom hernom roku (v dlhej hre každých 5 rokov) obrazovka so správami zo sveta a zmenou majetku, pasívneho príjmu, výdavkov a koeficientu každého hráča.
- **Tempo:** pomalší pohyb škrečka, pás „Na ťahu“ pri striedaní hráčov, rýchlosť ťahov počítača (pomaly / normálne / rýchlo) v nastavení.
- **Peniaze:** sumy sa animovane pretočia k novej hodnote, pri výplate preletia mince ku kartičke hráča.
- **Zvuk:** hudba počas okien stíchne, jemné zvuky kliknutí a otvorenia karty, melódia pri súhrne roka.
- **Vzhľad:** jemnejšia paleta políčok, papierová textúra a mäkšie tiene.
- **Ukážka ďalších návrhov:** [ukazka.html](ukazka.html) – klietka v strede dosky (mreže miznú s koeficientom) a ikony namiesto textu na políčkach.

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
- **PN:** 200 €, s rezervou 100 €.

Dlhšia hra = viac hráčov von: pri 6 rokoch ~1 %, pri 8 rokoch ~4 %, pri 10 rokoch ~11 %. Predvolená dĺžka je 8 rokov.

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

## Škrečí sen – hra pre 1. stupeň ZŠ

V priečinku [skreci-sen/](skreci-sen/) je druhá hra pre deti od 6 do 10 rokov. Je podobná doskovej hre VR€CKOVÉ (hoď kockou, zarábaj a plať na farebných políčkach),
ale pridáva štyri mechaniky, ktoré tej hre chýbajú: **políčka s voľbou** (chcem, alebo potrebujem?), **prasiatko s odmenou**
(pri Štarte pridá 5 € za každých 50 €), **cieľ sporenia** (každý si vylosuje sen s cenou) a **štruktúrovaný záznamový list**
(príjem, výdavok, do prasiatka, zostatky, dá sa vytlačiť).

- Z hry Von z klietky preberá škrečky, hudbu a zvuky, kruhovú dosku, kocku, dialógy, efekty, hráčov-počítače, ukladanie a štýly (`../js/skrecok.js`, `../js/hudba.js`, `../styles.css`, `../hra.css`).
- 28 políčok s ikonami a sumami po 5 €, aby sa dali vyskladať bankovkami 5 – 100 €. Peňaženka aj prasiatko sa zobrazujú ako bankovky.
- 18 tajomných kariet: dary, nájdená peňaženka, reklama, podvod („daj 10 €, vrátim 20 €“), zľava a zdraženie sna, počtárske príklady.
- Dvaja víťazi: **Sporivý škrečok** (prvý splnený sen) a **Najveselší škrečok** (najviac úsmevov za radosť a pomoc druhým). Na konci sú otázky na rozhovor v triede.
- Kalibrácia (`npm test`, 300 partií 4 počítačov, 15 kôl): sen si splní ~64 % hráčov, prvý sen padne okolo 8. kola.
- Čísla a texty sú v [skreci-sen/data.js](skreci-sen/data.js), pravidlá v [skreci-sen/engine.js](skreci-sen/engine.js).

## Autor

Ing. Vratislav Režo, PhD. · [www.anitaklimkova.sk](https://www.anitaklimkova.sk/)
