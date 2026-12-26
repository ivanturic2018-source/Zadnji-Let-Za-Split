import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const SNIJEG = { bijeli: '#ffffff', svijetli: '#e6eefb', sjena: '#b9c8ea', tamni: '#93a5d3' };
const PISTA = { osnovna: '#4d5681', tamna: '#3c4369', svijetla: '#66709e' };

/** Zadnji let za Split. Namjerno je obojen kao zadnji bus: Stipe nije htio mijenjati kapu. */
export const AVION = { sirina: 172, visina: 66 };

/** Kadar 0: pilot gleda ravno. Kadrovi 1-2: maše. Avion stoji na kotačima. */
export function nacrtajAvion(p: Platno, kadar: number): void {
  const krem = '#fff1d0';
  const plava = '#2ba7b8';
  const tamna = '#1c7a93';
  const staklo = '#bfeaf0';

  // Kotači iza trupa
  for (const x of [80, 142]) p.r(x, 46, 3, 13, O).krug(x - 2, 60, 5, O).krug(x + 5, 60, 5, O).krug(x - 2, 60, 2, '#d9cfe0').krug(x + 5, 60, 2, '#d9cfe0');

  // Rep s malim suncem
  p.poligon([[6, 0], [24, 0], [50, 27], [17, 28]], () => O);
  p.poligon([[8, 1], [23, 1], [47, 27], [18, 27]], (_x, y) => (y > 20 ? tamna : plava));
  p.krug(23, 13, 5, O).krug(23, 13, 4, '#ffc247').r(22, 11, 2, 1, '#fff6c9');

  // Trup: gore krem, dolje plav, nos zaobljen
  const trup = [[10, 25], [148, 21], [159, 24], [167, 31], [169, 36], [164, 43], [152, 48], [62, 48], [30, 41], [12, 31]] as const;
  p.poligon(trup, () => O);
  p.poligon([[13, 26], [148, 22], [158, 25], [166, 32], [167, 36], [163, 42], [151, 47], [63, 47], [31, 40], [14, 30]], (x, y) => {
    if (y >= 44) return tamna;
    if (y >= 38) return plava;
    if (y === 37) return '#7fdbe0';
    return y < 25 && x < 150 ? '#ffffff' : krem;
  });

  // Prozori putnika i vrata
  for (let x = 48; x < 124; x += 9) p.okvir(x, 28, 6, 7, staklo, O).r(x + 1, 32, 4, 2, '#6fb9cf');
  p.okvir(127, 26, 9, 18, krem, O).okvir(129, 28, 5, 6, staklo, O).r(134, 36, 1, 2, O);

  // Kabina i pilot s kapom
  p.poligon([[140, 25], [153, 25], [161, 32], [140, 33]], () => O);
  p.poligon([[141, 26], [153, 26], [159, 32], [141, 32]], () => staklo);
  p.r(144, 27, 5, 2, '#27407a').r(144, 29, 6, 1, O).r(145, 30, 4, 2, '#f0b080');
  if (kadar) p.r(151 + kadar, 27, 2, 3, '#f0b080').r(151, 30, 2, 2, '#27407a');

  // Krilo prema nama i motor ispod njega
  p.r(70, 45, 28, 11, O).r(68, 47, 32, 7, O).r(71, 46, 26, 9, '#d9cfe0').r(71, 46, 26, 2, '#ffffff').r(95, 46, 4, 9, tamna).krug(97, 50, 2, O);
  p.poligon([[86, 37], [118, 37], [84, 52], [48, 52]], () => O);
  p.poligon([[87, 38], [114, 38], [82, 51], [51, 51]], (_x, y) => (y < 41 ? '#ffffff' : '#e3dcea'));
  // Vodoravni rep
  p.poligon([[9, 25], [32, 25], [20, 33], [0, 33]], () => O).poligon([[10, 26], [29, 26], [19, 32], [2, 32]], () => '#7fdbe0');
}

/** Zasnježena brda i kontrolni toranj. */
export function nacrtajDaleko(p: Platno): void {
  for (let x = 0; x < 320; x++) {
    const y = Math.round(92 + 9 * Math.sin(x / 41 + 2.4) + 3 * Math.sin(x / 13));
    p.r(x, y, 1, 180 - y, '#a9b3dd').r(x, y, 1, 3 + Math.round(2 * Math.sin(x / 5)), SNIJEG.svijetli);
  }
  for (let x = 0; x < 320; x++) {
    const y = Math.round(112 + 4 * Math.sin(x / 29) + 2 * Math.sin(x / 11));
    p.r(x, y, 1, 180 - y, SNIJEG.sjena).r(x, y, 1, 2, SNIJEG.bijeli);
  }
  // Toranj
  p.trapez(289, 10, 287, 14, 66, 62, O).trapez(290, 8, 288, 12, 66, 62, '#d6cfe6').r(296, 70, 2, 56, '#a99fc4');
  p.trapez(278, 32, 284, 20, 52, 13, O).trapez(280, 28, 285, 18, 53, 11, '#8fd4e8').r(290, 53, 1, 11, O).r(298, 53, 1, 11, O).r(282, 54, 7, 2, '#e9fbff');
  p.r(277, 48, 34, 5, O).r(278, 49, 32, 3, '#6b5fa0').r(278, 46, 32, 3, SNIJEG.bijeli).r(293, 34, 1, 13, O).r(292, 32, 3, 3, '#ff5a4f');
}

/** Očišćena pista: snijeg je nagrnut uz rub, a tamni asfalt nosi tekst ispod ploče. */
export function nacrtajPistu(p: Platno): void {
  const rnd = sijac(212);
  p.r(0, 128, 320, 52, SNIJEG.svijetli);
  const hrpe = Array.from({ length: 47 }, (_, i) => [i * 7, 139 - rnd() * 2, 4 + Math.floor(rnd() * 5)] as const);
  for (const [x, y, r] of hrpe) p.krug(x, y, r + 1, SNIJEG.tamni);
  for (const [x, y, r] of hrpe) p.krug(x, y, r, SNIJEG.bijeli);
  p.r(0, 139, 320, 8, SNIJEG.svijetli).r(0, 145, 320, 2, SNIJEG.sjena).r(0, 147, 320, 1, O);
  p.r(0, 148, 320, 32, PISTA.osnovna).r(0, 148, 320, 1, PISTA.tamna);
  for (let i = 0; i < 80; i++) p.r(rnd() * 320, 149 + rnd() * 30, 1 + rnd() * 4, 1, rnd() < 0.7 ? PISTA.tamna : PISTA.svijetla);
  for (let i = 0; i < 26; i++) p.r(rnd() * 320, 149 + rnd() * 6, 3 + rnd() * 8, 1, SNIJEG.tamni);
  // Svjetla uz pistu
  for (let x = 12; x < 320; x += 38) p.r(x - 1, 141, 4, 5, O).r(x, 142, 2, 2, '#6fe0ff').r(x, 141, 1, 1, '#ffffff');
}

/** Snijeg koji se nakupio na vrhu ploče polazaka. */
export function nacrtajSnijegNaPloci(p: Platno, sirina: number): void {
  const rnd = sijac(213);
  for (let x = 1; x < sirina - 1; ) {
    const w = Math.min(9 + Math.floor(rnd() * 14), sirina - 1 - x);
    const h = 3 + Math.floor(rnd() * 3);
    p.r(x, 7 - h, w, h + 1, O).r(x + 1, 6 - h, Math.max(0, w - 2), 1, O);
    p.r(x, 8 - h, w, h, SNIJEG.bijeli).r(x + 1, 7 - h, Math.max(0, w - 2), 1, SNIJEG.bijeli).r(x, 7, w, 1, SNIJEG.sjena);
    // Ponegdje se prelije preko ruba
    if (rnd() < 0.55 && w > 10) p.r(x + 3, 8, 4, 2, SNIJEG.bijeli).r(x + 4, 10, 2, 1, SNIJEG.sjena);
    x += w;
  }
}

/** Kolica: gore prvak svijeta sa zlatnom medaljom, dolje obična prtljaga. */
export function nacrtajKolica(p: Platno): void {
  p.r(1, 4, 3, 27, O).r(2, 5, 1, 25, '#d9cfe0').r(0, 3, 7, 3, O).r(1, 4, 5, 1, '#ff8a62');
  p.r(2, 29, 33, 3, O).r(3, 30, 31, 1, '#d9cfe0');
  for (const x of [7, 30]) p.krug(x, 33, 2, O).r(x, 33, 1, 1, '#d9cfe0');
  // Mamin kofer iz doba kad su se koferi nosili
  p.okvir(6, 19, 28, 11, '#a5623f', O).r(7, 20, 26, 1, '#d98a5b').r(11, 19, 2, 11, '#6b4433').r(27, 19, 2, 11, '#6b4433').r(17, 17, 6, 3, O).r(18, 18, 4, 1, '#6b4433');
  p.okvir(15, 22, 9, 6, '#fff1d0', O).r(17, 24, 5, 1, '#d8432f');
  // Kulen sjedi uspravno na jastuku
  p.r(9, 14, 22, 5, O).r(10, 15, 20, 3, '#8a5bb0').r(10, 15, 20, 1, '#b98fd8');
  p.r(16, 0, 7, 15, O).r(15, 3, 9, 10, O).r(17, 1, 5, 13, '#a82a2f').r(16, 4, 7, 8, '#a82a2f').r(17, 3, 2, 9, '#dc5642').r(18, 0, 3, 1, '#f3dba8');
  p.linija(16, 4, 19, 8, '#2f63c4').linija(22, 4, 20, 8, '#2f63c4').krug(19, 9, 3, O).krug(19, 9, 2, '#ffc93f').r(18, 8, 1, 1, '#fff6c9');
}
