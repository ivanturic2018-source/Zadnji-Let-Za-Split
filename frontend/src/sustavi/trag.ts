import karta from '../podaci/karta.json';
import type { Zapis } from './spremanje';

/**
 * Tajni level: Stonehenge u izgradnji. Sve što se ondje dogodi pamti se među obavljenim stvarima,
 * pod "tajna/...", pa ne ulazi u obične brojače suvenira, poziva i mini igara.
 */
export type Oznaka =
  | 'kamen-1' | 'kamen-2' | 'kamen-3'
  | 'usao' | 'odbio' | 'mama' | 'jozo' | 'kamenko' | 'rosa' | 'grom'
  | 'slozeno' | 'cijel' | 'palo' | 'zeton' | 'zeton-potrosen' | 'gotovo';

export const MJESTO = 'tajna';
export const oznaka = (o: Oznaka) => `${MJESTO}/${o}`;
/** Gdje se uzme kamen sa spiralom i gdje je drugi kamen, koji ga prepozna. */
export const SPIRALA = 'loch-ness';
export const KRUZNI_TOK = 'swindon';

export interface Trag {
  /** Kamen sa spiralom, kamen u kružnom toku, putokaz. */
  koraci: [boolean, boolean, boolean];
  /** Može li se do gradilišta još stići u spremljenoj igri. */
  jos: boolean;
}

const redni = (mjesto: string) => karta.ruta.findIndex((m) => m.mjesto === mjesto);

/** Dokle je spremljena igra stigla prema gradilištu; ako je prilika prošla, sve kreće od početka. */
export function tragDoTajne(zapis: Zapis): Trag {
  const ispocetka: Trag = { koraci: [false, false, false], jos: false };
  if (zapis.vrsta !== 'igra') return ispocetka;
  const { mjesto, gotovaMiniIgra, stanje } = zapis;
  const ima = (o: Oznaka) => stanje.obavljeno.includes(oznaka(o));
  const spirala = stanje.suveniri.includes(SPIRALA);
  const zabrujao = ima('kamen-3');
  // Na mjestu gdje treba nešto napraviti ima se vremena samo do mini igre.
  const stize = (cilj: string) => redni(mjesto) < redni(cilj) || (mjesto === cilj && !gotovaMiniIgra);
  const ceka = mjesto === KRUZNI_TOK && zabrujao && !ima('odbio') && !ima('gotovo');
  if (!ceka && !stize(spirala ? KRUZNI_TOK : SPIRALA)) return ispocetka;
  return { koraci: [spirala, zabrujao, ima('usao')], jos: true };
}
