import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Aerodrom: hladno staklo i čelik, žuti putokazi i crveno-zeleni Božić. */
const A = {
  celik: '#c3cede',
  celikSvijetli: '#e6edf6',
  celikTamni: '#8d9bb8',
  pod: '#d5d3e0',
  podTamni: '#b9b5cb',
  podSjaj: '#f0eff7',
  zuta: '#ffd23f',
  ploca: '#1f2540',
  staklo: '#a9d8e633',
  snijeg: '#f4f7ff',
  snijegSjena: '#c2cfec',
  asfalt: '#565d80',
  asfaltTamni: '#454b6d',
  zelena: '#1f7a55',
  crvena: '#d02f35',
  traka: '#3a3f58',
  trakaSvijetla: '#525876',
};
/** Gdje počinje dvorana; ispred nje je pločnik na kojem staje kočija. */
export const TERMINAL = { x: 256, sirina: 1104, visina: 147 };

const KULEN = { osnovna: '#a82a2f', svijetla: '#dc5642', tamna: '#7d1f2b', spaga: '#f3dba8' };

/* ---------- Izvana ---------- */

export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(92 + 8 * Math.sin(x / 47 + 1) + 3 * Math.sin(x / 15));
    p.r(x, y, 1, 180 - y, '#9aa8d2').r(x, y, 1, 3, A.snijegSjena);
  }
  const rnd = sijac(1001);
  for (let x = 6; x < sirina; x += 20 + rnd() * 34) {
    const h = 9 + rnd() * 18;
    const w = 12 + rnd() * 12;
    p.r(x, 112 - h, w, h + 8, '#7f8dba');
    for (let wy = 115 - h; wy < 112; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (rnd() < 0.5) p.r(wx, wy, 2, 2, '#ffe9a8');
  }
  // Kontrolni toranj, isti onaj iz izbornika samo dalje
  p.trapez(151, 8, 149, 12, 66, 50, O).trapez(152, 6, 150, 10, 66, 50, '#cfd6ea').trapez(142, 26, 147, 16, 54, 12, O).trapez(144, 22, 148, 14, 55, 10, '#8fd4e8').r(141, 50, 28, 4, O).r(142, 51, 26, 2, '#6b5fa0').r(154, 40, 1, 10, O).r(153, 38, 3, 3, '#ff5a4f');
  p.r(0, 118, sirina, 62, A.snijegSjena).r(0, 118, sirina, 2, A.snijeg);
}

/** Avion bez ijednog natpisa; razlikuju se samo po repu. */
function parkirani(p: Platno, x: number, y: number, rep: string): void {
  p.poligon([[x, y - 26], [x + 12, y - 26], [x + 26, y - 6], [x + 6, y - 6]], () => O).poligon([[x + 2, y - 25], [x + 11, y - 25], [x + 24, y - 6], [x + 7, y - 6]], () => rep);
  p.poligon([[x + 4, y - 10], [x + 84, y - 10], [x + 96, y - 3], [x + 90, y + 4], [x + 22, y + 4]], () => O).poligon([[x + 6, y - 9], [x + 84, y - 9], [x + 94, y - 3], [x + 89, y + 3], [x + 23, y + 3]], (_x, yy) => (yy > y ? '#c2cbe0' : '#ffffff'));
  for (let i = 0; i < 9; i++) p.r(x + 28 + i * 6, y - 6, 3, 3, '#6f86b4');
  p.r(x + 82, y - 7, 6, 3, '#4a5a8c').poligon([[x + 40, y], [x + 62, y], [x + 44, y + 9], [x + 28, y + 9]], () => O).poligon([[x + 42, y], [x + 59, y], [x + 43, y + 8], [x + 30, y + 8]], () => '#dbe2f0');
  for (const kx of [32, 80]) p.r(x + kx, y + 4, 2, 6, O).krug(x + kx, y + 11, 2, O);
}

export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1002);
  p.r(0, 124, sirina, 56, A.asfalt).r(0, 124, sirina, 1, A.snijeg);
  for (let i = 0; i < sirina / 3; i++) p.r(rnd() * sirina, 126 + rnd() * 24, 3 + rnd() * 6, 1, rnd() < 0.6 ? A.asfaltTamni : A.snijegSjena);
  const repovi = ['#f08a3c', '#5fc46a', '#e8564a', '#8a6ad0', '#2f9fc0'];
  for (let x = 150, i = 0; x < sirina - 90; x += 128, i++) parkirani(p, x, 121 + (i % 2) * 4, repovi[i % 5]!);
  // Vučno vozilo s dva kofera koji su ispali
  for (const x of [262, 520]) {
    p.r(x, 128, 13, 7, O).r(x + 1, 129, 11, 5, A.zuta).r(x + 2, 125, 6, 4, O);
    for (let k = 1; k < 4; k++) p.r(x - k * 14, 129, 12, 6, O).r(x - k * 14 + 1, 127, 10, 6, ['#b8604c', '#4f7ac0', '#5aa06a'][k - 1]!);
    p.r(x - 62, 136, 6, 4, O).r(x - 61, 137, 4, 2, '#c98a3f');
  }
}

/** Pločnik u snijegu, a od klizne stijene nadalje ulašten pod u kojem se sve zrcali. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1003);
  const x0 = TERMINAL.x;
  p.r(0, 138, x0, 42, A.asfalt).r(0, 136, x0, 9, A.snijeg).r(0, 144, x0, 1, A.snijegSjena).r(0, 145, x0, 1, O).r(0, 146, x0, 11, '#a9a6bd').r(0, 146, x0, 1, '#c9c6d8').r(0, 157, x0, 2, O);
  for (let x = 0; x < x0; x += 22) p.r(x, 147, 1, 10, '#928eab');
  for (let i = 0; i < 90; i++) p.r(rnd() * (x0 - 8), 160 + rnd() * 19, 2 + rnd() * 5, 1, rnd() < 0.5 ? A.asfaltTamni : A.snijegSjena);
  for (let x = 6; x < x0; x += 40) p.r(x, 170, 22, 2, A.zuta);
  const w = sirina - x0;
  p.r(x0, 145, w, 35, A.pod).r(x0, 145, w, 1, O).r(x0, 146, w, 1, A.podSjaj);
  for (const [y, h] of [[153, 1], [165, 1]] as const) p.r(x0, y, w, h, A.podTamni);
  for (let x = x0; x < sirina; x += 34) p.linija(x + 8, 146, x - 6, 179, A.podTamni);
  for (let i = 0; i < w / 14; i++) p.r(x0 + rnd() * (w - 20), 148 + rnd() * 30, 8 + rnd() * 14, 1, A.podSjaj);
  // Žuta crta iza koje svi čekaju
  p.r(x0 + 4, 160, w - 4, 2, A.zuta);
}

/* ---------- Dvorana ---------- */

function putokaz(p: Platno, x: number, y: number, tekst: string, w: number, strelica = true): void {
  p.r(x + 6, y - 9, 1, 9, O).r(x + w - 7, y - 9, 1, 9, O).r(x, y, w, 15, O).r(x + 1, y + 1, w - 2, 13, A.zuta).tekst(tekst, x + 5, y + 1, O);
  if (strelica) p.r(x + w - 15, y + 7, 8, 2, O).r(x + w - 10, y + 5, 2, 6, O).r(x + w - 8, y + 6, 1, 4, O);
}

/** Staklena dvorana prerezana kao kuća za lutke; kroz staklo se vide pista i avioni. */
export function nacrtajTerminal(p: Platno): void {
  const { sirina: w, visina: h } = TERMINAL;
  p.r(0, 6, w, h - 6, A.staklo);
  // Krov s rešetkom, snijeg na njemu
  p.r(0, 4, w, 3, A.snijeg).r(0, 7, w, 13, O).r(1, 8, w - 2, 11, A.celik).r(1, 8, w - 2, 2, A.celikSvijetli);
  for (let x = 0; x < w; x += 23) p.linija(x, 19, x + 11, 9, A.celikTamni).linija(x + 12, 9, x + 23, 19, A.celikTamni);
  p.r(0, 19, w, 1, O);
  // Prečke stakla i stupovi u obliku slova Y
  for (const y of [50, 82, 114]) p.r(0, y, w, 2, A.celikTamni);
  for (let x = 23; x < w; x += 46) p.r(x, 20, 1, 126, A.celikTamni);
  for (let x = 92; x < w; x += 184) {
    for (const [r, boja] of [[3, O], [2, A.celikSvijetli]] as const) {
      for (let i = 0; i < 34; i++) for (const s of [-1, 1]) p.r(x + s * (17 - i / 2) - r + 1, 20 + i, r * 2, 1, boja);
      p.r(x - r + 1, 54, r * 2, h - 54, boja);
    }
    p.r(x + 1, 54, 1, h - 54, A.celikTamni).r(x - 5, h - 6, 12, 6, O).r(x - 4, h - 5, 10, 4, A.celikTamni);
    // Vijenac na svakom stupu, jer je Božić i na pisti
    p.krug(x + 1, 76, 7, O).krug(x + 1, 76, 6, A.zelena).krug(x + 1, 76, 3, O).krug(x + 1, 76, 2, A.celikSvijetli).r(x - 2, 82, 7, 3, A.crvena).r(x - 4, 72, 2, 2, A.crvena).r(x + 5, 74, 2, 2, A.zuta);
  }
  p.r(0, h - 9, w, 9, O).r(0, h - 8, w, 7, A.celik).r(0, h - 8, w, 1, A.celikSvijetli);
  // Lijevi zid i klizna vrata
  p.r(0, 4, 5, h - 4, O).r(1, 8, 3, h - 9, A.celik).r(5, 78, 40, h - 78, O).r(7, 80, 17, h - 81, '#cfeef6').r(26, 80, 17, h - 81, '#cfeef6').r(9, 84, 2, 44, '#ffffff').r(28, 84, 2, 44, '#ffffff').r(5, 70, 40, 9, O).r(6, 71, 38, 7, A.zelena);
  for (let x = 9; x < 42; x += 5) p.r(x, 73, 2, 2, x % 2 ? A.zuta : A.crvena);
  putokaz(p, 122, 30, 'Izlazi 1-99', 78);
  putokaz(p, 462, 30, 'Izlazi 1-99', 78);
  putokaz(p, 762, 30, 'Kontrola', 66);
  putokaz(p, 930, 30, 'Čaj', 44);
}

export function nacrtajSvjetlaTerminala(p: Platno): void {
  for (let x = 46; x < TERMINAL.sirina; x += 92) p.r(x - 14, 20, 28, 2, '#fff6c9').trapez(x - 14, 28, x - 34, 68, 22, 118, '#fff0b01c').trapez(x - 10, 20, x - 20, 40, 22, 118, '#fff0b01c');
  p.r(6, 71, 38, 7, '#ffe27a55');
}

export const PLOCA_LETOVA = { sirina: 132, visina: 60 };
/** Preklopna ploča. Svi letovi kasne, osim onoga koji nitko ne čeka. */
export function nacrtajPlocuLetova(p: Platno): void {
  p.r(20, 0, 2, 8, O).r(110, 0, 2, 8, O).r(0, 7, 132, 53, O).r(1, 8, 130, 51, A.ploca).r(1, 8, 130, 1, '#3c4674').r(3, 10, 126, 10, '#2a3158').tekst('Odlasci', 6, 8, A.zuta).tekst('izlaz', 101, 8, A.zuta);
  for (const [i, [grad, sat, izlaz]] of ([['Split', '17:00', ''], ['Sydney', '17:05', '?'], ['Tokio', 'uskoro', '1']] as const).entries()) {
    const y = 22 + i * 12;
    p.r(4, y + 1, 48, 11, '#0f1430').r(54, y + 1, 44, 11, '#0f1430').r(100, y + 1, 28, 11, '#0f1430').tekst(grad, 7, y, i ? OSNOVNE.krema : A.zuta).tekst(sat, 57, y, i ? OSNOVNE.krema : A.zuta).tekst(izlaz, 107, y, OSNOVNE.krema);
  }
}

/** Ogromna jelka okićena koferima koje nitko nije podigao. */
export function nacrtajJelku(p: Platno, kadar: number): void {
  p.r(30, 100, 8, 12, O).r(31, 100, 6, 11, '#6b4a3f').r(18, 106, 32, 9, O).r(19, 107, 30, 7, A.crvena).r(19, 107, 30, 2, '#ff7a62');
  for (const [y, pola] of [[72, 33], [48, 27], [26, 20], [8, 13]] as const) {
    p.trapez(33, 2, 34 - pola, pola * 2, y, 32, O).trapez(33, 2, 36 - pola, pola * 2 - 4, y + 2, 28, A.zelena);
    for (let i = 0; i < pola; i += 5) p.r(34 - pola + 5 + i * 2, y + 28, 5, 1, '#4fae7a').r(34 - i * 0.6, y + 12 + (i % 9), 3, 1, '#155c40');
  }
  const kofer = (x: number, y: number, boja: string) => p.r(x + 2, y - 2, 4, 2, O).r(x, y, 8, 7, O).r(x + 1, y + 1, 6, 5, boja).r(x + 1, y + 3, 6, 1, O);
  for (const [i, [x, y]] of ([[28, 26], [38, 40], [20, 48], [32, 62], [48, 66], [14, 74], [27, 88], [44, 90], [54, 94], [8, 95]] as const).entries()) kofer(x, y, ['#ff8a5c', '#5f9be8', '#ffd23f', '#e86a8a', '#8fd0a0'][i % 5]!);
  for (const [i, [x, y]] of ([[34, 20], [27, 38], [43, 53], [24, 62], [40, 78], [18, 88], [50, 84], [35, 100], [12, 102], [58, 102]] as const).entries()) p.r(x, y, 2, 2, (i + kadar) % 2 ? '#fff6c9' : '#c9973f');
  // Na vrhu nije zvijezda, nego mali avion
  p.poligon([[24, 7], [44, 4], [47, 7], [42, 10], [28, 10]], () => O).poligon([[27, 7], [43, 5], [45, 7], [41, 9], [29, 9]], () => A.zuta).poligon([[33, 7], [38, 7], [33, 13], [29, 13]], () => O).r(25, 2, 3, 5, O).r(26, 3, 1, 4, A.zuta);
}

const RED: Izgled[] = [
  { koza: '#f3b98a', kosa: '#4a2b33', frizura: 'kratka', gore: '#5f7fae', dolje: '#33334f', pokrivalo: 'vunena', bojaPokrivala: '#d9743a', pozadina: '#000000' },
  { koza: '#8a5a44', kosa: '#2f2438', frizura: 'pundja', gore: '#c9669f', dolje: '#4a3d9e', suknja: true, pozadina: '#000000' },
  { koza: '#fbcfa4', kosa: '#d9d0e0', frizura: 'celav', brkovi: true, star: true, gore: '#7a6a4a', dolje: '#4a4460', pozadina: '#000000' },
  { koza: '#eaa878', kosa: '#8a3f2b', frizura: 'duga', gore: '#3fa08a', dolje: '#33456e', naocale: true, pozadina: '#000000' },
  { koza: '#c98a62', kosa: '#2f2438', frizura: 'kratka', brada: true, gore: '#d8a53a', dolje: '#3a4a6e', pozadina: '#000000' },
];

/** Ljudi koji pristojno čekaju iako ne znaju na što. */
export function nacrtajRed(p: Platno): void {
  RED.forEach((izgled, i) => {
    p.pomaknuto(18 + i * 23, 4, (q) => nacrtajOsobu(q, izgled, 0));
    p.r(14 + i * 23, 19, 7, 9, O).r(15 + i * 23, 20, 5, 7, ['#b8604c', '#4f7ac0', '#5aa06a', '#8a5bb0', '#c98a3f'][i]!);
  });
  for (const x of [2, 66, 130]) p.r(x, 14, 3, 15, O).r(x + 1, 14, 1, 14, A.zuta).krug(x + 1, 12, 2, O).krug(x + 1, 12, 1, A.zuta).r(x - 2, 28, 7, 2, O);
  for (const x of [4, 68]) for (let i = 0; i <= 62; i++) p.r(x + i, 17 + Math.round(5 * Math.sin((i / 62) * Math.PI)), 1, 2, A.crvena);
}

export function nacrtajSendvice(p: Platno): void {
  p.r(2, 0, 60, 16, O).r(3, 1, 58, 14, A.crvena).tekst('POPUST', 13, 2, '#ffffff').r(8, 16, 2, 14, O).r(54, 16, 2, 14, O);
  p.r(0, 29, 64, 25, O).r(1, 30, 62, 23, A.celik).r(1, 30, 62, 2, A.celikSvijetli).r(4, 36, 56, 13, O).r(5, 37, 54, 11, '#d9f0f8');
  for (let x = 8; x < 54; x += 12) p.poligon([[x, 47], [x + 9, 47], [x + 9, 40]], () => O).poligon([[x + 2, 46], [x + 8, 46], [x + 8, 42]], () => BIJELA).r(x + 4, 45, 4, 1, '#74b345');
  // Cijena je bila 2,01
  p.r(40, 21, 20, 9, O).r(41, 22, 18, 7, A.zuta).r(43, 25, 9, 1, O).r(54, 24, 3, 3, A.crvena);
}

/** Winstonova kolica: dvije kante, tri krpe i zemljovid svih prečaca. */
export function nacrtajWinstonovaKolica(p: Platno): void {
  p.r(28, 0, 2, 28, O).r(28, 1, 1, 26, '#c98a3f').r(23, 0, 11, 5, O).r(24, 1, 9, 3, '#dbe2f0').r(26, 4, 1, 3, '#dbe2f0').r(30, 4, 1, 4, '#dbe2f0');
  p.r(0, 13, 26, 14, O).r(1, 14, 24, 12, '#2f8fa8').r(1, 14, 24, 2, '#5fc0d4').r(3, 7, 9, 7, O).r(4, 8, 7, 6, A.zuta).r(14, 9, 9, 5, O).r(15, 10, 7, 4, '#ff8a9a').r(6, 17, 13, 7, O).r(7, 18, 11, 5, BIJELA).linija(8, 22, 12, 19, A.crvena).linija(12, 19, 16, 21, A.crvena);
  for (const x of [4, 21]) p.krug(x, 29, 2, O).r(x, 29, 1, 1, A.celik);
}

/** Kolica za prtljagu gledana sa strane. */
function kolica(p: Platno, x: number, y: number): void {
  p.r(x, y, 2, 17, O).r(x - 3, y, 5, 2, O).r(x, y + 14, 18, 3, O).r(x + 1, y + 15, 16, 1, A.celikSvijetli).linija(x + 2, y + 4, x + 8, y + 13, A.celikTamni).r(x - 2, y, 3, 1, A.crvena);
  for (const k of [3, 14]) p.krug(x + k, y + 19, 1, O);
}

export function nacrtajKolicaURedu(p: Platno): void {
  for (const [x, y] of [[4, 0], [14, 0], [36, 1]] as const) kolica(p, x, y);
  p.r(40, 7, 13, 9, O).r(41, 8, 11, 7, '#8a5bb0').r(44, 5, 5, 3, O);
}

/** Gospođa iza novina. Novine su naopako, a kaput je poznate boje. */
export function nacrtajNovine(p: Platno): void {
  p.r(0, 20, 46, 3, O).r(1, 20, 44, 1, A.celikSvijetli).r(3, 23, 2, 7, O).r(41, 23, 2, 7, O).r(0, 8, 46, 3, O).r(1, 9, 44, 1, A.celikTamni);
  p.r(14, 2, 9, 5, O).r(15, 3, 7, 4, '#4a2b33').r(12, 15, 14, 8, O).r(13, 15, 12, 7, '#8a5bb0').r(13, 22, 3, 7, O).r(20, 22, 3, 7, O).r(14, 22, 1, 5, '#4a3d9e').r(21, 22, 1, 5, '#4a3d9e').r(13, 28, 5, 2, O).r(20, 28, 5, 2, O);
  p.r(9, 5, 20, 14, O).r(10, 6, 8, 12, BIJELA).r(19, 6, 9, 12, BIJELA).r(18, 6, 1, 12, '#d9d2e4');
  for (const [x, w] of [[11, 6], [20, 7]] as const) for (let y = 7; y < 15; y += 2) p.r(x, y, w - (y % 3), 1, '#8d83a3');
  p.r(11, 15, 6, 2, O).r(20, 15, 7, 2, O).r(8, 10, 2, 3, '#efb184').r(28, 10, 2, 3, '#efb184');
  // Kutija s ručkom pokraj nje
  p.r(31, 13, 12, 8, O).r(32, 14, 10, 6, '#8fd4e8').r(32, 14, 10, 2, '#e8564a').r(34, 17, 5, 2, '#ffd98c');
}

/** Izgubljena prtljaga. Najstariji kofer ima svoj rođendan. */
export function nacrtajIzgubljeno(p: Platno): void {
  for (const x of [0, 65]) p.r(x, 0, 3, 48, O).r(x + 1, 1, 1, 46, A.celikSvijetli);
  for (const y of [14, 31, 46]) p.r(0, y, 68, 3, O).r(1, y + 1, 66, 1, A.celik);
  const k = (x: number, y: number, w: number, h: number, boja: string) => p.r(x + w / 2 - 2, y - 2, 4, 2, O).r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 2, boja).r(x + 1, y + 1, w - 2, 1, '#ffffff66');
  k(5, 4, 15, 10, '#c98a3f');
  k(23, 6, 12, 8, '#4f7ac0');
  k(39, 3, 9, 11, '#5aa06a');
  k(51, 7, 12, 7, '#e86a8a');
  k(5, 21, 10, 10, '#8a5bb0');
  k(18, 19, 18, 12, '#b8604c');
  k(41, 22, 20, 9, '#e0b45a');
  k(6, 37, 20, 9, '#5f7fae');
  k(46, 35, 14, 11, '#c2352f');
  // Rođendanska svijećica
  p.r(27, 12 - 1, 1, 6, BIJELA).r(27, 10, 1, 1, A.zuta).r(30, 38, 10, 8, O).r(31, 39, 8, 7, '#7fae5a').r(33, 36, 4, 3, '#4f8a50');
}

export const KONTROLA = { sirina: 158, visina: 72 };

/** Vrata koja pište na svaku kopču i skener s trakom koja odlazi iza zida. */
export function nacrtajKontrolu(p: Platno): void {
  p.r(4, 4, 34, 68, O).r(5, 5, 32, 66, A.celik).r(5, 5, 32, 3, A.celikSvijetli).izbrisi(11, 16, 20, 56).r(10, 15, 22, 1, O).r(10, 15, 1, 57, O).r(31, 15, 1, 57, O).krug(15, 11, 2, '#5fc46a').krug(21, 11, 2, '#5a2030').krug(27, 11, 2, '#5a2030');
  // Skener
  p.r(74, 22, 54, 34, O).r(75, 23, 52, 32, '#6f82a8').r(75, 23, 52, 3, '#a9bfe0').r(74, 34, 8, 18, O).r(120, 34, 8, 18, O).r(88, 27, 26, 15, O).r(89, 28, 24, 13, '#173a4a');
  // Na ekranu: šal, drugi šal i jedan vrlo miran putnik
  p.krug(97, 34, 3, '#4fd0a0').krug(102, 34, 3, '#4fd0a0').r(97, 32, 6, 5, '#4fd0a0').r(107, 30, 4, 8, '#2f8f7a');
  p.r(46, 50, 112, 9, O).r(47, 51, 110, 4, A.traka).r(47, 55, 110, 3, A.celikTamni);
  for (let x = 50; x < 156; x += 7) p.r(x, 52, 3, 1, A.trakaSvijetla);
  for (const x of [50, 100, 150]) p.r(x, 58, 4, 14, O).r(x + 1, 58, 2, 13, A.celik);
  for (const [x, boja] of [[54, '#8fa3c4'], [138, '#8fa3c4']] as const) p.r(x, 44, 17, 7, O).r(x + 1, 45, 15, 5, boja).r(x + 1, 45, 15, 1, '#c9d6ea');
}

/* ---------- Kulen na svim važnim mjestima ---------- */

/** Prvak izbliza: 0 gotovo čitav, 1 upola, 2 samo vrh, 3 špaga. Medalja se nikad ne smanji. */
export function nacrtajPrvaka(p: Platno, kadar: number): void {
  const duljina = [25, 16, 8, 0][kadar]!;
  if (duljina) {
    const [x, y] = [4, 8];
    for (const [r, boja, dy] of [[6, O, 0], [5, KULEN.tamna, 0], [4, KULEN.osnovna, -1]] as const) p.krug(x + 3, y + dy, r, boja).r(x + 3, y + dy - r, duljina - 6 > 0 ? duljina - 6 : 1, r * 2 + 1, boja).krug(x + Math.max(4, duljina - 4), y + dy, r - (kadar ? 1 : 0), boja);
    p.r(x + 2, y - 4, Math.max(2, duljina - 9), 1, KULEN.svijetla);
    if (kadar) p.r(x + duljina, y - 4, 1, 9, '#e8897a').r(x + duljina, y - 1, 1, 2, KULEN.spaga);
    for (let k = x + 2; k < x + duljina - 2; k += 8) p.r(k, y - 5, 1, 11, KULEN.spaga);
  } else p.krug(10, 11, 3, O).krug(10, 11, 2, KULEN.spaga).r(10, 11, 1, 1, O).r(13, 12, 9, 1, KULEN.spaga).r(5, 13, 6, 1, KULEN.spaga).r(21, 11, 1, 1, KULEN.spaga);
  const mx = duljina > 12 ? 15 : 24;
  p.r(mx - 2, 9, 1, 4, '#2f63c4').r(mx + 2, 9, 1, 4, '#2f63c4').krug(mx, 14, 3, O).krug(mx, 14, 2, '#ffc93f').r(mx - 1, 13, 1, 1, '#fff6c9');
}

/** Stakleno zvono. Otisci prstiju su od tete Kate. */
export function nacrtajZvono(p: Platno, kadar: number): void {
  p.r(1, 32, 44, 5, O).r(2, 33, 42, 3, '#7a4327').r(2, 33, 42, 1, '#c98a5a');
  p.pomaknuto(8, 14, (q) => nacrtajPrvaka(q, kadar));
  p.krug(23, 2, 2, O).krug(23, 2, 1, '#ffc93f');
  const rub = (x: number) => Math.round(5 + 13 * (1 - Math.sqrt(Math.max(0, 1 - ((x - 23) / 20) ** 2))));
  for (let x = 4; x <= 42; x++) p.r(x, rub(x), 1, 32 - rub(x), '#d9f4ff2e').r(x, rub(x), 1, 1, '#ffffffcc');
  p.r(3, 17, 1, 15, '#ffffffcc').r(43, 17, 1, 15, '#ffffffcc').linija(9, 14, 9, 24, '#ffffff99').linija(12, 10, 10, 13, '#ffffff99');
}

/* ---------- Mini igra "Pokretne trake" ---------- */

/** Jedno polje trake gledano odozgo, ide udesno; kadrovi pomiču strelice. */
export function nacrtajTrakuGore(p: Platno, kadar: number): void {
  p.r(0, 0, 32, 32, A.traka).r(0, 3, 32, 1, A.trakaSvijetla).r(0, 28, 32, 1, A.trakaSvijetla);
  for (let x = -8 + kadar * 2; x < 32; x += 8) if (x >= 0) p.r(x, 4, 1, 24, '#31354c');
  for (let x = -16 + kadar * 4; x < 32; x += 16) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const px = x + 6 - i;
    if (px >= 0 && px < 31) p.r(px, 16 + s * i, 2, 1, A.zuta);
  }
}

export function nacrtajPodTraka(p: Platno): void {
  p.r(0, 0, 32, 32, '#7d88a6').r(0, 0, 32, 1, '#8f9ab8').r(0, 0, 1, 32, '#8f9ab8');
  for (const [x, y] of [[3, 3], [28, 3], [3, 28], [28, 28]] as const) p.r(x, y, 1, 1, '#5f6a88');
  for (let i = 0; i < 4; i++) p.linija(9 + i * 4, 18, 12 + i * 4, 15, '#8f9ab8');
}

/** Otvor kroz koji prtljaga odlazi u Sydney. */
export function nacrtajOtvor(p: Platno): void {
  p.r(0, 0, 44, 22, O).r(1, 1, 42, 20, A.crvena).r(5, 12, 34, 10, O).tekst('Sydney', 5, 0, '#ffffff');
  for (let x = 6; x < 38; x += 5) p.r(x, 13, 4, 9, '#3a3450').r(x, 13, 1, 9, '#54507a');
}

/* ---------- Sitni posao: vlak od kolica ---------- */

export function nacrtajPodKolica(p: Platno): void {
  p.r(0, 0, 320, 168, A.pod);
  for (let y = 0; y < 168; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x < 320; x += 64) p.r(x, y, 32, 32, '#cbc8d9');
  const rnd = sijac(1005);
  for (let i = 0; i < 26; i++) p.r(rnd() * 300, rnd() * 164, 8 + rnd() * 12, 1, A.podSjaj);
  p.r(0, 0, 320, 4, O).r(0, 1, 320, 2, A.zuta).r(0, 164, 320, 4, O).r(0, 165, 320, 2, A.zuta).r(0, 0, 3, 168, O).r(317, 0, 3, 168, O);
}

/** Kolica ukoso odozgo, 16x16. Prazna čekaju, a kadar 1 su već u vlaku i nose kofer. */
export function nacrtajKolicaOdozgo(p: Platno, kadar: number): void {
  p.r(1, 0, 14, 3, O).r(2, 1, 12, 1, A.crvena).r(2, 3, 2, 8, O).r(12, 3, 2, 8, O).r(3, 3, 1, 8, A.celikSvijetli).r(12, 3, 1, 8, A.celikSvijetli);
  p.r(1, 9, 14, 5, O).r(2, 10, 12, 3, kadar ? '#5f9be8' : A.celikSvijetli).r(2, 14, 3, 2, O).r(11, 14, 3, 2, O);
  if (kadar) p.r(6, 3, 4, 2, O).r(3, 4, 10, 7, O).r(4, 5, 8, 5, '#c98a3f').r(4, 5, 8, 1, '#ffc27a').r(5, 5, 1, 5, '#7a4327').r(10, 5, 1, 5, '#7a4327');
  else p.r(5, 4, 1, 5, A.celikTamni).r(8, 4, 1, 5, A.celikTamni).r(10, 4, 1, 5, A.celikTamni);
}

export function nacrtajPrivjesak(p: Platno): void {
  p.r(0, 0, 32, 32, '#8fb4d8').r(0, 24, 32, 8, '#6f94bc').linija(4, 1, 10, 7, KULEN.spaga).linija(9, 0, 11, 7, KULEN.spaga);
  p.poligon([[7, 5], [13, 5], [30, 9], [30, 29], [3, 29], [3, 10]], () => O).poligon([[8, 6], [13, 6], [29, 10], [29, 28], [4, 28], [4, 11]], () => '#ff9a3c').krug(10, 9, 2, O).krug(10, 9, 1, '#6f94bc');
  p.r(5, 14, 23, 1, '#ffd98c').r(5, 25, 23, 2, A.crvena);
  // Slova su premala za čitanje, ali se vidi da je hitno. Otprilike.
  p.tekst('HIT', 9, 12, O).r(23, 22, 3, 1, O).r(7, 22, 13, 1, O);
}

/* ---------- Trk do izlaza 99 ---------- */

export const IZLAZ = { sirina: 170 };

/** Jedan izlaz: prozor na pistu, vrata, klupa. Slaže se u niz bez kraja. */
export function nacrtajIzlaz(p: Platno): void {
  const { sirina: w } = IZLAZ;
  p.r(0, 0, w, 141, A.staklo).r(0, 0, w, 40, A.celik).r(0, 40, w, 2, O);
  for (let x = 0; x < w; x += 17) p.r(x, 0, 1, 40, A.celikTamni);
  p.r(0, 34, w, 3, '#fff6c9').r(0, 76, w, 1, A.celikTamni).r(0, 108, w, 1, A.celikTamni);
  for (const x of [0, 58, 114]) p.r(x, 42, 5, 99, O).r(x + 1, 42, 3, 99, A.celikSvijetli);
  p.r(0, 130, w, 11, O).r(0, 131, w, 9, A.celik).r(0, 131, w, 1, A.celikSvijetli);
  // Vrata izlaza
  p.r(116, 82, 44, 59, O).r(118, 84, 19, 56, '#33456e').r(139, 84, 19, 56, '#33456e').r(121, 88, 13, 22, '#8fbce8').r(142, 88, 13, 22, '#8fbce8').r(134, 112, 2, 6, A.zuta).r(140, 112, 2, 6, A.zuta);
  p.r(124, 60, 28, 18, O).r(125, 61, 26, 16, A.zuta);
  // Klupa
  p.r(12, 118, 40, 3, O).r(12, 128, 40, 3, O).r(13, 128, 38, 1, '#5f7fae').r(13, 119, 38, 9, '#4a6a9c').r(25, 119, 1, 9, O).r(38, 119, 1, 9, O).r(16, 131, 2, 10, O).r(46, 131, 2, 10, O);
  p.r(0, 141, w, 39, A.pod).r(0, 141, w, 1, O).r(0, 142, w, 1, A.podSjaj).r(0, 152, w, 1, A.podTamni);
  for (let x = 0; x < w; x += 34) p.linija(x + 8, 143, x - 6, 179, A.podTamni);
}

/** Zadnja vrata; drži ih gospodin Sorry, inače bi se zatvorila iz pristojnosti. */
export function nacrtajVrata99(p: Platno): void {
  p.r(0, 0, 76, 28, O).r(1, 1, 74, 26, A.zuta).r(4, 4, 68, 20, A.ploca).tekst('Izlaz 99', 17, 7, A.zuta);
  p.r(8, 28, 60, 72, O).r(10, 30, 56, 70, '#1c2140').r(12, 32, 52, 68, '#33406e').trapez(22, 32, 14, 48, 40, 60, '#4a5a8c');
  p.r(3, 30, 8, 70, O).r(4, 31, 6, 68, '#8fbce8').r(65, 30, 8, 70, O).r(66, 31, 6, 68, '#8fbce8').r(6, 60, 2, 8, A.zuta).r(68, 60, 2, 8, A.zuta);
  for (let i = 0; i <= 12; i++) p.krug(8 + i * 5, 30 + Math.round(5 * Math.sin((i / 12) * Math.PI)), 2, A.zelena).r(8 + i * 5, 30 + Math.round(5 * Math.sin((i / 12) * Math.PI)), 1, 1, i % 2 ? A.crvena : A.zuta);
}

/* ---------- Avion iznutra ---------- */

/** Kabina zadnjeg leta. Tapecirung je iz istog busa kao i vozač. */
export function nacrtajKabinu(p: Platno): void {
  p.r(0, 0, 320, 180, '#e9dfcb').r(0, 0, 320, 66, '#d6c9b2').r(0, 64, 320, 3, O).r(0, 65, 320, 1, '#fff6c9');
  for (let x = 0; x < 320; x += 54) p.r(x, 46, 52, 18, O).r(x + 1, 47, 50, 16, '#f6eedd').r(x + 20, 58, 12, 2, '#b8a88c');
  // Prozori i noć nad oblacima
  for (let x = 18; x < 262; x += 36) {
    p.krug(x + 9, 86, 11, O).krug(x + 9, 94, 11, O).r(x - 2, 86, 23, 9, O).krug(x + 9, 86, 9, '#2a2a6a').krug(x + 9, 94, 9, '#4a3d9e').r(x, 86, 19, 9, '#343087').krug(x + 6, 101, 3, '#a9a3dc').krug(x + 13, 100, 4, '#c9c4ee').r(x + 5, 84, 1, 1, '#ffffff').r(x + 13, 88, 1, 1, '#ffffff');
  }
  p.r(0, 118, 320, 24, '#2ba7b8').r(0, 118, 320, 1, O).r(0, 120, 320, 1, '#7fdbe0');
  p.r(0, 142, 320, 38, '#7a4a6a').r(0, 142, 320, 1, O);
  for (let x = 4; x < 320; x += 12) for (let y = 146; y < 180; y += 8) p.r(x + (y % 16 ? 6 : 0), y, 2, 1, '#96628a');
  // Zavjesa prema pilotu i njegov svetac zaštitnik: vozni red
  p.r(268, 66, 52, 77, O).r(270, 68, 50, 74, '#1c2140');
  for (let x = 270; x < 320; x += 8) p.r(x, 68, 5, 74, '#c2352f').r(x + 5, 68, 3, 74, '#8f2530');
  p.r(266, 66, 54, 3, A.zuta).r(236, 70, 24, 17, O).r(237, 71, 22, 15, BIJELA).r(239, 73, 18, 2, '#2f63c4');
  for (let y = 77; y < 85; y += 2) p.r(239, y, 18, 1, '#8d83a3');
}

/** Naslon sjedala, iza putnika. */
export function nacrtajNaslon(p: Platno): void {
  p.r(2, 0, 26, 40, O).r(1, 2, 28, 38, O).r(3, 1, 24, 39, '#c2703a').r(2, 3, 26, 37, '#c2703a').r(3, 1, 24, 1, '#eca05f').r(4, 2, 22, 9, BIJELA).r(4, 10, 22, 1, '#d9d2e4');
  for (let y = 14; y < 38; y += 6) for (let x = 5; x < 26; x += 7) p.r(x, y, 3, 2, '#ffd23f').r(x + 3, y + 2, 2, 2, '#8f4a2f');
}

/** Sjedište, pojas i rukonaslon, ispred putnika. */
export function nacrtajSjediste(p: Platno): void {
  p.r(0, 4, 34, 18, O).r(1, 5, 32, 10, '#d9824a').r(1, 5, 32, 1, '#ffb06f').r(1, 15, 32, 6, '#8f4a2f').r(0, 0, 4, 18, O).r(1, 1, 2, 16, A.celikTamni).r(30, 0, 4, 18, O).r(31, 1, 2, 16, A.celikTamni).r(4, 2, 26, 3, O).r(5, 3, 24, 1, '#4f7ac0').r(14, 1, 6, 5, O).r(15, 2, 4, 3, A.celikSvijetli);
}

/** Novine koje mama drži pred licem do zadnjeg trenutka. */
export function nacrtajRasireneNovine(p: Platno): void {
  p.r(0, 0, 26, 19, O).r(1, 1, 11, 17, BIJELA).r(13, 1, 12, 17, BIJELA).r(12, 1, 1, 17, '#d9d2e4');
  for (const [x, w] of [[2, 9], [14, 10]] as const) for (let y = 3; y < 13; y += 2) p.r(x, y, w - (y % 3), 1, '#8d83a3');
  p.r(2, 14, 9, 3, O).r(14, 14, 10, 3, O).r(0, 9, 2, 4, '#efb184').r(24, 9, 2, 4, '#efb184');
}

/* ---------- Izlaz 99 noću ---------- */

export function nacrtajIzlaz99(p: Platno): void {
  p.r(0, 0, 320, 141, A.staklo).r(0, 0, 320, 44, A.celik).r(0, 43, 320, 2, O);
  for (let x = 0; x < 320; x += 20) p.r(x, 0, 1, 43, A.celikTamni);
  for (const x of [0, 78, 158, 238, 315]) p.r(x, 45, 5, 97, O).r(x + 1, 45, 3, 97, A.celikSvijetli);
  p.r(0, 128, 320, 14, O).r(0, 129, 320, 12, A.celik).r(0, 129, 320, 1, A.celikSvijetli).r(0, 90, 320, 1, A.celikTamni);
  p.r(126, 66, 68, 22, O).r(127, 67, 66, 20, A.zuta).tekst('Izlaz 99', 140, 70, O);
  p.r(0, 142, 320, 38, A.pod).r(0, 142, 320, 1, A.podSjaj).r(0, 156, 320, 1, A.podTamni);
  for (let x = 0; x < 340; x += 34) p.linija(x + 8, 143, x - 8, 179, A.podTamni);
  for (let i = 0; i <= 80; i++) p.r(i * 4, 52 + Math.round(6 * Math.abs(Math.sin((i / 20) * Math.PI))), 4, 1, A.zelena).r(i * 4 + 1, 53 + Math.round(6 * Math.abs(Math.sin((i / 20) * Math.PI))), 2, 2, ['#ff6a5a', '#ffd23f', '#6fc4ff'][i % 3]!);
}

function tanjur(p: Platno, x: number, y: number, jelo: string): void {
  p.r(x, y, 18, 4, O).r(x + 1, y, 16, 2, '#ffffff').r(x + 4, y - 2, 10, 3, jelo).r(x + 5, y - 2, 4, 1, '#ffffff');
}

/** Mamin stolnjak preko dva reda sjedala: ako nećemo mi na Badnjak, hoće on k nama. */
export function nacrtajStolNaIzlazu(p: Platno): void {
  p.r(0, 12, 236, 30, O).r(1, 13, 234, 28, '#ffffff').r(1, 13, 234, 2, BIJELA);
  for (let x = 4; x < 234; x += 14) p.r(x, 30, 7, 5, A.crvena).r(x + 7, 35, 6, 1, A.zelena).r(x + 1, 36, 5, 1, '#d9d2e4');
  for (const x of [8, 34, 60, 158, 184, 210]) tanjur(p, x, 10, '#f3e6c0');
  // Svijeće: samo male
  for (const x of [86, 146]) p.r(x, 5, 4, 8, O).r(x + 1, 6, 2, 7, BIJELA).r(x + 1, 2, 2, 3, '#ffb63d').r(x + 1, 3, 1, 1, '#fff6c9');
}

export function nacrtajZnakMokro(p: Platno): void {
  p.trapez(6, 4, 0, 16, 0, 22, O).trapez(7, 2, 1, 14, 1, 20, A.zuta).r(7, 6, 2, 7, O).r(7, 15, 2, 2, O);
}

export function nacrtajKrpu(p: Platno): void {
  p.r(9, 0, 3, 26, O).r(10, 1, 1, 24, '#d98a3f').r(2, 25, 18, 6, O).r(3, 26, 16, 3, '#dbe2f0');
  for (let x = 3; x < 19; x += 2) p.r(x, 28, 1, 3, '#a9b7d0');
}

/** Pod koji blista toliko da se u njemu vidi sutra. */
export function nacrtajOdsjaj(p: Platno): void {
  for (const [x, w] of [[0, 34], [48, 18], [88, 40], [150, 24]] as const) p.r(x, 3, w, 1, '#ffffff').r(x + 6, 8, w - 8, 1, '#ffffffaa');
  for (const x of [20, 70, 120, 164]) p.r(x, 0, 1, 7, '#ffffff').r(x - 3, 3, 7, 1, '#ffffff');
}

/* ---------- Badnjak kod mame ---------- */

/** Mamina blagovaonica. Na zidu ima mjesta za još jedan okvir, i uvijek ga je bilo. */
export function nacrtajBlagovaonicu(p: Platno): void {
  p.r(0, 0, 320, 142, '#d9a86a');
  for (let x = 0; x < 320; x += 24) p.r(x, 0, 12, 142, '#cf9c5c');
  for (let x = 6; x < 320; x += 24) for (let y = 70; y < 120; y += 18) p.r(x - 1, y, 3, 1, '#b8604c').r(x, y - 1, 1, 3, '#b8604c');
  p.r(0, 118, 320, 24, '#8a4a34').r(0, 117, 320, 2, O).r(0, 119, 320, 1, '#c27a50');
  for (let x = 10; x < 320; x += 38) p.r(x, 123, 28, 14, O).r(x + 1, 124, 26, 12, '#9c573c');
  p.r(0, 142, 320, 38, '#a5623f').r(0, 141, 320, 1, O);
  for (let y = 148; y < 180; y += 8) p.r(0, y, 320, 1, '#87492f');
  // Prozor: Split po noći, bez ijedne pahulje
  p.r(134, 66, 54, 42, O).r(136, 68, 50, 38, '#25246a').r(136, 94, 50, 12, '#1c1a4c');
  for (const [x, h] of [[138, 8], [147, 13], [157, 9], [166, 24], [174, 10], [181, 7]] as const) p.r(x, 106 - h, 7, h, '#3c3478').r(x + 2, 108 - h, 2, 2, '#ffd76a');
  p.r(160, 66, 2, 42, BIJELA).r(134, 86, 54, 1, BIJELA).krug(176, 75, 3, '#fff6c9').trapez(126, 18, 126, 10, 62, 48, O).trapez(127, 16, 127, 8, 62, 47, A.crvena).trapez(178, 18, 186, 10, 62, 48, O).trapez(179, 16, 187, 8, 62, 47, A.crvena);
  // Jelka s previše ukrasa
  p.r(287, 134, 6, 10, '#6b4a3f');
  for (const [y, pola] of [[104, 24], [86, 19], [70, 13]] as const) p.trapez(289, 2, 290 - pola, pola * 2, y, 32, O).trapez(289, 2, 292 - pola, pola * 2 - 4, y + 2, 28, A.zelena);
  for (const [i, [x, y]] of ([[290, 82], [283, 92], [297, 98], [278, 108], [291, 112], [303, 120], [272, 126], [284, 130], [298, 131], [309, 131]] as const).entries()) p.krug(x, y, 2, ['#ff6a5a', '#ffd23f', '#6fc4ff', '#ff9ab0'][i % 4]!).r(x - 1, y - 1, 1, 1, '#ffffff');
  p.r(287, 66, 7, 2, A.zuta).r(289, 63, 3, 8, A.zuta);
  // Peć na kojoj se već grije sutrašnji ručak
  p.r(6, 84, 40, 58, O).r(7, 85, 38, 56, BIJELA).r(11, 104, 30, 24, O).r(12, 105, 28, 22, '#4a2a2a').r(16, 112, 20, 9, '#ff9a3c').r(20, 114, 10, 5, '#ffd23f').r(7, 98, 38, 1, '#cdd2ea').r(12, 76, 22, 9, O).r(13, 77, 20, 7, '#8d83a3').r(10, 79, 26, 2, O).r(20, 73, 6, 3, O);
  for (const x of [12, 20, 28, 36]) p.krug(x, 93, 1, O);
}

/** Stol za Badnjak: bakalar, blitva i mjesto u sredini koje svi gledaju. */
export function nacrtajStolZaBadnjak(p: Platno): void {
  p.r(0, 14, 268, 30, O).r(1, 15, 266, 28, '#ffffff').r(1, 15, 266, 2, BIJELA);
  for (let x = 6; x < 266; x += 18) p.trapez(x, 1, x - 4, 9, 29, 5, A.crvena).r(x, 27, 1, 2, A.zelena).r(x - 5, 37, 12, 1, A.zuta);
  for (const x of [30, 62, 87, 163, 188, 213]) tanjur(p, x, 12, '#f3e6c0');
  // Uz rub, da nikome ne stoje pred nosom: zdjela bakalara i zdjela blitve
  p.r(3, 5, 24, 10, O).r(4, 6, 22, 8, '#4f7ac0').r(5, 3, 20, 4, '#f3e6c0').r(9, 3, 3, 1, '#ffb63d').r(18, 4, 4, 1, '#c9a870').r(238, 6, 22, 9, O).r(239, 7, 20, 7, '#b8604c').r(240, 4, 18, 4, '#3f8f5a').r(244, 4, 4, 1, '#fff6c9');
}

/** Uokvirena špaga: 0 ona sa svadbe, 1 ova s prvenstva, s medaljom. */
export function nacrtajOkvirSpage(p: Platno, kadar: number): void {
  p.r(0, 0, 30, 24, O).r(1, 1, 28, 22, '#c9973f').r(1, 1, 28, 1, '#ffe08a').r(3, 3, 24, 18, O).r(4, 4, 22, 16, kadar ? '#cfe3f4' : '#f4e0d0');
  p.krug(11, 11, 3, O).krug(11, 11, 2, KULEN.spaga).r(11, 11, 1, 1, O).r(14, 12, 8, 1, KULEN.spaga).r(7, 14, 5, 1, KULEN.spaga).r(21, 12, 1, 3, KULEN.spaga);
  if (kadar) p.r(18, 5, 1, 4, '#2f63c4').r(22, 5, 1, 4, '#2f63c4').krug(20, 10, 3, O).krug(20, 10, 2, '#ffc93f');
}

/* ---------- Riva i špica ---------- */

/** Okrugli stol nasred Rive, s crvenim tepihom do njega. */
export function nacrtajStolNaRivi(p: Platno): void {
  p.r(0, 8, 62, 5, O).r(1, 9, 60, 3, BIJELA).trapez(3, 56, 7, 48, 12, 17, O).trapez(4, 54, 8, 46, 12, 16, BIJELA);
  for (let x = 9; x < 54; x += 9) p.r(x, 13, 1, 14, '#d9d2e4');
  for (let i = 0; i <= 8; i++) p.krug(4 + i * 7, 14 + (i % 2) * 2, 2, i % 2 ? A.crvena : A.zelena);
}

/** Karta za idući put. Putnik je isti. */
export function nacrtajKartuZaTokio(p: Platno): void {
  p.r(2, 2, 158, 74, '#2a1a3866').okvir(0, 0, 158, 74, BIJELA, O).r(1, 1, 156, 14, '#d02f35').tekst('Split - Tokio', 6, 1, BIJELA);
  p.tekst('Putnik:', 6, 19, '#6b7a9e').tekst('Kulen, g.', 6, 32, '#a92c33').tekst('Sjedalo: do prozora', 6, 47, '#6b7a9e').tekst('Pratnja: isti kao i prije', 6, 59, '#6b7a9e');
  for (let y = 16; y < 71; y += 4) p.r(128, y, 1, 2, '#93a5c4');
  const rnd = sijac(1077);
  for (let x = 133; x < 153; x += 2) p.r(x, 22, rnd() < 0.4 ? 1 : 2, 30, O);
  p.r(62, 19, 44, 26, O).r(63, 20, 42, 24, '#8fd4e8').pomaknuto(69, 21, (q) => nacrtajPrvaka(q, 0));
}

/** Zvučnik umjesto portreta: nitko nikad nije vidio čiji je to glas. */
export function nacrtajPortretRazglasa(p: Platno, kadar: number): void {
  p.r(0, 0, 32, 32, '#6f94bc').r(0, 24, 32, 8, '#5a7ca4').r(14, 0, 4, 6, O).r(4, 5, 24, 22, O).r(5, 6, 22, 20, A.celik).r(5, 6, 22, 2, A.celikSvijetli).krug(16, 16, 8, O).krug(16, 16, 7, '#4a5578').krug(16, 16, kadar ? 4 : 3, '#8d9bb8').krug(16, 16, 1, O);
  for (const [x, y] of [[7, 8], [24, 8], [7, 23], [24, 23]] as const) p.r(x, y, 1, 1, O);
  if (kadar) for (const [x, y] of [[1, 12], [0, 16], [1, 20], [30, 12], [31, 16], [30, 20]] as const) p.r(x, y, 1, 2, '#ffffff');
}
