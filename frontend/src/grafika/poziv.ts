import { nacrtajJozu } from './likovi';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };
/** Katina kuhinja: vapno, zelene škure i pod od cementnih pločica. */
const K = { zid: '#efe2c6', zidSjena: '#dccba8', skura: '#3f8f6a', skuraTamna: '#2c6a50', skuraSvijetla: '#62b088', plocica: '#a9d3d2', fuga: '#83b5b8', pod: '#b9674a', podSvijetli: '#d98f66', drvo: '#a5623f', drvoTamno: '#7d432f', drvoSvijetlo: '#d08a58' };
const TINTA = '#6a35b5';
const KAMEN = { osnovni: '#f0d6a0', svijetli: '#fff0c8', sjena: '#d3ae74', tamni: '#a9804f' };

export const ORMAR = { sirina: 46, visina: 76 };
export const AUTOBUS = { sirina: 104, visina: 56 };

/** Kuhinja tete Kate navečer. Sve zanimljivo stoji ispod ploče s razgovorom. */
export function nacrtajKuhinju(p: Platno): void {
  p.r(0, 0, 320, 144, K.zid);
  const rnd = sijac(1201);
  for (let i = 0; i < 90; i++) p.r(rnd() * 312, rnd() * 112, 2 + rnd() * 6, 1, K.zidSjena);
  // Grede na stropu i svjetiljka
  for (const x of [30, 118, 206, 294]) p.r(x, 15, 9, 7, O).r(x + 1, 15, 7, 6, K.drvo);
  p.r(166, 15, 1, 53, O).trapez(162, 9, 153, 27, 66, 9, O).trapez(163, 7, 155, 23, 67, 7, K.skura).r(161, 75, 11, 2, '#fff6c9');
  // Pločice iza sudopera
  p.r(232, 88, 88, 32, K.fuga);
  for (let y = 89; y < 120; y += 8) for (let x = 233; x < 320; x += 8) p.r(x, y, 7, 7, (x + y) % 3 ? K.plocica : '#c4e4e0');
  // Polica s tanjurima
  p.r(240, 82, 74, 4, O).r(241, 83, 72, 2, K.drvoSvijetlo);
  for (const x of [246, 258, 270]) p.krug(x + 4, 76, 6, O).krug(x + 4, 76, 5, BIJELA).krug(x + 4, 76, 2, '#5f8fe0');
  for (const [x, boja] of [[286, '#d8432f'], [299, '#ffb63d']] as const) p.r(x, 70, 10, 12, O).r(x + 1, 72, 8, 9, boja).r(x + 1, 70, 8, 2, K.drvoSvijetlo);
  // Čavao i svjetliji trag onoga što je na njemu visjelo
  p.trapez(203, 6, 200, 12, 88, 8, '#f8efda').r(200, 96, 12, 16, '#f8efda').trapez(200, 12, 203, 6, 112, 6, '#f8efda');
  p.r(205, 83, 3, 3, O).r(206, 83, 1, 1, '#c9d1e4').r(206, 86, 1, 2, K.zidSjena);
  // Sokl i pod
  p.r(0, 138, 320, 6, O).r(0, 139, 320, 4, K.skura).r(0, 139, 320, 1, K.skuraSvijetla);
  p.r(0, 144, 320, 36, K.pod);
  for (let j = 0; j < 4; j++) for (let x = (j % 2) * 16; x < 320; x += 32) p.r(x, 144 + j * 9, 16, 9, K.podSvijetli);
  // Sudoper
  p.r(236, 116, 84, 28, O).r(237, 121, 83, 22, K.skura).r(237, 120, 83, 1, K.skuraSvijetla);
  for (const x of [241, 268, 295]) p.okvir(x, 124, 24, 17, K.skura, K.skuraTamna).r(x + 19, 131, 2, 3, OSNOVNE.zlatna);
  p.r(234, 115, 86, 5, O).r(235, 116, 85, 3, '#f4f1ea');
  p.r(300, 99, 3, 17, O).r(301, 100, 1, 16, '#c9d1e4').r(290, 99, 12, 3, O).r(291, 100, 10, 1, '#c9d1e4').r(291, 102, 1, 14, '#8fd4e8');
  for (const [x, y, r] of [[280, 114, 3], [286, 112, 4], [293, 113, 4], [298, 115, 2]] as const) p.krug(x, y, r, '#ffffff').r(x, y, 1, 1, '#a9d8e6');
  for (let i = 0; i < 4; i++) p.r(306, 112 - i * 3, 12, 3, O).r(307, 112 - i * 3, 10, 2, i % 2 ? '#dbe2f0' : '#ffffff');
}

/** Bura: more se pjeni, čempres leži, a nečija košulja vijori ravno. */
export function nacrtajBuru(p: Platno, kadar: number): void {
  p.r(0, 0, 58, 50, O).r(1, 1, 56, 48, BIJELA).prijelaz(4, 4, 50, 28, ['#1c1a4c', '#343087', '#6a51b0']).r(4, 30, 50, 15, '#23407e');
  p.krug(43, 11, 4, '#fff6c9');
  const pomak = kadar * 3;
  for (const [x, y, w] of [[6, 33, 9], [22, 36, 11], [38, 32, 8], [12, 41, 12], [34, 42, 10]] as const) p.r(x + pomak, y, w, 1, '#d8f2fb');
  for (const [x, y, w] of [[7, 8, 12], [24, 15, 15], [10, 22, 9], [31, 25, 12]] as const) p.r(x + pomak, y, w, 1, '#a99fe0');
  for (let i = 0; i < 24; i++) {
    const nagib = Math.round((i / 24) ** 2 * (13 + kadar * 2));
    const pola = i < 4 ? 1 : Math.max(1, Math.round(4 * Math.sin(((i - 3) / 22) * Math.PI)));
    p.r(12 + nagib - pola, 44 - i, pola * 2 + 1, 1, '#15382f');
  }
  p.r(30, 19, 24, 1, '#c9d1e4').r(36, 19 + kadar, 9, 5, BIJELA).r(44, 18 + kadar * 2, 5, 3, BIJELA);
  p.r(28, 4, 2, 41, BIJELA).r(4, 24, 50, 1, BIJELA).r(0, 45, 58, 5, O).r(1, 46, 56, 3, K.skura);
}

/** Kulen koji visi o špagi. Gore je špaga, a (x, y) je njezin vrh. */
function treciKulen(p: Platno, x: number, y: number, medalja: boolean): void {
  p.r(x, y, 1, 9, KULEN.spaga);
  p.trapez(x - 3, 7, x - 7, 15, y + 8, 7, O).r(x - 8, y + 15, 17, 19, O).trapez(x - 8, 17, x - 3, 7, y + 34, 6, O);
  p.trapez(x - 2, 5, x - 6, 13, y + 9, 6, KULEN.osnovna).r(x - 7, y + 15, 15, 19, KULEN.osnovna).trapez(x - 7, 15, x - 2, 5, y + 34, 5, KULEN.tamna);
  p.r(x + 5, y + 16, 3, 18, KULEN.tamna).r(x - 5, y + 15, 2, 15, KULEN.svijetla).r(x - 2, y + 11, 2, 4, KULEN.svijetla);
  p.r(x - 7, y + 18, 15, 1, KULEN.spaga).r(x - 7, y + 29, 15, 1, KULEN.spaga);
  if (!medalja) return;
  p.linija(x - 5, y + 11, x, y + 22, '#2f63c4').linija(x - 4, y + 11, x + 1, y + 22, '#2f63c4').linija(x + 5, y + 11, x + 1, y + 22, '#2f63c4').linija(x + 4, y + 11, x, y + 22, '#2f63c4');
  p.krug(x, y + 25, 5, O).krug(x, y + 25, 4, '#ffc93f').r(x - 2, y + 22, 2, 2, '#fff6c9').r(x, y + 24, 1, 4, '#c9883f');
}

/** Ormar: 0 zatvoren, 1 otvoren, 2 kulen već nosi medalju. */
export function nacrtajOrmar(p: Platno, kadar: number): void {
  p.r(0, 0, 46, 74, O).r(1, 1, 44, 72, K.skura).r(0, 0, 46, 4, O).r(1, 1, 44, 2, K.skuraSvijetla).r(3, 73, 5, 3, O).r(38, 73, 5, 3, O);
  if (!kadar) {
    for (const x of [3, 24]) {
      p.okvir(x, 6, 19, 65, K.skura, K.skuraTamna);
      for (let y = 10; y < 66; y += 4) p.r(x + 3, y, 13, 2, K.skuraTamna).r(x + 3, y, 13, 1, K.skuraSvijetla);
    }
    p.r(20, 38, 2, 4, OSNOVNE.zlatna).r(24, 38, 2, 4, OSNOVNE.zlatna);
    return;
  }
  // Vrata su širom otvorena, pa im se vidi samo rub
  p.r(1, 5, 5, 67, K.skuraTamna).r(40, 5, 5, 67, K.skuraTamna).r(5, 5, 1, 67, O).r(40, 5, 1, 67, O);
  p.r(6, 5, 34, 67, '#4a3444').trapez(19, 8, 8, 30, 5, 63, '#b98a4e').trapez(21, 4, 13, 20, 5, 63, '#ffe08a');
  p.r(6, 8, 34, 2, O).r(6, 64, 34, 2, O).r(6, 66, 34, 6, '#6b4433');
  treciKulen(p, 23, 10, kadar === 2);
}

/** Svjetlo koje iz ormara padne na pod. */
export function nacrtajZraku(p: Platno): void {
  p.trapez(18, 46, 0, 82, 0, 30, '#ffe08a55').trapez(26, 30, 14, 54, 0, 26, '#fff6c955');
}

/** Stol s kariranim stolnjakom, a na njemu sve što je stiglo i sve što treba. */
export function nacrtajKatinStol(p: Platno): void {
  p.r(8, 24, 6, 22, O).r(9, 24, 4, 21, K.drvo).r(130, 24, 6, 22, O).r(131, 24, 4, 21, K.drvo);
  p.r(0, 14, 144, 22, O).r(1, 15, 142, 20, BIJELA);
  for (let x = 1; x < 143; x += 8) p.r(x, 15, 4, 20, '#a9c4ec');
  for (let y = 19; y < 35; y += 8) p.r(1, y, 142, 4, '#7fa3dd');
  for (let x = 1; x < 143; x += 8) for (let y = 19; y < 35; y += 8) p.r(x, y, 4, 4, '#4f7ac0');
  p.r(1, 15, 142, 2, '#ffffff');
  // Tegle
  for (const [x, h, boja] of [[4, 14, '#d8432f'], [16, 11, '#74a345'], [130, 13, '#ffb63d']] as const) {
    p.r(x, 16 - h, 10, h + 1, O).r(x + 1, 19 - h, 8, h - 3, boja).r(x + 2, 19 - h, 1, h - 4, '#ffffff').r(x + 1, 17 - h, 8, 2, '#e8dcc8');
  }
  // Karta za avion
  p.trapez(32, 27, 30, 29, 8, 10, O).trapez(33, 25, 31, 27, 9, 8, BIJELA).r(33, 9, 25, 3, '#d02f35').r(34, 13, 12, 1, '#6b7a9e').r(34, 15, 9, 1, '#6b7a9e').r(52, 13, 1, 4, O).r(54, 13, 2, 4, O);
  // Omotnica
  p.trapez(68, 27, 66, 29, 7, 11, O).trapez(69, 25, 67, 27, 8, 9, '#fff1d0').linija(69, 8, 80, 13, '#c4a878').linija(93, 8, 81, 13, '#c4a878');
  for (let x = 69; x < 93; x += 6) p.r(x, 16, 3, 1, '#d02f35').r(x + 3, 16, 3, 1, '#2f63c4');
  p.r(87, 9, 5, 4, '#ffffff').r(88, 10, 3, 2, '#d02f35');
  // Jastučić
  p.r(104, 4, 17, 7, O).r(105, 5, 15, 5, '#8794ad').r(103, 10, 19, 7, O).r(104, 11, 17, 5, '#c9d1e4').r(105, 12, 15, 3, TINTA);
}

export function nacrtajKatinuStolicu(p: Platno): void {
  p.r(0, 0, 4, 38, O).r(1, 1, 2, 36, K.drvo).r(0, 20, 24, 5, O).r(1, 21, 22, 3, K.drvoSvijetlo).r(20, 24, 4, 14, O).r(21, 25, 2, 12, K.drvo).r(3, 31, 18, 2, O);
}

/** Mamin kofer: 0 otvoren i pun, 1 i 2 poklopac se spušta, 3 zatvoren. */
export function nacrtajKofer(p: Platno, kadar: number): void {
  const vrh = [2, 6, 11, 16][kadar]!;
  if (kadar < 3) {
    p.trapez(8, 27, 3, 32, vrh, 19 - vrh, O).trapez(10, 23, 5, 28, vrh + 1, 17 - vrh, '#e8b98c');
    p.r(5, 15, 26, 5, '#8a5bb0').r(8, 14, 8, 3, '#ff9ab0').r(18, 14, 9, 3, BIJELA).r(27, 15, 4, 3, '#74b345');
  } else p.r(2, 16, 32, 5, O).r(3, 17, 30, 3, '#c27a50');
  p.r(2, 19, 32, 15, O).r(3, 20, 30, 13, K.drvo).r(3, 20, 30, 1, K.drvoSvijetlo).r(8, 20, 3, 13, '#6b4433').r(25, 20, 3, 13, '#6b4433').r(15, 23, 6, 3, O).r(16, 24, 4, 1, OSNOVNE.zlatna).okvir(13, 27, 9, 5, '#fff1d0', O);
  // Hoklica
  p.r(0, 34, 36, 4, O).r(1, 35, 34, 2, K.drvoSvijetlo).r(3, 38, 3, 12, O).r(30, 38, 3, 12, O);
}

/** Isti kofer, uspravan i na putu. */
export function nacrtajKoferNaPutu(p: Platno): void {
  p.r(7, 0, 9, 5, O).r(9, 2, 5, 3, '#6b4433').r(0, 4, 23, 24, O).r(1, 5, 21, 22, K.drvo).r(1, 5, 21, 1, K.drvoSvijetlo).r(1, 9, 21, 3, '#6b4433').r(1, 20, 21, 3, '#6b4433').okvir(12, 13, 8, 6, '#fff1d0', O);
}

/** Ugao kamene kuće na Rivi. */
export function nacrtajUgao(p: Platno): void {
  p.r(0, 0, 38, 142, O).r(0, 0, 37, 141, KAMEN.osnovni).r(33, 0, 4, 141, KAMEN.sjena);
  for (let y = 4; y < 140; y += 9) {
    p.r(0, y, 37, 1, KAMEN.sjena);
    for (let x = y % 2 ? 22 : 12; x < 36; x += 19) p.r(x, y, 1, 9, KAMEN.sjena);
    p.r(y % 2 ? 31 : 27, y + 1, 5, 1, KAMEN.svijetli);
  }
  p.r(3, 54, 22, 34, O).r(5, 56, 18, 30, KAMEN.tamni).r(5, 56, 8, 30, K.skura).r(15, 56, 8, 30, K.skura).r(1, 87, 26, 4, O).r(2, 88, 24, 2, KAMEN.svijetli);
  for (let y = 59; y < 85; y += 4) p.r(6, y, 6, 1, K.skuraTamna).r(16, y, 6, 1, K.skuraTamna);
}

/** Autobus za aerodrom; vrata su otvorena i motor je još ugašen. */
export function nacrtajAutobus(p: Platno): void {
  p.r(2, 0, 102, 48, O).r(0, 6, 104, 42, O).r(3, 1, 101, 46, BIJELA).r(1, 30, 103, 17, '#2ba7b8').r(1, 28, 103, 2, OSNOVNE.zlatna).r(1, 44, 103, 3, '#1c7a93');
  p.r(28, 3, 76, 11, OSNOVNE.plocaTamna).tekst('Aerodrom', 35, 2, OSNOVNE.zlatna);
  p.r(6, 8, 17, 39, O).r(8, 10, 13, 37, '#4a3444').r(8, 38, 13, 3, '#8d83a3').r(8, 43, 13, 4, '#b9c4d4').r(6, 8, 3, 39, '#8fd4e8').r(20, 8, 3, 39, '#8fd4e8');
  for (let x = 29; x < 104; x += 19) p.okvir(x, 15, 16, 12, '#8fd4e8', O).r(x + 2, 17, 5, 1, '#ffffff');
  for (const x of [42, 88]) p.krug(x, 47, 8, O).krug(x, 47, 3, '#d9cfe0');
}

/** Čamac s nekim tko maše, i nitko mu ne odmahuje. */
export function nacrtajCamacStipe(p: Platno, kadar: number): void {
  p.r(16, 6, 5, 8, '#27407a').r(15, 0, 7, 3, O).r(16, 1, 5, 2, '#27407a').r(16, 3, 5, 3, '#f0b080').r(21, 2, 3, 1, O);
  if (kadar) p.r(23, 0, 2, 5, '#f0b080').r(21, 5, 3, 2, '#27407a');
  else p.r(25, 3, 2, 2, '#f0b080').r(21, 5, 4, 2, '#27407a');
  p.trapez(0, 38, 5, 28, 11, 8, O).trapez(2, 34, 6, 26, 12, 5, BIJELA).trapez(4, 30, 6, 26, 15, 3, '#d8432f');
  p.r(0, 18, 38, 1, '#a8e4f8');
}

/** Jozo spreman za put; `kaciga` ga dovrši kad je vitez. */
export function nacrtajJozuZaPut(p: Platno, kaciga?: (p: Platno) => void): void {
  nacrtajJozu(p, 0);
  kaciga?.(p);
  p.r(7, 14, 1, 1, TINTA).r(15, 3, 7, 9, O).r(16, 4, 5, 7, '#2f4d8c').r(18, 6, 1, 2, OSNOVNE.zlatna).r(17, 9, 3, 1, OSNOVNE.zlatna);
}
