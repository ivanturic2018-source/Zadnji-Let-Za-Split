import pravila from '../pravila.json' with { type: 'json' };
import { provjeriNadimak } from './nadimak.ts';

export interface Komentar {
  nadimak: string;
  komentar: string;
}

/** Jedan redak običnog teksta: bez novih redova i nevidljivih znakova kojima se tekst može prikriti. */
const ocisti = (tekst: string) =>
  tekst
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/[\p{Cf}\p{Co}\p{Cs}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

export function provjeriKomentar(tijelo: unknown): { unos: Komentar } | { greska: string } {
  if (typeof tijelo !== 'object' || tijelo === null || Array.isArray(tijelo)) {
    return { greska: 'Pošalji komentar kao JSON objekt.' };
  }
  const podaci = tijelo as Record<string, unknown>;
  const provjera = provjeriNadimak(podaci.nadimak);
  if ('greska' in provjera) return provjera;
  if (typeof podaci.komentar !== 'string') return { greska: 'Nedostaje komentar.' };
  const komentar = ocisti(podaci.komentar);
  const { od, do: najvise } = pravila.komentar;
  const duljina = [...komentar].length;
  if (duljina < od || duljina > najvise) {
    return { greska: `Komentar mora imati od ${od} do ${najvise} znakova.` };
  }
  return { unos: { nadimak: provjera.nadimak, komentar } };
}
