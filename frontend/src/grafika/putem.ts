import { OSNOVNE, USPUT as S } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;

/** Širina krajolika koji se ponavlja; svi valovi u njemu stanu cijeli broj puta. */
export const KRUG = 480;

function asfalt(p: Platno, y: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(0, y, KRUG, h, S.asfalt).r(0, y, KRUG, 1, O).r(0, y + 1, KRUG, 1, S.asfaltTamni);
  for (let i = 0; i < (KRUG * h) / 90; i++) {
    p.r(rnd() * (KRUG - 3), y + 2 + rnd() * (h - 3), 1 + rnd() * 2, 1, rnd() < 0.5 ? S.asfaltTamni : S.asfaltSvijetli);
  }
}

function travnjak(p: Platno, y: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(0, y, KRUG, h, S.trava).r(0, y, KRUG, 1, S.travaSvijetla);
  for (let i = 0; i < KRUG / 3; i++) {
    p.r(rnd() * KRUG, y + rnd() * (h - 2), 1, 2, rnd() < 0.5 ? S.travaTamna : S.travaSvijetla);
    if (i % 13 === 0) p.r(rnd() * (KRUG - 2), y + 1 + rnd() * (h - 3), 2, 2, i % 2 ? '#fff1d0' : '#e8392f');
  }
}

/** Obična cesta za scenu vožnje. */
export function nacrtajCestu(p: Platno): void {
  travnjak(p, 139, 9, 23);
  asfalt(p, 148, 32, 29);
  for (let x = 6; x < KRUG; x += 40) p.r(x, 173, 20, 2, '#f3e4d3');
}

export function nacrtajPuza(p: Platno, kadar: number): void {
  const d = kadar ? 1 : 0;
  p.r(1 - d, 9, 16 + d, 3, O).r(2 - d, 9, 15, 2, '#ffd98c').r(13, 4, 4, 7, O).r(14, 5, 2, 5, '#ffd98c');
  p.r(13, 1, 1, 4, O).r(16, 1, 1, 4, O).r(15, 6, 1, 1, O);
  p.krug(7, 5, 5, O).krug(7, 5, 4, '#c9669f').krug(7, 5, 2, '#8a3f7a').krug(7, 5, 1, '#ffb3d0');
}

/* ---------- Ono što se vidi u više mjesta ---------- */

export function nacrtajOblak(p: Platno, broj: number): void {
  const grude: [number, number, number][][] = [
    [[12, 13, 6], [22, 9, 8], [33, 12, 6], [42, 14, 4]],
    [[8, 13, 4], [16, 11, 6], [26, 13, 5]],
  ];
  const oblik = grude[broj]!;
  for (const [x, y, r] of oblik) p.krug(x, y, r, S.oblakSjena);
  for (const [x, y, r] of oblik) p.krug(x, y - 1, r - 1, S.oblak);
  const zadnji = oblik.at(-1)!;
  const lijevo = oblik[0]![0] - oblik[0]![2];
  p.r(lijevo, 16, zadnji[0] + zadnji[2] - lijevo, 2, S.oblakSjena);
}

/** Odsjaj u travi iznad skrivenog suvenira. */
export function nacrtajSjaj(p: Platno, broj: number): void {
  const krak = [0, 1, 3][broj]!;
  if (broj === 0) return;
  p.r(4 - krak, 4, krak * 2 + 1, 1, '#fff6c9').r(4, 4 - krak, 1, krak * 2 + 1, '#fff6c9').r(4, 4, 1, 1, '#ffffff');
}

export function nacrtajKlupu(p: Platno): void {
  p.okvir(0, 0, 30, 5, '#d98a5b', O).okvir(0, 7, 30, 4, '#d98a5b', O);
  p.r(3, 4, 2, 12, O).r(25, 4, 2, 12, O);
}

export function nacrtajGaleba(p: Platno, kadar: number): void {
  p.r(4, 6, 13, 6, O).r(5, 7, 11, 4, '#ffffff').r(15, 4, 6, 6, O).r(16, 5, 4, 4, '#ffffff').r(20, 7, 4, 2, '#ffb63d').r(18, 6, 1, 1, O).r(1, 8, 4, 2, '#b9c4d4');
  if (kadar) p.r(6, 0, 7, 8, O).r(7, 1, 5, 7, '#b9c4d4').r(7, 1, 2, 2, O);
  else p.r(6, 9, 8, 7, O).r(7, 9, 6, 6, '#b9c4d4').r(7, 13, 2, 2, O);
}
