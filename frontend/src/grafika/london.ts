import { nacrtajKokos } from './likovi';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** London: crvena, zlatna i siva, a u dvorani uglavnom zlatna. */
const L = {
  kamen: '#d9d2c4',
  kamenSvijetli: '#f2ecdf',
  kamenTamni: '#b0a698',
  siva: '#8f98ac',
  sivaTamna: '#6d768e',
  crvena: '#d02f35',
  crvenaTamna: '#9c232c',
  zlatna: '#f2c04a',
  zlatnaSvijetla: '#ffe48f',
  zlatnaTamna: '#b8812a',
  trava: '#6fae62',
  travaTamna: '#4f8a50',
  travaSvijetla: '#93cc7c',
  zivica: '#2f6a48',
  zivicaSvijetla: '#4f9a5c',
  sljunak: '#e0cfa8',
  sljunakTamni: '#c4ae82',
  zid: '#8c2f45',
  zidTamni: '#6e2238',
  parket: '#b9783f',
  parketTamni: '#935a2f',
  staklo: '#a9d8e6',
};
/** Gdje počinje dvorana; do nje je vrt, a dalje parket. */
export const DVORANA_X = 704;

const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

/* ---------- Slojevi pozadine ---------- */

export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(901);
  for (let x = -4; x < sirina; ) {
    const w = 12 + Math.floor(rnd() * 20);
    const y = 86 - Math.floor(rnd() * rnd() * 44);
    p.r(x, y, w, 100, rnd() < 0.5 ? '#a3adc0' : '#96a1b6');
    for (let py = y + 4; py < 112; py += 6) for (let px = x + 2; px < x + w - 2; px += 4) if (rnd() < 0.35) p.r(px, py, 2, 3, rnd() < 0.3 ? '#f2dc9a' : '#7f8ba3');
    x += w;
  }
  // Veliki kotač i kupola
  for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12;
    p.linija(420, 68, Math.round(420 + Math.cos(a) * 25), Math.round(68 + Math.sin(a) * 25), '#8a95ac').krug(Math.round(420 + Math.cos(a) * 26), Math.round(68 + Math.sin(a) * 26), 1, '#6d7890');
  }
  p.trapez(419, 3, 408, 25, 68, 44, '#8a95ac').krug(96, 74, 17, '#8a95ac').r(78, 74, 37, 40, '#96a1b6').r(95, 50, 3, 9, '#8a95ac');
  p.r(0, 108, sirina, 72, '#7f8ba3');
}

/** Visoki toranj sa satom i crveni busevi na kat iza vrtnog zida. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(902);
  const toranj = (x: number) => {
    p.r(x, 44, 26, 90, O).r(x + 1, 45, 24, 90, '#c9a878').r(x + 18, 45, 7, 90, '#a88858');
    for (let y = 74; y < 120; y += 10) for (const dx of [4, 11]) p.r(x + dx, y, 3, 7, '#6e5a48');
    p.r(x - 2, 42, 30, 25, O).r(x - 1, 43, 28, 23, '#dcc094').krug(x + 13, 54, 9, O).krug(x + 13, 54, 8, BIJELA).r(x + 13, 48, 1, 7, O).r(x + 13, 54, 5, 1, O);
    p.trapez(x + 12, 2, x - 1, 28, 16, 27, O).trapez(x + 12, 2, x + 1, 24, 19, 23, '#4f6a7a').r(x + 12, 9, 2, 9, O).r(x + 11, 12, 4, 1, L.zlatna);
  };
  toranj(150);
  for (let x = 0; x < sirina; x += 34 + rnd() * 30) p.r(x, 86, 3, 26, '#6b4a3f').krug(x + 1, 82, 11, L.zivica).krug(x - 6, 88, 7, L.zivica).krug(x + 8, 87, 7, '#3b7d50').r(x - 3, 73, 8, 1, L.zivicaSvijetla);
  const bus = (x: number) => {
    p.r(x, 82, 62, 34, O).r(x + 1, 83, 60, 32, L.crvena).r(x + 1, 97, 60, 3, BIJELA).r(x + 1, 111, 60, 4, L.crvenaTamna);
    for (let i = 0; i < 6; i++) p.r(x + 4 + i * 9, 86, 7, 8, O).r(x + 5 + i * 9, 87, 5, 6, i % 2 ? '#ffe9a8' : L.staklo).r(x + 4 + i * 9, 101, 7, 8, O).r(x + 5 + i * 9, 102, 5, 6, L.staklo);
    p.r(x + 58, 107, 3, 3, '#fff6c9');
  };
  bus(40);
  bus(262);
  bus(330);
  bus(566);
  // Vrtni zid sa šiljcima, da kokoši ne odu u grad
  p.r(0, 112, sirina, 68, O).r(0, 113, sirina, 67, L.kamenTamni).r(0, 113, sirina, 2, L.kamenSvijetli);
  for (let y = 119, red = 0; y < 146; y += 7, red++) {
    p.r(0, y, sirina, 1, '#978d80');
    for (let x = red % 2 ? 9 : 0; x < sirina; x += 18) p.r(x, y, 1, 7, '#978d80');
  }
  for (let x = 4; x < sirina; x += 9) p.r(x, 106, 1, 7, O).r(x - 1, 105, 3, 1, O).r(x, 103, 1, 2, L.zlatna);
}

/** Vrt sa šljunčanom stazom, a od dvorane nadalje parket i crveni tepih. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(903);
  p.r(0, 138, DVORANA_X, 20, L.trava).r(0, 138, DVORANA_X, 1, L.travaSvijetla);
  for (let i = 0; i < DVORANA_X / 3; i++) p.r(rnd() * (DVORANA_X - 3), 139 + rnd() * 8, 2, 1, rnd() < 0.5 ? L.travaTamna : L.travaSvijetla);
  p.r(0, 147, DVORANA_X, 1, L.sljunakTamni).r(0, 148, DVORANA_X, 9, L.sljunak);
  for (let i = 0; i < DVORANA_X / 3; i++) p.r(rnd() * (DVORANA_X - 2), 149 + rnd() * 7, 1 + rnd() * 2, 1, rnd() < 0.6 ? L.sljunakTamni : '#f2e6c8');
  p.r(0, 157, DVORANA_X, 1, O).r(0, 158, DVORANA_X, 22, L.travaTamna).r(0, 158, DVORANA_X, 2, L.trava);
  for (let i = 0; i < DVORANA_X / 4; i++) p.r(rnd() * (DVORANA_X - 3), 161 + rnd() * 17, 2, 1, rnd() < 0.6 ? '#43794a' : L.trava);
  // Tragovi guma koji nisu iz devetnaestog stoljeća
  for (const y of [150, 154]) for (let x = 0; x < 120; x += 7) p.r(x, y, 5, 1, '#8a7452');

  const w = sirina - DVORANA_X;
  p.r(DVORANA_X, 138, w, 42, L.parket);
  for (let y = 140, red = 0; y < 180; y += 6, red++) {
    p.r(DVORANA_X, y, w, 1, L.parketTamni);
    for (let x = red % 2 ? 0 : 14; x < w; x += 28) p.r(DVORANA_X + x, y, 1, 6, L.parketTamni);
  }
  p.r(DVORANA_X, 148, w, 9, L.crvenaTamna).r(DVORANA_X, 149, w, 7, L.crvena).r(DVORANA_X, 150, w, 1, L.zlatna).r(DVORANA_X, 154, w, 1, L.zlatna).r(DVORANA_X - 2, 138, 3, 42, O);
}

/* ---------- Vrt ---------- */

/** Živica s rupom u obliku Morisa. Vrtlar ju je njegovao od 1961. */
export function nacrtajProbijenuZivicu(p: Platno): void {
  for (let x = 6; x < 150; x += 7) p.krug(x, 10, 9, O);
  p.r(2, 10, 150, 46, O);
  for (let x = 6; x < 150; x += 7) p.krug(x, 10, 8, L.zivica).r(x - 3, 4, 4, 1, L.zivicaSvijetla);
  p.r(3, 10, 148, 45, L.zivica);
  const rnd = sijac(911);
  for (let i = 0; i < 160; i++) p.r(4 + rnd() * 144, 8 + rnd() * 46, 2, 1, rnd() < 0.6 ? L.zivicaSvijetla : '#235239');
  // Obris auta, s ušima od retrovizora
  p.poligon([[36, 56], [36, 36], [50, 34], [58, 16], [96, 16], [106, 34], [120, 37], [120, 56]], () => O);
  p.poligon([[38, 56], [38, 38], [51, 36], [59, 18], [95, 18], [105, 36], [118, 39], [118, 56]], () => '#8fb8a8');
  for (const [x, y] of [[40, 34], [60, 14], [98, 15], [118, 34], [34, 46]] as const) p.linija(x, y, x + 4, y - 5, '#6b4a3f').r(x + 3, y - 7, 3, 2, L.zivicaSvijetla);
}

/** Grm ošišan u obliku kokoši. Ima ih još, i sve su portreti. */
export function nacrtajGrmKokos(p: Platno): void {
  p.r(18, 44, 6, 14, O).r(19, 44, 4, 13, '#6b4a3f').r(10, 54, 22, 6, O).r(11, 55, 20, 4, L.kamen);
  const krugovi = [[18, 32, 14], [30, 14, 8], [6, 22, 6]] as const;
  for (const [x, y, r] of krugovi) p.krug(x, y, r + 1, O);
  for (const [x, y, r] of krugovi) p.krug(x, y, r, L.zivica).krug(x - 2, y - 3, Math.max(2, r - 5), L.zivicaSvijetla);
  p.r(24, 14, 6, 14, L.zivica).r(38, 14, 6, 3, O).r(38, 14, 5, 2, L.zlatna).r(31, 12, 2, 2, O).r(27, 3, 3, 5, L.zivica).r(31, 2, 3, 5, L.zivica);
}

/** Stol sa sendvičima od krastavca: bez korice i bez smisla. */
export function nacrtajSendvice(p: Platno): void {
  p.trapez(6, 52, 2, 60, 28, 26, O).trapez(7, 50, 3, 58, 29, 24, BIJELA);
  for (let x = 6; x < 60; x += 9) p.r(x, 34, 1, 19, '#d9d2e4');
  p.r(2, 26, 60, 4, O).r(3, 27, 58, 2, '#ffffff');
  // Etažer: tri kata, devet trokutića
  p.r(20, 2, 1, 24, L.zlatnaTamna).krug(20, 2, 2, L.zlatna);
  for (const [y, w] of [[24, 28], [16, 20], [8, 12]] as const) {
    p.r(20 - w / 2, y, w, 2, O).r(21 - w / 2, y, w - 2, 1, L.zlatna);
    for (let x = 21 - w / 2; x < 20 + w / 2 - 5; x += 7) p.poligon([[x, y], [x + 6, y], [x + 3, y - 5]], () => O).poligon([[x + 1, y], [x + 5, y], [x + 3, y - 4]], () => BIJELA).r(x + 1, y - 2, 4, 1, L.travaSvijetla);
  }
  p.r(42, 14, 14, 12, O).r(43, 15, 12, 10, '#8fbce8').r(43, 18, 12, 2, BIJELA).r(56, 17, 4, 5, O).r(38, 18, 5, 3, O).r(46, 11, 6, 3, O).r(48, 7, 1, 3, BIJELA).r(51, 6, 1, 4, BIJELA);
}

/** Stražarska kućica. Graham ju je zapamtio napamet, uključujući leđa. */
export function nacrtajStrazarnicu(p: Platno): void {
  p.poligon([[0, 18], [17, 0], [34, 18]], () => O).poligon([[3, 17], [17, 3], [31, 17]], () => L.sivaTamna);
  p.r(2, 17, 30, 47, O).r(3, 18, 28, 45, '#33456e').r(8, 24, 18, 40, O).r(9, 25, 16, 39, '#1c2140');
  for (let y = 20; y < 62; y += 8) p.poligon([[3, y + 4], [8, y], [8, y + 4], [3, y + 8]], () => BIJELA).poligon([[26, y + 4], [31, y], [31, y + 4], [26, y + 8]], () => BIJELA);
}

/** Kokošinjac s balkonom. Jedini dio palače koji kraljica zove "dom". */
export function nacrtajKokosinjac(p: Platno): void {
  p.poligon([[0, 22], [26, 2], [52, 22]], () => O).poligon([[4, 21], [26, 5], [48, 21]], () => L.crvena).r(25, 0, 3, 5, L.zlatna).krug(26, 0, 1, L.zlatnaSvijetla);
  p.r(4, 21, 44, 29, O).r(5, 22, 42, 27, L.kamenSvijetli).krug(26, 34, 7, O).r(19, 34, 15, 16, O).krug(26, 34, 6, '#4a3350').r(20, 34, 13, 15, '#4a3350');
  for (const x of [8, 38]) p.okvir(x, 27, 7, 9, L.staklo, O).r(x - 1, 37, 9, 1, O);
  p.linija(26, 49, 48, 56, O).linija(26, 50, 48, 57, L.zlatnaTamna);
}

/** Kraljevska kokoš: 0 stoji, 1 trepne očima prema Jozi. */
export function nacrtajHenriettu(p: Platno, kadar: number): void {
  p.pomaknuto(2, 5, (q) => nacrtajKokos(q, 0));
  // Biseri i mala kruna
  p.r(9, 11, 1, 1, '#ffffff').r(10, 12, 1, 1, '#ffffff').r(11, 12, 1, 1, '#ffffff').r(9, 3, 5, 3, O).r(9, 2, 1, 1, L.zlatna).r(11, 1, 1, 2, L.zlatna).r(13, 2, 1, 1, L.zlatna).r(10, 4, 3, 1, L.zlatna);
  if (kadar) p.r(15, 0, 2, 2, L.crvena).r(18, 0, 2, 2, L.crvena).r(15, 1, 5, 2, L.crvena).r(16, 3, 3, 1, L.crvena).r(17, 4, 1, 1, L.crvena);
}

export function nacrtajPortretHenriette(p: Platno): void {
  p.r(0, 0, 32, 32, '#e8c4d4').r(0, 24, 32, 8, '#d9a8bf');
  p.trapez(10, 12, 4, 25, 17, 15, O).trapez(11, 10, 5, 23, 18, 14, '#fff4e6').krug(16, 13, 9, O).krug(16, 13, 8, '#fff4e6');
  p.trapez(23, 1, 23, 7, 12, 3, O).r(23, 14, 7, 2, '#ffb63d').r(23, 17, 5, 1, O).krug(22, 20, 2, O).krug(22, 20, 1, '#e8392f');
  p.r(17, 10, 5, 5, '#ffffff').r(19, 11, 3, 4, O).r(20, 11, 1, 1, '#ffffff').linija(16, 9, 18, 7, O).linija(19, 9, 20, 6, O).linija(21, 9, 23, 7, O);
  for (let i = 0; i < 6; i++) p.krug(8 + i * 3, 25 + (i > 0 && i < 5 ? 1 : 0), 1, '#ffffff').r(8 + i * 3, 27 + (i > 0 && i < 5 ? 1 : 0), 1, 1, '#c9b8d0');
  p.r(8, 1, 15, 6, O).r(9, 3, 13, 3, L.zlatna).r(9, 0, 2, 4, L.zlatna).r(14, -1, 3, 5, L.zlatna).r(20, 0, 2, 4, L.zlatna).r(15, 4, 1, 1, L.crvena).r(11, 4, 1, 1, '#6fc4ff').r(19, 4, 1, 1, '#6fc4ff');
}

/** Pročelje palače s balkonom, 318x133. Prozora ima 775, na sliku je stalo 27. */
export function nacrtajPalacu(p: Platno): void {
  p.r(0, 22, 318, 111, O).r(1, 23, 316, 110, L.kamen);
  // Vijenac i zabat
  p.r(0, 18, 318, 6, O).r(1, 19, 316, 4, L.kamenSvijetli);
  for (let x = 4; x < 314; x += 9) p.r(x, 13, 4, 6, O).r(x + 1, 14, 2, 5, L.kamenSvijetli);
  p.poligon([[106, 20], [159, 0], [212, 20]], () => O).poligon([[111, 19], [159, 2], [207, 19]], () => L.kamenSvijetli).krug(159, 13, 4, O).krug(159, 13, 3, L.zlatna);
  // Stupovi
  for (const x of [6, 56, 106, 200, 250, 304]) p.r(x, 26, 9, 107, O).r(x + 1, 27, 7, 106, L.kamenSvijetli).r(x + 6, 27, 2, 106, L.kamenTamni).r(x - 1, 25, 11, 3, O).r(x, 26, 9, 1, L.zlatna);
  const prozor = (x: number, y: number, h: number) => p.r(x - 1, y - 3, 17, 3, O).r(x, y - 2, 15, 1, L.kamenSvijetli).okvir(x, y, 15, h, L.staklo, O).r(x + 7, y + 1, 1, h - 2, BIJELA).r(x + 1, y + (h >> 1), 13, 1, BIJELA).r(x - 1, y + h, 17, 2, O).r(x, y + h, 15, 1, L.kamenTamni);
  for (const x of [20, 38, 70, 88, 214, 232, 264, 284]) {
    prozor(x, 34, 20);
    prozor(x, 66, 22);
    prozor(x, 102, 20);
  }
  // Balkon u sredini, s crvenim tepihom preko ograde
  p.r(122, 30, 74, 42, O).r(123, 31, 72, 41, '#4a3350').r(123, 31, 14, 41, L.crvenaTamna).r(181, 31, 14, 41, L.crvenaTamna).r(126, 31, 2, 41, L.crvena).r(188, 31, 2, 41, L.crvena).r(140, 34, 38, 38, '#ffe9a8');
  p.r(114, 70, 90, 5, O).r(115, 71, 88, 3, L.kamenSvijetli);
  for (let x = 118; x < 202; x += 7) p.r(x, 62, 3, 9, O).r(x + 1, 62, 1, 9, L.kamenSvijetli);
  p.r(114, 58, 90, 5, O).r(115, 59, 88, 2, L.kamenSvijetli).r(140, 58, 38, 14, O).r(141, 59, 36, 12, L.crvena).r(141, 69, 36, 1, L.zlatna).krug(159, 64, 3, L.zlatna).r(118, 75, 5, 6, O).r(195, 75, 5, 6, O);
  // Vrata
  p.krug(159, 104, 17, O).r(142, 104, 35, 29, O).krug(159, 104, 15, L.zlatnaTamna).r(144, 104, 31, 29, L.zlatnaTamna).r(146, 108, 13, 25, L.zidTamni).r(160, 108, 13, 25, L.zidTamni).r(159, 90, 1, 43, O).r(144, 105, 31, 2, O).r(156, 118, 2, 3, L.zlatnaSvijetla).r(162, 118, 2, 3, L.zlatnaSvijetla);
  for (const x of [128, 184]) p.r(x, 104, 6, 10, O).r(x + 1, 105, 4, 7, '#ffe58a').r(x + 2, 100, 2, 4, O);
}

export function nacrtajSvjetlaPalace(p: Platno): void {
  for (const x of [20, 70, 232, 284]) for (const [y, h] of [[34, 20], [102, 20]] as const) p.r(x + 1, y + 1, 6, h - 2, '#ffe27acc').r(x + 8, y + 1, 6, h - 2, '#ffe27acc');
  for (const x of [38, 88, 214, 264]) p.r(x + 1, 67, 6, 20, '#ffe27acc').r(x + 8, 67, 6, 20, '#ffe27acc');
  p.r(140, 34, 38, 24, '#fff6c9').krug(131, 108, 10, '#ffd76a30').krug(187, 108, 10, '#ffd76a30');
}

/* ---------- Dvorana ---------- */

function luster(p: Platno, x: number, y: number, upaljen: boolean): void {
  p.r(x, y - 16, 1, 16, O).r(x - 2, y, 5, 4, O).r(x - 1, y, 3, 3, L.zlatna).r(x - 18, y + 7, 37, 3, O).r(x - 17, y + 8, 35, 1, L.zlatna).linija(x, y + 3, x - 17, y + 8, L.zlatnaTamna).linija(x, y + 3, x + 17, y + 8, L.zlatnaTamna);
  for (let i = -3; i <= 3; i++) {
    p.r(x + i * 6 - 1, y + 2, 2, 5, BIJELA).r(x + i * 6 - 1, y, 2, 2, upaljen ? '#ffb63d' : L.kamenTamni).r(x + i * 6, y + 10, 1, 3 + (3 - Math.abs(i)), '#d3f0fa').r(x + i * 6, y + 13 + (3 - Math.abs(i)), 1, 1, '#ffffff');
    if (upaljen) p.krug(x + i * 6, y, 3, '#ffd76a55');
  }
}

/** Uzorak zida: crveni svileni tapet i na njemu zlatne kokoši, vrlo malene. */
function tapet(p: Platno, x: number, y: number, w: number, h: number): void {
  p.r(x, y, w, h, L.zid);
  for (let px = x; px < x + w; px += 14) p.r(px, y, 7, h, L.zidTamni);
  for (let py = y + 6, red = 0; py < y + h - 6; py += 13, red++) for (let px = x + 3 + (red % 2) * 7; px < x + w - 5; px += 14) p.r(px, py + 1, 4, 2, L.zlatnaTamna).r(px + 3, py - 1, 2, 2, L.zlatnaTamna).r(px, py, 1, 1, L.zlatnaTamna);
}

/** Portret nekog pretka; svi drže kokoš. */
function portret(p: Platno, x: number, y: number, i: number): void {
  p.r(x, y, 26, 32, O).r(x + 1, y + 1, 24, 30, L.zlatna).r(x + 3, y + 3, 20, 26, L.zlatnaTamna).r(x + 4, y + 4, 18, 24, ['#3f5a4c', '#4a4470', '#5a3f3a'][i % 3]!);
  const kosa = ['#e4dbe6', '#8a3f2b', '#2f2438'][i % 3]!;
  p.trapez(x + 9, 8, x + 5, 16, y + 19, 9, ['#27407a', L.crvenaTamna, '#1f5a52'][i % 3]!).r(x + 9, y + 9, 8, 9, '#f0c39a').r(x + 8, y + 7, 10, 4, kosa).r(x + 8, y + 9, 2, 6, kosa).r(x + 16, y + 9, 2, 6, kosa).r(x + 11, y + 12, 1, 1, O).r(x + 14, y + 12, 1, 1, O).r(x + 9, y + 21, 7, 5, BIJELA).r(x + 14, y + 19, 3, 3, BIJELA).r(x + 17, y + 20, 1, 1, L.zlatna).r(x + 14, y + 18, 2, 1, L.crvena);
}

/** Zlatna dvorana prerezana kao kuća za lutke, 496x147. */
export function nacrtajDvoranu(p: Platno): void {
  p.r(0, 10, 496, 137, O).r(3, 12, 493, 135, L.kamenSvijetli);
  tapet(p, 4, 30, 492, 84);
  // Strop sa štukaturom i donja oplata
  p.r(4, 12, 492, 12, '#f6ead0').r(4, 24, 492, 3, L.zlatna).r(4, 27, 492, 2, L.zlatnaTamna);
  for (let x = 8; x < 492; x += 16) p.krug(x + 6, 19, 3, L.zlatnaSvijetla).krug(x + 6, 19, 1, L.zlatnaTamna);
  p.r(4, 114, 492, 2, L.zlatna).r(4, 116, 492, 31, L.kamenSvijetli).r(4, 144, 492, 3, L.zlatnaTamna);
  for (let x = 10; x < 486; x += 34) p.r(x, 120, 28, 20, L.zlatnaTamna).r(x + 1, 121, 26, 18, '#f6ead0').r(x + 3, 123, 22, 14, L.kamenSvijetli);
  // Stupovi, prozori sa zavjesama i preci
  for (const x of [4, 122, 244, 366, 486]) p.r(x, 28, 10, 119, O).r(x + 1, 28, 8, 119, L.zlatna).r(x + 2, 28, 2, 119, L.zlatnaSvijetla).r(x + 7, 28, 2, 119, L.zlatnaTamna).r(x - 1, 28, 12, 4, O).r(x, 29, 10, 2, L.zlatnaSvijetla);
  for (const x of [40, 282]) {
    p.r(x, 40, 46, 70, O).r(x + 1, 41, 44, 68, L.staklo).r(x + 22, 41, 2, 68, BIJELA).r(x + 1, 62, 44, 2, BIJELA).r(x + 1, 85, 44, 2, BIJELA);
    p.trapez(x - 6, 20, x - 6, 9, 36, 76, O).trapez(x - 5, 18, x - 5, 7, 37, 74, L.crvena).trapez(x + 32, 20, x + 43, 9, 36, 76, O).trapez(x + 33, 18, x + 44, 7, 37, 74, L.crvena).r(x - 8, 34, 62, 4, O).r(x - 7, 35, 60, 2, L.zlatna);
  }
  portret(p, 136, 44, 0);
  portret(p, 212, 44, 1);
  portret(p, 344 - 4, 44, 2);
  portret(p, 172, 78, 1);
  for (const x of [184, 430]) luster(p, x, 44, true);
}

export function nacrtajSvjetlaDvorane(p: Platno): void {
  for (const x of [184, 430]) {
    p.krug(x, 48, 34, '#ffd76a1c').krug(x, 48, 24, '#ffd76a26');
    luster(p, x, 44, true);
  }
}

/** Čembalo na kojem se sviraju samo dosadni plesovi. */
export function nacrtajCembalo(p: Platno): void {
  p.poligon([[2, 4], [50, 0], [66, 12], [66, 18], [2, 18]], () => O).poligon([[4, 6], [49, 2], [64, 13], [4, 13]], () => L.zlatna).poligon([[8, 7], [47, 4], [56, 11], [8, 11]], () => '#8fbf9a');
  p.r(2, 16, 64, 8, O).r(3, 17, 62, 6, '#1f7a55').r(3, 17, 62, 1, L.zlatna).r(4, 20, 22, 3, BIJELA);
  for (let x = 6; x < 25; x += 3) p.r(x, 20, 1, 2, O);
  for (const x of [6, 34, 60]) p.r(x, 24, 4, 16, O).r(x + 1, 24, 2, 15, L.zlatna);
  p.r(10, 0, 12, 7, O).r(11, 1, 10, 5, BIJELA).r(12, 3, 8, 1, O);
}

/** Stol s tri stotine žličica. Percival zna svaku po imenu. */
export function nacrtajStolZlicica(p: Platno): void {
  p.trapez(4, 58, 1, 64, 18, 26, O).trapez(5, 56, 2, 62, 19, 24, L.crvenaTamna).r(2, 41, 62, 1, L.zlatna).r(0, 15, 66, 4, O).r(1, 16, 64, 2, BIJELA);
  for (let i = 0; i < 9; i++) {
    const h = 6 + ((i * 5) % 8);
    p.r(6 + i * 6, 15 - h, 1, h, '#c9d1e4').krug(6 + i * 6, 14 - h, 1, '#ffffff').r(5 + i * 6, 13 - h, 1, 1, O);
  }
  p.r(56, 4, 8, 11, O).r(57, 5, 6, 9, '#8fbce8').r(59, 2, 2, 3, O);
}

/** Prijestolje s jastukom i gnijezdom sa strane. */
export function nacrtajPrijestolje(p: Platno): void {
  p.r(0, 56, 56, 8, O).r(1, 57, 54, 6, L.crvena).r(1, 57, 54, 1, L.zlatna);
  p.r(12, 4, 30, 54, O).r(13, 5, 28, 52, L.zlatna).r(16, 10, 22, 30, L.crvena).r(16, 10, 22, 1, '#ff7a62');
  for (const x of [12, 26, 40]) p.krug(x, 4, 3, O).krug(x, 4, 2, L.zlatnaSvijetla);
  p.r(8, 34, 7, 22, O).r(9, 35, 5, 20, L.zlatnaTamna).r(39, 34, 7, 22, O).r(40, 35, 5, 20, L.zlatnaTamna).r(14, 40, 26, 6, O).r(15, 41, 24, 4, '#ff7a62').krug(27, 24, 4, L.zlatna);
  p.r(44, 48, 14, 8, O).r(45, 49, 12, 6, '#c9a24f').r(47, 46, 4, 4, BIJELA).r(52, 46, 4, 4, BIJELA);
}

/* ---------- Likovi posebne visine ---------- */

export const GRAHAM_LIK = { sirina: 16, visina: 34 };

/** Gardist s kapom višom od svakog razgovora koji je vodio. */
export function nacrtajGrahama(p: Platno, l: Izgled, kadar: number): void {
  p.pomaknuto(0, 10, (q) => {
    nacrtajOsobu(q, l, kadar % 2);
    q.r(4, -9, 9, 14, O).r(3, -6, 11, 9, O).r(5, -8, 7, 11, '#3a3450').r(4, -5, 9, 7, '#3a3450').r(6, -7, 2, 6, '#54507a').r(5, 4, 7, 1, L.zlatna);
    q.r(5, 13, 6, 1, BIJELA).r(8, 11, 1, 6, L.zlatna);
    // Trepne vidljivo, jer mu je to jedini razgovor.
    if (kadar === 1) q.r(9, 5, 1, 1, l.koza).r(11, 5, 1, 1, l.koza);
  });
}

export function dodajMedvjeduKapu(p: Platno): void {
  p.r(5, -2, 22, 13, O).r(6, -2, 20, 12, '#3a3450').r(9, 0, 5, 7, '#54507a');
  for (const [x, y] of [[8, 9], [12, 10], [17, 9], [21, 10], [24, 8]] as const) p.r(x, y, 2, 2, '#3a3450');
  p.r(6, 11, 1, 11, L.zlatna).r(25, 11, 1, 11, L.zlatna).r(7, 22, 18, 1, L.zlatna);
}

/** Dvorjani za ples; nitko od njih godinama nije podigao obje noge. */
export const DVORJANI: Izgled[] = [
  { koza: '#f3b98a', kosa: '#e4dbe6', frizura: 'pundja', star: true, gore: '#3f7fc4', dolje: '#3f7fc4', suknja: true, pozadina: '#000000' },
  { koza: '#8a5a44', kosa: '#2f2438', frizura: 'kratka', brkovi: true, gore: '#7a4a9a', dolje: '#33334f', pozadina: '#000000' },
  { koza: '#fbcfa4', kosa: '#c2602f', frizura: 'duga', gore: '#f2b632', dolje: '#f2b632', suknja: true, pozadina: '#000000' },
  { koza: '#efb184', kosa: '#a59bb0', frizura: 'celav', naocale: true, star: true, gore: '#1f7a55', dolje: '#4a4460', pozadina: '#000000' },
];

/* ---------- Mini igra "Kolo na dvoru" ---------- */

export function nacrtajPlesnuDvoranu(p: Platno): void {
  p.r(0, 0, 320, 180, L.kamenSvijetli);
  tapet(p, 0, 40, 320, 74);
  p.r(0, 38, 320, 3, L.zlatna).r(0, 112, 320, 3, L.zlatna).r(0, 115, 320, 15, L.kamenSvijetli).r(0, 129, 320, 1, O);
  for (const x of [0, 76, 152, 234, 310]) p.r(x, 38, 11, 92, O).r(x + 1, 38, 9, 92, L.zlatna).r(x + 2, 38, 2, 92, L.zlatnaSvijetla).r(x + 8, 38, 2, 92, L.zlatnaTamna);
  for (const x of [22, 182]) {
    p.r(x, 48, 42, 60, O).r(x + 1, 49, 40, 58, L.staklo).r(x + 20, 49, 2, 58, BIJELA).r(x + 1, 76, 40, 2, BIJELA);
    p.trapez(x - 6, 17, x - 6, 8, 45, 66, L.crvena).trapez(x + 31, 17, x + 40, 8, 45, 66, L.crvena).r(x - 7, 44, 56, 2, L.zlatna);
  }
  portret(p, 104, 60, 0);
  portret(p, 260, 60, 2);
  luster(p, 120, 60 - 12, true);
  luster(p, 212, 60 - 12, true);
  // Parket u kojem se sve zrcali
  p.r(0, 130, 320, 50, L.parket);
  for (let y = 134, red = 0; y < 180; y += 8, red++) {
    p.r(0, y, 320, 1, L.parketTamni);
    for (let x = red % 2 ? 0 : 20; x < 320; x += 40) p.r(x, y, 1, 8, L.parketTamni);
  }
  for (const x of [43, 203]) p.trapez(x - 14, 28, x - 24, 48, 131, 40, '#ffe9a822');
  for (const x of [120, 212]) p.trapez(x - 10, 20, x - 20, 40, 131, 30, '#ffd76a22');
}

/** Strelica koraka, 17x17: 0 lijevo, 1 dolje, 2 gore, 3 desno, 4 kruna. */
export function nacrtajStrelicuKola(p: Platno, kadar: number): void {
  const boje = ['#e8564a', '#3f9be8', '#5fc46a', '#f2b632', '#b07ad8'] as const;
  p.krug(8, 8, 8, O).krug(8, 8, 7, boje[kadar]!).krug(6, 5, 2, '#ffffff66');
  const b = '#ffffff';
  if (kadar === 4) {
    p.r(4, 6, 2, 5, b).r(11, 6, 2, 5, b).r(7, 4, 3, 7, b).r(4, 9, 9, 3, b);
    return;
  }
  const crta = (x: number, y: number, w: number, h: number) => {
    // Osnovni crtež gleda ulijevo, a ostali se okrenu.
    if (kadar === 0) p.r(x, y, w, h, b);
    else if (kadar === 3) p.r(17 - x - w, y, w, h, b);
    else if (kadar === 2) p.r(y, x, h, w, b);
    else p.r(y, 17 - x - w, h, w, b);
  };
  crta(3, 8, 11, 1);
  crta(4, 7, 9, 3);
  for (let i = 0; i < 5; i++) crta(3 + i, 8 - i, 1, 1 + i * 2);
}

/* ---------- Sitni posao: žličice ---------- */

export function nacrtajPladanjZlicica(p: Platno): void {
  p.r(0, 0, 320, 82, O).r(0, 1, 320, 81, L.crvenaTamna).r(0, 1, 320, 2, L.zlatna);
  for (let x = 0; x < 320; x += 16) p.krug(x + 8, 78, 6, L.zlatna).krug(x + 8, 78, 4, L.crvenaTamna);
  p.r(14, 8, 292, 60, O).r(15, 9, 290, 58, '#c9d1e4').r(17, 11, 286, 54, '#e4e9f4').r(17, 11, 286, 1, '#ffffff');
}

/** Srebrna žličica; veličina 0-7 mijenja samo dršku i zdjelicu. */
export function nacrtajZlicicu(p: Platno, velicina: number): void {
  const h = 16 + velicina * 5;
  const r = 2 + Math.floor(velicina / 2);
  const y = 54 - h;
  p.krug(8, y + r, r + 1, O).r(7, y + r * 2, 3, h - r * 2, O).krug(8, y + r, r, '#aab4cc').krug(7, y + r - 1, Math.max(0, r - 2), '#ffffff').r(8, y + r * 2, 1, h - r * 2 - 1, '#c9d1e4').r(6, 51, 5, 3, O).r(7, 52, 3, 1, L.zlatna);
}

/* ---------- Zlatna kočija ---------- */

export const KOCIJA = { sirina: 196, visina: 72 };

/** Kraljičina kočija: stara 260 godina i nikad prije na autocesti. Kadrovi mijenjaju noge konja. */
export function nacrtajKociju(p: Platno, kadar: number): void {
  const konj = (x: number, faza: number, sivo: boolean) => {
    const [b, s] = sivo ? ['#d9d2dc', '#b9b0c0'] : [BIJELA, '#d9d2dc'];
    for (const [dx, k] of [[3, 0], [9, 1], [25, 1], [31, 0]] as const) {
      const pomak = (kadar + faza + k) % 2 ? 3 : -2;
      p.poligon([[x + dx - 1, 50], [x + dx + 5, 50], [x + dx + 4 + pomak, 67], [x + dx + pomak, 67]], () => O).poligon([[x + dx, 50], [x + dx + 4, 50], [x + dx + 3 + pomak, 66], [x + dx + 1 + pomak, 66]], () => (k ? s : b)).r(x + dx - 1 + pomak, 66, 6, 4, O);
    }
    // Rep, trup i vrat s grivom
    p.poligon([[x + 1, 36], [x - 5, 40], [x - 6, 54], [x - 1, 50], [x + 3, 42]], () => O).poligon([[x + 1, 37], [x - 4, 41], [x - 5, 52], [x - 1, 48], [x + 2, 42]], () => s);
    p.krug(x + 6, 43, 10, O).krug(x + 32, 42, 10, O).r(x + 6, 34, 26, 19, O).krug(x + 6, 43, 9, b).krug(x + 32, 42, 9, b).r(x + 6, 35, 26, 17, b).r(x + 6, 48, 28, 4, s);
    p.poligon([[x + 26, 38], [x + 34, 20], [x + 45, 22], [x + 43, 42], [x + 34, 48]], () => O).poligon([[x + 28, 38], [x + 35, 21], [x + 44, 23], [x + 41, 42], [x + 34, 46]], () => b).poligon([[x + 27, 36], [x + 34, 20], [x + 38, 20], [x + 32, 38]], () => s);
    p.poligon([[x + 34, 16], [x + 45, 15], [x + 55, 25], [x + 53, 31], [x + 43, 28], [x + 34, 26]], () => O).poligon([[x + 35, 17], [x + 44, 16], [x + 54, 26], [x + 52, 30], [x + 43, 27], [x + 35, 25]], () => b).r(x + 50, 27, 3, 2, s).r(x + 43, 20, 2, 2, O).r(x + 52, 27, 1, 1, O).r(x + 35, 12, 3, 5, O).r(x + 36, 13, 1, 4, b);
    // Perjanica i zlatna orma
    p.r(x + 39, 4, 5, 12, O).r(x + 40, 5, 3, 10, L.crvena).r(x + 40, 5, 1, 9, '#ff7a62').linija(x + 46, 18, x + 44, 28, L.zlatna).linija(x + 34, 24, x + 44, 26, L.zlatna).r(x + 16, 34, 4, 18, L.zlatna).r(x + 16, 34, 1, 18, L.zlatnaTamna).linija(x + 2, 42, x + 38, 40, L.zlatna);
  };
  konj(134, 1, true);
  konj(120, 0, false);
  p.linija(106, 46, 134, 42, O).linija(106, 47, 134, 43, L.zlatnaTamna);
  // Kabina kao staklena bundeva
  p.poligon([[16, 24], [24, 18], [80, 18], [88, 24], [84, 52], [74, 58], [30, 58], [20, 52]], () => O).poligon([[18, 25], [25, 19], [79, 19], [86, 25], [82, 51], [73, 57], [31, 57], [22, 51]], (_x, y) => (y < 24 ? L.zlatnaSvijetla : y > 44 ? L.zlatnaTamna : L.zlatna));
  p.r(34, 23, 36, 21, O).izbrisi(36, 25, 32, 18).r(24, 26, 8, 16, O).r(25, 27, 6, 14, L.staklo).r(72, 26, 8, 16, O).r(73, 27, 6, 14, L.staklo);
  p.krug(52, 50, 5, O).krug(52, 50, 4, L.crvena).r(50, 48, 5, 2, L.zlatnaSvijetla).r(51, 46, 3, 2, L.zlatnaSvijetla);
  for (const x of [20, 84]) p.krug(x, 18, 3, O).krug(x, 18, 2, L.zlatnaSvijetla);
  // Lady Henrietta na krovu, pokraj viteza
  p.pomaknuto(54, 1, (q) => nacrtajHenriettu(q, kadar));
  // Kozlić na kojem sjedi kraljica
  p.r(90, 42, 20, 16, O).r(91, 43, 18, 14, L.crvena).r(91, 43, 18, 1, L.zlatna).r(84, 54, 26, 4, O).r(85, 55, 24, 2, L.zlatnaTamna);
  for (const [x, r] of [[30, 12], [88, 9]] as const) {
    p.krug(x, 71 - r, r, O).krug(x, 71 - r, r - 1, L.zlatna).krug(x, 71 - r, r - 3, O).krug(x, 71 - r, r - 4, '#c9a24f');
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 4 + (kadar * Math.PI) / 8;
      p.linija(Math.round(x - Math.cos(a) * (r - 2)), Math.round(71 - r - Math.sin(a) * (r - 2)), Math.round(x + Math.cos(a) * (r - 2)), Math.round(71 - r + Math.sin(a) * (r - 2)), L.crvenaTamna);
    }
    p.krug(x, 71 - r, 2, L.zlatnaSvijetla);
  }
}

/** Predgrađe s dimnjacima i nadvožnjacima, uz autocestu. */
export function nacrtajPredgradje(p: Platno): void {
  const rnd = sijac(941);
  for (let x = 0; x < KRUG; x++) {
    const y = Math.round(112 + 3 * val(x, 2));
    p.r(x, y, 1, 180 - y, L.trava).r(x, y, 1, 2, L.travaSvijetla);
  }
  for (let x = 6; x < KRUG - 30; x += 40 + Math.floor(rnd() * 16)) {
    const y = 114;
    const boja = ['#c9785c', '#d9c3a0', '#b8604c'][Math.floor(rnd() * 3)]!;
    p.poligon([[x - 2, y - 16], [x + 14, y - 28], [x + 30, y - 16]], () => O).poligon([[x + 1, y - 16], [x + 14, y - 26], [x + 27, y - 16]], () => '#6b5a6e').okvir(x, y - 17, 28, 19, boja, O).okvir(x + 4, y - 13, 7, 7, '#ffe9a8', O).okvir(x + 17, y - 13, 7, 7, L.staklo, O).okvir(x + 12, y - 6, 5, 8, L.crvenaTamna, O).okvir(x + 20, y - 32, 5, 9, boja, O);
  }
  for (let x = 0; x < KRUG; x += 6) p.krug(x, 126 + (x % 3), 4, L.zivica).r(x - 1, 122 + (x % 3), 3, 1, L.zivicaSvijetla);
}

/** Autocesta: spora traka je naša, a u brzima samo svira. */
export function nacrtajAutocestu(p: Platno): void {
  const rnd = sijac(942);
  p.r(0, 134, KRUG, 46, '#5c5e77').r(0, 134, KRUG, 1, O).r(0, 135, KRUG, 2, L.siva);
  for (let x = 0; x < KRUG; x += 20) p.r(x, 130, 2, 6, O);
  p.r(0, 129, KRUG, 3, O).r(0, 130, KRUG, 1, '#d9e0ee');
  for (let i = 0; i < 240; i++) p.r(rnd() * (KRUG - 3), 138 + rnd() * 40, 1 + rnd() * 3, 1, rnd() < 0.6 ? '#4c4e66' : '#6d6f89');
  for (let x = 4; x < KRUG; x += 32) p.r(x, 145, 16, 1, BIJELA).r(x + 12, 156, 16, 1, BIJELA);
  p.r(0, 178, KRUG, 1, BIJELA);
}

/* ---------- Suvenir i viteška kaciga ---------- */

export function nacrtajKraljevskuZlicicu(p: Platno): void {
  p.r(0, 0, 32, 32, '#b98fc4').r(0, 25, 32, 7, L.zidTamni).krug(16, 14, 12, '#e0c4e8').r(4, 23, 24, 5, O).r(5, 24, 22, 3, L.crvena).r(5, 24, 22, 1, '#ff7a62');
  p.krug(9, 9, 5, O).krug(9, 9, 4, '#d9e0ee').krug(8, 8, 2, '#ffffff');
  for (let i = 0; i < 12; i++) p.r(12 + i, 12 + i, 3, 3, O);
  for (let i = 0; i < 12; i++) p.r(13 + i, 13 + i, 1, 1, '#d9e0ee');
  p.r(22, 18, 8, 6, O).r(23, 20, 6, 3, L.zlatna).r(23, 18, 1, 3, L.zlatna).r(25, 17, 2, 4, L.zlatna).r(28, 18, 1, 3, L.zlatna).r(26, 21, 1, 1, L.crvena);
}

/** Mali šljem s perjanicom, preko Jozina kadra; vizir je podignut jer mu smeta pogledu. */
export function dodajSljem(p: Platno): void {
  p.r(9, 0, 6, 4, O).r(8, 1, 7, 3, O).r(9, 1, 5, 2, '#c9d1e4').r(9, 1, 5, 1, '#ffffff').r(13, 2, 2, 1, '#8794ad').r(6, 0, 3, 2, L.crvena).r(5, 1, 2, 3, L.crvena);
}

export function dodajSljemPortretu(p: Platno): void {
  // Kaciga pokriva samo tjeme i zatiljak; vizir je gore, da pogled ostane slobodan.
  p.isjeceno(0, 0, 32, 10, (q) => q.krug(17, 9, 10, O).krug(17, 9, 9, '#c9d1e4').r(9, 3, 6, 3, '#ffffff'));
  p.r(12, 5, 17, 5, O).r(13, 6, 15, 3, '#8794ad').r(13, 6, 15, 1, '#e4e9f4');
  for (const x of [15, 19, 23]) p.r(x, 8, 2, 1, O);
  p.r(7, 8, 5, 12, O).r(8, 8, 3, 11, '#aab4cc').r(4, 0, 8, 5, O).r(5, 0, 7, 4, L.crvena).r(1, 2, 6, 9, O).r(2, 3, 4, 7, L.crvena).r(2, 3, 1, 6, '#ff7a62');
}
