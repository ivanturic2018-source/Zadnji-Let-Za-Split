import pravila from '../pravila.json' with { type: 'json' };
import { provjeriNadimak } from './nadimak.ts';

/** Kako je igrač prošao jedno mjesto. */
export interface Dionica {
  /** Kako je riješio glavni problem: A kulenom, B radom, C novcem. */
  nacin?: string;
  /** Ocjena mini igre. */
  ocjena?: string;
  suvenir: boolean;
  /** Javio se mami. */
  mama: boolean;
}

/** Dionice po imenu mjesta. */
export type Put = Record<string, Dionica>;

export interface Rezultat {
  nadimak: string;
  minute: number;
  kulen: number;
  suveniri: number;
  mamaPozivi: number;
  odlicneMiniIgre: number;
  /** Nije obavezan; bez njega ljestvica ne zna pojedinosti o putu. */
  put?: Put;
}

export type Provjera = { rezultat: Rezultat } | { greska: string };

type Brojka = keyof typeof pravila.granice;

const jeObjekt = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const jeJedanOd = (x: unknown, dopusteno: string[]): x is string | undefined =>
  x === undefined || (typeof x === 'string' && dopusteno.includes(x));

/** Vraća samo poznata polja, ili `null` ako nešto nije u redu ili se ne slaže s brojkama. */
function provjeriPut(zapis: unknown, r: Omit<Rezultat, 'nadimak' | 'put'>): Put | null {
  if (!jeObjekt(zapis)) return null;
  const put: Put = {};
  for (const [mjesto, dionica] of Object.entries(zapis)) {
    if (!pravila.mjesta.includes(mjesto) || !jeObjekt(dionica)) return null;
    const { nacin, ocjena, suvenir, mama } = dionica;
    if (!jeJedanOd(nacin, pravila.nacini) || !jeJedanOd(ocjena, pravila.ocjene)) return null;
    if (typeof suvenir !== 'boolean' || typeof mama !== 'boolean') return null;
    // Ondje mama ne zove, nego Mate zove nju, a to se ne broji.
    if (mama && pravila.bezMaminaPoziva.includes(mjesto)) return null;
    put[mjesto] = { ...(nacin && { nacin }), ...(ocjena && { ocjena }), suvenir, mama };
  }
  const koliko = (uvjet: (d: Dionica) => boolean) => Object.values(put).filter(uvjet).length;
  const slazeSe =
    koliko((d) => d.suvenir) === r.suveniri &&
    koliko((d) => d.mama) === r.mamaPozivi &&
    koliko((d) => d.ocjena === 'odlicno') === r.odlicneMiniIgre;
  return slazeSe ? put : null;
}

/** Prihvaća samo ono što je igra stvarno mogla poslati; inače kaže što nije u redu. */
export function provjeriRezultat(tijelo: unknown): Provjera {
  if (typeof tijelo !== 'object' || tijelo === null || Array.isArray(tijelo)) {
    return { greska: 'Pošalji rezultat kao JSON objekt.' };
  }
  const podaci = tijelo as Record<string, unknown>;

  const ime = provjeriNadimak(podaci.nadimak);
  if ('greska' in ime) return ime;
  const { nadimak } = ime;

  const brojke = {} as Record<Brojka, number>;
  for (const [ime, granica] of Object.entries(pravila.granice) as [Brojka, { od: number; do: number }][]) {
    const broj = podaci[ime];
    if (typeof broj !== 'number' || !Number.isInteger(broj) || broj < granica.od || broj > granica.do) {
      return { greska: `Polje "${ime}" mora biti cijeli broj od ${granica.od} do ${granica.do}.` };
    }
    brojke[ime] = broj;
  }
  if (podaci.put === undefined) return { rezultat: { nadimak, ...brojke } };
  const put = provjeriPut(podaci.put, brojke);
  return put ? { rezultat: { nadimak, ...brojke, put } } : { greska: 'Podaci o putu nisu ispravni.' };
}
