import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';
import { KRUG } from './putem';

const O = OSNOVNE.obrub;
/** Dalmacija: svijetli kamen i more. */
const D = { kamen: '#f3e6cc', svijetli: '#fff8e6', sjena: '#d3bf9c', tamni: '#b09a78', more: '#2f8fd0', tamno: '#2274b4', sjaj: '#a8e4f8', skura: '#3f8f6a', cempres: '#2f6a4a', maslina: '#7a9a5a' };
/** Kamen Palače u popodnevnom suncu. */
const Z = { kamen: '#f0d6a0', svijetli: '#fff0c8', sjena: '#d3ae74', tamni: '#a9804f', mrak: '#4a3444' };
const M = { plicak: '#74dcd6', plicakTamni: '#4fc3c8', pjena: '#f2fffb', pijesak: '#f6dfa6', pijesakTamni: '#dcbd80' };
const val = (x: number, puta: number, faza = 0) => Math.sin((x / KRUG) * Math.PI * 2 * puta + faza);

function valovi(p: Platno, sirina: number, od: number, doY: number, sjeme: number): void {
  const rnd = sijac(sjeme);
  for (let i = 0; i < (sirina * (doY - od)) / 60; i++) {
    p.r(rnd() * (sirina - 12), od + rnd() * (doY - od), 3 + rnd() * 9, 1, rnd() < 0.6 ? D.tamno : D.sjaj);
  }
}

/** Pučina s otocima i jedrima; ponavlja se i u vožnji. */
export function nacrtajMore(p: Platno): void {
  for (let x = 0; x < KRUG; x++) {
    const h = Math.max(0, 9 * val(x, 1, 2) + 5 * val(x, 4) - 1);
    if (h > 0) p.r(x, 104 - h, 1, h + 1, '#7fa8c4');
    const blizi = Math.max(0, 8 * val(x, 2, 0.5) + 3 * val(x, 7) - 4);
    if (blizi > 0) p.r(x, 105 - blizi, 1, blizi + 1, '#6f9a8a').r(x, 105, 1, 1, D.svijetli);
  }
  p.r(0, 105, KRUG, 75, D.more).r(0, 105, KRUG, 1, D.sjaj);
  valovi(p, KRUG, 107, 150, 101);
  for (const [x, y, v] of [[90, 112, 1], [250, 109, 0], [400, 116, 1]] as const) {
    p.r(x, y, 14, 3, O).r(x + 1, y, 12, 1, D.svijetli).r(x + 6, y - 14, 1, 14, O);
    p.trapez(x + 8, 1, x + 8, 7, y - 13, 11, '#ffffff').trapez(x + 5, 1, x + 1, 5, y - 11, 9, v ? '#ff8a62' : '#ffffff');
  }
}

function kuca(p: Platno, x: number, dno: number, w: number, h: number, rnd: () => number): void {
  const y = dno - h;
  p.trapez(x + 5, w - 10, x - 1, w + 2, y - 7, 8, O).trapez(x + 6, w - 12, x, w, y - 6, 6, '#e0704a');
  p.okvir(x, y, w, h + 3, rnd() < 0.5 ? D.kamen : D.svijetli, O);
  for (let py = y + 5; py < dno - 5; py += 10) {
    for (let px = x + 5; px < x + w - 6; px += 9) p.okvir(px, py, 5, 6, rnd() < 0.6 ? D.skura : '#6fb9cf', O);
  }
}

export function nacrtajPalmu(p: Platno): void {
  for (let i = 0; i < 52; i++) p.r(23 + Math.round(3 * Math.sin(i / 20)), 22 + i, 6, 1, O).r(24 + Math.round(3 * Math.sin(i / 20)), 22 + i, 4, 1, i % 4 ? '#a07a50' : '#7d5a3a');
  for (const [x, y] of [[2, 22], [0, 10], [14, 2], [36, 2], [50, 10], [48, 22]] as const) {
    p.linija(25, 16, x, y, O).linija(25, 17, x, y + 1, '#4b9a55').linija(25, 18, x, y + 3, '#74b345').linija(25, 19, x + (x < 25 ? 3 : -3), y + 6, '#4b9a55');
  }
  p.krug(26, 18, 3, O).krug(26, 18, 2, '#c9883f');
}

/* ---------- Riva ---------- */

/** Marjan sa zastavom, krovovi grada pa uvala s borovima. */
export function nacrtajSredinu(p: Platno, sirina: number): void {
  const rnd = sijac(201);
  const brdo = (x: number) =>
    Math.round(
      116 - 48 * Math.exp(-(((x - 130) / 105) ** 2)) - 24 * Math.exp(-(((x - 285) / 60) ** 2)) + Math.max(0, x - 400) * 0.6,
    );
  for (let x = 0; x < 442; x++) p.r(x, brdo(x), 1, 180 - brdo(x), '#4f8a52').r(x, brdo(x), 1, 2, '#86b862');
  for (let i = 0; i < 420; i++) {
    const x = Math.round(rnd() * 405);
    const y = Math.round(brdo(x) + 1 + (i / 420) * 46);
    p.krug(x, y, 3, i % 3 ? '#2f6a4a' : '#3a7a50').r(x - 1, y - 2, 2, 1, '#5fa05a');
  }
  p.r(130, 42, 1, 28, O).r(131, 43, 14, 3, '#e8392f').r(131, 46, 14, 3, '#ffffff').r(131, 49, 14, 3, '#27407a');
  for (const [dno, od, doX] of [[122, 190, 400], [139, 160, 430]] as const) {
    for (let x = od; x < doX; x += 27) kuca(p, x + Math.floor(rnd() * 5), dno, 25, 13 + Math.floor(rnd() * 12), rnd);
  }
  // Uvala Bačvice
  const obala = (x: number) => Math.round(136 - 17 * Math.exp(-(((x - 668) / 62) ** 2)));
  for (let x = 540; x < sirina; x++) p.r(x, obala(x), 1, 180 - obala(x), Z.sjena).r(x, obala(x), 1, 2, Z.svijetli);
  for (const x of [622, 640, 662, 684, 704]) {
    const y = obala(x);
    p.r(x, y - 14, 2, 15, '#7d5a43').krug(x + 1, y - 17, 8, O).krug(x + 1, y - 17, 7, '#3f8a52').krug(x - 1, y - 19, 4, '#74b362');
  }
}

/** Gdje Riva prelazi u plažu. */
const RUB_RIVE = 776;

/** Riva iznad mora, a desno plićak i pijesak. */
export function nacrtajTlo(p: Platno, sirina: number): void {
  const rnd = sijac(202);
  // Riva
  p.r(0, 140, RUB_RIVE, 1, O).r(0, 141, RUB_RIVE, 16, Z.kamen).r(0, 141, RUB_RIVE, 1, Z.svijetli);
  for (const [y, pomak] of [[145, 0], [151, 14]] as const) {
    p.r(0, y, RUB_RIVE, 1, Z.sjena);
    for (let x = pomak; x < RUB_RIVE; x += 28) p.r(x, y, 1, 6, Z.sjena);
  }
  p.r(0, 157, RUB_RIVE, 5, Z.sjena).r(0, 157, RUB_RIVE, 1, Z.svijetli).r(0, 162, RUB_RIVE, 1, O);
  p.r(0, 163, RUB_RIVE, 17, D.more).r(0, 163, RUB_RIVE, 1, D.tamno);
  valovi(p, RUB_RIVE, 165, 179, 203);
  for (let x = 60; x < RUB_RIVE; x += 150) p.okvir(x, 154, 9, 6, '#6b5f86', O).r(x + 2, 155, 5, 1, '#a9a0c0');

  // Plaža: plićak iza, pijesak ispod nogu
  p.r(RUB_RIVE, 124, sirina - RUB_RIVE, 29, M.plicak).r(RUB_RIVE, 124, sirina - RUB_RIVE, 2, D.sjaj);
  for (let i = 0; i < 130; i++) {
    p.r(RUB_RIVE + rnd() * (sirina - RUB_RIVE - 14), 127 + rnd() * 20, 4 + rnd() * 9, 1, rnd() < 0.55 ? M.plicakTamni : M.pjena);
  }
  for (let x = RUB_RIVE; x < sirina; x++) {
    const y = Math.round(149 + 1.6 * Math.sin(x / 17));
    p.r(x, y, 1, 180 - y, M.pijesak).r(x, y, 1, 1, M.pjena).r(x, y + 1, 1, 1, M.pijesakTamni);
  }
  for (let i = 0; i < 230; i++) {
    p.r(RUB_RIVE + rnd() * (sirina - RUB_RIVE), 153 + rnd() * 26, 1 + rnd() * 2, 1, rnd() < 0.6 ? M.pijesakTamni : '#fff3cf');
  }
  // Zid na kraju Rive i dvije stube prema plaži
  p.okvir(RUB_RIVE - 10, 120, 12, 22, Z.sjena, O).r(RUB_RIVE - 12, 118, 16, 4, O).r(RUB_RIVE - 11, 119, 14, 2, Z.svijetli);
  p.r(RUB_RIVE, 151, 8, 7, Z.kamen).r(RUB_RIVE + 8, 154, 6, 5, Z.sjena).r(RUB_RIVE, 158, 1, 22, O);
  // Šugaman i sunčobran
  p.r(1040, 162, 34, 9, O).r(1041, 163, 32, 7, '#ff8a62');
  for (let x = 1045; x < 1072; x += 8) p.r(x, 163, 3, 7, '#fffaf0');
}
