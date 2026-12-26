import pravila from '../podaci/pravila.json';
import type { Stanje } from './pravila';
import { KONACNI_ROK } from './vrijeme';

const { bodovi } = pravila;
export const NAJVISE_BODOVA = bodovi.najvise;

export interface Bodovi {
  kulen: number;
  vrijeme: number;
  suveniri: number;
  mamaPozivi: number;
  miniIgre: number;
  ukupno: number;
}

type Ishod = Pick<Stanje, 'minute' | 'kulen' | 'suveniri' | 'mamaPozivi' | 'miniIgre'>;

export function brojOdlicnih({ miniIgre }: Pick<Stanje, 'miniIgre'>): number {
  return Object.values(miniIgre).filter((ocjena) => ocjena === 'odlicno').length;
}

/** Bodovi za prikaz; ljestvica ih na poslužitelju računa ponovno, istim pravilima. */
export function izracunajBodove(stanje: Ishod): Bodovi {
  // Tko kasni, za vrijeme ne dobiva ništa.
  const ranije = Math.min(bodovi.najviseMinuta, Math.max(0, KONACNI_ROK - stanje.minute));
  const dio = {
    kulen: stanje.kulen * bodovi.postotakKulena,
    vrijeme: ranije * bodovi.minutaRanije,
    suveniri: stanje.suveniri.length * bodovi.suvenir,
    mamaPozivi: stanje.mamaPozivi.length * bodovi.mamaPoziv,
    miniIgre: brojOdlicnih(stanje) * bodovi.odlicnaMiniIgra,
  };
  return { ...dio, ukupno: Object.values(dio).reduce((zbroj, b) => zbroj + b, 0) };
}
