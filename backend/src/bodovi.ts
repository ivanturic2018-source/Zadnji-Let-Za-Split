import pravila from './pravila.json' with { type: 'json' };
import type { Rezultat } from './provjere/rezultat.ts';

const { rok, bodovi } = pravila;

/** Bodovi prema poglavlju 14. Klijentu se ne vjeruje: računaju se uvijek ovdje. */
export function izracunajBodove(r: Omit<Rezultat, 'nadimak' | 'put'>): number {
  // Tko kasni, za vrijeme ne dobiva ništa.
  const ranije = Math.min(bodovi.najviseMinuta, Math.max(0, rok - r.minute));
  return (
    r.kulen * bodovi.postotakKulena +
    ranije * bodovi.minutaRanije +
    r.suveniri * bodovi.suvenir +
    r.mamaPozivi * bodovi.mamaPoziv +
    r.odlicneMiniIgre * bodovi.odlicnaMiniIgra
  );
}
