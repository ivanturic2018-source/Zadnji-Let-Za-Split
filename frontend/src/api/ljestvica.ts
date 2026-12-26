import karta from '../podaci/karta.json';
import podaci from '../podaci/ljestvica.json';
import { brojOdlicnih } from '../sustavi/bodovi';
import type { Nacin, Ocjena, Stanje } from '../sustavi/pravila';

/** Kako je igrač prošao jedno mjesto. */
export interface Dionica {
  nacin?: Nacin;
  ocjena?: Ocjena;
  suvenir: boolean;
  mama: boolean;
}

export interface Rezultat {
  nadimak: string;
  minute: number;
  kulen: number;
  suveniri: number;
  mamaPozivi: number;
  odlicneMiniIgre: number;
  /** Dionice po mjestima. */
  put: Record<string, Dionica>;
}

export interface RedakLjestvice {
  mjesto: number;
  nadimak: string;
  minute: number;
  kulen: number;
  bodovi: number;
  suveniri: number;
  mamaPozivi: number;
  /** Kada je rezultat upisan. */
  uneseno?: string;
  /** Rezultati bez podataka o putu i dalje vrijede. */
  put?: Record<string, Dionica>;
}

export interface Plasman {
  mjesto: number;
  bodovi: number;
}

/** Igra mora raditi i bez backenda, pa se njegov izostanak vraća kao običan odgovor. */
export type Odgovor<T> =
  | { vrsta: 'ok'; podaci: T }
  | { vrsta: 'odbijeno'; greska: string }
  | { vrsta: 'nedostupno' };

const CEKAJ_NAJVISE = 5000;
/** Cijela evidencija, a ne samo deset najboljih. */
const KOLIKO = 100;

type Objekt = Record<string, unknown>;
const jeObjekt = (x: unknown): x is Objekt => typeof x === 'object' && x !== null;
const imaBrojeve = (x: unknown, ...polja: string[]): x is Objekt =>
  jeObjekt(x) && polja.every((polje) => typeof x[polje] === 'number');

const jeJedanOd = (x: unknown, dopusteno: string[]) => x === undefined || dopusteno.includes(x as string);
const jePut = (x: unknown): boolean =>
  jeObjekt(x) &&
  Object.values(x).every(
    (d) =>
      jeObjekt(d) &&
      jeJedanOd(d.nacin, ['A', 'B', 'C']) &&
      jeJedanOd(d.ocjena, ['odlicno', 'prolaz', 'lose']) &&
      typeof d.suvenir === 'boolean' &&
      typeof d.mama === 'boolean',
  );

const jePotvrda = (x: unknown): x is { ok: true } => jeObjekt(x) && x.ok === true;
const jePlasman = (x: unknown): x is Plasman => imaBrojeve(x, 'mjesto', 'bodovi');
const jeLjestvica = (x: unknown): x is RedakLjestvice[] =>
  Array.isArray(x) &&
  x.every(
    (r) =>
      imaBrojeve(r, 'mjesto', 'minute', 'kulen', 'bodovi', 'suveniri', 'mamaPozivi') &&
      typeof r.nadimak === 'string' &&
      (r.uneseno === undefined || typeof r.uneseno === 'string') &&
      (r.put === undefined || jePut(r.put)),
  );

async function upitaj<T>(adresa: string, jeIspravno: (x: unknown) => x is T, zahtjev?: RequestInit): Promise<Odgovor<T>> {
  try {
    const odgovor = await fetch(adresa, { ...zahtjev, signal: AbortSignal.timeout(CEKAJ_NAJVISE) });
    const sadrzaj: unknown = await odgovor.json();
    if (odgovor.ok && jeIspravno(sadrzaj)) return { vrsta: 'ok', podaci: sadrzaj };
    if ((odgovor.status === 400 || odgovor.status === 429) && jeObjekt(sadrzaj) && typeof sadrzaj.greska === 'string') {
      return { vrsta: 'odbijeno', greska: sadrzaj.greska };
    }
  } catch {
    // Backend je ugašen, predugo šuti ili nije odgovorio JSON-om
  }
  return { vrsta: 'nedostupno' };
}

/** @param osnova Adresa backenda iz .env; bez nje je ljestvica jednostavno nedostupna. */
export function vezaPremaLjestvici(osnova: string | undefined) {
  const api = osnova && `${osnova.replace(/\/+$/, '')}/api`;
  const adresa = api && `${api}/rezultati`;
  const posalji = (sto: object): RequestInit => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sto),
  });
  return {
    async najbolji(): Promise<Odgovor<RedakLjestvice[]>> {
      return adresa ? upitaj(`${adresa}?koliko=${KOLIKO}`, jeLjestvica) : { vrsta: 'nedostupno' };
    },
    async posalji(rezultat: Rezultat): Promise<Odgovor<Plasman>> {
      if (!adresa) return { vrsta: 'nedostupno' };
      return upitaj(adresa, jePlasman, posalji(rezultat));
    },
    async komentiraj(nadimak: string, komentar: string): Promise<Odgovor<{ ok: true }>> {
      return api ? upitaj(`${api}/komentari`, jePotvrda, posalji({ nadimak, komentar })) : { vrsta: 'nedostupno' };
    },
  };
}

/**
 * "localhost" iz .env na mobitelu znači sam mobitel. Kad je igra otvorena s druge adrese,
 * upit zato ide na tu adresu, a Vite ga proslijedi ljestvici na računalu.
 */
export function adresaLjestvice(izEnv: string | undefined, stranica?: Pick<Location, 'hostname' | 'origin'>) {
  if (!izEnv || !stranica || !URL.canParse(izEnv)) return izEnv;
  return new URL(izEnv).hostname === 'localhost' && stranica.hostname !== 'localhost' ? stranica.origin : izEnv;
}

export const ljestvica = vezaPremaLjestvici(adresaLjestvice(import.meta.env.VITE_LJESTVICA, globalThis.location));

export function rezultatIz(stanje: Stanje, nadimak: string): Rezultat {
  return {
    nadimak,
    minute: stanje.minute,
    kulen: stanje.kulen,
    suveniri: stanje.suveniri.length,
    mamaPozivi: stanje.mamaPozivi.length,
    odlicneMiniIgre: brojOdlicnih(stanje),
    put: Object.fromEntries(
      karta.ruta.map(({ mjesto }) => [
        mjesto,
        {
          nacin: stanje.odluke[mjesto],
          ocjena: stanje.miniIgre[mjesto],
          suvenir: stanje.suveniri.includes(mjesto),
          mama: stanje.mamaPozivi.includes(mjesto),
        },
      ]),
    ),
  };
}

/** Isto pravilo kao na backendu, da igrač grešku vidi bez čekanja. Vraća poruku ili `null`. */
export function greskaNadimka(nadimak: string): string | null {
  const { od, do: najvise } = podaci.nadimak;
  const duljina = [...nadimak].length;
  if (duljina < od || duljina > najvise) return podaci.upis.duljina;
  return /^[\p{L}0-9 _-]+$/u.test(nadimak) ? null : podaci.upis.znakovi;
}
