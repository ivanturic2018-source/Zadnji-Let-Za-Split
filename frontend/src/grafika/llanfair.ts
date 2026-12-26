import { IME_MJESTA } from '../sustavi/slovaNaVjetru';
import { sirinaTeksta } from './font';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Wales: mokro zelenilo i škriljevac. */
const W = {
  trava: '#3f8f5c',
  travaSvijetla: '#66b578',
  travaTamna: '#2c6b4c',
  brdo: '#5f8f88',
  brdoDaleko: '#86a9b0',
  skriljevac: '#5b6384',
  skriljevacSvijetli: '#7d87aa',
  skriljevacTamni: '#434a68',
  kamen: '#a19cb0',
  kamenSvijetli: '#c4c0cf',
  kamenTamni: '#77728c',
  sljunak: '#6a6478',
  sljunakTamni: '#524d62',
  toplo: '#ffd76a',
  crvena: '#c2352f',
};
export const SIR = { kora: '#e8a03a', koraTamna: '#c27a28', svijetli: '#ffd76a', rupa: '#d98a2f' };

const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Krajolik; ponavlja se u krug, pa služi i mjestu i vožnji ---------- */

export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const dalje = Math.round(74 + 11 * val(x, 1, 1.2) + 5 * val(x, 3) + 2 * val(x, 7));
    p.r(x, dalje, 1, 180 - dalje, W.brdoDaleko).r(x, dalje, 1, 2, '#c3d6da');
    const blize = Math.round(94 + 8 * val(x, 2, 2.4) + 3 * val(x, 5, 1));
    p.r(x, blize, 1, 180 - blize, W.brdo);
    if ((x * 5) % 13 < 2) p.r(x, blize + 6 + ((x * 3) % 10), 3, 1, W.travaTamna);
  }
}

const brijeg = (x: number) => Math.round(114 + 7 * val(x, 2, 0.6) + 3 * val(x, 5, 1));

function ovcica(p: Platno, x: number, y: number): void {
  p.r(x, y, 8, 5, O).r(x + 1, y, 6, 4, BIJELA).r(x + 7, y + 1, 2, 2, O).r(x + 1, y + 5, 1, 1, O).r(x + 6, y + 5, 1, 1, O);
}

/** Brežuljci podijeljeni suhozidom; svaka je ovca na svom i sve gledaju u isto. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(601);
  const polja = [W.trava, W.travaSvijetla, '#4c9d66', W.travaTamna];
  const medje = [0, 70, 128, 206, 262, 340, 404, KRUG];
  for (let x = 0; x < sirina; x++) {
    const u = x % KRUG;
    const y = brijeg(u);
    p.r(x, y, 1, 180 - y, polja[medje.findIndex((m) => m > u) % 4]!).r(x, y, 1, 1, '#9ad8a4');
    const zid = y + 13 + Math.round(2 * val(u, 4));
    p.r(x, zid, 1, 3, x % 4 ? W.kamen : W.kamenTamni).r(x, zid, 1, 1, W.kamenSvijetli);
  }
  for (let x0 = 0; x0 < sirina; x0 += KRUG) {
    for (const m of medje.slice(1, -1)) for (let i = 0; i < 14; i++) p.r(x0 + m + Math.round(i * 0.7), brijeg(m) + i, 2, 1, i % 3 ? W.kamenSvijetli : W.kamenTamni);
    for (const [x, w] of [[30, 30], [286, 34]] as const) {
      const y = brijeg(x + 14);
      p.poligon([[x0 + x - 3, y - 12], [x0 + x + 4, y - 21], [x0 + x + w - 4, y - 21], [x0 + x + w + 3, y - 12]], () => O).poligon([[x0 + x, y - 12], [x0 + x + 5, y - 20], [x0 + x + w - 5, y - 20], [x0 + x + w, y - 12]], () => W.skriljevac);
      p.okvir(x0 + x, y - 13, w, 15, W.kamenSvijetli, O).okvir(x0 + x + 5, y - 9, 6, 6, W.toplo, O).okvir(x0 + x + w - 12, y - 9, 6, 6, W.toplo, O).okvir(x0 + x + w - 8, y - 28, 5, 9, W.kamen, O);
    }
  }
  for (let i = 0; i < sirina / 26; i++) {
    const x = 6 + rnd() * (sirina - 20);
    ovcica(p, Math.round(x), brijeg(x % KRUG) + 5 + Math.floor(rnd() * 4));
  }
}

/** Peron, a ispred njega pruga po kojoj vlak prođe prije nego što ga najave. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(602);
  for (let x = 0; x < sirina; x += 5) p.krug(x, 142 - rnd() * 3, 3 + rnd() * 2, W.travaTamna);
  p.r(0, 142, sirina, 13, W.kamen).r(0, 142, sirina, 1, W.kamenTamni);
  for (let y = 145, red = 0; y < 155; y += 5, red++) {
    p.r(0, y, sirina, 1, W.kamenTamni);
    for (let x = red % 2 ? 13 : 0; x < sirina; x += 26) p.r(x, y, 1, 5, W.kamenTamni);
  }
  for (let i = 0; i < sirina / 10; i++) p.r(rnd() * sirina, 143 + rnd() * 11, 3 + rnd() * 5, 1, rnd() < 0.5 ? W.kamenSvijetli : '#8d879f');
  p.r(0, 153, sirina, 2, '#fff1d0').r(0, 155, sirina, 2, W.kamenSvijetli).r(0, 157, sirina, 1, O);
  p.r(0, 158, sirina, 22, W.sljunak).r(0, 158, sirina, 2, W.sljunakTamni);
  for (let i = 0; i < sirina / 2; i++) p.r(rnd() * sirina, 160 + rnd() * 19, 1 + rnd() * 2, 1, rnd() < 0.6 ? W.sljunakTamni : '#837c92');
  for (let x = 0; x < sirina; x += 14) p.r(x, 164, 6, 14, O).r(x + 1, 165, 4, 12, '#5a4038');
  for (const y of [167, 174]) p.r(0, y, sirina, 3, O).r(0, y, sirina, 1, '#b9c2d8');
}

/* ---------- Kolodvor i predmeti ---------- */

/** Kamena kućica s krovom od škriljevca. */
export function nacrtajKucicu(p: Platno): void {
  p.okvir(62, 2, 11, 20, W.kamen, O).r(64, 0, 3, 3, '#c97a4f').r(68, 0, 3, 3, '#c97a4f');
  p.poligon([[0, 34], [12, 12], [74, 12], [86, 34]], () => O).poligon([[3, 33], [13, 14], [73, 14], [83, 33]], (x, y) => (y % 5 === 0 || (x + Math.floor(y / 5) * 4) % 8 === 0 ? W.skriljevacTamni : W.skriljevac));
  p.r(5, 33, 76, 42, O);
  const rnd = sijac(611);
  p.r(6, 34, 74, 40, W.kamenSvijetli);
  for (let i = 0; i < 60; i++) p.r(6 + rnd() * 68, 35 + rnd() * 38, 4 + rnd() * 3, 1, rnd() < 0.5 ? W.kamen : '#dcd8e2');
  for (const x of [12, 58]) p.okvir(x, 42, 16, 15, '#5f7396', O).r(x + 7, 43, 2, 13, BIJELA).r(x + 1, 49, 14, 1, BIJELA).r(x - 1, 57, 18, 2, O).r(x, 57, 16, 1, W.crvena);
  p.okvir(35, 42, 16, 33, '#1f7a55', O).okvir(39, 46, 8, 8, '#ffe9a8', O).r(47, 60, 1, 3, W.toplo).krug(43, 57, 3, W.travaTamna).r(42, 59, 3, 1, W.crvena);
}

export function nacrtajSvjetlaKucice(p: Platno): void {
  for (const x of [13, 59]) p.r(x, 43, 7, 13, '#ffe27acc').r(x + 9, 43, 6, 13, '#ffe27acc');
  p.r(40, 47, 6, 6, '#fff6c9');
}

/** Koliko mjesta ime zauzima na ploči. Kraće ime nitko nije ni predložio. */
export const PLOCA_IMENA = { sirina: sirinaTeksta(IME_MJESTA) + 18, visina: 62 };
/** Emrys je upravo stigao do drugog slova "g"; sve iza njega čeka boju od 1994. */
export const OBOJENO = IME_MJESTA.indexOf('g', IME_MJESTA.indexOf('g') + 1) + 1;

/** Ploča preko gotovo cijelog ekrana. @param rupe Slova koja je vjetar odnio. */
export function nacrtajPlocuImena(p: Platno, rupe: readonly number[]): void {
  const { sirina, visina } = PLOCA_IMENA;
  for (const x of [14, Math.round(sirina / 2) - 2, sirina - 19]) p.r(x, 20, 5, visina - 20, O).r(x + 1, 20, 2, visina - 21, '#a5623f');
  p.okvir(0, 4, sirina, 30, BIJELA, O).r(2, 6, sirina - 4, 1, W.crvena).r(2, 31, sirina - 4, 1, W.crvena).r(2, 6, 1, 26, W.crvena).r(sirina - 3, 6, 1, 26, W.crvena);
  let x = 9;
  [...IME_MJESTA].forEach((slovo, i) => {
    const w = sirinaTeksta(slovo);
    if (rupe.includes(i)) p.r(x, 14, w, 9, '#e6dccb').r(x, 14, 1, 1, O).r(x + w - 1, 22, 1, 1, O);
    else p.tekst(slovo, x, 12, i < OBOJENO ? O : '#b8aec0');
    x += w + 1;
  });
  p.r(0, 1, sirina, 4, O).r(1, 2, sirina - 2, 2, W.skriljevac);
}
/** Praznine na ploči u mjestu; u mini igri su svaki put druge. */
export const RUPE_U_MJESTU = [6, 11, 15, 20, 26, 31, 36, 41, 46, 51, 55];

/** Ljestve s kantom boje i jednim kistom, vjernim od početka. */
export function nacrtajLjestve(p: Platno): void {
  p.linija(4, 45, 11, 0, O).linija(5, 45, 12, 0, '#d98a5b').linija(6, 45, 13, 0, O).linija(26, 45, 17, 0, O).linija(27, 45, 18, 0, '#a5623f').linija(28, 45, 19, 0, O);
  for (let y = 6; y < 44; y += 7) p.r(12 - y * 0.15, y, 7 + y * 0.32, 2, O).r(13 - y * 0.15, y, 5 + y * 0.32, 1, '#d98a5b');
  p.r(20, 11, 8, 8, O).r(21, 12, 6, 6, '#d9cfe0').r(21, 12, 6, 2, O).r(24, 6, 1, 6, '#a5623f').r(23, 4, 3, 3, O);
}

export const SAT_KOLODVORA = { x: 72, y: 17 };

/** Kolodvor koji je kraći od vlastitog imena. */
export function nacrtajKolodvor(p: Platno): void {
  p.poligon([[0, 36], [16, 10], [128, 10], [144, 36]], () => O).poligon([[4, 35], [18, 12], [126, 12], [140, 35]], (x, y) => (y % 5 === 0 || (x + Math.floor(y / 5) * 4) % 8 === 0 ? W.skriljevacTamni : W.skriljevac));
  p.poligon([[50, 28], [72, 2], [94, 28]], () => O).poligon([[54, 27], [72, 5], [90, 27]], () => W.kamenSvijetli);
  p.krug(SAT_KOLODVORA.x, SAT_KOLODVORA.y, 8, O).krug(SAT_KOLODVORA.x, SAT_KOLODVORA.y, 7, '#ffc247').krug(SAT_KOLODVORA.x, SAT_KOLODVORA.y, 6, BIJELA);
  for (const [dx, dy] of [[0, -5], [5, 0], [0, 5], [-5, 0]] as const) p.r(SAT_KOLODVORA.x + dx, SAT_KOLODVORA.y + dy, 1, 1, O);
  p.r(6, 35, 132, 47, O).r(7, 36, 130, 45, W.kamen);
  const rnd = sijac(612);
  for (let i = 0; i < 110; i++) p.r(7 + rnd() * 124, 37 + rnd() * 43, 4 + rnd() * 4, 1, rnd() < 0.5 ? W.kamenTamni : W.kamenSvijetli);
  // Nadstrešnica s čipkom
  p.r(0, 34, 144, 6, O).r(1, 35, 142, 3, W.crvena);
  for (let x = 1; x < 142; x += 6) p.r(x, 38, 5, 4, x % 12 === 1 ? BIJELA : W.crvena).r(x + 1, 42, 3, 2, x % 12 === 1 ? BIJELA : W.crvena);
  // Čekaonica i šalter s kartama; duljina karte ovisi o imenu
  for (const x of [14, 38]) p.okvir(x, 48, 18, 20, '#5f7396', O).r(x + 8, 49, 2, 18, BIJELA).r(x + 1, 57, 16, 1, BIJELA).r(x - 1, 68, 20, 2, O);
  p.okvir(62, 48, 20, 34, '#7a2f45', O).okvir(66, 52, 12, 12, '#ffe9a8', O).r(78, 69, 1, 3, W.toplo);
  p.okvir(90, 46, 40, 24, '#ffe9a8', O).r(88, 69, 44, 4, O).r(89, 70, 42, 2, '#d98a5b').r(109, 46, 1, 24, O);
  p.okvir(92, 47, 36, 10, OSNOVNE.ploca, O).tekst('Karte', 100, 45, '#ffc247').r(113, 60, 14, 9, O).r(114, 61, 12, 7, BIJELA).r(115, 63, 9, 1, O).r(115, 65, 7, 1, O).r(94, 64, 14, 1, W.crvena).r(94, 65, 14, 4, BIJELA);
}

export function nacrtajSvjetlaKolodvora(p: Platno): void {
  for (const x of [15, 39]) p.r(x, 49, 7, 18, '#ffe27acc').r(x + 9, 49, 8, 18, '#ffe27acc');
  p.r(67, 53, 10, 10, '#fff6c9').r(91, 57, 18, 3, '#fff6c9').krug(SAT_KOLODVORA.x, SAT_KOLODVORA.y, 11, '#ffd76a26').tekst('Karte', 100, 45, '#fff6c9');
}

/** Razglas. Kad počne, ne prestaje do idućeg reda vožnje. */
export function nacrtajRazglas(p: Platno, kadar: number): void {
  p.r(12, 16, 4, 48, O).r(13, 16, 1, 47, W.skriljevacSvijetli).r(9, 60, 10, 5, O).r(10, 61, 8, 2, W.skriljevac);
  p.poligon([[12, 8], [2, 2], [2, 18], [12, 13]], () => O).poligon([[12, 9], [3, 4], [3, 16], [12, 12]], () => '#d9cfe0').poligon([[16, 8], [26, 2], [26, 18], [16, 13]], () => O).poligon([[16, 9], [25, 4], [25, 16], [16, 12]], () => '#aaa0b8').r(11, 6, 6, 10, O).r(12, 7, 4, 8, W.crvena);
  if (kadar) for (const x of [0, 28]) p.r(x, 4, 1, 3, W.toplo).r(x, 9, 1, 3, W.toplo).r(x, 14, 1, 3, W.toplo);
}

/** Ovca koja jede slova: 0 gleda, 1 žvače slovo "y". */
export function nacrtajOvcu(p: Platno, kadar: number): void {
  for (const x of [6, 10, 20, 24]) p.r(x, 17, 3, 7, O).r(x + 1, 17, 1, 6, '#4a3350');
  for (const [x, y, r] of [[8, 11, 7], [16, 9, 8], [23, 11, 7]] as const) p.krug(x, y, r, O);
  for (const [x, y, r] of [[8, 11, 6], [16, 9, 7], [23, 11, 6]] as const) p.krug(x, y, r, BIJELA);
  p.r(9, 6, 3, 1, '#d9cfe0').r(17, 12, 4, 1, '#d9cfe0').r(12, 14, 3, 1, '#d9cfe0');
  p.r(27, 5, 9, 11, O).r(28, 6, 7, 9, '#4a3350').r(25, 6, 3, 3, O).r(32, 8, 2, 2, BIJELA).r(33, 8, 1, 2, O).r(29, 3, 5, 3, BIJELA);
  if (kadar) p.tekst('y', 35, 6, W.crvena).r(33, 13, 3, 1, '#f08a9a');
  else p.r(33, 13, 2, 1, '#f08a9a');
}

export function nacrtajKolacice(p: Platno): void {
  p.r(4, 14, 3, 40, O).r(57, 14, 3, 40, O).okvir(2, 33, 60, 21, W.travaTamna, O).r(0, 30, 64, 4, O).r(1, 31, 62, 2, W.kamenSvijetli);
  for (let i = 0; i < 8; i++) p.r(i * 8, 11, 8, 8, i % 2 ? BIJELA : W.trava).r(1 + i * 8, 19, 6, 2, i % 2 ? BIJELA : W.trava);
  p.r(0, 10, 64, 1, O).okvir(9, 0, 46, 12, OSNOVNE.ploca, O).tekst('Kolačići', 15, -1, '#ffe27a');
  // Peku se na ploči; oni s rubova nestanu prvi
  p.r(6, 28, 30, 3, O).r(7, 28, 28, 1, W.skriljevac);
  for (const x of [8, 17, 26]) p.r(x, 25, 8, 3, O).r(x + 1, 25, 6, 2, '#e8b06a').r(x + 2, 25, 1, 1, '#7a2f45').r(x + 5, 26, 1, 1, '#7a2f45');
  p.r(43, 20, 12, 10, O).r(44, 21, 10, 8, BIJELA).r(44, 24, 10, 2, W.crvena).r(47, 16, 1, 4, BIJELA).r(51, 17, 1, 3, BIJELA).tekst('2', 29, 37, BIJELA);
}

/* ---------- Vlak koji ne čeka ---------- */

export const LOKALNI_VLAK = { sirina: 228, visina: 48 };

/** Dva vagona i lokomotiva; prođu dok razglas izgovori prvu trećinu imena. */
export function nacrtajLokalniVlak(p: Platno): void {
  const vagon = (x: number) => {
    p.r(x, 6, 74, 34, O).r(x + 2, 3, 70, 5, O).r(x + 3, 4, 68, 3, W.skriljevac).r(x + 1, 8, 72, 31, W.crvena).r(x + 1, 25, 72, 3, '#ffe9a8').r(x + 1, 33, 72, 6, '#8f2530');
    for (let i = 0; i < 5; i++) p.okvir(x + 5 + i * 13, 11, 11, 12, '#ffe58a', O).r(x + 8 + i * 13, 15, 5, 7, i % 2 ? '#4a3350' : '#ffe58a');
    for (const w of [14, 26, 50, 62]) p.krug(x + w, 41, 5, O).krug(x + w, 41, 3, '#8794ad');
  };
  p.r(2, 14, 72, 26, O).r(3, 15, 70, 24, W.travaTamna).r(3, 15, 70, 2, W.travaSvijetla).r(50, 2, 24, 14, O).r(51, 3, 22, 13, W.travaTamna).okvir(55, 5, 13, 9, '#ffe58a', O).r(12, 4, 8, 11, O).r(13, 5, 6, 10, W.skriljevacTamni).r(0, 24, 4, 8, O).r(1, 26, 2, 4, '#fff6c9').r(3, 30, 70, 2, '#ffc247').krug(32, 14, 4, O).krug(32, 14, 3, '#ffc247');
  for (const w of [14, 30, 46, 62]) p.krug(w, 40, 6, O).krug(w, 40, 4, W.crvena).krug(w, 40, 1, O);
  for (const [x, y, r] of [[22, 0, 4], [32, -2, 5], [44, -3, 5]] as const) p.krug(x, y, r, '#d8dfea99');
  vagon(77);
  vagon(154);
}

/* ---------- Kombi s kolutom sira ---------- */

export const KOMBI_SIR = { sirina: 116, visina: 54 };

/** Garethov kombi. Sir je vezan pojasom, a prozirni su Garethov prozor i stražnji otvor. */
export function nacrtajKombiSir(p: Platno, vozi: boolean): void {
  p.r(3, 2, 82, 46, O).r(1, 5, 86, 42, O).r(4, 3, 80, 43, '#f4e6c4').r(2, 6, 84, 39, '#f4e6c4');
  p.poligon([[84, 6], [96, 7], [106, 24], [115, 27], [115, 45], [84, 45]], () => O).poligon([[84, 7], [95, 8], [105, 25], [114, 28], [114, 44], [84, 44]], () => '#f4e6c4');
  p.r(2, 33, 112, 10, SIR.kora).r(2, 33, 112, 1, SIR.svijetli).r(2, 43, 112, 3, SIR.koraTamna);
  p.tekst('Garethov sir', 29, 31, O);
  // Stražnji otvor za Matu
  p.r(7, 8, 24, 24, O);
  if (vozi) p.izbrisi(8, 9, 22, 22);
  else p.r(8, 9, 22, 22, '#4a3a58');
  // Kolut sira na svom sjedalu, uredno vezan
  p.r(35, 8, 32, 24, O).r(36, 9, 30, 22, '#4a3a58').krug(51, 21, 9, O).krug(51, 21, 8, SIR.kora).krug(51, 21, 6, SIR.svijetli).krug(48, 19, 1, SIR.rupa).krug(54, 23, 1, SIR.rupa).krug(53, 17, 1, SIR.rupa);
  for (let i = 0; i < 20; i++) p.r(40 + i, 11 + i, 2, 1, '#33456e');
  p.r(36, 29, 30, 2, '#7a2f45').r(58, 27, 4, 4, '#d9cfe0');
  p.r(72, 8, 25, 18, O);
  if (vozi) for (let y = 9; y < 25; y++) p.izbrisi(73, y, Math.round(21 + (y - 9) * 0.2), 1);
  else p.r(73, 9, 22, 16, '#a9d8e6').linija(78, 22, 86, 12, '#e9fbff');
  p.r(110, 30, 4, 5, '#ffe58a').r(1, 30, 3, 6, '#e8392f').r(105, 42, 11, 4, '#8794ad').r(0, 42, 8, 4, '#8794ad');
  for (const x of [20, 94]) p.krug(x, 46, 7, O).krug(x, 46, 4, '#d9cfe0').krug(x, 46, 1, O);
}

/* ---------- Mini igra "Ploča" ---------- */

/** Gdje na ekranu počinje ime i u kojoj su visini slova. */
export const PLOCA_U_IGRI = { x: Math.round((320 - sirinaTeksta(IME_MJESTA)) / 2), y: 40 };

/** Prazna ploča preko cijelog ekrana; slova crta igra. */
export function nacrtajPlocuIgre(p: Platno): void {
  const { x, y } = PLOCA_U_IGRI;
  const w = 320 - (x - 9) * 2;
  for (const s of [34, 158, 282]) p.r(s, y + 10, 5, 92, O).r(s + 1, y + 10, 2, 91, '#a5623f');
  p.r(x - 9, y - 9, w, 30, O).r(x - 8, y - 8, w - 2, 28, BIJELA).r(x - 6, y - 6, w - 6, 1, W.crvena).r(x - 6, y + 17, w - 6, 1, W.crvena).r(x - 6, y - 6, 1, 24, W.crvena).r(x + w - 13, y - 6, 1, 24, W.crvena);
}

/** Pločica sa slovom koju nosi vjetar; slovo na nju upiše igra. */
export function nacrtajSlovnuPlocicu(p: Platno): void {
  p.okvir(0, 0, 19, 23, BIJELA, O).r(1, 1, 17, 1, '#ffffff').r(1, 20, 17, 2, '#e6dccb').r(2, 2, 1, 1, W.kamenTamni).r(16, 2, 1, 1, W.kamenTamni);
}

/* ---------- Sitni posao: karte ---------- */

/** Pult šaltera s tri posudice za ostatak. */
export function nacrtajPult(p: Platno): void {
  p.r(0, 0, 320, 78, O).r(0, 1, 320, 77, '#a5623f').r(0, 1, 320, 3, '#d98a5b');
  for (let y = 14; y < 78; y += 11) p.r(0, y, 320, 1, '#8a4a34');
  for (const x of [70, 160, 250]) p.r(x - 32, 20, 64, 44, O).r(x - 31, 21, 62, 42, W.travaTamna).r(x - 29, 23, 58, 38, W.trava).r(x - 29, 23, 58, 2, W.travaTamna);
}

/** Novčić, 13x13. */
export function nacrtajNovcic(p: Platno): void {
  p.krug(6, 6, 6, O).krug(6, 6, 5, '#ffc247').krug(6, 6, 3, '#e09a26').r(4, 2, 3, 1, '#fff6c9').r(2, 4, 1, 2, '#fff6c9');
}

/* ---------- Suvenir ---------- */

export function nacrtajSlovoL(p: Platno): void {
  p.r(0, 0, 32, 32, '#8fc4a0').r(0, 25, 32, 7, W.trava).krug(16, 14, 12, '#c4e6cc');
  p.poligon([[8, 3], [23, 5], [22, 27], [6, 25]], () => O).poligon([[9, 4], [22, 6], [21, 26], [7, 24]], () => BIJELA);
  p.r(11, 8, 4, 14, O).r(11, 19, 9, 4, O).r(12, 9, 2, 12, W.crvena).r(12, 20, 7, 2, W.crvena).r(9, 6, 1, 1, W.kamenTamni).r(20, 8, 1, 1, W.kamenTamni).r(19, 23, 1, 1, W.kamenTamni);
}
