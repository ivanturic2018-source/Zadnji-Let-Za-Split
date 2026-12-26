/** Umjesto "{ime}" u predlošku iz podataka upiše vrijednost tog imena. */
export function popuni(predlozak: string, vrijednosti: object): string {
  const po = vrijednosti as Record<string, unknown>;
  return predlozak.replace(/\{(\w+)\}/g, (oznaka, ime: string) => String(po[ime] ?? oznaka));
}

export interface RedakTeksta {
  tekst: string;
  /** Redni broj prvog znaka u cijelom tekstu. */
  od: number;
}

/** Dijeli tekst na retke zadane širine: između riječi, a predugačku riječ bilo gdje. */
export function prelomi(tekst: string, sirina: number, mjeri: (tekst: string) => number): RedakTeksta[] {
  const znakovi = [...tekst];
  const redci: RedakTeksta[] = [];
  let od = 0;
  let nakonRazmaka = 0;
  const zavrsi = (kraj: number) => {
    redci.push({ tekst: znakovi.slice(od, kraj).join(''), od });
    od = kraj;
  };
  znakovi.forEach((znak, i) => {
    // Razmak smije stršiti preko ruba, jer se ne vidi.
    if (znak === ' ') nakonRazmaka = i + 1;
    else if (i > od && mjeri(znakovi.slice(od, i + 1).join('')) > sirina) zavrsi(nakonRazmaka > od ? nakonRazmaka : i);
  });
  zavrsi(znakovi.length);
  return redci;
}

/** "Jozo" u bilo kojem padežu dobije titulu ispred sebe, ali nikad dvaput. */
export function dodajTitulu(tekst: string): string {
  return tekst.replace(/(?<!Sir )(?<![a-zčćžšđ])Joz(o|e|i|u|om)(?![a-zčćžšđ])/gi, (ime) => `Sir ${ime}`);
}
