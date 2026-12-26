import mjesta from '../podaci/mjesta.json';
import likovi from '../podaci/likovi.json';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Manchester: čelik, crvena cigla i kiša koja se ne predaje. */
const M = {
  cigla: '#a8443c',
  ciglaSvijetla: '#cc6650',
  ciglaTamna: '#7a3038',
  celik: '#8794ad',
  celikTamni: '#58647f',
  nebo: ['#5b6480', '#6d7690', '#7f889f', '#929aae'],
  oblak: '#a3aabc',
  asfalt: '#4b4d66',
  asfaltTamni: '#3b3c54',
  lokva: '#7f93b4',
  lokvaSjaj: '#c4d2e8',
  plocnik: '#8f8ca0',
  plocnikSvijetli: '#adaabb',
  plocnikTamni: '#74718a',
  toplo: '#ffd76a',
  trava: '#3f9a4f',
  travaSvijetla: '#5cb860',
  travaTamna: '#2f7d48',
};
/** Dresovi "Starih kostiju". */
export const DRES = { crvena: '#d8342f', tamna: '#a3262e', bijela: BIJELA };

const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

function cigle(p: Platno, x: number, y: number, w: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(x, y, w, h, M.cigla);
  for (let i = 0; i < (w * h) / 32; i++) p.r(x + rnd() * (w - 4), y + Math.floor(rnd() * (h / 2)) * 2, 4, 1, rnd() < 0.5 ? M.ciglaTamna : M.ciglaSvijetla);
}

/* ---------- Slojevi pozadine ---------- */

/** Nisko nebo bez ijedne zvijezde, tvornički dimnjaci i reflektori iza kojih je uvijek neka utakmica. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(501);
  p.prijelaz(0, 0, sirina, 112, M.nebo);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * sirina;
    const y = 16 + rnd() * 34;
    for (let k = 0; k < 4; k++) p.krug(x + k * 11, y + (k % 2) * 3, 8 + (k % 3) * 2, i % 3 ? '#6d769066' : '#a3aabc55');
  }
  for (const [x, vrh, w] of [[40, 30, 11], [96, 48, 9], [214, 24, 12], [306, 44, 9], [402, 34, 11], [470, 50, 8]] as const) {
    p.trapez(x + 2, w - 4, x, w, vrh, 90, '#565d78').r(x + 1, vrh + 5, w - 2, 2, '#7d859c');
    for (let k = 0; k < 5; k++) p.krug(x + 8 + k * 9, vrh - 5 - k * 3, 3 + k, '#b9bfce55');
  }
  // Stup s reflektorima
  for (const x of [150, 350]) {
    p.r(x, 42, 3, 80, '#4a506a').r(x - 11, 34, 25, 11, '#4a506a');
    for (let k = 0; k < 4; k++) p.r(x - 9 + k * 6, 36, 4, 3, '#fff6c9').r(x - 9 + k * 6, 41, 4, 3, '#fff6c9');
    p.krug(x + 1, 40, 17, '#fff6c91c').krug(x + 1, 40, 26, '#fff6c914');
  }
  for (let x = -4; x < sirina; ) {
    const w = 16 + Math.floor(rnd() * 22);
    const y = 92 - Math.floor(rnd() * 14);
    p.r(x, y, w, 100, rnd() < 0.5 ? '#565d78' : '#4f5570');
    for (let px = x + 3; px < x + w - 3; px += 6) if (rnd() < 0.5) p.r(px, y + 5, 2, 3, '#d9bd7a');
    x += w;
  }
  p.r(0, 110, sirina, 70, '#4a506a');
}

/** Crvene tvornice s redovima prozora i nizovi kuća između njih. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(502);
  for (let x = -10, i = 0; x < sirina; i++) {
    if (i % 2) {
      // Niz malih kuća
      const kuca = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < kuca; k++) {
        const kx = x + k * 19;
        p.poligon([[kx - 1, 104], [kx + 9, 94], [kx + 20, 104]], () => O).poligon([[kx + 1, 104], [kx + 9, 96], [kx + 18, 104]], () => '#4f4a66').r(kx, 104, 20, 40, O).r(kx + 1, 104, 18, 40, k % 2 ? M.cigla : M.ciglaTamna);
        p.r(kx + 3, 108, 5, 7, rnd() < 0.5 ? M.toplo : '#58647f').r(kx + 11, 108, 5, 7, rnd() < 0.4 ? M.toplo : '#58647f').r(kx + 14, 91, 4, 7, O);
      }
      x += kuca * 19 + 4;
    } else {
      const w = 70 + Math.floor(rnd() * 34);
      const y = 66 + Math.floor(rnd() * 10);
      p.r(x + w - 20, y - 34, 12, 40, O).r(x + w - 19, y - 33, 10, 40, M.cigla).r(x + w - 21, y - 34, 14, 4, O).r(x + w - 20, y - 33, 12, 2, M.ciglaSvijetla);
      p.r(x, y, w, 90, O).r(x + 1, y + 1, w - 2, 90, M.ciglaTamna).r(x + 1, y + 1, w - 2, 3, M.ciglaSvijetla);
      for (let py = y + 9; py < 130; py += 13) for (let px = x + 5; px < x + w - 8; px += 10) p.r(px, py, 6, 8, O).r(px + 1, py + 1, 4, 6, rnd() < 0.35 ? M.toplo : '#58647f').r(px + 1, py + 4, 4, 1, O);
      x += w + 4;
    }
  }
}

/** Mokar pločnik s ugrađenim tračnicama i cesta s lokvama; gdje su lokve, piše u mjesta.json. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(503);
  p.r(0, 136, sirina, 7, O).r(0, 137, sirina, 6, M.ciglaTamna);
  for (let x = 0; x < sirina; x += 8) p.r(x, 139, 5, 1, M.cigla);
  p.r(0, 142, sirina, 13, M.plocnik).r(0, 142, sirina, 1, M.plocnikTamni);
  for (let y = 145, red = 0; y < 155; y += 5, red++) {
    p.r(0, y, sirina, 1, M.plocnikTamni);
    for (let x = red % 2 ? 10 : 0; x < sirina; x += 20) p.r(x, y, 1, 5, M.plocnikTamni);
  }
  for (let i = 0; i < sirina / 12; i++) p.r(rnd() * sirina, 143 + rnd() * 11, 5 + rnd() * 10, 1, rnd() < 0.7 ? M.lokva : M.plocnikSvijetli);
  p.r(0, 147, sirina, 1, '#d9e0ee').r(0, 148, sirina, 1, O).r(0, 152, sirina, 1, '#d9e0ee').r(0, 153, sirina, 1, O);
  p.r(0, 155, sirina, 2, M.plocnikSvijetli).r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, M.asfalt).r(0, 158, sirina, 1, M.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 161 + rnd() * 17, 1 + rnd() * 3, 1, M.asfaltTamni);
  for (const [x, w] of mjesta.manchester.lokve as [number, number][]) {
    p.r(x + 4, 158, w - 8, 14, M.lokva).r(x, 160, w, 9, M.lokva).r(x + 8, 172, w - 20, 1, M.lokva);
    p.r(x + 9, 162, w / 3, 1, M.lokvaSjaj).r(x + w / 2, 168, w / 4, 1, M.lokvaSjaj).r(x + w * 0.62, 163, 2, 7, '#ffd76a88').r(x + w * 0.62 + 4, 164, 1, 5, '#ffd76a66').r(x + 5, 170, 8, 1, M.asfaltTamni);
  }
}

/* ---------- Kuće i predmeti ---------- */

/** Stara tvornica kišobrana: jedina u gradu koja nikad nije imala slabu godinu. */
export function nacrtajTvornicu(p: Platno): void {
  p.r(118, 0, 18, 40, O).r(119, 1, 16, 40, M.cigla).r(116, 0, 22, 5, O).r(117, 1, 20, 3, M.ciglaSvijetla).r(119, 12, 16, 2, BIJELA);
  p.r(0, 28, 150, 78, O);
  cigle(p, 1, 33, 148, 72, 511);
  p.r(1, 29, 148, 4, M.ciglaSvijetla).r(1, 33, 148, 1, M.ciglaTamna);
  for (const y of [38, 60]) for (let x = 8; x < 140; x += 23) p.okvir(x, y, 15, 16, '#58647f', O).r(x + 7, y + 1, 1, 14, BIJELA).r(x + 1, y + 7, 13, 1, BIJELA).r(x - 1, y + 16, 17, 2, O).r(x, y + 16, 15, 1, '#d9cfe0');
  p.okvir(8, 80, 84, 13, OSNOVNE.ploca, O).tekst('Kišobrani', 26, 80, '#ffc247');
  p.r(104, 78, 36, 28, O).r(105, 79, 34, 27, M.celikTamni);
  for (let y = 81; y < 105; y += 4) p.r(105, y, 34, 1, M.celik);
  p.trapez(16, 2, 11, 12, 84, 6, '#d8342f').r(16, 90, 1, 3, BIJELA);
}

export function nacrtajSvjetlaTvornice(p: Platno): void {
  for (const [x, y] of [[8, 38], [54, 38], [100, 38], [31, 60], [77, 60], [123, 60]] as const) p.r(x + 1, y + 1, 6, 14, '#ffe27acc').r(x + 8, y + 1, 6, 14, '#ffe27acc');
}

/** Tri kuće u nizu, posve iste, da se kišom ne gubi vrijeme na biranje. */
export function nacrtajNizKuca(p: Platno): void {
  for (let i = 0; i < 3; i++) {
    const x = i * 40;
    p.okvir(x + 27, 0, 10, 16, M.ciglaTamna, O).r(x + 29, -1, 2, 3, '#e0a070').r(x + 33, -1, 2, 3, '#e0a070');
  }
  p.r(0, 10, 121, 15, O);
  for (let y = 11; y < 24; y++) for (let x = 1; x < 120; x++) p.r(x, y, 1, 1, (x + (y >> 1) * 3) % 6 === 0 || y % 3 === 0 ? '#3b3954' : '#56536e');
  p.r(0, 24, 121, 62, O);
  for (let i = 0; i < 3; i++) {
    const x = i * 40;
    cigle(p, x + 1, 25, 39, 60, 521 + i);
    for (const px of [5, 23]) p.okvir(x + px, 31, 12, 15, '#58647f', O).r(x + px + 1, 38, 10, 1, BIJELA).r(x + px - 1, 46, 14, 2, O).r(x + px, 46, 12, 1, '#d9cfe0');
    p.okvir(x + 4, 56, 16, 17, '#58647f', O).r(x + 11, 57, 1, 15, BIJELA).r(x + 3, 73, 18, 2, O).r(x + 4, 73, 16, 1, '#d9cfe0');
    p.okvir(x + 25, 54, 12, 32, ['#2f63c4', '#1f7a55', '#8a5bb0'][i]!, O).r(x + 28, 57, 6, 6, '#ffe9a8').r(x + 34, 71, 1, 2, '#ffc247').krug(x + 31, 66, 2, '#1f5a52').r(x + 30, 67, 2, 1, '#d8342f');
  }
}

export function nacrtajSvjetlaNiza(p: Platno): void {
  for (const [x, y, w, h] of [[6, 32, 10, 13], [45, 57, 14, 15], [104, 32, 10, 13], [85, 57, 14, 15]] as const) p.r(x, y, w, h, '#ffe27acc');
  for (const x of [28, 68, 108]) p.r(x, 57, 6, 6, '#fff6c9');
}

/** Klupske prostorije "Starih kostiju". Trofej je jedan, ali je velik. */
export function nacrtajKlub(p: Platno): void {
  p.poligon([[0, 24], [12, 6], [120, 6], [132, 24]], () => O).poligon([[3, 23], [13, 8], [119, 8], [129, 23]], (_x, y) => (y % 4 < 1 ? '#3b3954' : '#5a4f66'));
  p.r(4, 23, 124, 53, O);
  cigle(p, 5, 24, 122, 51, 531);
  p.r(5, 62, 122, 3, BIJELA).okvir(18, 10, 96, 15, DRES.crvena, O).tekst('Stare kosti', 41, 11, BIJELA);
  p.okvir(11, 32, 46, 24, '#ffe9a8', O).r(34, 32, 1, 24, O).r(9, 56, 50, 2, O);
  // Trofej iz 1987. i šalica čaja iste veličine
  p.trapez(17, 13, 21, 5, 38, 9, O).trapez(18, 11, 22, 3, 39, 7, '#ffc247').r(23, 47, 1, 4, O).r(19, 51, 9, 4, O).r(20, 52, 7, 2, '#a5623f').r(15, 40, 3, 4, O).r(29, 40, 3, 4, O);
  p.r(39, 43, 12, 12, O).r(40, 44, 10, 10, BIJELA).r(40, 47, 10, 2, DRES.crvena).r(51, 46, 3, 5, O).r(43, 38, 1, 4, BIJELA).r(47, 39, 1, 3, BIJELA);
  p.okvir(74, 36, 22, 40, '#5a2136', O).okvir(78, 40, 14, 12, '#ffe9a8', O).r(92, 57, 1, 3, '#ffc247');
  // Raspored: svi termini su "u pola jedan"
  p.okvir(102, 34, 20, 24, BIJELA, O);
  for (let y = 38; y < 55; y += 4) p.r(105, y, 9, 1, O).r(116, y, 3, 1, DRES.crvena);
}

export function nacrtajSvjetlaKluba(p: Platno): void {
  p.r(12, 33, 22, 4, '#fff6c9').r(35, 33, 21, 5, '#fff6c9').r(79, 41, 12, 10, '#fff6c9').tekst('Stare kosti', 41, 11, '#fff6c9');
}

export function nacrtajPite(p: Platno): void {
  p.r(4, 14, 3, 40, O).r(57, 14, 3, 40, O).okvir(2, 33, 60, 21, '#33456e', O).r(0, 30, 64, 4, O).r(1, 31, 62, 2, '#d9cfe0');
  for (let i = 0; i < 8; i++) p.r(i * 8, 11, 8, 8, i % 2 ? BIJELA : DRES.crvena).r(1 + i * 8, 19, 6, 2, i % 2 ? BIJELA : DRES.crvena);
  p.r(0, 10, 64, 1, O).okvir(4, 0, 56, 12, OSNOVNE.ploca, O).tekst('Tople pite', 9, -1, '#ffe27a');
  for (const x of [8, 24]) p.r(x, 25, 13, 5, O).r(x + 1, 26, 11, 3, '#e8a24a').r(x + 1, 25, 11, 1, '#f8c878').r(x + 6, 21, 1, 3, BIJELA).r(x + 3, 22, 1, 2, BIJELA);
  p.r(43, 21, 12, 9, O).r(44, 22, 10, 7, '#8a5bb0').r(47, 17, 1, 4, BIJELA).r(51, 18, 1, 3, BIJELA).tekst('2', 29, 37, BIJELA);
}

/** Reflektor koji osvjetljava kišu, a uz nju ponekad i igralište. */
export function nacrtajReflektor(p: Platno): void {
  p.r(19, 22, 5, 98, O).r(20, 22, 2, 97, M.celik).r(14, 116, 15, 6, O).r(15, 117, 13, 3, M.celikTamni).r(0, 0, 43, 24, O).r(1, 1, 41, 22, M.celikTamni);
  for (const y of [3, 13]) for (const x of [3, 13, 23, 33]) p.r(x, y, 8, 8, O).r(x + 1, y + 1, 6, 6, '#d8dfea');
  for (let y = 30; y < 112; y += 10) p.r(17, y, 9, 1, O);
}

export function nacrtajSvjetloReflektora(p: Platno): void {
  for (const y of [3, 13]) for (const x of [3, 13, 23, 33]) p.r(x + 1, y + 1, 6, 6, '#fffbe0');
  p.krug(21, 12, 24, '#fff6c91c').krug(21, 12, 16, '#fff6c91c');
}

/** Žičana ograda, a iza nje travnjak i gol. */
export function nacrtajOgradu(p: Platno): void {
  p.r(0, 34, 110, 14, O).r(0, 35, 110, 13, M.trava).r(0, 35, 110, 1, M.travaSvijetla);
  for (let i = 0; i < 26; i++) p.r((i * 37) % 108, 37 + ((i * 11) % 9), 2, 1, i % 2 ? M.travaTamna : M.travaSvijetla);
  p.r(0, 42, 110, 1, BIJELA);
  // Gol
  p.r(22, 6, 68, 3, O).r(22, 6, 3, 36, O).r(87, 6, 3, 36, O).r(23, 7, 66, 1, BIJELA).r(23, 7, 1, 34, BIJELA).r(88, 7, 1, 34, BIJELA);
  for (let x = 28; x < 87; x += 5) p.r(x, 9, 1, 32, '#c9d1e499');
  for (let y = 13; y < 41; y += 5) p.r(25, y, 62, 1, '#c9d1e499');
  for (let x = 0; x < 112; x += 36) p.r(x, 0, 2, 48, O).r(x, 0, 1, 48, M.celik);
  for (let x = -48; x < 110; x += 6) for (let i = 0; i < 48; i += 2) if (x + i >= 0 && x + i < 110) p.r(x + i, i, 1, 1, '#8794ad88').r(x + i, 47 - i, 1, 1, '#8794ad88');
  p.r(0, 0, 110, 1, O);
}

/** Jedanaest blatnih dresova. Pod blatom se nagađa da su crveni. */
export function nacrtajDresove(p: Platno): void {
  p.r(0, 2, 3, 42, O).r(105, 2, 3, 42, O).r(1, 3, 1, 40, '#a5623f').r(106, 3, 1, 40, '#a5623f');
  const dres = (x: number, y: number, blato: number) => {
    p.r(x, y, 14, 13, O).r(x - 2, y + 1, 18, 5, O).r(x + 1, y + 1, 12, 11, DRES.crvena).r(x - 1, y + 2, 3, 3, DRES.crvena).r(x + 12, y + 2, 3, 3, DRES.crvena).r(x + 5, y + 1, 4, 1, BIJELA);
    p.r(x + 2 + (blato % 4), y + 5, 6, 3, '#6b4433').r(x + 3 + (blato % 5), y + 8, 7, 3, '#7d5238').r(x + 9 - (blato % 3), y + 3, 3, 2, '#6b4433');
  };
  p.linija(2, 5, 54, 9, BIJELA).linija(54, 9, 106, 5, BIJELA).linija(2, 23, 54, 27, BIJELA).linija(54, 27, 106, 23, BIJELA);
  for (let i = 0; i < 6; i++) dres(6 + i * 17, 6 + (i > 0 && i < 5 ? 2 : 0), i * 3);
  for (let i = 0; i < 5; i++) dres(14 + i * 17, 24 + (i > 0 && i < 4 ? 2 : 0), i * 5 + 1);
}

/** Kolica za crtanje crta; kotačići imaju vlastitu volju. */
export function nacrtajKolicaZaCrtu(p: Platno): void {
  p.linija(1, 1, 10, 12, O).linija(2, 1, 11, 12, M.celik).r(0, 0, 5, 2, O);
  p.r(8, 9, 18, 9, O).r(9, 10, 16, 7, '#3f7fc4').r(9, 10, 16, 1, '#8fbce8').r(11, 7, 12, 3, O).r(12, 8, 10, 1, BIJELA).krug(11, 19, 2, O).krug(23, 19, 2, O).r(17, 18, 2, 3, BIJELA);
}

/* ---------- Kombi "Stare kosti" ---------- */

export const KOMBI_KOSTI = { sirina: 126, visina: 60 };
const PROZORI_KOMBIJA = [8, 31, 54, 77];

/** Suigrači; zajedno s Trevorom i Doris imaju 611 godina. */
const KOSTI: Izgled[] = [
  { koza: '#efb184', kosa: '#e4dbe6', frizura: 'celav', star: true, brkovi: true, gore: DRES.crvena, dolje: BIJELA, pozadina: '#000000' },
  { koza: '#8a5a44', kosa: '#d9d0e0', frizura: 'kratka', star: true, naocale: true, gore: DRES.crvena, dolje: BIJELA, pozadina: '#000000' },
  { koza: '#f6bf8f', kosa: '#c9c0d0', frizura: 'pundja', star: true, gore: DRES.crvena, dolje: BIJELA, pozadina: '#000000' },
];

/** @param vozi U vožnji su prozirni prozor do vozača i vozačev, pa se u njima vide pravi likovi. */
export function nacrtajKombi(platno: Platno, vozi: boolean): void {
  // Gornja četiri retka pripadaju loptama na krovu
  platno.pomaknuto(0, 4, (p) => kombi(p, vozi));
}

function kombi(p: Platno, vozi: boolean): void {
  p.r(4, 2, 98, 48, O).r(1, 6, 104, 42, O).r(5, 3, 96, 45, BIJELA).r(2, 7, 102, 39, BIJELA);
  p.poligon([[100, 3], [108, 5], [117, 24], [125, 27], [125, 46], [100, 46]], () => O).poligon([[100, 4], [107, 6], [116, 25], [124, 28], [124, 45], [100, 45]], () => BIJELA);
  p.r(2, 30, 122, 9, DRES.crvena).r(2, 30, 122, 1, '#ff7a62').r(2, 45, 122, 3, DRES.tamna);
  p.tekst('Stare kosti', 25, 28, BIJELA);
  PROZORI_KOMBIJA.forEach((x, i) => {
    p.r(x - 1, 8, 22, 19, O);
    if (vozi && i >= 2) p.izbrisi(x, 9, 20, 17);
    else {
      p.r(x, 9, 20, 17, '#4a4a68');
      p.isjeceno(x, 9, 20, 17, (q) => q.pomaknuto(x + 2, 10, (l) => nacrtajOsobu(l, KOSTI[i % 3]!, 0)));
    }
  });
  if (vozi) {
    p.poligon([[100, 8], [106, 9], [112, 25], [100, 25]], () => O);
    for (let y = 9; y < 25; y++) p.izbrisi(100, y, Math.round(5 + (y - 9) * 0.36), 1);
  } else p.poligon([[100, 9], [105, 10], [111, 24], [100, 24]], () => '#a9d8e6');
  p.r(120, 30, 4, 5, '#ffe58a').r(1, 30, 3, 6, '#e8392f').r(116, 43, 10, 4, M.celik).r(0, 43, 8, 4, M.celik);
  // Mreža s loptama na krovu
  for (const x of [14, 24, 34, 44]) p.krug(x, 1, 4, O).krug(x, 1, 3, BIJELA).r(x - 2, -1, 1, 2, O).r(x, 2, 2, 1, O).r(x + 2, -1, 1, 1, O);
  for (const x of [22, 104]) p.krug(x, 48, 7, O).krug(x, 48, 4, '#d9cfe0').krug(x, 48, 1, O);
}

/** Zahod uz cestu. Svaka tri kilometra jedan, kao da su znali. */
export function nacrtajZahod(p: Platno): void {
  p.r(0, 6, 28, 44, O).r(1, 7, 26, 42, '#3f7fc4').trapez(3, 22, 0, 28, 0, 7, O).trapez(4, 20, 2, 24, 1, 5, '#dfe6ee').okvir(5, 12, 18, 37, '#8fbce8', O).r(20, 29, 2, 3, O);
  p.okvir(8, 15, 12, 8, BIJELA, O).r(10, 17, 2, 2, O).r(10, 20, 2, 2, O).r(15, 17, 3, 2, DRES.crvena).r(15, 20, 3, 2, DRES.crvena).r(3, 46, 22, 3, '#2f63a0');
}

/* ---------- Vožnja kroz englesku noć ---------- */

export function nacrtajEngleskuDaleko(p: Platno): void {
  for (let x = 0; x < KRUG; x++) {
    const dalje = Math.round(88 + 7 * val(x, 2, 0.8) + 3 * val(x, 5));
    p.r(x, dalje, 1, 180 - dalje, '#8fa3b8');
    const blize = Math.round(102 + 5 * val(x, 3, 2) + 2 * val(x, 7));
    p.r(x, blize, 1, 180 - blize, '#6b8a8c');
  }
  for (const x of [80, 260, 400]) p.trapez(x + 2, 4, x, 8, 74, 30, '#7d8ea6').krug(x + 9, 70, 4, '#c4ccd855').krug(x + 17, 67, 5, '#c4ccd844');
}

/** Živice, polja i ovce koje ni po kiši ne ulaze unutra. */
export function nacrtajEngleskuSredinu(p: Platno): void {
  const rnd = sijac(541);
  const brijeg = (x: number) => Math.round(118 + 5 * val(x, 2, 0.4) + 2 * val(x, 5));
  for (let x = 0; x < KRUG; x++) {
    const y = brijeg(x);
    p.r(x, y, 1, 180 - y, ['#5a9a58', '#6aa860', '#4f8d54'][Math.floor(x / 64) % 3]!).r(x, y, 1, 1, '#8ac47a');
  }
  for (let x = 0; x < KRUG; x += 5) p.krug(x, brijeg(x) + 13 + (x % 3), 3, '#2f6a48').r(x, brijeg(x) + 10, 2, 1, '#4f9a5c');
  for (let x = 32; x < KRUG; x += 96) {
    const y = brijeg(x);
    p.r(x, y - 16, 3, 18, '#5a3f3a').krug(x + 1, y - 20, 9, '#2f6a48').krug(x - 5, y - 15, 6, '#2f6a48').krug(x + 7, y - 16, 6, '#3b7d50').r(x - 3, y - 26, 6, 1, '#4f9a5c');
  }
  for (const x of [150, 330]) {
    const y = brijeg(x + 14);
    p.poligon([[x - 2, y - 12], [x + 8, y - 22], [x + 32, y - 22], [x + 40, y - 12]], () => O).poligon([[x + 1, y - 12], [x + 9, y - 20], [x + 31, y - 20], [x + 37, y - 12]], () => '#5a5277').okvir(x, y - 13, 38, 15, M.cigla, O).okvir(x + 5, y - 9, 7, 6, M.toplo, O).okvir(x + 25, y - 9, 7, 6, M.toplo, O).okvir(x + 16, y - 10, 6, 12, '#33456e', O);
  }
  for (let i = 0; i < 12; i++) {
    const x = 8 + rnd() * (KRUG - 20);
    const y = brijeg(x) + 5 + rnd() * 3;
    p.r(x, y, 7, 4, O).r(x + 1, y, 5, 3, BIJELA).r(x + 6, y, 2, 2, O);
  }
}

/* ---------- Mini igra "Penali" ---------- */

/** Gol na ekranu: unutarnji rub stativa i prečke te crta na kojoj stoji. */
export const GOL_NA_EKRANU = { lijevo: 82, desno: 238, precka: 44, crta: 112 };

/** Igralište u pola jedan noću, s pogledom od lopte prema golu. */
export function nacrtajStadion(p: Platno): void {
  const rnd = sijac(551);
  const { lijevo, desno, precka, crta } = GOL_NA_EKRANU;
  p.prijelaz(0, 0, 320, 96, ['#2a2c4a', '#33375a', '#434a70', '#586288']);
  // Tribina: troje ljudi, jedan pas i puno kišobrana
  p.r(0, 66, 320, 32, O).r(0, 67, 320, 30, '#3b3f5c');
  for (let y = 72; y < 96; y += 8) p.r(0, y, 320, 1, '#2f3250');
  for (let i = 0; i < 17; i++) {
    const x = 6 + i * 19 + rnd() * 6;
    const y = 70 + Math.floor(rnd() * 3) * 8;
    p.trapez(x + 5, 2, x, 12, y, 5, O).trapez(x + 5, 2, x + 1, 10, y + 1, 3, ['#d8342f', '#2f63c4', '#ffc247', '#8a5bb0', '#1f9a6a'][i % 5]!).r(x + 5, y + 5, 1, 4, O).r(x + 3, y + 6, 5, 3, '#1f2140');
  }
  for (const x of [26, 274]) {
    p.r(x + 9, 44, 4, 44, O).r(x, 34, 22, 14, O);
    for (const [dx, dy] of [[2, 36], [9, 36], [16, 36], [2, 42], [9, 42], [16, 42]] as const) p.r(x + dx, dy, 4, 4, '#fffbe0');
    p.krug(x + 11, 41, 20, '#fff6c91a').krug(x + 11, 41, 30, '#fff6c912');
  }
  p.r(0, 89, 320, 15, O).r(0, 90, 320, 13, BIJELA);
  for (const [x, t] of [[12, 'Kiša: suho'], [256, 'Čaj 1 £']] as const) p.tekst(t, x, 90, '#33456e');
  // Travnjak u prugama
  for (let i = 0; i < 6; i++) p.r(0, 103 + i * 13, 320, 13, i % 2 ? M.trava : '#38904a');
  p.r(0, 103, 320, 1, O);
  for (let i = 0; i < 160; i++) p.r(rnd() * 318, 106 + rnd() * 72, 1 + rnd() * 3, 1, rnd() < 0.5 ? M.travaTamna : M.travaSvijetla);
  p.r(0, crta, 320, 2, BIJELA).trapez(40, 1, 14, 1, crta, 38, BIJELA).trapez(279, 1, 305, 1, crta, 38, BIJELA).r(14, 150, 292, 1, BIJELA).r(156, 166, 9, 3, BIJELA);
  for (const [x, w] of [[30, 34], [262, 40], [186, 28]] as const) p.r(x, 156, w, 4, M.lokva).r(x + 4, 155, w - 8, 6, M.lokva).r(x + 6, 157, w / 3, 1, M.lokvaSjaj);
  // Mreža i okvir gola
  for (let x = lijevo; x <= desno; x += 6) p.r(x, precka, 1, crta - precka, '#aab4d088');
  for (let y = precka; y < crta; y += 6) p.r(lijevo, y, desno - lijevo, 1, '#aab4d088');
  p.r(lijevo - 5, precka - 5, desno - lijevo + 10, 6, O).r(lijevo - 5, precka - 5, 6, crta - precka + 7, O).r(desno - 1, precka - 5, 6, crta - precka + 7, O);
  p.r(lijevo - 4, precka - 4, desno - lijevo + 8, 4, '#ffffff').r(lijevo - 4, precka - 4, 4, crta - precka + 5, '#ffffff').r(desno, precka - 4, 4, crta - precka + 5, '#ffffff');
  p.r(lijevo - 4, precka - 1, desno - lijevo + 8, 1, '#c9d1e4').r(desno + 3, precka, 1, crta - precka + 1, '#c9d1e4');
}

export const DORIS_NA_GOLU = { sirina: 64, visina: 56 };

/** Doris na golu, uvećana: 0 stoji, 1 malo nagnuta udesno, 2 u letu udesno, 3 slavi čajem. */
export function nacrtajDoris(p: Platno, kadar: number): void {
  const { izgled } = likovi.doris as { izgled: Izgled };
  const { gore, koza, kosa } = izgled;
  const rukavica = '#ffc247';
  const lice = (x: number, y: number) => {
    p.krug(x + 9, y - 1, 5, O).krug(x + 9, y - 1, 4, kosa).r(x, y, 19, 17, O).r(x + 1, y + 1, 17, 15, koza).r(x + 1, y + 1, 17, 4, kosa).r(x + 1, y + 5, 2, 5, kosa).r(x + 16, y + 5, 2, 5, kosa);
    for (const dx of [4, 11]) p.r(x + dx, y + 7, 4, 4, '#27407a').r(x + dx + 1, y + 8, 2, 2, '#ffffff').r(x + dx + 1, y + 8, 1, 2, O);
    p.r(x + 7, y + 13, 5, 1, '#7a2338').r(x + 3, y + 12, 2, 1, '#f08a7a').r(x + 14, y + 12, 2, 1, '#f08a7a');
  };
  if (kadar === 2) {
    // Skok: 78 godina, vodoravno
    p.poligon([[2, 40], [30, 26], [36, 38], [8, 52]], () => O).poligon([[4, 41], [29, 28], [34, 37], [9, 50]], (x) => (x < 16 ? '#f0e4cc' : '#33456e'));
    p.r(0, 40, 7, 9, O).r(1, 41, 5, 7, '#33233f').r(24, 18, 22, 21, O).r(25, 19, 20, 19, gore).r(25, 27, 20, 3, BIJELA);
    p.r(42, 26, 12, 7, O).r(43, 27, 11, 5, gore).r(53, 23, 11, 12, O).r(54, 24, 9, 10, rukavica);
    lice(34, 8);
    return;
  }
  const n = kadar === 1 ? 5 : 0;
  for (const x of [22, 34]) p.r(x, 41, 8, 15, O).r(x + 1, 41, 6, 6, koza).r(x + 1, 46, 6, 6, '#f0e4cc').r(x + 1, 52, 6, 3, '#33233f');
  p.r(20, 34, 24, 10, O).r(21, 35, 22, 8, '#33456e').r(19 + n / 2, 19, 26, 18, O).r(20 + n / 2, 20, 24, 16, gore).r(20 + n / 2, 26, 24, 3, BIJELA).tekst('1', 30 + n / 2, 23, O);
  if (kadar === 3) {
    p.r(43, 14, 9, 7, O).r(12, 2, 8, 22, O).r(13, 3, 6, 8, rukavica).r(13, 11, 6, 12, gore).r(44, 15, 7, 5, gore).r(49, 9, 11, 10, O).r(50, 10, 9, 8, BIJELA).r(50, 12, 9, 2, DRES.crvena).r(53, 4, 1, 4, BIJELA).r(56, 5, 1, 3, BIJELA);
  } else {
    p.r(10 + n, 22 - n, 11, 8, O).r(11 + n, 23 - n, 9, 6, gore).r(5 + n, 20 - n, 9, 10, O).r(6 + n, 21 - n, 7, 8, rukavica);
    p.r(43 + n / 2, 22 + n, 11, 8, O).r(44 + n / 2, 23 + n, 9, 6, gore).r(50 + n, 20 + n, 9, 10, O).r(51 + n, 21 + n, 7, 8, rukavica);
  }
  lice(22 + n, 4 + (n ? 1 : 0));
}

/** Lopta: tri kadra se izmjenjuju dok leti. */
export function nacrtajLoptu(p: Platno, kadar: number): void {
  p.krug(5, 5, 5, O).krug(5, 5, 4, '#ffffff').r(3, 8, 5, 1, '#c9d1e4');
  const tocke = [[[4, 4], [1, 6], [8, 2]], [[6, 3], [2, 3], [5, 8]], [[3, 6], [7, 6], [4, 1]]] as const;
  for (const [x, y] of tocke[kadar % 3]!) p.r(x, y, 2, 2, O);
}

/* ---------- Sitni posao: crta na igralištu ---------- */

/** Travnjak odozgo-sa-strane; ponavlja se dok kolica idu. */
export function nacrtajTravnjak(p: Platno): void {
  const rnd = sijac(561);
  p.r(0, 0, 320, 128, M.trava);
  for (let x = 0; x < 320; x += 80) p.r(x, 0, 40, 128, '#38904a');
  for (let i = 0; i < 260; i++) p.r(rnd() * 317, rnd() * 126, 1 + rnd() * 3, 1, rnd() < 0.5 ? M.travaTamna : M.travaSvijetla);
  for (const [x, y, w] of [[40, 18, 30], [190, 104, 40], [264, 30, 22]] as const) p.r(x, y, w, 5, M.lokva).r(x + 3, y - 1, w - 6, 7, M.lokva).r(x + 5, y + 1, w / 3, 1, M.lokvaSjaj);
  p.r(0, 0, 320, 1, O).r(0, 1, 320, 1, M.travaSvijetla);
}

/* ---------- Suvenir ---------- */

export function nacrtajZvizdaljku(p: Platno): void {
  p.r(0, 0, 32, 32, '#7f93b4').r(0, 25, 32, 7, '#58647f').krug(16, 14, 12, '#b4c4de');
  p.linija(24, 9, 29, 3, '#d8342f').linija(25, 9, 30, 3, '#d8342f').krug(23, 10, 3, O).krug(23, 10, 1, '#b4c4de');
  p.r(3, 9, 18, 8, O).r(4, 10, 16, 6, '#d9e0ee').r(4, 10, 16, 1, '#ffffff').krug(18, 17, 8, O).krug(18, 17, 7, '#aab4cc').krug(17, 15, 4, '#d9e0ee').r(8, 9, 5, 4, O).krug(18, 18, 3, O).krug(18, 18, 2, '#ffc247').r(15, 13, 3, 1, '#ffffff');
}
