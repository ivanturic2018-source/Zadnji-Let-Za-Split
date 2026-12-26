import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Engleska provincija: mokar asfalt, živice i previše prometnih znakova. */
const W = {
  asfalt: '#585a72',
  asfaltTamni: '#47485f',
  asfaltSvijetli: '#6d7089',
  crta: '#f2ecdf',
  trava: '#6fae62',
  travaSvijetla: '#93cc7c',
  travaTamna: '#4f8a50',
  zivica: '#2f6a48',
  zivicaSvijetla: '#4f9a5c',
  plocnik: '#b3afbf',
  plocnikTamni: '#8f8ba0',
  cigla: '#b8604c',
  ciglaTamna: '#8f4540',
  metal: '#c9d1e4',
  metalTamni: '#8794ad',
  crvena: '#d8342f',
  plava: '#27407a',
  zuta: '#ffc93f',
  toplo: '#ffd76a',
};
/** Moris: tamnoplav, krem krov i jedna vrata od nekog drugog Morisa. */
export const MORIS = { boja: '#2b4a8c', svijetla: '#5577bd', tamna: '#1c3163', krov: '#fff1d0', vrata: '#d9743a', krom: '#d9e0ee' };
const KABANICA = { boja: '#ffd23f', tamna: '#d9a21f' };

/* ---------- Slojevi pozadine ---------- */

export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(801);
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(80 + 6 * Math.sin(x / 72 + 1) + 3 * Math.sin(x / 26));
    p.r(x, y, 1, 180 - y, '#a5bfc4');
  }
  for (let x = -4; x < sirina; ) {
    const w = 13 + Math.floor(rnd() * 16);
    const y = 94 - Math.floor(rnd() * 9);
    p.r(x, y, w, 90, rnd() < 0.5 ? '#8fa5b3' : '#859aa9').trapez(x + 3, w - 6, x - 1, w + 2, y - 5, 5, '#74889a');
    for (let px = x + 3; px < x + w - 3; px += 5) if (rnd() < 0.6) p.r(px, y + 4, 2, 3, '#d9cf9a');
    x += w + (rnd() < 0.3 ? 8 : 0);
  }
  p.r(0, 106, sirina, 74, '#7d9a86');
}

function kruzniTok(p: Platno, x: number, y: number, rx: number, ry: number, sredina: string): void {
  const elipsa = (a: number, b: number, boja: string) => {
    for (let dy = -b; dy <= b; dy++) {
      const w = Math.round(a * Math.sqrt(1 - (dy * dy) / (b * b + 0.5)));
      p.r(x - w, y + dy, w * 2, 1, boja);
    }
  };
  elipsa(rx + 1, ry + 1, O);
  elipsa(rx, ry, BIJELA);
  elipsa(rx - 2, ry - 1, sredina);
}

/** Čarobni kružni tok: pet malih oko jednog velikog. Karta grada na ovom mjestu ima napomenu. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(802);
  // Živica i drveće iza ceste
  for (let x = 0; x < sirina; x += 5) p.krug(x, 103 + (x % 3), 5, W.zivica).r(x - 1, 98 + (x % 3), 3, 1, W.zivicaSvijetla);
  for (let x = 20; x < sirina; x += 58 + rnd() * 50) p.r(x, 82, 3, 20, '#6b4a3f').krug(x + 1, 78, 9, W.zivica).krug(x - 5, 83, 6, W.zivica).krug(x + 7, 82, 6, '#3b7d50').r(x - 2, 70, 6, 1, W.zivicaSvijetla);
  p.r(0, 106, sirina, 74, W.asfalt).r(0, 106, sirina, 1, O).r(0, 107, sirina, 1, W.plocnik);
  for (let i = 0; i < sirina / 2; i++) p.r(rnd() * sirina, 109 + rnd() * 34, 2 + rnd() * 5, 1, rnd() < 0.6 ? W.asfaltTamni : W.asfaltSvijetli);
  const sredinaX = Math.round(sirina * 0.5);
  for (let i = -1; i <= 1; i++) for (let k = 0; k < 12; k++) p.r(sredinaX + i * 250 + k * 14 - 80, 125, 7, 1, W.crta);
  kruzniTok(p, sredinaX, 121, 62, 11, W.trava);
  p.r(sredinaX - 34, 116, 68, 1, W.travaSvijetla);
  for (const [dx, y] of [[-120, 115], [-86, 132], [0, 138], [86, 132], [120, 115]] as const) kruzniTok(p, sredinaX + dx, y, 20, 4, W.travaTamna);
  // Strelice koje se međusobno ne slažu
  for (const [dx, y, smjer] of [[-150, 124, 1], [-48, 134, -1], [48, 135, 1], [150, 125, -1], [-40, 109, -1], [44, 109, 1]] as const) {
    p.r(sredinaX + dx - 6, y, 12, 1, W.crta).linija(sredinaX + dx + smjer * 6, y, sredinaX + dx + smjer * 2, y - 2, W.crta).linija(sredinaX + dx + smjer * 6, y, sredinaX + dx + smjer * 2, y + 2, W.crta);
  }
  // Autići koji kruže, neki već godinama
  const autic = (x: number, y: number, boja: string) => p.r(x, y, 14, 5, O).r(x + 1, y + 1, 12, 3, boja).r(x + 3, y - 3, 8, 4, O).r(x + 4, y - 2, 6, 2, '#a9d8e6').r(x + 2, y + 4, 3, 2, O).r(x + 9, y + 4, 3, 2, O);
  for (const [dx, y, boja] of [[-190, 112, '#1f9a6a'], [-104, 122, W.crvena], [22, 128, '#8a5bb0'], [100, 120, W.zuta], [186, 113, '#d9743a'], [-300, 113, '#2f63c4'], [300, 128, BIJELA], [-250, 130, '#c9669f']] as const) autic(sredinaX + dx, y, boja);
  p.r(0, 142, sirina, 38, W.asfaltTamni);
}

/** Pločnik i cesta s crtama koje su netko iscrtao, prebrisao i opet iscrtao. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(803);
  p.r(0, 139, sirina, 5, O).r(0, 140, sirina, 4, W.plocnik);
  p.r(0, 143, sirina, 12, W.plocnik).r(0, 143, sirina, 1, W.plocnikTamni);
  for (let y = 147, red = 0; y < 155; y += 4, red++) {
    p.r(0, y, sirina, 1, W.plocnikTamni);
    for (let x = red % 2 ? 9 : 0; x < sirina; x += 18) p.r(x, y, 1, 4, W.plocnikTamni);
  }
  for (let i = 0; i < sirina / 12; i++) p.r(rnd() * sirina, 144 + rnd() * 10, 2 + rnd() * 4, 1, rnd() < 0.5 ? '#c9c5d2' : '#a19db0');
  p.r(0, 155, sirina, 2, '#d9d5e0').r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, W.asfalt).r(0, 158, sirina, 1, W.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 161 + rnd() * 17, 1 + rnd() * 3, 1, rnd() < 0.7 ? W.asfaltTamni : W.asfaltSvijetli);
  for (let x = 0; x < sirina; x += 26) p.r(x, 162, 14, 1, W.zuta).r(x, 164, 14, 1, W.zuta);
}

/* ---------- Predmeti ---------- */

/** Stup sa znakovima; svi su ispravni, ali ne u isto vrijeme. */
export function nacrtajZnakove(p: Platno, vrsta: number): void {
  p.r(21, 6, 4, 70, O).r(22, 7, 1, 68, W.metal);
  const okrugli = (y: number, crtaj: () => void) => {
    p.krug(23, y, 11, O).krug(23, y, 10, BIJELA).krug(23, y, 9, W.plava);
    crtaj();
  };
  const strelica = (y: number, s: number) => p.r(17, y - 1, 12, 3, BIJELA).linija(23 + s * 7, y, 23 + s * 3, y - 4, BIJELA).linija(23 + s * 7, y, 23 + s * 3, y + 4, BIJELA).linija(23 + s * 6, y, 23 + s * 2, y - 4, BIJELA).linija(23 + s * 6, y, 23 + s * 2, y + 4, BIJELA);
  if (vrsta === 0) {
    okrugli(12, () => strelica(12, -1));
    okrugli(35, () => strelica(35, 1));
    p.okvir(4, 49, 38, 14, W.zuta, O).tekst('ili ne', 10, 48, O);
  } else {
    okrugli(12, () => strelica(12, 1));
    p.poligon([[23, 25], [36, 47], [10, 47]], () => O).poligon([[23, 27], [34, 46], [12, 46]], () => W.crvena).poligon([[23, 32], [30, 44], [16, 44]], () => BIJELA).tekst('?', 21, 33, O);
    p.okvir(1, 50, 44, 14, BIJELA, O).tekst('Natrag', 8, 49, W.crvena);
  }
}

/** Benzinska s nadstrešnicom. Penny ju je naslijedila zajedno s jednim računom. */
export function nacrtajBenzinsku(p: Platno): void {
  p.r(18, 20, 6, 64, O).r(19, 20, 3, 63, W.metal).r(126, 20, 6, 64, O).r(127, 20, 3, 63, W.metal);
  p.r(0, 0, 150, 22, O).r(1, 1, 148, 20, BIJELA).r(1, 14, 148, 7, W.crvena).tekst('Kod Penny', 52, 0, W.plava).r(1, 1, 148, 1, '#ffffff');
  for (const x of [38, 66, 94]) p.r(x, 22, 14, 2, O).r(x + 1, 22, 12, 1, '#fff6c9');
  p.r(28, 78, 94, 7, O).r(29, 79, 92, 4, W.plocnik);
  for (const [x, boja] of [[42, W.crvena], [88, '#1f7a55']] as const) {
    p.okvir(x, 42, 20, 38, boja, O).okvir(x + 3, 45, 14, 11, '#cfe8c9', O).r(x + 5, 48, 7, 1, O).r(x + 5, 51, 9, 1, O).r(x + 4, 60, 12, 2, BIJELA).krug(x + 10, 38, 5, O).krug(x + 10, 38, 4, W.zuta);
    p.linija(x + 20, 52, x + 26, 60, O).linija(x + 26, 60, x + 23, 73, O).r(x + 19, 48, 4, 6, O);
  }
}

export function nacrtajSvjetlaBenzinske(p: Platno): void {
  for (const x of [38, 66, 94]) p.r(x, 22, 14, 2, '#fff6c9').trapez(x, 14, x - 8, 30, 24, 54, '#fff6c91c');
}

/** Pennyna radionica: sve što fali jednom autu, viška je u drugom. */
export function nacrtajRadionicu(p: Platno): void {
  p.r(0, 8, 104, 6, O).r(1, 9, 102, 4, W.metalTamni).okvir(3, 13, 98, 63, W.cigla, O);
  const rnd = sijac(811);
  for (let i = 0; i < 90; i++) p.r(4 + rnd() * 92, 15 + Math.floor(rnd() * 30) * 2, 4, 1, rnd() < 0.5 ? W.ciglaTamna : '#cf7a62');
  p.okvir(12, 26, 60, 50, '#3a3450', O);
  for (let y = 27; y < 34; y += 3) p.r(13, y, 58, 2, W.metal);
  // Dizalica, pola auta i visoka hrpa guma
  p.r(20, 52, 40, 3, O).r(38, 55, 4, 20, O).r(39, 55, 2, 20, W.zuta).r(22, 43, 36, 9, O).r(23, 44, 34, 7, '#1f9a6a').r(30, 37, 20, 7, O).r(31, 38, 18, 6, '#a9d8e6').krug(28, 53, 4, O).krug(52, 53, 4, O);
  for (let i = 0; i < 5; i++) p.r(77, 70 - i * 6, 20, 6, O).r(78, 71 - i * 6, 18, 4, '#4a4660').r(80, 72 - i * 6, 14, 1, '#6d6885');
  p.okvir(76, 18, 22, 18, BIJELA, O).tekst('Čaj', 80, 19, W.crvena).r(0, 74, 104, 2, O);
}

export function nacrtajSvjetlaRadionice(p: Platno): void {
  p.r(40, 34, 2, 3, O).trapez(36, 10, 16, 50, 36, 38, '#ffd76a30').r(37, 36, 8, 2, '#fff6c9');
}

/** Termosica na zidiću, velika kao vatrogasni aparat. Tko dođe, natoči si. */
export function nacrtajTermosicu(p: Platno): void {
  p.r(0, 26, 62, 18, O).r(1, 27, 60, 16, W.cigla).r(0, 24, 62, 4, O).r(1, 25, 60, 2, W.plocnik);
  for (let y = 31; y < 43; y += 4) for (let x = (y % 8 ? 1 : 6); x < 58; x += 11) p.r(x, y, 9, 1, W.ciglaTamna);
  p.r(8, 2, 14, 23, O).r(9, 3, 12, 21, '#1f7a55').r(9, 8, 12, 2, BIJELA).r(9, 12, 12, 1, W.crvena).r(9, 3, 3, 21, '#4fb084').r(10, 0, 10, 4, O).r(11, 1, 8, 2, W.metal).r(22, 9, 4, 9, O).r(22, 11, 2, 5, '#1f7a55');
  for (const x of [32, 45]) p.r(x, 16, 10, 9, O).r(x + 1, 17, 8, 7, BIJELA).r(x + 1, 19, 8, 2, W.plava).r(x + 3, 12, 1, 3, BIJELA).r(x + 6, 11, 1, 4, BIJELA);
}

/** Otok na kojem prometnik Clive živi od ljeta: šator, stolac i mala jelka od čunjeva. */
export function nacrtajOtok(p: Platno): void {
  p.r(4, 34, 142, 12, O).r(0, 38, 150, 8, O).r(5, 35, 140, 10, W.trava).r(1, 39, 148, 6, W.trava).r(1, 43, 148, 2, BIJELA).r(6, 35, 138, 1, W.travaSvijetla);
  for (let x = 6; x < 146; x += 12) p.r(x, 43, 6, 2, O);
  p.poligon([[8, 37], [26, 10], [44, 37]], () => O).poligon([[11, 36], [26, 13], [41, 36]], (x) => (x < 26 ? '#ffb347' : '#e08a2b')).poligon([[21, 36], [26, 22], [31, 36]], () => '#5a3a3a');
  // Sušilo s jednom čarapom i bijelom rukavicom
  p.linija(26, 11, 58, 14, O).r(58, 12, 2, 26, O).r(40, 13, 4, 7, W.crvena).r(40, 19, 6, 2, W.crvena).r(48, 14, 5, 6, BIJELA);
  // Jelka od čunjeva
  for (const [x, y] of [[112, 27], [122, 27], [117, 17]] as const) p.trapez(x + 4, 2, x, 10, y, 10, O).trapez(x + 4, 2, x + 1, 8, y + 1, 8, '#ff8a3c').r(x + 2, y + 5, 6, 2, BIJELA);
  p.r(120, 12, 3, 5, W.zuta).r(119, 14, 5, 1, W.zuta);
  for (const x of [66, 74, 134, 140]) p.r(x, 31, 1, 5, W.zivica).r(x - 1, 29, 3, 3, x % 4 ? W.crvena : W.zuta);
  p.r(86, 27, 12, 2, O).r(86, 18, 2, 18, O).r(96, 29, 2, 7, O);
}

/** Prometna palica i kapa na stalku, dok Clive ima pauzu. */
export function nacrtajPalicu(p: Platno): void {
  p.r(9, 6, 2, 18, O).r(5, 22, 10, 2, O).r(3, 2, 14, 5, O).r(4, 1, 12, 4, '#33334f').r(4, 4, 12, 1, BIJELA).r(16, 8, 4, 14, O).r(17, 9, 2, 4, W.crvena).r(17, 13, 2, 4, BIJELA).r(17, 17, 2, 4, W.crvena);
}

export function nacrtajZivicu(p: Platno): void {
  for (let x = 6; x < 70; x += 7) p.krug(x, 14, 8, O);
  p.r(2, 14, 72, 14, O);
  for (let x = 6; x < 70; x += 7) p.krug(x, 14, 7, W.zivica).r(x - 3, 8, 4, 1, W.zivicaSvijetla);
  p.r(3, 14, 70, 13, W.zivica);
  const rnd = sijac(812);
  for (let i = 0; i < 40; i++) p.r(4 + rnd() * 66, 12 + rnd() * 14, 2, 1, rnd() < 0.6 ? W.zivicaSvijetla : '#235239');
}

/* ---------- Vozila ---------- */

export const SORRY_KOMBI = { sirina: 104, visina: 66 };

/** Kombi za sladoled gospodina Sorryja. Zimi vozi prazan, iz pristojnosti prema zubima. */
export function nacrtajSorryKombi(p: Platno): void {
  // Kornet na krovu
  p.poligon([[42, 5], [58, 5], [50, 20]], () => O).poligon([[44, 6], [56, 6], [50, 18]], (x, y) => ((x + y) % 4 === 0 ? '#c98a4a' : '#eab46e')).krug(50, 3, 6, O).krug(50, 3, 5, '#ffc4d8').r(47, 0, 3, 1, BIJELA);
  p.r(3, 14, 76, 44, O).r(4, 15, 74, 42, '#ffdce8').r(4, 15, 74, 2, BIJELA);
  p.poligon([[78, 18], [88, 19], [97, 35], [103, 38], [103, 56], [78, 56]], () => O).poligon([[78, 19], [87, 20], [96, 36], [102, 39], [102, 55], [78, 55]], () => '#ffdce8');
  p.r(4, 44, 98, 4, '#6fc4d8').r(4, 52, 98, 4, '#e88fb0');
  // Izlog s natpisom i ispričnicom
  p.okvir(10, 23, 52, 20, '#a9d8e6', O).r(8, 20, 56, 5, O);
  for (let i = 0; i < 9; i++) p.r(9 + i * 6, 21, 6, 3, i % 2 ? BIJELA : '#e88fb0');
  p.okvir(14, 27, 44, 13, BIJELA, O).tekst('Sladoled', 18, 26, '#c2487a');
  p.poligon([[82, 23], [87, 24], [94, 36], [82, 36]], () => O).poligon([[83, 24], [86, 25], [92, 35], [83, 35]], () => '#a9d8e6');
  p.r(98, 41, 4, 5, '#ffe58a').r(3, 41, 3, 6, W.crvena).r(94, 53, 10, 4, W.metalTamni).r(0, 53, 8, 4, W.metalTamni);
  for (const x of [22, 84]) p.krug(x, 57, 7, O).krug(x, 57, 4, W.metal).krug(x, 57, 1, O);
}

export const MORIS_VOZILO = { sirina: 86, visina: 44 };

/** Mini Moris sa strane. U vožnji su stakla prozirna, a na krovu je rupa za cilindar. */
export function nacrtajMorisa(p: Platno, vozi: boolean): void {
  const { boja, svijetla, tamna, krov, vrata, krom } = MORIS;
  // Kabina i krem krov
  p.poligon([[14, 21], [22, 3], [58, 3], [67, 21]], () => O);
  p.poligon([[17, 20], [24, 5], [56, 5], [64, 20]], () => boja);
  p.r(22, 2, 36, 4, O).r(23, 2, 34, 3, krov).r(23, 2, 34, 1, '#ffffff');
  if (vozi) p.r(36, 0, 12, 6, O).izbrisi(37, 0, 10, 6);
  // Trup, zaobljen kao štruca
  p.r(4, 19, 78, 18, O).r(2, 23, 82, 12, O).r(5, 20, 76, 16, boja).r(3, 24, 80, 10, boja).r(6, 20, 74, 2, svijetla).r(4, 33, 78, 3, tamna);
  // Vrata iz drugog života
  p.r(41, 19, 21, 17, O).r(42, 20, 19, 15, vrata).r(42, 20, 19, 2, '#f2a26e').r(44, 25, 4, 1, O);
  // Prozori
  const staklo = (x: number, w: number, kosoL: number, kosoD: number) => {
    for (let y = 7; y < 19; y++) {
      const t = (y - 7) / 11;
      const l = Math.round(x - kosoL * t);
      const d = Math.round(x + w + kosoD * t);
      p.r(l - 1, y, d - l + 2, 1, O);
      if (vozi) p.izbrisi(l, y, d - l, 1);
      else p.r(l, y, d - l, 1, (d - l + y) % 9 < 2 ? '#d3eef5' : '#a9d8e6');
    }
  };
  staklo(26, 7, 5, 0);
  staklo(36, 19, 0, 6);
  if (vozi) p.linija(61, 14, 63, 19, O).linija(60, 15, 62, 19, O);
  // Oči, brkovi od kroma i tablica bez broja
  p.krug(79, 26, 4, O).krug(79, 26, 3, '#fff6c9').r(80, 25, 1, 1, '#ffffff').r(2, 26, 3, 5, W.crvena).r(74, 33, 12, 3, O).r(75, 33, 10, 1, krom).r(0, 33, 10, 3, O).r(1, 33, 8, 1, krom).r(66, 29, 6, 1, krom).r(66, 31, 5, 1, krom);
  for (const x of [18, 68]) p.krug(x, 36, 7, O).krug(x, 36, 4, krom).krug(x, 36, 2, tamna);
}

/* ---------- Gospodin Sorry ---------- */

export const SORRY_LIK = { sirina: 16, visina: 38 };

/** Visok i tanak kao kišobran: noge su mu dulje, a na vrhu je cilindar. */
export function nacrtajSorryja(p: Platno, l: Izgled, kadar: number): void {
  p.pomaknuto(0, 10, (q) => {
    // Kabanica do koljena, ispod nje štapićaste noge
    q.r(5, 20, 3, 8, O).r(9, 20, 3, 8, O).r(6, 20, 1, 6, l.dolje).r(10, 20, 1, 6, l.dolje).r(5, 26, 4, 2, O).r(9, 26, 5, 2, O);
    nacrtajOsobu(q, { ...l, suknja: true, dolje: KABANICA.boja }, kadar % 2);
    q.r(2, 21, 12, 1, O).r(4, 22, 9, 2, O);
    q.r(6, 11, 1, 9, KABANICA.tamna).r(8, 13, 1, 1, O).r(8, 16, 1, 1, O).r(3, 20, 10, 1, KABANICA.tamna);
    // Riđi zalisci i cilindar
    q.r(5, 5, 2, 5, l.kosa).r(5, 9, 3, 1, l.kosa).r(12, 6, 1, 3, l.kosa);
    q.r(3, 1, 11, 2, O).r(4, -9, 9, 11, O).r(5, -8, 7, 8, '#33334f').r(5, -8, 2, 8, '#54547a').r(5, -2, 7, 2, '#c2487a');
  });
}

/** Na portret stane samo donja polovica cilindra. */
export function dodajCilindar(p: Platno, l: Izgled): void {
  p.r(5, -2, 22, 9, O).r(6, -2, 20, 7, '#33334f').r(6, -2, 5, 7, '#54547a').r(6, 3, 20, 3, '#c2487a').r(2, 6, 28, 3, O).r(3, 7, 26, 1, '#33334f');
  p.r(7, 11, 4, 11, l.kosa).r(21, 11, 4, 11, l.kosa).r(8, 20, 4, 3, l.kosa).r(20, 20, 4, 3, l.kosa);
  p.r(14, 27, 4, 5, KABANICA.tamna).r(15, 28, 1, 1, O).r(15, 31, 1, 1, O);
}

/* ---------- Mini igra: pogled odozgo ---------- */

/** Livada sa živicama, 320x180, ponavlja se po visini. */
export function nacrtajLivadu(p: Platno): void {
  const rnd = sijac(821);
  p.r(0, 0, 320, 180, W.trava);
  for (let y = 0; y < 180; y += 60) p.r(0, y, 320, 30, '#66a55b');
  for (let i = 0; i < 300; i++) p.r(rnd() * 317, rnd() * 179, 1 + rnd() * 3, 1, rnd() < 0.5 ? W.travaTamna : W.travaSvijetla);
  const zivica = (x: number, y: number, w: number, h: number) => {
    p.r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 2, W.zivica);
    for (let i = 0; i < (w * h) / 40; i++) p.r(x + 2 + rnd() * (w - 5), y + 2 + rnd() * (h - 4), 2, 1, W.zivicaSvijetla);
  };
  zivica(6, 20, 50, 9);
  zivica(270, 96, 44, 9);
  zivica(18, 128, 9, 40);
  for (const [x, y] of [[40, 74], [292, 30], [284, 150]] as const) p.krug(x + 2, y + 3, 12, W.travaTamna).krug(x, y, 12, O).krug(x, y, 11, W.zivica).krug(x - 3, y - 3, 6, W.zivicaSvijetla).krug(x + 4, y + 2, 3, '#235239');
  for (const [x, y] of [[62, 52], [280, 70], [50, 158], [300, 128]] as const) p.r(x, y, 8, 6, O).r(x + 1, y + 1, 6, 4, BIJELA).r(x + 2, y - 2, 4, 3, O);
}

/** Auto odozgo, 20x30, gleda prema gore. */
function autoOdozgo(p: Platno, boja: string, svijetla: string, krov: string): void {
  p.r(1, 5, 3, 6, O).r(16, 5, 3, 6, O).r(1, 20, 3, 6, O).r(16, 20, 3, 6, O);
  p.r(4, 0, 12, 30, O).r(3, 1, 14, 28, O).r(2, 4, 16, 22, O).r(4, 1, 12, 28, boja).r(3, 4, 14, 22, boja).r(4, 1, 12, 2, svijetla);
  p.r(4, 8, 12, 5, O).r(5, 9, 10, 3, '#a9d8e6').r(4, 13, 12, 8, krov).r(4, 21, 12, 4, O).r(5, 22, 10, 2, '#7fb4cc').r(5, 14, 2, 6, '#ffffff66');
}

/** Moris odozgo: kadrovi 0 ravno, 1 lijevo, 2 desno. */
export function nacrtajMorisaOdozgo(p: Platno, kadar: number): void {
  const nagib = kadar === 1 ? -1 : kadar === 2 ? 1 : 0;
  autoOdozgo(p, MORIS.boja, MORIS.svijetla, MORIS.krov);
  p.r(16, 13, 2, 8, MORIS.vrata).krug(5, 1, 1, '#fff6c9').krug(14, 1, 1, '#fff6c9').r(5, 28, 2, 1, W.crvena).r(13, 28, 2, 1, W.crvena);
  if (nagib) for (const x of [1, 16]) p.r(x + nagib, 3, 3, 4, O);
  // Jozo na krovu, naravno
  p.r(8, 15, 5, 5, O).r(9, 16, 3, 3, '#ffb63d').r(10, 14, 1, 2, '#e8392f').r(9, 19, 3, 2, '#2f8f8a');
}

export const BOJE_AUTA = [['#d8342f', '#ff7a62'], ['#1f9a6a', '#5fd09a'], ['#8a5bb0', '#b98fd8'], ['#f2b632', '#ffe27a']] as const;

/** Auto iz suprotnog smjera, pa gleda prema dolje. */
export function nacrtajAutoUSusret(p: Platno, kadar: number): void {
  const [boja, svijetla] = BOJE_AUTA[kadar % 4]!;
  autoOdozgo(p, boja, svijetla, svijetla);
  p.izbrisi(4, 0, 12, 30);
  p.r(4, 0, 12, 30, O).r(4, 1, 12, 28, boja).r(4, 27, 12, 2, svijetla).r(4, 17, 12, 5, O).r(5, 18, 10, 3, '#a9d8e6').r(4, 9, 12, 8, svijetla).r(4, 5, 12, 4, O).r(5, 6, 10, 2, '#7fb4cc').r(5, 28, 2, 1, '#fff6c9').r(13, 28, 2, 1, '#fff6c9');
}

/** Kombi za sladoled odozgo, 24x36; kadar 1 maše maramicom. */
export function nacrtajKombiOdozgo(p: Platno, kadar: number): void {
  p.r(1, 6, 3, 7, O).r(20, 6, 3, 7, O).r(1, 25, 3, 7, O).r(20, 25, 3, 7, O).r(3, 0, 18, 36, O).r(2, 2, 20, 32, O).r(3, 1, 18, 34, '#ffdce8').r(3, 1, 18, 2, BIJELA);
  p.r(4, 6, 16, 5, O).r(5, 7, 14, 3, '#a9d8e6').r(3, 13, 18, 2, '#6fc4d8').r(3, 31, 18, 2, '#e88fb0').krug(12, 22, 6, O).krug(12, 22, 5, '#ffc4d8').krug(11, 21, 2, BIJELA).r(12, 22, 2, 2, W.crvena);
  p.r(9, 1, 6, 5, O).r(10, 2, 4, 3, '#33334f');
  if (kadar) p.r(20, 7, 4, 3, O).r(21, 5, 3, 4, BIJELA);
}

/** Jež na prijelazu: 0 i 1 hoda, 2 sklupčan, čitav i uvrijeđen. */
export function nacrtajJeza(p: Platno, kadar: number): void {
  if (kadar === 2) {
    p.krug(7, 6, 5, O).krug(7, 6, 4, '#8a6248');
    for (const [x, y] of [[1, 6], [13, 6], [7, 0], [7, 12], [3, 2], [11, 2], [3, 10], [11, 10]] as const) p.r(x, y, 1, 1, O);
    p.r(5, 5, 1, 1, '#d9b98c').r(9, 7, 1, 1, '#d9b98c').r(7, 3, 1, 1, '#d9b98c');
    return;
  }
  p.r(1, 2, 10, 8, O).r(2, 1, 8, 10, O).r(2, 2, 8, 8, '#8a6248').r(3, 3, 1, 1, '#d9b98c').r(6, 2, 1, 1, '#d9b98c').r(5, 6, 1, 1, '#d9b98c').r(8, 5, 1, 1, '#d9b98c').r(3, 8, 1, 1, '#d9b98c');
  p.r(10, 4, 4, 4, O).r(10, 5, 3, 2, '#f0c8a0').r(13, 5, 1, 2, O);
  for (const [i, x] of [3, 7].entries()) p.r(x, kadar === i % 2 ? 0 : 1, 2, 1, O).r(x, kadar === i % 2 ? 11 : 10, 2, 1, O);
}

export function nacrtajRupu(p: Platno): void {
  p.r(3, 0, 12, 12, O).r(0, 3, 18, 6, O).r(1, 2, 16, 8, O).r(3, 2, 12, 8, '#2f2b40').r(2, 4, 14, 4, '#2f2b40').r(4, 2, 9, 1, W.asfaltTamni).r(5, 6, 6, 2, '#5f7fae');
}

export function nacrtajLokvu(p: Platno): void {
  p.r(5, 0, 22, 14, '#7f9cc4').r(1, 3, 31, 8, '#7f9cc4').r(3, 1, 27, 12, '#7f9cc4').r(8, 3, 11, 1, '#d3e6f5').r(17, 8, 9, 1, '#d3e6f5').r(6, 9, 4, 1, '#5f7fae');
}

/** Kružni otok s cvijećem i strelicom koja barem jednom govori istinu. */
export function nacrtajOtokOdozgo(p: Platno): void {
  p.krug(22, 22, 22, O).krug(22, 22, 21, BIJELA);
  for (let i = 0; i < 12; i++) p.krug(Math.round(22 + Math.cos((i * Math.PI) / 6) * 19), Math.round(22 + Math.sin((i * Math.PI) / 6) * 19), 2, i % 2 ? O : BIJELA);
  p.krug(22, 22, 17, W.trava).krug(22, 22, 13, W.travaSvijetla);
  for (let i = 0; i < 9; i++) p.r(Math.round(22 + Math.cos(i * 0.7) * 13), Math.round(22 + Math.sin(i * 0.7) * 13), 2, 2, [W.crvena, W.zuta, BIJELA][i % 3]!);
  p.krug(22, 22, 8, O).krug(22, 22, 7, W.plava).r(18, 21, 9, 3, BIJELA).r(18, 19, 2, 7, BIJELA).r(16, 21, 2, 3, BIJELA).r(17, 20, 1, 5, BIJELA);
}

/* ---------- Sitni posao: Clivovo raskrižje ---------- */

/** Raskrižje odozgo s otokom u sredini; redovi dolaze slijeva, odozgo i zdesna. */
export function nacrtajRaskrizje(p: Platno): void {
  const rnd = sijac(831);
  p.r(0, 0, 320, 164, W.trava);
  for (let i = 0; i < 220; i++) p.r(rnd() * 317, rnd() * 163, 1 + rnd() * 3, 1, rnd() < 0.5 ? W.travaTamna : W.travaSvijetla);
  p.r(0, 92, 320, 48, O).r(0, 93, 320, 46, W.asfalt).r(136, 0, 48, 164, O).r(137, 0, 46, 164, W.asfalt).r(130, 93, 60, 46, W.asfalt);
  p.krug(160, 116, 37, O).krug(160, 116, 36, W.asfalt);
  for (let x = 4; x < 118; x += 14) p.r(x, 115, 7, 1, W.crta).r(200 + x, 115, 7, 1, W.crta);
  for (let y = 2; y < 76; y += 12) p.r(160, y, 1, 6, W.crta);
  for (let i = 0; i < 90; i++) p.r(rnd() * 318, 94 + rnd() * 43, 2 + rnd() * 4, 1, W.asfaltTamni);
  p.krug(160, 116, 17, O).krug(160, 116, 16, BIJELA).krug(160, 116, 14, W.travaSvijetla);
}

/** Autić odozgo za redove, 15x10, gleda udesno; četiri boje. */
export function nacrtajAuticZaRed(p: Platno, kadar: number): void {
  const [boja, svijetla] = BOJE_AUTA[kadar % 4]!;
  p.r(2, 0, 3, 10, O).r(10, 0, 3, 10, O).r(0, 1, 15, 8, O).r(1, 2, 13, 6, boja).r(9, 2, 3, 6, '#a9d8e6').r(4, 2, 5, 6, svijetla).r(13, 2, 1, 1, '#fff6c9').r(13, 7, 1, 1, '#fff6c9');
}

/* ---------- Suvenir ---------- */

export function nacrtajMozdaLijevo(p: Platno): void {
  p.r(0, 0, 32, 32, '#a5bfc4').r(0, 25, 32, 7, W.asfalt).krug(16, 14, 12, '#cfe0e4');
  p.r(15, 18, 3, 12, O).r(16, 18, 1, 11, W.metal).r(10, 28, 13, 3, O).r(11, 29, 11, 1, W.metalTamni);
  p.krug(16, 11, 10, O).krug(16, 11, 9, BIJELA).krug(16, 11, 8, W.plava).r(12, 10, 10, 3, BIJELA).linija(9, 11, 13, 7, BIJELA).linija(9, 11, 13, 15, BIJELA).linija(10, 11, 14, 7, BIJELA).linija(10, 11, 14, 15, BIJELA).r(22, 15, 7, 9, O).r(23, 16, 5, 7, W.zuta).r(24, 17, 3, 1, O).r(26, 18, 1, 1, O).r(25, 19, 1, 1, O).r(25, 21, 1, 1, O);
}
