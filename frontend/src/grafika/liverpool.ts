import { imena } from '../sustavi/bend';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Liverpool: tamnoljubičasta večer, crvena cigla i električno plava svjetla. */
const L = {
  tama: '#1c1030',
  ljubicasta: '#3d2560',
  ljubicastaSvijetla: '#6a3f96',
  ljubicastaTamna: '#2c1a48',
  crvena: '#d8324a',
  crvenaTamna: '#8f2440',
  plava: '#3fa0ff',
  plavaSvijetla: '#a5dcff',
  cigla: '#93434a',
  ciglaSvijetla: '#b86058',
  ciglaTamna: '#672e42',
  voda: '#3b3f78',
  vodaSvijetla: '#6f78b8',
  vodaTamna: '#292c5a',
  kamen: '#8e88a4',
  kamenSvijetli: '#b3aec4',
  kamenTamni: '#67617f',
  metal: '#8c93ad',
  metalSvijetli: '#d3d9ea',
  drvo: '#8a5a3a',
  drvoSvijetlo: '#b87a48',
  drvoTamno: '#5e3b2b',
  zlatna: '#ffc247',
};

/** Obožavatelji: kožna jakna iz mladosti i hodalica iz ljekarne. */
const FANOVI: Izgled[] = [
  { koza: '#f0c4a0', kosa: '#e4e0ea', frizura: 'duga', gore: '#2e2838', dolje: '#4a5f8a', pozadina: '#000000', star: true, naocale: true },
  { koza: '#b9764c', kosa: '#c9c4d2', frizura: 'celav', brada: true, gore: '#33293a', dolje: '#3a3a52', pozadina: '#000000', star: true },
  { koza: '#f6bf8f', kosa: '#c9c4d2', frizura: 'pundja', gore: '#3a2430', dolje: '#8f2440', suknja: true, pozadina: '#000000', star: true },
  { koza: '#eaa878', kosa: '#e4e0ea', frizura: 'kratka', brkovi: true, gore: '#2b2b3c', dolje: '#4a4467', pozadina: '#000000', star: true },
  { koza: '#8a5a44', kosa: '#a9a3b8', frizura: 'duga', gore: '#402a3c', dolje: '#33406a', pozadina: '#000000', star: true, naocale: true },
];

function cigle(p: Platno, x: number, y: number, w: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(x, y, w, h, L.cigla);
  for (let i = 0; i < (w * h) / 28; i++) p.r(x + Math.floor(rnd() * ((w - 4) / 2)) * 2, y + Math.floor(rnd() * (h / 3)) * 3, 4, 1, rnd() < 0.55 ? L.ciglaTamna : L.ciglaSvijetla);
}

/** Znak benda: mali kamen koji se kotrlja nizbrdo i pritom nosi naočale. */
export function nacrtajZnak(p: Platno, x: number, y: number): void {
  p.krug(x, y, 6, O).krug(x, y, 5, '#a7a3b0').r(x - 3, y - 4, 4, 1, '#d3cfdb').r(x + 1, y + 3, 3, 1, '#7d798c').r(x - 4, y + 2, 1, 1, '#7d798c');
  p.r(x - 5, y - 2, 11, 1, O).r(x - 4, y - 1, 4, 2, O).r(x + 1, y - 1, 4, 2, O).r(x - 3, y - 1, 1, 1, L.plavaSvijetla).r(x + 2, y - 1, 1, 1, L.plavaSvijetla);
  // Tri crte: žuri se, ali ne previše.
  p.r(x - 11, y - 3, 4, 1, BIJELA).r(x - 13, y, 6, 1, BIJELA).r(x - 11, y + 3, 4, 1, BIJELA);
}

/* ---------- Slojevi pozadine ---------- */

/** Druga obala rijeke i dizalice koje već spavaju. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1501);
  for (let x = -6; x < sirina; ) {
    const w = 14 + Math.floor(rnd() * 26);
    const y = 92 - Math.floor(rnd() * 13);
    p.r(x, y, w, 40, rnd() < 0.5 ? '#5b4a86' : '#524279');
    for (let px = x + 3; px < x + w - 3; px += 5) if (rnd() < 0.4) p.r(px, y + 5, 2, 2, '#ffd98c');
    x += w;
  }
  for (const x of [52, 188, 402]) {
    p.r(x, 44, 3, 60, '#463770').r(x + 13, 60, 3, 44, '#463770').r(x, 60, 16, 3, '#463770').linija(x + 1, 44, x + 44, 34, '#463770').linija(x + 1, 45, x + 44, 35, '#463770').linija(x + 1, 45, x - 12, 56, '#463770').r(x + 43, 35, 1, 30, '#463770').r(x + 41, 65, 5, 3, '#463770').r(x, 41, 2, 2, L.crvena);
  }
  p.r(0, 104, sirina, 76, L.voda).r(0, 104, sirina, 1, '#8f7fc0');
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 106 + rnd() * 34, 4 + rnd() * 12, 1, rnd() < 0.55 ? L.vodaSvijetla : L.vodaTamna);
  // Mali trajekt, koji vozi tamo i natrag i nikad se ne požali
  p.r(268, 97, 46, 8, O).r(270, 98, 42, 5, L.crvena).r(276, 91, 28, 7, O).r(277, 92, 26, 5, BIJELA).r(290, 84, 5, 8, O).r(291, 85, 3, 6, L.zlatna);
  for (let x = 279; x < 302; x += 5) p.r(x, 94, 2, 2, '#ffd98c');
}

/** Ciglena skladišta s lukovima, poredana uz dok. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1502);
  for (let x = -20, i = 0; x < sirina; i++) {
    const w = 88 + Math.floor(rnd() * 26);
    const y = 56 + (i % 3) * 7;
    p.r(x, y, w, 110, O).r(x + 1, y + 1, w - 2, 110, i % 2 ? '#6f3f58' : '#7a4253').r(x + 1, y + 1, w - 2, 2, '#a3627a').r(x + 1, y + 6, w - 2, 1, '#532c48');
    for (let py = y + 12; py < 112; py += 18) for (let px = x + 8; px < x + w - 12; px += 16) p.r(px, py, 9, 11, O).r(px + 1, py + 1, 7, 9, rnd() < 0.36 ? '#ffd07a' : '#453a68').r(px + 4, py + 1, 1, 9, O);
    for (let px = x + 5; px < x + w - 18; px += 22) p.krug(px + 8, 126, 8, O).r(px, 126, 17, 40, O).krug(px + 8, 126, 6, '#38264e').r(px + 2, 126, 13, 40, '#38264e');
    x += w + 6;
  }
}

/** Kamen na doku, a od ulaza u dvoranu crni pod po kojem se već desetljećima vuku kablovi. */
export const ULAZ = 744;
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1503);
  p.r(0, 136, sirina, 5, O).r(0, 140, sirina, 16, L.kamen).r(0, 140, sirina, 1, L.kamenTamni);
  for (let y = 142, k = 0; y < 154; y += 4, k++) for (let x = (k % 2) * 5; x < ULAZ; x += 10) p.r(x, y, 9, 3, rnd() < 0.3 ? L.kamenSvijetli : rnd() < 0.3 ? '#7d7793' : L.kamen).r(x, y + 3, 9, 1, L.kamenTamni);
  p.r(0, 154, sirina, 3, O).r(0, 154, ULAZ, 2, L.kamenSvijetli).r(0, 157, ULAZ, 23, L.voda).r(0, 157, ULAZ, 2, L.vodaTamna);
  for (let i = 0; i < ULAZ / 5; i++) p.r(rnd() * (ULAZ - 12), 160 + rnd() * 19, 3 + rnd() * 9, 1, rnd() < 0.5 ? L.vodaSvijetla : L.vodaTamna);
  for (const [x, w, boja] of [[60, 34, L.zlatna], [262, 40, L.zlatna], [540, 60, L.plava], [676, 40, L.crvena]] as const) for (let y = 159, k = 0; y < 179; y += 3, k++) p.r(x + ((k * 7) % 9) - 4, y, w - k * 2 - (k % 2) * 6, 1, `${boja}${k < 3 ? 'bb' : '66'}`);
  for (let x = 26; x < ULAZ - 20; x += 104) p.r(x, 147, 9, 9, O).r(x + 1, 148, 7, 7, '#4a4467').r(x + 1, 148, 7, 1, L.metal).r(x - 1, 146, 11, 2, O);
  // Unutra
  p.r(ULAZ, 138, sirina - ULAZ, 42, O).r(ULAZ, 140, sirina - ULAZ, 40, '#2d2140');
  for (let x = ULAZ; x < sirina; x += 26) p.r(x, 140, 1, 40, '#231833').r(x + 1, 140, 1, 40, '#3a2b52');
  for (let i = 0; i < 26; i++) p.r(ULAZ + rnd() * (sirina - ULAZ), 158 + rnd() * 20, 5 + rnd() * 12, 1, rnd() < 0.5 ? '#3f2f58' : '#5a2c58');
  let y = 160;
  for (let x = ULAZ + 10; x < sirina - 4; x++) {
    y += rnd() < 0.2 ? (rnd() < 0.5 ? 1 : -1) : 0;
    y = Math.min(168, Math.max(157, y));
    p.r(x, y, 1, 2, O);
  }
}

/* ---------- Dok ---------- */

export function nacrtajSkladiste(p: Platno): void {
  p.r(0, 4, 132, 104, O);
  cigle(p, 1, 5, 130, 102, 1511);
  p.r(0, 4, 132, 5, O).r(1, 5, 130, 2, L.ciglaSvijetla);
  for (let x = 8; x < 118; x += 23) for (const y of [16, 40]) p.krug(x + 6, y + 5, 7, O).r(x - 1, y + 5, 15, 15, O).krug(x + 6, y + 5, 5, '#4f4676').r(x + 1, y + 5, 11, 14, '#4f4676').r(x + 6, y, 1, 19, BIJELA).r(x + 1, y + 10, 11, 1, BIJELA);
  for (const x of [8, 50, 92]) p.krug(x + 16, 80, 15, O).r(x + 1, 80, 31, 28, O).krug(x + 16, 80, 13, L.ljubicastaTamna).r(x + 3, 80, 27, 28, L.ljubicastaTamna);
  // U srednjem luku netko prodaje majice, u lijevom spava galeb, u desnom ništa.
  p.r(54, 84, 26, 1, L.metal);
  for (const [x, boja] of [[55, L.crvena], [64, '#3f7fc4'], [73, '#2b2b3c']] as const) p.r(x, 85, 7, 10, O).r(x + 1, 86, 5, 8, boja).r(x + 2, 88, 3, 2, BIJELA);
  p.r(20, 99, 8, 5, BIJELA).r(26, 97, 4, 4, BIJELA).r(30, 98, 2, 1, L.zlatna).r(18, 101, 4, 2, L.metal);
  p.okvir(34, 63, 64, 12, OSNOVNE.plocaTamna, O).tekst('Dok br. 7', 44, 62, L.zlatna);
}
export function nacrtajSvjetlaSkladista(p: Platno): void {
  for (const [x, y] of [[8, 16], [54, 16], [77, 40], [100, 16]] as const) p.r(x + 1, y + 5, 5, 14, '#ffd87acc').r(x + 7, y + 5, 5, 14, '#ffd87acc');
}

/** Red počinje kod vrata, a završava u 1974. */
export function nacrtajRed(p: Platno): void {
  FANOVI.forEach((izgled, i) => {
    const x = 4 + i * 27;
    p.pomaknuto(x, 10, (q) => nacrtajOsobu(q, izgled, i === 3 ? 1 : 0));
    // Hodalica, sprijeda s teniskim lopticama
    if (i % 2 === 0) p.r(x + 15, 21, 7, 2, O).r(x + 15, 21, 1, 13, O).r(x + 21, 21, 1, 13, O).r(x + 15, 27, 7, 1, L.metalSvijetli).r(x + 16, 21, 5, 1, L.metalSvijetli).r(x + 14, 32, 3, 2, '#c8e04a').r(x + 20, 32, 3, 2, '#c8e04a');
  });
  p.r(58, 0, 34, 11, O).r(59, 1, 32, 9, BIJELA).r(74, 11, 2, 12, L.drvo);
  nacrtajZnak(p, 82, 5);
  for (let x = 0; x < 138; x += 34) p.r(x, 24, 3, 12, O).r(x + 1, 24, 1, 11, L.zlatna).r(x - 1, 35, 5, 2, O);
  for (let x = 2; x < 136; x++) p.r(x, 25 + Math.round(Math.sin(((x % 34) / 34) * Math.PI) * 4), 1, 2, L.crvena);
}

/** Pita od krumpira i mesa: dvije kune topline, tri sata sna. */
export function nacrtajPite(p: Platno): void {
  p.r(4, 10, 3, 44, O).r(57, 10, 3, 44, O);
  for (let i = 0; i < 8; i++) p.r(i * 8, 8, 8, 8, i % 2 ? BIJELA : L.plava).r(1 + i * 8, 16, 6, 2, i % 2 ? BIJELA : L.plava);
  p.r(0, 7, 64, 1, O).r(0, 32, 64, 22, O).r(1, 33, 62, 3, '#d3e6ff').r(1, 36, 62, 17, '#33508f').tekst('Pite', 21, 38, L.zlatna);
  for (const [x, y] of [[7, 26], [22, 26], [37, 26], [14, 20], [30, 20]] as const) p.r(x, y, 14, 7, O).r(x + 1, y + 4, 12, 2, '#c9d1e4').r(x + 1, y + 1, 12, 3, '#e0a050').r(x + 2, y + 1, 5, 1, '#ffd08a').r(x + 5, y + 2, 1, 1, L.drvoTamno).r(x + 8, y + 2, 1, 1, L.drvoTamno);
  p.r(53, 22, 1, 7, '#ffffff99').r(55, 19, 1, 8, '#ffffff99');
}

/** Lučka dizalica: nekad je dizala pamuk, večeras drži reklamu. */
export function nacrtajDizalicu(p: Platno): void {
  for (const x of [16, 46]) p.r(x, 52, 6, 68, O).r(x + 1, 53, 4, 66, '#4a5f9a').r(x + 1, 53, 1, 66, '#7f98d8');
  for (let y = 62; y < 116; y += 18) p.linija(21, y, 46, y + 16, O).linija(21, y + 1, 46, y + 17, '#4a5f9a').linija(46, y, 21, y + 16, O);
  p.r(10, 32, 48, 22, O).r(11, 33, 46, 20, '#4a5f9a').r(11, 33, 46, 2, '#7f98d8').r(16, 38, 14, 10, O).r(17, 39, 12, 8, '#ffd98c').r(36, 40, 16, 1, '#33406a').r(36, 44, 16, 1, '#33406a');
  p.linija(44, 32, 98, 2, O).linija(44, 34, 98, 4, O).linija(44, 33, 98, 3, '#7f98d8').linija(24, 32, 40, 10, O).linija(40, 10, 92, 5, O).r(96, 3, 2, 40, O);
  p.r(12, 118, 14, 3, O).r(42, 118, 14, 3, O).krug(98, 2, 1, L.crvena);
}

/** Turnejski autobus: dva kata uspomena u jednom katu autobusa. */
export const BUS = { sirina: 178, visina: 66 };
export function nacrtajBus(p: Platno, vozi: boolean): void {
  p.r(2, 6, 172, 50, O).r(6, 3, 160, 4, O).r(7, 4, 158, 3, L.ljubicastaSvijetla).r(172, 14, 5, 40, O);
  p.r(3, 7, 170, 48, L.ljubicasta).r(3, 7, 170, 2, L.ljubicastaSvijetla).r(172, 15, 4, 38, L.ljubicasta);
  // Munja od crvene i plave, preko cijelog boka
  p.poligon([[3, 40], [60, 34], [56, 42], [120, 35], [116, 43], [173, 37], [173, 44], [106, 49], [110, 42], [46, 49], [50, 42], [3, 47]], () => L.crvena);
  p.r(3, 50, 170, 1, L.plava).r(3, 52, 170, 3, L.ljubicastaTamna);
  const prozor = (x: number, w: number) => {
    p.r(x - 1, 12, w + 2, 22, O);
    if (vozi) p.izbrisi(x, 13, w, 20);
    else p.r(x, 13, w, 20, '#453a68').linija(x + 3, 30, x + 11, 15, '#7f76a8').linija(x + 4, 30, x + 12, 15, '#7f76a8');
  };
  for (const x of [12, 38, 64, 90, 116]) prozor(x, 24);
  prozor(144, 26);
  // Na krovu kofer za gitaru i lonac za kavu, vezani istim konopom
  p.r(20, 0, 34, 5, O).r(21, 1, 32, 3, L.drvo).r(30, 0, 1, 5, L.zlatna).r(44, 0, 1, 5, L.zlatna);
  p.okvir(56, 36, 84, 14, OSNOVNE.plocaTamna, O).tekst(imena.bend, 74, 36, L.zlatna);
  nacrtajZnak(p, 45, 43);
  p.r(174, 42, 3, 5, '#ffe9a8').r(2, 40, 2, 6, L.crvena).r(168, 53, 10, 4, O).r(0, 52, 5, 4, O);
  for (const x of [32, 146]) p.krug(x, 56, 9, O).krug(x, 56, 7, '#3b3346').krug(x, 56, 4, '#c9d1e4').krug(x, 56, 1, O);
}

/* ---------- Dvorana ---------- */

function reflektor(p: Platno, x: number, boja: string): void {
  p.r(x - 1, 20, 3, 5, O).trapez(x - 4, 9, x - 6, 13, 24, 9, O).trapez(x - 3, 7, x - 5, 11, 25, 7, '#4a4467').r(x - 5, 32, 11, 2, boja);
}
const REFLEKTORI = [[196, L.crvena], [238, L.plava], [280, L.zlatna], [322, L.plava], [364, L.crvena]] as const;

/** Lijevo je ulaz s blagajnom, u sredini pozornica, a desno iza zavjese bar. */
export function nacrtajDvoranu(p: Platno): void {
  p.r(0, 6, 520, 141, O).r(3, 9, 514, 136, L.ljubicastaTamna);
  for (let x = 3; x < 517; x += 13) p.r(x, 9, 1, 136, '#251540');
  // Ulaz: ciglena stijena i plakat koji ne laže, ali ni ne obećava
  cigle(p, 3, 9, 128, 136, 1521);
  p.r(130, 9, 3, 136, O).okvir(4, 40, 40, 106, L.tama, O).r(10, 46, 28, 98, '#38264e').okvir(0, 26, 52, 13, OSNOVNE.plocaTamna, O).tekst('Ulaz', 15, 26, L.zlatna);
  p.okvir(62, 34, 54, 66, L.crvenaTamna, O).r(64, 36, 50, 62, L.crvena).pomaknuto(33, 12, (q) => q.uvecano(36, 28, 2, (z) => nacrtajZnak(z, 7, 5)));
  p.tekst('Zadnja', 72, 68, BIJELA).tekst('turneja', 71, 78, BIJELA).tekst('XIII.', 80, 88, L.zlatna);
  // Pozornica
  p.r(134, 14, 292, 7, O).r(135, 15, 290, 2, L.metal).r(135, 18, 290, 1, L.metal);
  for (let x = 138; x < 424; x += 12) p.linija(x, 15, x + 6, 19, L.metal).linija(x + 6, 19, x + 12, 15, L.metal);
  p.r(152, 22, 256, 104, '#321c52');
  for (let x = 152; x < 408; x += 16) p.r(x, 22, 6, 104, '#3c2364').r(x + 6, 22, 2, 104, '#2a1747');
  p.krug(280, 70, 29, O).krug(280, 70, 27, L.ljubicastaSvijetla).krug(280, 70, 23, L.ljubicasta).uvecano(280, 70, 3, (z) => nacrtajZnak(z, 1, 0));
  for (const [x, boja] of REFLEKTORI) reflektor(p, x, boja);
  // Crveni zastor
  for (const x of [134, 402]) {
    p.r(x, 21, 24, 106, O).r(x + 1, 21, 22, 105, L.crvenaTamna);
    for (let k = 2; k < 22; k += 6) p.r(x + k, 21, 3, 105, L.crvena);
    p.r(x, 96, 24, 3, L.zlatna);
  }
  p.r(134, 124, 292, 22, O).r(135, 125, 290, 4, L.drvoSvijetlo).r(135, 129, 290, 16, L.drvoTamno);
  for (let x = 142; x < 420; x += 28) p.r(x, 132, 22, 10, L.tama).r(x + 1, 133, 20, 1, '#4a3350');
  // Bar iza pozornice, s natpisom koji nitko ne poštuje
  p.r(426, 9, 3, 136, O).r(429, 9, 88, 136, '#4a2c4e');
  for (let y = 20; y < 140; y += 12) p.r(429, y, 88, 1, '#3c2340');
  p.okvir(438, 24, 70, 14, L.tama, O).tekst('Tišina!', 456, 24, L.plavaSvijetla);
  for (const y of [54, 72]) {
    p.r(438, y, 70, 3, O).r(438, y, 70, 1, L.drvoSvijetlo);
    for (let x = 442, k = 0; x < 504; x += 9, k++) p.r(x, y - 9, 5, 9, O).r(x + 1, y - 8, 3, 7, ['#e0a83f', L.crvena, '#5fae6a', L.plava][(k + y) % 4]!).r(x + 2, y - 11, 1, 3, O);
  }
}
export function nacrtajSvjetlaDvorane(p: Platno): void {
  for (const [i, [x, boja]] of REFLEKTORI.entries()) {
    const cilj = 280 + (i - 2) * 24;
    p.trapez(x - 4, 9, cilj - 17, 34, 34, 90, `${boja}2e`).trapez(x - 2, 5, cilj - 8, 16, 34, 90, `${boja}30`).r(x - 5, 32, 11, 2, BIJELA);
  }
  p.okvir(438, 24, 70, 14, '#1c1030', O).tekst('Tišina!', 456, 24, '#e4f5ff').r(436, 40, 74, 34, '#ffc24722').r(10, 46, 28, 98, '#ffc24733');
}

/** Golema zvučna kutija. Zidovi je se boje. */
export function nacrtajZvucnik(p: Platno): void {
  p.r(0, 0, 46, 76, O).r(1, 1, 44, 74, '#33293f').r(1, 1, 44, 2, '#5a4c6c');
  for (const [y, r] of [[15, 9], [48, 19]] as const) p.krug(23, y, r, O).krug(23, y, r - 2, '#4d4260').krug(23, y, r - 5, '#2b2138').krug(23, y, 3, L.metal);
  for (const [x, y] of [[3, 4], [41, 4], [3, 71], [41, 71]] as const) p.r(x, y, 2, 2, L.metal);
}

/** Bubnjevi i košarica s vunom: između dvije pjesme nastane pola rukava. */
export function nacrtajBubnjeve(p: Platno): void {
  p.linija(8, 8, 12, 38, O).linija(60, 6, 54, 38, O).r(0, 7, 17, 2, O).r(1, 7, 15, 1, L.zlatna).r(52, 5, 17, 2, O).r(53, 5, 15, 1, L.zlatna);
  for (const x of [17, 36]) p.r(x, 9, 15, 11, O).r(x + 1, 10, 13, 9, L.plava).r(x + 1, 10, 13, 2, BIJELA).r(x + 1, 17, 13, 1, '#2a6cc0');
  p.krug(34, 28, 12, O).krug(34, 28, 10, BIJELA).pomaknuto(1, 0, (q) => nacrtajZnak(q, 35, 28));
  p.r(58, 28, 15, 12, O).r(59, 31, 13, 8, L.drvoSvijetlo).krug(63, 29, 4, O).krug(63, 29, 3, L.crvena).krug(69, 30, 3, '#7fd0a0').linija(60, 20, 65, 29, L.metalSvijetli).linija(68, 20, 64, 29, L.metalSvijetli);
}

/** Pojačala na hrpi: svako teže od prethodnog, i sva moraju gore. */
export function nacrtajPojacala(p: Platno): void {
  for (const [x, y, w, h] of [[0, 20, 28, 20], [26, 22, 24, 18], [8, 2, 26, 19]] as const) {
    p.r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 2, '#33293f').r(x + 2, y + 6, w - 4, h - 8, '#6a5a80').r(x + 2, y + 2, w - 4, 3, L.zlatna);
    for (let k = x + 4; k < x + w - 4; k += 4) p.r(k, y + 3, 1, 1, O);
    for (let k = y + 7; k < y + h - 2; k += 2) p.r(x + 2, k, w - 4, 1, '#4d4260');
  }
}

/** Šank s čajnikom, medom i šalicom na kojoj piše da nije ničija. */
export function nacrtajBar(p: Platno): void {
  p.r(0, 16, 66, 34, O).r(1, 17, 64, 4, L.drvoSvijetlo).r(1, 21, 64, 28, L.drvo);
  for (let x = 6; x < 62; x += 19) p.okvir(x, 25, 15, 20, L.drvoTamno, O);
  p.r(6, 4, 15, 12, O).r(7, 5, 13, 10, L.metalSvijetli).r(20, 7, 5, 2, O).r(11, 1, 5, 4, O).r(3, 6, 4, 7, O).r(4, 7, 2, 5, L.drvo);
  p.r(32, 5, 11, 11, O).r(33, 8, 9, 7, '#f2a52f').r(33, 6, 9, 2, BIJELA).r(50, 8, 9, 8, O).r(51, 9, 7, 6, BIJELA).r(58, 10, 3, 4, O).r(53, 2, 1, 5, '#ffffffaa').r(56, 0, 1, 6, '#ffffffaa');
}

/** Reflektor na tronošcu, ispred pozornice. */
export function nacrtajStalak(p: Platno): void {
  p.linija(14, 20, 4, 45, O).linija(15, 20, 15, 46, O).linija(16, 20, 26, 45, O).poligon([[2, 8], [20, 2], [25, 14], [8, 21]], () => O).poligon([[4, 9], [19, 4], [23, 13], [9, 19]], () => '#6a5a80').r(21, 2, 6, 14, O).r(23, 3, 3, 12, '#ffe9a8');
}

/** Suvenir: Dukeova trzalica, izlizana s jedne strane. */
export function nacrtajTrzalicu(p: Platno): void {
  p.r(0, 0, 32, 32, L.ljubicasta).krug(16, 15, 13, L.ljubicastaSvijetla).r(0, 27, 32, 5, L.ljubicastaTamna);
  p.poligon([[5, 7], [9, 4], [23, 4], [27, 7], [26, 13], [18, 26], [14, 26], [6, 13]], () => O).poligon([[7, 8], [10, 6], [22, 6], [25, 8], [24, 13], [17, 24], [15, 24], [8, 13]], (x, y) => ((x + y) % 7 < 2 ? '#ff7a86' : L.crvena));
  p.r(10, 7, 6, 1, '#ffd0d4');
  nacrtajZnak(p, 19, 13);
}

/* ---------- Mini igra odozgo ---------- */

/** Dio dvorane pun ljudi, gledan odozgo; u drugom kadru svi se podignu za takt. */
export const GOMILA = { sirina: 430, visina: 132 };
export function nacrtajGomilu(p: Platno, kadar: number): void {
  const rnd = sijac(1531);
  p.r(0, 0, GOMILA.sirina, GOMILA.visina, '#2a1a44');
  const kosa = ['#c9c4d2', '#e4e0ea', '#a9a3b8', '#8a6a5a', '#5a4658', '#d9b98a'];
  const jakna = ['#3a2c52', '#43305c', '#33294c', '#54305a', '#2f3560', '#5a2c4c'];
  const koza = ['#f0c4a0', '#b9764c', '#eaa878', '#8a5a44', '#f6cfae'];
  for (let red = 0, y = 2; y < GOMILA.visina + 6; y += 10, red++) {
    for (let x = red % 2 ? 6 : 0; x < GOMILA.sirina; x += 12) {
      const [a, b, c, d] = [rnd(), rnd(), rnd(), rnd()];
      const skok = (Math.floor(x / 12) + red) % 2 === kadar ? 1 : 0;
      const [px, py] = [x + Math.round(a * 2), y + Math.round(b * 2) - skok];
      p.r(px, py + 2, 10, 5, O).r(px + 1, py + 2, 8, 4, jakna[Math.floor(c * 6)]!);
      p.krug(px + 5, py + 3, 3, O).krug(px + 5, py + 3, 2, kosa[Math.floor(d * 6)]!);
      const boja = koza[Math.floor(a * 5)]!;
      // Ruke u zraku: po njima se surfa.
      if (b < 0.75) p.r(px, py - 2 - skok, 2, 4, boja).r(px + 9, py - 1 - skok, 2, 4, boja);
    }
  }
}

/** Daske, zvučnici i mjesto na koje kulen treba doći. */
export function nacrtajPozornicuOdozgo(p: Platno): void {
  p.r(0, 0, 50, 140, O);
  for (let x = 0; x < 46; x += 8) p.r(x, 0, 7, 140, L.drvo).r(x, 0, 1, 140, L.drvoSvijetlo);
  p.r(45, 0, 4, 140, L.zlatna).r(45, 0, 1, 140, '#ffe9a8');
  for (const y of [6, 112]) p.okvir(14, y, 26, 22, '#33293f', O).krug(27, y + 11, 8, O).krug(27, y + 11, 6, '#4d4260').krug(27, y + 11, 2, L.metal);
}

export function nacrtajTransparent(p: Platno): void {
  p.r(1, 0, 10, 36, O).r(2, 1, 8, 34, BIJELA).r(3, 3, 1, 30, '#e4d8d0');
  // Piše "Volimo te, Len!", samo postrance.
  for (let y = 5; y < 31; y += 4) p.r(5, y, 3, 2, y % 8 < 4 ? L.crvena : L.plava);
  for (const y of [-1, 33]) p.r(4, y, 4, 4, O).r(5, y + 1, 2, 2, '#f0c4a0');
}

export function nacrtajMaramicu(p: Platno): void {
  p.poligon([[1, 3], [7, 0], [15, 3], [13, 9], [14, 13], [6, 14], [2, 11]], () => O).poligon([[3, 4], [7, 2], [13, 4], [11, 9], [12, 12], [6, 12], [4, 10]], () => '#e9f6ff').r(6, 5, 4, 1, L.plavaSvijetla).r(5, 9, 3, 1, L.plavaSvijetla).r(11, 12, 2, 3, L.plava).r(4, 12, 1, 3, L.plava);
}

/* ---------- Koncert i sitni posao ---------- */

/** Pozornica sprijeda, preko cijelog ekrana. */
export function nacrtajPozornicu(p: Platno): void {
  p.r(0, 0, 320, 180, L.ljubicastaTamna);
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 8, 126, '#38205c').r(x + 8, 0, 2, 126, '#24133f');
  p.krug(160, 62, 34, O).krug(160, 62, 32, L.ljubicastaSvijetla).krug(160, 62, 27, L.ljubicasta).uvecano(163, 62, 4, (z) => nacrtajZnak(z, 0, 0));
  p.r(0, 14, 320, 7, O).r(0, 15, 320, 2, L.metal).r(0, 18, 320, 1, L.metal);
  for (let x = 0; x < 320; x += 12) p.linija(x, 15, x + 6, 19, L.metal).linija(x + 6, 19, x + 12, 15, L.metal);
  for (const x of [0, 296]) {
    p.r(x, 21, 24, 106, O);
    for (let k = 0; k < 24; k += 6) p.r(x + k, 21, 4, 105, L.crvena).r(x + k + 4, 21, 2, 105, L.crvenaTamna);
  }
  p.r(0, 120, 320, 60, O).r(0, 121, 320, 16, L.drvo).r(0, 121, 320, 1, L.drvoSvijetlo);
  for (let y = 125; y < 137; y += 4) p.r(0, y, 320, 1, L.drvoTamno);
  p.r(0, 137, 320, 3, L.zlatna).r(0, 140, 320, 40, L.tama);
}

/** Zatiljci i ruke u prvom redu. */
export function nacrtajPrviRed(p: Platno, kadar: number): void {
  const rnd = sijac(1541);
  for (const [red, dno] of [[0, 8], [1, 18]] as const) {
    for (let x = red * 9 - 6, i = 0; x < 340; x += 18, i++) {
      const y = dno + Math.floor(rnd() * 4) - ((i + red) % 2 === kadar ? 3 : 0);
      const boja = red ? '#140b26' : '#3b2460';
      p.krug(x + 8, y + 5, 5, boja).r(x, y + 10, 17, 40, boja).r(x + 2, y + 9, 13, 2, boja);
      if (rnd() < 0.6) p.r(x + 1, y - 7, 3, 18, boja).r(x, y - 9, 4, 4, boja);
      if (rnd() < 0.5) p.r(x + 14, y - 5, 3, 16, boja).r(x + 14, y - 8, 4, 4, boja);
    }
  }
}

/** Gitara preko prsa: kadar 0 je Dukeova, 1 je Lenov bas s dužim vratom. */
export function nacrtajGitaru(p: Platno, kadar: number): void {
  const vrat = kadar ? 13 : 10;
  const boja = kadar ? '#3f7fc4' : '#ffb03a';
  p.r(8, 4, vrat, 3, O).r(8, 5, vrat - 1, 1, L.drvoSvijetlo).r(7 + vrat, 3, 3, 4, O);
  p.krug(5, 6, 4, O).krug(5, 6, 3, boja).r(4, 6, 3, 1, O).r(3, 4, 2, 1, BIJELA);
}

export function nacrtajMikrofon(p: Platno): void {
  p.r(2, 4, 1, 18, O).r(0, 21, 6, 2, O).r(1, 0, 4, 4, O).r(2, 1, 2, 2, L.metalSvijetli);
}

/** Duke spava stojeći, pa mu oči ostaju zatvorene i kad govori. */
export function zatvoriOci(p: Platno, l: Izgled): void {
  for (const x of [11, 18]) p.r(x, 13, 3, 3, l.koza).r(x, 15, 3, 1, O);
}

/** Pletaće igle u pundži. */
export function dodajIgle(p: Platno): void {
  p.linija(9, 0, 23, 6, L.metalSvijetli).linija(23, 0, 9, 6, L.metalSvijetli).krug(9, 0, 1, L.crvena).krug(23, 0, 1, L.plava);
}

/** Big Kev plače već kod prvog akorda. */
export function dodajSuze(p: Platno, kadar: number): void {
  for (const x of [11, 19]) p.r(x, 16, 1, 3 + kadar * 2, L.plavaSvijetla).r(x, 19 + kadar * 2, 2, 2, L.plava);
}
