import { afterEach, describe, expect, it, vi } from 'vitest';
import { provjeriRezultat } from '../../backend/src/provjere/rezultat';
import { izracunajBodove as bodoviBackenda } from '../../backend/src/bodovi';
import { adresaLjestvice, greskaNadimka, rezultatIz, vezaPremaLjestvici } from '../src/api/ljestvica';
import { izracunajBodove } from '../src/sustavi/bodovi';
import { novoStanje, type Stanje } from '../src/sustavi/pravila';

const stanje: Stanje = {
  ...novoStanje(),
  minute: 1670,
  kulen: 78,
  suveniri: ['dublin', 'belfast'],
  mamaPozivi: ['dublin'],
  miniIgre: { dublin: 'odlicno', belfast: 'lose' },
  odluke: { dublin: 'A', belfast: 'C' },
};
const veza = vezaPremaLjestvici('http://localhost:3002/');
const odgovori = (status: number, sadrzaj: unknown) => {
  const lazni = vi.fn(async (_adresa: string, _zahtjev?: RequestInit) => new Response(JSON.stringify(sadrzaj), { status }));
  vi.stubGlobal('fetch', lazni);
  return lazni;
};
afterEach(() => vi.unstubAllGlobals());

describe('igra i backend se slažu', () => {
  it('backend prihvaća ono što igra šalje i daje iste bodove', () => {
    const rezultat = rezultatIz(stanje, 'Mate');
    expect(rezultat.put.belfast).toEqual({ nacin: 'C', ocjena: 'lose', suvenir: true, mama: false });
    expect(provjeriRezultat(rezultat)).toEqual({ rezultat });
    expect(bodoviBackenda(rezultat)).toBe(izracunajBodove(stanje).ukupno);
  });

  it.each(['Mo', 'M', 'Đuro_99', 'petnaestslova15', 'šesnaestslova016', 'Mate!', '<b>', 'Čobanin Mile', '', 'Ma🚌'])(
    'isto sude o nadimku "%s"',
    (nadimak) => {
      const naBackendu = 'rezultat' in provjeriRezultat(rezultatIz(stanje, nadimak));
      expect(greskaNadimka(nadimak) === null).toBe(naBackendu);
    },
  );
});

describe('veza prema ljestvici', () => {
  it('šalje rezultat na adresu iz .env', async () => {
    const fetch = odgovori(201, { mjesto: 3, bodovi: 1100 });
    expect(await veza.posalji(rezultatIz(stanje, 'Mate'))).toEqual({ vrsta: 'ok', podaci: { mjesto: 3, bodovi: 1100 } });
    const [adresa, zahtjev] = fetch.mock.calls[0]!;
    expect(adresa).toBe('http://localhost:3002/api/rezultati');
    expect(JSON.parse(zahtjev!.body as string)).toEqual(rezultatIz(stanje, 'Mate'));
  });

  it('šalje komentar na zasebnu adresu', async () => {
    const fetch = odgovori(201, { ok: true });
    expect(await veza.komentiraj('Mate', 'Kulen!')).toMatchObject({ vrsta: 'ok' });
    const [adresa, zahtjev] = fetch.mock.calls[0]!;
    expect(adresa).toBe('http://localhost:3002/api/komentari');
    expect(JSON.parse(zahtjev!.body as string)).toEqual({ nadimak: 'Mate', komentar: 'Kulen!' });
    odgovori(404, { greska: 'Ta adresa ne postoji.' });
    expect(await veza.komentiraj('Mate', 'Kulen!')).toEqual({ vrsta: 'nedostupno' });
    expect(await vezaPremaLjestvici(undefined).komentiraj('Mate', 'Kulen!')).toEqual({ vrsta: 'nedostupno' });
  });

  it('čita cijeli popis, i stare rezultate bez puta, a pokvaren put odbije', async () => {
    const redak = { mjesto: 1, nadimak: 'Mate', minute: 1670, kulen: 78, bodovi: 1100, suveniri: 2, mamaPozivi: 1 };
    const put = rezultatIz(stanje, 'Mate').put;
    const fetch = odgovori(200, [redak, { ...redak, mjesto: 2, uneseno: '2026-12-25T18:00:00Z', put }]);
    expect(await veza.najbolji()).toMatchObject({ vrsta: 'ok', podaci: [redak, { put: { dublin: { nacin: 'A' } } }] });
    expect(fetch.mock.calls[0]![0]).toBe('http://localhost:3002/api/rezultati?koliko=100');
    odgovori(200, [{ ...redak, put: { dublin: { nacin: 'X', suvenir: true, mama: true } } }]);
    expect(await veza.najbolji()).toEqual({ vrsta: 'nedostupno' });
  });

  it('prenosi poruku kad backend odbije', async () => {
    odgovori(429, { greska: 'Previše slanja.' });
    expect(await veza.posalji(rezultatIz(stanje, 'Mate'))).toEqual({ vrsta: 'odbijeno', greska: 'Previše slanja.' });
  });

  it('ugašen, pokvaren ili tuđi poslužitelj znači samo da ljestvice nema', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    expect(await veza.najbolji()).toEqual({ vrsta: 'nedostupno' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>')));
    expect(await veza.najbolji()).toEqual({ vrsta: 'nedostupno' });
    for (const [status, sadrzaj] of [[500, { greska: 'kvar' }], [200, [{ nadimak: 7 }]], [200, {}]] as const) {
      odgovori(status, sadrzaj);
      expect(await veza.najbolji()).toEqual({ vrsta: 'nedostupno' });
    }
  });

  it('s mobitela ide preko adrese s koje je igra otvorena', () => {
    const env = 'http://localhost:3002';
    const stranica = (adresa: string) => new URL(adresa);
    expect(adresaLjestvice(env, stranica('http://localhost:5174'))).toBe(env);
    expect(adresaLjestvice(env, stranica('http://192.168.1.20:5174'))).toBe('http://192.168.1.20:5174');
    expect(adresaLjestvice('https://ljestvica.hr', stranica('https://igra.hr'))).toBe('https://ljestvica.hr');
    expect(adresaLjestvice(env)).toBe(env);
    expect(adresaLjestvice(undefined, stranica('http://192.168.1.20:5174'))).toBeUndefined();
  });

  it('bez adrese ni ne pokušava', async () => {
    const fetch = odgovori(200, []);
    expect(await vezaPremaLjestvici(undefined).najbolji()).toEqual({ vrsta: 'nedostupno' });
    expect(fetch).not.toHaveBeenCalled();
  });
});
