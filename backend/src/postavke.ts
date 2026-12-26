import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const MAPA = resolve(import.meta.dirname, '..');

export interface Postavke {
  port: number;
  /** Adresa igre, npr. "http://localhost:5174", bez kose crte na kraju. */
  frontend: string;
  /** Puna putanja do datoteke baze. */
  baza: string;
}

/** Provjerava vrijednosti iz .env datoteke, da se greška vidi odmah pri pokretanju. */
export function procitajPostavke(env: Record<string, string | undefined>): Postavke {
  const port = Number(env.PORT ?? 3002);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT mora biti broj od 1 do 65535, a piše "${env.PORT}".`);
  }

  const adresa = env.FRONTEND_ADRESA;
  if (!adresa) throw new Error('U .env datoteci nedostaje FRONTEND_ADRESA, npr. http://localhost:5174');
  // Preglednik u zaglavlju Origin šalje samo protokol, ime i port.
  const url = URL.canParse(adresa) ? new URL(adresa) : undefined;
  if (!url || !['http:', 'https:'].includes(url.protocol)) {
    throw new Error(`FRONTEND_ADRESA mora biti puna adresa, npr. http://localhost:5174, a piše "${adresa}".`);
  }

  return { port, frontend: url.origin, baza: resolve(MAPA, env.BAZA ?? 'ljestvica.db') };
}

export function ucitajPostavke(): Postavke {
  const datoteka = resolve(MAPA, '.env');
  if (existsSync(datoteka)) process.loadEnvFile(datoteka);
  return procitajPostavke(process.env);
}
