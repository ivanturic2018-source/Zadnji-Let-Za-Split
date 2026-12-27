import likovi from '../podaci/likovi.json';
import { nacrtajJozu, nacrtajKulen, nacrtajMatu } from './likovi';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';
import { nacrtajKrpu, nacrtajOkvirSpage, nacrtajPrvaka, nacrtajZnakMokro } from './terminal';

const O = OSNOVNE.obrub;
const DRVO = { srednje: '#a5623f', svijetlo: '#d98a5a', tamno: '#7d432f', dubina: '#4a2a2a' };

/** Police za suvenir iz svakog mjesta i jedan tajni, svaki 32x32. Šire su od ekrana, pa klize. */
export const POLICA = { prva: 4, korak: 35, y: 82, velicina: 32, mjesta: 14, sirina: 494, visina: 43 };
/** Šest uokvirenih slika na zidu iznad vitrine. */
export const OKVIR = { prvi: 7, korak: 52, y: 28, sirina: 46, visina: 36 };

/** Mamin dnevni boravak: tapeta, vitrina s miljeima i ploča na kojoj piše što je što. */
export function nacrtajSobu(p: Platno): void {
  p.r(0, 0, 320, 68, '#ecd3a8');
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 10, 68, '#e2c290');
  for (let i = 0; i < 16; i++) {
    for (let y = i % 2 ? 22 : 30; y < 66; y += 16) {
      const x = i * 20 + 15;
      // Lijevo iznad slika stoji natpis.
      if (y < 28 && x < 96) continue;
      p.r(x - 1, y, 3, 1, '#c4705a').r(x, y - 1, 1, 3, '#c4705a').r(x, y, 1, 1, '#ffe9b0').r(x + 1, y + 2, 1, 2, '#7a9a5a');
    }
  }

  p.r(0, 66, 320, 58, O).r(0, 67, 320, 13, DRVO.srednje).r(0, 67, 320, 1, DRVO.svijetlo).r(0, 78, 320, 2, DRVO.tamno);
  p.r(0, 80, 320, 37, DRVO.tamno).r(0, 117, 320, 6, DRVO.srednje).r(0, 117, 320, 1, DRVO.svijetlo);

  p.r(0, 124, 320, 56, O).r(1, 125, 318, 54, OSNOVNE.ploca).r(1, 125, 318, 1, OSNOVNE.plocaSvijetla);
}

/** Pretinci vitrine u jednom redu. */
export function nacrtajPolicu(p: Platno): void {
  const { sirina, visina, mjesta, prva, korak } = POLICA;
  p.r(0, 0, sirina, visina - 7, DRVO.tamno).r(0, visina - 7, sirina, 6, DRVO.srednje).r(0, visina - 7, sirina, 1, DRVO.svijetlo);
  for (let i = 0; i < mjesta; i++) {
    const x = prva + i * korak;
    p.r(x - 1, 0, 34, 36, O).r(x, 1, 32, 34, DRVO.dubina);
    // Milje: ispod svega što vrijedi mora biti milje
    for (let k = 0; k < 4; k++) p.krug(x + 4 + k * 8, 36, 3, '#fffaf0').krug(x + 4 + k * 8, 37, 1, '#d9cbd6');
    p.r(x, 33, 32, 3, '#fffaf0');
  }
}

/** Prazno mjesto na polici, s paučinom u kutu. */
export function nacrtajPraznuPolicu(p: Platno): void {
  p.r(0, 0, 32, 32, DRVO.dubina).r(0, 0, 32, 3, '#3a2024');
  p.linija(0, 9, 9, 0, '#7d5a5a').linija(0, 5, 5, 0, '#7d5a5a').linija(0, 0, 7, 7, '#7d5a5a');
  p.tekst('?', 14, 11, '#b98a72');
}

/* ---------- Slike završetaka, 40x30 ---------- */

const kata = likovi.kata.izgled as Izgled;

/** Vatromet iznad Rive i jedan jedini stol. */
function ponoc(p: Platno): void {
  p.r(0, 0, 40, 30, '#2a2a6a').r(0, 14, 40, 9, '#3b3a78').r(0, 22, 40, 8, '#f0d6a0').r(0, 22, 40, 1, O).r(0, 28, 40, 2, '#2f8fd0');
  for (const [x, y, boja] of [[9, 7, '#ffc247'], [30, 6, '#ff9ab0'], [20, 4, '#8fe0dc']] as const) for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, -3], [-3, 3], [3, 3]] as const) p.r(x + dx, y + dy, 1, 1, boja).r(x + dx / 2, y + dy / 2, 1, 1, '#ffffff');
  for (let x = 1; x < 40; x += 4) if (x < 11 || x > 27) p.r(x, 15, 3, 7, O).r(x, 15, 2, 2, x % 3 ? '#f0c39a' : '#8a5a44').r(x, 17, 2, 4, ['#c2352f', '#3f7fc4', '#5fae6a'][x % 3]!);
  p.r(12, 21, 16, 7, O).r(13, 22, 14, 5, '#fffaf0');
  p.pomaknuto(14, 15, nacrtajKulen);
  p.r(13, 12, 14, 1, '#ffffffaa').r(12, 13, 1, 8, '#ffffffaa').r(27, 13, 1, 8, '#ffffffaa');
}

/** Prvak pod staklenim zvonom i dvije vilice koje čekaju. */
function podZvonom(p: Platno): void {
  p.r(0, 0, 40, 30, '#d9a86a').r(0, 21, 40, 9, '#fffaf0').r(0, 21, 40, 1, O);
  for (let x = 2; x < 40; x += 6) p.r(x, 26, 3, 2, '#d02f35');
  p.pomaknuto(4, 4, (q) => nacrtajPrvaka(q, 0));
  p.r(4, 20, 32, 2, '#7a4327').krug(20, 2, 1, '#ffc93f').r(9, 3, 22, 1, '#ffffff').r(6, 5, 1, 15, '#ffffff').r(33, 5, 1, 15, '#ffffff').linija(9, 3, 6, 6, '#ffffff').linija(30, 3, 33, 6, '#ffffff');
}

function zagrljaj(p: Platno): void {
  p.r(0, 0, 40, 30, '#ffdbe0').r(0, 23, 40, 7, '#f0a8b8');
  p.pomaknuto(5, 5, (q) => nacrtajMatu(q, 0));
  p.zrcaljeno(16, 5, 16, (q) => nacrtajOsobu(q, kata, 0));
  p.mapa(['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], { r: '#e8392f' }, 16, 0);
}

function dvijeSpage(p: Platno): void {
  p.r(0, 0, 40, 30, '#cf9c5c');
  for (let x = 0; x < 40; x += 8) p.r(x, 0, 4, 30, '#d9a86a');
  // Okvir u okviru: zbirka se već zaokružuje.
  for (const [x, i] of [[-9, 0], [18, 1]] as const) p.isjeceno(0, 0, 40, 30, (q) => q.pomaknuto(x, 3, (o) => nacrtajOkvirSpage(o, i)));
}

/** Stolnjak na aerodromu, svijeća i prozor bez aviona. */
function izlaz99(p: Platno): void {
  p.r(0, 0, 40, 30, '#343087').r(0, 13, 40, 8, '#8fa0d8').r(0, 20, 40, 10, '#ffffff').r(0, 20, 40, 1, O);
  for (const x of [0, 19, 39]) p.r(x, 0, 1, 20, '#c3cede');
  p.r(11, 2, 19, 9, O).r(12, 3, 17, 7, '#ffd23f').tekst('99', 16, 0, O);
  for (let x = 2; x < 40; x += 8) p.r(x, 26, 4, 2, '#d02f35');
  p.r(6, 14, 3, 7, O).r(7, 15, 1, 6, '#fffaf0').r(7, 12, 1, 2, '#ffb63d').pomaknuto(15, 15, nacrtajKulen);
}

function mokriPod(p: Platno): void {
  p.r(0, 0, 40, 30, '#5a7ca4').r(0, 15, 40, 15, '#d5d3e0').r(0, 15, 40, 1, O).r(3, 27, 14, 1, '#ffffff').r(22, 24, 9, 1, '#ffffff');
  p.pomaknuto(0, 5, nacrtajZnakMokro);
  p.pomaknuto(17, -4, nacrtajKrpu);
  p.zrcaljeno(25, 12, 16, (q) => nacrtajJozu(q, 2));
}

function nepoznato(p: Platno): void {
  p.r(0, 0, 40, 30, '#8a6a58').r(0, 0, 40, 2, '#6b4f44').tekst('?', 18, 9, '#ecd3a8');
}

const SLIKE_ZAVRSETAKA: Record<string, (p: Platno) => void> = {
  legenda: ponoc,
  prvak: podZvonom,
  sin: zagrljaj,
  medalja: dvijeSpage,
  badnjak: izlaz99,
  smjena: mokriPod,
  nepoznato,
};
export const IMENA_SLIKA = Object.keys(SLIKE_ZAVRSETAKA);

/** Uokvirena slika završetka; okvir se crta zadnji i pokrije sve što viri. */
export function nacrtajUokvireno(p: Platno, ime: string): void {
  p.pomaknuto(3, 3, SLIKE_ZAVRSETAKA[ime]!);
  const { sirina: w, visina: h } = OKVIR;
  for (const [x, y, sirina, visina] of [[0, 0, w, 3], [0, h - 3, w, 3], [0, 0, 3, h], [w - 3, 0, 3, h]] as const) {
    p.r(x, y, sirina, visina, '#c9973f');
  }
  p.r(1, 1, w - 2, 1, '#ffe08a').r(1, 1, 1, h - 2, '#ffe08a');
  for (const [rub, a, b] of [[0, w, h], [2, w - 4, h - 4]] as const) {
    p.r(rub, rub, a, 1, O).r(rub, rub + b - 1, a, 1, O).r(rub, rub, 1, b, O).r(rub + a - 1, rub, 1, b, O);
  }
}
