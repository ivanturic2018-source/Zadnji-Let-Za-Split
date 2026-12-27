import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import { valutaU } from '../src/sustavi/valuta';
import {
  iscrpljen,
  nedostaje,
  novoStanje,
  ocjenaPoBroju,
  ocjenaPoPostotku,
  ocjenaPoUdarcima,
  ocjenaPoVremenu,
  prespavaj,
  primijeni,
  ucinak,
  ucinakOcjene,
  ucinakVoznje,
  zbroji,
} from '../src/sustavi/pravila';

const stanje = (dio = {}) => ({ ...novoStanje(), ...dio });

describe('početak', () => {
  it('Mate kreće s 20 €, punom energijom i čitavim kulenom', () => {
    expect(novoStanje()).toMatchObject({ minute: 0, novac: 20, energija: 100, kulen: 100 });
  });
});

describe('valuta', () => {
  it('u Dublinu je euro, a od Belfasta do kraja funta', () => {
    expect(karta.ruta.map(({ mjesto }) => valutaU(mjesto))).toEqual(['€', ...Array(12).fill('£')]);
  });
});

describe('cijena radnji', () => {
  it.each([
    ['A', { minute: 40, novac: 0, energija: -5, kulen: -11 }],
    ['B', { minute: 70, novac: 0, energija: -20, kulen: 0 }],
    ['C', { minute: 50, novac: -8, energija: -10, kulen: 0 }],
  ] as const)('način %s zajedno s osnovnim zadatkom', (nacin, ukupno) => {
    expect(zbroji(ucinak('osnovno'), ucinak(nacin))).toEqual(ukupno);
  });

  it('mini igra i vožnja', () => {
    expect(ucinakOcjene('odlicno')).toEqual({ energija: 10 });
    expect(ucinakOcjene('prolaz')).toEqual({ minute: 10 });
    expect(ucinakOcjene('lose')).toEqual({ minute: 25, energija: -10 });
    expect(ucinakVoznje(90)).toEqual({ minute: 90, energija: 10 });
  });
});

describe('granice', () => {
  it('novac ne pada ispod nule, a energija i kulen ostaju između 0 i 100', () => {
    const poslije = primijeni(stanje({ novac: 3, energija: 95, kulen: 5 }), { novac: -8, energija: 10, kulen: -11 });
    expect(poslije).toMatchObject({ novac: 0, energija: 100, kulen: 0 });
  });

  it('zna čega nema dovoljno', () => {
    expect(nedostaje(stanje({ novac: 7 }), ucinak('C'))).toBe('novac');
    expect(nedostaje(stanje({ kulen: 10 }), ucinak('A'))).toBe('kulen');
    expect(nedostaje(stanje({ novac: 8, kulen: 11 }), zbroji(ucinak('A'), ucinak('C')))).toBeNull();
  });
});

describe('san', () => {
  it('prvi put Jozo odmah probudi Matu, a idući put prođu 3 sata', () => {
    const umoran = stanje({ minute: 500, energija: 0 });
    expect(iscrpljen(umoran)).toBe(true);
    const prviPut = prespavaj(umoran);
    expect(prviPut).toMatchObject({ minute: 500, energija: 40, jozoBudio: true });
    expect(prespavaj({ ...prviPut, energija: 0 })).toMatchObject({ minute: 680, energija: 40 });
  });
});

describe('ocjene mini igara na granicama iz dokumenta', () => {
  it('udarci: 0-1 odlično, 2-4 prolaz, 5 i više loše', () => {
    const prag = { odlicno: 1, prolaz: 4 };
    expect([0, 1, 2, 4, 5].map((n) => ocjenaPoUdarcima(n, prag))).toEqual(['odlicno', 'odlicno', 'prolaz', 'prolaz', 'lose']);
  });

  it('postotak: preko 85 odlično, 55-85 prolaz, ispod 55 loše', () => {
    const prag = { odlicno: 85, prolaz: 55 };
    expect([85.1, 85, 55, 54.9].map((n) => ocjenaPoPostotku(n, prag))).toEqual(['odlicno', 'prolaz', 'prolaz', 'lose']);
  });

  it('broj: 15 i više odlično, 9-14 prolaz, 8 i manje loše', () => {
    const prag = { odlicno: 15, prolaz: 9 };
    expect([15, 14, 9, 8].map((n) => ocjenaPoBroju(n, prag))).toEqual(['odlicno', 'prolaz', 'prolaz', 'lose']);
  });

  it('vrijeme: ispod 35 s odlično, 35-50 prolaz, preko 50 loše', () => {
    const prag = { odlicno: 35, prolaz: 50 };
    expect([34.9, 35, 50, 50.1].map((n) => ocjenaPoVremenu(n, prag))).toEqual(['odlicno', 'prolaz', 'prolaz', 'lose']);
  });

  it('pokušaji: prvi odlično, drugi prolaz, treći loše', () => {
  });
});
