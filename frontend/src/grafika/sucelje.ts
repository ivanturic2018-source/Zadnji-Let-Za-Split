import type { Gumb } from '../sustavi/dodir';
import { nacrtajAvion } from './aerodrom';
import { sirinaTeksta } from './font';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;

export const TRAKA = { sirina: 320, visina: 15 };
export const KULEN_DUGI = { sirina: 44, visina: 9 };

/** Kadrovi slike "ikone". */
export const IKONA = { sat: 0, novac: 1, energija: 2, kulen: 3 } as const;

export function nacrtajTraku(p: Platno): void {
  p.r(0, 0, 320, 14, OSNOVNE.ploca).r(0, 13, 320, 1, OSNOVNE.plocaTamna).r(0, 14, 320, 1, O);
}

export function nacrtajIkonu(p: Platno, broj: number): void {
  if (broj === IKONA.sat) {
    p.krug(4, 4, 4, O).krug(4, 4, 3, '#fffaf0').r(4, 2, 1, 3, O).r(5, 4, 1, 1, O);
  } else if (broj === IKONA.novac) {
    p.krug(4, 4, 4, O).krug(4, 4, 3, '#ffc247').r(3, 3, 3, 1, '#a8651f').r(3, 5, 3, 1, '#a8651f').r(3, 3, 1, 3, '#a8651f');
  } else if (broj === IKONA.energija) {
    p.mapa(
      ['....ooo..', '...oyyo..', '..oyyo...', '.oyyyoo..', '.ooyyyyo.', '..ooyyo..', '..oyyo...', '..oyo....', '..oo.....'],
      { o: O, y: '#ffe03d' },
    );
  } else {
    p.mapa(
      ['.........', '....ooooo', '..ooKKkko', '.oKKkkkko', 'okKkkKkko', 'okkkkkko.', 'okkkkoo..', '.oooo....', '.........'],
      { o: O, k: '#a82a2f', K: '#dc5642' },
    );
  }
}

/** Oznaka glavnog grada na karti. */
export function nacrtajZvjezdicu(p: Platno): void {
  p.mapa(
    ['....o....', '...oyo...', 'ooooyoooo', 'oyyyyyyyo', '.oyyyyyo.', '..oyyyo..', '.oyyoyyo.', '.oyo.oyo.', '.oo...oo.'],
    { o: O, y: '#ffe27a' },
  );
}

/** Kulen za mjerač: kadar 0 je pravi, kadar 1 samo otisak onoga što je pojedeno. */
export function nacrtajDugiKulen(p: Platno, kadar: number): void {
  const { sirina: w, visina: h } = KULEN_DUGI;
  const oblik = (rub: number, boja: string) => {
    p.r(2 + rub, rub, w - 5 - rub * 2, h - rub * 2, boja).r(1 + rub, 1 + rub, w - 3 - rub * 2, h - 2 - rub * 2, boja);
    p.r(rub, 2 + rub, w - 1 - rub * 2, h - 4 - rub * 2, boja);
  };
  if (kadar === 1) {
    oblik(0, OSNOVNE.plocaTamna);
    return;
  }
  oblik(0, O);
  oblik(1, '#a82a2f');
  p.r(3, 2, w - 9, 1, '#dc5642').r(2, 3, 6, 1, '#dc5642');
  // Konop
  for (let x = 9; x < w - 6; x += 9) p.r(x, 1, 1, h - 2, '#f3dba8');
}

/** Lice odrezanog kulena, stoji na mjestu reza. */
export function nacrtajRez(p: Platno): void {
  p.r(0, 1, 4, 7, O).r(1, 0, 2, 9, O).r(1, 1, 2, 7, '#e8604a').r(1, 3, 1, 1, '#ffe0cc').r(2, 5, 1, 1, '#ffe0cc').r(2, 2, 1, 1, '#ffe0cc');
}

/** Oblačić iznad lika s kojim se može razgovarati. */
export function nacrtajOblacic(p: Platno): void {
  p.r(1, 0, 11, 11, O).r(0, 1, 13, 9, O).r(1, 1, 11, 9, '#fffaf0').r(5, 11, 3, 1, O).r(6, 12, 1, 1, O).r(6, 10, 1, 1, '#fffaf0');
  p.tekst('E', 5, -1, O);
}

/** Strelica ispod okvira koja pokazuje tko govori. */
export function nacrtajRep(p: Platno): void {
  p.trapez(0, 11, 5, 1, 0, 6, O).trapez(1, 9, 5, 1, 0, 5, OSNOVNE.ploca);
}

/** Znak da je rečenica gotova i da se može dalje. */
export function nacrtajDalje(p: Platno): void {
  p.r(0, 0, 7, 1, OSNOVNE.zlatna).r(1, 1, 5, 1, OSNOVNE.zlatna).r(2, 2, 3, 1, OSNOVNE.zlatna).r(3, 3, 1, 1, OSNOVNE.zlatna);
}

/* ---------- Mobitel ---------- */

export const velicinaGumba = (gumb: Gumb): number => (gumb === 'pauza' ? 20 : 28);

/** Gumb na ekranu mobitela: pločica s kolodvorske ploče, a pritisnut je zlatan. */
export function nacrtajGumb(p: Platno, gumb: Gumb, pritisnut: boolean): void {
  const s = velicinaGumba(gumb);
  p.r(2, 0, s - 4, s, O).r(1, 1, s - 2, s - 2, O).r(0, 2, s, s - 4, O);
  p.r(2, 1, s - 4, s - 2, pritisnut ? OSNOVNE.zlatna : OSNOVNE.ploca);
  p.r(1, 2, s - 2, s - 4, pritisnut ? OSNOVNE.zlatna : OSNOVNE.ploca);
  p.r(2, 1, s - 4, 1, pritisnut ? OSNOVNE.krema : OSNOVNE.plocaSvijetla);
  if (!pritisnut) p.r(1, s - 4, s - 2, 2, OSNOVNE.plocaTamna).r(2, s - 2, s - 4, 1, OSNOVNE.plocaTamna);

  const znak = pritisnut ? O : OSNOVNE.zlatna;
  const y = pritisnut ? 1 : 0;
  if (gumb === 'pauza') {
    p.r(6, 5 + y, 3, 9, znak).r(11, 5 + y, 3, 9, znak);
  } else if (gumb === 'radnja') {
    p.r(10, 7 + y, 3, 13, znak).r(10, 7 + y, 9, 3, znak).r(10, 12 + y, 7, 3, znak).r(10, 17 + y, 9, 3, znak);
  } else if (gumb === 'trk') {
    for (const x of [7, 14]) for (let i = 0; i < 6; i++) p.r(x + i, 7 + i + y, 3, 1, znak).r(x + i, 18 - i + y, 3, 1, znak);
  } else {
    for (let i = 0; i < 8; i++) {
      if (gumb === 'lijevo') p.r(9 + i, 13 - i + y, 1, i * 2 + 1, znak);
      if (gumb === 'desno') p.r(18 - i, 13 - i + y, 1, i * 2 + 1, znak);
      if (gumb === 'gore') p.r(13 - i, 9 + i + y, i * 2 + 1, 1, znak);
      if (gumb === 'dolje') p.r(13 - i, 17 - i + y, i * 2 + 1, 1, znak);
    }
  }
}

export const OKRETANJE = { sirina: 164, visina: 128, red: 13 };

/** Poruka za uspravan mobitel: položen mobitel, a na njegovom ekranu avion. Savjet produžuje sliku za svoje redove. */
export function nacrtajOkretanje(p: Platno, [naslov, tekst]: readonly [string, string], savjet: readonly string[]): void {
  // Uspravan mobitel i strelica koja ga polaže
  p.okvir(4, 2, 22, 40, '#8d83a3', O).r(7, 6, 16, 30, OSNOVNE.plocaTamna).r(13, 38, 4, 2, OSNOVNE.plocaTekst);
  for (let i = 0; i < 24; i++) p.r(34 + i, 26 - Math.round(12 * Math.sin((i / 23) * Math.PI)), 2, 2, OSNOVNE.zlatna);
  for (let i = 0; i < 6; i++) p.r(52 + i, 25 + i, 11 - i * 2, 1, OSNOVNE.zlatna);
  // Položen mobitel
  p.r(14, 36, 142, 64, O).okvir(12, 38, 146, 60, '#8d83a3', O).r(18, 42, 126, 52, '#8c93dd').r(18, 82, 126, 12, '#4d5681');
  p.r(18, 78, 126, 4, '#e6eefb').r(149, 62, 4, 12, OSNOVNE.plocaTekst);
  p.isjeceno(18, 42, 126, 52, () => p.pomaknuto(-28, 25, (q) => nacrtajAvion(q, 2)));
  [naslov, tekst, ...savjet].forEach((redak, i) => {
    const boja = i === 0 ? OSNOVNE.zlatna : i === 1 ? OSNOVNE.krema : OSNOVNE.plocaTekst;
    p.tekst(redak, Math.round((OKRETANJE.sirina - sirinaTeksta(redak)) / 2), 100 + i * OKRETANJE.red, boja);
  });
}
