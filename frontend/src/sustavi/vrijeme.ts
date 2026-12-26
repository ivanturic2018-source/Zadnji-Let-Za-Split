import pravila from '../podaci/pravila.json';
import sucelje from '../podaci/sucelje.json';
import type { Stanje } from './pravila';
import { popuni } from './tekst';

const DAN = 24 * 60;

export type DobaDana = 'zalazak' | 'noc' | 'zora' | 'dan' | 'kisa';

/** Rok koji vrijedi na kraju: svatko tko stigne na aerodrom prošao je Llanfair. */
export const KONACNI_ROK = pravila.noviRok;
/** Pod ovim se imenom pamti da je stigla poruka: "Let kasni dva sata. Pala je pahulja." */
export const PORUKA_O_ROKU = ['llanfair', 'rok'] as const;

/** Let je u 15:00, a od poruke u Llanfairu u 17:00. */
export function vazeciRok({ obavljeno }: Pick<Stanje, 'obavljeno'>): number {
  return obavljeno.includes(PORUKA_O_ROKU.join('/')) ? pravila.noviRok : pravila.rok;
}

/** Minute od ponoći za trenutak u igri. */
function odPonoci(minute: number): number {
  return (pravila.polazakMinuta + minute) % DAN;
}

export function sat(minute: number): { sati: number; minute: number } {
  const m = odPonoci(minute);
  return { sati: Math.floor(m / 60), minute: m % 60 };
}

/** Npr. "23.12. 09:40". */
export function danISat(minute: number): string {
  const dan = Math.floor((pravila.polazakMinuta + minute) / DAN);
  const { dan: prvi, mjesec } = pravila.prviDan;
  // Godina služi samo da kalendar zna prijeći u siječanj.
  const datum = new Date(Date.UTC(2026, mjesec - 1, prvi + dan));
  const s = sat(minute);
  const dvije = (n: number) => String(n).padStart(2, '0');
  return `${datum.getUTCDate()}.${datum.getUTCMonth() + 1}. ${dvije(s.sati)}:${dvije(s.minute)}`;
}

/** Npr. "22 h 5 min", "3 h" ili "45 min". */
export function trajanje(minute: number): string {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  return [h ? `${h} h` : '', m || !h ? `${m} min` : ''].filter(Boolean).join(' ');
}

export function naVrijeme(minute: number, rok = KONACNI_ROK): boolean {
  return minute <= rok;
}

/** Koliko je ostalo do leta ili koliko Mate već kasni. */
export function doLeta(minute: number, rok = KONACNI_ROK): string {
  return naVrijeme(minute, rok)
    ? popuni(sucelje.rok.ostalo, { trajanje: trajanje(rok - minute) })
    : popuni(sucelje.rok.kasni, { trajanje: trajanje(minute - rok) });
}

/** @param mjesto U Manchesteru i Birminghamu je i po danu sivo, a pod zemljom je uvijek isto: gore samo lampe. */
export function dobaDana(minute: number, mjesto = ''): DobaDana {
  const m = odPonoci(minute);
  const doba = pravila.dobaDana.findLast((d) => m >= d.od)!.doba as DobaDana;
  const { kisa } = pravila;
  if (pravila.podZemljom.includes(mjesto)) return 'zalazak';
  if (kisa.mjesta.includes(mjesto) && kisa.umjesto.includes(doba)) return 'kisa';
  return doba;
}
