import { procitaj, zapisi } from './pohrana';

const KLJUC = 'zbirka';

/** Što je igrač ikad pronašao i otključao; nova igra to ne briše. */
export interface Zbirka {
  suveniri: string[];
  zavrseci: string[];
}

const tekstovi = (x: unknown): string[] => (Array.isArray(x) ? x.filter((t) => typeof t === 'string') : []);

/** Iz oštećene zbirke spašava ono što je čitljivo. */
export function provjeriZbirku(zapis: unknown): Zbirka {
  const { suveniri, zavrseci } = (typeof zapis === 'object' && zapis !== null ? zapis : {}) as Partial<Zbirka>;
  return { suveniri: tekstovi(suveniri), zavrseci: tekstovi(zavrseci) };
}

export function ucitajZbirku(): Zbirka {
  return provjeriZbirku(procitaj(KLJUC));
}

/** Bar jednom je stigao do nekog završetka. */
export const prosaoIgru = (): boolean => ucitajZbirku().zavrseci.length > 0;

export function dodajUZbirku(sto: keyof Zbirka, id: string): void {
  const zbirka = ucitajZbirku();
  if (zbirka[sto].includes(id)) return;
  zapisi(KLJUC, { ...zbirka, [sto]: [...zbirka[sto], id] });
}
