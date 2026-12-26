import pravila from '../podaci/pravila.json';
import { MJESTA, type ImeMjesta } from './mjesto';
import { obrisi, procitaj, zapisi } from './pohrana';
import type { Stanje } from './pravila';

/** Mijenja se kad spremljene igre prestanu biti čitljive novoj verziji. */
const VERZIJA = 1;
const KLJUC = 'igra';

const NACINI = Object.keys(pravila.radnje).filter((r) => ['A', 'B', 'C'].includes(r));
const OCJENE = Object.keys(pravila.miniIgre);

export interface SpremljenaIgra {
  mjesto: ImeMjesta;
  /** Mini igra je gotova, pa se nastavlja vožnjom dalje, a ne dolaskom u mjesto. */
  gotovaMiniIgra: boolean;
  /** Gdje je Mate stajao na mapi; nema ga ako je tek stigao. */
  x?: number;
  stanje: Stanje;
}

export type Zapis = { vrsta: 'nema' } | { vrsta: 'ostecena' } | ({ vrsta: 'igra' } & SpremljenaIgra);

type Objekt = Record<string, unknown>;
const jeObjekt = (x: unknown): x is Objekt => typeof x === 'object' && x !== null && !Array.isArray(x);
const jeCijeli = (x: unknown, od: number, doBroja = Infinity): x is number =>
  Number.isInteger(x) && (x as number) >= od && (x as number) <= doBroja;
const jeMjesto = (x: unknown): x is ImeMjesta => (MJESTA as readonly unknown[]).includes(x);
/** Popis različitih mjesta, npr. gdje je pronađen suvenir. */
const suMjesta = (x: unknown): x is string[] =>
  Array.isArray(x) && x.every(jeMjesto) && new Set(x).size === x.length;
const poMjestima = (x: unknown, dopusteno: string[]): boolean =>
  jeObjekt(x) && Object.entries(x).every(([m, v]) => jeMjesto(m) && dopusteno.includes(v as string));

function jeStanje(x: unknown): boolean {
  return (
    jeObjekt(x) &&
    jeCijeli(x.minute, 0) &&
    jeCijeli(x.novac, 0) &&
    jeCijeli(x.energija, 0, 100) &&
    jeCijeli(x.kulen, 0, 100) &&
    typeof x.jozoBudio === 'boolean' &&
    poMjestima(x.odluke, NACINI) &&
    poMjestima(x.miniIgre, OCJENE) &&
    suMjesta(x.suveniri) &&
    suMjesta(x.mamaPozivi) &&
    Array.isArray(x.obavljeno) &&
    x.obavljeno.every((o) => typeof o === 'string')
  );
}

/** Provjerava zapis iz pohrane, da oštećena igra nikad ne dođe do scena. */
export function provjeriZapis(zapis: unknown): Zapis {
  if (zapis === undefined) return { vrsta: 'nema' };
  if (
    !jeObjekt(zapis) ||
    zapis.verzija !== VERZIJA ||
    !jeMjesto(zapis.mjesto) ||
    typeof zapis.gotovaMiniIgra !== 'boolean' ||
    (zapis.x !== undefined && !jeCijeli(zapis.x, 0)) ||
    !jeStanje(zapis.stanje)
  ) {
    return { vrsta: 'ostecena' };
  }
  const { mjesto, gotovaMiniIgra, x, stanje } = zapis;
  return { vrsta: 'igra', mjesto, gotovaMiniIgra, ...(x !== undefined && { x }), stanje: stanje as Stanje };
}

export function ucitajIgru(): Zapis {
  return provjeriZapis(procitaj(KLJUC));
}

export function spremiIgru(igra: SpremljenaIgra): void {
  zapisi(KLJUC, { verzija: VERZIJA, ...igra });
}

/** Kad je put gotov, više se nema što nastaviti. */
export function obrisiIgru(): void {
  obrisi(KLJUC);
}
