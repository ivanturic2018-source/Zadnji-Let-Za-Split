import type { Gumb } from './dodir';

/** Oko sredine križa palac još ne pokazuje nijedan smjer, u udjelu njegove polovice. */
const MRTVO = 0.16;
/** Koliko manji pomak smije biti od većega da vrijede oba: tangens 22,5°. */
const KOSO = Math.tan(Math.PI / 8);

/**
 * Smjerovi koje palac pokazuje na križu sa strelicama.
 * @param x Odmak od sredine, od -1 lijevo do 1 desno; `y` isto, od gore prema dolje.
 * @param vidljivi Smjer kojeg u toj igri nema ne može se ni pritisnuti. Uz "koso" vrijede i dva odjednom.
 */
export function smjeroviKriza(x: number, y: number, vidljivi: readonly Gumb[]): Gumb[] {
  if (Math.hypot(x, y) < MRTVO) return [];
  const [ax, ay] = [Math.abs(x), Math.abs(y)];
  const vodoravni: Gumb = x < 0 ? 'lijevo' : 'desno';
  const okomiti: Gumb = y < 0 ? 'gore' : 'dolje';
  const oba = vidljivi.includes('koso') && Math.min(ax, ay) > Math.max(ax, ay) * KOSO;
  const smjerovi = oba ? [vodoravni, okomiti] : [ax >= ay ? vodoravni : okomiti];
  return smjerovi.filter((smjer) => vidljivi.includes(smjer));
}
