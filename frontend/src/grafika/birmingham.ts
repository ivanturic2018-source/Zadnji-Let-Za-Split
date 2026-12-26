import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Birmingham: siva cigla, tamna voda i boje samo ondje gdje ih je netko namjerno stavio. */
const B = {
  cigla: '#9c5340',
  ciglaSvijetla: '#c27453',
  ciglaTamna: '#6f3a38',
  skriljevac: '#5d6076',
  skriljevacTamni: '#474a60',
  voda: '#4f6b6a',
  vodaSvijetla: '#7b9a94',
  vodaTamna: '#3a5256',
  kamen: '#a7a3b0',
  kamenSvijetli: '#c8c4cf',
  kamenTamni: '#7d798c',
  zeljezo: '#3f4a5c',
  zeljezoSvijetlo: '#76859c',
  drvo: '#8a5a3a',
  drvoTamno: '#5e3b2b',
  cokolada: '#6b3a28',
  cokoladaSvijetla: '#96573a',
  krema: '#f6dfb4',
  mjed: '#e0a83f',
  mjedSvijetla: '#ffdf8a',
  neonRoza: '#ff5fa2',
  neonPlava: '#5fe0ff',
  neonZuta: '#ffd84a',
};
/** Boje uskih brodova: trup, kabina i ukras. */
const BRODOVI = [
  { trup: '#25564a', kabina: '#b8342f', ukras: '#ffd84a' },
  { trup: '#2c3f7c', kabina: '#e0893a', ukras: '#fff1d0' },
  { trup: '#5c2f5e', kabina: '#3f9a86', ukras: '#ffc3d8' },
] as const;

function cigle(p: Platno, x: number, y: number, w: number, h: number, sjeme: number, osnovna = B.cigla): void {
  const rnd = sijac(sjeme);
  p.r(x, y, w, h, osnovna);
  for (let i = 0; i < (w * h) / 30; i++) p.r(x + Math.floor(rnd() * ((w - 4) / 2)) * 2, y + Math.floor(rnd() * (h / 3)) * 3, 4, 1, rnd() < 0.55 ? B.ciglaTamna : B.ciglaSvijetla);
}

/* ---------- Slojevi pozadine ---------- */

/** Sivo jutro, dimnjaci i tvornica čokolade: jedini dim u gradu za kojim se ljudi okreću. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1401);
  for (let x = -6; x < sirina; ) {
    const w = 18 + Math.floor(rnd() * 24);
    const y = 86 - Math.floor(rnd() * 16);
    p.r(x, y, w, 100, rnd() < 0.5 ? '#8f98ab' : '#858ea3');
    if (rnd() < 0.4) p.trapez(x + 4, 5, x + 3, 7, y - 22, 22, '#7b849b');
    for (let px = x + 3; px < x + w - 3; px += 6) if (rnd() < 0.45) p.r(px, y + 6, 2, 3, '#e8d3a0');
    x += w;
  }
  // Tvornica čokolade, s dimom u obliku pužnice
  p.r(276, 66, 104, 80, '#6f5a68').r(276, 66, 104, 3, '#8d7280').trapez(292, 10, 289, 16, 14, 54, '#6f5a68').r(290, 20, 14, 3, '#8d7280');
  for (let x = 284; x < 374; x += 12) p.r(x, 76, 7, 9, '#f2cf8e').r(x, 94, 7, 9, rnd() < 0.7 ? '#f2cf8e' : '#5a4857');
  p.r(312, 54, 62, 13, '#4f3a48').tekst('Čokolada', 319, 54, '#ffe2a6');
  for (const [dx, dy, r] of [[2, -5, 4], [8, -9, 5], [17, -11, 6], [27, -9, 6], [34, -3, 5], [31, 3, 4], [24, 2, 3]] as const) p.krug(296 + dx, 12 + dy + 4, r, '#d9c4b8').krug(295 + dx, 11 + dy + 4, Math.max(1, r - 2), '#e9d8ca');
  p.r(0, 112, sirina, 70, '#79839a');
}

/** Skladišta uz kanal, s dizalicama koje već desetljećima dižu samo golubove. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1402);
  for (let x = -14, i = 0; x < sirina; i++) {
    const w = 62 + Math.floor(rnd() * 34);
    const y = 62 + Math.floor(rnd() * 16);
    const zabat = i % 2 === 0;
    if (zabat) p.poligon([[x - 1, y + 1], [x + w / 2, y - 18], [x + w + 1, y + 1]], () => O).poligon([[x + 2, y + 1], [x + w / 2, y - 16], [x + w - 2, y + 1]], () => B.skriljevacTamni);
    p.r(x, y, w, 100, O).r(x + 1, y + 1, w - 2, 100, i % 3 === 1 ? '#7d6470' : '#80504a').r(x + 1, y + 1, w - 2, 2, '#a3746a');
    for (let py = y + 9; py < 130; py += 17) for (let px = x + 7; px < x + w - 11; px += 15) p.r(px, py, 9, 11, O).r(px + 1, py + 1, 7, 9, rnd() < 0.4 ? '#f2cf8e' : '#59617a').r(px + 4, py + 1, 1, 9, O);
    if (!zabat) p.r(x + w / 2 - 1, y - 9, 3, 10, O).r(x + w / 2 - 1, y - 9, 22, 3, O).linija(x + w / 2 + 19, y - 6, x + w / 2 + 19, y + 12, O).r(x + w / 2 + 17, y + 12, 5, 3, O).r(x + w / 2 + 5, y - 13, 4, 3, '#c9d1e4').r(x + w / 2 + 8, y - 14, 2, 2, '#c9d1e4');
    x += w + 5;
  }
}

/** Kameni put uz kanal, a u vodi razliveni neon. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1403);
  p.r(0, 135, sirina, 6, O).r(0, 136, sirina, 5, B.ciglaTamna);
  for (let x = 0; x < sirina; x += 9) p.r(x, 138, 6, 1, B.cigla);
  p.r(0, 140, sirina, 16, B.kamen).r(0, 140, sirina, 1, B.kamenTamni);
  for (let x = 0; x < sirina; x += 24) p.r(x, 141, 1, 14, B.kamenTamni).r(x + 12, 148, 1, 7, B.kamenTamni);
  p.r(0, 147, sirina, 1, B.kamenTamni);
  for (let i = 0; i < sirina / 14; i++) p.r(rnd() * sirina, 142 + rnd() * 12, 4 + rnd() * 8, 1, rnd() < 0.6 ? B.kamenSvijetli : '#918d9e');
  p.r(0, 154, sirina, 3, O).r(0, 154, sirina, 2, B.kamenSvijetli).r(0, 157, sirina, 23, B.voda).r(0, 157, sirina, 2, B.vodaTamna);
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 160 + rnd() * 19, 3 + rnd() * 9, 1, rnd() < 0.5 ? B.vodaSvijetla : B.vodaTamna);
  // Odsjaji izloga: ispod restorana, neona i ustave
  for (const [x, w, boja] of [[204, 70, B.neonZuta], [476, 30, B.neonRoza], [512, 34, B.neonPlava], [550, 24, B.neonZuta], [1014, 26, '#ffdf8a']] as const) {
    for (let y = 159, k = 0; y < 179; y += 3, k++) p.r(x + ((k * 7) % 9) - 4, y, w - k * 2 - (k % 2) * 6, 1, `${boja}${k < 3 ? 'cc' : '77'}`);
  }
  for (let x = 30; x < sirina; x += 118) p.r(x, 148, 6, 8, O).r(x + 1, 149, 4, 6, B.zeljezo).r(x + 1, 149, 4, 1, B.zeljezoSvijetlo).r(x - 1, 147, 8, 2, O);
}

/* ---------- Kuće i predmeti ---------- */

export function nacrtajSkladiste(p: Platno): void {
  p.poligon([[0, 26], [66, 0], [132, 26]], () => O).poligon([[4, 26], [66, 2], [128, 26]], (_x, y) => (y % 4 < 1 ? B.skriljevacTamni : B.skriljevac));
  p.r(3, 25, 126, 83, O);
  cigle(p, 4, 26, 124, 82, 1411);
  p.okvir(56, 34, 22, 30, B.drvoTamno, O).r(66, 35, 1, 28, O).r(52, 30, 30, 3, O).r(64, 22, 4, 9, O).linija(66, 31, 66, 44, '#c9d1e4');
  for (const x of [14, 34, 86, 106]) for (const y of [38, 66]) p.okvir(x, y, 13, 17, '#59617a', O).r(x + 6, y + 1, 1, 15, BIJELA).r(x + 1, y + 8, 11, 1, BIJELA).r(x - 1, y + 17, 15, 2, O).r(x, y + 17, 13, 1, B.krema);
  p.krug(66, 90, 15, O).r(51, 90, 31, 18, O).krug(66, 90, 13, B.drvo).r(53, 90, 27, 18, B.drvo);
  for (let x = 56; x < 80; x += 5) p.r(x, 80, 1, 28, B.drvoTamno);
  p.okvir(34, 68, 64, 12, OSNOVNE.ploca, O).tekst('Dresovi?', 45, 67, '#ffc247');
}
export function nacrtajSvjetlaSkladista(p: Platno): void {
  for (const [x, y] of [[14, 38], [106, 38], [86, 66]] as const) p.r(x + 1, y + 1, 5, 15, '#ffe27acc').r(x + 7, y + 1, 5, 15, '#ffe27acc');
}

/** Priyin restoran: natpis je žlica, a jelovnik ima dvanaest stupnjeva ljutine. */
export function nacrtajRestoran(p: Platno): void {
  p.r(0, 14, 126, 84, O);
  cigle(p, 1, 15, 124, 82, 1421);
  for (const x of [12, 48, 84]) p.okvir(x, 21, 20, 17, '#59617a', O).r(x + 9, 22, 1, 15, BIJELA).r(x - 1, 38, 22, 2, O);
  // Neonska žlica
  p.okvir(14, 0, 98, 15, '#3a2342', O).tekst('Zlatna žlica', 32, 1, B.neonZuta).krug(23, 7, 4, B.neonZuta).krug(23, 7, 2, '#3a2342').r(98, 7, 10, 2, B.neonRoza);
  p.okvir(8, 50, 68, 34, '#ffe0a0', O).r(41, 51, 1, 32, O).r(6, 84, 72, 3, O).r(8, 84, 68, 1, B.krema);
  for (let x = 6; x < 80; x += 8) p.r(x, 44, 8, 7, (x / 8) % 2 < 1 ? '#e0672f' : B.krema).r(x + 1, 51, 6, 2, (x / 8) % 2 < 1 ? '#e0672f' : B.krema);
  // Lonci u izlogu, svaki ljući od prethodnog
  for (const [x, boja] of [[13, '#f2b632'], [27, '#e8842f'], [47, '#d8432f'], [61, '#a02a3a']] as const) p.r(x, 70, 12, 13, O).r(x + 1, 74, 10, 8, B.zeljezoSvijetlo).r(x + 1, 71, 10, 3, boja).r(x + 4, 63, 1, 5, '#ffffffaa').r(x + 7, 61, 1, 6, '#ffffffaa');
  p.okvir(88, 50, 24, 48, '#a83c5c', O).okvir(92, 55, 16, 18, '#ffe0a0', O).r(107, 78, 2, 3, B.mjed).r(94, 86, 12, 1, '#7a2440');
}
export function nacrtajSvjetlaRestorana(p: Platno): void {
  p.r(9, 53, 32, 30, '#ffe27a88').r(43, 53, 32, 30, '#ffe27a88').tekst('Zlatna žlica', 32, 1, '#fff6c9');
}

/** Ulica u kojoj se jede do kasno, i natpisi koji to ne kriju. */
export function nacrtajNeon(p: Platno): void {
  p.r(0, 8, 108, 92, O);
  cigle(p, 1, 9, 52, 90, 1431, '#80504a');
  cigle(p, 54, 9, 53, 90, 1432, '#6d5a6e');
  p.r(53, 8, 1, 92, O);
  p.okvir(6, 14, 42, 15, '#2a1a38', O).tekst('Curry', 13, 15, B.neonRoza).okvir(60, 18, 40, 15, '#2a1a38', O).tekst('Naan', 68, 19, B.neonPlava);
  p.okvir(5, 38, 11, 34, '#2a1a38', O);
  for (const [y, boja] of [[41, B.neonZuta], [51, B.neonRoza], [61, B.neonPlava]] as const) p.krug(10, y + 3, 3, boja).krug(10, y + 3, 1, '#2a1a38');
  p.okvir(22, 40, 26, 30, '#ffe0a0', O).r(34, 41, 1, 28, O).okvir(60, 42, 38, 26, '#ffd0b0', O).r(79, 43, 1, 24, O);
  p.okvir(24, 74, 18, 26, '#25564a', O).okvir(70, 74, 18, 26, '#2c3f7c', O).r(39, 86, 1, 2, B.mjed).r(85, 86, 1, 2, B.mjed);
  for (const x of [27, 40]) p.r(x, 62, 5, 7, O).r(x + 1, 59, 3, 3, '#5a4857');
  for (const x of [65, 88]) p.r(x, 60, 5, 7, O).r(x + 1, 57, 3, 3, '#5a4857');
}
export function nacrtajSvjetlaNeona(p: Platno): void {
  p.r(4, 12, 46, 19, '#ff5fa233').tekst('Curry', 13, 15, '#ffd0e4').r(58, 16, 44, 19, '#5fe0ff33').tekst('Naan', 68, 19, '#e0faff');
}

/** Zastoj još od ručka. Vozači su se dosad već i sprijateljili. */
export function nacrtajZastoj(p: Platno): void {
  const auto = (x: number, boja: string, tamna: string) => {
    p.r(x, 34, 44, 14, O).trapez(x + 10, 22, x + 5, 33, 22, 13, O).r(x + 1, 35, 42, 11, boja).trapez(x + 11, 20, x + 7, 29, 23, 12, '#a9c4d6').r(x + 21, 23, 2, 12, O).r(x + 1, 41, 42, 2, tamna);
    p.krug(x + 9, 48, 5, O).krug(x + 9, 48, 2, '#c9d1e4').krug(x + 35, 48, 5, O).krug(x + 35, 48, 2, '#c9d1e4').r(x + 41, 37, 3, 3, B.neonZuta).r(x, 37, 2, 3, '#d8342f');
  };
  auto(0, '#3f7a8c', '#2c5a6a');
  auto(56, '#c9973f', '#9a6f2a');
  // Netko je na haubi rasprostro doručak.
  p.r(66, 29, 0, 0, O).okvir(14, 17, 18, 5, BIJELA, O).r(17, 14, 4, 4, '#d8432f').r(24, 15, 5, 2, '#e8b56a');
  p.r(47, 4, 2, 44, O).okvir(36, 0, 26, 21, '#ffd23f', O).r(48, 4, 2, 9, O).r(48, 15, 2, 2, O);
}

/** Praline na postolju, svaka sa svojim papirićem i, navodno, imenom. */
export function nacrtajPraline(p: Platno): void {
  p.r(4, 10, 3, 44, O).r(57, 10, 3, 44, O);
  for (let i = 0; i < 8; i++) p.r(i * 8, 8, 8, 8, i % 2 ? BIJELA : '#8a5bb0').r(1 + i * 8, 16, 6, 2, i % 2 ? BIJELA : '#8a5bb0');
  p.r(0, 7, 64, 1, O).r(0, 32, 64, 22, O).r(1, 33, 62, 3, '#e9d2f0').r(1, 36, 62, 17, '#6a3a86').tekst('Pralinke', 12, 38, B.mjedSvijetla);
  for (const [x, y] of [[8, 27], [18, 27], [28, 27], [38, 27], [48, 27], [13, 21], [23, 21], [33, 21], [43, 21]] as const) p.r(x, y, 8, 6, O).r(x + 1, y + 3, 6, 2, BIJELA).r(x + 2, y + 1, 4, 3, B.cokolada).r(x + 2, y + 1, 2, 1, B.cokoladaSvijetla);
}

/** Željezni most iz vremena kad se i na zakovice pazilo. */
export function nacrtajMost(p: Platno): void {
  const luk = (x: number) => 40 - Math.round(30 * Math.sin((x / 139) * Math.PI));
  for (let x = 0; x < 140; x++) {
    const y = luk(x);
    p.r(x, y, 1, 4, O).r(x, y + 1, 1, 2, '#8c3f4c').r(x, y + 20, 1, 8, O).r(x, y + 21, 1, 5, '#a84d58').r(x, y + 21, 1, 1, '#d07a7a');
  }
  for (let x = 4; x < 138; x += 11) p.r(x, luk(x), 2, 22, O).linija(x + 2, luk(x) + 19, Math.min(139, x + 11), luk(Math.min(139, x + 11)) + 3, '#6a3040');
  for (const x of [0, 128]) p.r(x, 32, 12, 38, O).r(x + 1, 33, 10, 36, B.kamen).r(x + 1, 33, 10, 2, B.kamenSvijetli).r(x + 4, 24, 4, 8, O).r(x + 5, 25, 2, 6, B.mjed);
}

/** Kućica čuvara ustave: sat na njoj ide, ali se ne žuri. */
export function nacrtajKucicu(p: Platno): void {
  p.r(58, 0, 9, 16, O).r(59, 1, 7, 15, B.ciglaTamna).poligon([[0, 26], [14, 9], [66, 9], [80, 26]], () => O).poligon([[4, 25], [16, 11], [64, 11], [76, 25]], (_x, y) => (y % 4 < 1 ? B.skriljevacTamni : B.skriljevac));
  p.r(4, 25, 72, 49, O).r(5, 26, 70, 48, '#f0e4d0').r(5, 26, 70, 2, '#d5c5b4').r(5, 66, 70, 8, '#25564a');
  p.okvir(11, 34, 22, 20, '#59617a', O).r(21, 35, 1, 18, BIJELA).r(12, 43, 20, 1, BIJELA).r(9, 54, 26, 5, O).r(10, 55, 24, 3, '#25564a');
  for (let x = 12; x < 33; x += 5) p.r(x, 51, 3, 3, x % 2 ? '#e8697a' : B.neonZuta);
  p.okvir(44, 34, 20, 40, '#25564a', O).r(47, 38, 14, 12, '#ffe0a0').r(61, 57, 2, 2, B.mjed).krug(40, 18, 5, O).krug(40, 18, 4, BIJELA).r(40, 15, 1, 4, O).r(40, 18, 3, 1, O);
}
export function nacrtajSvjetlaKucice(p: Platno): void {
  p.r(12, 35, 9, 8, '#ffe27acc').r(22, 35, 10, 8, '#ffe27acc').r(12, 44, 9, 9, '#ffe27acc').r(22, 44, 10, 9, '#ffe27acc').r(47, 38, 14, 12, '#fff6c9');
}

/** Vitao i crno-bijela greda ustave. */
export function nacrtajVitao(p: Platno): void {
  p.r(22, 18, 78, 9, O).r(23, 19, 76, 7, '#2f3a4a').r(84, 19, 15, 7, BIJELA).r(23, 19, 76, 1, B.zeljezoSvijetlo).r(26, 26, 7, 20, O).r(27, 26, 5, 19, B.drvo);
  p.r(6, 26, 12, 20, O).r(7, 27, 10, 18, B.zeljezo).r(7, 27, 10, 2, B.zeljezoSvijetlo).krug(12, 20, 10, O).krug(12, 20, 8, '#c9973f').krug(12, 20, 5, O).krug(12, 20, 4, B.zeljezo);
  p.r(11, 10, 3, 21, O).r(2, 19, 21, 3, O).r(12, 11, 1, 19, B.mjed).r(3, 20, 19, 1, B.mjed).krug(12, 20, 2, B.mjedSvijetla);
}

/** Uski brod sa strane, privezan uz put: dvadeset metara doma i vrta. */
export function nacrtajBrod(p: Platno, vrsta: number): void {
  const { trup, kabina, ukras } = BRODOVI[vrsta]!;
  p.trapez(0, 150, 7, 136, 13, 9, O).trapez(3, 144, 8, 134, 14, 7, trup).r(8, 15, 134, 1, ukras).r(4, 11, 10, 3, O).r(138, 10, 9, 4, O);
  p.r(18, 1, 108, 13, O).r(19, 2, 106, 11, kabina).r(19, 2, 106, 1, '#ffffff66').r(22, 4, 100, 1, ukras).r(22, 11, 100, 1, ukras);
  for (let x = 28; x < 118; x += 18) p.krug(x + 4, 8, 3, O).krug(x + 4, 8, 2, '#ffe0a0');
  for (const x of [38, 74, 106]) p.r(x, -1, 8, 3, O).r(x + 1, 0, 6, 1, '#e8697a').r(x + 3, -1, 2, 1, '#8fd48a');
  p.r(130, 3, 2, 9, O).r(128, 2, 8, 2, O);
}

/* ---------- Priyin kombi ---------- */

export const KOMBI_CURRY = { sirina: 110, visina: 60 };

/** @param vozi U vožnji su prozori prozirni, pa se kroz njih vide pravi likovi. */
export function nacrtajKombi(p: Platno, vozi: boolean): void {
  // Na krovu je lonac, jer drugdje nije stao
  p.r(28, 0, 26, 12, O).r(29, 3, 24, 8, B.zeljezoSvijetlo).r(29, 3, 24, 1, '#c9d1e4').r(27, 1, 28, 3, O).r(28, 1, 26, 1, '#c9d1e4').r(39, -1, 4, 3, O);
  p.r(3, 10, 74, 40, O).poligon([[76, 10], [88, 12], [98, 28], [109, 32], [109, 50], [76, 50]], () => O);
  p.r(4, 11, 72, 38, '#f2a53a').poligon([[76, 11], [87, 13], [97, 29], [108, 33], [108, 49], [76, 49]], () => '#f2a53a').r(4, 11, 72, 2, '#ffd07a');
  p.r(4, 38, 104, 5, '#a83c5c').r(4, 38, 104, 1, '#d9688a').r(4, 47, 104, 2, '#c97a24');
  const prozor = (x: number, y: number, w: number, h: number) => {
    p.r(x - 1, y - 1, w + 2, h + 2, O);
    if (vozi) p.izbrisi(x, y, w, h);
    else p.r(x, y, w, h, '#59617a').linija(x + 2, y + h - 3, x + 8, y + 2, '#8c93ad');
  };
  prozor(12, 17, 24, 16);
  prozor(66, 17, 20, 16);
  p.r(87, 18, 1, 14, O).poligon([[88, 18], [95, 31], [88, 31]], () => '#a9c4d6');
  // Žlica preko cijele stranice, u mjerilu 1 : 1 milja
  p.krug(45, 26, 6, O).krug(45, 26, 5, BIJELA).krug(45, 26, 3, '#d9cfe0').r(50, 25, 14, 3, O).r(50, 26, 13, 1, BIJELA);
  p.r(105, 35, 4, 5, O).r(105, 36, 3, 3, '#ffe9a8').r(3, 35, 2, 5, '#d8342f').r(1, 46, 6, 4, O).r(103, 45, 7, 4, O).r(68, 36, 5, 1, O);
  for (const x of [22, 88]) p.krug(x, 50, 9, O).krug(x, 50, 7, '#3b3346').krug(x, 50, 4, '#c9d1e4').krug(x, 50, 1, O);
}

/* ---------- Mini igra odozgo ---------- */

/** Brod odozgo, pramac gleda udesno. Kadar je boja. */
export function nacrtajBrodOdozgo(p: Platno, kadar: number): void {
  const { trup, kabina, ukras } = BRODOVI[kadar]!;
  p.r(2, 2, 34, 11, O).r(0, 4, 4, 7, O).poligon([[35, 2], [40, 3], [46, 7], [46, 8], [40, 12], [35, 13]], () => O);
  p.r(2, 3, 34, 9, trup).r(1, 5, 2, 5, trup).poligon([[35, 3], [40, 4], [45, 7], [45, 8], [40, 11], [35, 12]], () => trup).r(3, 3, 33, 1, ukras).r(3, 11, 33, 1, ukras);
  p.r(8, 4, 24, 7, O).r(9, 5, 22, 5, kabina).r(9, 5, 22, 1, '#ffffff77');
  for (const x of [12, 19, 26]) p.r(x, 6, 3, 3, x === 19 ? '#8fd48a' : ukras).r(x + 1, 7, 1, 1, x === 19 ? '#e8697a' : O);
  p.r(39, 6, 3, 3, ukras);
}

/** Patka odozgo; kadar 1 uvrijeđeno odleti. */
export function nacrtajPatku(p: Platno, kadar: number): void {
  if (kadar) p.r(0, 4, 13, 4, O).r(1, 5, 11, 2, '#8a6a52').r(0, 3, 3, 2, O).r(10, 3, 3, 2, O);
  p.krug(6, 7, 4, O).krug(6, 7, 3, '#8a6a52').r(4, 8, 5, 1, '#6d5040').krug(6, 3, 2, O).krug(6, 3, 1, '#2f7a5a').r(5, 0, 3, 1, '#ffb63d').r(4, 5, 5, 1, BIJELA);
}

/** Jedna vrata ustave, gledana odozgo; druga su zrcalna. */
export function nacrtajVrata(p: Platno): void {
  p.r(0, 0, 8, 24, O).r(1, 0, 6, 23, '#2f3a4a').r(1, 0, 2, 23, B.zeljezoSvijetlo).r(1, 17, 6, 6, BIJELA);
  for (const y of [4, 11]) p.r(1, y, 6, 1, B.mjed);
}

/** Pločice za kanal: voda, trava i kameni rub crtaju se iz koda mini igre ovim bojama. */
export const KANAL = { voda: B.voda, vodaSvijetla: B.vodaSvijetla, vodaTamna: B.vodaTamna, rub: B.kamenSvijetli, put: B.kamen, putTamni: B.kamenTamni, trava: '#6f9a5c', travaTamna: '#527a4c', travaSvijetla: '#92b96e' };

/** Što stoji uz kanal: 0 drvo, 1 grm, 2 klupa, 3 krov kućice. */
export function nacrtajUzKanal(p: Platno, kadar: number): void {
  if (kadar === 0) p.krug(12, 13, 11, O).krug(12, 12, 10, '#4b7a4c').krug(9, 9, 5, '#6fa05c').krug(15, 15, 3, '#3a6242').r(7, 6, 2, 1, '#a5cc80');
  else if (kadar === 1) p.krug(12, 13, 6, O).krug(12, 13, 5, '#5c8c52').r(9, 10, 2, 2, '#e8697a').r(14, 13, 2, 2, B.neonZuta).r(11, 16, 2, 1, '#e8697a');
  else if (kadar === 2) p.r(3, 9, 19, 8, O).r(4, 10, 17, 2, B.drvo).r(4, 13, 17, 3, B.drvo).r(4, 10, 17, 1, '#b87a48');
  else p.r(0, 2, 24, 20, O).r(1, 3, 22, 9, B.skriljevac).r(1, 12, 22, 9, B.skriljevacTamni).r(1, 12, 22, 1, O).r(16, 5, 4, 4, O).r(17, 6, 2, 2, B.cigla);
}

/* ---------- Sitni posao: pralinke ---------- */

export function nacrtajKuhinju(p: Platno): void {
  p.r(0, 0, 320, 164, '#e9d2f0');
  for (let y = 0; y < 100; y += 14) for (let x = (y / 14) % 2 ? -10 : 0; x < 320; x += 20) p.r(x, y, 19, 13, '#f4e4f7').r(x, y, 19, 1, '#ffffff');
  for (const [x, boja] of [[14, '#c27453'], [40, '#e0a83f'], [66, '#c27453']] as const) p.r(x + 8, 20, 2, 9, O).krug(x + 9, 36, 9, O).krug(x + 9, 36, 7, boja).krug(x + 7, 34, 3, '#ffffff66');
  p.r(4, 18, 88, 3, O).r(0, 100, 320, 64, O).r(0, 101, 320, 4, '#c8c4cf').r(0, 105, 320, 59, '#8a5bb0');
  for (let x = 20; x < 320; x += 60) p.okvir(x, 118, 40, 36, '#7a4aa0', O).r(x + 17, 128, 6, 2, B.mjedSvijetla);
}

/** Bakreni kotao pun čokolade; zlatna crta na pralinki mora stići do ruba. */
export function nacrtajKotao(p: Platno): void {
  p.trapez(0, 104, 14, 76, 6, 48, O).trapez(2, 100, 16, 72, 7, 45, '#c27453').trapez(8, 8, 18, 8, 12, 36, '#e8a57c').r(0, 3, 104, 6, O).r(1, 4, 102, 3, '#e8a57c').r(6, 6, 92, 7, O).r(7, 7, 90, 6, B.cokolada).r(12, 8, 30, 1, B.cokoladaSvijetla).r(60, 10, 22, 1, B.cokoladaSvijetla);
}

/** Pralinka na vilici: kadar 0 gola, 1 umočena, 2 utopljena. */
export function nacrtajPralinku(p: Platno, kadar: number): void {
  p.r(10, 0, 1, 14, O).r(15, 0, 1, 14, O).r(9, 12, 8, 2, O);
  p.r(2, 14, 22, 20, O).r(1, 17, 24, 14, O).r(3, 15, 20, 18, kadar === 2 ? B.cokolada : B.krema).r(2, 18, 22, 12, kadar === 2 ? B.cokolada : B.krema);
  if (kadar < 2) p.r(6, 16, 6, 1, BIJELA).r(3, 19, 20, 1, B.mjed);
  if (kadar === 1) p.r(3, 20, 20, 13, B.cokolada).r(2, 21, 22, 9, B.cokolada).r(5, 22, 7, 2, B.cokoladaSvijetla).r(9, 27, 9, 1, B.cokoladaSvijetla);
  if (kadar === 2) p.r(5, 17, 7, 2, B.cokoladaSvijetla).r(9, 26, 9, 1, B.cokoladaSvijetla);
}

/** Suvenir: mali mjedeni ključ od ustave. */
export function nacrtajKljuc(p: Platno): void {
  p.r(0, 0, 32, 32, '#7fa6a2').r(0, 25, 32, 7, '#54787a').krug(16, 14, 12, '#a9cbc4');
  p.krug(16, 8, 6, O).krug(16, 8, 5, B.mjed).krug(16, 8, 2, O).krug(16, 8, 1, '#a9cbc4').r(13, 4, 3, 1, B.mjedSvijetla).r(14, 13, 5, 15, O).r(15, 13, 3, 14, B.mjed).r(15, 13, 1, 14, B.mjedSvijetla);
  p.r(18, 19, 6, 4, O).r(18, 20, 5, 2, B.mjed).r(18, 24, 5, 4, O).r(18, 25, 4, 2, B.mjed);
}
