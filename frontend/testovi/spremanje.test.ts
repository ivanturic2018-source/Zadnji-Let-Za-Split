import { beforeEach, describe, expect, it } from 'vitest';
import { obrisi, pohraniSamoUMemoriju, procitaj, zapisi } from '../src/sustavi/pohrana';
import { provjeriPostavke } from '../src/sustavi/postavke';
import { novoStanje, type Stanje } from '../src/sustavi/pravila';
import { obrisiIgru, provjeriZapis, spremiIgru, ucitajIgru } from '../src/sustavi/spremanje';
import { izracunajBodove } from '../src/sustavi/bodovi';
import { voznjaIz } from '../src/sustavi/voznje';
import { preskoceno } from '../src/sustavi/zavrsetak';
import { dodajUZbirku, provjeriZbirku, ucitajZbirku } from '../src/sustavi/zbirka';

pohraniSamoUMemoriju();

const stanje: Stanje = {
  ...novoStanje(),
  minute: 742,
  novac: 14,
  energija: 65,
  kulen: 78,
  jozoBudio: true,
  odluke: { dublin: 'A', belfast: 'C' },
  obavljeno: ['dublin/slavko', 'belfast/posao'],
  mamaPozivi: ['dublin'],
  suveniri: ['dublin', 'belfast'],
  miniIgre: { dublin: 'odlicno', belfast: 'lose' },
};
const zapis = { verzija: 1, mjesto: 'edinburgh', gotovaMiniIgra: false, stanje };

beforeEach(() => {
  obrisiIgru();
  obrisi('zbirka');
});

describe('spremljena igra', () => {
  it('vrati se ista kakva je spremljena', () => {
    expect(ucitajIgru()).toEqual({ vrsta: 'nema' });
    spremiIgru({ mjesto: 'edinburgh', gotovaMiniIgra: true, stanje });
    expect(ucitajIgru()).toEqual({ vrsta: 'igra', mjesto: 'edinburgh', gotovaMiniIgra: true, stanje });
    obrisiIgru();
    expect(ucitajIgru()).toEqual({ vrsta: 'nema' });
  });

  it('pamti i mjesto na mapi, a stara igra bez njega i dalje vrijedi', () => {
    spremiIgru({ mjesto: 'edinburgh', gotovaMiniIgra: false, x: 412, stanje });
    expect(ucitajIgru()).toMatchObject({ vrsta: 'igra', x: 412 });
    expect(provjeriZapis(zapis)).not.toHaveProperty('x');
  });

  it.each<[string, unknown]>([
    ['položaj koji nije broj', { ...zapis, x: 'lijevo' }],
    ['nije objekt', 'kulen'],
    ['nečitljiv JSON', null],
    ['prazan objekt', {}],
    ['druga verzija', { ...zapis, verzija: 99 }],
    ['nepoznato mjesto', { ...zapis, mjesto: 'atlantida' }],
    ['ime koje postoji na svakom objektu', { ...zapis, mjesto: 'constructor' }],
    ['nema stanja', { ...zapis, stanje: undefined }],
    ['tekst umjesto broja', { ...zapis, stanje: { ...stanje, minute: '742' } }],
    ['negativno vrijeme', { ...zapis, stanje: { ...stanje, minute: -1 } }],
    ['decimalan novac', { ...zapis, stanje: { ...stanje, novac: 1.5 } }],
    ['previše kulena', { ...zapis, stanje: { ...stanje, kulen: 101 } }],
    ['nepoznat način', { ...zapis, stanje: { ...stanje, odluke: { dublin: 'D' } } }],
    ['nepoznata ocjena', { ...zapis, stanje: { ...stanje, miniIgre: { dublin: 'super' } } }],
    ['isti suvenir dvaput', { ...zapis, stanje: { ...stanje, suveniri: ['dublin', 'dublin'] } }],
    ['popis koji nije popis', { ...zapis, stanje: { ...stanje, mamaPozivi: 'dublin' } }],
  ])('oštećena se prepozna: %s', (_opis, vrijednost) => {
    expect(provjeriZapis(vrijednost)).toEqual({ vrsta: 'ostecena' });
  });

  it('ona od prije podzemlja i Birminghama i dalje se učita, a preskočeni level ne donosi bodove', () => {
    const put = ['dublin', 'belfast', 'loch-ness', 'edinburgh', 'manchester'];
    const stara = {
      verzija: 1, mjesto: 'llanfair', gotovaMiniIgra: true,
      stanje: { ...stanje, suveniri: put, mamaPozivi: put, odluke: Object.fromEntries(put.map((m) => [m, 'B'])), miniIgre: Object.fromEntries(put.map((m) => [m, 'odlicno'])) },
    };
    const zapisana = provjeriZapis(stara);
    expect(zapisana).toMatchObject({ vrsta: 'igra', mjesto: 'llanfair', stanje: stara.stanje });
    // Nastavlja se od Llanfaira, a ne natrag u novi level.
    expect(voznjaIz('llanfair').do).toBe('coopers-hill');
    expect(izracunajBodove(stara.stanje as Stanje)).toMatchObject({ suveniri: 250, mamaPozivi: 125, miniIgre: 250 });
    expect(preskoceno('birmingham', stara.stanje as Stanje)).toBe(true);
    expect(preskoceno('liverpool', stara.stanje as Stanje)).toBe(true);
    expect(voznjaIz('birmingham').do).toBe('liverpool');
    // Tko je stao u Edinburghu ili Manchesteru, novi leveli ga tek čekaju.
    expect(voznjaIz('edinburgh').do).toBe('edinburgh-podzemlje');
    expect(voznjaIz('manchester').do).toBe('birmingham');
  });

  it('ispravna prođe provjeru', () => {
    expect(provjeriZapis(zapis).vrsta).toBe('igra');
  });
});

describe('vitrina', () => {
  it('pamti svaki suvenir i završetak jednom, i nakon brisanja igre', () => {
    dodajUZbirku('suveniri', 'london');
    dodajUZbirku('suveniri', 'london');
    dodajUZbirku('zavrseci', 'brat');
    obrisiIgru();
    expect(ucitajZbirku()).toEqual({ suveniri: ['london'], zavrseci: ['brat'] });
  });

  it('iz oštećenog zapisa spasi što se može', () => {
    expect(provjeriZbirku(null)).toEqual({ suveniri: [], zavrseci: [] });
    expect(provjeriZbirku({ suveniri: ['swindon', 7], zavrseci: 'sve' })).toEqual({ suveniri: ['swindon'], zavrseci: [] });
  });
});

describe('postavke', () => {
  it('neispravnu vrijednost zamijeni početnom, a ostale zadrži', () => {
    const pocetne = provjeriPostavke(undefined);
    expect(provjeriPostavke({ glazba: 9, zvukovi: 0, brzinaTeksta: 'munjevito', lakseMiniIgre: true })).toEqual({
      ...pocetne,
      zvukovi: 0,
      lakseMiniIgre: true,
    });
  });
});

describe('pohrana', () => {
  it('razlikuje ono čega nema od onoga što se ne može pročitati', () => {
    expect(procitaj('toga-nema')).toBeUndefined();
    zapisi('proba', { a: 1 });
    expect(procitaj('proba')).toEqual({ a: 1 });
  });
});
