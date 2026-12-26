import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const STAKLO = '#a9d8e6';
const STAKLO_TAMNO = '#7fb4cc';
const BIJELA = '#fffaf0';

/** Irska: smaragd i cigla, kamen i jutarnja magla nad rijekom. */
const I = {
  cigla: '#b8543f',
  ciglaSvijetla: '#d97558',
  ciglaTamna: '#8c3a3b',
  smaragd: '#1f9a6a',
  smaragdSvijetli: '#5fd09a',
  smaragdTamni: '#136552',
  kamen: '#c6c1cf',
  kamenSvijetli: '#e9e4e6',
  kamenTamni: '#9790ab',
  rijeka: '#4f8fae',
  rijekaTamna: '#3b7399',
  rijekaSjaj: '#b4e2ee',
  magla: '#a9cbdf',
  maglaTamna: '#8bb2cd',
  asfalt: '#575472',
  asfaltTamni: '#454160',
  asfaltMokri: '#7f86a8',
};
/** Žaruljice idu ovim redom; svaki kadar upali svaku drugu. */
const ZARULJE = ['#ff5a4f', '#ffd84a', '#5fe08a', '#6fc4ff'];

export type Vrata = 'crvena' | 'zuta' | 'plava' | 'zelena' | 'ljubicasta';
const BOJE_VRATA: Record<Vrata, [osnovna: string, svijetla: string]> = {
  crvena: ['#d8342f', '#ff7a62'],
  zuta: ['#f2b632', '#ffe27a'],
  plava: ['#2f63c4', '#6f9cec'],
  zelena: ['#1f9a6a', '#5fd09a'],
  ljubicasta: ['#8a5bb0', '#b98fd8'],
};

/* ---------- Slojevi pozadine ---------- */

/** Brda u izmaglici i obris grada: dimnjaci, zvonik, kupola i igla. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(201);
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(72 + 8 * Math.sin(x / 58 + 1) + 3 * Math.sin(x / 19));
    p.r(x, y, 1, 180 - y, '#bfdcea');
  }
  for (let x = -4; x < sirina; ) {
    const w = 11 + Math.floor(rnd() * 13);
    const y = 92 - Math.floor(rnd() * 15);
    p.r(x, y, w, 180 - y, rnd() < 0.5 ? I.magla : I.maglaTamna);
    for (let d = x + 2; d < x + w - 3; d += 6) p.r(d, y - 3, 3, 3, I.maglaTamna);
    x += w;
  }
  // Zvonik
  p.r(92, 58, 12, 60, I.maglaTamna).trapez(97, 2, 91, 14, 36, 23, I.maglaTamna).r(97, 31, 2, 6, I.maglaTamna).r(96, 33, 4, 1, I.maglaTamna);
  // Kupola na stupovima
  p.krug(246, 66, 13, I.maglaTamna).r(232, 66, 29, 7, I.maglaTamna).r(235, 73, 23, 40, I.magla).r(245, 46, 3, 9, I.maglaTamna);
  for (let x = 236; x < 258; x += 5) p.r(x, 74, 2, 16, I.maglaTamna);
  // Igla tanka kao Matin plan
  p.trapez(352, 1, 351, 3, 22, 70, I.maglaTamna);
  p.r(0, 108, sirina, 72, I.maglaTamna);
}

function dimnjak(p: Platno, x: number, y: number): void {
  p.okvir(x, y, 9, 9, I.ciglaTamna, O);
  for (const d of [1, 5]) p.r(x + d, y - 3, 3, 3, O).r(x + d + 1, y - 3, 1, 3, '#e0a070');
}

/** Bijeli željezni most za pješake. */
function zeljezniMost(p: Platno, x: number, w: number): void {
  const luk = (i: number) => Math.round(111 - 15 * Math.sin((i / w) * Math.PI));
  for (let i = 0; i <= w; i++) {
    const y = luk(i);
    p.r(x + i, y, 1, 4, O).r(x + i, y + 1, 1, 2, BIJELA);
    if (i % 6 === 0) p.r(x + i, y - 8, 1, 8, O);
    p.r(x + i, y - 9, 1, 1, BIJELA).r(x + i, y - 10, 1, 1, O);
    // Odraz u rijeci
    if (i % 3) p.r(x + i, 246 - y - 8, 1, 1, I.rijekaSjaj);
  }
  for (const s of [Math.round(w * 0.3), Math.round(w * 0.7)]) {
    const y = luk(s) - 20;
    p.r(x + s, y, 1, 20, O).okvir(x + s - 2, y - 5, 5, 6, '#ffe58a', O);
  }
}

/** Kameni most s tri luka. */
function kameniMost(p: Platno, x: number, w: number): void {
  p.r(x, 98, w, 27, O).r(x + 1, 99, w - 2, 25, I.kamen).r(x - 3, 95, w + 6, 5, O).r(x - 2, 96, w + 4, 3, I.kamenSvijetli);
  for (let i = 0; i < 3; i++) {
    const cx = x + Math.round((w * (i + 0.5)) / 3);
    const r = Math.round(w / 7);
    p.krug(cx, 116, r + 1, O).r(cx - r - 1, 116, r * 2 + 3, 10, O).krug(cx, 116, r, I.rijekaTamna).r(cx - r, 116, r * 2 + 1, 10, I.rijekaTamna);
    p.r(cx - 1, 116 - r - 3, 3, 3, I.kamenSvijetli);
  }
  for (let i = 8; i < w; i += 24) p.r(x + i, 82, 1, 14, O).okvir(x + i - 2, 78, 5, 6, '#ffe58a', O);
}

/** Druga obala: red ciglenih kuća, zid keja, rijeka i dva mosta. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(202);
  const zidovi = [I.cigla, I.ciglaSvijetla, '#c98f72', I.ciglaTamna, '#d9c3b0'];
  const izlozi = [I.smaragd, '#2f63c4', '#f2b632', '#8a5bb0', '#d8342f'];
  for (let x = -5, i = 0; x < sirina; i++) {
    const w = 23 + Math.floor(rnd() * 9);
    const y = 108 - 34 - Math.floor(rnd() * 13);
    dimnjak(p, x + (i % 2 ? 3 : w - 11), y - 7);
    p.okvir(x, y, w, 110 - y, zidovi[(i * 2 + Math.floor(rnd() * 2)) % 5]!, O).r(x + 1, y + 1, w - 2, 2, I.kamenSvijetli);
    for (let py = y + 6; py < 94; py += 10) {
      for (let px = x + 4; px < x + w - 5; px += 7) p.r(px, py, 4, 6, BIJELA).r(px + 1, py + 1, 2, 4, rnd() < 0.3 ? '#ffe58a' : '#6b7a9e');
    }
    p.r(x + 1, 98, w - 2, 10, izlozi[i % 5]!).r(x + 3, 101, w - 10, 6, '#ffe9a8').r(x + w - 6, 100, 3, 8, O);
    x += w - 1;
  }
  // Zid keja i ljestve do vode
  p.r(0, 108, sirina, 8, O).r(0, 109, sirina, 6, I.kamen).r(0, 109, sirina, 1, I.kamenSvijetli);
  for (let x = 0; x < sirina; x += 9) p.r(x, 111 + (x % 2), 5, 1, I.kamenTamni);
  // Rijeka u kojoj titraju boje izloga
  p.r(0, 116, sirina, 64, I.rijeka);
  for (let i = 0; i < sirina / 2; i++) {
    const y = 117 + Math.floor(rnd() * 24);
    const boja = rnd() < 0.18 ? izlozi[Math.floor(rnd() * 5)]! : rnd() < 0.55 ? I.rijekaTamna : I.rijekaSjaj;
    p.r(rnd() * sirina, y, 3 + rnd() * 9, 1, boja);
  }
  zeljezniMost(p, 176, 96);
  kameniMost(p, 372, 112);
  zeljezniMost(p, 590, 96);
}

/** Zid uz rijeku, široke kamene ploče i cesta još mokra od noći. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(203);
  p.r(0, 131, sirina, 12, O).r(0, 132, sirina, 10, I.kamen).r(0, 132, sirina, 2, I.kamenSvijetli);
  for (let y = 135, red = 0; y < 142; y += 3, red++) {
    p.r(0, y, sirina, 1, I.kamenTamni);
    for (let x = red % 2 ? 7 : 0; x < sirina; x += 14) p.r(x, y, 1, 3, I.kamenTamni);
  }
  for (const x of [430, 716]) p.krug(x, 137, 4, O).krug(x, 137, 3, '#ff6a4a').krug(x, 137, 1, I.kamen).r(x - 3, 137, 1, 1, BIJELA).r(x + 3, 137, 1, 1, BIJELA);

  p.r(0, 142, sirina, 13, '#b7b0c2').r(0, 142, sirina, 1, I.kamenTamni);
  for (let y = 146, red = 0; y < 155; y += 4, red++) {
    p.r(0, y, sirina, 1, '#a099b0');
    for (let x = red % 2 ? 12 : 0; x < sirina; x += 24) p.r(x, y, 1, 4, '#a099b0');
  }
  for (let i = 0; i < sirina / 9; i++) p.r(rnd() * sirina, 143 + rnd() * 11, 2 + rnd() * 4, 1, rnd() < 0.5 ? '#c9c3d2' : '#a9a2b8');
  p.r(0, 155, sirina, 2, I.kamenSvijetli).r(0, 157, sirina, 1, O);

  p.r(0, 158, sirina, 22, I.asfalt);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 163 + rnd() * 15, 1 + rnd() * 3, 1, I.asfaltTamni);
  for (let i = 0; i < sirina / 22; i++) p.r(rnd() * sirina, 164 + rnd() * 14, 6 + rnd() * 12, 1, I.asfaltMokri);
  p.r(0, 158, sirina, 1, I.asfaltTamni).r(0, 179, sirina, 1, '#e8b43c');
}

/* ---------- Kuće ---------- */

function opeke(p: Platno, x: number, y: number, w: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(x, y, w, h, I.cigla);
  for (let i = 0; i < (w * h) / 34; i++) {
    p.r(x + rnd() * (w - 4), y + Math.floor(rnd() * (h / 2)) * 2, 4, 1, rnd() < 0.5 ? I.ciglaTamna : I.ciglaSvijetla);
  }
}

/** Visok prozor s bijelim letvicama. */
function prozor(p: Platno, x: number, y: number, h: number, svijetli = false): void {
  p.okvir(x, y, 10, h, svijetli ? '#ffe9a8' : STAKLO, O).r(x + 1, y + 1, 8, 1, BIJELA).r(x + 1, y + 1, 1, h - 2, BIJELA).r(x + 8, y + 1, 1, h - 2, BIJELA);
  p.r(x + 4, y + 1, 2, h - 2, BIJELA).r(x + 1, y + (h >> 1), 8, 1, BIJELA);
  if (!svijetli) p.r(x + 6, y + (h >> 1) + 1, 2, (h >> 1) - 2, STAKLO_TAMNO);
  p.r(x - 1, y + h, 12, 2, O).r(x, y + h, 10, 1, I.kamenSvijetli);
}

/** Dublinska kuća u nizu; svaka ima vrata druge boje, jer se inače ne zna čija je koja. */
export function nacrtajKucu(p: Platno, boja: Vrata): void {
  const [vrata, svijetla] = BOJE_VRATA[boja];
  const sjeme = boja.length * 7 + 200;
  dimnjak(p, 5, 3);
  dimnjak(p, 46, 3);
  p.r(0, 11, 60, 81, O);
  opeke(p, 1, 15, 58, 76, sjeme);
  p.r(1, 12, 58, 3, I.kamenSvijetli).r(1, 15, 58, 1, I.kamenTamni);
  for (const [i, x] of [6, 25, 44].entries()) {
    prozor(p, x, 19, 12);
    prozor(p, x, 37, 18, (i + boja.length) % 3 === 0);
  }
  p.r(1, 60, 58, 2, I.kamenSvijetli).r(1, 62, 58, 1, I.kamenTamni);
  prozor(p, 7, 66, 16, boja === 'zuta');
  // Vrata s lepezastim prozorom, stupovima i vijencem
  p.krug(43, 69, 9, O).krug(43, 69, 8, BIJELA).krug(43, 69, 6, '#ffe9a8');
  for (const [dx, dy] of [[-5, -3], [0, -6], [5, -3]] as const) p.linija(43, 69, 43 + dx, 69 + dy, BIJELA);
  p.r(33, 69, 21, 23, O).r(34, 69, 3, 22, BIJELA).r(50, 69, 3, 22, BIJELA).r(38, 70, 11, 21, vrata).r(38, 70, 11, 1, svijetla).r(38, 70, 1, 21, svijetla);
  p.krug(43, 75, 3, I.smaragdTamni).krug(43, 75, 1, vrata).r(42, 77, 3, 1, '#d8342f').r(47, 81, 1, 2, '#ffe27a').r(41, 84, 5, 1, '#ffe27a');
  // Stuba i crna ograda ispod prozora
  p.r(31, 89, 25, 3, O).r(32, 89, 23, 2, I.kamenSvijetli);
  p.r(2, 82, 28, 1, O).r(2, 90, 28, 1, O);
  for (let x = 3; x < 30; x += 4) p.r(x, 80, 1, 12, O);
}

export function nacrtajSvjetlaKuce(p: Platno): void {
  p.krug(43, 69, 6, '#fff6c9');
  for (const x of [7, 45]) p.r(x, 38, 8, 16, '#ffe27acc');
  p.r(8, 67, 8, 14, '#ffe27acc');
}

/** Izlaz iz zgrade aerodroma, sa šalterom na kojem Aoife ima loše vijesti. */
export function nacrtajAerodrom(p: Platno): void {
  p.r(4, 14, 136, 64, O).r(5, 15, 134, 62, '#dfe6ee');
  // Ostakljeno pročelje u kojem se vidi nebo
  p.okvir(8, 24, 78, 53, STAKLO, O);
  for (let x = 21; x < 84; x += 13) p.r(x, 24, 1, 53, O);
  p.r(8, 41, 78, 1, O);
  for (const [x, y] of [[11, 28], [37, 27], [50, 45], [63, 29], [24, 46]] as const) p.linija(x, y + 9, x + 8, y + 1, '#e9fbff').linija(x + 1, y + 9, x + 9, y + 1, '#e9fbff');
  p.r(9, 66, 76, 10, STAKLO_TAMNO);
  // Klizna vrata
  p.okvir(34, 48, 27, 29, '#d3eef5', O).r(47, 48, 1, 29, O).r(44, 61, 2, 5, O).r(49, 61, 2, 5, O);
  // Šalter
  p.okvir(94, 31, 40, 46, '#c3cede', O).okvir(97, 36, 34, 24, '#33456e', O).r(94, 59, 40, 4, O).r(95, 60, 38, 2, BIJELA);
  p.r(95, 67, 38, 3, I.smaragd).okvir(100, 39, 15, 9, OSNOVNE.plocaTamna, O).r(102, 41, 8, 1, '#ffc247').r(102, 43, 11, 1, '#a9bfe8').r(102, 45, 6, 1, '#ff8a62');
  // Nadstrešnica i natpis
  p.trapez(3, 138, 0, 144, 9, 6, O).trapez(4, 136, 2, 140, 10, 4, '#f6f8fb').r(2, 13, 140, 1, '#b9c4d4');
  p.okvir(16, 0, 62, 13, OSNOVNE.ploca, O).tekst('Odlasci', 34, 0, OSNOVNE.krema);
  // Sličica aviona koji polijeće
  p.mapa(['.....#.....', '#....##....', '##...###...', '###########', '##...###...', '#....##....', '.....#.....'], { '#': '#ffc247' }, 20, 3);
}

/** Zalogajnica sa smaragdnim izlogom i loncem koji ne prestaje kuhati. */
export function nacrtajJuhu(p: Platno): void {
  dimnjak(p, 76, 3);
  p.r(2, 11, 90, 63, O);
  opeke(p, 3, 15, 88, 20, 231);
  p.r(3, 12, 88, 3, I.kamenSvijetli);
  for (const x of [12, 42, 72]) {
    p.okvir(x, 18, 10, 13, STAKLO, O).r(x + 4, 18, 2, 13, BIJELA).r(x - 2, 30, 14, 3, O).r(x - 1, 30, 12, 2, '#a5623f');
    for (let i = 0; i < 6; i++) p.r(x - 1 + i * 2, 28 + (i % 2), 2, 2, i % 3 ? I.smaragd : '#ff5a4f');
  }
  p.r(3, 35, 88, 38, I.smaragd).r(3, 35, 88, 1, I.smaragdSvijetli).r(3, 68, 88, 5, I.smaragdTamni);
  p.okvir(8, 36, 78, 13, I.smaragdTamni, O).tekst('Juha i kruh', 21, 36, '#ffd84a');
  p.okvir(8, 51, 46, 17, '#ffe9a8', O).r(30, 51, 1, 17, O);
  // U izlogu lonac i kruh
  p.r(14, 59, 13, 8, O).r(15, 60, 11, 6, '#d8342f').r(13, 58, 15, 2, O).krug(18, 55, 1, BIJELA).krug(22, 53, 1, BIJELA);
  p.krug(39, 64, 4, O).krug(39, 64, 3, '#d98a5b').krug(47, 64, 4, O).krug(47, 64, 3, '#d98a5b').r(34, 65, 19, 2, '#a5623f').r(37, 62, 4, 1, '#ffd08a').r(45, 62, 4, 1, '#ffd08a');
  p.okvir(62, 50, 17, 24, I.smaragdTamni, O).okvir(65, 53, 11, 10, '#ffe9a8', O).r(75, 66, 1, 2, '#ffd84a');
}

export function nacrtajSvjetlaJuhe(p: Platno): void {
  p.tekst('Juha i kruh', 21, 36, '#fff6c9').r(9, 52, 21, 5, '#fff6c9').r(31, 52, 22, 7, '#fff6c9').r(66, 54, 9, 8, '#fff6c9');
}

/** Sredina sata na zabatu, od gornjeg lijevog ruba pošte. */
export const SAT_POSTE = { x: 76, y: 17 };

/** Poštanska zgrada: kroz otvorena vrata viri traka s paketima. */
export function nacrtajPostu(p: Platno): void {
  p.trapez(62, 28, 40, 72, 2, 20, O).trapez(63, 26, 43, 66, 3, 18, I.cigla);
  p.r(2, 21, 148, 61, O);
  opeke(p, 3, 26, 146, 55, 241);
  p.r(0, 20, 152, 6, O).r(1, 21, 150, 4, I.kamenSvijetli).r(1, 24, 150, 1, I.kamenTamni);
  const { x, y } = SAT_POSTE;
  p.krug(x, y, 9, O).krug(x, y, 8, '#ffc247').krug(x, y, 6, BIJELA);
  for (const [dx, dy] of [[0, -5], [5, 0], [0, 5], [-5, 0]] as const) p.r(x + dx, y + dy, 1, 1, O);
  p.okvir(8, 29, 52, 14, I.smaragdTamni, O).tekst('Pošta', 25, 29, '#ffd84a').okvir(13, 33, 9, 6, BIJELA, O).linija(14, 34, 17, 36, O).linija(20, 34, 17, 36, O);
  for (const px of [12, 38]) {
    p.krug(px + 7, 54, 8, O).okvir(px - 1, 54, 17, 20, STAKLO, O).krug(px + 7, 54, 7, STAKLO).r(px + 7, 47, 1, 26, BIJELA).r(px, 60, 15, 1, BIJELA).r(px - 3, 74, 21, 2, I.kamenSvijetli);
  }
  // Velika vrata, traka i paketi na njoj
  p.r(74, 36, 68, 46, O).r(75, 37, 66, 45, '#4a3350').r(75, 37, 66, 5, I.smaragd).r(75, 42, 66, 1, O);
  for (let px = 78; px < 140; px += 6) p.r(px, 38, 1, 4, I.smaragdTamni);
  p.r(75, 68, 66, 5, O).r(75, 69, 66, 3, '#7a7490');
  for (let px = 77; px < 140; px += 7) p.krug(px, 72, 2, O).r(px, 72, 1, 1, '#c6c1cf').r(px, 74, 1, 8, O);
  for (const [px, w, h, boja] of [[80, 13, 11, '#d98a5b'], [98, 10, 15, '#c9669f'], [112, 15, 9, '#e0a870'], [131, 8, 12, '#6f9cec']] as const) {
    p.okvir(px, 68 - h, w, h, boja, O).r(px + (w >> 1), 69 - h, 1, h - 2, BIJELA).r(px + 1, 68 - (h >> 1), w - 2, 1, BIJELA);
  }
  // Viseća lampa iznad trake
  p.r(107, 43, 1, 4, O).trapez(105, 5, 102, 11, 47, 4, O).r(104, 50, 7, 1, '#ffe58a');
}

export function nacrtajSvjetlaPoste(p: Platno): void {
  p.r(103, 50, 9, 2, '#fff6c9').trapez(102, 11, 88, 38, 52, 14, '#ffd76a30');
  for (const x of [12, 38]) p.r(x, 56, 7, 17, '#ffe27acc').r(x + 8, 56, 7, 17, '#ffe27acc');
}

/* ---------- Ulica ---------- */

/** Brdo paketa koje čeka razvrstavanje. Jedan je oblikom sumnjivo nalik na čajnik. */
export function nacrtajPakete(p: Platno): void {
  const paket = (x: number, y: number, w: number, h: number, boja: string, traka: string) =>
    p.okvir(x, y, w, h, boja, O).r(x + 1, y + 1, w - 2, 1, '#ffe0b8').r(x + (w >> 1), y + 1, 2, h - 2, traka);
  paket(0, 22, 20, 16, '#d98a5b', '#a5623f');
  paket(19, 25, 17, 13, '#e0a870', '#d8342f');
  paket(35, 20, 21, 18, '#c97a4f', BIJELA);
  paket(7, 10, 17, 13, '#e0a870', I.smaragd);
  paket(23, 12, 13, 14, '#d98a5b', '#ffd84a');
  // Čajnik u papiru
  p.krug(45, 13, 7, O).krug(45, 13, 6, '#f0c48a').r(51, 9, 6, 3, O).r(51, 10, 5, 1, '#f0c48a').r(37, 9, 2, 7, O).r(43, 3, 5, 3, O).r(44, 4, 3, 1, '#d8342f').linija(41, 9, 49, 17, '#d8342f');
  paket(12, 1, 11, 10, '#6f9cec', BIJELA);
}

export const KOMBI_POSTA = { sirina: 98, visina: 50 };

/** Otvor na boku kombija kroz koji se u vožnji vidi Mate među paketima. */
export const OTVOR_KOMBIJA = { x: 12, y: 8, sirina: 44, visina: 24 };

/** Siobhanin poštanski kombi; prozor kabine je proziran. */
export function nacrtajKombi(p: Platno, otvoren: boolean): void {
  const z = I.smaragd;
  p.r(2, 0, 62, 44, O).r(0, 4, 66, 38, O).r(3, 1, 60, 42, z).r(1, 5, 64, 36, z).r(3, 1, 60, 2, I.smaragdSvijetli);
  // Kabina oko prozirnog prozora
  p.linija(64, 6, 78, 8, O).linija(64, 7, 78, 9, z).linija(64, 8, 77, 10, O).linija(78, 8, 86, 23, O).linija(77, 9, 85, 23, z).linija(76, 10, 83, 23, O);
  p.r(64, 23, 33, 20, O).r(65, 24, 31, 18, z).r(65, 24, 31, 1, I.smaragdSvijetli).r(66, 26, 1, 15, I.smaragdTamni).r(70, 28, 4, 1, O);
  // Omotnica, žuta pruga i mali vijenac na maski
  p.r(1, 33, 95, 3, '#ffd84a');
  if (otvoren) {
    const { x, y, sirina, visina } = OTVOR_KOMBIJA;
    p.r(x - 1, y - 1, sirina + 2, visina + 2, O).izbrisi(x, y, sirina, visina);
    // Paketi ispred Mate
    p.okvir(x, y + 14, 13, 10, '#d98a5b', O).r(x + 6, y + 15, 1, 8, BIJELA).okvir(x + 29, y + 11, 15, 13, '#6f9cec', O).r(x + 30, y + 17, 13, 1, BIJELA).okvir(x + 12, y + 18, 18, 6, '#e0a870', O);
  } else {
    p.okvir(20, 10, 27, 18, BIJELA, O).linija(21, 11, 33, 20, O).linija(45, 11, 33, 20, O).krug(33, 20, 2, '#d8342f');
  }
  p.r(92, 27, 4, 5, '#ffe58a').r(1, 27, 2, 5, '#e8392f').r(88, 40, 10, 3, '#d9cfe0').r(0, 40, 10, 3, '#d9cfe0').r(0, 43, 97, 1, O);
  p.krug(89, 30, 3, I.smaragdTamni).krug(89, 30, 1, z).r(88, 32, 3, 1, '#d8342f');
  for (const x of [18, 78]) p.krug(x, 42, 7, O).krug(x, 42, 4, '#d9cfe0').krug(x, 42, 1, O);
}

/** Smaragdni poštanski sandučić; Jozo ga je proglasio svojim. */
export function nacrtajSanducic(p: Platno): void {
  p.krug(7, 4, 6, O).krug(7, 4, 5, I.smaragd).r(1, 4, 13, 22, O).r(2, 5, 11, 20, I.smaragd).r(0, 5, 15, 3, O).r(1, 6, 13, 1, I.smaragdSvijetli);
  p.r(4, 10, 7, 2, O).r(3, 9, 1, 14, I.smaragdSvijetli).r(5, 14, 5, 5, BIJELA).r(6, 16, 3, 1, O).r(0, 24, 15, 2, O);
}

/** Ulična lampa od lijevanog željeza. */
export function nacrtajLampu(p: Platno): void {
  p.r(13, 18, 4, 48, O).r(14, 18, 1, 47, '#5b6a8e').r(11, 60, 8, 6, O).r(12, 61, 6, 1, '#5b6a8e').r(9, 24, 12, 2, O);
  p.trapez(14, 2, 9, 12, 1, 5, O).trapez(10, 10, 12, 6, 6, 11, O).trapez(11, 8, 13, 4, 7, 9, '#fff1d0').r(14, 0, 2, 2, O);
}

export function nacrtajSvjetloLampe(p: Platno): void {
  p.krug(15, 11, 14, '#ffd76a22').krug(15, 11, 9, '#ffd76a38').trapez(11, 8, 13, 4, 7, 9, '#fff6c9');
}

/** Žaruljice preko ulice, obješene u luku; dva kadra se izmjenjuju. */
export function nacrtajLampice(p: Platno, kadar: number): void {
  const luk = (x: number) => Math.round(2 + 34 * (x / 95) * (1 - x / 95));
  for (let x = 0; x < 96; x++) p.r(x, luk(x), 1, 1, O);
  for (let x = 4, i = 0; x < 94; x += 8, i++) {
    const y = luk(x) + 1;
    const gori = i % 2 === kadar;
    p.r(x - 1, y, 3, 4, O).r(x, y, 1, 3, ZARULJE[i % 4]!);
    if (gori) p.r(x - 1, y + 1, 3, 2, ZARULJE[i % 4]!).r(x, y + 1, 1, 1, '#ffffff');
  }
}

/** Gradska jelka na keju. */
export function nacrtajJelku(p: Platno, kadar: number): void {
  p.okvir(17, 69, 12, 11, '#a5623f', O).r(18, 70, 10, 2, '#d98a5b').r(21, 64, 4, 6, '#6b4433');
  for (const [y, w, h] of [[42, 44, 25], [25, 34, 24], [9, 22, 22]] as const) {
    p.trapez(22, 3, 23 - w / 2, w, y, h, O).trapez(22, 2, 25 - w / 2, w - 4, y + 2, h - 3, I.smaragdTamni);
    p.trapez(21, 1, 26 - w / 2, w / 3, y + 4, h - 6, I.smaragd);
  }
  const kugle = [[22, 18], [17, 27], [27, 25], [13, 43], [23, 38], [32, 44], [8, 62], [18, 57], [28, 60], [37, 63], [24, 49]] as const;
  for (const [i, [x, y]] of kugle.entries()) {
    const boja = ZARULJE[i % 4]!;
    p.r(x, y, 2, 2, boja);
    if (i % 2 === kadar) p.r(x - 1, y, 4, 2, boja).r(x, y - 1, 2, 4, boja).r(x, y, 1, 1, '#ffffff');
  }
  p.r(22, 2, 3, 9, O).r(18, 5, 11, 3, O).r(23, 3, 1, 7, '#ffd84a').r(19, 6, 9, 1, '#ffd84a').r(22, 5, 3, 3, kadar ? '#fff6c9' : '#ffd84a');
}

/** Zeleni putokaz. @param strelicaY Spušta strelicu u drugi redak, ispod duga imena. */
export function nacrtajPutokaz(p: Platno, ime: string, daljina: string, strelicaY = 0): void {
  for (const x of [12, 48]) p.r(x, 12, 4, 34, O).r(x + 1, 12, 1, 33, '#c6c1cf');
  p.okvir(0, 0, 64, 29, I.smaragdTamni, O).r(2, 2, 60, 1, BIJELA).r(2, 26, 60, 1, BIJELA).r(2, 2, 1, 25, BIJELA).r(61, 2, 1, 25, BIJELA);
  p.tekst(ime, 7, 1, BIJELA).tekst(daljina, 7, 13, '#ffd84a');
  p.pomaknuto(0, strelicaY, (q) => q.r(46, 9, 8, 2, BIJELA).trapez(53, 1, 53, 1, 6, 8, BIJELA).r(54, 7, 1, 6, BIJELA).r(55, 8, 1, 4, BIJELA).r(56, 9, 1, 2, BIJELA));
}
