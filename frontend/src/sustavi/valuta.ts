import karta from '../podaci/karta.json';

/** U Dublinu se plaća eurima, a od Belfasta funtama. Iznos ostaje isti: mijenja se po maminom tečaju. */
export function valutaU(mjesto: string): string {
  return karta.ruta.find((m) => m.mjesto === mjesto)?.valuta ?? karta.ruta.at(-1)!.valuta;
}
