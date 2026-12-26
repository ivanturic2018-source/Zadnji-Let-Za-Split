import { describe, expect, it } from 'vitest';
import karta from '../../frontend/src/podaci/karta.json' with { type: 'json' };
import mjesta from '../../frontend/src/podaci/mjesta.json' with { type: 'json' };
import pravilaIgre from '../../frontend/src/podaci/pravila.json' with { type: 'json' };
import { izracunajBodove } from '../src/bodovi.ts';
import { procitajPostavke } from '../src/postavke.ts';
import pravila from '../src/pravila.json' with { type: 'json' };
import { provjeriRezultat } from '../src/provjere/rezultat.ts';

const primjer = { nadimak: 'Mate', minute: 1670, kulen: 78, suveniri: 7, mamaPozivi: 5, odlicneMiniIgre: 4 };
/** Točno ono što piše u poglavlju 14. */
const izDokumenta = {
  nadimak: 'Mate', minute: 1790, kulen: 78, suveniri: 1, mamaPozivi: 1, odlicneMiniIgre: 1,
  put: { dublin: { nacin: 'B', ocjena: 'odlicno', suvenir: true, mama: true } },
};

describe('bodovi', () => {
  it('primjer iz dokumenta prolazi provjeru i vrijedi 1085', () => {
    expect(provjeriRezultat(izDokumenta)).toEqual({ rezultat: izDokumenta });
    expect(izracunajBodove(izDokumenta)).toBe(780 + 180 + 50 + 25 + 50);
    expect(izracunajBodove(primjer)).toBe(780 + 420 + 350 + 125 + 200);
  });

  it('najviše ih je 3075', () => {
    const sve = { minute: 1510, kulen: 100, suveniri: 12, mamaPozivi: 11, odlicneMiniIgre: 12 };
    expect(izracunajBodove(sve)).toBe(3075);
  });

  it.each([
    [1510, 600],
    [1580, 600],
    [1581, 598],
    [1879, 2],
    [1880, 0],
    [1881, 0],
    [10000, 0],
  ])('dolazak nakon %i minuta vrijedi %i', (minute, bodovi) => {
    expect(izracunajBodove({ minute, kulen: 0, suveniri: 0, mamaPozivi: 0, odlicneMiniIgre: 0 })).toBe(bodovi);
  });

  it('ista su pravila kao u igri', () => {
    expect(pravilaIgre.noviRok).toBe(pravila.rok);
    expect(pravilaIgre.bodovi).toMatchObject(pravila.bodovi);
  });
});

describe('nadimak', () => {
  it.each(['Mo', 'Đuro_99', 'Baka-Marica', 'Čobanin Mile', 'petnaestslova15'])('prihvaća "%s"', (nadimak) => {
    expect(provjeriRezultat({ ...primjer, nadimak })).toMatchObject({ rezultat: { nadimak } });
  });

  it.each([
    ['prekratak', 'M'],
    ['predug', 'šesnaestslova016'],
    ['prazan', ''],
    ['samo razmaci', '     '],
    ['oznake', '<b>Mate</b>'],
    ['navodnik', "Mate'; --"],
    ['novi red', 'Mate\nMate'],
    ['sličica', 'Mate🚌'],
    ['nevidljiv znak', 'Ma\u200Bte'],
    ['broj umjesto teksta', 1234],
    ['nedostaje', undefined],
  ])('odbija: %s', (_opis, nadimak) => {
    expect(provjeriRezultat({ ...primjer, nadimak })).toEqual({ greska: expect.stringMatching(/nadimak/i) });
  });

  it('miče razmake s ruba i ujednačuje zapis kvačica', () => {
    expect(provjeriRezultat({ ...primjer, nadimak: '  C\u030Cobi ' })).toMatchObject({ rezultat: { nadimak: 'Čobi' } });
  });
});

describe('brojke', () => {
  it.each([
    ['minute', 1510, 10000],
    ['kulen', 0, 100],
    ['suveniri', 0, 12],
    ['mamaPozivi', 0, 11],
    ['odlicneMiniIgre', 0, 12],
  ])('%s: od %i do %i', (polje, od, najvise) => {
    for (const broj of [od, najvise]) expect(provjeriRezultat({ ...primjer, [polje]: broj })).toHaveProperty('rezultat');
    for (const broj of [od - 1, najvise + 1, od + 0.5, String(od), null, undefined, NaN]) {
      expect(provjeriRezultat({ ...primjer, [polje]: broj })).toEqual({
        greska: `Polje "${polje}" mora biti cijeli broj od ${od} do ${najvise}.`,
      });
    }
  });

  it('višak polja se zanemari', () => {
    expect(provjeriRezultat({ ...primjer, bodovi: 99999, id: 1 })).toEqual({ rezultat: primjer });
  });

  it.each([undefined, null, 'Mate', 7, [primjer]])('odbija ono što nije objekt: %j', (tijelo) => {
    expect(provjeriRezultat(tijelo)).toHaveProperty('greska');
  });
});

describe('postavke iz .env datoteke', () => {
  it('adresu igre svodi na ono što preglednik šalje', () => {
    expect(procitajPostavke({ FRONTEND_ADRESA: 'http://localhost:5174/' })).toMatchObject({
      port: 3002,
      frontend: 'http://localhost:5174',
    });
  });

  it.each([
    ['nema adrese', {}],
    ['zvjezdica nije adresa', { FRONTEND_ADRESA: '*' }],
    ['adresa bez protokola', { FRONTEND_ADRESA: 'localhost:5174' }],
    ['krivi port', { FRONTEND_ADRESA: 'http://localhost:5174', PORT: 'abc' }],
  ])('odbija: %s', (_opis, env) => {
    expect(() => procitajPostavke(env)).toThrow();
  });
});

describe('put', () => {
  const dionica = { nacin: 'B', ocjena: 'odlicno', suvenir: true, mama: true };
  const osnova = { ...primjer, suveniri: 1, mamaPozivi: 1, odlicneMiniIgre: 1 };

  it('prihvaća poznata mjesta i odbacuje nepoznata polja', () => {
    expect(provjeriRezultat({ ...osnova, put: { manchester: { ...dionica, visak: '<b>' } } })).toEqual({
      rezultat: { ...osnova, put: { manchester: dionica } },
    });
  });

  it.each<[string, unknown]>([
    ['nije objekt', 'manchester'],
    ['prazan zapis', null],
    ['nepoznato mjesto', { atlantida: dionica }],
    ['ime koje postoji na svakom objektu', { constructor: dionica }],
    ['nepoznat način', { manchester: { ...dionica, nacin: 'D' } }],
    ['nepoznata ocjena', { manchester: { ...dionica, ocjena: 'super' } }],
    ['suvenir koji nije da ili ne', { manchester: { ...dionica, suvenir: 1 } }],
    ['ne slaže se s brojem suvenira', { manchester: { ...dionica, suvenir: false } }],
    ['ne slaže se s brojem poziva', { manchester: { ...dionica, mama: false } }],
    ['ne slaže se s brojem odličnih igara', { manchester: { ...dionica, ocjena: 'lose' } }],
    ['mamin poziv na aerodromu', { aerodrom: dionica }],
    ['mjesto iz prve igre', { vukovar: dionica }],
    ['tajni level', { stonehenge: dionica }],
  ])('odbija: %s', (_opis, put) => {
    expect(provjeriRezultat({ ...osnova, put })).toEqual({ greska: 'Podaci o putu nisu ispravni.' });
  });

  it('mjesta, načini i ocjene isti su kao u igri', () => {
    expect(pravila.mjesta).toEqual(karta.ruta.map((m) => m.mjesto));
    expect(pravila.ocjene).toEqual(Object.keys(pravilaIgre.miniIgre));
    expect(pravila.bezMaminaPoziva).toEqual(Object.entries(mjesta).filter(([, m]) => !('mamaZoveX' in m)).map(([ime]) => ime));
    expect(pravila.granice.mamaPozivi.do).toBe(pravila.mjesta.length - pravila.bezMaminaPoziva.length);
    for (const nacin of pravila.nacini) expect(pravilaIgre.radnje).toHaveProperty(nacin);
  });
});
