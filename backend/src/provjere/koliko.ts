import pravila from '../pravila.json' with { type: 'json' };

/** Koliko redaka vratiti: zadano deset, a na zahtjev i cijeli popis do granice. */
export function koliko(upit: unknown): number {
  const broj = typeof upit === 'string' && /^\d{1,4}$/.test(upit) ? Number(upit) : pravila.naLjestvici;
  return Math.min(Math.max(broj, 1), pravila.najviseNaPopisu);
}
