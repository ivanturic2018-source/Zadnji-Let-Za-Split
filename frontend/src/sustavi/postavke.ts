import podaci from '../podaci/postavke.json';
import { procitaj, procitajIzPrveIgre, zapisi } from './pohrana';

const KLJUC = 'postavke';
/** Glasnoća ide od 0 (isključeno) do ovoliko. */
export const NAJGLASNIJE = 5;

export type BrzinaTeksta = keyof typeof podaci.brzineTeksta;
export const BRZINE_TEKSTA = Object.keys(podaci.brzineTeksta) as BrzinaTeksta[];

export interface Postavke {
  glazba: number;
  zvukovi: number;
  brzinaTeksta: BrzinaTeksta;
  lakseMiniIgre: boolean;
}

/** Neispravne vrijednosti zamijeni početnima, a ostale zadrži. */
export function provjeriPostavke(zapis: unknown): Postavke {
  const z = (typeof zapis === 'object' && zapis !== null ? zapis : {}) as Record<string, unknown>;
  const pocetne = podaci.pocetne as Postavke;
  const glasnoca = (x: unknown, inace: number) =>
    Number.isInteger(x) && (x as number) >= 0 && (x as number) <= NAJGLASNIJE ? (x as number) : inace;
  return {
    glazba: glasnoca(z.glazba, pocetne.glazba),
    zvukovi: glasnoca(z.zvukovi, pocetne.zvukovi),
    brzinaTeksta: BRZINE_TEKSTA.find((b) => b === z.brzinaTeksta) ?? pocetne.brzinaTeksta,
    lakseMiniIgre: typeof z.lakseMiniIgre === 'boolean' ? z.lakseMiniIgre : pocetne.lakseMiniIgre,
  };
}

/** Dok igrač ovdje ništa ne promijeni, vrijedi ono što je namjestio u prvoj igri. */
let sada = provjeriPostavke(procitaj(KLJUC) ?? procitajIzPrveIgre(KLJUC));
const slusaci: ((p: Readonly<Postavke>) => void)[] = [];

export function postavke(): Readonly<Postavke> {
  return sada;
}

export function promijeniPostavke(dio: Partial<Postavke>): void {
  sada = { ...sada, ...dio };
  zapisi(KLJUC, sada);
  for (const slusac of slusaci) slusac(sada);
}

/** Poziva se odmah i na svaku promjenu. */
export function pratiPostavke(slusac: (p: Readonly<Postavke>) => void): void {
  slusaci.push(slusac);
  slusac(sada);
}

export function slovaUSekundi(): number {
  return podaci.brzineTeksta[sada.brzinaTeksta];
}
