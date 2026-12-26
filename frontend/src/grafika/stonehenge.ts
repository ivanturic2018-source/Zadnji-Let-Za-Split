import { nacrtajOsobu, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
const BIJELA = '#fffaf0';
/** Ravnica 2500. prije Krista: noć, krijesovi i kamen koji još miriše na klesanje. */
const K = {
  kamen: '#8f8ba6',
  kamenSvijetli: '#bdb8cc',
  kamenTamni: '#67637f',
  topao: '#d9b08c',
  trava: '#3f6a5c',
  travaSvijetla: '#5d8f70',
  travaTamna: '#2c4d4c',
  kreda: '#b9b2a8',
  kredaTamna: '#8f8a90',
  drvo: '#8a5a3c',
  drvoSvijetlo: '#c08a56',
  drvoTamno: '#5c3a30',
  vatra: '#ff9a3c',
  zar: '#ffd76a',
  plamen: '#e8563a',
  oker: '#c9784a',
  okerTamni: '#a0553a',
  spilja: '#5a3a3c',
};

/* ---------- Pozadina ---------- */

/** Duge ravne grbine i humci u daljini; na jednom netko maše bakljom bez razloga. */
export function nacrtajDaleko(p: Platno, sirina: number): void {
  const rnd = sijac(1101);
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(100 + 5 * Math.sin(x / 63) + 2 * Math.sin(x / 21));
    p.r(x, y, 1, 180 - y, '#3b3a78').r(x, y, 1, 1, '#5a57a0');
  }
  for (const x of [40, 180, 330, 440]) p.krug(x, 106, 14, '#34336c').r(x - 16, 106, 33, 20, '#34336c');
  for (let i = 0; i < 9; i++) p.r(20 + rnd() * (sirina - 40), 104 + rnd() * 6, 1, 1, K.vatra);
  p.r(184, 88, 1, 5, '#2a2858').r(183, 86, 3, 3, K.zar);
}

/** Jedanaest ljudi vuče kamen, a dvanaesti pokazuje kamo. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(1102);
  for (let x = 0; x < sirina; x++) {
    const y = Math.round(119 + 4 * Math.sin(x / 48 + 2) + 2 * Math.sin(x / 13));
    p.r(x, y, 1, 180 - y, K.travaTamna).r(x, y, 1, 2, K.trava);
  }
  for (let i = 0; i < sirina / 5; i++) p.r(rnd() * sirina, 125 + rnd() * 20, 2, 1, rnd() < 0.5 ? K.trava : '#244242');
  const covjek = (x: number, y: number, nagnut: boolean) => p.r(x, y - 9, 3, 3, '#1c2a3a').r(x - (nagnut ? 2 : 0), y - 6, 4, 4, '#1c2a3a').r(x - 2, y - 2, 2, 3, '#1c2a3a').r(x + 2, y - 2, 2, 3, '#1c2a3a');
  for (const x0 of [90, 470]) {
    p.r(x0, 112, 34, 15, O).r(x0 + 1, 113, 32, 13, K.kamenTamni).r(x0 + 1, 113, 32, 2, K.kamen);
    for (let k = 0; k < 6; k++) p.krug(x0 + 3 + k * 6, 129, 2, K.drvoTamno);
    p.linija(x0 + 34, 119, x0 + 104, 121, '#1c2a3a');
    for (let k = 0; k < 6; k++) covjek(x0 + 46 + k * 11, 127, true);
    covjek(x0 + 128, 125, false);
    p.linija(x0 + 131, 118, x0 + 138, 113, '#1c2a3a');
  }
  // Sela s krijesovima
  for (const x of [270, 660, 700]) p.poligon([[x, 126], [x + 13, 110], [x + 26, 126]], () => '#1f3340').r(x + 11, 119, 5, 7, K.vatra).r(x + 12, 121, 3, 5, K.zar);
}

export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(1103);
  p.r(0, 138, sirina, 42, K.trava).r(0, 138, sirina, 1, K.travaSvijetla);
  for (let i = 0; i < sirina; i++) p.r(rnd() * sirina, 140 + rnd() * 39, 1 + rnd() * 2, 1 + rnd() * 2, rnd() < 0.5 ? K.travaTamna : K.travaSvijetla);
  // Staza od utabane krede
  for (let x = 0; x < sirina; x++) {
    const gore = Math.round(148 + Math.sin(x / 23));
    const dolje = Math.round(159 + Math.sin(x / 17 + 1));
    p.r(x, gore, 1, dolje - gore, K.kreda).r(x, dolje, 1, 1, K.kredaTamna);
  }
  for (let i = 0; i < sirina / 4; i++) p.r(rnd() * sirina, 150 + rnd() * 8, 2 + rnd() * 3, 1, rnd() < 0.7 ? K.kredaTamna : '#d3ccc0');
  // Tragovi guma: prvi u povijesti
  for (const y of [151, 156]) for (let x = 0; x < 110; x += 6) p.r(x, y, 4, 1, '#6e6876');
}

/* ---------- Predmeti ---------- */

function kamen(p: Platno, x: number, y: number, w: number, h: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  p.r(x + 1, y, w - 2, h, O).r(x, y + 2, w, h - 2, O).r(x + 2, y + 1, w - 4, h - 2, K.kamen).r(x + 1, y + 3, w - 2, h - 4, K.kamen);
  p.r(x + 1, y + 3, Math.max(2, w * 0.22), h - 4, K.topao).r(x + 2, y + 1, w - 4, 2, K.kamenSvijetli).r(x + w - Math.max(3, w * 0.25), y + 3, Math.max(2, w * 0.25) - 1, h - 4, K.kamenTamni);
  for (let i = 0; i < (w * h) / 38; i++) p.r(x + 2 + rnd() * (w - 5), y + 4 + rnd() * (h - 7), 1 + rnd() * 2, 1, rnd() < 0.6 ? K.kamenTamni : K.kamenSvijetli);
}

/** Uspravni kamen; Mate se na njega nasloni samo jednom. */
export const STUP = { sirina: 20, visina: 60 };
export const nacrtajStup = (p: Platno): void => kamen(p, 0, 0, 20, 60, 1111);
/** Vodoravni kamen koji drži dva uspravna, kad se drže. */
export const nacrtajNadvoj = (p: Platno): void => kamen(p, 0, 0, 112, 14, 1112);

/** Stražnji dio kruga i skela; sprijeda fale tri kamena. */
export function nacrtajKrug(p: Platno): void {
  const trilit = (x: number, y: number, w: number, h: number, s: number) => {
    kamen(p, x + 3, y + 10, 12, h - 10, s);
    kamen(p, x + w - 15, y + 10, 12, h - 10, s + 1);
    kamen(p, x, y, w, 12, s + 2);
  };
  trilit(4, 34, 46, 58, 1121);
  trilit(66, 26, 50, 66, 1124);
  trilit(152, 34, 46, 58, 1127);
  // Skela: drvo, uže i vjera
  for (const x of [118, 148]) p.r(x, 6, 4, 90, O).r(x + 1, 7, 2, 88, K.drvo).r(x + 1, 7, 1, 88, K.drvoSvijetlo);
  for (const y of [22, 48, 74]) p.r(112, y, 46, 4, O).r(113, y + 1, 44, 2, K.drvoSvijetlo);
  p.linija(120, 74, 150, 50, K.drvoTamno).linija(120, 48, 150, 24, K.drvoTamno);
  for (let y = 26; y < 96; y += 7) p.r(134, y, 8, 1, K.drvoSvijetlo);
  p.r(133, 24, 1, 72, K.drvo).r(142, 24, 1, 72, K.drvo);
  // Koloturnik s kamenom koji visi od prošlog petka
  p.r(135, 0, 2, 8, O).r(122, 5, 24, 3, O).r(123, 6, 22, 1, K.drvoSvijetlo).linija(126, 8, 126, 14, '#f3dba8');
  p.r(121, 14, 11, 8, O).r(122, 15, 9, 6, K.kamen).r(122, 15, 9, 1, K.kamenSvijetli);
}

/** Kolci i uže ondje gdje bi trebao stajati kamen. */
export function nacrtajRupu(p: Platno): void {
  p.r(3, 9, 20, 5, O).r(4, 10, 18, 3, '#2a2f3c');
  for (const x of [0, 23]) p.r(x, 1, 3, 11, O).r(x + 1, 2, 1, 9, K.drvoSvijetlo);
  p.r(2, 4, 22, 1, '#f3dba8').r(11, 5, 5, 4, '#f3dba8').r(12, 6, 3, 1, K.plamen);
}

export function nacrtajKrijes(p: Platno, kadar: number): void {
  p.krug(16, 24, 15, '#ff9a3c1c').krug(16, 24, 10, '#ffd76a24');
  p.linija(6, 33, 24, 28, O).linija(7, 34, 25, 29, K.drvo).linija(26, 33, 8, 28, O).linija(25, 34, 8, 29, K.drvoSvijetlo);
  const h = [20, 16, 22][kadar]!;
  const nagib = [0, 2, -2][kadar]!;
  p.poligon([[8, 31], [16 + nagib, 31 - h], [24, 31]], () => K.plamen).poligon([[10, 31], [15 + nagib, 34 - h], [22, 31]], () => K.vatra).poligon([[13, 31], [16 - nagib, 39 - h], [20, 31]], () => K.zar);
  p.r(12 + nagib, 9 - kadar, 1, 1, K.zar).r(20 - nagib, 6 + kadar, 1, 1, K.vatra);
  for (const x of [4, 12, 20, 27]) p.krug(x, 34, 2, O).krug(x, 34, 1, K.kamen);
}

/** Baraka na gradilištu. Privremena, dakle najtrajnija građevina na ravnici. */
export function nacrtajBaraku(p: Platno): void {
  p.r(8, 32, 72, 28, O).r(9, 33, 70, 26, '#7d6a58');
  for (let x = 12; x < 78; x += 6) p.r(x, 33, 1, 26, '#64503f');
  p.poligon([[0, 36], [44, 0], [88, 36]], () => O).poligon([[4, 35], [44, 3], [84, 35]], (x, y) => ((x + y * 2) % 7 < 3 ? '#a08a4c' : '#c2a75e')).r(32, 38, 20, 22, O).r(34, 40, 16, 20, '#2a2030');
  // Kreda na daski: zadnji dan je uvijek petak
  p.r(56, 40, 22, 14, O).r(57, 41, 20, 12, '#3a3240');
  for (let i = 0; i < 4; i++) p.r(59 + i * 3, 43, 1, 7, BIJELA);
  p.linija(58, 49, 70, 44, BIJELA).r(73, 43, 1, 5, K.zar).r(73, 50, 1, 1, K.zar);
}

/** Blok na valjcima. Ako ga pustiš, ode do Loch Nessa. */
export function nacrtajValjke(p: Platno): void {
  kamen(p, 8, 2, 58, 24, 1131);
  for (const x of [22, 50]) p.r(x, 1, 2, 26, '#f3dba8').r(x + 2, 1, 1, 26, '#b8945c');
  for (let x = 6; x < 74; x += 13) p.krug(x, 31, 5, O).krug(x, 31, 4, K.drvo).krug(x, 31, 2, K.drvoSvijetlo);
}

/** Oltar od plosnatog kamena. Netko ga je odmah prepoznao kao Jozin. */
export function nacrtajOltar(p: Platno): void {
  kamen(p, 0, 4, 44, 9, 1141);
  kamen(p, 5, 12, 10, 12, 1142);
  kamen(p, 29, 12, 10, 12, 1143);
  for (const x of [2, 10, 32, 40]) p.krug(x, 4, 2, '#5d8f4c').r(x, 2, 1, 2, '#93cc5c');
}

export const GRADITELJI: Izgled[] = [
  { koza: '#c98a62', kosa: '#3a2430', frizura: 'duga', brada: true, gore: '#7a5238', dolje: '#5c3a30', pozadina: '#000000' },
  { koza: '#f3b98a', kosa: '#c2602f', frizura: 'pundja', gore: '#8a7a4c', dolje: '#8a7a4c', suknja: true, pozadina: '#000000' },
  { koza: '#8a5a44', kosa: '#2f2438', frizura: 'kratka', brkovi: true, gore: '#6a7a5a', dolje: '#4a3d2e', pozadina: '#000000' },
];

/** Pauza: jedanaest ljudi, jedan kotao i nijedan pogled prema kamenju. */
export function nacrtajPauzu(p: Platno): void {
  p.r(2, 34, 104, 5, O).r(3, 35, 102, 3, K.drvo).r(3, 35, 102, 1, K.drvoSvijetlo);
  for (let i = 0; i < 5; i++) if (i !== 2) p.isjeceno(6 + i * 20, 12, 16, 22, (q) => q.pomaknuto(6 + i * 20, 14, (s) => nacrtajOsobu(s, GRADITELJI[i % 3]!, i === 3 ? 1 : 0)));
  for (const x of [15, 35, 75, 95]) p.r(x, 28, 5, 4, O).r(x + 1, 29, 3, 2, '#c98a5a');
  p.linija(44, 38, 54, 12, O).linija(64, 38, 54, 12, O).linija(45, 38, 54, 14, K.drvoSvijetlo).linija(63, 38, 54, 14, K.drvoSvijetlo).r(54, 14, 1, 8, O).krug(54, 26, 7, O).krug(54, 26, 6, '#4a4660').r(48, 21, 13, 2, '#c98a3f').r(50, 35, 9, 4, K.vatra).r(52, 33, 5, 4, K.zar);
}

/** Nacrt u kamenu: naručen je kvadrat. */
export function nacrtajNacrt(p: Platno): void {
  p.r(6, 26, 4, 12, O).r(24, 26, 4, 12, O);
  kamen(p, 0, 0, 34, 28, 1151);
  p.r(8, 7, 14, 1, BIJELA).r(8, 20, 14, 1, BIJELA).r(8, 7, 1, 14, BIJELA).r(21, 7, 1, 14, BIJELA);
  p.linija(6, 5, 24, 22, K.plamen).linija(24, 5, 6, 22, K.plamen);
  for (let k = 0; k < 12; k++) p.r(Math.round(27 + 3 * Math.cos((k * Math.PI) / 6)), Math.round(13 + 3 * Math.sin((k * Math.PI) / 6)), 1, 1, K.zar);
}

/** Špiljski crteži oko ekrana. Netko je nacrtao i ono što još nije vidio. */
export function nacrtajOkvir(p: Platno): void {
  const [w, h] = [320, 165];
  const rnd = sijac(1161);
  for (let x = 0; x < w; x++) {
    const a = Math.round(8 + 2 * Math.sin(x / 9) + rnd());
    p.r(x, 0, 1, a, K.spilja).r(x, a, 1, 1, O).r(x, h - a, 1, a, K.spilja).r(x, h - a - 1, 1, 1, O);
  }
  for (let y = 0; y < h; y++) {
    const a = Math.round(9 + 2 * Math.sin(y / 8 + 1) + rnd());
    p.r(0, y, a, 1, K.spilja).r(a, y, 1, 1, O).r(w - a, y, a, 1, K.spilja).r(w - a - 1, y, 1, 1, O);
  }
  for (let i = 0; i < 160; i++) {
    const gore = rnd() < 0.5;
    p.r(rnd() * w, gore ? rnd() * 7 : h - 7 + rnd() * 6, 2, 1, rnd() < 0.5 ? '#6d484a' : '#4a2e34');
  }
  const c = K.oker;
  const jelen = (x: number, y: number) => p.r(x, y + 2, 7, 2, c).r(x, y + 4, 1, 2, c).r(x + 5, y + 4, 1, 2, c).r(x + 7, y, 2, 2, c).r(x + 8, y - 1, 1, 1, c).r(x + 6, y - 1, 1, 1, c);
  const covjek = (x: number, y: number) => p.r(x, y, 1, 1, c).r(x - 1, y + 1, 3, 1, c).r(x, y + 2, 1, 1, c).r(x - 1, y + 3, 1, 2, c).r(x + 1, y + 3, 1, 2, c);
  const ruka = (x: number, y: number) => p.r(x, y + 2, 4, 3, c).r(x, y, 1, 2, c).r(x + 2, y, 1, 2, c).r(x + 3, y + 1, 2, 1, c);
  const gore = 1;
  const dolje = h - 7;
  for (const x of [24, 96, 232]) jelen(x, gore + 1);
  for (const x of [50, 56, 62, 140, 260, 266]) covjek(x, gore + 1);
  p.r(68, gore + 2, 9, 4, c);
  for (const x of [118, 186, 290]) ruka(x, gore + 1);
  // Bus, kulen i mali avion: predviđanja su bila točna
  p.r(158, gore + 1, 13, 4, c).r(160, gore + 2, 2, 1, K.spilja).r(164, gore + 2, 2, 1, K.spilja).r(168, gore + 2, 2, 1, K.spilja).r(160, gore + 5, 2, 1, c).r(167, gore + 5, 2, 1, c);
  p.r(210, gore + 2, 9, 3, K.plamen).r(209, gore + 3, 11, 1, K.plamen).r(212, gore + 5, 2, 2, K.zar);
  for (const x of [30, 170, 280]) jelen(x, dolje);
  for (const x of [70, 76, 82, 210, 246]) covjek(x, dolje);
  p.r(88, dolje + 1, 9, 4, c);
  for (const x of [112, 230]) ruka(x, dolje);
  p.r(134, dolje + 2, 12, 2, c).r(138, dolje, 3, 5, c).r(133, dolje, 2, 3, c);
  for (const [x, y] of [[2, 40], [2, 96], [312, 60], [312, 120]] as const) ruka(x, y);
  for (const [x, y] of [[4, 66], [4, 128], [314, 32], [314, 92]] as const) covjek(x, y);
}

/* ---------- Jozo s krunom ---------- */

export function dodajHrastovuKrunu(p: Platno): void {
  p.r(8, 0, 7, 3, O).r(9, 0, 1, 2, '#5d8f4c').r(10, 1, 1, 1, '#93cc5c').r(11, 0, 1, 2, '#5d8f4c').r(12, 1, 1, 1, '#93cc5c').r(13, 0, 1, 2, '#5d8f4c').r(10, 0, 1, 1, '#c98a3f');
}

export function dodajHrastPortretu(p: Platno): void {
  p.r(6, 5, 21, 6, O);
  for (let i = 0; i < 7; i++) p.krug(8 + i * 3, 6 - (i % 2) * 2, 2, O).krug(8 + i * 3, 6 - (i % 2) * 2, 1, i % 2 ? '#93cc5c' : '#5d8f4c');
  p.r(7, 7, 19, 3, '#5d8f4c').r(7, 7, 19, 1, '#93cc5c');
  for (const x of [11, 17, 22]) p.r(x, 8, 2, 3, '#c98a3f').r(x, 8, 2, 1, '#7a4a2c');
}

/* ---------- Putokaz u magli i kamen u Swindonu ---------- */

export function nacrtajPutokaz(p: Platno): void {
  for (const x of [18, 78]) p.r(x, 24, 6, 44, O).r(x + 1, 24, 4, 43, K.drvo).r(x + 1, 24, 1, 43, K.drvoSvijetlo);
  p.poligon([[0, 4], [92, 0], [104, 16], [94, 34], [2, 32]], () => O).poligon([[2, 6], [91, 2], [101, 16], [92, 32], [4, 30]], (_x, y) => (y % 9 === 0 ? K.drvoTamno : K.drvoSvijetlo));
  p.tekst('STONEHENGE,', 12, 3, O).tekst('U IZGRADNJI', 14, 16, '#a92c33');
  // Boja je još mokra
  p.r(20, 29, 1, 4, '#a92c33').r(43, 30, 1, 6, '#a92c33').r(66, 29, 1, 3, '#a92c33');
}

/** Pramenovi magle, slažu se u krug. */
export function nacrtajMaglu(p: Platno): void {
  const rnd = sijac(1171);
  for (let i = 0; i < 34; i++) {
    const [x, y, w] = [rnd() * 640, 20 + rnd() * 90, 60 + rnd() * 120];
    for (const dx of [0, -640]) p.r(x + dx, y, w, 4, '#e6ecf62e').r(x + dx + 10, y - 3, w - 26, 3, '#e6ecf62e').r(x + dx + 14, y + 4, w - 20, 3, '#e6ecf62e');
  }
}

/** Kamen usred kružnog toka: 0 kamen kao kamen, 1 topao, 2 bruji. */
export function nacrtajKamenOtoka(p: Platno, kadar: number): void {
  if (kadar === 2) p.krug(11, 14, 11, '#8fe0ff30');
  p.poligon([[2, 30], [4, 6], [9, 1], [16, 3], [20, 30]], () => O).poligon([[4, 29], [6, 7], [10, 3], [15, 4], [18, 29]], (x) => (x < 8 ? '#cfcad6' : x > 14 ? '#7d7990' : '#a7a3b5'));
  const c = ['#7d7990', '#ffb36a', '#8fe0ff'][kadar]!;
  p.r(8, 10, 6, 1, c).r(14, 11, 1, 5, c).r(8, 16, 6, 1, c).r(7, 12, 1, 4, c).r(9, 12, 3, 1, c).r(12, 13, 1, 2, c).r(9, 14, 2, 1, c);
  if (kadar) p.r(4, 30, 15, 1, c);
}

/* ---------- Mini igra "Blokovi" ---------- */

/** Podloga: utabana trava pod mjesečinom. */
export function nacrtajPolje(p: Platno): void {
  const rnd = sijac(1181);
  p.r(0, 0, 320, 180, '#3a6256');
  for (let i = 0; i < 900; i++) p.r(rnd() * 320, 12 + rnd() * 168, 1 + rnd() * 2, 1 + rnd() * 2, rnd() < 0.5 ? '#2f5049' : '#4d7c66');
  for (let i = 0; i < 40; i++) p.r(rnd() * 320, 12 + rnd() * 168, 6 + rnd() * 16, 2, '#7f8478');
}

/** Stijena koja je ovdje bila prva, 20x28; donjih 20 piksela je njezino polje. */
export function nacrtajStijenu(p: Platno, kadar: number): void {
  p.r(2, 25, 17, 3, '#1f3a3c');
  if (kadar) p.krug(9, 18, 8, O).krug(9, 18, 7, '#5f7f6a').krug(7, 15, 3, '#86ab86').krug(14, 22, 5, O).krug(14, 22, 4, '#7d7990').r(12, 20, 3, 1, K.kamenSvijetli);
  else p.poligon([[1, 26], [4, 8], [11, 5], [17, 11], [19, 26]], () => O).poligon([[3, 25], [6, 9], [11, 7], [15, 12], [17, 25]], (x) => (x < 8 ? '#a7a3b5' : x > 13 ? '#5a566e' : '#7d7990')).r(8, 14, 4, 1, '#5a566e').r(6, 20, 5, 1, '#5a566e');
}

/** Kamen koji se gura, 20x26; kad sjedne na mjesto, spirala zasvijetli. */
export function nacrtajBlok(p: Platno, kadar: number): void {
  p.r(1, 23, 19, 3, '#1f3a3c').r(1, 1, 18, 24, O).r(0, 3, 20, 20, O).r(2, 2, 16, 11, K.kamenSvijetli).r(1, 4, 18, 8, K.kamenSvijetli).r(1, 13, 18, 10, K.kamen).r(2, 23, 16, 1, K.kamen).r(1, 13, 18, 1, K.kamenTamni).r(16, 14, 3, 9, K.kamenTamni).r(1, 14, 2, 9, K.topao);
  const c = kadar ? K.zar : K.kamenTamni;
  p.r(7, 4, 6, 1, c).r(13, 5, 1, 4, c).r(7, 9, 6, 1, c).r(6, 6, 1, 3, c).r(8, 6, 3, 1, c).r(10, 7, 1, 1, c).r(8, 7, 1, 1, c);
  if (kadar) p.r(4, 17, 11, 1, K.zar).r(6, 19, 7, 1, K.vatra);
}

/** Označeno mjesto; svijetli dok čeka. */
export function nacrtajMjesto(p: Platno, kadar: number): void {
  const c = kadar ? '#ffe9a8' : K.vatra;
  p.r(2, 2, 16, 16, '#2a4a44');
  for (const [x, y] of [[1, 1], [13, 1], [1, 18], [13, 18]] as const) p.r(x, y, 6, 1, c);
  for (const [x, y] of [[1, 1], [18, 1], [1, 13], [18, 13]] as const) p.r(x, y, 1, 6, c);
  p.krug(10, 10, 4, c).krug(10, 10, 3, '#2a4a44').krug(10, 10, 1, c);
}

/* ---------- Suvenir i razglednica u špici ---------- */

/** Kameni žeton: rupa u sredini nije kvar, nego valuta. */
export function nacrtajZeton(p: Platno): void {
  p.r(0, 0, 32, 32, '#7f9a8c').r(0, 25, 32, 7, '#5f7d70').krug(16, 16, 13, O).krug(16, 16, 12, K.kamen).krug(14, 14, 9, K.kamenSvijetli).krug(16, 16, 9, K.kamen).krug(16, 16, 4, O).krug(16, 16, 3, '#7f9a8c');
  for (let k = 0; k < 10; k++) p.r(Math.round(16 + 7 * Math.cos((k * Math.PI) / 5)), Math.round(16 + 7 * Math.sin((k * Math.PI) / 5)), 2, 2, k % 2 ? K.kamenTamni : K.zar);
  p.r(7, 9, 3, 1, '#ffffff').r(6, 10, 1, 3, '#ffffff');
}

export const RAZGLEDNICA = { sirina: 212, visina: 104 };

/** Stonehenge danas: 0 kao nov, 1 moderno. */
export function nacrtajRazglednicu(p: Platno, kadar: number): void {
  p.r(3, 3, 209, 101, '#2a1a3866').okvir(0, 0, 209, 101, BIJELA, O).prijelaz(5, 5, 199, 62, ['#5db4f3', '#83ccf8', '#aee0fa', '#d8f2fb']).r(5, 67, 199, 29, '#6fae62').r(5, 67, 199, 2, '#93cc7c');
  p.r(24, 14, 26, 5, '#ffffff').r(30, 11, 14, 4, '#ffffff').r(150, 20, 34, 5, '#ffffff').r(158, 17, 16, 4, '#ffffff');
  const u = (x: number, y: number, w: number, h: number, i: number) => p.r(x, y, w, h, O).r(x + 1, y + 1, w - 2, h - 2, '#b9b5c4').r(x + 1, y + 1, 2, h - 2, '#dcd8e2').r(x + w - 3, y + 2, 2, h - 3, '#8f8ba0').r(x + 3, y + 4 + (i % 3), w - 6, 1, '#9b97aa');
  if (kadar === 0) {
    // Stražnji luk pa prednji: nijedan ne fali
    for (let i = 0; i < 6; i++) u(48 + i * 20, 40, 8, 30, i);
    p.r(46, 35, 114, 7, O).r(47, 36, 112, 5, '#b9b5c4').r(47, 36, 112, 1, '#dcd8e2');
    for (let i = 0; i < 6; i++) u(32 + i * 27, 38, 11, 44, i);
    p.r(28, 30, 154, 10, O).r(29, 31, 152, 8, '#cfcbd8').r(29, 31, 152, 2, '#efecf3');
    for (let x = 58; x < 180; x += 27) p.r(x, 31, 1, 8, O);
    p.r(192, 40, 1, 4, '#fff6c9').r(190, 42, 5, 1, '#fff6c9').r(20, 34, 1, 4, '#fff6c9').r(18, 36, 5, 1, '#fff6c9');
  } else {
    u(48, 42, 9, 30, 1);
    u(72, 42, 9, 30, 2);
    p.r(45, 36, 40, 8, O).r(46, 37, 38, 6, '#cfcbd8');
    u(150, 40, 11, 42, 0);
    // Tri kamena koja su jednom netko naslonio
    for (const [x, pada] of [[92, 26], [108, 30], [124, 38]] as const) p.poligon([[x, 82], [x + 10, 82], [x + 10 + pada, 56 + (x - 92) / 3], [x + 2 + pada, 51 + (x - 92) / 3]], () => O).poligon([[x + 2, 81], [x + 9, 81], [x + 8 + pada, 57 + (x - 92) / 3], [x + 3 + pada, 53 + (x - 92) / 3]], (_x, y) => (y < 66 ? '#dcd8e2' : '#a7a3b5'));
    u(26, 74, 18, 9, 1);
  }
  // Turist s fotoaparatom, uvijek jedan previše
  p.r(188, 72, 4, 4, '#f0c39a').r(187, 76, 6, 8, '#ff8a5c').r(187, 84, 2, 5, '#3f6cb8').r(191, 84, 2, 5, '#3f6cb8').r(184, 75, 4, 3, O);
}
