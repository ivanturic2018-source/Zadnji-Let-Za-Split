import type { Stanje } from './pravila';
import { igra } from './stanje';
import { KRUZNI_TOK, MJESTO, oznaka, SPIRALA, type Oznaka } from './trag';
import { imaVoznju } from './voznje';

export { oznaka, type Oznaka };

export const ima = (o: Oznaka, stanje: Pick<Stanje, 'obavljeno'> = igra.sada): boolean => stanje.obavljeno.includes(oznaka(o));
export const zapamti = (o: Oznaka): void => igra.zabiljezi(MJESTO, o);

/** Kamen u kružnom toku odgovara samo onome tko nosi kamen s istom spiralom. */
export const imaSpiralu = (): boolean => igra.sada.suveniri.includes(SPIRALA);

/** Koliko je puta Mate pozdravio kamen, najviše tri. */
export function pozdrava(): number {
  return (['kamen-1', 'kamen-2', 'kamen-3'] as const).filter((o) => ima(o)).length;
}

/** Kameni žeton dopušta da se jedna neuspjela mini igra ponovi. */
export const imaZeton = (): boolean => ima('zeton') && !ima('zeton-potrosen');

/** Kamo nakon mini igre nekog mjesta. Na isto mjesto vraća i nastavak spremljene igre. */
export function nakonMiniIgre(mjesto: string): [scena: string, ulaz?: object] {
  if (!imaVoznju(mjesto)) return ['Trk'];
  if (mjesto === KRUZNI_TOK && ima('kamen-3') && !ima('gotovo') && !ima('odbio')) {
    return ima('usao') ? ['Stonehenge'] : ['Putokaz', { smjer: 'odlazak' }];
  }
  return ['Karta', { iz: mjesto }];
}
