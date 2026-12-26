import likovi from '../podaci/likovi.json';
import { nacrtajMatu } from './likovi';
import { SIR } from './llanfair';
import { STILOVI } from './odjeca';
import { nacrtajPortret, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Zora na selu: meka zelena pod injem. */
const C = {
  trava: '#7cb86a',
  travaSvijetla: '#a4d488',
  travaTamna: '#579455',
  inje: '#e6f2ea',
  injeSjena: '#bcd6cc',
  daleko: '#a9c4bc',
  sredina: '#8fb796',
  suma: '#5f8a70',
  zemlja: '#8a6248',
  zemljaTamna: '#694838',
  drvo: '#a5764f',
  drvoSvijetlo: '#c9986a',
  drvoTamno: '#7a5238',
  kamenZut: '#dcc394',
  kamenZutTamni: '#b89a6c',
  crvena: '#d8342f',
  toplo: '#ffd76a',
};
const ZAVOJ = { bijela: '#fffaf0', sjena: '#d5d0e0' };

const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Krajolik ---------- */

/** Blagi brežuljci u jutarnjoj izmaglici i zvonik sela. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const dalje = Math.round(84 + 7 * val(x, 1, 0.4) + 3 * val(x, 4));
    p.r(x, dalje, 1, 180 - dalje, C.daleko).r(x, dalje, 1, 1, C.inje);
    const blize = Math.round(99 + 5 * val(x, 2, 2) + 2 * val(x, 6));
    p.r(x, blize, 1, 180 - blize, C.sredina).r(x, blize, 1, 1, C.inje);
    if (x % 5 === 0) p.krug(x, blize + 9 + (x % 3), 2, C.suma);
  }
  for (const x of [120, 120 + KRUG]) {
    p.r(x, 72, 10, 32, '#8a9a9c').trapez(x + 5, 1, x - 1, 12, 54, 18, '#73858c').r(x + 3, 78, 4, 6, C.toplo).r(x + 10, 88, 22, 16, '#8a9a9c').trapez(x + 14, 16, x + 9, 25, 81, 7, '#73858c');
  }
}

/** Brijeg: strm, zelen i prazan. Prazan je s razlogom. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(701);
  const vrh = (x: number) => {
    const u = (x - 400) / 230;
    return Math.round(124 - 98 * Math.exp(-u * u * 1.9) + 2 * Math.sin(x / 13));
  };
  for (let x = 0; x < sirina; x++) {
    const y = vrh(x);
    p.r(x, y, 1, 180 - y, C.trava).r(x, y, 1, 3, C.inje);
    for (let k = y + 6 + ((x * 7) % 11); k < 150; k += 13) p.r(x, k, 2, 1, (x + k) % 3 ? C.travaTamna : C.travaSvijetla);
    if ((x * 3) % 17 < 3) p.r(x, y + 3 + ((x * 5) % 24), 3, 1, C.inje);
  }
  // Staza za sir ide ravno dolje, bez zavoja i bez pameti
  for (let i = 0; i < 116; i++) {
    const x = 430 + i * 1.75;
    const y = vrh(Math.round(x)) + 2;
    p.r(x, y, 14, 3, i % 9 < 5 ? C.travaSvijetla : '#c6e6a4');
    if (i % 16 === 0) {
      p.r(x - 2, y - 12, 2, 14, O).r(x - 1, y - 11, 1, 12, BIJELA).poligon([[x, y - 12], [x + 8, y - 9], [x, y - 6]], () => (i % 32 ? C.crvena : '#2f63c4'));
    }
  }
  // Ograde i stabla po rubovima
  for (let x = 6; x < sirina; x += 13 + rnd() * 16) {
    if (x > 300 && x < 660) continue;
    const y = vrh(Math.round(x));
    p.r(x, y - 12, 2, 14, C.drvoTamno).krug(x + 1, y - 15, 6, C.suma).krug(x - 3, y - 12, 4, C.suma).r(x - 3, y - 20, 6, 1, C.inje).r(x - 6, y - 15, 3, 1, C.inje);
  }
  for (let x = 0; x < sirina; x += 9) if (x < 290 || x > 670) p.r(x, vrh(x) + 14, 2, 9, C.drvoTamno).r(x, vrh(x) + 17, 9, 1, C.drvo).r(x, vrh(x) + 14, 2, 1, C.inje);
}

/** Smrznuta trava i seoski put; po rubu se vidi gdje su svi stali. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(702);
  for (let x = 0; x < sirina; x += 5) p.krug(x, 141 - rnd() * 2, 3 + rnd() * 2, O);
  for (let x = 0; x < sirina; x += 5) p.krug(x, 142 - rnd() * 2, 3 + rnd() * 2, C.travaTamna);
  p.r(0, 142, sirina, 15, C.trava);
  for (let i = 0; i < sirina / 3; i++) p.r(rnd() * sirina, 141 + rnd() * 14, 1, 2, rnd() < 0.5 ? C.travaTamna : C.travaSvijetla);
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 141 + rnd() * 14, 3 + rnd() * 8, 1, rnd() < 0.7 ? C.inje : C.injeSjena);
  p.r(0, 156, sirina, 1, C.travaTamna).r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, C.zemlja).r(0, 158, sirina, 2, C.zemljaTamna);
  for (let i = 0; i < sirina / 3; i++) p.r(rnd() * sirina, 161 + rnd() * 17, 1 + rnd() * 4, 1, rnd() < 0.7 ? C.zemljaTamna : '#a27a5c');
  for (let i = 0; i < sirina / 34; i++) p.r(rnd() * sirina, 163 + rnd() * 13, 6 + rnd() * 10, 1, C.injeSjena);
}

/* ---------- Predmeti ---------- */

/** Farma od žutog kamena, sa slamnatim krovom koji je i sam zimski trening. */
export function nacrtajFarmu(p: Platno): void {
  p.okvir(80, 2, 12, 22, C.kamenZut, O).r(80, 1, 12, 2, C.inje).krug(88, -2, 3, '#d8dfea88');
  p.poligon([[0, 42], [16, 12], [98, 12], [114, 42]], () => O).poligon([[3, 41], [17, 14], [97, 14], [111, 41]], (x, y) => ((x * 3 + y * 7) % 11 < 4 ? '#a8854a' : '#c9a45c'));
  p.r(17, 13, 80, 3, C.inje).r(5, 39, 104, 2, '#a8854a');
  p.r(6, 41, 102, 43, O).r(7, 42, 100, 41, C.kamenZut);
  const rnd = sijac(711);
  for (let i = 0; i < 80; i++) p.r(7 + rnd() * 92, 43 + rnd() * 38, 5 + rnd() * 3, 1, rnd() < 0.5 ? C.kamenZutTamni : '#efdcb4');
  for (const x of [14, 78]) p.okvir(x, 50, 20, 16, '#5f7396', O).r(x + 9, 51, 2, 14, BIJELA).r(x + 1, 57, 18, 1, BIJELA).r(x - 1, 66, 22, 3, O).r(x, 67, 20, 1, C.inje);
  p.okvir(46, 48, 20, 36, C.travaTamna, O).r(47, 65, 18, 1, O).r(61, 69, 1, 3, C.toplo).krug(56, 56, 4, C.suma).krug(56, 56, 2, C.travaTamna).r(55, 59, 3, 2, C.crvena);
}

export function nacrtajSvjetlaFarme(p: Platno): void {
  for (const x of [15, 79]) p.r(x, 51, 8, 14, '#ffe27acc').r(x + 11, 51, 8, 14, '#ffe27acc');
}

/** Zastavice na špagi, 112x26. */
export function nacrtajZastavice(p: Platno): void {
  const boje = [C.crvena, '#ffc247', '#2f63c4', BIJELA, '#1f9a6a'];
  for (const x of [0, 109]) p.r(x, 0, 3, 74, O).r(x, 1, 1, 72, C.drvoSvijetlo);
  for (let i = 0; i < 12; i++) {
    const x = 3 + i * 9;
    const y = 3 + Math.round(9 * Math.sin(((i + 0.5) / 12) * Math.PI));
    p.r(x, y, 9, 1, O).poligon([[x + 1, y + 1], [x + 8, y + 1], [x + 4, y + 9]], () => O).poligon([[x + 2, y + 1], [x + 7, y + 1], [x + 4, y + 7]], () => boje[i % 5]!);
  }
}

/** Polica s nagradama. Prva nagrada: sir. Druga nagrada: gledanje sira. */
export function nacrtajSireve(p: Platno): void {
  p.r(0, 22, 58, 4, O).r(1, 23, 56, 2, C.drvoSvijetlo).r(4, 26, 4, 14, O).r(50, 26, 4, 14, O).r(5, 26, 2, 13, C.drvo).r(51, 26, 2, 13, C.drvo);
  for (const [x, y, r] of [[11, 13, 9], [30, 11, 11], [48, 14, 8]] as const) p.krug(x, y, r, O).krug(x, y, r - 1, SIR.kora).krug(x, y, r - 3, SIR.svijetli).krug(x - 2, y - 1, 1, SIR.rupa).krug(x + 3, y + 2, 1, SIR.rupa);
  p.r(27, 1, 7, 5, C.crvena).r(29, 6, 2, 6, C.crvena).tekst('1', 29, -2, BIJELA);
}

export function nacrtajTost(p: Platno): void {
  p.r(4, 14, 3, 40, O).r(57, 14, 3, 40, O).okvir(2, 33, 60, 21, C.drvo, O).r(0, 30, 64, 4, O).r(1, 31, 62, 2, C.drvoSvijetlo);
  for (let i = 0; i < 8; i++) p.r(i * 8, 11, 8, 8, i % 2 ? BIJELA : '#ffc247').r(1 + i * 8, 19, 6, 2, i % 2 ? BIJELA : '#ffc247');
  p.r(0, 9, 64, 2, C.inje).okvir(9, 0, 46, 12, OSNOVNE.ploca, O).tekst('Tost', 24, -1, '#ffe27a');
  // Sir na tostu teče nizbrdo, iz navike
  for (const x of [8, 24]) p.r(x, 24, 13, 6, O).r(x + 1, 25, 11, 4, '#d98a5b').r(x + 1, 24, 11, 2, SIR.svijetli).r(x + 3, 26, 2, 3, SIR.svijetli).r(x + 9, 26, 2, 5, SIR.svijetli);
  p.r(43, 19, 13, 11, O).r(44, 20, 11, 9, '#7a4a8a').r(47, 15, 1, 4, BIJELA).r(51, 16, 1, 3, BIJELA).tekst('2', 29, 37, BIJELA);
}

/** Klupa na kojoj Tom prima čestitke. Štake su nove, i njih je dobio kao nagradu. */
export function nacrtajKlupu(p: Platno): void {
  p.r(0, 8, 46, 4, O).r(1, 9, 44, 2, C.drvoSvijetlo).r(0, 0, 46, 5, O).r(1, 1, 44, 3, C.drvo).r(1, 0, 44, 1, C.inje).r(5, 12, 4, 10, O).r(37, 12, 4, 10, O).r(5, 5, 3, 3, O).r(38, 5, 3, 3, O);
  p.linija(50, 1, 54, 22, O).linija(51, 1, 55, 22, C.drvoSvijetlo).linija(56, 1, 58, 22, O).linija(57, 1, 59, 22, C.drvoSvijetlo).r(48, 0, 6, 2, O).r(54, 0, 6, 2, O);
}

/** Colinov šator prve pomoći, s ležaljkom i novinama. */
export function nacrtajSator(p: Platno): void {
  p.poligon([[0, 58], [14, 14], [74, 14], [88, 58]], () => O).poligon([[3, 57], [16, 16], [73, 16], [85, 57]], (x) => (x < 26 ? '#ffffff' : '#dfe4ee'));
  p.poligon([[30, 57], [40, 24], [50, 57]], () => '#4a4660').r(15, 14, 58, 2, C.inje);
  p.r(56, 24, 14, 14, O).r(57, 25, 12, 12, BIJELA).r(61, 26, 4, 10, C.crvena).r(58, 29, 10, 4, C.crvena).r(44, 0, 1, 15, O).poligon([[45, 0], [56, 4], [45, 8]], () => C.crvena);
}

/** Košara punih zavoja. Colin ih mota da ne zaspi. */
export function nacrtajKosaru(p: Platno): void {
  p.r(1, 10, 28, 14, O).r(2, 11, 26, 12, C.drvoSvijetlo);
  for (let y = 13; y < 23; y += 3) for (let x = 2 + (y % 2) * 3; x < 27; x += 6) p.r(x, y, 3, 1, C.drvo);
  for (const [x, y] of [[7, 7], [15, 5], [23, 7]] as const) p.krug(x, y, 5, O).krug(x, y, 4, ZAVOJ.bijela).krug(x, y, 2, ZAVOJ.sjena).krug(x, y, 1, ZAVOJ.bijela);
}

/** Neposječena staza: u ovoj su travi zimus izgubili dva suca. */
export function nacrtajVisokuTravu(p: Platno): void {
  const rnd = sijac(712);
  for (let i = 0; i < 74; i++) {
    const x = rnd() * 74;
    const h = 14 + rnd() * 22;
    p.linija(x, 40, x + rnd() * 8 - 4, 40 - h, i % 3 ? C.travaTamna : C.travaSvijetla);
    if (i % 5 === 0) p.r(x - 1, 40 - h, 2, 2, C.inje);
  }
  // Sučeva kapa
  p.r(32, 10, 11, 5, O).r(33, 11, 9, 3, '#33334f').r(41, 13, 5, 2, O);
}

/** Startni luk na vrhu puta. Slovo "S" je palo i otkotrljalo se. */
export function nacrtajStart(p: Platno): void {
  for (const x of [2, 66]) p.r(x, 6, 6, 54, O).r(x + 1, 7, 4, 52, C.drvoSvijetlo).r(x + 1, 7, 1, 52, C.drvo);
  p.okvir(0, 0, 74, 16, C.crvena, O).tekst('START', 24, 1, BIJELA).r(0, 0, 74, 1, C.inje);
  for (let x = 2; x < 72; x += 6) p.r(x, 16, 3, 3, O).r(x + 3, 19, 3, 3, O).r(x + 3, 16, 3, 3, BIJELA).r(x, 19, 3, 3, BIJELA);
}

/* ---------- Kombi pun zavoja ---------- */

export const KOMBI_ZAVOJI = { sirina: 108, visina: 56 };

export function nacrtajKombi(p: Platno, vozi: boolean): void {
  p.r(3, 6, 78, 44, O).r(1, 9, 82, 40, O).r(4, 7, 76, 41, BIJELA).r(2, 10, 80, 37, BIJELA);
  p.poligon([[80, 9], [90, 10], [99, 26], [107, 29], [107, 47], [80, 47]], () => O).poligon([[80, 10], [89, 11], [98, 27], [106, 30], [106, 46], [80, 46]], () => BIJELA);
  p.r(2, 36, 104, 5, C.crvena).r(2, 45, 104, 3, '#c9d1e4').okvir(36, 0, 14, 7, '#6fa8e8', O).r(38, 2, 4, 2, BIJELA);
  // Kroz stražnji prozor vire zavoji i, u vožnji, Mate
  p.r(7, 12, 48, 21, O);
  if (vozi) {
    p.izbrisi(8, 13, 46, 19);
    for (const [x, y] of [[11, 28], [19, 30], [46, 29], [50, 23]] as const) p.krug(x, y, 4, O).krug(x, y, 3, ZAVOJ.bijela).krug(x, y, 1, ZAVOJ.sjena);
  } else {
    p.r(8, 13, 46, 19, '#4a4660');
    for (const [x, y] of [[12, 27], [20, 28], [28, 27], [36, 28], [44, 27], [50, 28], [16, 20], [24, 21], [32, 20], [40, 21], [48, 20]] as const) p.krug(x, y, 4, O).krug(x, y, 3, ZAVOJ.bijela).krug(x, y, 1, ZAVOJ.sjena);
  }
  p.r(68, 11, 23, 17, O);
  if (vozi) for (let y = 12; y < 27; y++) p.izbrisi(69, y, Math.round(19 + (y - 12) * 0.2), 1);
  else p.r(69, 12, 20, 15, '#a9d8e6').linija(74, 24, 81, 15, '#e9fbff');
  p.r(58, 16, 8, 8, C.crvena).r(60, 14, 4, 12, C.crvena);
  p.r(103, 32, 4, 5, '#ffe58a').r(1, 32, 3, 6, '#e8392f').r(98, 44, 10, 4, '#8794ad').r(0, 44, 8, 4, '#8794ad');
  for (const x of [20, 86]) p.krug(x, 48, 7, O).krug(x, 48, 4, '#d9cfe0').krug(x, 48, 1, O);
}

/** Mate za svaki slučaj. @param koliko 1 do pojasa, 2 cijeli. */
export function nacrtajUmotanogMatu(p: Platno, kadar: number, koliko: 1 | 2): void {
  const { boje = {}, uzorak = (_x: number, _y: number, z: string) => z } = STILOVI.obicna!;
  const omotaj = (x: number, y: number, znak: string) => {
    if ('bBkK'.includes(znak)) return uzorak(x, y, znak);
    const granica = koliko === 2 ? 3 : 10;
    // Oči ostanu slobodne, da vidi što ga je snašlo.
    if (y < granica || (y >= 5 && y <= 7 && x >= 8)) return uzorak(x, y, znak);
    return (y + (x > 8 ? 1 : 0)) % 3 === 0 ? '9' : '8';
  };
  const umotano = { ...boje, 8: ZAVOJ.bijela, 9: ZAVOJ.sjena, e: ZAVOJ.bijela, E: ZAVOJ.sjena, ...(koliko === 2 && { m: ZAVOJ.bijela, M: ZAVOJ.sjena }) };
  nacrtajMatu(p, kadar, { boje: umotano, uzorak: omotaj });
  if (koliko === 2) p.r(2, 12, 1, 7, O).r(1, 13, 1, 6, ZAVOJ.bijela);
}

/** Portret mumije: vide se oči i sumnja. */
export function nacrtajPortretMumije(p: Platno): void {
  nacrtajPortret(p, { ...(likovi.mate.izgled as Izgled), gore: ZAVOJ.bijela, pozadina: '#c9b8e8' }, 0);
  for (let y = 3; y < 32; y++) {
    if (y >= 11 && y <= 16) continue;
    const pola = y < 25 ? 9 : 13;
    p.r(16 - pola, y, pola * 2, 1, y % 4 === 0 ? ZAVOJ.sjena : ZAVOJ.bijela);
  }
  p.r(7, 10, 18, 1, O).r(7, 17, 18, 1, O).r(24, 20, 6, 3, O).r(24, 21, 6, 1, ZAVOJ.bijela).r(13, 1, 4, 3, '#5e3423').r(18, 2, 3, 2, '#5e3423');
}

/* ---------- Mini igra "Kolut sira" ---------- */

/** Brijeg na ekranu: koliko pada po pikselu i gdje mu je vrh uz lijevi rub. */
export const PADINA = { nagib: 0.26, vrh: 88 };
export const tloPadine = (x: number) => Math.round(PADINA.vrh + x * PADINA.nagib);

/** Padina miruje na ekranu, a busenje i inje preko nje nosi igra. */
export function nacrtajPadinu(p: Platno): void {
  for (let x = 0; x < 320; x++) {
    const y = tloPadine(x);
    p.r(x, y - 1, 1, 1, O).r(x, y, 1, 3, C.inje).r(x, y + 3, 1, 180 - y, C.trava).r(x, y + 3, 1, 1, C.injeSjena);
  }
}

/** Busen (0), mrlja inja (1) i cvijet koji je pogriješio mjesec (2). */
export function nacrtajBusen(p: Platno, kadar: number): void {
  if (kadar === 0) p.linija(4, 7, 1, 1, C.travaTamna).linija(5, 7, 5, 0, C.travaTamna).linija(6, 7, 9, 2, C.travaTamna).r(5, 0, 1, 2, C.travaSvijetla);
  else if (kadar === 1) p.r(1, 4, 13, 1, C.inje).r(3, 5, 7, 1, C.injeSjena);
  else p.r(5, 3, 1, 5, C.travaTamna).r(4, 1, 3, 3, BIJELA).r(5, 2, 1, 1, '#ffc247');
}

/** Zapreke: krtičnjak, bala i ograda. Kod krtičnjaka kadar 1 pokazuje krticu. */
export function nacrtajKrticnjak(p: Platno, kadar: number): void {
  p.krug(11, 17, 9, O).krug(11, 17, 8, C.zemlja).izbrisi(0, 21, 24, 8).r(1, 20, 21, 1, O).r(6, 13, 3, 1, '#a27a5c').r(12, 16, 3, 1, C.zemljaTamna).r(5, 17, 2, 1, C.zemljaTamna);
  if (!kadar) return;
  p.r(7, 2, 9, 9, O).r(8, 3, 7, 8, '#4a4058').r(9, 5, 1, 1, BIJELA).r(13, 5, 1, 1, BIJELA).r(10, 7, 3, 2, '#f08a9a').r(5, 8, 3, 3, O).r(15, 8, 3, 3, O).r(6, 9, 1, 1, '#f3b98a').r(16, 9, 1, 1, '#f3b98a');
}

export function nacrtajBalu(p: Platno): void {
  p.r(1, 3, 24, 18, O).r(2, 4, 22, 16, '#e0b45a').r(2, 4, 22, 3, C.inje).r(2, 9, 22, 1, '#b98a3a').r(2, 14, 22, 1, '#b98a3a').r(8, 4, 1, 16, C.crvena).r(17, 4, 1, 16, C.crvena);
  for (const [x, y] of [[4, 11], [12, 12], [20, 11], [5, 17], [13, 16], [21, 17]] as const) p.r(x, y, 2, 1, '#f8dc8c');
}

/** Ograda na dva stupa: prolazi se samo ispod donje daske. */
export function nacrtajOgradu(p: Platno): void {
  for (const x of [2, 20]) p.r(x, 0, 4, 40, O).r(x + 1, 1, 2, 38, C.drvoSvijetlo).r(x, 0, 4, 1, C.inje);
  for (const y of [1, 9, 17]) p.r(0, y, 26, 5, O).r(1, y + 1, 24, 3, C.drvo).r(1, y, 24, 1, C.inje);
}

/** Kolut sira koji bježi: četiri kadra okretanja. */
export function nacrtajKolut(p: Platno, kadar: number): void {
  p.krug(12, 12, 12, O).krug(12, 12, 11, SIR.kora).krug(12, 12, 8, SIR.svijetli);
  const kut = (kadar * Math.PI) / 8;
  for (const [r, k] of [[5, 0], [4, 2.1], [6, 4]] as const) p.krug(Math.round(12 + Math.cos(kut * 4 + k) * r), Math.round(12 + Math.sin(kut * 4 + k) * r), 1, SIR.rupa);
  for (let i = 0; i < 4; i++) p.r(Math.round(12 + Math.cos(kut + (i * Math.PI) / 2) * 9), Math.round(12 + Math.sin(kut + (i * Math.PI) / 2) * 9), 2, 2, C.crvena);
}

/** Mate u kolutu, sklupčan: četiri kadra. */
export function nacrtajMatinKolut(p: Platno, kadar: number): void {
  p.krug(8, 8, 8, O).krug(8, 8, 7, '#f0a030');
  // Dijelovi Mate kruže: kosa, lice, hlače i ruksak
  const dijelovi = [['#5e3423', 5], ['#f6bf8f', 4], ['#3f6cb8', 5], ['#3f9a72', 5]] as const;
  dijelovi.forEach(([boja, r], i) => {
    const kut = (i + kadar) * (Math.PI / 2);
    p.krug(Math.round(8 + Math.cos(kut) * r), Math.round(8 + Math.sin(kut) * r), 2, boja);
  });
  p.r(7, 7, 3, 3, '#c06f25');
}

/* ---------- Sitni posao: motanje zavoja ---------- */

/** Stol s ravnalom na kojem se zavoj mota; oznake crta igra. */
export function nacrtajStolZavoja(p: Platno): void {
  p.r(0, 0, 320, 84, O).r(0, 1, 320, 83, C.drvoSvijetlo).r(0, 1, 320, 3, '#e8c49a');
  for (let y = 16; y < 84; y += 14) p.r(0, y, 320, 1, C.drvo);
  p.r(38, 20, 264, 34, O).r(39, 21, 262, 32, '#8fbce8').r(39, 21, 262, 2, '#c4def4');
  for (let x = 60; x < 296; x += 12) p.r(x, 47, 1, (x - 60) % 60 === 0 ? 6 : 3, '#33456e');
}

/** Smotak s kojeg ide zavoj, dva kadra. */
export function nacrtajSmotak(p: Platno, kadar: number): void {
  p.krug(13, 13, 13, O).krug(13, 13, 12, ZAVOJ.bijela).krug(13, 13, 9, ZAVOJ.sjena).krug(13, 13, 8, ZAVOJ.bijela).krug(13, 13, 5, ZAVOJ.sjena).krug(13, 13, 4, ZAVOJ.bijela).krug(13, 13, 1, C.crvena);
  if (kadar) p.r(13, 4, 1, 5, ZAVOJ.sjena).r(4, 13, 5, 1, ZAVOJ.sjena);
  else p.linija(6, 6, 9, 9, ZAVOJ.sjena).linija(20, 6, 17, 9, ZAVOJ.sjena);
}

/* ---------- Suvenir ---------- */

export function nacrtajDrveniSir(p: Platno): void {
  p.r(0, 0, 32, 32, '#a4d488').r(0, 25, 32, 7, C.travaTamna).krug(16, 14, 12, '#d4f0c0');
  p.krug(16, 15, 11, O).krug(16, 15, 10, C.drvo).krug(16, 15, 8, C.drvoSvijetlo).krug(16, 15, 6, '#dcae7c').krug(16, 15, 4, C.drvoSvijetlo).krug(16, 15, 2, C.drvo);
  p.r(5, 14, 22, 3, C.crvena).r(5, 14, 22, 1, '#ff7a62').r(14, 12, 5, 7, O).r(15, 13, 3, 5, '#ffc247').r(9, 7, 4, 1, '#f0cfa4');
}
