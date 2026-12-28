import { describe, expect, it, vi } from 'vitest';
import likovi from '../src/podaci/likovi.json';
import poziv from '../src/podaci/poziv.json';
import { sirinaTeksta } from '../src/grafika/font';
import { REDOSLIJED } from '../src/grafika/ploca';
import { prelomi } from '../src/sustavi/tekst';

// Širina slova ne ovisi o Phaseru, a on bez preglednika ne radi.
vi.mock('phaser', () => ({ default: {} }));

/** Ploča s razgovorom: širina teksta uz portret i bez njega, i koliko redaka stane. */
const SIRINA = { uzPortret: 246, bezPortreta: 282 };
const REDAKA = 3;
const EKRAN = 320;

const redci: { tko: string | null; tekst: string }[] = [...poziv.kuhinja.stol, ...poziv.kuhinja.ormar, ...poziv.dogovor.plan, ...poziv.dogovor.mama, ...poziv.polazak.redci];

describe('poziv iz Tokija', () => {
  it('govore i na pozornici stoje samo likovi koji postoje', () => {
    const imena = Object.keys(likovi);
    for (const { tko } of redci) if (tko !== null) expect(imena).toContain(tko);
    for (const { pozornica } of [poziv.kuhinja, poziv.dogovor, poziv.polazak]) for (const { lik } of pozornica.glumci as { lik: string }[]) expect(imena).toContain(lik);
  });

  it.each(redci)('stane u okvir: $tekst', ({ tko, tekst }) => {
    expect(prelomi(tekst, tko ? SIRINA.uzPortret : SIRINA.bezPortreta, sirinaTeksta).length).toBeLessThanOrEqual(REDAKA);
  });

  it('natpisi stanu na ekran, a ploča ima sva potrebna slova', () => {
    for (const redak of [poziv.kuhinja.natpis, ...poziv.ploca.tekst.split('\n')]) expect(sirinaTeksta(redak)).toBeLessThan(EKRAN - 20);
    for (const slovo of poziv.ploca.prije + poziv.ploca.poslije) expect(REDOSLIJED).toContain(slovo);
    expect(poziv.ploca.prije.length).toBeLessThanOrEqual(poziv.ploca.poslije.length);
  });

  it('adresa nastavka je prazna ili potpuna', () => {
    expect(poziv.nastavakAdresa).toMatch(/^$|^https:\/\//);
  });
});
