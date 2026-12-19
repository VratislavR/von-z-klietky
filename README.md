# Von z klietky

Online finančná hra pre stredné školy (15+) inšpirovaná CASHFLOW, zasadená do slovenského prostredia 2026.
Mini škrečky behajú po kruhovej dráhe s 56 poľami. Si von z klietky, keď ti pasívny príjem zaplatí všetky výdavky.

**Hrať:** https://vratislavr.github.io/von-z-klietky/ (po zapnutí GitHub Pages)

## Ako sa hrá

1. Vyber počet hráčov (1–4), každému meno, postavu (škrečok / škrečica) a farbu oblečenia. Ktorýkoľvek hráč môže byť počítač.
2. Každý si vylosuje povolanie – mzdu, výdavky, dlh a štartovaciu hotovosť.
3. Hádžeš kockou, škrečok beží po poliach. Vpravo vidíš svoju **finančnú rozvahu**: príjmy a výdavky, tri čísla A / B / C, koeficient slobody a súvahu (majetok a dlhy).
4. Hra končí po zvolenom počte rokov, alebo keď niekto dosiahne koeficient 1,00 (dohrá sa kolo). Potom bodovanie a debrief.

Hra sa hrá na jednom zariadení (počítač alebo projektor v triede). Rozohratá hra sa ukladá v prehliadači.

## Pravidlá v skratke

Úplné pravidlá: [docs/dizajn-hry-v1.md](docs/dizajn-hry-v1.md). V hre sú implementované všetky polia dizajnu v1.0:
Príležitosť (malá / veľká), Extra výdaj, Výplata (3 × cashflow), Trh, Rodina, Strata práce, Zdravie, Podvod, Vzdelanie, Dobročinnosť, Výhra v lotto,
banka (pôžičky po 500 €, 2 % mesačne, limit 12 × cashflow), núdzová rezerva, bankrot a záverečné bodovanie.

Odchýlky od papierového dizajnu (rozhodnuté pri programovaní, na diskusiu):

- **Núdzová pôžička:** keď nemáš na povinný výdavok, banka požičia aj nad limit. Bankrot (§3.4) nastáva až pri výplate so záporným cashflow.
- **Inflácia** zvýši výdavky aj mzdy o 5 %; pasívny príjem sa nezmení, takže koeficient slobody klesá.
- **Zdravie (PN):** 300 €, s rezervou 150 € (dizajn sumu neuvádzal).
- **Ponúknutie karty inému hráčovi** zatiaľ nie je.
- Jedno kolo ≈ 1/8 roka (okruh = 2 roky pri priemernom hode 3,5).

## Karty

Všetkých 104 kariet (12 profesií, 22 malých a 14 veľkých príležitostí, 16 Trh, 20 Extra výdaj, 12 Život, 8 Podvod) má vlastné texty
a ceny 2026. Sú v jednom súbore [js/data.js](js/data.js) – čísla sa dajú meniť priamo, ROI a súčty si hra dopočíta.

## Vývoj

```bash
npm test      # pravidlá + simulácia 200 partií počítačových hráčov
npm start     # http://localhost:8000 (cez file:// sa moduly nenačítajú)
```

| Súbor | Čo robí |
|---|---|
| `index.html`, `hra.css`, `styles.css` | hra (téma Škrečky) |
| `js/engine.js` | pravidlá, banka, bankrot, bodovanie, počítačový hráč – bez DOM |
| `js/ui.js` | obrazovky, doska, figúrky, rozvaha, dialógy |
| `js/skrecok.js` | SVG škrečka |
| `js/data.js` | profesie a karty |
| `test/engine.test.mjs` | testy a kalibrácia |
| `navrhy.html` | pôvodné 4 návrhy dizajnu |

## Zverejnenie na github.io

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
