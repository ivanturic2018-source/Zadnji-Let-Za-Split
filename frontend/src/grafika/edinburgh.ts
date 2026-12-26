import { nacrtajMatu } from './likovi';
import { SKOTSKA as S } from './loch';
import { STILOVI } from './odjeca';
import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Stari grad: kamen potamnio od kiše i dima, a prozori topli. */
const E = {
  kamen: '#8d8496',
  kamenSvijetli: '#b0a6b4',
  kamenTamni: '#6a6078',
  pijesak: '#a8937f',
  pijesakTamni: '#836f68',
  krov: '#4c4766',
  prozor: '#5f7396',
  toplo: '#ffd76a',
  kocka: '#5a5672',
  kockaTamna: '#474360',
  kockaSvijetla: '#77728f',
  led: '#a9c8ec',
};
/** Tartan klana MacKulen: crvena od paprike, zelena od borova i žuta od medalje. */
export const TARTAN = { osnovna: '#b52f33', pruga: '#1f5a52', nit: '#ffc247' };

/** Karirani trapez; pruge idu ravno, pa izgleda kao platno, a ne kao pločice. */
export function tartan(p: Platno, x1: number, w1: number, x2: number, w2: number, y: number, h: number, t = TARTAN): void {
  for (let i = 0; i < h; i++) {
    const dio = h === 1 ? 0 : i / (h - 1);
    const lijevo = Math.round(x1 + (x2 - x1) * dio);
    const desno = Math.round(x1 + w1 + (x2 + w2 - x1 - w1) * dio);
    for (let x = lijevo; x < desno; x++) {
      const [px, py] = [((x % 6) + 6) % 6, i % 6];
      const boja = px === 4 || py === 4 ? t.nit : px < 2 !== py < 2 ? t.pruga : t.osnovna;
      p.r(x, y + i, 1, 1, px === 4 && py < 4 && i % 2 ? t.osnovna : boja);
    }
  }
}

/* ---------- Slojevi pozadine ---------- */

/** Dvorac na stijeni; tri puta su ga dograđivali, i svaki put se netko bunio zbog pogleda. */
function dvorac(p: Platno, x: number, dno: number): void {
  const stijena = [[x - 34, dno], [x - 20, dno - 26], [x - 6, dno - 32], [x + 4, dno - 46], [x + 118, dno - 48], [x + 132, dno - 30], [x + 150, dno - 20], [x + 164, dno]] as const;
  p.poligon(stijena, () => O);
  p.poligon(stijena.map(([a, b], i) => [a + (i < 4 ? 2 : -2), b + 1] as const), (px, py) => ((px * 3 + py * 5) % 17 < 3 ? '#4a4366' : (px + py * 2) % 23 < 9 ? '#6c6388' : '#5a5277'));
  const zid = (zx: number, zy: number, w: number, h: number) => {
    p.r(zx - 1, zy - 1, w + 2, h + 2, O).r(zx, zy, w, h, '#877e9e').r(zx + w - 3, zy, 3, h, '#6a6188');
    for (let i = 0; i < w; i += 5) p.r(zx + i, zy - 3, 3, 3, O).r(zx + i, zy - 3, 2, 3, '#877e9e');
    p.r(zx, zy, w, 1, S.snijeg);
  };
  const y = dno - 48;
  zid(x + 6, y - 12, 108, 14);
  zid(x + 14, y - 30, 26, 20);
  zid(x + 44, y - 24, 34, 14);
  zid(x + 82, y - 36, 18, 26);
  p.trapez(x + 90, 2, x + 81, 20, y - 50, 12, O).trapez(x + 90, 1, x + 83, 16, y - 48, 10, E.krov).r(x + 86, y - 44, 4, 1, S.snijeg);
  for (const [px, py] of [[20, -24], [30, -24], [50, -19], [58, -19], [66, -19], [88, -28], [88, -20], [24, -7], [60, -7], [98, -7]] as const) p.r(x + px, y + py, 2, 4, E.toplo);
  // Put koji vijuga uz stijenu
  p.linija(x + 122, dno - 4, x + 70, dno - 14, '#a79fc4').linija(x + 70, dno - 14, x + 112, dno - 28, '#a79fc4').linija(x + 112, dno - 28, x + 100, dno - 44, '#a79fc4');
}

export function nacrtajDaleko(p: Platno, sirina: number): void {
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(84 + 8 * Math.sin(x / 61 + 2) + 4 * Math.sin(x / 23));
    p.r(x, y, 1, 180 - y, S.brdoDaleko).r(x, y, 1, 3, S.snijegSjena);
  }
  dvorac(p, 176, 112);
  p.r(0, 110, sirina, 70, S.brdoTamno);
}

/** Krovovi starog grada: stepenasti zabati, dimnjaci i dva zvonika. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(401);
  const zvonik = (x: number) => {
    p.r(x, 62, 18, 80, O).r(x + 1, 63, 16, 80, E.kamenTamni).r(x + 1, 63, 5, 80, E.kamen).trapez(x + 9, 1, x - 1, 20, 34, 29, O).trapez(x + 9, 1, x + 1, 16, 38, 24, E.krov).r(x + 6, 70, 5, 9, E.toplo).krug(x + 8, 90, 4, BIJELA).r(x + 8, 87, 1, 4, O).r(x + 8, 90, 3, 1, O);
    p.r(x + 4, 52, 4, 1, S.snijeg).r(x + 3, 57, 5, 1, S.snijeg);
  };
  zvonik(120);
  zvonik(556);
  for (let x = -6; x < sirina; ) {
    const w = 26 + Math.floor(rnd() * 16);
    const y = 84 - Math.floor(rnd() * 16);
    const zid = [E.kamenTamni, E.pijesakTamni, '#5f5872'][Math.floor(rnd() * 3)]!;
    p.r(x, y, w, 100, O).r(x + 1, y + 1, w - 2, 100, zid);
    // Stepenasti zabat
    const s = Math.floor(w / 8);
    for (let i = 0; i < 4; i++) p.r(x + i * s, y - i * 4 - 4, w - i * 2 * s, 5, O).r(x + i * s + 1, y - i * 4 - 3, w - i * 2 * s - 2, 5, zid).r(x + i * s, y - i * 4 - 4, s, 1, S.snijeg).r(x + w - (i + 1) * s, y - i * 4 - 4, s, 1, S.snijeg);
    p.okvir(x + (w >> 1) - 4, y - 24, 8, 9, zid, O).r(x + (w >> 1) - 4, y - 25, 8, 1, S.snijeg).krug(x + (w >> 1) + 2, y - 29, 2, '#cfcadd88').krug(x + (w >> 1) + 5, y - 33, 3, '#cfcadd66');
    for (let py = y + 5; py < 132; py += 11) for (let px = x + 5; px < x + w - 6; px += 9) p.r(px, py, 4, 6, O).r(px + 1, py + 1, 2, 4, rnd() < 0.42 ? E.toplo : E.prozor);
    x += w - 1;
  }
}

/** Snijeg uz zidove, kameni pločnik i ulica od kocaka. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(402);
  p.r(0, 138, sirina, 5, O).r(0, 139, sirina, 5, E.kamenTamni);
  p.r(0, 142, sirina, 13, '#c3cbe2').r(0, 142, sirina, 1, S.snijegTamni);
  for (let y = 146, red = 0; y < 155; y += 4, red++) for (let x = red % 2 ? 9 : 0; x < sirina; x += 18) if (rnd() < 0.7) p.r(x, y, 12, 1, '#9fa8c8');
  for (let i = 0; i < sirina / 12; i++) p.r(rnd() * sirina, 143 + rnd() * 10, 4 + rnd() * 12, 2, S.snijeg);
  p.r(0, 155, sirina, 2, S.snijeg).r(0, 157, sirina, 1, O);
  kocke(p, 0, 158, sirina, 22, rnd);
}

/** Ulica od kocaka, s ledom i snijegom u spojevima. */
function kocke(p: Platno, x0: number, y0: number, w: number, h: number, rnd: () => number): void {
  p.r(x0, y0, w, h, E.kocka);
  for (let y = y0, red = 0; y < y0 + h; y += 5, red++) {
    p.r(x0, y, w, 1, E.kockaTamna);
    for (let x = x0 + (red % 2 ? 4 : 0); x < x0 + w; x += 8) {
      p.r(x, y, 1, Math.min(5, y0 + h - y), E.kockaTamna);
      if (rnd() < 0.22) p.r(x + 2, y + 1, 4, 1, E.kockaSvijetla);
      if (rnd() < 0.07) p.r(x + 1, y + 1, 7, 3, E.led);
    }
  }
}

/* ---------- Kuće i predmeti ---------- */

function prozor(p: Platno, x: number, y: number): void {
  p.okvir(x, y, 9, 13, E.prozor, O).r(x + 1, y + 6, 7, 1, BIJELA).r(x + 4, y + 1, 1, 11, BIJELA).r(x - 1, y + 13, 11, 2, O).r(x, y + 13, 9, 1, S.snijeg);
}
const PROZORI = [[8, 32], [30, 32], [52, 32], [8, 54], [30, 54], [52, 54]] as const;

function kamenje(p: Platno, x: number, y: number, w: number, h: number, [osnovna, svijetla, tamna]: readonly [string, string, string], sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(x, y, w, h, osnovna);
  for (let i = 0; i < (w * h) / 40; i++) p.r(x + rnd() * (w - 7), y + Math.floor((rnd() * (h - 2)) / 4) * 4, 4 + rnd() * 4, 1, rnd() < 0.5 ? svijetla : tamna);
}

/** Visoka kamena kuća sa stepenastim zabatom; stanari s vrha silaze samo kad moraju. */
export function nacrtajKamenicu(p: Platno, svijetla: boolean): void {
  const boje = svijetla ? ([E.pijesak, '#c9b49c', E.pijesakTamni] as const) : ([E.kamen, E.kamenSvijetli, E.kamenTamni] as const);
  p.okvir(8, 2, 11, 14, boje[2], O).r(8, 1, 11, 2, S.snijeg);
  for (let i = 0; i < 4; i++) p.r(i * 8, 20 - i * 5, 70 - i * 16, 7, O).r(i * 8 + 1, 21 - i * 5, 68 - i * 16, 7, boje[0]).r(i * 8, 19 - i * 5, 8, 2, S.snijeg).r(62 - i * 8, 19 - i * 5, 8, 2, S.snijeg);
  p.r(0, 25, 70, 81, O);
  kamenje(p, 1, 25, 68, 80, boje, svijetla ? 411 : 412);
  p.okvir(30, 11, 9, 11, E.prozor, O).r(34, 12, 1, 9, BIJELA);
  for (const [x, y] of PROZORI) prozor(p, x, y);
  // Vrata u luku i izlog
  p.r(1, 74, 68, 2, boje[1]).krug(18, 86, 9, O).r(9, 86, 19, 20, O).krug(18, 86, 7, svijetla ? '#2f63c4' : '#8a2f45').r(11, 86, 15, 20, svijetla ? '#2f63c4' : '#8a2f45').r(18, 80, 1, 26, O).r(21, 94, 1, 3, E.toplo);
  p.okvir(36, 80, 26, 17, E.prozor, O).r(49, 80, 1, 17, O).r(35, 97, 28, 2, O).r(36, 97, 26, 1, S.snijeg).krug(18, 90, 3, S.bor).r(17, 93, 3, 1, '#d8342f');
}

export function nacrtajSvjetlaKamenice(p: Platno): void {
  for (const i of [0, 2, 4]) p.r(PROZORI[i]![0] + 1, PROZORI[i]![1] + 1, 7, 12, '#ffe27acc');
  p.r(37, 81, 12, 15, '#ffe27acc').r(50, 81, 11, 15, '#ffe27acc').r(31, 12, 7, 9, '#ffe27aaa');
}

/** Murdova krojačnica. U izlogu je lutka po čijoj se mjeri šiju svi kiltovi, za sve. */
export function nacrtajKrojacnicu(p: Platno): void {
  p.r(0, 14, 104, 70, O).r(0, 12, 104, 4, O).r(1, 11, 102, 3, S.snijeg);
  kamenje(p, 1, 16, 102, 24, [E.kamen, E.kamenSvijetli, E.kamenTamni], 421);
  p.r(1, 38, 102, 45, '#1f5a52').r(1, 38, 102, 1, '#2f7d66').r(1, 78, 102, 5, '#153f42');
  p.okvir(8, 18, 88, 16, OSNOVNE.ploca, O).tekst('Krojač Murdo', 20, 19, '#ffd84a');
  p.okvir(7, 42, 58, 34, '#ffe9a8', O);
  // Lutka u kiltu, bala platna i kilt za diva
  p.krug(20, 47, 2, O).r(16, 50, 9, 11, O).r(17, 51, 7, 9, '#d9b98c').r(20, 68, 1, 8, O);
  tartan(p, 16, 9, 14, 13, 60, 9);
  p.r(31, 50, 12, 1, O);
  tartan(p, 31, 12, 28, 18, 51, 20, { osnovna: '#5d5190', pruga: '#1f5a52', nit: '#d9d4f0' });
  tartan(p, 50, 12, 50, 12, 64, 5, { osnovna: '#2f63c4', pruga: '#1b2d5c', nit: '#fffaf0' });
  tartan(p, 50, 12, 50, 12, 70, 5);
  p.okvir(73, 44, 22, 40, '#153f42', O).okvir(77, 48, 14, 15, '#ffe9a8', O).r(91, 67, 1, 3, E.toplo).r(77, 72, 14, 1, '#2f7d66');
  // Metar visi s natpisa, i nedostaje mu prvih deset centimetara
  p.r(99, 24, 3, 22, O).r(100, 24, 1, 21, '#ffd84a').r(100, 28, 1, 1, O).r(100, 34, 1, 1, O).r(100, 40, 1, 1, O);
}

export function nacrtajSvjetlaKrojacnice(p: Platno): void {
  p.r(8, 43, 5, 32, '#fff6c9').r(8, 43, 56, 3, '#fff6c9').r(78, 49, 12, 13, '#fff6c9').tekst('Krojač Murdo', 20, 19, '#fff6c9').trapez(8, 56, 2, 68, 76, 8, '#ffd76a30');
}

export function nacrtajKekse(p: Platno): void {
  p.r(4, 14, 3, 40, O).r(57, 14, 3, 40, O).okvir(2, 33, 60, 21, '#7a4a8a', O).r(0, 30, 64, 4, O).r(1, 31, 62, 2, S.snijegSjena);
  tartan(p, 2, 60, 0, 64, 11, 8);
  p.r(0, 9, 64, 2, S.snijeg).okvir(12, 0, 40, 12, OSNOVNE.ploca, O).tekst('Keksi', 21, -1, '#ffe27a');
  // Maslac je veći od keksa
  for (const [x, y] of [[8, 27], [16, 27], [12, 24]] as const) p.r(x, y, 8, 3, O).r(x + 1, y, 6, 2, '#f0c878').r(x + 2, y, 1, 1, '#c9883f').r(x + 5, y, 1, 1, '#c9883f');
  p.r(28, 20, 16, 10, O).r(29, 21, 14, 8, '#ffe68a').r(29, 21, 14, 2, '#fff6c9').r(47, 24, 9, 6, O).r(48, 25, 7, 5, '#d8432f').r(48, 26, 7, 1, BIJELA);
}

/**
 * Zastava na koplju, 40x72. Kadrovi: 0 visi, 1 se diže, 2 i 3 vijori.
 * Po njoj se vidi da stiže vjetar.
 */
export function nacrtajZastavu(p: Platno, kadar: number): void {
  p.r(3, 2, 3, 70, O).r(4, 3, 1, 68, '#d9cfe0').krug(4, 2, 2, O).r(4, 1, 1, 2, '#ffc247').r(0, 68, 10, 4, O).r(1, 69, 8, 2, E.kamen);
  if (kadar === 0) {
    p.r(6, 6, 9, 27, O);
    tartan(p, 6, 7, 6, 8, 7, 24);
    p.r(9, 9, 1, 20, '#7d1f2f').r(12, 12, 1, 18, '#7d1f2f');
    return;
  }
  for (let x = 0; x < 31; x++) {
    const pad = kadar === 1 ? Math.round(x * 0.62) : Math.round(Math.sin(x / 4.2 + (kadar === 2 ? 0 : 2.6)) * 2.6);
    p.r(6 + x, 5 + pad, 1, 20, O);
    if (x < 30) p.isjeceno(6 + x, 6 + pad, 1, 18, (q) => tartan(q, 6, 32, 6, 32, 6 + pad, 18));
  }
}

/** Bubnjevi klana. Najveći ima svoju iskaznicu. */
export function nacrtajBubnjeve(p: Platno): void {
  const bubanj = (x: number, y: number, r: number, h: number) => {
    p.r(x - r, y, r * 2 + 1, h, O).krug(x, y + h, Math.floor(r / 2), O).r(x - r + 1, y + 1, r * 2 - 1, h - 1, '#b52f33');
    for (let i = 0; i < r * 2 - 2; i += 6) p.linija(x - r + 1 + i, y + 2, x - r + 4 + i, y + h - 1, BIJELA).linija(x - r + 4 + i, y + h - 1, x - r + 7 + i, y + 2, BIJELA);
    p.r(x - r - 1, y - 2, r * 2 + 3, 4, O).r(x - r, y - 1, r * 2 + 1, 2, '#ffc247').r(x - r, y + h - 1, r * 2 + 1, 2, '#ffc247').r(x - r - 1, y + h + 1, r * 2 + 3, 1, O);
  };
  bubanj(15, 20, 13, 17);
  bubanj(45, 22, 12, 15);
  bubanj(30, 4, 11, 14);
  p.linija(52, 12, 62, 19, '#d98a5b').linija(52, 19, 62, 12, '#d98a5b').krug(52, 12, 1, BIJELA).krug(52, 19, 1, BIJELA);
}

/** Čupava škotska krava, 78x50. Kadar 1 žvače. Gdje su joj oči, ne zna ni ona. */
export function nacrtajKravu(p: Platno, kadar: number): void {
  const [d, s, t] = ['#c9682f', '#ec9750', '#8f4430'];
  const rnd = sijac(431);
  for (const x of [22, 30, 54, 62]) p.r(x, 38, 6, 12, O).r(x + 1, 38, 4, 9, t).r(x + 1, 47, 4, 2, '#4a3350');
  p.r(16, 12, 56, 28, O).r(13, 16, 62, 20, O).r(17, 13, 54, 26, d).r(14, 17, 60, 18, d);
  p.linija(74, 17, 76, 34, O).linija(75, 17, 77, 34, t).r(74, 33, 4, 8, O).r(75, 33, 2, 7, s);
  for (let i = 0; i < 120; i++) p.r(15 + rnd() * 57, 14 + rnd() * 23, 1, 3 + rnd() * 4, rnd() < 0.5 ? s : t);
  for (let x = 16; x < 72; x += 3) p.r(x, 36, 2, 4 + (x % 4), x % 2 ? t : d);
  // Glava s rogovima i šiškama
  const dy = kadar ? 1 : 0;
  p.linija(4, 14, 0, 4, O).linija(5, 14, 1, 4, BIJELA).linija(6, 15, 2, 6, O).linija(24, 14, 29, 4, O).linija(23, 14, 28, 4, BIJELA).linija(22, 15, 27, 6, O);
  p.r(3, 12 + dy, 23, 20, O).r(6, 30 + dy, 17, 6, O).r(4, 13 + dy, 21, 18, d).r(7, 28 + dy, 15, 7, '#f0c0a0').r(9, 30 + dy, 2, 2, O).r(18, 30 + dy, 2, 2, O).r(kadar ? 11 : 12, 33 + dy, kadar ? 8 : 6, 1, O);
  for (let x = 4; x < 25; x += 2) p.r(x, 12 + dy, 2, 11 + ((x * 5) % 6), (x >> 1) % 3 === 0 ? s : (x >> 1) % 3 === 1 ? d : t);
  p.r(0, 17, 5, 5, O).r(1, 18, 4, 3, d).r(25, 17, 5, 5, O).r(25, 18, 4, 3, d);
}

export const SAT_KIOSKA = { x: 71, y: 18 };

/** Kiosk noćnog vlaka: jedna kondukterka, jedan vlak i nijedno slobodno mjesto. */
export function nacrtajKiosk(p: Platno): void {
  p.r(0, 13, 92, 5, O).r(1, 11, 90, 4, S.snijeg).okvir(3, 17, 86, 51, '#27407a', O).r(4, 58, 84, 9, '#1b2d5c').r(4, 54, 84, 2, '#ffc247');
  p.okvir(8, 0, 50, 14, OSNOVNE.ploca, O).tekst('Noćni vlak', 11, 1, '#ffc247');
  const { x, y } = SAT_KIOSKA;
  p.r(x - 1, 3, 3, 8, O).krug(x, y, 10, O).krug(x, y, 9, '#ffc247').krug(x, y, 7, BIJELA);
  for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]] as const) p.r(x + dx, y + dy, 1, 1, O);
  p.okvir(9, 22, 40, 23, '#ffe9a8', O).r(29, 22, 1, 23, O).r(6, 45, 46, 3, O).r(7, 45, 44, 2, '#d98a5b');
  p.okvir(12, 26, 14, 11, BIJELA, O).r(14, 28, 9, 1, O).r(14, 30, 7, 1, O).r(14, 33, 10, 2, '#d8342f').r(34, 36, 10, 9, O).r(35, 37, 8, 7, '#8a5bb0').r(37, 33, 1, 3, BIJELA).r(40, 32, 1, 3, BIJELA);
  p.okvir(59, 31, 24, 37, '#1b2d5c', O).okvir(63, 35, 16, 13, '#ffe9a8', O).r(79, 52, 1, 3, '#ffc247');
}

export function nacrtajSvjetlaKioska(p: Platno): void {
  p.r(10, 23, 19, 3, '#fff6c9').r(30, 23, 18, 9, '#fff6c9').r(64, 36, 14, 11, '#fff6c9').tekst('Noćni vlak', 11, 1, '#fff6c9').krug(SAT_KIOSKA.x, SAT_KIOSKA.y, 12, '#ffd76a26');
}

/** Putokaz za kolodvor. Strelica pokazuje gore, i to misli ozbiljno. */
export function nacrtajPutokaz(p: Platno): void {
  p.r(28, 12, 4, 40, O).r(29, 12, 1, 39, '#c6c1cf').okvir(0, 2, 60, 28, '#27407a', O).r(2, 4, 56, 1, BIJELA).r(2, 27, 56, 1, BIJELA).r(0, 0, 60, 3, S.snijeg);
  p.tekst('Kolodvor', 6, 3, BIJELA).tekst('uzbrdo', 6, 14, '#ffd84a').r(49, 18, 2, 8, BIJELA).trapez(50, 1, 46, 8, 14, 4, BIJELA);
}

/* ---------- Noćni vlak klana ---------- */

export const VLAK = { sirina: 240, visina: 64 };
/** Lijevi rub svakog prozora; kroz one prozirne vide se Mate, Angus i Agnes. */
const PROZORI_VLAKA = [10, 38, 66, 94, 122, 150, 178, 206];
const PROZIRNI = [66, 122, 150];

const SVIRAC: Izgled = { koza: '#f3b98a', kosa: '#8a3f2b', frizura: 'kratka', pokrivalo: 'beretka', bojaPokrivala: '#33456e', gore: '#33456e', dolje: '#5d5190', pozadina: '#000000' };
const SVIRACI: Izgled[] = [
  SVIRAC,
  { ...SVIRAC, kosa: '#d9d0e0', brada: true, koza: '#efb184' },
  { ...SVIRAC, frizura: 'duga', kosa: '#e0b45a', koza: '#fbcfa4' },
  { ...SVIRAC, kosa: '#33233f', brkovi: true, koza: '#b97a55' },
  { ...SVIRAC, frizura: 'pundja', kosa: '#c2602f', naocale: true },
];

/** Vagon klana: dogovorili su se da će svirati tiho. Kadrovi se njišu u taktu. */
export function nacrtajVlak(p: Platno, kadar: number): void {
  p.r(2, 4, 236, 54, O).r(6, 0, 228, 6, O).r(7, 1, 226, 4, '#5f5b78').r(6, 0, 228, 2, S.snijeg);
  p.r(3, 5, 234, 52, '#7a2f45').r(3, 5, 234, 2, '#a5485c').r(3, 44, 234, 3, '#ffc247').r(3, 50, 234, 7, '#5a2136');
  PROZORI_VLAKA.forEach((x, i) => {
    p.r(x - 2, 15, 26, 24, O).r(x - 1, 16, 24, 22, '#ffe9a8');
    if (PROZIRNI.includes(x)) {
      p.izbrisi(x, 17, 22, 20);
      return;
    }
    p.r(x, 17, 22, 20, '#4a3350').r(x, 17, 22, 4, '#6a4a68');
    const dy = (i + kadar) % 2;
    p.isjeceno(x, 17, 22, 20, (q) => {
      q.pomaknuto(x + 1, 19 + dy, (l) => nacrtajOsobu(l, SVIRACI[i % 5]!, 0));
      // Mijeh pod rukom i tri svirale preko ramena
      for (const s of [0, 3, 6]) q.linija(x + 6 - s, 30 + dy, x + 2 - s, 17 + dy, '#2a1a38');
      q.krug(x + 14, 34 + dy, 5, O).krug(x + 14, 34 + dy, 4, i % 2 ? '#1f7a55' : '#b52f33').linija(x + 14, 30 + dy, x + 12, 27 + dy, BIJELA);
    });
  });
  p.okvir(80, 45, 80, 13, OSNOVNE.plocaTamna, O).tekst('Tihi vagon', 97, 45, '#ffc247');
  p.r(0, 48, 3, 5, O).r(237, 48, 3, 5, O);
  for (const x of [26, 48, 192, 214]) p.krug(x, 57, 6, O).krug(x, 57, 4, '#8794ad').krug(x, 57, 1, O);
  p.r(20, 55, 34, 2, O).r(186, 55, 34, 2, O);
}

/** Pruga u snijegu, za noćnu vožnju. */
export function nacrtajPrugu(p: Platno): void {
  const rnd = sijac(441);
  for (let x = 0; x < KRUG; x += 6) p.krug(x, 146, 4, S.snijegSjena);
  p.r(0, 145, KRUG, 35, S.snijeg).r(0, 156, KRUG, 18, S.snijegSjena);
  for (let i = 0; i < 160; i++) p.r(rnd() * (KRUG - 4), 157 + rnd() * 16, 2 + rnd() * 3, 1, rnd() < 0.5 ? S.kamen : S.kamenTamni);
  for (let x = 0; x < KRUG; x += 12) p.r(x, 164, 6, 9, O).r(x + 1, 165, 4, 7, '#6b4433');
  p.r(0, 168, KRUG, 3, O).r(0, 168, KRUG, 1, '#c9d1e4');
  for (let x = 40; x < KRUG; x += 120) p.r(x, 96, 3, 50, O).r(x + 1, 97, 1, 48, '#7d5238').r(x - 6, 100, 15, 2, O).r(x - 5, 98, 2, 2, BIJELA).r(x + 6, 98, 2, 2, BIJELA);
  for (let x = 0; x < KRUG; x++) p.r(x, 100 + Math.round(6 * Math.abs(Math.sin(((x - 41) / 120) * Math.PI))), 1, 1, O);
}

/* ---------- Mini igra "Kilt na vjetru" ---------- */

export const USPON = { sirina: 1400, visina: 404, pocetak: 60 };
/** Visina ulice na zadanom mjestu; ide se samo gore. */
export const tloUspona = (x: number) => Math.round(372 - x * 0.16);

const NIZ: [number, 'tamna' | 'svijetla'][] = [[8, 'svijetla'], [92, 'tamna'], [164, 'svijetla'], [300, 'tamna'], [372, 'tamna'], [470, 'svijetla'], [600, 'tamna'], [672, 'svijetla'], [744, 'tamna'], [880, 'svijetla'], [952, 'tamna'], [1060, 'svijetla']];
/** Prozori koji svijetle; ne zatamnjuju se s ostatkom ulice. */
export function nacrtajSvjetlaUspona(p: Platno): void {
  for (const [x] of NIZ) p.pomaknuto(x, tloUspona(x + 70) - 100, nacrtajSvjetlaKamenice);
  const [x, dno] = [1206, tloUspona(1290) + 6];
  for (const px of [12, 48, 84]) {
    for (const [dx, y] of [[3, dno - 33], [15, dno - 33], [3, dno - 21], [15, dno - 21]] as const) {
      // Pločnik se penje pokraj zgrade, pa desni prozori završe više.
      const visina = Math.min(y < dno - 30 ? 11 : 18, tloUspona(x + px + dx + 11) - 3 - y);
      if (visina > 0) p.r(x + px + dx, y, 11, visina, '#ffe58acc');
    }
  }
  p.krug(x + 70, dno - 72, 14, '#ffd76a26').tekst('Kolodvor', x + 49, dno - 59, '#fff6c9');
}

/** Cijela strma ulica, od krojačnice do kolodvora. */
export function nacrtajUspon(p: Platno): void {
  const rnd = sijac(451);
  const { sirina, visina } = USPON;
  // Kuće stoje stepenasto, a između njih se vidi dvorac
  for (const [x, vrsta] of NIZ) {
    const dno = tloUspona(x + 70) + 4;
    p.pomaknuto(x, dno - 104, (q) => nacrtajKamenicu(q, vrsta === 'svijetla'));
    // Podzid, jer je ulica ispod kuće niža
    kamenje(p, x, dno, 70, 14, [E.kamenTamni, E.kamen, '#524a64'], x);
  }
  kolodvor(p, 1206, tloUspona(1290) + 6);
  for (let x = 0; x < sirina; x++) {
    const y = tloUspona(x);
    p.r(x, y - 2, 1, 1, O).r(x, y - 1, 1, 9, x % 18 === 0 ? '#9fa8c8' : '#c3cbe2').r(x, y - 1, 1, 2, S.snijeg).r(x, y + 7, 1, 2, S.snijeg).r(x, y + 9, 1, 1, O).r(x, y + 10, 1, visina - y, E.kocka);
    for (let k = y + 14; k < visina; k += 6) p.r(x, k, 1, 1, E.kockaTamna);
    if (x % 10 === 0) for (let k = y + 11, red = 0; k < Math.min(visina, y + 50); k += 6, red++) p.r(x + (red % 2) * 5, k, 1, 3, E.kockaTamna);
  }
  // Led na pločniku
  for (let i = 0; i < 40; i++) {
    const x = 20 + rnd() * (sirina - 60);
    const w = 8 + rnd() * 16;
    for (let k = 0; k < w; k++) p.r(x + k, tloUspona(x + k) + 2, 1, 2, E.led);
  }
}

/** Noćni kolodvor na vrhu ulice; svi koji ovdje čekaju vide sve što vjetar podigne. */
function kolodvor(p: Platno, x: number, dno: number): void {
  p.poligon([[x, dno - 62], [x + 70, dno - 92], [x + 140, dno - 62]], () => O).poligon([[x + 4, dno - 62], [x + 70, dno - 89], [x + 136, dno - 62]], (_px, py) => (py < dno - 82 ? S.snijeg : E.kamen));
  p.r(x + 4, dno - 62, 132, 66, O);
  kamenje(p, x + 5, dno - 61, 130, 64, [E.kamen, E.kamenSvijetli, E.kamenTamni], 452);
  p.krug(x + 70, dno - 72, 9, O).krug(x + 70, dno - 72, 8, '#ffc247').krug(x + 70, dno - 72, 6, BIJELA).r(x + 70, dno - 76, 1, 5, O).r(x + 70, dno - 72, 3, 1, O);
  p.okvir(x + 34, dno - 59, 72, 13, OSNOVNE.ploca, O).tekst('Kolodvor', x + 49, dno - 59, '#ffc247');
  for (const px of [12, 48, 84]) p.krug(x + px + 14, dno - 28, 14, O).r(x + px, dno - 28, 29, 32, O).krug(x + px + 14, dno - 28, 12, '#ffe58a').r(x + px + 2, dno - 28, 25, 32, '#ffe58a').r(x + px + 14, dno - 40, 1, 44, O).r(x + px + 2, dno - 22, 25, 1, O);
}

const KADAR_DRZI = 6;
export const KADAR_KILT_DIGNUT = 7;
/** Sprite je širi od Mate, da dignuti kilt ima kamo. */
export const MATE_KILT = { sirina: 28, visina: 24, kadrova: 9 };

/** Mate u kiltu: 0-1 stoji, 2-5 hoda, 6 drži kilt, 7-8 vjetar je pobijedio. */
export function nacrtajMatuUKiltu(p: Platno, kadar: number): void {
  const stil = STILOVI.obicna!;
  const gace = { bijela: BIJELA, crvena: '#d8432f' };
  const dignut = kadar >= KADAR_KILT_DIGNUT;
  // Ispod kilta su mamine duge gaće na kockice, a inače se vide samo dokoljenice.
  const uzorak = (x: number, y: number, znak: string) =>
    y >= 17 && 'jJ'.includes(znak) ? (dignut ? ((x + y) % 2 ? '8' : '9') : '7') : stil.uzorak!(x, y, znak);
  const boje = { ...stil.boje, 7: '#f0e4cc', 8: gace.bijela, 9: gace.crvena };
  p.pomaknuto(6, 0, (q) => {
    if (!dignut) {
      nacrtajMatu(q, kadar === KADAR_DRZI ? 0 : kadar, { boje, uzorak });
      const siri = kadar >= 2 && kadar <= 5 ? 1 : 0;
      q.trapez(4, 9, 3 - siri, 11 + siri * 2, 16, 6, O);
      tartan(q, 5, 7, 4 - siri, 9 + siri * 2, 16, 5);
      if (kadar === KADAR_DRZI) q.r(5, 15, 2, 4, O).r(5, 17, 2, 2, '#f6bf8f').r(12, 14, 2, 5, O).r(12, 17, 2, 2, '#f6bf8f');
      return;
    }
    nacrtajMatu(q, 10, { boje, uzorak });
    const mase = kadar - KADAR_KILT_DIGNUT;
    q.trapez(-3, 21, 3, 9, 9 + mase, 8 - mase, O);
    tartan(q, -2, 19, 4, 7, 10 + mase, 6 - mase);
    // Lice u boji kilta
    q.r(9, 8, 1, 1, '#f08a7a').r(12, 8, 1, 1, '#f08a7a');
  });
}

/* ---------- Sitni posao: češljanje krave ---------- */

export const VELIKA_KRAVA = { sirina: 236, visina: 134 };

/** Krava izbliza. Ispod šiški možda ima oči; Mate će to prvi saznati. */
export function nacrtajVelikuKravu(p: Platno, kadar: number): void {
  const [d, s, t] = ['#c9682f', '#ec9750', '#8f4430'];
  const rnd = sijac(461);
  for (const x of [86, 112, 178, 204]) p.r(x, 100, 16, 33, O).r(x + 1, 100, 14, 26, t).r(x + 1, 126, 14, 6, '#4a3350');
  const tijelo = [[96, 62, 38], [130, 58, 42], [168, 58, 42], [198, 64, 34]] as const;
  for (const [x, y, r] of tijelo) p.krug(x, y, r, O);
  for (const [x, y, r] of tijelo) p.krug(x, y, r - 1, d);
  for (let i = 0; i < 900; i++) {
    const x = 62 + rnd() * 166;
    const y = 22 + rnd() * 72;
    if (tijelo.some(([a, b, r]) => (x - a) ** 2 + (y + 6 - b) ** 2 < (r - 7) ** 2)) p.r(x, y, 1, 5 + rnd() * 7, rnd() < 0.5 ? s : t);
  }
  for (let x = 66; x < 226; x += 4) p.r(x, 92 + ((x * 7) % 5), 3, 9 + ((x * 3) % 7), (x >> 2) % 3 === 0 ? t : d);
  // Rogovi, uši i glava
  for (const [x1, x2, x3] of [[18, 4, 2], [74, 90, 93]] as const) {
    for (let i = 0; i < 6; i++) p.linija(x1, 38 + i, x2, 24 + i, i === 0 || i === 5 ? O : BIJELA).linija(x2, 24 + i, x3, 6 + i, i === 0 || i === 5 ? O : BIJELA);
    p.r(Math.min(x2, x3) - 1, 6, 5, 2, O);
  }
  p.r(2, 48, 18, 12, O).r(3, 49, 16, 10, d).r(74, 48, 18, 12, O).r(75, 49, 16, 10, d);
  p.krug(46, 56, 30, O).krug(46, 56, 29, d).r(26, 74, 41, 32, O).r(24, 80, 45, 22, O).r(27, 75, 39, 30, '#f0c0a0').r(25, 81, 43, 20, '#f0c0a0');
  p.r(33, 84, 6, 7, O).r(54, 84, 6, 7, O).r(kadar ? 34 : 38, 97, kadar ? 24 : 16, 2, O);
  if (kadar) for (const x of [28, 52]) p.r(x, 56, 12, 11, O).r(x + 1, 57, 10, 9, BIJELA).r(x + 5, 59, 5, 6, O).r(x + 5, 59, 2, 2, BIJELA);
  for (let x = 20; x < 73; x += 3) {
    const duljina = kadar ? 12 + ((x * 5) % 6) : 34 + ((x * 5) % 11);
    p.r(x, 30 + Math.abs(46 - x) / 4, 3, duljina, (x >> 1) % 3 === 0 ? s : (x >> 1) % 3 === 1 ? d : t);
  }
  if (kadar) p.r(38, 24, 16, 6, O).r(39, 25, 6, 4, '#d8342f').r(47, 25, 6, 4, '#d8342f').r(45, 25, 2, 4, '#ffc247');
}

/** Čupa: 0 zapetljana, 1 počešljana i sjajna. */
export function nacrtajCupu(p: Platno, kadar: number): void {
  if (kadar) {
    for (let x = 2; x < 20; x += 3) p.r(x, 3, 2, 16, x % 2 ? '#ffb870' : '#ec9750');
    p.r(3, 6, 6, 1, '#ffe0b0').r(10, 8, 7, 1, '#ffe0b0').r(15, 4, 1, 3, BIJELA).r(14, 5, 3, 1, BIJELA);
    return;
  }
  for (const [x, y, r] of [[7, 8, 6], [14, 9, 6], [10, 14, 6]] as const) p.krug(x, y, r, O);
  for (const [x, y, r] of [[7, 8, 5], [14, 9, 5], [10, 14, 5]] as const) p.krug(x, y, r, '#8f4430').krug(x, y, r - 2, '#c9682f').krug(x + 1, y, r - 4, '#8f4430');
  p.linija(2, 3, 18, 18, '#6b3328').linija(18, 4, 4, 18, '#6b3328').r(14, 5, 3, 2, S.bor).r(5, 14, 2, 2, S.snijeg);
}

export function nacrtajCesalj(p: Platno): void {
  p.r(0, 0, 34, 7, O).r(1, 1, 32, 5, '#ffc247').r(1, 1, 32, 1, '#fff6c9');
  for (let x = 2; x < 32; x += 4) p.r(x, 6, 3, 9, O).r(x + 1, 6, 1, 8, '#ffe27a');
}

/* ---------- Suvenir ---------- */

export function nacrtajKomadicTartana(p: Platno): void {
  p.r(0, 0, 32, 32, '#a9a0d4').r(0, 25, 32, 7, '#7a6bb0').krug(16, 14, 12, '#d4cdf0');
  p.poligon([[5, 7], [25, 4], [28, 24], [8, 27]], () => O);
  p.isjeceno(6, 6, 21, 20, (q) => tartan(q, 6, 20, 8, 19, 6, 20));
  for (let i = 0; i < 9; i++) p.r(8 + i * 2, 25 - (i >> 2), 1, 3, i % 2 ? '#ffc247' : TARTAN.osnovna);
  p.r(22, 3, 5, 5, O).r(23, 4, 3, 3, '#d9cfe0').linija(24, 8, 18, 14, '#d9cfe0');
}
