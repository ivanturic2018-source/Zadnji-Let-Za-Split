import podaci from '../podaci/zavrseci.json';
import type { Stanje } from './pravila';
import { MJESTA, podaciMjesta } from './mjesto';
import type { Redak } from './razgovori';
import { naVrijeme } from './vrijeme';

interface Polozaj {
  x: number;
  y: number;
  /** Gleda ulijevo. */
  lijevo?: boolean;
  dubina?: number;
}

export interface Predmet {
  slika: string;
  x: number;
  y: number;
  /** Broj kadra, ili "kulen": kadar ovisi o tome koliko ga je ostalo. */
  kadar?: number | 'kulen';
  animacija?: string;
  dubina?: number;
  /** Pojavi se tek kad ga neki dio priče pokaže. */
  skriveno?: boolean;
}

/** Tko i što se vidi u jednoj sceni bez hodanja. */
export interface PodaciPozornice {
  /** Doba dana za scene na otvorenom; bez toga svjetlo ostaje neutralno. */
  svjetlo?: 'svecano';
  /** Na aerodromu svira njegova melodija, inače splitska. */
  glazba?: 'aerodrom';
  /** Koliko je sati u ovoj sceni, npr. "24.12. 23:40"; let je tada već prošao, pa se rok ne piše. */
  sat?: string;
  /** Kroz staklo se vidi noć, a unutra je svjetlo. */
  vani?: 'noc';
  /** Slike preko cijelog ekrana, od najudaljenije. */
  slojevi: string[];
  predmeti: Predmet[];
  /** Predmeti ispred likova, npr. stol. */
  ispred?: Predmet[];
  mate: Polozaj;
  jozo: Polozaj;
  /** Gdje stane majstor Grom s ekipom, ako ih je Mate upoznao; inače uz donji lijevi kut. */
  vrata?: { x: number; y: number };
  /** Kulen je na stolu ili na sjedalu, pa ne viri iz ruksaka. */
  bezKulena?: boolean;
  glumci: (Polozaj & { lik: string })[];
  /** U pozadini stoje svi likovi s puta. */
  svi?: boolean;
}

export interface DioPrice {
  /** Netko uđe s lijeve strane i stane na zadano mjesto. */
  ulazi?: { lik: string; x: number };
  /** Predmeti koji se sad pojave. */
  pokazi?: string[];
  /** Nakon ovog dijela svi glasno odbroje do ponoći. */
  odbrojavanje?: boolean;
  /** Dok traje ovaj dio razgovora, svi skaču i plješću. */
  slavlje?: boolean;
  redci: Redak[];
}

export interface Zavrsetak {
  id: string;
  naziv: string;
  /** Što u vitrini piše dok završetak nije otključan. */
  trag: string;
  uvjet: { naVrijeme: boolean; kulen: number; suvenira?: number; mamaPoziva?: number };
  pozornica: PodaciPozornice;
  dijelovi: DioPrice[];
  kartica: string;
}

export const zavrseci = podaci.zavrseci as Zavrsetak[];
/** Kako počnu oba završetka u kojima je let otišao: mama ga nađe na izlazu 99. */
export const kasno = podaci.kasno.dijelovi as DioPrice[];
/** Mama zove u svakom mjestu osim na aerodromu. */
export const MAMINIH_POZIVA = 9;

/** Koliko se prvaka vidi: 0 gotovo cijeli, 1 upola, 2 samo vrh, 3 samo špaga. */
export const kulenKadar = (kulen: number): number => (kulen >= 60 ? 0 : kulen >= 20 ? 1 : kulen > 0 ? 2 : 3);

/** Svi koje je Mate putem upoznao, svaki jednom. */
export const suputnici = (): string[] => [
  ...new Set(MJESTA.flatMap((mjesto) => [...podaciMjesta(mjesto).likovi, ...(podaciMjesta(mjesto).susreti ?? [])].map(({ lik }) => lik))),
];

type Ishod = Pick<Stanje, 'minute' | 'kulen' | 'suveniri' | 'mamaPozivi'>;

/** Prvi završetak s popisa čiji su uvjeti ispunjeni. */
export function odaberiZavrsetak({ minute, kulen, suveniri, mamaPozivi }: Ishod): Zavrsetak {
  return zavrseci.find(
    ({ uvjet }) =>
      uvjet.naVrijeme === naVrijeme(minute) &&
      kulen >= uvjet.kulen &&
      suveniri.length >= (uvjet.suvenira ?? 0) &&
      mamaPozivi.length >= (uvjet.mamaPoziva ?? 0),
  )!;
}

/** Mamina dodatna rečenica, ako je propušteno previše poziva. */
export function mamaPamti({ mamaPozivi }: Pick<Stanje, 'mamaPozivi'>): Redak[] {
  const { propustenihOd, redak } = podaci.mama;
  const propusteno = MAMINIH_POZIVA - mamaPozivi.length;
  if (propusteno < propustenihOd) return [];
  return [{ ...(redak as Redak), tekst: redak.tekst.replace('{broj}', String(propusteno)) }];
}
