import type { Ocjena } from '../src/sustavi/pravila';

export const KADAR = 1 / 60;

/** Uvijek isti niz "slučajnih" brojeva za isto sjeme. */
export function sijac(sjeme: number): () => number {
  let a = sjeme * 7919;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return ((a >>> 8) % 65536) / 65536;
  };
}

/** Udio pojedine ocjene u zadanom broju partija. */
export function udioOcjena(partija: number, odigraj: (sjeme: number) => Ocjena): Record<Ocjena, number> {
  const zbroj = { odlicno: 0, prolaz: 0, lose: 0 };
  for (let i = 1; i <= partija; i++) zbroj[odigraj(i)]++;
  for (const ocjena of Object.keys(zbroj) as Ocjena[]) zbroj[ocjena] /= partija;
  return zbroj;
}
