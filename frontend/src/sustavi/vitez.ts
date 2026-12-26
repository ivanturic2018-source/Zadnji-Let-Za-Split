import type { Stanje } from './pravila';
import { igra } from './stanje';
import { dodajTitulu } from './tekst';

/** Jozo je vitez od plesa na dvoru do kraja igre, pa se to vidi iz ocjene te mini igre. */
export const jeVitez = ({ miniIgre }: Pick<Stanje, 'miniIgre'> = igra.sada): boolean => 'london' in miniIgre;

/** Jozu od tada svi oslovljavaju punom titulom, i oni koji mu to ne bi priznali. */
export const sTitulom = (tekst: string): string => (jeVitez() ? dodajTitulu(tekst) : tekst);
