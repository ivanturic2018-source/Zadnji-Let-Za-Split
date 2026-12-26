import { nacrtajKamenicu } from './edinburgh';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Podzemlje: smeđi kamen, ljubičaste sjene i samo ono svjetlo koje si netko donese. */
const Z = {
  kamen: '#6b5160',
  kamenSvijetli: '#8d6d74',
  kamenTamni: '#4a3648',
  sjena: '#33253c',
  svod: '#3f2e4a',
  dubina: '#261a33',
  pod: '#5a4557',
  podSvijetli: '#77606a',
  podTamni: '#43324a',
  voda: '#5f6f9c',
  drvo: '#8a5636',
  drvoSvijetlo: '#b87a48',
  drvoTamno: '#5c3828',
  mjed: '#e0a83f',
  mjedSvijetla: '#ffdf8a',
  toplo: '#ffcf6b',
  plamen: '#ff9a3c',
  vosak: '#fff1d0',
  zeljezo: '#6d7391',
  snijeg: '#eef4ff',
};

function kamenje(p: Platno, x: number, y: number, w: number, h: number, sjeme: number, osnovna = Z.kamen): void {
  const rnd = sijac(sjeme);
  p.r(x, y, w, h, osnovna);
  for (let py = y, red = 0; py < y + h; py += 7, red++) {
    p.r(x, py, w, 1, Z.kamenTamni);
    for (let px = x + (red % 2 ? 6 : 0); px < x + w; px += 11 + Math.floor(rnd() * 5)) {
      p.r(px, py, 1, Math.min(7, y + h - py), Z.kamenTamni);
      if (rnd() < 0.4) p.r(Math.min(px + 2, x + w - 1), py + 1, Math.min(5, Math.max(0, x + w - px - 3)), 1, Z.kamenSvijetli);
    }
  }
}

function svijeca(p: Platno, x: number, dno: number, visina: number): void {
  p.r(x - 1, dno - visina, 4, visina, O).r(x, dno - visina + 1, 2, visina - 1, Z.vosak).r(x, dno - visina - 3, 2, 3, Z.plamen).r(x, dno - visina - 4, 1, 2, Z.mjedSvijetla);
}

/* ---------- Slojevi pozadine ---------- */

/** Svodovi iza svodova; u zadnjem još gori svjetlo koje nitko nije upalio. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  p.r(0, 0, sirina, 180, Z.dubina);
  for (let x = -20, i = 0; x < sirina; x += 62, i++) {
    p.krug(x + 31, 70, 24, '#1c1228').r(x + 7, 70, 49, 90, '#1c1228');
    p.krug(x + 31, 74, 15, '#2e2040').r(x + 16, 74, 31, 80, '#2e2040');
    if (i % 3 === 1) p.krug(x + 31, 104, 9, '#5a3d3a').krug(x + 31, 104, 5, '#8a5a3c').r(x + 30, 101, 2, 5, Z.toplo);
  }
}

/** Zid sa svodovima, a pod svodovima izlozi u koje sunce nije virilo tristo godina. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1301);
  kamenje(p, 0, 0, sirina, 150, 1302, Z.svod);
  for (let x = 12; x < sirina; x += 96) {
    // Rebra svoda
    for (let k = 0; k < 7; k++) p.krug(x + 36, 78, 37 - k, k < 2 ? O : k < 5 ? Z.kamen : Z.sjena);
    p.r(x, 78, 73, 80, O).r(x + 2, 78, 69, 80, Z.kamen).r(x + 6, 78, 61, 80, Z.sjena);
    const vrsta = Math.floor(rnd() * 3);
    if (vrsta === 0) {
      p.okvir(x + 16, 88, 20, 24, '#1c1228', O).r(x + 25, 89, 1, 22, O).r(x + 17, 99, 18, 1, O).okvir(x + 44, 92, 16, 46, Z.drvoTamno, O).r(x + 56, 116, 1, 2, Z.mjed);
    } else if (vrsta === 1) {
      for (let k = 0; k < 3; k++) p.krug(x + 20 + k * 16, 126 - (k % 2) * 3, 8, O).krug(x + 20 + k * 16, 126 - (k % 2) * 3, 7, Z.drvoTamno).krug(x + 20 + k * 16, 126 - (k % 2) * 3, 4, Z.drvo);
    } else {
      p.linija(x + 14, 84, x + 58, 90, Z.podSvijetli);
      for (let k = 0; k < 3; k++) p.r(x + 18 + k * 14, 87 + k, 9, 13, O).r(x + 19 + k * 14, 88 + k, 7, 11, ['#7a6a86', '#8a7060', '#6a6f8c'][k]!);
    }
  }
}

/** Strop s kojeg kaplje, zid i kaldrma s lokvama. Ulica je imala ime dok je imala nebo. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1303);
  p.r(0, 13, sirina, 17, O);
  kamenje(p, 0, 13, sirina, 15, 1304, Z.kamenTamni);
  for (let x = 0; x < sirina; x += 48) p.trapez(x, 26, x + 7, 12, 28, 7, O).trapez(x + 1, 24, x + 8, 10, 28, 5, Z.kamen).r(x + 2, 28, 20, 1, Z.kamenSvijetli);
  for (let i = 0; i < sirina / 26; i++) p.r(rnd() * sirina, 28, 1 + rnd() * 2, 3 + rnd() * 5, '#6f8a62');
  p.r(0, 137, sirina, 43, Z.podTamni).r(0, 137, sirina, 1, O).r(0, 138, sirina, 2, Z.kamenSvijetli);
  for (let y = 141, red = 0; y < 180; y += 5, red++) {
    for (let x = red % 2 ? -5 : 0; x < sirina; x += 10) {
      const boja = rnd() < 0.18 ? Z.podSvijetli : rnd() < 0.3 ? '#4f3c50' : Z.pod;
      p.r(x + 1, y, 8, 4, boja).r(x + 2, y, 5, 1, Z.podSvijetli);
    }
  }
  for (const [x, w] of [[330, 46], [668, 38], [892, 52]] as const) {
    p.r(x + 4, 160, w - 8, 8, Z.voda).r(x, 162, w, 4, Z.voda).r(x + 8, 162, w / 3, 1, '#9fb2dc').r(x + w * 0.6, 165, 6, 1, Z.toplo);
  }
}

/* ---------- Kuće i predmeti ---------- */

/** Strmina kojom se silazi, i zid koji je bio malo bliže nego što je rikša mislila. */
export function nacrtajRampu(p: Platno): void {
  p.poligon([[0, 0], [46, 0], [92, 60], [92, 92], [0, 92]], () => O).poligon([[0, 2], [44, 2], [90, 61], [90, 90], [0, 90]], () => '#1c1228');
  p.poligon([[0, 2], [40, 2], [52, 18], [0, 20]], (_x, y) => (y < 8 ? '#8c93dd' : '#6a6fb8'));
  for (let i = 0; i < 9; i++) p.r(4 + ((i * 17) % 40), 4 + ((i * 7) % 13), 1, 1, BIJELA);
  p.poligon([[0, 18], [52, 16], [92, 84], [92, 92], [0, 92]], (x, y) => ((x + y * 2) % 11 < 1 ? Z.podTamni : y < 34 ? Z.snijeg : Z.pod));
  p.r(66, 40, 24, 11, O).r(67, 41, 22, 9, Z.drvo).tekst('Dolje', 68, 38, BIJELA);
}

/** Stube prema gore: zadnje mjesto s kojeg se vidi nebo, i jedino na koje Angus pristaje. */
export function nacrtajStube(p: Platno): void {
  p.r(0, 0, 100, 122, O);
  kamenje(p, 1, 1, 98, 120, 1311);
  // Otvor prema snježnoj noći
  p.krug(50, 26, 21, O).r(29, 26, 43, 22, O).krug(50, 26, 19, '#4a4d9c').r(31, 26, 39, 21, '#5b5fae');
  for (let i = 0; i < 14; i++) p.r(33 + ((i * 13) % 35), 11 + ((i * 19) % 33), 1, 1, BIJELA);
  p.r(31, 44, 39, 4, Z.snijeg);
  for (let i = 0; i < 9; i++) p.r(26 - i, 48 + i * 8, 50 + i * 2, 8, O).r(27 - i, 49 + i * 8, 48 + i * 2, 6, i % 2 ? Z.kamenSvijetli : '#7d6270').r(27 - i, 49 + i * 8, 48 + i * 2, 1, i < 3 ? Z.snijeg : '#a58a8c');
  p.r(20, 40, 2, 80, O).r(79, 40, 2, 80, O).r(20, 40, 1, 80, Z.zeljezo).r(79, 40, 1, 80, Z.zeljezo);
}

export function nacrtajSvjetloStuba(p: Platno): void {
  p.poligon([[31, 47], [70, 47], [88, 121], [12, 121]], (x, y) => ((x + y) % 2 ? '#aab4ff30' : '#aab4ff18'));
}

/** Periku nitko nije kupio od 1782., ali cijene nisu dirali. */
export function nacrtajPerike(p: Platno): void {
  p.r(0, 8, 96, 92, O);
  kamenje(p, 1, 9, 94, 90, 1321);
  p.okvir(6, 14, 84, 13, Z.drvoTamno, O).tekst('Perike, 1703.', 13, 14, Z.mjedSvijetla);
  p.okvir(8, 32, 50, 42, '#2e2040', O).r(8, 60, 50, 3, O).r(9, 60, 48, 2, Z.drvoSvijetlo);
  for (const [x, boja] of [[20, '#f2ecdf'], [40, '#d9cbd6']] as const) {
    p.r(x - 1, 52, 3, 8, O).krug(x, 45, 8, O).krug(x, 45, 7, boja).krug(x - 7, 52, 3, O).krug(x - 7, 52, 2, boja).krug(x + 7, 52, 3, O).krug(x + 7, 52, 2, boja).r(x - 4, 42, 3, 1, '#b8aabb').r(x + 1, 45, 4, 1, '#b8aabb').r(x - 3, 49, 7, 4, Z.drvo);
  }
  p.linija(9, 33, 20, 36, '#8d7a9a').linija(9, 40, 16, 33, '#8d7a9a').r(12, 66, 42, 6, Z.drvoTamno).tekst('Rasprodaja', 11, 62, Z.vosak);
  p.okvir(66, 40, 22, 60, Z.drvo, O).r(68, 44, 18, 1, Z.drvoTamno).r(76, 41, 1, 58, Z.drvoTamno).r(83, 70, 2, 3, Z.mjed).okvir(70, 48, 14, 12, '#2e2040', O);
}

/** Zidna lampa na lancu; svjetlo joj je zasebna slika. */
export function nacrtajLampu(p: Platno): void {
  p.r(9, 0, 2, 9, Z.zeljezo).r(3, 9, 14, 3, O).r(4, 9, 12, 1, Z.mjed).r(4, 12, 12, 15, O).r(5, 12, 10, 14, '#4a3648').r(9, 12, 1, 14, O).r(3, 26, 14, 3, O).r(4, 27, 12, 1, Z.mjed).r(8, 29, 4, 2, O);
}

export function nacrtajSvjetloLampe(p: Platno): void {
  p.r(5, 12, 4, 14, Z.toplo).r(10, 12, 5, 14, Z.toplo).r(8, 17, 4, 7, Z.mjedSvijetla).r(9, 15, 2, 4, BIJELA);
}

/** Štand sa slatkišima: maslac, šećer i još malo maslaca. */
export function nacrtajSlatkise(p: Platno): void {
  p.okvir(6, 0, 56, 13, Z.drvoTamno, O).tekst('Slatkiši', 14, 0, Z.mjedSvijetla).r(8, 13, 3, 20, O).r(57, 13, 3, 20, O);
  p.r(0, 32, 68, 22, O).r(1, 33, 66, 4, Z.drvoSvijetlo).r(1, 37, 66, 16, Z.drvo);
  for (let x = 12; x < 66; x += 13) p.r(x, 37, 1, 16, Z.drvoTamno);
  for (const [x, y] of [[6, 27], [15, 27], [24, 27], [10, 22], [19, 22], [15, 17]] as const) p.r(x, y, 9, 6, O).r(x + 1, y + 1, 7, 4, '#e8b56a').r(x + 1, y + 1, 7, 1, '#ffe2a6');
  svijeca(p, 41, 32, 9);
  p.r(48, 22, 13, 10, O).r(49, 23, 11, 8, '#a9c0d8').r(51, 25, 3, 3, '#e8b56a').r(55, 26, 3, 3, '#e8b56a').r(48, 20, 13, 3, O).r(49, 21, 11, 1, Z.mjed);
}

/** Hectorov dnevni boravak: naslonjač, kamin bez vatre i uredan kućni broj. */
export function nacrtajHectorovKut(p: Platno): void {
  p.r(0, 6, 104, 88, O);
  kamenje(p, 1, 7, 102, 86, 1331, '#5f4a66');
  // Kamin bez vatre, ali s dva para čarapa
  p.r(8, 46, 44, 48, O).r(9, 47, 42, 47, Z.kamenSvijetli).r(5, 42, 50, 6, O).r(6, 43, 48, 3, Z.drvoSvijetlo).r(16, 58, 28, 36, O).r(17, 59, 26, 35, '#1c1228').r(20, 88, 20, 3, Z.drvoTamno);
  for (const [x, boja] of [[13, '#a84a5a'], [44, '#5a7aa8']] as const) p.r(x, 48, 5, 10, O).r(x + 1, 48, 3, 9, boja).r(x + 1, 55, 5, 3, O).r(x + 1, 55, 4, 2, boja);
  // Portret njega samog, stoji malo ukrivo od propuha
  p.poligon([[20, 14], [40, 11], [43, 34], [23, 37]], () => Z.mjed).poligon([[23, 16], [38, 14], [40, 32], [25, 34]], () => '#4a5a86').krug(31, 21, 4, '#cfe0ee').trapez(28, 7, 26, 12, 26, 6, '#8fb0d0');
  // Naslonjač
  p.r(62, 50, 26, 34, O).r(63, 51, 24, 32, '#7a3f5c').r(63, 51, 24, 2, '#a55e7a').r(57, 66, 8, 20, O).r(58, 67, 6, 18, '#8f4d6b').r(85, 66, 8, 20, O).r(86, 67, 6, 18, '#8f4d6b').r(65, 74, 20, 8, '#a55e7a').r(60, 86, 3, 7, O).r(88, 86, 3, 7, O);
  p.okvir(74, 13, 22, 13, OSNOVNE.ploca, O).tekst('Br. 3', 76, 13, BIJELA);
}

/** Bačve za koje se tvrdi da su prazne. */
export function nacrtajBacve(p: Platno): void {
  const bacva = (x: number, y: number) => {
    p.r(x + 2, y, 18, 25, O).r(x, y + 4, 22, 17, O).r(x + 3, y + 1, 16, 23, Z.drvo).r(x + 1, y + 5, 20, 15, Z.drvo).r(x + 5, y + 1, 3, 23, Z.drvoSvijetlo);
    for (const dy of [5, 18]) p.r(x + 1, y + dy, 20, 2, Z.zeljezo);
  };
  bacva(12, 0);
  bacva(0, 24);
  bacva(24, 24);
  p.krug(17, 33, 1, O).r(27, 16, 5, 1, Z.zeljezo);
}

/** Stalak sa svijećama raznih visina; red je važniji nego što izgleda. */
export function nacrtajStalak(p: Platno): void {
  p.r(2, 20, 48, 5, O).r(3, 21, 46, 2, Z.mjed).r(23, 24, 6, 16, O).r(24, 24, 4, 15, Z.mjed).r(14, 38, 24, 4, O).r(15, 39, 22, 1, Z.mjedSvijetla);
  [10, 14, 17, 13, 9].forEach((v, i) => p.r(5 + i * 9, 20 - v, 5, v, O).r(6 + i * 9, 21 - v, 3, v - 1, Z.vosak).r(7 + i * 9, 19 - v, 1, 2, O));
}

/** Kutije svijeća koje već mjesec dana čekaju nekoga s leđima. */
export function nacrtajKutije(p: Platno): void {
  const kutija = (x: number, y: number, w: number) => {
    p.okvir(x, y, w, 17, Z.drvoSvijetlo, O).r(x + 1, y + 5, w - 2, 1, Z.drvoTamno).r(x + 1, y + 11, w - 2, 1, Z.drvoTamno);
    p.r(x + w / 2 - 6, y + 4, 12, 9, Z.vosak).r(x + w / 2 - 1, y + 6, 2, 6, O).r(x + w / 2 - 1, y + 4, 2, 2, Z.plamen);
  };
  kutija(0, 34, 30);
  kutija(32, 34, 28);
  kutija(8, 17, 30);
  kutija(16, 0, 26);
}

/** Željezna vrata prema prolazima, s radnim vremenom za posjetitelje. */
export function nacrtajVrata(p: Platno): void {
  p.r(0, 0, 92, 124, O);
  kamenje(p, 1, 1, 90, 122, 1341);
  p.krug(46, 50, 30, O).r(16, 50, 61, 74, O).krug(46, 50, 28, '#140c1f').r(18, 50, 57, 74, '#140c1f');
  for (let x = 20; x < 75; x += 7) p.r(x, 26 + Math.abs(x - 46) * 0.5, 3, 98, O).r(x, 26 + Math.abs(x - 46) * 0.5, 1, 98, Z.zeljezo);
  for (const y of [58, 92]) p.r(17, y, 59, 4, O).r(18, y + 1, 57, 1, Z.zeljezo);
  p.okvir(39, 70, 15, 14, Z.mjed, O).krug(46, 76, 2, O).r(46, 77, 1, 4, O);
  p.okvir(6, 4, 80, 13, Z.drvoTamno, O).tekst('Prolazi', 27, 4, Z.mjedSvijetla);
}

/** Podsjetnik da je i ovo nekad bila obična ulica. */
export function nacrtajPloca(p: Platno): void {
  p.r(27, 20, 4, 32, O).r(28, 20, 1, 32, Z.drvoSvijetlo).okvir(0, 0, 58, 13, OSNOVNE.ploca, O).tekst('Izlaz?', 14, 0, BIJELA).okvir(6, 14, 46, 9, Z.drvo, O).r(10, 18, 30, 1, Z.vosak).trapez(41, 1, 36, 6, 15, 4, Z.vosak);
}

/* ---------- Rikša i put do podzemlja ---------- */

export const RIKSA = { sirina: 100, visina: 62 };

/** Rikša s krovićem. Kočnica je na popisu želja. @param vozi U vožnji putnici stoje iza sjedala. */
export function nacrtajRiksu(p: Platno): void {
  // Krović
  p.r(4, 3, 46, 7, O).r(5, 4, 44, 4, '#7a3f8c').r(5, 4, 44, 1, '#a868b8');
  for (let x = 5; x < 49; x += 6) p.r(x, 8, 3, 3, O).r(x, 8, 3, 2, x % 12 < 6 ? Z.toplo : '#7a3f8c');
  p.r(7, 10, 2, 28, O).r(44, 10, 2, 28, O);
  // Sjedalo i košara
  p.r(4, 36, 48, 14, O).r(5, 37, 46, 12, '#8a3f5c').r(5, 37, 46, 2, '#b8627c').r(8, 42, 40, 1, Z.mjed).r(8, 46, 40, 1, Z.mjed);
  // Okvir bicikla
  p.linija(50, 46, 66, 50, O).linija(50, 47, 66, 51, Z.zeljezo).linija(66, 50, 74, 34, O).linija(67, 50, 75, 34, Z.zeljezo).linija(74, 36, 86, 50, O).linija(66, 50, 86, 50, O).linija(66, 49, 86, 49, Z.zeljezo).r(70, 32, 10, 3, O).r(71, 32, 8, 1, Z.drvoSvijetlo).linija(84, 26, 87, 50, O).linija(85, 26, 88, 50, Z.zeljezo).r(80, 24, 9, 3, O).r(81, 25, 7, 1, Z.zeljezo);
  // Lampa koja svijetli uglavnom unatrag
  p.r(88, 28, 7, 8, O).r(89, 29, 5, 6, Z.toplo).r(90, 30, 2, 3, BIJELA);
  for (const x of [20, 86]) {
    p.krug(x, 52, 9, O).krug(x, 52, 7, '#8d7a9a').krug(x, 52, 6, '#3a2b4a');
    p.r(x - 6, 52, 13, 1, Z.zeljezo).r(x, 46, 1, 13, Z.zeljezo).linija(x - 4, 48, x + 4, 56, Z.zeljezo).linija(x - 4, 56, x + 4, 48, Z.zeljezo).krug(x, 52, 1, Z.mjed);
  }
}

/** Kamene kuće staroga grada u nizu, dovoljno dugom da se ne primijeti gdje se ponavlja. */
export function nacrtajStariGrad(p: Platno): void {
  const broj = KRUG / 80;
  for (let i = 0; i < broj; i++) p.pomaknuto(i * 80 + 5, 34 + (i % 3) * 5, (q) => nacrtajKamenicu(q, i % 2 === 0));
  p.r(0, 138, KRUG, 42, '#b9c4e6');
  for (let i = 0; i < broj; i++) for (const [dx, dy] of [[20, 62], [47, 78], [33, 92]] as const) p.r(i * 80 + dx, 34 + dy - 20, 4, 5, i % 2 ? Z.toplo : '#ffe9a8');
}

/* ---------- Likovi ---------- */

/** Duh: noge su mu izblijedile prije dva stoljeća, a pristojnost nije. */
export function nacrtajHectora(p: Platno, l: Izgled, kadar: number): void {
  nacrtajOsobu(p, l, kadar < 2 ? kadar : 0);
  p.izbrisi(0, 17, 16, 7);
  for (const [x, h] of [[4, 5], [5, 4], [6, 6], [7, 5], [8, 3], [9, 5], [10, 6], [11, 4]] as const) p.r(x, 17, 1, h, h > 4 ? '#9fc4dc' : '#c2dcec');
  // Perika s kovrčama
  p.r(3, 1, 10, 3, O).r(4, 1, 8, 2, BIJELA).r(3, 3, 3, 7, O).r(4, 3, 2, 6, BIJELA).r(4, 5, 2, 1, '#c9d6e4').r(4, 7, 2, 1, '#c9d6e4');
}

export function dodajPeriku(p: Platno): void {
  p.r(6, 1, 20, 8, O).r(7, 2, 18, 6, BIJELA).r(3, 7, 6, 15, O).r(23, 7, 6, 15, O).r(4, 8, 4, 13, BIJELA).r(24, 8, 4, 13, BIJELA);
  for (const y of [10, 14, 18]) p.r(4, y, 4, 1, '#c2cfe0').r(24, y, 4, 1, '#c2cfe0');
  for (const x of [10, 15, 20]) p.r(x, 3, 2, 3, '#dfe7f2');
}

/* ---------- Mini igra i posao ---------- */

export function nacrtajPod(p: Platno, kadar: number): void {
  p.r(0, 0, 20, 20, '#7d5f55');
  for (const [x, y, w, h] of [[1, 1, 8, 5], [10, 1, 9, 5], [0, 7, 5, 5], [6, 7, 9, 5], [16, 7, 4, 5], [1, 13, 9, 6], [11, 13, 8, 6]] as const) p.r(x, y, w, h, '#a07d68').r(x, y, w - 1, 1, '#bd9a7e');
  if (kadar === 1) p.r(4, 8, 11, 6, Z.voda).r(6, 7, 7, 8, Z.voda).r(7, 9, 4, 1, '#9fb2dc');
  if (kadar === 2) p.r(3, 14, 2, 2, '#d0b294').r(13, 4, 3, 2, '#d0b294').r(14, 4, 1, 1, BIJELA);
}

/** Zid odozgo, taman da se hodnik odmah vidi. Kadar 1 ima lice prema igraču, kad je ispod njega prolaz. */
export function nacrtajZid(p: Platno, kadar: number): void {
  p.r(0, 0, 20, 20, '#33264a');
  for (const [x, y] of [[3, 4], [12, 3], [7, 10], [16, 9], [2, 15], [12, 15]] as const) p.r(x, y, 4, 1, '#43345e').r(x + 1, y + 2, 2, 1, '#291d3c');
  if (!kadar) return;
  p.r(0, 8, 20, 12, O).r(0, 9, 20, 1, '#8b78a8').r(0, 10, 20, 9, '#3f2f55');
  for (const [x, y, w] of [[0, 10, 6], [7, 10, 8], [16, 10, 4], [0, 15, 3], [4, 15, 9], [14, 15, 6]] as const) p.r(x, y, w, 4, '#5d4a78').r(x, y, w, 1, '#7a659a');
}

/** Dijelovi gajdi: mijeh, svirala i bordun. */
export function nacrtajDio(p: Platno, kadar: number): void {
  if (kadar === 0) {
    p.krug(8, 10, 5, O).r(3, 7, 11, 7, O).krug(8, 10, 4, '#a8324a').r(4, 8, 9, 5, '#a8324a').r(5, 7, 5, 1, '#d8627a').r(6, 9, 1, 4, '#2f7a5a').r(10, 9, 1, 4, '#2f7a5a').r(7, 2, 3, 5, O).r(8, 3, 1, 4, Z.mjed);
  } else if (kadar === 1) {
    p.linija(3, 13, 12, 3, O).linija(4, 14, 13, 4, O).linija(4, 13, 12, 4, Z.drvoSvijetlo).linija(5, 13, 13, 4, Z.drvo).r(2, 12, 4, 4, O).r(3, 13, 2, 2, Z.mjed).r(7, 9, 1, 1, O).r(9, 7, 1, 1, O).r(11, 5, 1, 1, O);
  } else {
    p.r(6, 0, 5, 16, O).r(7, 1, 3, 14, Z.drvoTamno).r(7, 1, 1, 14, Z.drvoSvijetlo).r(5, 4, 7, 3, O).r(6, 5, 5, 1, BIJELA).r(5, 10, 7, 3, O).r(6, 11, 5, 1, Z.mjed);
  }
}

export function nacrtajLampuOdozgo(p: Platno, kadar: number): void {
  p.r(2, 1, 8, 11, O).r(3, 2, 6, 9, kadar ? Z.toplo : '#4a3648').r(2, 0, 8, 2, Z.mjed).r(4, 12, 4, 1, O);
  if (kadar) p.r(5, 4, 2, 5, BIJELA).r(4, 6, 4, 3, Z.mjedSvijetla);
  else p.r(5, 6, 1, 4, Z.vosak);
}

/** Otvor kroz koji pada danje svjetlo; nakon tristo godina i dalje je na istom mjestu. */
export function nacrtajIzlaz(p: Platno): void {
  p.r(0, 0, 20, 20, O).r(1, 1, 18, 18, Z.kamenTamni);
  for (let i = 0; i < 4; i++) p.r(2 + i, 3 + i * 4, 16 - i * 2, 3, ['#7d6270', '#a58a8c', '#c9d2f2', '#eef4ff'][i]!);
}

/** Svijeća za posao; kadar 1 gori. */
export function nacrtajSvijecuReda(p: Platno, kadar: number): void {
  p.r(5, 46, 20, 8, O).r(6, 47, 18, 3, Z.mjed).r(6, 47, 18, 1, Z.mjedSvijetla).r(9, 50, 12, 3, '#b07e2c').r(9, 18, 12, 29, O).r(10, 19, 10, 27, Z.vosak).r(10, 19, 3, 27, BIJELA).r(17, 22, 3, 8, '#e4cfa6').r(14, 14, 2, 5, O);
  if (kadar) p.krug(15, 9, 9, '#ffcf6b44').poligon([[15, 0], [20, 9], [15, 16], [10, 9]], () => Z.plamen).poligon([[15, 5], [18, 11], [15, 15], [12, 11]], () => Z.mjedSvijetla);
}

/** Zid iza svijeća u poslu. */
export function nacrtajZidSvijeca(p: Platno): void {
  kamenje(p, 0, 0, 320, 164, 1351, Z.svod);
  for (const x of [-20, 100, 220]) {
    for (let k = 0; k < 6; k++) p.krug(x + 60, 66, 50 - k, k < 1 ? O : k < 4 ? Z.kamen : Z.sjena);
    p.r(x + 15, 66, 91, 70, Z.sjena);
  }
  p.r(0, 126, 320, 38, O).r(0, 127, 320, 5, Z.drvoSvijetlo).r(0, 132, 320, 32, Z.drvo);
  for (let x = 20; x < 320; x += 46) p.r(x, 132, 1, 32, Z.drvoTamno);
}

/** Suvenir: stari mjedeni svijećnjak. */
export function nacrtajSvijecnjak(p: Platno): void {
  p.r(0, 0, 32, 32, '#6a4b63').r(0, 25, 32, 7, '#4a3348').krug(16, 14, 12, '#8d6a7c');
  p.r(13, 3, 6, 9, O).r(14, 4, 4, 8, Z.vosak).r(15, 0, 2, 4, Z.plamen).r(15, 1, 1, 2, Z.mjedSvijetla);
  p.r(8, 11, 16, 4, O).r(9, 12, 14, 2, Z.mjedSvijetla).r(13, 14, 6, 11, O).r(14, 15, 4, 10, Z.mjed).r(14, 15, 1, 10, Z.mjedSvijetla).r(12, 18, 8, 3, O).r(13, 19, 6, 1, Z.mjed);
  p.r(6, 24, 20, 5, O).r(7, 25, 18, 3, Z.mjed).r(7, 25, 18, 1, Z.mjedSvijetla).krug(27, 21, 4, O).krug(27, 21, 3, Z.mjed).krug(27, 21, 1, '#4a3348');
}
