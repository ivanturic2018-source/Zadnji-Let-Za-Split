import { describe, expect, it } from 'vitest';
import tekstovi from '../../frontend/src/podaci/ljestvica.json' with { type: 'json' };
import { oblikuj } from '../../feedback/preuzmi.mts';
import pravila from '../src/pravila.json' with { type: 'json' };
import { provjeriKomentar } from '../src/provjere/komentar.ts';

const provjeri = (komentar: unknown) => provjeriKomentar({ nadimak: 'Mate', komentar });

describe('komentar', () => {
  it('smije imati interpunkciju, kvačice i sličice, a duljina se broji po znakovima', () => {
    for (const komentar of ['Odlično! Čak i "Blokovi" <3', 'Jozo 🐓', '🐓'.repeat(200)]) {
      expect(provjeri(komentar)).toEqual({ unos: { nadimak: 'Mate', komentar } });
    }
  });

  it('postaje jedan redak bez nevidljivih znakova', () => {
    expect(provjeri('  Dobra\r\nigra\u0000 \u202Eza\u200B  sve ')).toEqual({ unos: { nadimak: 'Mate', komentar: 'Dobra igra za sve' } });
  });

  it.each([['prazan', '  '], ['jedan znak', 'a'], ['predug', 'a'.repeat(201)], ['nevidljiv', '\u200B\u200B\u200B'], ['broj', 5], ['nema ga', undefined]])(
    'odbija: %s',
    (_opis, komentar) => expect(provjeri(komentar)).toEqual({ greska: expect.stringMatching(/komentar/i) }),
  );

  it('traži ispravan nadimak i objekt', () => {
    expect(provjeriKomentar({ komentar: 'Dobro' })).toEqual({ greska: 'Nedostaje nadimak.' });
    for (const tijelo of [null, [], 'Dobro']) expect(provjeriKomentar(tijelo)).toHaveProperty('greska');
  });

  it('igra ima iste granice', () => {
    expect(tekstovi.komentar).toMatchObject(pravila.komentar);
    expect(tekstovi.nadimak).toEqual(pravila.nadimak);
  });
});

describe('datoteka u mapi feedback', () => {
  it('ima ime, vrijeme i tekst svakog komentara', () => {
    const tekst = oblikuj([{ nadimak: 'Đuro', komentar: 'Najbolji kulen.', vrijeme_unosa: '2026-12-25T21:30:00Z' }]);
    expect(tekst).toMatch(/^Komentari igrača: 1\n\nĐuro, .*22:30\nNajbolji kulen\.\n$/);
    expect(oblikuj([])).toContain('Još nema komentara.');
  });
});
