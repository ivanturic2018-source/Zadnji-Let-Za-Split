import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

export const UVOD_SLIKA = { sirina: 320, visina: 128 };
export const UVOD_KARTA = { sirina: 132, visina: 62 };

/** Kulen izbliza, vezan špagom, sa zlatnom medaljom na traci. */
function velikiKulen(p: Platno, x: number, y: number): void {
  const oblik = [[0, 3, 9], [11, 1, 12], [26, 0, 14], [42, 0, 15], [56, 1, 13], [67, 3, 9]] as const;
  for (const [dx, dy, r] of oblik) p.krug(x + dx, y + dy, r, O);
  for (const [dx, dy, r] of oblik) p.krug(x + dx, y + dy, r - 1, KULEN.tamna);
  for (const [dx, dy, r] of oblik) p.krug(x + dx, y + dy - 2, r - 3, KULEN.osnovna);
  p.r(x + 8, y - 9, 20, 2, KULEN.svijetla).r(x + 34, y - 12, 15, 2, KULEN.svijetla).r(x + 53, y - 9, 8, 1, KULEN.svijetla);
  for (const [dx, pola] of [[8, 9], [56, 12]] as const) p.r(x + dx, y - pola, 2, pola * 2 + 1, KULEN.spaga);
  p.r(x + 75, y - 1, 5, 6, O).r(x + 76, y, 3, 4, KULEN.spaga);
  // Traka i medalja
  for (let i = 0; i < 4; i++) p.linija(x + 24 + i, y - 13, x + 33 + i, y + 5, i === 1 ? BIJELA : '#2f63c4').linija(x + 46 + i, y - 14, x + 35 + i, y + 5, i === 1 ? BIJELA : '#2f63c4');
  p.krug(x + 36, y + 9, 8, O).krug(x + 36, y + 9, 7, '#ffc247').krug(x + 36, y + 9, 5, '#ffe27a').r(x + 35, y + 6, 2, 7, '#c9883f').r(x + 34, y + 7, 1, 1, '#c9883f').r(x + 34, y + 12, 4, 1, '#c9883f');
}

/** Hotelska soba u Dublinu. Kadar 0: prvak spava u krevetu. Kadar 1: krevet je pospremljen, a na zidu je popis. */
export function nacrtajSobu(p: Platno, kadar: number): void {
  // Tapete, lajsna i tepih
  p.r(0, 0, 320, 96, '#5fae92');
  for (let x = 0; x < 320; x += 16) p.r(x, 0, 7, 96, '#6cbb9e');
  p.r(0, 92, 320, 5, BIJELA).r(0, 91, 320, 1, O).r(0, 97, 320, 1, O).r(0, 98, 320, 30, '#a8505c');
  for (let x = 4; x < 320; x += 18) for (let y = 102; y < 128; y += 9) p.r(x + (y % 2) * 9, y, 3, 2, '#c4707a');

  // Prozor s krovovima; ujutro je još ružičast
  p.okvir(24, 12, 78, 58, BIJELA, O).prijelaz(28, 16, 70, 50, kadar ? ['#5db4f3', '#83ccf8', '#d8f2fb'] : ['#5f78cc', '#c0a5e0', '#f3b3c6', '#ffe6b0']);
  for (const [x, w, h] of [[28, 20, 20], [48, 18, 26], [66, 17, 17], [83, 15, 23]] as const) {
    p.okvir(x, 66 - h, w, h, '#a5523f', O).okvir(x + 3, 60 - h, 6, 7, '#7d3a38', O);
    for (let wx = x + 3; wx < x + w - 3; wx += 5) p.r(wx, 71 - h, 3, 4, '#ffe27a');
  }
  p.r(61, 16, 3, 50, BIJELA).r(28, 40, 70, 2, BIJELA).okvir(18, 68, 90, 5, BIJELA, O);
  for (const [x1, x2] of [[20, 14], [86, 98]] as const) p.trapez(x1, 20, x2, 14, 10, 58, O).trapez(x1 + 1, 18, x2 + 1, 12, 10, 57, '#ffd84a');

  if (kadar) {
    // Deset kvačica: kulen je provjeren
    p.okvir(122, 14, 44, 50, BIJELA, O).r(142, 11, 4, 5, '#d8342f').tekst('Kulen', 131, 14, '#a92c33');
    for (let i = 0; i < 10; i++) {
      const [x, y] = [128 + (i % 5) * 7, 34 + Math.floor(i / 5) * 12];
      p.linija(x, y + 3, x + 1, y + 5, '#1f9a6a').linija(x + 1, y + 5, x + 4, y, '#1f9a6a').linija(x, y + 4, x + 1, y + 6, '#1f9a6a').linija(x + 1, y + 6, x + 4, y + 1, '#1f9a6a');
    }
  } else {
    p.okvir(128, 20, 34, 26, '#c9883f', O).r(131, 23, 28, 20, '#a9d8e6').r(131, 34, 28, 9, '#1f9a6a').krug(150, 28, 2, '#ffe98a');
  }

  // Krevet
  p.okvir(176, 34, 138, 60, '#7d432f', O).r(177, 35, 136, 3, '#a5623f').krug(178, 34, 4, O).krug(178, 34, 3, '#c9883f').krug(312, 34, 4, O).krug(312, 34, 3, '#c9883f');
  p.r(170, 72, 150, 40, O).r(171, 73, 149, 38, BIJELA).r(171, 88, 149, 22, '#2f63c4').r(171, 86, 149, 5, '#a9d8e6').r(171, 105, 149, 5, '#234a96');
  for (let x = 178; x < 320; x += 20) p.r(x, 96, 8, 3, '#5f8fe0');
  p.r(174, 111, 6, 9, O).r(310, 111, 6, 9, O);
  p.krug(192, 68, 8, O).krug(300, 68, 8, O).r(192, 60, 109, 17, O).krug(192, 68, 7, '#ffffff').krug(300, 68, 7, '#ffffff').r(192, 61, 109, 15, '#ffffff').r(192, 73, 109, 3, '#cdd2ea');
  if (!kadar) {
    velikiKulen(p, 210, 60);
    // Pokrivač mu je navučen do pasa
    p.r(196, 77, 100, 12, O).r(197, 78, 98, 10, '#2f63c4').r(197, 77, 98, 3, '#a9d8e6').r(204, 82, 8, 3, '#5f8fe0').r(244, 82, 8, 3, '#5f8fe0').r(276, 82, 8, 3, '#5f8fe0');
  }
}

/** Dvorana aerodroma: ploča polazaka i staklo iza kojeg avion već čeka. */
export function nacrtajDvoranu(p: Platno): void {
  p.r(0, 0, 320, 98, '#dfe6ee').r(0, 0, 320, 6, '#b9c4d4').r(0, 98, 320, 30, '#b7b0c2').r(0, 97, 320, 1, O);
  for (let x = 0; x < 320; x += 32) p.r(x, 98, 1, 30, '#a099b0');
  p.r(0, 112, 320, 1, '#a099b0');
  // Staklena stijena
  p.r(8, 14, 118, 76, O).prijelaz(9, 15, 116, 50, ['#5db4f3', '#83ccf8', '#d8f2fb']).r(9, 65, 116, 24, '#4d5681').r(9, 62, 116, 4, '#74b345');
  for (let x = 37; x < 120; x += 29) p.r(x, 14, 2, 76, O);
  // Ploča polazaka
  p.r(170, 0, 3, 12, O).r(290, 0, 3, 12, O).okvir(152, 11, 160, 34, OSNOVNE.ploca, O).r(153, 12, 158, 1, OSNOVNE.plocaSvijetla);
  p.tekst('Odlasci', 158, 11, '#ffc247').okvir(156, 26, 152, 15, OSNOVNE.plocaTamna, O).tekst('Split', 161, 27, OSNOVNE.krema).tekst('09:40', 200, 27, OSNOVNE.krema).tekst('zatvoreno', 246, 27, '#ff8a62');
}

/** Šalter ispred službenice. */
export function nacrtajPult(p: Platno): void {
  p.r(0, 0, 96, 40, O).r(1, 4, 94, 35, '#c3cede').r(0, 0, 96, 5, O).r(1, 1, 94, 3, BIJELA).r(1, 12, 94, 4, '#1f9a6a').r(1, 30, 94, 1, '#93a5c4');
  p.r(20, 20, 56, 1, '#93a5c4');
}

/** Karta izbliza. Sve je na njoj ispravno, osim putnika. */
export function nacrtajKartuZaLet(p: Platno): void {
  const { sirina: w, visina: h } = UVOD_KARTA;
  p.r(2, 2, w - 2, h - 2, '#2a1a3866').okvir(0, 0, w - 2, h - 2, BIJELA, O).r(1, 1, w - 4, 13, '#2ba7b8').tekst('Dublin - Split', 6, 0, BIJELA);
  p.tekst('Putnik:', 6, 16, '#6b7a9e').tekst('Kulen, g.', 6, 29, '#a92c33').tekst('Sjedalo: do prozora', 6, 43, '#6b7a9e');
  for (let y = 15; y < h - 3; y += 4) p.r(98, y, 1, 2, '#93a5c4');
  const rnd = sijac(77);
  for (let x = 103; x < 124; x += 2) p.r(x, 19, rnd() < 0.4 ? 1 : 2, 24, O);
  // Kulen umjesto fotografije
  p.r(54, 19, 36, 22, O).r(55, 20, 34, 20, '#8fd4e8').krug(66, 30, 5, KULEN.osnovna).krug(73, 30, 6, KULEN.osnovna).krug(79, 30, 5, KULEN.osnovna).r(64, 27, 14, 1, KULEN.svijetla).krug(72, 34, 2, '#ffc247');
}

/** Pista uz livadu, ispred koje Mate trči prekasno. */
export function nacrtajUvodPistu(p: Platno): void {
  const rnd = sijac(78);
  p.r(0, 80, 320, 14, '#3f9a5a').r(0, 80, 320, 1, '#6cc47e').r(0, 94, 320, 34, '#5c5578').r(0, 94, 320, 1, O);
  for (let i = 0; i < 90; i++) p.r(rnd() * 320, 82 + rnd() * 10, 1, 2, rnd() < 0.5 ? '#2c7a48' : '#6cc47e');
  for (let i = 0; i < 50; i++) p.r(rnd() * 320, 96 + rnd() * 30, 2, 1, '#4a4467');
  for (let x = 8; x < 320; x += 44) p.r(x, 118, 24, 3, BIJELA);
  // Žičana ograda
  for (let x = 0; x < 320; x += 40) p.r(x, 70, 2, 25, O);
  p.r(0, 72, 320, 1, '#6b6486').r(0, 82, 320, 1, '#6b6486');
}
