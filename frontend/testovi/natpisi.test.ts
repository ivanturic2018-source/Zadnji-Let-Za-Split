import { describe, expect, it, vi } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import poslovi from '../src/podaci/poslovi.json';
import pravila from '../src/podaci/pravila.json';
import voznje from '../src/podaci/voznje.json';
import { sirinaTeksta } from '../src/grafika/font';
import { STUPCI } from '../src/sucelje/stupci';
import { MJESTA } from '../src/sustavi/mjesto';
import { tekstoviMjesta } from '../src/sustavi/razgovori';
import { popuni } from '../src/sustavi/tekst';

// Širina slova ne ovisi o Phaseru, a on bez preglednika ne radi.
vi.mock('phaser', () => ({ default: {} }));

/** Gdje u retku počinje natpis i koliko prije prve cijene mora završiti. */
const POCETAK = 20;
const RAZMAK = 4;
/** Koliko stane na ploču, od početka teksta do desnog ruba. */
const PLOCA = 276;
const najvise = (cijena: object) => Math.min(POCETAK + PLOCA, ...Object.entries(STUPCI).filter(([sto]) => (cijena as Record<string, number>)[sto]).map(([, x]) => x)) - POCETAK - RAZMAK;
const preduga = (tekst: string, sirina: number) => tekst.split('\n').filter((redak) => sirinaTeksta(redak) > sirina);

describe('natpisi stanu u svoje mjesto', () => {
  it.each([...MJESTA])('%s: odgovori ne ulaze u cijene, a upute ne izlaze s ploče', (mjesto) => {
    const { likovi, polazak } = tekstoviMjesta(mjesto);
    for (const razgovor of Object.values(likovi)) {
      if (!('izbor' in razgovor!)) continue;
      for (const nacin of ['A', 'B', 'C'] as const) expect(preduga(razgovor.izbor[nacin].natpis, najvise(pravila.radnje[nacin])), nacin).toEqual([]);
    }
    const posao = poslovi[mjesto];
    for (const tekst of [polazak.kreni, polazak.zaglavlje, popuni(posao.upute, posao), popuni(posao.uputeDodir, posao)]) expect(preduga(tekst, PLOCA)).toEqual([]);
  });

  it.each(Object.entries(voznje))('vožnja %s: odgovori ne ulaze u cijene', (_iz, { pitanje, odgovori }) => {
    expect(preduga(pitanje, PLOCA)).toEqual([]);
    for (const { natpis, ucinak } of odgovori) expect(preduga(natpis, najvise(ucinak))).toEqual([]);
  });

  it('upute i komentari mini igara stanu na ploču', () => {
    for (const igra of Object.values(miniigre)) {
      if (!('upute' in igra)) continue;
      for (const tekst of [popuni(igra.upute, igra), popuni(igra.uputeDodir, igra), ...Object.values(igra.komentari)]) expect(preduga(tekst, PLOCA)).toEqual([]);
    }
  });
});
