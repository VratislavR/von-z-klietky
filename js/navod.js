// Návod na začiatku hry: postupne zvýrazní časti obrazovky a vysvetlí ich.
// kroky: { sel (CSS selektor alebo null = stred obrazovky), zalozka?, nazov, text }
export const KROKY = [
  { sel: null, nazov: 'Vitaj v hre Von z klietky!', text: 'Hráš pracovný život až do 65 rokov, alebo kým nie sú von z klietky všetci hráči. Cieľ: <b>pasívny príjem</b> z majetku má pokryť všetky tvoje výdavky – vtedy si <b>von z klietky</b>. Tento krátky návod ti ukáže, čo je kde.' },
  { sel: '#board', nazov: 'Tvoja planéta', text: 'Planéta sa točí pod škrečkom, ktorý je na ťahu. Čísla 1 – 6 ukazujú, kam prídeš po hode, a mapka vpravo hore celú dráhu. Čo kúpiš, vyrastie na planéte, a keď prejdeš cez Výplatu, začne sa nový štvrťrok a zmení sa ročné obdobie. Je na nej 56 políčok, každá farba znamená niečo iné: <b>Výplata</b> (dostaneš cashflow za štvrťrok, teda 3 mesiace), <b>Príležitosť</b> (kúpa investície – pozor, každá piata je podvod), <b>Trh</b> (predaj), <b>Extra výdaj</b>, <b>Rodina</b>, <b>Vzdelanie</b>… Názov uvidíš aj po nabehnutí myšou.' },
  { sel: '#stred', nazov: 'Kocka a ťah', text: 'Tu je kocka a posledná udalosť. Tlačidlom <b>Hodiť kockou</b> začneš ťah. Po vyhodnotení poľa ťah ukončíš tlačidlom <b>Ukončiť ťah</b>.' },
  { sel: '#rohy', nazov: 'Hráči', text: 'Každý hráč so svojím vekom a hotovosťou. Vek má každý vlastný: štyri prechody cez Výplatu sú jeden rok. Kruh okolo škrečka sa plní <b>koeficientom slobody</b> – plný kruh znamená, že pasívny príjem pokryje výdavky.' },
  { sel: '.sheet .abc', zalozka: 'karta', nazov: 'Tri najdôležitejšie čísla', text: '<b>A</b> – pasívny príjem (platí ti majetok), <b>B</b> – všetky mesačné výdavky, <b>C</b> – cashflow = mzda + A − B. Pri výplate dostaneš C za 3 mesiace. Mzda nie je pasívny príjem!' },
  { sel: '.koef', zalozka: 'karta', nazov: 'Koeficient slobody', text: 'Koeficient = A ÷ B. Pri <b>1,00</b> ti majetok zaplatí celý život a si von z klietky. Krivka ukazuje, ako sa ti darí v čase.' },
  { sel: '.suvaha', zalozka: 'karta', nazov: 'Súvaha – majetok a dlhy', text: 'Vľavo všetko, čo vlastníš (hotovosť, investície, nehnuteľnosti v trhovej hodnote), vpravo dlhy (úvery, hypotéky, pôžičky). Rozdiel je <b>čisté imanie</b>. ETF, akcie, zlato či krypto môžeš <b>predať kedykoľvek</b> tlačidlom pri položke, vlastný byt tiež – a ísť do nájmu.' },
  { sel: '.banka', zalozka: 'karta', nazov: 'Banka – pôžička a predčasné splácanie', text: '<b>Požičať 500 €</b> – dostaneš hotovosť, splátka je 2 % mesačne (úrok 11 % ročne). Pri každej výplate splátka znižuje dlh. <b>Splatiť 500 €</b> – predčasne znížiš dlh aj mesačnú splátku. <b>Splatiť naraz</b> – zaplatíš celý zostatok dlhu a splátka zmizne z výdavkov. Keď nemáš na výdavok, účet ide do <b>mínusu</b> (úrok 15 % ročne) – pôžičkou ho splatíš lacnejšie. Banka je otvorená pred hodom aj po ňom.' },
  { sel: '.poistenie', zalozka: 'karta', nazov: 'Poistenie', text: 'Poistka stojí každý mesiac (zvyšuje výdavky B), ale keď sa niečo stane, zaplatí za teba. <b>Domácnosť a elektronika</b> kryje rozbitý mobil či práčku, <b>PN a úraz</b> kryje políčko Zdravie. Uzavrieť alebo zrušiť ju môžeš počas svojho ťahu.' },
  { sel: '.doprava', zalozka: 'karta', nazov: 'Doprava', text: 'MHD alebo auto? Dopravu zmeníš <b>kedykoľvek počas svojho ťahu</b>. Pri každej možnosti vidíš, koľko zaplatíš hneď a ako sa zmenia mesačné výdavky.' },
  { sel: '#rozvaha', zalozka: 'vykaz', nazov: 'Finančný výkaz', text: 'Mesačné príjmy (mzda a každý pasívny príjem zvlášť) a výdavky po položkách: nájom, jedlo, doprava, deti, splátky dlhov aj so zostatkom a poistenie. Takto zistíš, kam idú peniaze.' },
  { sel: '#rozvaha', zalozka: 'dennik', nazov: 'Denník', text: 'Všetko, čo sa v hre stalo – výplaty, kúpy, predaje, udalosti všetkých hráčov. Keď nevieš, prečo sa ti zmenili peniaze, pozri sem.' },
  { sel: '#zalozky', zalozka: 'karta', nazov: 'Prepínanie záložiek', text: 'Medzi kartou hráča, finančným výkazom a denníkom sa prepínaš týmito tlačidlami.' },
  { sel: '.top .zvuk', nazov: 'Hudba a obrazovka', text: 'Hudbu zapneš, vypneš alebo stíšiš tu. Tlačidlom <b>⛶</b> prepneš hru na celú obrazovku (vhodné na projektor).' },
  { sel: '#menu', nazov: 'Navigácia', text: '<b>Návod</b> spustí tento návod znova. <b>Posledné kolo</b> ukončí hru po dohraní kola (napríklad keď končí hodina). <b>Nová hra</b> začne odznova. Vo veku 30, 40, 50 a 60 rokov uvidíš <b>bilanciu finančného zdravia</b>. Veľa šťastia!' },
];

export function navod(nastavZalozku, kroky = KROKY) {
  return new Promise(hotovo => {
    const vrstva = document.createElement('div');
    vrstva.className = 'navod';
    vrstva.innerHTML = '<div class="navod-svetlo"></div><div class="navod-bublina" role="dialog" aria-modal="true" aria-labelledby="navod-nazov"></div>';
    document.body.append(vrstva);
    const svetlo = vrstva.firstElementChild, bublina = vrstva.lastElementChild;
    let i = 0;
    const koniec = () => { vrstva.remove(); removeEventListener('keydown', klav); removeEventListener('resize', ukaz); hotovo(); };
    function ukaz() {
      const k = kroky[i];
      if (k.zalozka) nastavZalozku(k.zalozka);
      const el = k.sel && document.querySelector(k.sel);
      const box = k.sel === '.suvaha' ? el?.closest('.box') : el; // súvaha: zvýrazni celý panel
      box?.scrollIntoView({ block: 'nearest' });
      bublina.innerHTML = `<small>${i + 1} / ${kroky.length}</small><h3 id="navod-nazov">${k.nazov}</h3><p>${k.text}</p>
        <div class="btns"><button class="btn ghost" data-n="preskoc">Preskočiť návod</button>${i ? '<button class="btn" data-n="spat">Späť</button>' : ''}
        <button class="btn primary" data-n="dalej">${i === kroky.length - 1 ? 'Začať hrať' : 'Ďalej'}</button></div>`;
      if (box) {
        const r = box.getBoundingClientRect(), o = 8;
        Object.assign(svetlo.style, { display: 'block', left: r.left - o + 'px', top: r.top - o + 'px', width: r.width + 2 * o + 'px', height: r.height + 2 * o + 'px' });
        const bw = Math.min(420, innerWidth - 32), bh = bublina.offsetHeight;
        let left = r.right + 20, top = r.top;
        if (left + bw > innerWidth - 16) left = r.left - bw - 20;           // radšej vľavo
        if (left < 16) { left = Math.min(Math.max(16, r.left), innerWidth - bw - 16); top = r.bottom + 16; } // alebo pod
        if (top + bh > innerHeight - 16) top = Math.max(16, innerHeight - bh - 16);
        Object.assign(bublina.style, { left: left + 'px', top: top + 'px', transform: 'none' });
      } else {
        svetlo.style.display = 'none';
        Object.assign(bublina.style, { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' });
      }
      bublina.querySelector('[data-n="dalej"]').focus();
    }
    const klav = e => { if (e.key === 'Escape') koniec(); if (e.key === 'ArrowRight') dalej(1); if (e.key === 'ArrowLeft' && i) dalej(-1); };
    function dalej(o) { i += o; if (i >= kroky.length) koniec(); else ukaz(); }
    bublina.addEventListener('click', e => {
      const n = e.target.closest('[data-n]')?.dataset.n;
      if (n === 'preskoc') koniec(); if (n === 'dalej') dalej(1); if (n === 'spat') dalej(-1);
    });
    addEventListener('keydown', klav); addEventListener('resize', ukaz);
    ukaz();
  });
}
