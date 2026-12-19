# Von z klietky

Online finančná hra pre stredné školy (15+) inšpirovaná CASHFLOW, zasadená do slovenského prostredia 2026.
Beží ako statická stránka na GitHub Pages – bez servera, bez inštalácie.

**Stav:** vybraný vizuál D · Škrečky (predvolený). Ostatné varianty zostávajú na porovnanie. Herná mechanika podľa [dizajnu v1.0](docs/dizajn-hry-v1.md) príde v ďalšom kroku.

## Varianty dizajnu

| | Variant | Rozloženie | Náhľad |
|---|---|---|---|
| A | Klietka – tmavá herňa, zelené súkno, zlatá | štvorcová doska 15×15 | [obrázok](docs/nahlady/klietka.png) |
| B | Zošit – pero a zvýrazňovače v štvorčekovom zošite | kruhové koliesko | [obrázok](docs/nahlady/zosit.png) |
| C | Neón – moderná online herňa (štýl richup.io) | štvorcová doska 15×15 | [obrázok](docs/nahlady/neon.png) |
| D | Škrečky – pastel, plastelína, škrečok v koliesku | kruhové koliesko | [obrázok](docs/nahlady/skrecky.png) |

Variant sa prepína tlačidlami alebo cez adresu, napr. `.../#neon`.

## Lokálne spustenie

```bash
python3 -m http.server 8000
```

Potom otvor http://localhost:8000 (cez `file://` sa nenačíta logo).

## Zverejnenie na github.io

Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Súbory

- `index.html`, `styles.css`, `app.js` – stránka s návrhmi (bez knižníc, bez buildu)
- `assets/hamster-mask.png` – logo škrečka
- `docs/dizajn-hry-v1.md` – dizajn hry v1.0 (pravidlá, ekonomika, profesie, balíčky)

