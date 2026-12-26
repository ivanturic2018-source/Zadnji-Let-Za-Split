import type { Put, Rezultat } from '../provjere/rezultat.ts';

/*
 * Isti upiti za obje baze: datoteku na računalu i Cloudflare D1, koja je također SQLite.
 * Vrijednosti idu samo kroz parametre, nikad spajanjem teksta.
 */

export const UNOS = `
  INSERT INTO rezultati (nadimak, minute, kulen, suveniri, mama_pozivi, odlicne_mini_igre, bodovi, put)
  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
  RETURNING id
`;

export const UNOS_KOMENTARA = 'INSERT INTO komentari (nadimak, komentar) VALUES (?1, ?2) RETURNING id';

/** Kod istih bodova prvi je onaj s manje minuta, a zatim onaj koji je prije stigao. */
export const ISPRED = `
  SELECT COUNT(*) AS broj FROM rezultati
  WHERE bodovi > ?1
    OR (bodovi = ?1 AND minute < ?2)
    OR (bodovi = ?1 AND minute = ?2 AND id < ?3)
`;

export const POPIS = `
  SELECT nadimak, minute, kulen, suveniri, mama_pozivi AS mamaPozivi,
    odlicne_mini_igre AS odlicneMiniIgre, bodovi, put, vrijeme_unosa AS uneseno
  FROM rezultati
  ORDER BY bodovi DESC, minute, id
  LIMIT ?1
`;

export interface RedakLjestvice extends Rezultat {
  mjesto: number;
  bodovi: number;
  /** Kada je rezultat upisan, npr. "2026-12-25T18:00:00Z". */
  uneseno: string;
}

export type RedakBaze = Omit<RedakLjestvice, 'mjesto' | 'put'> & { put: string | null };

export function zaUnos(r: Rezultat, bodovi: number): (string | number | null)[] {
  const { nadimak, minute, kulen, suveniri, mamaPozivi, odlicneMiniIgre, put } = r;
  return [nadimak, minute, kulen, suveniri, mamaPozivi, odlicneMiniIgre, bodovi, put ? JSON.stringify(put) : null];
}

/** Redci iz baze, već poredani, dobiju mjesto na ljestvici. */
export function zaPopis(redci: RedakBaze[]): RedakLjestvice[] {
  return redci.map(({ put, ...redak }, i) => ({
    mjesto: i + 1,
    ...redak,
    ...(put !== null && { put: JSON.parse(put) as Put }),
  }));
}
