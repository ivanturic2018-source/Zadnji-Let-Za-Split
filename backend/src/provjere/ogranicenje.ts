import type { RequestHandler } from 'express';

interface Ogranicenje {
  najvise: number;
  uSekundi: number;
  /** Trenutno vrijeme u milisekundama; u testovima se zamijeni. */
  sada?: () => number;
}

/** Najviše zadani broj zahtjeva s iste adrese u kliznom razdoblju. Broje se i neispravni. */
export function ogranici({ najvise, uSekundi, sada = Date.now }: Ogranicenje): RequestHandler {
  const razdoblje = uSekundi * 1000;
  /** Vremena nedavnih zahtjeva po adresi; drže se samo u memoriji. */
  const zahtjevi = new Map<string, number[]>();
  let iducaCistka = 0;

  return (zahtjev, odgovor, dalje) => {
    const t = sada();
    const vrijedi = (vrijeme: number) => vrijeme > t - razdoblje;
    if (t >= iducaCistka) {
      for (const [adresa, vremena] of zahtjevi) if (!vremena.some(vrijedi)) zahtjevi.delete(adresa);
      iducaCistka = t + razdoblje;
    }

    const adresa = zahtjev.ip ?? 'nepoznato';
    const nedavni = (zahtjevi.get(adresa) ?? []).filter(vrijedi);
    if (nedavni.length >= najvise) {
      const cekaj = Math.ceil((nedavni[0]! + razdoblje - t) / 1000);
      odgovor.set('Retry-After', String(cekaj)).status(429);
      odgovor.json({ greska: `Previše slanja. Pokušaj ponovno za ${cekaj} s.` });
      return;
    }
    nedavni.push(t);
    zahtjevi.set(adresa, nedavni);
    dalje();
  };
}
