// Mini škrečok ako SVG. farba = oblečenie, zena = mašľa namiesto kravaty.
export const FARBY_OBLECENIA = ['#e03131', '#1c7ed6', '#2f9e44', '#7048e8', '#f08c00', '#d6336c', '#0c8599', '#495057'];

export function skrecok(farba, zena, trieda = '') {
  const kravata = zena ? '' : `<path d="M0 4l-5 5 5 16 5-16z" fill="#3b2412"/>`;
  return `<svg class="skrecok ${trieda}" viewBox="-50 -56 100 106" aria-hidden="true">
  <ellipse class="nozka" cx="-13" cy="44" rx="9" ry="5" fill="#f4a3b4"/><ellipse class="nozka n2" cx="13" cy="44" rx="9" ry="5" fill="#f4a3b4"/>
  <ellipse cx="0" cy="18" rx="31" ry="28" fill="#f4a259" stroke="#3b2412" stroke-width="2.5"/>
  <path d="M-29 10Q0-2 29 10L26 36Q0 50-26 36Z" fill="${farba}" stroke="#3b2412" stroke-width="2.5"/>
  <path d="M-10 2L0 12 10 2" fill="#fff" stroke="#3b2412" stroke-width="1.5"/>
  ${kravata}
  <circle cx="-17" cy="-36" r="9" fill="#f4a259" stroke="#3b2412" stroke-width="2.5"/><circle cx="-17" cy="-36" r="4.5" fill="#f4a3b4"/>
  <circle cx="17" cy="-36" r="9" fill="#f4a259" stroke="#3b2412" stroke-width="2.5"/><circle cx="17" cy="-36" r="4.5" fill="#f4a3b4"/>
  <circle cx="0" cy="-15" r="24" fill="#f4a259" stroke="#3b2412" stroke-width="2.5"/>
  <ellipse cx="0" cy="-7" rx="16" ry="13" fill="#fff8ee"/>
  <circle cx="-9" cy="-17" r="3.6" fill="#1b1b1b"/><circle cx="9" cy="-17" r="3.6" fill="#1b1b1b"/>
  <circle cx="-8" cy="-18.4" r="1.2" fill="#fff"/><circle cx="10" cy="-18.4" r="1.2" fill="#fff"/>
  <circle cx="-15" cy="-8" r="4" fill="#f4a3b4" opacity=".7"/><circle cx="15" cy="-8" r="4" fill="#f4a3b4" opacity=".7"/>
  <ellipse cx="0" cy="-10" rx="3" ry="2.2" fill="#e8798f"/><path d="M-4-5q4 3 8 0" fill="none" stroke="#3b2412" stroke-width="1.5" stroke-linecap="round"/>
  ${zena ? `<g fill="${farba}" stroke="#3b2412" stroke-width="1.5"><path d="M17-44l-11-6v12z"/><path d="M17-44l11-6v12z"/><circle cx="17" cy="-44" r="3.5"/></g>` : ''}
</svg>`;
}
