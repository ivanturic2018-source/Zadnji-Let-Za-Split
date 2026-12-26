/**
 * Trajna pohrana u pregledniku. Ako je zabranjena ili puna, igra radi dalje, a podaci
 * traju samo dok je stranica otvorena.
 */
const PREFIKS = 'zadnji-let/';
/** Prva igra je na istoj adresi i dijeli pohranu. Njezini se podaci samo čitaju, nikad ne mijenjaju. */
const PREFIKS_PRVE_IGRE = 'zadnji-bus/';
const memorija = new Map<string, string>();
let samoMemorija = false;

/** Za isprobavanje: ono što se sada dogodi ne dira pravu spremljenu igru. */
export function pohraniSamoUMemoriju(): void {
  samoMemorija = true;
}

/** Vraća `undefined` ako ničega nema, a `null` ako je zapis oštećen. */
export function procitaj(kljuc: string): unknown {
  let zapis = memorija.get(kljuc) ?? null;
  if (zapis === null && !samoMemorija) {
    try {
      zapis = localStorage.getItem(PREFIKS + kljuc);
    } catch {
      // Pohrana je zabranjena
    }
  }
  if (zapis === null) return undefined;
  try {
    return JSON.parse(zapis) as unknown;
  } catch {
    return null;
  }
}

/** Zapis iz igre "Zadnji bus za Split"; `undefined` ako ga nema ili se ne može pročitati. */
export function procitajIzPrveIgre(kljuc: string): unknown {
  if (samoMemorija) return undefined;
  try {
    return (JSON.parse(localStorage.getItem(PREFIKS_PRVE_IGRE + kljuc) ?? 'null') as unknown) ?? undefined;
  } catch {
    return undefined;
  }
}

export function zapisi(kljuc: string, vrijednost: unknown): void {
  const zapis = JSON.stringify(vrijednost);
  if (!samoMemorija) {
    try {
      localStorage.setItem(PREFIKS + kljuc, zapis);
      memorija.delete(kljuc);
      return;
    } catch {
      // Pohrana je zabranjena ili puna
    }
  }
  memorija.set(kljuc, zapis);
}

export function obrisi(kljuc: string): void {
  memorija.delete(kljuc);
  if (samoMemorija) return;
  try {
    localStorage.removeItem(PREFIKS + kljuc);
  } catch {
    // Pohrana je zabranjena
  }
}
