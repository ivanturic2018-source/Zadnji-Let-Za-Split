import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);
const TRAVA = ['#3fa864', '#4fb870', '#349458', '#62c47e'];

/** Plava brda u izmaglici i traka mora. */
export function nacrtajDaleko(p: Platno): void {
  for (let x = 0; x < KRUG; x++) {
    const dalje = Math.round(84 + 9 * val(x, 1, 0.5) + 5 * val(x, 3));
    p.r(x, dalje, 1, 180 - dalje, '#9fc4d8');
    const blize = Math.round(100 + 6 * val(x, 2, 2) + 3 * val(x, 5, 1));
    p.r(x, blize, 1, 180 - blize, '#74a8a8');
  }
}

/** Zeleni pašnjaci ograđeni suhozidom, bijele kućice i ovce koje znaju da imaju prednost. */
export function nacrtajSredinu(p: Platno): void {
  const rnd = sijac(261);
  const brijeg = (x: number) => Math.round(117 + 6 * val(x, 2) + 3 * val(x, 3, 1));
  const medja = [0, 58, 96, 160, 214, 262, 330, 384, 440, KRUG];
  for (let x = 0; x < KRUG; x++) {
    const y = brijeg(x);
    const polje = medja.findIndex((m) => m > x);
    p.r(x, y, 1, 180 - y, TRAVA[polje % 4]!).r(x, y, 1, 1, '#8ad89a');
    // Dalja polja su odvojena vodoravnim zidom
    const zid = y + 11 + Math.round(2 * val(x, 4));
    p.r(x, zid, 1, 2, x % 3 ? '#b9b4c4' : '#8f88a4').r(x, zid + 2, 1, 1, '#2c6a48');
  }
  for (const m of medja.slice(1, -1)) {
    for (let i = 0; i < 13; i++) p.r(m + Math.round(i * 0.8), brijeg(m) + i, 2, 1, i % 3 ? '#c6c1cf' : '#8f88a4');
  }
  for (const x of [30, 188, 352]) {
    const y = brijeg(x + 10);
    p.trapez(x + 3, 18, x - 2, 28, y - 17, 9, O).trapez(x + 4, 16, x, 24, y - 16, 7, '#c9a24f').okvir(x, y - 9, 24, 11, '#fffaf0', O);
    p.okvir(x + 10, y - 7, 5, 9, ['#d8342f', '#2f63c4', '#f2b632'][x % 3]!, O).r(x + 4, y - 6, 3, 3, '#6b7a9e').r(x + 18, y - 6, 3, 3, '#6b7a9e').okvir(x + 18, y - 21, 5, 6, '#c6c1cf', O);
  }
  for (let i = 0; i < 17; i++) {
    const x = 8 + rnd() * (KRUG - 20);
    const y = brijeg(x) + 15 + rnd() * 4;
    p.r(x, y, 7, 4, O).r(x + 1, y, 5, 3, '#fffaf0').r(x + 6, y, 2, 2, O).r(x + 1, y + 4, 1, 1, O).r(x + 5, y + 4, 1, 1, O);
  }
}
