// Návrhy postavičiek: každá funkcia vráti SVG škrečka / škrečice v zvolenej farbe oblečenia.
// Spoločný formát ako js/skrecok.js: nôžky majú triedu .nozka (animácia behu), chodidlá končia na y = 50.
const svg = (s, trieda = '') => `<svg class="skrecok ${trieda}" viewBox="-60 -74 120 127" aria-hidden="true">${s}</svg>`;
const el = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const oko = (x, y, r) => el(x, y, r, r * 1.12, '#2b1d18') + el(x + r * 0.32, y - r * 0.42, r * 0.36, r * 0.36, '#fff') + el(x - r * 0.35, y + r * 0.4, r * 0.18, r * 0.18, '#ffffffb0');
const mihalnice = (x, y, r, s) => `<path d="M${x + s * r * 0.75} ${y - r * 0.75}l${s * 4.5} -3.5M${x + s * r} ${y - r * 0.2}l${s * 5} -1" stroke="#2b1d18" stroke-width="2" stroke-linecap="round"/>`;
const usta = (y, zuby = true) => `<path d="M-3.600 ${y - 5}h7.200q1.500 0 .6 1.600l-3 3.200q-1.200 1.200 -2.400 0l-3 -3.200q-.9 -1.600 .6 -1.600z" fill="#e0697f"/>${zuby ? `<path d="M-3.200 ${y + 2.500}h6.400v4.200q0 1.200 -1.200 1.200h-4q-1.200 0 -1.200 -1.200z" fill="#fff"/><path d="M0 ${y + 2.500}v5" stroke="#d8c7b8" stroke-width=".9"/>` : ''}<path d="M-8 ${y}q4 5 8 .5q4 4.500 8 -.5" fill="none" stroke="#5a3226" stroke-width="2" stroke-linecap="round"/>`;
const SRST = { m: ['#eea257', '#d9853c', '#fff6e8'], z: ['#f6cd9a', '#e2a968', '#fffaf2'] };

// A · Papierový: vrstvy vystrihnuté z papiera, tieň pod každou vrstvou, bez obrysov
function papier(farba, zena, trieda) {
  const [s, tm, bi] = SRST[zena ? 'z' : 'm'], v = (d, f) => `<path d="${d}" fill="#3a1c10" opacity=".22" transform="translate(1.200 2.600)"/><path d="${d}" fill="${f}"/>`;
  const kruh = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const telo = zena ? 'M0 -12C15 -12 20 -2 24 10L36 36Q38 41 32 42Q0 48 -32 42Q-38 41 -36 36L-24 10C-20 -2 -15 -12 0 -12Z' : 'M0 -12C22 -12 31 4 32 22Q33 38 27 42Q0 48 -27 42Q-33 38 -32 22C-31 4 -22 -12 0 -12Z';
  return svg(`${el(-14, 46, 11, 5.500, '#e58a92', 'class="nozka"')}${el(14, 46, 11, 5.500, '#e58a92', 'class="nozka n2"')}
    ${zena ? '' : v('M-29 -8Q0 -24 29 -8Q32 8 0 10Q-32 8 -29 -8Z', farba) + '<path d="M-29 -8Q0 -24 29 -8Q32 8 0 10Q-32 8 -29 -8Z" fill="#0003"/>'}
    ${v(telo, farba)}
    ${zena ? `<path d="M-34 32Q0 41 34 32L36 36Q38 41 32 42Q0 48 -32 42Q-38 41 -36 36Z" fill="#fff" opacity=".85"/>${[[-14, 16], [10, 22], [-3, 27], [17, 11]].map(([x, y]) => el(x, y, 2.400, 2.400, '#fff', 'opacity=".85"')).join('')}`
    : `<path d="M-17 22h34l3 15q-20 5 -40 0z" fill="#0002"/><path d="M-6 2v13M6 2v13" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`}
    ${v(zena ? 'M-22 2Q-38 10 -34 20Q-28 25 -22 16Q-18 8 -22 2Z' : 'M-26 2Q-42 14 -36 26Q-28 31 -23 20Q-20 8 -26 2Z', farba)}${v(zena ? 'M22 2Q38 10 34 20Q28 25 22 16Q18 8 22 2Z' : 'M26 2Q42 14 36 26Q28 31 23 20Q20 8 26 2Z', farba)}
    ${el(zena ? -32 : -34, zena ? 21 : 27, 5.500, 5, '#f2a6a6')}${el(zena ? 32 : 34, zena ? 21 : 27, 5.500, 5, '#f2a6a6')}
    ${v(kruh(-25, -51, 11), s)}${v(kruh(25, -51, 11), s)}${el(-25, -50, 6, 6.500, '#f2a6a6')}${el(25, -50, 6, 6.500, '#f2a6a6')}
    ${v('M0 -62C24 -62 35 -46 38 -29C43 -8 28 4 0 4C-28 4 -43 -8 -38 -29C-35 -46 -24 -62 0 -62Z', s)}
    <path d="M-9 -61Q0 -63 9 -61Q5 -48 0 -40Q-5 -48 -9 -61Z" fill="${tm}"/>
    <path d="M0 -33C7 -24 36 -31 39 -17C41 -2 26 4 0 4C-26 4 -41 -2 -39 -17C-36 -31 -7 -24 0 -33Z" fill="${bi}"/>
    ${oko(-16, -30, 5.600)}${oko(16, -30, 5.600)}${zena ? mihalnice(-16, -30, 5.600, -1) + mihalnice(16, -30, 5.600, 1) : ''}
    ${el(-28, -15, 6, 4, '#f5a3a0', 'opacity=".75"')}${el(28, -15, 6, 4, '#f5a3a0', 'opacity=".75"')}${usta(-13)}
    ${zena ? `<g transform="translate(25 -55)">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-7.500" rx="5" ry="6.500" fill="${farba}" stroke="#fff" stroke-width="1.600" transform="rotate(${a})"/>`).join('')}<circle r="4.200" fill="#ffd23e"/></g>` : ''}`, trieda);
}

// B · Guľko: jediný guľatý tvar, veľké oči, plné líca; oblečenie = sveter a čiapka / mašľa
function gulko(farba, zena, trieda) {
  const [s, tm, bi] = SRST[zena ? 'z' : 'm'], id = 'g' + farba.slice(1) + (zena ? 'z' : 'm');
  return svg(`<defs><clipPath id="${id}"><path d="M0 -54C32 -54 50 -30 50 0C50 32 30 46 0 46C-30 46 -50 32 -50 0C-50 -30 -32 -54 0 -54Z"/></clipPath></defs>
    ${el(-17, 45, 12, 6, '#ee929b', 'class="nozka"')}${el(17, 45, 12, 6, '#ee929b', 'class="nozka n2"')}
    ${el(-33, -46, 12, 12, s)}${el(33, -46, 12, 12, s)}${el(-33, -45, 6.500, 7, '#f5a9ad')}${el(33, -45, 6.500, 7, '#f5a9ad')}
    <g clip-path="url(#${id})"><rect x="-60" y="-60" width="120" height="110" fill="${s}"/><path d="M-13 -60h26Q8 -40 0 -31Q-8 -40 -13 -60z" fill="${tm}"/>
      <path d="M0 -24C9 -14 48 -26 54 -6V22H-54V-6C-48 -26 -9 -14 0 -24Z" fill="${bi}"/>
      <path d="M-56 13Q0 31 56 13V56H-56Z" fill="${farba}"/><path d="M-56 13Q0 31 56 13V20Q0 38 -56 20Z" fill="#fff" opacity=".45"/>${zena ? [[-28, 32], [-10, 38], [10, 38], [28, 32]].map(([x, y]) => `<path d="M${x} ${y + 3}l-4 -4a2.600 2.600 0 0 1 4 -3a2.600 2.600 0 0 1 4 3z" fill="#fff"/>`).join('') : '<path d="M-52 30Q0 47 52 30" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>'}
      <path d="M26 -60Q56 -10 30 50H60V-60Z" fill="#3a1c10" opacity=".09"/></g>
    ${el(-37, 21, 7.500, 6.500, s)}${el(37, 21, 7.500, 6.500, s)}
    ${oko(-20, -17, 8)}${oko(20, -17, 8)}${zena ? mihalnice(-20, -17, 8, -1) + mihalnice(20, -17, 8, 1) : ''}
    ${el(-36, -1, 7.500, 5, '#f79b9b', 'opacity=".7"')}${el(36, -1, 7.500, 5, '#f79b9b', 'opacity=".7"')}${usta(-3)}
    ${zena ? `<g fill="${farba}"><path d="M0 -53Q-20 -71 -26 -61Q-29 -48 0 -53Z"/><path d="M0 -53Q20 -71 26 -61Q29 -48 0 -53Z"/><path d="M0 -53Q-12 -60 -20 -58M0 -53Q12 -60 20 -58" stroke="#0003" stroke-width="2" fill="none"/><circle cy="-53" r="6"/><circle cy="-53" r="6" fill="#fff" opacity=".3"/></g>`
    : `<path d="M-29 -43Q-26 -68 0 -68Q26 -68 29 -43Q0 -52 -29 -43Z" fill="${farba}"/><path d="M-31 -42Q0 -53 31 -42L30 -36Q0 -47 -30 -36Z" fill="${farba}"/><path d="M-31 -42Q0 -53 31 -42L30 -36Q0 -47 -30 -36Z" fill="#fff" opacity=".45"/><circle cy="-68" r="6" fill="#fff"/>`}`, trieda);
}

// C · Mestský: vyššia postava, mestské oblečenie a sebavedomý výraz – najdospelejší tón
function mestsky(farba, zena, trieda) {
  const [s, tm, bi] = SRST[zena ? 'z' : 'm'], ob = 'stroke="#33211c" stroke-width="2.400" stroke-linejoin="round"';
  const topanka = (x, k) => `<g class="nozka ${k}"><path d="M${x - 7} 33h13v9h-13z" fill="${zena ? tm : '#33476b'}" ${ob}/><path d="M${x - 8} 41h13q8 2 8 9h-21z" fill="#fff" ${ob}/><path d="M${x - 8} 48.500h21" stroke="${farba}" stroke-width="2.600"/></g>`;
  return svg(`${topanka(-13, '')}${topanka(9, 'n2')}
    ${zena ? `<path d="M22 -52Q46 -58 42 -34Q38 -22 27 -28Z" fill="${tm}" ${ob}/>` : ''}
    <path d="M-19 -8Q0 -14 19 -8Q27 6 26 ${zena ? 38 : 34}Q0 ${zena ? 43 : 39} -26 ${zena ? 38 : 34}Q-27 6 -19 -8Z" fill="${zena ? farba : '#fff'}" ${ob}/>
    ${zena ? `<path d="M-17 23h34l2 13q-19 4 -38 0z" fill="#0000001f"/><path d="M-20 -7L24 26" stroke="#33211c" stroke-width="4.500"/><path d="M14 18h17q3 0 3 3v11q0 3 -3 3h-17q-3 0 -3 -3v-11q0 -3 3 -3z" fill="#fff3d6" ${ob}/><path d="M11 24h23" stroke="#33211c" stroke-width="2"/>`
    : `<path d="M-19 -9Q-8 -12 -9 -6L-7 37Q-20 37 -26 34Q-27 6 -19 -9Z" fill="${farba}" ${ob}/><path d="M19 -9Q8 -12 9 -6L7 37Q20 37 26 34Q27 6 19 -9Z" fill="${farba}" ${ob}/><path d="M-26 31Q-16 35 -7 34M26 31Q16 35 7 34" stroke="#fff" stroke-width="3" fill="none"/>`}
    <path d="M-20 -5Q-36 6 -33 21Q-28 27 -22 21Q-22 10 -17 4Z" fill="${farba}" ${ob}/><path d="M20 -5Q36 6 33 ${zena ? 13 : 21}Q28 ${zena ? 19 : 27} 22 ${zena ? 14 : 21}Q22 8 17 4Z" fill="${farba}" ${ob}/>
    <circle cx="-28" cy="24" r="4.800" fill="#f2b0a4" ${ob}/><circle cx="28" cy="${zena ? 16 : 24}" r="4.800" fill="#f2b0a4" ${ob}/>
    <circle cx="-23" cy="-56" r="9" fill="${s}" ${ob}/><circle cx="23" cy="-56" r="9" fill="${s}" ${ob}/><circle cx="-23" cy="-55" r="4" fill="#ee9ba0"/><circle cx="23" cy="-55" r="4" fill="#ee9ba0"/>
    <path d="M0 -64C20 -64 31 -52 33 -38C38 -18 26 -6 0 -6C-26 -6 -38 -18 -33 -38C-31 -52 -20 -64 0 -64Z" fill="${s}" ${ob}/>
    <path d="M0 -38C8 -28 31 -34 34 -23C34 -11 22 -7.200 0 -7.200C-22 -7.200 -34 -11 -34 -23C-31 -34 -8 -28 0 -38Z" fill="${bi}"/>
    ${zena ? `<path d="M-27 -50Q-8 -74 20 -60Q30 -54 31 -45Q14 -46 2 -57Q-8 -48 -27 -50Z" fill="${tm}" ${ob}/><circle cx="25" cy="-52" r="4.500" fill="${farba}" ${ob}/>` : `<path d="M-12 -62Q-6 -73 2 -70Q0 -66 4 -66Q12 -72 15 -65Q8 -56 -4 -56Q-10 -57 -12 -62Z" fill="${tm}" ${ob}/>`}
    ${[-14, 14].map(x => el(x, -33, 5, 6, '#2b1d18') + el(x + 1.700, -35, 1.700, 1.700, '#fff') + `<path d="M${x - 6.500} -37q6.500 -4 13 0" stroke="#33211c" stroke-width="2.600" fill="none" stroke-linecap="round"/>`).join('')}${zena ? mihalnice(-14, -34, 5.500, -1) + mihalnice(14, -34, 5.500, 1) : '<path d="M-20 -44l10 -2M10 -47l10 1" stroke="#33211c" stroke-width="2.600" stroke-linecap="round"/>'}
    <path d="M-3.500 -25h7q1.400 0 .5 1.500l-3 2.800q-1 .9 -2 0l-3 -2.800q-.9 -1.500 .5 -1.500z" fill="#d85f76"/><path d="M-7 -17.500Q2 -11 11 -19" fill="none" stroke="#33211c" stroke-width="2.200" stroke-linecap="round"/>
    ${zena ? '' : `<path d="M-32 -38Q-36 -68 0 -69Q36 -68 32 -38" fill="none" stroke="#33211c" stroke-width="7"/><path d="M-32 -38Q-36 -68 0 -69Q36 -68 32 -38" fill="none" stroke="${farba}" stroke-width="3.500"/><rect x="-40" y="-43" width="11" height="19" rx="5" fill="${farba}" ${ob}/><rect x="29" y="-43" width="11" height="19" rx="5" fill="${farba}" ${ob}/>${[-20, 20].map(x => `<circle cx="${x}" cy="-65" r="8.500" fill="${s}" ${ob}/><circle cx="${x}" cy="-64" r="3.800" fill="#ee9ba0"/>`).join('')}`}`, trieda);
}

// D · Bežec: pohľad zboku, beží v smere pohybu po planéte
function bezec(farba, zena, trieda) {
  const [s, tm, bi] = SRST[zena ? 'z' : 'm'];
  const noha = (x, y, a, k, f) => `<g class="nozka ${k}"><g transform="translate(${x} ${y}) rotate(${a})"><path d="M-6 -8h12v14h-12z" fill="${f}"/><path d="M-8 4h13q9 1 11 9q0 3 -3 3h-21z" fill="#fff"/><path d="M-8 13h24" stroke="${farba}" stroke-width="3.500"/></g></g>`;
  return svg(`${noha(-24, 28, 34, 'n2', tm)}
    ${el(-41, 12, 8, 6, '#f2a6a6')}
    <path d="M22 4Q42 2 46 -6" stroke="${tm}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M-42 12C-42 -10 -22 -24 2 -24C26 -24 36 -6 32 12C28 32 8 38 -10 38C-30 38 -42 30 -42 12Z" fill="${s}"/>
    <path d="M-40 4C-36 -14 -20 -24 2 -24C24 -24 34 -10 33 6C30 16 26 20 22 26Q-10 32 -41 20Q-43 12 -40 4Z" fill="${farba}"/><path d="M-41 14Q-8 27 27 18L22 26Q-10 32 -41 20Z" fill="#0002"/>
    ${zena ? `<path d="M-42 16Q-8 30 26 20L33 33Q24 32 20 38Q12 33 5 41Q-4 35 -12 41Q-20 34 -28 38Q-34 30 -46 31Z" fill="${farba}"/><path d="M-42 16Q-8 30 26 20" stroke="#fff" stroke-width="3" fill="none"/>` : `<path d="M-14 -14h15v22" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round" opacity="0"/><circle cx="-14" cy="4" r="10" fill="#fff"/><path d="M-17 1l4 -3v13" stroke="${farba}" stroke-width="3.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}
    ${noha(12, 34, -14, '', tm)}
    ${el(-1, -52, 11, 12, s)}${el(0, -51, 6, 7, '#f2a6a6')}
    <path d="M-10 -28C-11 -50 6 -61 23 -59C39 -57 47 -45 49 -33C52 -20 46 -6 32 -1C22 3 8 3 0 -4C-7 -10 -10 -18 -10 -28Z" fill="${s}"/>
    <path d="M49 -33C52 -20 46 -6 32 -1C22 3 8 3 3 -5C2 -15 14 -21 25 -20C36 -20 40 -31 44 -45C47 -41 48.500 -37 49 -33Z" fill="${bi}"/>
    <path d="M-10 -34Q14 -42 47 -42L43 -49Q14 -49 -7 -42Z" fill="${farba}"/><path d="M-10 -34Q14 -42 47 -42L46 -44.500Q14 -44.500 -9 -36.500Z" fill="#fff" opacity=".6"/>
    ${zena ? `<path d="M-6 -40Q-24 -54 -30 -46Q-32 -36 -6 -40Z" fill="${farba}"/><path d="M-6 -40Q-26 -36 -26 -28Q-20 -22 -6 -40Z" fill="${farba}"/><circle cx="-6" cy="-40" r="4.500" fill="#fff"/>` : `<path d="M-6 -40L-24 -46M-6 -39L-24 -35" stroke="${farba}" stroke-width="5" stroke-linecap="round"/>`}
    ${oko(29, -31, 6)}${zena ? `<path d="M24 -36l-5 -3M23 -32l-5.500 -.5" stroke="#2b1d18" stroke-width="2" stroke-linecap="round"/>` : ''}
    ${el(20, -12, 6.500, 4.500, '#f5a3a0', 'opacity=".75"')}${el(49, -28, 3.800, 3.300, '#e0697f')}<path d="M49 -21Q43 -12 35 -17" stroke="#5a3226" stroke-width="2.200" fill="none" stroke-linecap="round"/>
    <path d="M-2 -6Q-6 14 12 14" stroke="#0002" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M-3 -8Q-7 11 11 11" stroke="${farba}" stroke-width="11" stroke-linecap="round" fill="none"/>${el(15, 10, 6, 5.500, '#f2a6a6')}`, trieda);
}

export const POSTAVICKY = {
  papier: { n: 'Papierový', kresli: papier, veta: 'Vystrihnutý z papiera ako celá planéta. Mikina s kapucňou, šaty s kvetom.', plus: 'Zapadne do sveta hry, zblízka má detail, z diaľky jasný tvar.', minus: 'Bez obrysu potrebuje svetlé alebo farebné pozadie.' },
  gulko: { n: 'Guľko', kresli: gulko, veta: 'Jedna veľká guľa s plnými lícami. Čiapka alebo mašľa.', plus: 'Najroztomilejší a najčitateľnejší v malej veľkosti.', minus: 'Pre 15+ môže pôsobiť detsky.' },
  mestsky: { n: 'Mestský', kresli: mestsky, veta: 'Vyššia postava, bunda a slúchadlá, mikina a taška cez plece.', plus: 'Najdospelejší, blízky stredoškolákom.', minus: 'Veľa detailov, v najmenšej veľkosti zanikajú. Obrys má ako jediný prvok na obrazovke.' },
  bezec: { n: 'Bežec', kresli: bezec, veta: 'Pohľad zboku, čelenka a tenisky. Beží tam, kam sa točí planéta.', plus: 'Pohyb vyzerá najprirodzenejšie.', minus: 'Tvár je z profilu, portrét v karte hráča je menej výrazný.' },
};
