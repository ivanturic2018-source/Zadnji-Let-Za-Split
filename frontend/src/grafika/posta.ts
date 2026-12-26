import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const KARTON = { osnovni: '#d98a5b', svijetli: '#f0b98a', tamni: '#a5623f' };
const TRAKA = { guma: '#4a4460', svijetla: '#6b6486', rub: '#c6c1cf' };

/** Tri odredišta: kadar 0 Slavonija (žito), 1 Zagreb (srce), 2 Dalmacija (jedrilica). */
const PODLOGE = ['#ffd84a', '#ffd9e4', '#7fd4ee'];

/** Sličica na paketu, 14x14; razlikuje se i bojom i oblikom. */
export function nacrtajNaljepnicu(p: Platno, kadar: number): void {
  p.okvir(0, 0, 14, 14, PODLOGE[kadar]!, O);
  if (kadar === 0) {
    p.r(6, 5, 2, 7, '#8a5a1c');
    for (const y of [2, 4, 6]) p.r(4, y, 2, 2, '#b8741c').r(8, y, 2, 2, '#b8741c');
    p.r(6, 1, 2, 3, '#b8741c');
  } else if (kadar === 1) {
    p.r(3, 3, 3, 1, '#d8232f').r(8, 3, 3, 1, '#d8232f').r(2, 4, 10, 3, '#d8232f').r(3, 7, 8, 1, '#d8232f').r(4, 8, 6, 1, '#d8232f').r(5, 9, 4, 1, '#d8232f').r(6, 10, 2, 1, '#d8232f').r(4, 4, 1, 1, BIJELA);
  } else {
    p.r(1, 10, 12, 3, '#2f63c4').r(3, 9, 8, 1, O).r(4, 10, 6, 1, '#a5623f').r(7, 2, 1, 7, O);
    p.trapez(8, 1, 8, 4, 3, 5, BIJELA).trapez(6, 1, 4, 3, 3, 5, BIJELA);
  }
}

/** Paketi na traci: kocka, dugi i jedan koji je očito kulen u papiru. */
export function nacrtajPaket(p: Platno, kadar: number): void {
  if (kadar === 2) {
    p.krug(6, 11, 6, O).krug(21, 11, 6, O).r(6, 5, 16, 13, O).krug(6, 11, 5, KARTON.svijetli).krug(21, 11, 5, KARTON.svijetli).r(6, 6, 16, 11, KARTON.svijetli);
    p.r(6, 15, 16, 2, KARTON.osnovni).r(5, 5, 1, 13, '#fff1d0').r(22, 5, 1, 13, '#fff1d0');
    return;
  }
  const [x, y, w, h] = kadar ? [1, 5, 26, 14] : [3, 1, 22, 20];
  p.okvir(x!, y!, w!, h!, KARTON.osnovni, O).r(x! + 1, y! + 1, w! - 2, 2, KARTON.svijetli).r(x! + 1, y! + h! - 3, w! - 2, 2, KARTON.tamni);
  p.r(x! + 3, y! + 1, 2, h! - 2, kadar ? '#1f9a6a' : '#d8342f').r(x! + w! - 5, y! + 1, 2, h! - 2, kadar ? '#1f9a6a' : '#d8342f');
}

/** Traka gleda odozgo: tamna guma s rebrima. */
function traka(p: Platno, x: number, y: number, w: number, h: number, okomita: boolean): void {
  p.okvir(x, y, w, h, TRAKA.guma, O);
  if (okomita) {
    p.r(x + 1, y + 1, 3, h - 2, TRAKA.rub).r(x + w - 4, y + 1, 3, h - 2, TRAKA.rub);
    for (let i = y + 3; i < y + h - 1; i += 6) p.r(x + 5, i, w - 10, 1, TRAKA.svijetla);
  } else {
    p.r(x + 1, y + 1, w - 2, 3, TRAKA.rub).r(x + 1, y + h - 4, w - 2, 3, TRAKA.rub);
    for (let i = x + 3; i < x + w - 1; i += 6) p.r(i, y + 5, 1, h - 10, TRAKA.svijetla);
  }
}

/** Kolica za vreće s natpisom odredišta i velikom sličicom. */
function kolica(p: Platno, x: number, y: number, w: number, kadar: number, ime: string, imeX: number): void {
  p.r(x + 4, y + 34, 4, 5, O).r(x + w - 8, y + 34, 4, 5, O);
  p.okvir(x, y, w, 36, ['#c9883f', '#c9546a', '#2f8fb8'][kadar]!, O).r(x + 1, y + 1, w - 2, 5, '#3a2140').r(x + 1, y + 6, w - 2, 1, BIJELA);
  p.okvir(x + 3, y + 20, w - 6, 13, OSNOVNE.plocaTamna, O).tekst(ime, x + imeX, y + 20, OSNOVNE.krema);
  p.pomaknuto(x + (w >> 1) - 7, y + 5, (q) => nacrtajNaljepnicu(q, kadar));
}

/** Središta triju kolica i pod trake, za igru "Paketi". */
export const KOLICA = { lijevo: { x: 42, y: 112 }, dolje: { x: 160, y: 156 }, desno: { x: 278, y: 112 } } as const;

/** Sortirnica dublinske pošte, pogled odozgo i malo sprijeda. */
export function nacrtajSortirnicu(p: Platno): void {
  const rnd = sijac(251);
  // Zid s policama punim pisama
  p.r(0, 0, 320, 58, '#7d4a50').r(0, 50, 320, 7, '#136552').r(0, 57, 320, 1, O);
  for (const x of [8, 222]) {
    p.okvir(x, 18, 90, 31, '#a5623f', O);
    for (let r = 0; r < 2; r++) for (let s = 0; s < 8; s++) {
      p.r(x + 3 + s * 11, 20 + r * 14, 9, 12, '#4a2b33');
      const h = 3 + Math.floor(rnd() * 8);
      p.r(x + 4 + s * 11, 32 + r * 14 - h, 7, h, [BIJELA, '#f0c48a', '#a9d8e6'][Math.floor(rnd() * 3)]!).r(x + 4 + s * 11, 32 + r * 14 - h, 7, 1, '#d9cfe0');
    }
  }
  // Pod
  p.r(0, 58, 320, 122, '#b3a6a0');
  for (let y = 58; y < 180; y += 12) for (let x = (y / 12) % 2 ? 0 : 14; x < 320; x += 28) p.r(x, y, 14, 12, '#bdb1aa');
  for (let i = 0; i < 60; i++) p.r(rnd() * 320, 60 + rnd() * 118, 2 + rnd() * 3, 1, '#a3968f');

  traka(p, 70, 90, 74, 30, false);
  traka(p, 176, 90, 74, 30, false);
  traka(p, 142, 12, 36, 112, true);
  // Ploča na kojoj se odlučuje
  p.r(140, 66, 40, 58, O).r(142, 68, 36, 54, '#ffd84a').r(144, 70, 32, 50, TRAKA.guma);
  for (let y = 74; y < 118; y += 6) p.r(146, y, 28, 1, TRAKA.svijetla);
  for (const [x, y, dx, dy] of [[134, 105, -1, 0], [186, 105, 1, 0], [160, 129, 0, 1]] as const) {
    for (let i = 0; i < 4; i++) p.r(x + dx * i - (dy ? 3 - i : 0), y + dy * i - (dx ? 3 - i : 0), dy ? 7 - i * 2 : 1, dx ? 7 - i * 2 : 1, '#ffd84a');
  }
  kolica(p, 4, 94, 76, 0, 'Slavonija', 18);
  kolica(p, 122, 138, 76, 1, 'Zagreb', 23);
  kolica(p, 240, 94, 76, 2, 'Dalmacija', 17);
}

/** Zavjesa od gumenih traka; iza nje se ne vidi što dolazi. */
export function nacrtajZavjesu(p: Platno): void {
  p.r(0, 0, 48, 34, O).r(1, 0, 46, 14, '#1f9a6a').r(1, 12, 46, 2, '#136552').tekst('Pošta', 13, -1, '#ffd84a');
  for (let x = 2; x < 46; x += 6) p.r(x, 14, 5, 17 + (x % 4), '#3a5a78').r(x, 14, 1, 17 + (x % 4), '#6f93b8');
}

/* ---------- Sitni posao: žig ---------- */

/** Stolić s jastučićem i žigom, na ulici ispred pošte. */
export function nacrtajStolZig(p: Platno): void {
  p.r(0, 11, 28, 4, O).r(1, 12, 26, 2, '#d98a5b').r(3, 15, 3, 9, O).r(22, 15, 3, 9, O);
  p.okvir(3, 7, 9, 5, '#33456e', O).r(4, 8, 7, 1, '#2f63c4');
  p.r(17, 7, 7, 4, O).r(18, 8, 5, 2, '#a5623f').r(19, 1, 3, 7, O).r(20, 2, 1, 5, '#d8342f').r(18, 0, 5, 3, O).r(19, 1, 3, 1, '#ff7a62');
}

export function nacrtajTrakuZig(p: Platno): void {
  p.r(0, 0, 320, 22, O).r(0, 1, 320, 4, TRAKA.svijetla).r(0, 5, 320, 9, TRAKA.guma).r(0, 14, 320, 2, TRAKA.rub);
  for (let x = 6; x < 320; x += 18) p.krug(x, 18, 3, O).krug(x, 18, 2, TRAKA.rub).r(x, 18, 1, 1, O);
}

/** Ruka u rukavu zimske jakne drži žig; kadar 1 je pritisnut. */
export function nacrtajRukuZig(p: Platno, kadar: number): void {
  p.r(9, 0, 12, 14, O).r(10, 0, 10, 13, '#f0a030').r(17, 0, 3, 13, '#c06f25').r(9, 12, 12, 3, O).r(10, 12, 10, 2, '#7d432f');
  p.r(8, 14, 14, 9, O).r(9, 15, 12, 7, '#f6bf8f').r(9, 18, 12, 1, '#e0986a').r(9, 20, 12, 1, '#e0986a');
  p.r(11, 22, 8, 5, O).r(12, 23, 6, 3, '#a5623f').r(4, 26, 22, kadar ? 4 : 6, O).r(5, 27, 20, kadar ? 2 : 3, '#d8342f');
}

export function nacrtajPaketZaZig(p: Platno): void {
  p.okvir(0, 0, 30, 20, KARTON.osnovni, O).r(1, 1, 28, 2, KARTON.svijetli).r(1, 16, 28, 3, KARTON.tamni).r(3, 1, 2, 18, BIJELA).r(25, 1, 2, 18, BIJELA);
}

/** Otisak u kojem piše Dublin, ako se dobro zagledaš. */
export function nacrtajOtisak(p: Platno): void {
  p.krug(7, 6, 6, '#2f63c4').krug(7, 6, 5, KARTON.svijetli).r(3, 4, 9, 1, '#2f63c4').r(3, 6, 9, 1, '#2f63c4').r(3, 8, 9, 1, '#2f63c4');
}

/* ---------- Suvenir ---------- */

/** Mala drvena harfa. */
export function nacrtajHarfu(p: Platno): void {
  p.r(0, 0, 32, 32, '#8fd9b0').r(0, 25, 32, 7, '#5fb98c').krug(16, 14, 12, '#b9ecce');
  for (let i = 0; i < 6; i++) p.r(11 + i * 2, 8 + i, 1, 15 - i * 2, BIJELA);
  // Stup, vrat i rezonantno tijelo
  p.r(7, 5, 4, 21, O).r(8, 6, 2, 19, '#c9883f').r(8, 6, 1, 19, '#ffd08a');
  p.linija(8, 4, 14, 7, O).linija(14, 7, 20, 6, O).linija(20, 6, 26, 10, O).linija(8, 5, 14, 8, '#e0a050').linija(14, 8, 20, 7, '#e0a050').linija(20, 7, 25, 10, '#e0a050').linija(8, 6, 14, 9, O).linija(14, 9, 20, 8, O).linija(20, 8, 25, 11, O);
  for (let i = 0; i < 4; i++) p.linija(26 + (i % 2), 9, 11 + i, 26, i === 0 || i === 3 ? O : '#a5623f');
  p.krug(26, 10, 2, O).r(26, 10, 1, 1, '#ffd84a').r(6, 25, 14, 3, O).r(7, 26, 12, 1, '#a5623f').krug(8, 5, 2, O).r(8, 5, 1, 1, '#ffd84a');
}
