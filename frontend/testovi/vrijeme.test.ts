import { describe, expect, it } from 'vitest';
import pravila from '../src/podaci/pravila.json';
import { tekstoviMjesta } from '../src/sustavi/razgovori';
import { danISat, dobaDana, doLeta, KONACNI_ROK, naVrijeme, PORUKA_O_ROKU, sat, trajanje, vazeciRok } from '../src/sustavi/vrijeme';

const ROK = 1760;

describe('sat u igri', () => {
  it('kreće 23. prosinca u 9:40', () => {
    expect(danISat(0)).toBe('23.12. 09:40');
    expect(sat(0)).toEqual({ sati: 9, minute: 40 });
  });

  it('u ponoć prelazi u Badnjak', () => {
    expect(danISat(859)).toBe('23.12. 23:59');
    expect(danISat(860)).toBe('24.12. 00:00');
  });

  it('let za Split je 24.12. u 15:00, a uz pahulju u 17:00', () => {
    expect(danISat(1760)).toBe('24.12. 15:00');
    expect(danISat(1880)).toBe('24.12. 17:00');
  });

  it('zna i dane nakon Božića, sve do nove godine', () => {
    expect(danISat(1880 + 24 * 60)).toBe('25.12. 17:00');
    expect(danISat(8 * 24 * 60 + 860)).toBe('1.1. 00:00');
  });
});

describe('trajanje', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1 h'],
    [75, '1 h 15 min'],
    [180, '3 h'],
    [ROK, '29 h 20 min'],
  ])('%i minuta piše se "%s"', (minute, tekst) => {
    expect(trajanje(minute)).toBe(tekst);
  });
});

describe('rok leta', () => {
  it('točno 1760 minuta još je na vrijeme, a minuta više nije', () => {
    expect(pravila.rok).toBe(ROK);
    expect(naVrijeme(ROK, ROK)).toBe(true);
    expect(naVrijeme(ROK + 1, ROK)).toBe(false);
  });

  it('pahulja u Llanfairu pomakne ga za dva sata, i na kraju vrijedi samo taj', () => {
    expect(vazeciRok({ obavljeno: ['belfast/mama'] })).toBe(ROK);
    expect(vazeciRok({ obavljeno: [PORUKA_O_ROKU.join('/')] })).toBe(KONACNI_ROK);
    expect(KONACNI_ROK).toBe(1880);
    expect(naVrijeme(1880)).toBe(true);
    expect(naVrijeme(1881)).toBe(false);
  });

  it('poruka o pahulji doista stiže u uvodu mjesta za koje je rok vezan', () => {
    const uvod = tekstoviMjesta(PORUKA_O_ROKU[0]).uvod.map(({ tekst }) => tekst).join(' ');
    expect(uvod).toContain('Let kasni dva sata. Pala je pahulja.');
  });

  it('traka pokazuje koliko je ostalo ili koliko Mate kasni', () => {
    expect(doLeta(0, ROK)).toBe('let za 29 h 20 min');
    expect(doLeta(ROK, ROK)).toBe('let za 0 min');
    expect(doLeta(ROK + 90, ROK)).toBe('kasniš 1 h 30 min');
  });
});

describe('doba dana', () => {
  // Zimi je dan kratak: noć 17-7 h, zora 7-8:30, dan 8:30-15:30, zalazak 15:30-17; igra kreće u 9:40.
  it.each([
    [0, 'dan'],
    [349, 'dan'],
    [350, 'zalazak'],
    [439, 'zalazak'],
    [440, 'noc'],
    [860, 'noc'],
    [1279, 'noc'],
    [1280, 'zora'],
    [1369, 'zora'],
    [1370, 'dan'],
    [1760, 'dan'],
    [1880, 'noc'],
  ])('nakon %i minuta je %s', (minute, doba) => {
    expect(dobaDana(minute)).toBe(doba);
  });
});
