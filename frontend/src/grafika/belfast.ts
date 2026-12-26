import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
const STAKLO = '#a9d8e6';
/** Luka: beton, čelik i magla, a jedino su dizalice stvarno žute. */
const B = {
  zuta: '#f4c430',
  zutaSvijetla: '#ffe27a',
  zutaTamna: '#c48a1c',
  celik: '#8794ad',
  celikTamni: '#5f6c8a',
  beton: '#b9b6c2',
  betonSvijetli: '#dedbe2',
  betonTamni: '#908ca0',
  cigla: '#a84d44',
  ciglaSvijetla: '#c96a55',
  ciglaTamna: '#7d3840',
  more: '#4f7f9c',
  moreTamno: '#3d6884',
  moreSjaj: '#a9cfe0',
  asfalt: '#55536e',
  asfaltTamni: '#43415c',
};

/* ---------- Slojevi pozadine ---------- */

/** Portalna dizalica visoka kao svi razgovori o njoj. */
function golemaDizalica(p: Platno, x: number, dno: number): void {
  // Lijeva noga je u obliku slova A, desna je ravna
  p.poligon([[x + 8, dno], [x + 16, 40], [x + 22, 40], [x + 14, dno]], () => B.zutaTamna);
  p.poligon([[x + 32, dno], [x + 21, 40], [x + 27, 40], [x + 38, dno]], () => B.zuta);
  p.r(x + 12, 76, 23, 4, B.zutaTamna).r(x + 100, 40, 9, dno - 40, B.zuta).r(x + 106, 40, 3, dno - 40, B.zutaTamna);
  p.r(x, 26, 122, 15, O).r(x + 1, 27, 120, 13, B.zuta).r(x + 1, 27, 120, 3, B.zutaSvijetla).r(x + 1, 37, 120, 3, B.zutaTamna);
  for (let i = x + 10; i < x + 118; i += 12) p.r(i, 31, 1, 5, B.zutaTamna);
  // Kabina i kuka
  p.okvir(x + 58, 40, 12, 9, '#d8dfea', O).r(x + 60, 42, 8, 4, STAKLO).r(x + 63, 49, 1, 20, O).r(x + 61, 69, 5, 3, O);
}

/** Brda u magli i dvije goleme žute dizalice. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(80 + 9 * Math.sin(x / 70) + 4 * Math.sin(x / 27 + 1));
    p.r(x, y, 1, 180 - y, '#a3b9cc');
  }
  golemaDizalica(p, 96, 112);
  golemaDizalica(p, 288, 112);
  // Magla legne na dno
  for (let i = 0; i < 6; i++) p.r(0, 90 + i * 5, sirina, 90, '#c9d7e222');
}

/** Tvornice s nazubljenim krovovima, brod u doku i more. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(301);
  for (let x = -8; x < sirina; ) {
    const zuba = 2 + Math.floor(rnd() * 3);
    const y = 92 - Math.floor(rnd() * 8);
    const w = zuba * 20;
    for (let i = 0; i < zuba; i++) {
      p.poligon([[x + i * 20, y], [x + i * 20 + 14, y - 12], [x + i * 20 + 20, y - 12], [x + i * 20 + 20, y]], () => O);
      p.poligon([[x + i * 20 + 2, y], [x + i * 20 + 15, y - 11], [x + i * 20 + 19, y - 11], [x + i * 20 + 19, y]], (px) => (px > x + i * 20 + 14 ? STAKLO : B.celikTamni));
    }
    p.okvir(x, y, w + 1, 118 - y, rnd() < 0.5 ? B.cigla : B.ciglaTamna, O);
    for (let px = x + 5; px < x + w - 6; px += 10) p.r(px, y + 6, 5, 7, '#e8d9a0').r(px + 2, y + 6, 1, 7, O);
    if (rnd() < 0.7) p.okvir(x + w - 12, y - 34, 7, 34, B.ciglaSvijetla, O).r(x + w - 11, y - 30, 5, 3, BIJELA).krug(x + w - 5, y - 40, 4, '#d8dfea88').krug(x + w + 3, y - 46, 5, '#d8dfea66');
    x += w + 6 + Math.floor(rnd() * 26);
  }
  p.r(0, 113, sirina, 67, B.more).r(0, 113, sirina, 1, O);
  for (let i = 0; i < sirina / 2; i++) p.r(rnd() * sirina, 115 + rnd() * 26, 3 + rnd() * 10, 1, rnd() < 0.6 ? B.moreTamno : B.moreSjaj);
  // Teretni brod
  const b = 330;
  p.poligon([[b, 100], [b + 128, 100], [b + 116, 122], [b + 10, 122]], () => O).poligon([[b + 2, 101], [b + 126, 101], [b + 115, 121], [b + 11, 121]], (_x, y) => (y > 114 ? '#c2453a' : '#33456e'));
  p.r(b + 4, 103, 118, 1, BIJELA).okvir(b + 12, 76, 26, 25, BIJELA, O).okvir(b + 18, 66, 10, 11, '#d8432f', O);
  for (const [x, y] of [[15, 80], [22, 80], [29, 80], [15, 88], [22, 88], [29, 88]] as const) p.r(b + x, y, 4, 4, STAKLO);
  for (const [x, boja] of [[46, '#d98a3f'], [66, '#3f9a72'], [86, '#d8432f']] as const) p.okvir(b + x, 90, 19, 11, boja, O).okvir(b + x + 2, 80, 17, 11, boja, O);
  for (let i = 0; i < 5; i++) p.r(0, 104 + i * 6, sirina, 6, '#dbe5ee1e');
}

/** Rub doka, tračnice i mokra lučka cesta. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(302);
  p.r(0, 134, sirina, 8, O).r(0, 135, sirina, 6, B.betonTamni).r(0, 135, sirina, 1, B.beton);
  for (let x = 0; x < sirina; x += 16) p.r(x, 137, 8, 3, B.zuta);
  p.r(0, 141, sirina, 14, B.beton);
  for (let x = 0; x < sirina; x += 40) p.r(x, 141, 1, 14, B.betonTamni);
  for (let i = 0; i < sirina / 7; i++) p.r(rnd() * sirina, 142 + rnd() * 12, 2 + rnd() * 4, 1, rnd() < 0.5 ? B.betonSvijetli : B.betonTamni);
  p.r(0, 147, sirina, 1, B.celikTamni).r(0, 152, sirina, 1, B.celikTamni);
  p.r(0, 155, sirina, 2, B.betonSvijetli).r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, B.asfalt).r(0, 158, sirina, 1, B.asfaltTamni);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 162 + rnd() * 16, 1 + rnd() * 3, 1, B.asfaltTamni);
  for (let i = 0; i < sirina / 26; i++) p.r(rnd() * sirina, 164 + rnd() * 13, 6 + rnd() * 14, 1, '#7d86a6');
}

/* ---------- Predmeti u luci ---------- */

export function nacrtajKontejnere(p: Platno): void {
  const kontejner = (x: number, y: number, w: number, boja: string, rebra: string) => {
    p.okvir(x, y, w, 28, boja, O).r(x + 1, y + 1, w - 2, 1, '#ffffff55');
    for (let i = x + 4; i < x + w - 2; i += 4) p.r(i, y + 3, 1, 22, rebra);
  };
  kontejner(0, 28, 58, '#3f7fc4', '#2f63a0');
  kontejner(57, 28, 39, '#d98a3f', '#a8652a');
  kontejner(14, 1, 58, '#3f9a72', '#2b6f5b');
}

/** Lučka kontrola: tko dođe na vrata, prvo stane na vagu. */
export function nacrtajKucicu(p: Platno): void {
  p.r(0, 10, 96, 5, O).r(1, 11, 94, 3, '#33456e').r(76, 0, 1, 10, O).r(77, 1, 9, 5, '#d8432f');
  p.okvir(3, 14, 90, 52, BIJELA, O).r(4, 56, 88, 9, '#33456e');
  p.okvir(8, 17, 80, 13, OSNOVNE.ploca, O).tekst('Lučka vaga', 23, 17, OSNOVNE.krema);
  p.okvir(9, 34, 40, 19, STAKLO, O).r(29, 34, 1, 19, O).linija(13, 45, 20, 37, '#e9fbff').linija(34, 45, 41, 37, '#e9fbff');
  p.okvir(60, 33, 20, 33, '#33456e', O).okvir(64, 37, 12, 11, STAKLO, O).r(75, 51, 2, 1, B.zuta);
}

export function nacrtajSvjetlaKucice(p: Platno): void {
  p.r(10, 35, 19, 17, '#ffe27acc').r(30, 35, 18, 17, '#ffe27acc').r(65, 38, 10, 9, '#ffe27acc');
}

/** Declanova radionica: pola aviona je unutra, a druga polovica se još traži. */
export function nacrtajRadionicu(p: Platno): void {
  p.poligon([[0, 24], [20, 3], [112, 3], [132, 24]], () => O).poligon([[3, 23], [21, 5], [111, 5], [129, 23]], (x) => (x % 6 < 1 ? B.celikTamni : B.celik));
  p.okvir(4, 23, 124, 53, B.cigla, O);
  const rnd = sijac(303);
  for (let i = 0; i < 90; i++) p.r(5 + rnd() * 118, 25 + rnd() * 49, 4, 1, rnd() < 0.5 ? B.ciglaTamna : B.ciglaSvijetla);
  p.okvir(12, 27, 72, 13, OSNOVNE.ploca, O).tekst('Radionica', 24, 27, '#ffc247');
  // Otvorena vrata, trup bez krila i krilo bez trupa
  p.okvir(12, 43, 72, 33, '#3a2b4a', O).r(20, 55, 42, 12, O).r(21, 56, 40, 10, '#e8604a').r(21, 61, 40, 2, BIJELA).okvir(48, 51, 10, 7, STAKLO, O).r(66, 47, 4, 29, O).r(67, 48, 2, 28, '#e8604a');
  p.r(24, 67, 3, 9, '#a5623f').r(54, 67, 3, 9, '#a5623f').r(76, 43, 1, 6, O).trapez(75, 3, 73, 7, 48, 3, B.zuta);
  // Ploča s alatom i jedna čarapa
  p.okvir(92, 34, 30, 22, '#d98a5b', O).r(96, 37, 2, 12, B.celikTamni).r(95, 36, 4, 3, B.celikTamni).r(103, 37, 2, 14, B.celikTamni).krug(104, 39, 2, B.celikTamni).r(111, 37, 5, 8, '#d8432f').r(111, 45, 8, 4, '#d8432f').r(111, 39, 5, 1, BIJELA);
  p.krug(100, 68, 7, O).krug(100, 68, 4, B.celik).krug(114, 70, 5, O).krug(114, 70, 2, B.celik);
}

/** Skladište s vratima broj 7. Broja 6 nema, i o tome se ne govori. */
export function nacrtajSkladiste(p: Platno): void {
  p.r(0, 6, 120, 6, O).r(1, 7, 118, 4, B.celik).okvir(3, 11, 114, 59, B.ciglaTamna, O);
  const rnd = sijac(304);
  for (let i = 0; i < 90; i++) p.r(4 + rnd() * 108, 13 + rnd() * 56, 4, 1, rnd() < 0.5 ? B.cigla : '#6a2f3a');
  p.okvir(16, 28, 56, 42, B.celikTamni, O);
  for (let y = 31; y < 68; y += 4) p.r(17, y, 54, 1, B.celik);
  p.krug(94, 34, 11, O).krug(94, 34, 10, B.zuta).tekst('7', 92, 27, O);
  p.okvir(84, 50, 22, 12, STAKLO, O).r(94, 50, 1, 12, O).r(22, 14, 44, 10, O).r(23, 15, 42, 8, BIJELA).tekst('Sidra', 33, 12, '#33456e');
}

function sidro(p: Platno, x: number, y: number): void {
  p.krug(x, y, 2, O).r(x, y + 2, 1, 11, O).r(x - 3, y + 4, 7, 1, O).linija(x - 6, y + 8, x, y + 13, O).linija(x + 6, y + 8, x, y + 13, O);
}

/** Sanduci sa sidrima. Zračna pošta. */
export function nacrtajSanduke(p: Platno): void {
  const sanduk = (x: number, y: number) => {
    p.okvir(x, y, 26, 20, '#c9883f', O).r(x + 1, y + 1, 24, 2, '#e8b06a').r(x + 1, y + 17, 24, 2, '#a5623f').r(x + 1, y + 1, 2, 18, '#a5623f').r(x + 23, y + 1, 2, 18, '#a5623f');
    sidro(p, x + 13, y + 4);
  };
  sanduk(0, 19);
  sanduk(25, 19);
  sanduk(12, 0);
  sanduk(50, 19);
}

export function nacrtajPogacice(p: Platno): void {
  p.r(4, 14, 3, 40, O).r(57, 14, 3, 40, O).okvir(2, 34, 60, 20, '#a5623f', O).r(0, 31, 64, 4, O).r(1, 32, 62, 2, '#e8b06a');
  for (let i = 0; i < 8; i++) p.r(1 + i * 8, 11, 8, 9, i % 2 ? BIJELA : B.zuta).r(2 + i * 8, 20, 6, 2, i % 2 ? BIJELA : B.zuta);
  p.r(0, 10, 65, 1, O).okvir(6, 0, 53, 12, OSNOVNE.ploca, O).tekst('Pogačice', 13, -1, '#ffe27a');
  // Tava i hrpa pogačica; para ide ravno prema ruksaku s kulenom
  p.r(8, 28, 20, 3, O).r(28, 28, 8, 1, O);
  for (const [x, y] of [[40, 28], [48, 28], [44, 25]] as const) p.r(x, y, 9, 3, O).r(x + 1, y, 7, 2, '#f0b050');
  p.r(11, 26, 6, 2, '#f0b050').r(19, 26, 6, 2, '#f0b050').krug(15, 22, 1, BIJELA).krug(20, 20, 1, BIJELA);
  p.tekst('2', 29, 38, BIJELA);
}

export function nacrtajBitvu(p: Platno): void {
  p.r(3, 3, 12, 11, O).r(4, 4, 10, 10, '#33456e').r(0, 0, 18, 5, O).r(1, 1, 16, 3, B.celikTamni).r(4, 9, 12, 2, '#f3dba8').linija(15, 10, 21, 13, '#f3dba8');
}

/** Konop koji se odmotao baš kad je trebao biti namotan. */
export function nacrtajKonop(p: Platno): void {
  for (const [y, r] of [[15, 13], [11, 11], [7, 9]] as const) p.r(15 - r, y - 2, r * 2, 5, O).r(16 - r, y - 1, r * 2 - 2, 3, '#e0b878').r(17 - r, y - 1, r * 2 - 6, 1, '#f8e4b8');
  p.linija(27, 16, 38, 17, O).linija(27, 15, 38, 16, '#e0b878').linija(38, 16, 42, 12, '#e0b878');
}

/** Velika vaga s okruglim brojčanikom; Bronagh joj vjeruje više nego ljudima. */
export function nacrtajVagu(p: Platno): void {
  p.r(0, 46, 58, 6, O).r(1, 47, 56, 3, B.celik).r(4, 44, 40, 3, O).r(5, 45, 38, 1, B.betonSvijetli);
  p.r(48, 22, 5, 26, O).r(49, 23, 2, 24, B.celikTamni).krug(50, 13, 13, O).krug(50, 13, 12, '#d8432f').krug(50, 13, 10, BIJELA);
  for (let i = 0; i < 8; i++) p.r(50 + Math.round(Math.cos(i * 0.785) * 8), 13 + Math.round(Math.sin(i * 0.785) * 8), 1, 1, O);
  p.linija(50, 13, 56, 8, '#d8432f').krug(50, 13, 1, O);
}

/* ---------- Hidroavion ---------- */

export const HIDROAVION = { sirina: 128, visina: 54 };

/** Maevin hidroavion: svaki je dio iz drugog desetljeća. Prozori su prozirni, a kadrovi vrte propeler. */
export function nacrtajHidroavion(p: Platno, kadar: number): void {
  const crvena = '#e2513a';
  const krem = '#fff1d0';
  // Plovci i nosači
  for (const [x1, x2] of [[42, 38], [58, 62], [84, 88]] as const) p.linija(x1, 35, x2, 45, O).linija(x1 + 1, 35, x2 + 1, 45, O);
  p.poligon([[20, 44], [104, 43], [114, 47], [106, 53], [28, 53]], () => O).poligon([[23, 45], [103, 44], [111, 47], [105, 52], [29, 52]], (_x, y) => (y < 47 ? '#d9e4f0' : B.celik));
  // Rep, zakrpan
  p.poligon([[2, 4], [15, 4], [28, 22], [6, 24]], () => O).poligon([[4, 5], [14, 5], [26, 22], [7, 23]], (_x, y) => (y < 12 ? '#2f8f8a' : crvena));
  // Trup: donja polovica puna, gornja oko prozora
  p.poligon([[4, 22], [40, 18], [106, 20], [117, 25], [117, 32], [104, 38], [50, 38], [6, 28]], () => O);
  p.poligon([[6, 23], [40, 19], [105, 21], [115, 26], [115, 31], [103, 37], [51, 37], [8, 27]], (x, y) => (y === 31 || y === 32 ? krem : x > 60 && x < 72 && y > 26 ? '#f4c430' : crvena));
  p.r(54, 9, 48, 3, O).r(54, 9, 3, 15, O).r(100, 11, 3, 13, O).r(76, 9, 4, 15, O).r(77, 10, 2, 14, crvena).izbrisi(57, 12, 19, 12).izbrisi(80, 12, 20, 12);
  p.r(55, 24, 48, 1, O).r(64, 27, 1, 3, O).r(68, 27, 1, 3, O);
  // Krilo na krovu, s flasterom
  p.r(38, 3, 70, 7, O).r(39, 4, 68, 5, krem).r(39, 4, 68, 1, '#ffffff').r(39, 8, 68, 1, '#d9c9b0').okvir(86, 3, 12, 7, '#a9d8e6', O).r(90, 4, 1, 5, O).r(93, 4, 1, 5, O);
  // Nos i propeler
  p.r(115, 24, 6, 9, O).r(116, 25, 4, 7, B.celik).r(121, 27, 2, 3, O);
  if (kadar) p.r(122, 12, 2, 33, '#5f6c8a99');
  else p.r(122, 14, 3, 12, O).r(122, 31, 3, 12, O).r(123, 15, 1, 10, '#d98a5b').r(123, 32, 1, 10, '#d98a5b');
  // Crvena lampica koja se upali kad je sve u redu
  p.r(108, 22, 3, 2, '#ff5a4f');
}

/** Isti avion izdaleka, za mini igru. */
export function nacrtajAvioncic(p: Platno, kadar: number): void {
  p.linija(18, 17, 17, 22, O).linija(34, 17, 35, 22, O).r(9, 21, 36, 5, O).r(10, 22, 33, 3, '#d9e4f0').r(11, 24, 30, 1, B.celik);
  p.poligon([[0, 2], [7, 2], [13, 11], [2, 12]], () => O).poligon([[2, 3], [6, 3], [11, 11], [3, 11]], () => '#2f8f8a');
  p.r(3, 9, 42, 9, O).r(4, 10, 42, 7, '#e2513a').r(4, 14, 42, 1, '#fff1d0').r(46, 11, 3, 5, O);
  p.r(22, 4, 20, 7, O).r(23, 5, 8, 5, STAKLO).r(32, 5, 9, 5, STAKLO).r(25, 5, 4, 2, '#5e3423').r(25, 7, 4, 3, '#f6bf8f').r(34, 5, 5, 2, '#8a5232').r(35, 7, 4, 3, '#eaa878');
  p.r(16, 0, 28, 5, O).r(17, 1, 26, 3, '#fff1d0');
  p.r(49, kadar ? 9 : 6, 2, kadar ? 9 : 15, kadar ? '#5f6c8a' : O);
}

/** Oblak koji nije raspoložen; kadar 1 sijevne. */
export function nacrtajOlujniOblak(p: Platno, kadar: number): void {
  const oblik = [[13, 15, 11], [27, 11, 11], [41, 15, 11], [27, 18, 11]] as const;
  for (const [x, y, r] of oblik) p.krug(x, y, r, O);
  for (const [x, y, r] of oblik) p.krug(x, y, r - 1, '#5b5f82');
  p.krug(24, 9, 7, '#7d82a8').krug(12, 13, 6, '#6f7498').r(8, 22, 38, 2, '#43466a');
  // Namršten je
  p.linija(19, 14, 24, 16, O).linija(35, 14, 30, 16, O).r(22, 17, 2, 2, BIJELA).r(31, 17, 2, 2, BIJELA).r(25, 22, 5, 1, O);
  if (kadar) p.poligon([[26, 27], [33, 27], [29, 33], [34, 33], [24, 44], [27, 36], [22, 36]], () => '#ffe03d');
}

/** Lučka dizalica u koju se ne valja zaletjeti. */
export function nacrtajDizalicuLet(p: Platno): void {
  p.r(12, 14, 12, 126, O).r(13, 15, 10, 125, B.zuta);
  for (let y = 18; y < 140; y += 12) p.linija(13, y, 22, y + 10, B.zutaTamna).linija(22, y, 13, y + 10, B.zutaTamna).r(13, y - 1, 10, 1, B.zutaTamna);
  p.r(0, 8, 44, 7, O).r(1, 9, 42, 5, B.zuta).r(1, 9, 42, 1, B.zutaSvijetla).okvir(8, 0, 18, 10, '#d8dfea', O).r(17, 3, 7, 4, STAKLO).r(38, 15, 1, 14, O).r(36, 29, 5, 4, O);
}

export function nacrtajLuckoMore(p: Platno, sirina: number): void {
  const rnd = sijac(306);
  p.r(0, 152, sirina, 28, B.more).r(0, 152, sirina, 1, B.moreSjaj);
  for (let i = 0; i < sirina / 3; i++) p.r(rnd() * (sirina - 12), 154 + rnd() * 24, 4 + rnd() * 9, 1, rnd() < 0.6 ? B.moreTamno : B.moreSjaj);
}

/* ---------- Mali avion koji prati Matu ---------- */

export const MALI_AVION = { sirina: 62, visina: 28 };

/** Pilot se vidi samo kao obris s kapom; kadrovi mašu. */
export function nacrtajMaliAvion(p: Platno, kadar: number): void {
  p.poligon([[0, 4], [8, 4], [16, 13], [3, 14]], () => O).poligon([[2, 5], [7, 5], [14, 13], [4, 13]], () => '#2ba7b8');
  p.poligon([[3, 11], [30, 10], [50, 11], [56, 14], [54, 19], [40, 22], [22, 21]], () => O);
  p.poligon([[5, 12], [30, 11], [49, 12], [54, 14], [53, 18], [40, 21], [23, 20]], (_x, y) => (y > 17 ? '#1c7a93' : y > 15 ? '#2ba7b8' : '#fff1d0'));
  // Obris s kapom, i ruka
  p.r(33, 4, 7, 7, O).r(32, 3, 10, 2, O).r(33, 1, 7, 3, O).r(31, 9, 12, 2, O);
  if (kadar) p.r(44, 0, 2, 9, O).r(43, 0, 4, 3, O);
  else p.r(43, 5, 6, 2, O).r(48, 3, 3, 4, O);
  p.poligon([[22, 15], [42, 15], [34, 21], [14, 21]], () => O).poligon([[23, 16], [39, 16], [33, 20], [17, 20]], () => '#7fdbe0');
  p.r(26, 22, 2, 3, O).krug(26, 25, 2, O).r(57, kadar ? 12 : 7, 2, kadar ? 9 : 19, kadar ? '#5f6c8a' : O);
}

/* ---------- Posao i suvenir ---------- */

/** Bubanj za konop, gol; konop na njega crta sama igra. */
export function nacrtajBubanj(p: Platno): void {
  p.r(12, 92, 12, 12, O).r(112, 92, 12, 12, O).r(0, 102, 136, 5, O).r(1, 103, 134, 3, '#a5623f');
  for (const x of [18, 118]) p.krug(x, 50, 46, O).krug(x, 50, 44, '#c9883f').krug(x, 50, 36, '#a5623f').krug(x, 50, 34, '#c9883f').krug(x, 50, 7, O).krug(x, 50, 5, B.celik);
  p.izbrisi(30, 0, 76, 34).izbrisi(30, 66, 76, 34).r(30, 34, 76, 32, O).r(30, 35, 76, 30, '#a5623f').r(30, 37, 76, 3, '#c9883f');
}

/** Mornarski čvor. Nitko ga ne zna odvezati, pa se prodaje kao ukras. */
export function nacrtajCvor(p: Platno): void {
  p.r(0, 0, 32, 32, '#7fb4d4').r(0, 25, 32, 7, '#5a93b8').krug(16, 14, 12, '#a9d4ea');
  const uze = (x: number, y: number, r: number) => p.krug(x, y, r, O).krug(x, y, r - 1, '#f0cf90').krug(x, y, r - 3, O).krug(x, y, r - 4, '#a9d4ea');
  uze(11, 13, 8);
  uze(21, 15, 8);
  p.linija(12, 6, 20, 22, O).linija(13, 6, 21, 22, '#f0cf90').linija(14, 6, 22, 22, '#f0cf90').linija(15, 6, 23, 22, O);
  p.r(2, 24, 8, 4, O).r(3, 25, 7, 2, '#f0cf90').r(23, 24, 8, 4, O).r(23, 25, 7, 2, '#f0cf90').r(2, 24, 2, 4, '#d8432f').r(29, 24, 2, 4, '#d8432f');
}
