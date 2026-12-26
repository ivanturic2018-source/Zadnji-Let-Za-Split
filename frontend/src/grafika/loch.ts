import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Škotska: ljubičasta brda, tamnozeleni borovi i snijeg. */
export const SKOTSKA = {
  brdo: '#7a6bb0',
  brdoTamno: '#5d5190',
  brdoDaleko: '#a79fd0',
  snijeg: '#ffffff',
  snijegSjena: '#cfdaf2',
  snijegTamni: '#a6b7de',
  bor: '#1f5a52',
  borSvijetli: '#2f7d66',
  borTamni: '#153f42',
  jezero: '#2f5070',
  jezeroTamno: '#223c58',
  jezeroSjaj: '#7fa3c0',
  kamen: '#8a86a0',
  kamenSvijetli: '#b3b0c4',
  kamenTamni: '#625e7c',
  cesta: '#4b4966',
  cestaTamna: '#3b3954',
};
const S = SKOTSKA;
const NESSIE = { osnovna: '#4fa88a', svijetla: '#86d4b0', tamna: '#2f7568' };
const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Krajolik ---------- */

function planina(p: Platno, vrhX: number, vrhY: number, sirina: number, dno: number): void {
  for (let y = vrhY; y < dno; y++) {
    const dio = (y - vrhY) / (dno - vrhY);
    const pola = Math.round((sirina / 2) * dio + Math.sin(y / 3) * 1.5 + 1);
    p.r(vrhX - pola, y, pola, 1, S.brdo).r(vrhX, y, pola, 1, S.brdoTamno);
    // Snijeg se s vrha spušta u jezicima, svaki do svoje visine
    for (let x = -pola; x < pola; x++) {
      const jezik = 0.42 + 0.14 * Math.sin(x / 3 + vrhX) + 0.07 * Math.sin(x * 1.3);
      if (dio < jezik) p.r(vrhX + x, y, 1, 1, x < 0 ? S.snijeg : S.snijegSjena);
    }
  }
}

function bor(p: Platno, x: number, dno: number, h: number, snijeg = true): void {
  p.r(x - 1, dno - 4, 2, 4, '#4a2b33');
  for (let i = 0; i < 3; i++) {
    const w = Math.round((h * (0.32 + i * 0.17)) / 1.1);
    const y = Math.round(dno - 3 - h + i * h * 0.27);
    p.trapez(x, 1, x - w / 2, w, y, Math.round(h * 0.42), i % 2 ? S.bor : S.borTamni);
    if (snijeg) p.trapez(x, 1, x - w / 4, Math.max(1, w / 3), y, Math.max(2, Math.round(h * 0.16)), S.snijeg);
  }
}

/** Planine pod snijegom; ponavljaju se u krug, pa služe i mjestu i vožnji. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(70 + 7 * val(x, 2, 1) + 4 * val(x, 5));
    p.r(x, y, 1, 180 - y, S.brdoDaleko);
  }
  for (const [x, y, w] of [[60, 42, 150], [250, 50, 130], [390, 38, 160], [160, 58, 120], [320, 60, 100]] as const) {
    planina(p, x, y, w, 118);
    if (x + w / 2 > KRUG) planina(p, x - KRUG, y, w, 118);
    if (sirina > KRUG) planina(p, x + KRUG, y, w, 118);
  }
  p.r(0, 114, sirina, 66, S.brdoTamno);
}

/** Ruševina dvorca na rtu. Krov čeka majstora od 1692. */
function dvorac(p: Platno, x: number, dno: number): void {
  p.okvir(x, dno - 40, 24, 40, S.kamen, O).r(x + 17, dno - 39, 6, 39, S.kamenTamni);
  for (let i = 0; i < 24; i += 7) p.okvir(x + i, dno - 44, 5, 5, S.kamen, O);
  p.izbrisi(x + 13, dno - 45, 12, 9).linija(x + 12, dno - 44, x + 15, dno - 37, O).linija(x + 15, dno - 37, x + 24, dno - 34, O);
  p.r(x + 6, dno - 32, 4, 7, '#2a2440').r(x + 6, dno - 18, 4, 7, '#2a2440');
  p.poligon([[x + 24, dno], [x + 24, dno - 18], [x + 34, dno - 20], [x + 44, dno - 12], [x + 56, dno - 15], [x + 70, dno - 5], [x + 70, dno]], () => O);
  p.poligon([[x + 25, dno], [x + 25, dno - 17], [x + 34, dno - 19], [x + 44, dno - 11], [x + 56, dno - 14], [x + 69, dno - 4], [x + 69, dno]], () => S.kamen);
  p.krug(x + 38, dno - 5, 4, O).r(x + 34, dno - 5, 9, 5, O).r(x, dno - 41, 13, 1, S.snijeg).r(x + 26, dno - 19, 8, 1, S.snijeg).r(x + 46, dno - 14, 9, 1, S.snijeg);
}

/** Tamno jezero, druga obala s borovima i dvorac. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(321);
  p.r(0, 99, sirina, 6, S.snijegTamni).r(0, 103, sirina, 3, S.borTamni);
  for (let x = 2; x < sirina; x += 5 + rnd() * 9) bor(p, Math.round(x), 105, 9 + Math.floor(rnd() * 9), rnd() < 0.6);
  p.r(0, 105, sirina, 75, S.jezero).r(0, 105, sirina, 1, O);
  for (let i = 0; i < sirina / 2; i++) p.r(rnd() * sirina, 107 + rnd() * 34, 4 + rnd() * 12, 1, rnd() < 0.72 ? S.jezeroTamno : S.jezeroSjaj);
  // Rt
  for (const x of [372, 60]) {
    p.poligon([[x - 26, 118], [x - 8, 108], [x + 84, 108], [x + 112, 119]], () => O).poligon([[x - 23, 117], [x - 7, 109], [x + 83, 109], [x + 107, 118]], (_x, y) => (y < 112 ? S.snijeg : S.kamenTamni));
  }
  dvorac(p, 376, 110);
  for (const [x, h] of [[56, 26], [70, 34], [86, 22], [104, 30], [128, 24]] as const) bor(p, x, 111, h);
}

/** Zasnježena obala, a ispred nje cesta. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(322);
  for (let x = 0; x < sirina; x += 6) p.krug(x, 141 - rnd() * 2, 3 + rnd() * 2, O);
  for (let x = 0; x < sirina; x += 6) p.krug(x, 142 - rnd() * 2, 3 + rnd() * 2, S.snijegSjena);
  p.r(0, 141, sirina, 14, S.snijeg);
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 142 + rnd() * 12, 3 + rnd() * 8, 1, S.snijegSjena);
  for (let i = 0; i < sirina / 70; i++) {
    const x = rnd() * sirina;
    p.r(x, 141 + rnd() * 3, 6, 3, O).r(x + 1, 142, 4, 1, S.kamen);
  }
  p.r(0, 155, sirina, 2, S.snijegTamni).r(0, 157, sirina, 1, O).r(0, 158, sirina, 22, S.cesta).r(0, 158, sirina, 1, S.cestaTamna);
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 161 + rnd() * 17, 1 + rnd() * 3, 1, S.cestaTamna);
  for (let i = 0; i < sirina / 30; i++) p.r(rnd() * sirina, 163 + rnd() * 14, 5 + rnd() * 9, 1, S.snijegTamni);
}

/* ---------- Predmeti uz jezero ---------- */

export function nacrtajBor(p: Platno): void {
  p.r(20, 66, 6, 10, O).r(21, 66, 4, 9, '#7d432f');
  for (const [y, w, h] of [[42, 44, 26], [23, 34, 26], [4, 22, 26]] as const) {
    p.trapez(22, 2, 23 - w / 2, w, y, h, O).trapez(22, 2, 25 - w / 2, w - 4, y + 2, h - 3, S.borTamni).trapez(22, 1, 26 - w / 2, w / 2.6, y + 3, h - 5, S.borSvijetli);
    p.trapez(22, 2, 23 - w / 3.4, w / 2, y + 1, 7, S.snijeg).r(24 - w / 2, y + h - 3, 7, 2, S.snijeg).r(14 + w / 2, y + h - 3, 7, 2, S.snijegSjena);
  }
}

export function nacrtajKasu(p: Platno): void {
  p.okvir(2, 14, 56, 38, '#6b4a8a', O).r(3, 44, 54, 7, '#4a3468').r(0, 11, 60, 4, O).r(1, 9, 58, 3, S.snijeg);
  p.okvir(8, 0, 44, 13, OSNOVNE.ploca, O).tekst('Kaša', 20, 0, '#ffe27a').okvir(7, 18, 46, 19, '#ffe9a8', O).r(5, 36, 50, 3, O).r(6, 37, 48, 1, '#d98a5b');
  p.r(14, 27, 16, 9, O).r(15, 28, 14, 7, S.kamenTamni).r(13, 26, 18, 2, O).krug(19, 22, 1, '#ffffff').krug(24, 20, 1, '#ffffff');
  for (const x of [35, 43]) p.r(x, 31, 7, 5, O).r(x + 1, 31, 5, 1, '#f0dcb0').r(x + 1, 32, 5, 3, '#4f8fc0');
}

/** Fionina istraživačka postaja. Na ploči je broj dokaza. */
export function nacrtajSator(p: Platno): void {
  p.poligon([[0, 50], [26, 8], [62, 8], [84, 50]], () => O).poligon([[3, 49], [27, 10], [61, 10], [81, 49]], (x) => (x < 34 ? '#ffd84a' : '#e0a52a'));
  p.poligon([[24, 49], [34, 20], [44, 49]], () => '#4a3350').linija(34, 20, 34, 10, O).poligon([[26, 9], [62, 9], [66, 15], [23, 15]], () => S.snijeg);
  p.r(72, 0, 1, 30, O).krug(72, 3, 4, O).krug(72, 3, 3, '#d9cfe0').okvir(44, 23, 38, 23, BIJELA, O).tekst('Nessie', 49, 21, '#33456e').tekst('0', 61, 32, '#d8432f');
}

export function nacrtajTeleskop(p: Platno): void {
  p.linija(12, 14, 4, 31, O).linija(12, 14, 20, 31, O).linija(12, 14, 12, 31, O);
  p.poligon([[0, 12], [20, 2], [24, 9], [3, 18]], () => O).poligon([[2, 12], [19, 4], [22, 9], [4, 16]], (x) => (x > 17 ? '#a9d8e6' : '#33456e'));
}

export function nacrtajCamac(p: Platno): void {
  p.poligon([[0, 6], [64, 6], [55, 21], [9, 21]], () => O).poligon([[3, 8], [61, 8], [54, 20], [10, 20]], (_x, y) => (y < 11 ? '#e8b06a' : y % 4 === 3 ? '#7d432f' : '#a5623f'));
  p.linija(14, 9, 44, 0, O).linija(14, 10, 44, 1, '#d98a5b').r(43, 0, 7, 3, O).r(44, 1, 5, 1, '#d98a5b').r(20, 6, 10, 2, S.snijeg);
}

export function nacrtajKiosk(p: Platno): void {
  p.r(0, 13, 78, 5, O).r(1, 11, 76, 4, S.snijeg).okvir(3, 17, 72, 43, '#33456e', O).r(4, 50, 70, 9, '#27375a');
  p.okvir(12, 0, 54, 14, OSNOVNE.ploca, O).tekst('Razgled', 23, 0, '#ffc247').okvir(9, 22, 34, 20, '#ffe9a8', O).r(7, 41, 38, 3, O).r(8, 42, 36, 1, '#d98a5b');
  // Plakat s magljenom fotografijom
  p.okvir(50, 22, 20, 24, BIJELA, O).r(52, 24, 16, 13, S.jezero).r(55, 30, 9, 3, S.jezeroSjaj).r(61, 26, 2, 6, S.jezeroSjaj).r(53, 40, 14, 1, O).r(53, 42, 9, 1, O);
}

/** Tri patke koje su čule za kruh. */
export function nacrtajPatke(p: Platno): void {
  for (const [x, y] of [[0, 4], [17, 0], [32, 5]] as const) p.pomaknuto(x, y, (q) => nacrtajPatku(q, 0));
}

/** Patka: kadar 0 pliva, 1 sretno raširi krila. */
export function nacrtajPatku(p: Platno, kadar: number): void {
  p.r(1, 6, 13, 6, O).r(2, 7, 11, 4, '#a5623f').r(3, 8, 7, 2, '#c9b48a').r(9, 0, 6, 8, O).r(10, 1, 4, 5, '#1f9a6a').r(10, 6, 4, 1, BIJELA).r(14, 3, 3, 2, '#ffb63d').r(12, 2, 1, 1, O).r(0, 5, 3, 3, O);
  if (kadar) p.r(2, 1, 6, 7, O).r(3, 2, 4, 6, '#c9b48a');
}

/** Nessie: 0 samo mjehurići, 1 proviri, 2 izroni do vrata, 3 žvače tuđi sendvič. */
export function nacrtajNessie(p: Platno, kadar: number): void {
  const { osnovna, svijetla, tamna } = NESSIE;
  const voda = () => p.r(2, 36, 40, 1, S.jezeroSjaj).r(7, 38, 28, 1, S.jezeroSjaj).r(0, 39, 12, 1, S.jezeroSjaj);
  if (kadar === 0) {
    for (const [x, y, r] of [[18, 33, 2], [24, 29, 1], [27, 35, 2], [21, 25, 1]] as const) p.krug(x, y, r, S.jezeroSjaj).r(x, y, 1, 1, '#ffffff');
    voda();
    return;
  }
  const dy = kadar === 1 ? 20 : 0;
  const vrat = kadar === 1 ? 5 : 25;
  // Grbe
  if (kadar >= 2) p.krug(9, 37, 7, O).krug(9, 37, 6, osnovna).r(6, 32, 4, 1, svijetla).izbrisi(0, 38, 20, 8);
  p.r(20, 11 + dy, 9, vrat + 1, O).r(21, 11 + dy, 7, vrat, osnovna).r(21, 11 + dy, 2, vrat, svijetla).r(26, 11 + dy, 2, vrat, tamna);
  p.r(19, 2 + dy, 18, 12, O).r(20, 1 + dy, 11, 1, O).r(20, 2 + dy, 11, 10, osnovna).r(30, 5 + dy, 6, 8, osnovna).r(20, 2 + dy, 9, 2, svijetla);
  p.r(21, -1 + dy, 2, 3, O).r(27, -1 + dy, 2, 3, O).r(27, 5 + dy, 3, 4, '#ffffff').r(29, 6 + dy, 1, 2, O).r(33, 7 + dy, 1, 1, O).r(24, 9 + dy, 3, 2, '#f08a9a').r(30, 11 + dy, 5, 1, O);
  if (kadar === 3) p.r(34, 9 + dy, 8, 6, O).r(35, 10 + dy, 6, 1, '#f0dcb0').r(35, 11 + dy, 6, 1, '#d8432f').r(35, 12 + dy, 6, 2, '#f0dcb0');
  voda();
}

/** Nessie za razgovor: sramežljiva, pa gleda u stranu. */
export function nacrtajPortretNessie(p: Platno): void {
  const { osnovna, svijetla, tamna } = NESSIE;
  p.r(0, 0, 32, 32, '#6f8fc0').r(0, 25, 32, 7, S.jezero).r(3, 27, 9, 1, S.jezeroSjaj).r(20, 29, 10, 1, S.jezeroSjaj);
  p.r(7, 17, 13, 15, O).r(8, 17, 11, 15, osnovna).r(8, 17, 3, 15, svijetla).r(16, 17, 3, 15, tamna);
  p.r(6, 0, 4, 6, O).r(7, 1, 2, 4, svijetla).r(16, 0, 4, 6, O).r(17, 1, 2, 4, svijetla);
  p.krug(13, 12, 9, O).krug(13, 12, 8, osnovna).r(16, 10, 13, 11, O).r(16, 11, 12, 9, osnovna).r(8, 5, 9, 2, svijetla);
  p.r(12, 8, 6, 7, '#ffffff').r(15, 11, 3, 3, O).r(12, 7, 6, 1, O).r(25, 13, 1, 2, O).r(18, 16, 5, 3, '#f08a9a').r(21, 18, 5, 1, O).r(25, 17, 1, 1, O);
}

/** Kamen s uklesanom spiralom. */
export function nacrtajKamenSpiralu(p: Platno): void {
  p.r(0, 0, 32, 32, '#9a8fd0').r(0, 25, 32, 7, '#7a6bb0').krug(16, 14, 12, '#c4bce8');
  p.poligon([[6, 10], [14, 3], [24, 5], [28, 15], [24, 26], [9, 27], [4, 19]], () => O).poligon([[7, 11], [14, 5], [23, 7], [26, 15], [23, 25], [10, 25], [6, 19]], (x, y) => (x + y < 24 ? S.kamenSvijetli : S.kamen));
  const spirala = [[16, 15], [17, 15], [18, 14], [18, 13], [17, 12], [16, 11], [15, 11], [14, 12], [13, 13], [13, 15], [13, 16], [14, 18], [15, 19], [17, 19], [19, 19], [20, 18], [21, 16], [22, 14], [21, 11], [20, 9], [18, 8], [16, 8]] as const;
  for (const [x, y] of spirala) p.r(x, y, 1, 1, '#4a3f78').r(x, y + 1, 1, 1, '#d9d4f0');
}

/* ---------- Turistički bus bez krova ---------- */

export const RAZGLED = { sirina: 140, visina: 66 };

/** Hamishev bus: krova nema od prošle zime, a snijeg je uračunat u cijenu. */
export function nacrtajRazgled(p: Platno): void {
  const lj = '#6b4a9a';
  const zuta = '#ffc247';
  // Ograda gornjeg kata
  p.r(2, 15, 134, 14, O).r(3, 17, 132, 11, lj).r(3, 17, 132, 1, '#9a78c8').r(2, 13, 134, 2, S.snijeg).r(12, 15, 30, 1, S.snijegSjena);
  p.r(3, 22, 132, 3, zuta);
  // Donji kat
  p.r(1, 28, 137, 30, O).r(2, 28, 135, 29, lj).r(2, 48, 135, 3, zuta).r(2, 53, 135, 4, '#4a3270');
  for (let x = 7; x < 82; x += 19) p.okvir(x, 31, 16, 14, '#a9d8e6', O).linija(x + 4, 41, x + 10, 34, '#e9fbff');
  p.okvir(86, 31, 13, 26, '#a9d8e6', O).r(92, 31, 1, 26, O);
  // Prozirni prozor vozačeve kabine
  p.r(104, 30, 32, 16, O).izbrisi(106, 32, 28, 13).r(136, 32, 1, 12, '#a9d8e6').r(137, 30, 2, 17, O);
  p.r(133, 50, 5, 4, '#ffe58a').r(1, 50, 3, 4, '#e8392f').r(128, 57, 12, 3, '#d9cfe0').r(0, 57, 10, 3, '#d9cfe0');
  for (const x of [26, 112]) p.krug(x, 58, 8, O).krug(x, 58, 5, '#d9cfe0').krug(x, 58, 1, O);
}

/** Cesta u snijegu, za vožnju kroz Škotsku. */
export function nacrtajCestuSnijeg(p: Platno): void {
  const rnd = sijac(331);
  for (let x = 0; x < KRUG; x += 6) p.krug(x, 142, 4, S.snijegSjena);
  p.r(0, 141, KRUG, 8, S.snijeg).r(0, 147, KRUG, 1, S.snijegTamni).r(0, 148, KRUG, 32, S.cesta).r(0, 148, KRUG, 1, O);
  for (let i = 0; i < 150; i++) p.r(rnd() * (KRUG - 4), 150 + rnd() * 28, 1 + rnd() * 3, 1, S.cestaTamna);
  for (let i = 0; i < 34; i++) p.r(rnd() * (KRUG - 14), 150 + rnd() * 28, 5 + rnd() * 9, 1, S.snijegTamni);
  for (let x = 6; x < KRUG; x += 40) p.r(x, 173, 20, 2, '#e6e0f0');
  for (let x = 20; x < KRUG; x += 96) p.r(x, 130, 3, 14, O).r(x + 1, 131, 1, 12, '#d8432f').r(x + 1, 131, 1, 3, S.snijeg);
}

/** Borovi i zaleđene livade koji prolaze uz cestu. */
export function nacrtajPutSredina(p: Platno): void {
  const rnd = sijac(332);
  const brijeg = (x: number) => Math.round(116 + 6 * val(x, 2) + 3 * val(x, 3, 1));
  for (let i = 0; i < 26; i++) {
    const x = 16 + Math.floor(rnd() * (KRUG - 32));
    bor(p, x, brijeg(x) + 3, 18 + Math.floor(rnd() * 18));
  }
  for (let x = 0; x < KRUG; x++) {
    const y = brijeg(x);
    p.r(x, y, 1, 180 - y, S.snijegSjena).r(x, y, 1, 2, S.snijeg);
    if ((x * 7) % 11 < 2) p.r(x, y + 7 + (x % 9), 2, 1, S.snijegTamni);
  }
}

/* ---------- Let iznad mora ---------- */

export function nacrtajLetDaleko(p: Platno): void {
  const rnd = sijac(341);
  p.r(0, 118, KRUG, 62, '#4a80b0').r(0, 118, KRUG, 1, '#cfe8f5');
  for (let i = 0; i < 160; i++) p.r(rnd() * (KRUG - 10), 120 + rnd() * 58, 3 + rnd() * 8, 1, rnd() < 0.6 ? '#3d6f9c' : '#8fbfdc');
  for (const [x, w, h] of [[40, 90, 12], [200, 60, 8], [320, 120, 16]] as const) {
    for (let i = 0; i < w; i++) {
      const v = Math.round(h * Math.sin((i / w) * Math.PI) + 2 * Math.sin(i / 5));
      if (v > 0) p.r(x + i, 119 - v, 1, v, '#6b7fae').r(x + i, 119 - v, 1, 2, S.snijegSjena);
    }
  }
}

/** Otoci odozgo-sa-strane, s valovima oko sebe. */
export function nacrtajLetSredina(p: Platno): void {
  const rnd = sijac(342);
  for (const [x, w] of [[70, 74], [250, 48], [370, 86]] as const) {
    p.trapez(x + 5, w - 10, x - 3, w + 6, 143, 7, '#cfe8f5').trapez(x + 10, w - 20, x, w, 136, 11, O).trapez(x + 11, w - 22, x + 1, w - 2, 137, 9, '#4b8a5a').r(x + 14, 137, w - 30, 2, '#7fc48a');
    for (let i = 0; i < 4; i++) p.r(x + 14 + rnd() * (w - 34), 133 + rnd() * 3, 5, 4, i % 2 ? BIJELA : '#2f7d66');
  }
}

export function nacrtajLetOblake(p: Platno): void {
  for (const [x, y, r] of [[40, 172, 13], [58, 168, 16], [78, 173, 13], [230, 176, 12], [246, 171, 15], [264, 175, 12], [390, 170, 14], [410, 166, 17], [432, 172, 13]] as const) p.krug(x, y, r, '#ffffffdd');
}

/* ---------- Mini igra "Nessie" ---------- */

/** Jezero preko cijelog ekrana; u kutu Fiona snima suprotnu obalu. */
export function nacrtajJezero(p: Platno): void {
  const rnd = sijac(351);
  p.r(0, 58, 320, 122, S.jezero).r(0, 57, 320, 1, O).r(0, 52, 320, 5, S.snijegTamni);
  for (let x = 4; x < 320; x += 6 + rnd() * 10) bor(p, Math.round(x), 57, 8 + Math.floor(rnd() * 9));
  for (let i = 0; i < 260; i++) {
    const y = 60 + rnd() * 118;
    p.r(rnd() * 318, y, 3 + ((y - 50) / 130) * 14 * rnd(), 1, rnd() < 0.75 ? S.jezeroTamno : S.jezeroSjaj);
  }
  dvorac(p, 238, 58);
  p.poligon([[0, 180], [0, 158], [70, 162], [104, 172], [116, 180]], () => O).poligon([[0, 180], [0, 160], [69, 164], [102, 173], [112, 180]], () => S.snijeg);
}

/** Mamci: 0 trupac, 1 patka, 2 stara guma. */
export function nacrtajMamac(p: Platno, kadar: number): void {
  if (kadar === 0) p.r(4, 12, 28, 9, O).r(5, 13, 26, 7, '#7d5238').r(6, 14, 20, 1, '#a5764f').krug(30, 16, 4, O).krug(30, 16, 3, '#d9a870').r(12, 6, 3, 7, O).r(13, 7, 1, 6, '#7d5238');
  else if (kadar === 1) p.pomaknuto(10, 9, (q) => nacrtajPatku(q, 0));
  else p.krug(18, 14, 10, O).krug(18, 14, 9, '#4a4460').krug(18, 14, 5, O).krug(18, 14, 4, S.jezero).r(12, 7, 5, 1, '#7d7898');
  p.izbrisi(0, 21, 36, 9).r(2, 21, 32, 1, S.jezeroSjaj).r(8, 23, 20, 1, S.jezeroSjaj);
}
