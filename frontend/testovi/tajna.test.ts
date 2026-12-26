/// <reference types="vite/client" />
import { beforeEach, describe, expect, it } from 'vitest';
import likovi from '../src/podaci/likovi.json';
import london from '../src/podaci/razgovori/london.json';
import stonehenge from '../src/podaci/stonehenge.json';
import registar from '../src/grafika/registar.ts?raw';
import { izracunajBodove } from '../src/sustavi/bodovi';
import { obrisi, pohraniSamoUMemoriju } from '../src/sustavi/pohrana';
import { novoStanje, primijeni } from '../src/sustavi/pravila';
import { provjeriZapis, type Zapis } from '../src/sustavi/spremanje';
import { oznaka, tragDoTajne, type Oznaka } from '../src/sustavi/trag';
import { dodajUZbirku, prosaoIgru } from '../src/sustavi/zbirka';

pohraniSamoUMemoriju();
beforeEach(() => obrisi('zbirka'));

const zapis = (mjesto: string, gotovaMiniIgra: boolean, spirala: boolean, ...oznake: Oznaka[]): Zapis => ({
  vrsta: 'igra',
  mjesto: mjesto as 'swindon',
  gotovaMiniIgra,
  stanje: { ...novoStanje(), suveniri: spirala ? ['loch-ness'] : [], obavljeno: oznake.map(oznaka) },
});
const POZDRAVI: Oznaka[] = ['kamen-1', 'kamen-2', 'kamen-3'];
const ISPOCETKA = { koraci: [false, false, false], jos: false };

describe('pomoć za tajni level', () => {
  it('nudi se tek nakon prvog završetka, a sam suvenir nije dovoljan', () => {
    expect(prosaoIgru()).toBe(false);
    dodajUZbirku('suveniri', 'loch-ness');
    expect(prosaoIgru()).toBe(false);
    dodajUZbirku('zavrseci', 'badnjak');
    expect(prosaoIgru()).toBe(true);
  });

  it('bez čitljive spremljene igre sve kreće od početka', () => {
    expect(tragDoTajne({ vrsta: 'nema' })).toEqual(ISPOCETKA);
    expect(tragDoTajne({ vrsta: 'ostecena' })).toEqual(ISPOCETKA);
  });

  it('prati spiralu, kamen u kružnom toku i putokaz', () => {
    expect(tragDoTajne(zapis('dublin', false, false))).toEqual({ koraci: [false, false, false], jos: true });
    expect(tragDoTajne(zapis('loch-ness', true, true))).toEqual({ koraci: [true, false, false], jos: true });
    expect(tragDoTajne(zapis('swindon', false, true, 'kamen-1'))).toEqual({ koraci: [true, false, false], jos: true });
    expect(tragDoTajne(zapis('swindon', true, true, ...POZDRAVI))).toEqual({ koraci: [true, true, false], jos: true });
    expect(tragDoTajne(zapis('swindon', true, true, ...POZDRAVI, 'usao'))).toEqual({ koraci: [true, true, true], jos: true });
  });

  it.each([
    ['spirala je ostala u Loch Nessu', zapis('loch-ness', true, false)],
    ['kamen nije pozdravljen prije mini igre', zapis('swindon', true, true, 'kamen-1')],
    ['putokaz je odbijen', zapis('swindon', true, true, ...POZDRAVI, 'odbio')],
    ['gradilište je već iza njega', zapis('swindon', true, true, ...POZDRAVI, 'usao', 'gotovo')],
    ['Swindon je daleko iza', zapis('aerodrom', false, true, ...POZDRAVI)],
  ])('šalje u novu igru kad %s', (_opis, spremljena) => expect(tragDoTajne(spremljena)).toEqual(ISPOCETKA));
});

describe('gradilište', () => {
  const recenice = (x: unknown): { tko: string | null; tekst: string; slika?: string }[] =>
    typeof x !== 'object' || x === null ? [] : 'tko' in x && 'tekst' in x ? [x as { tko: string | null; tekst: string }] : Object.values(x).flatMap(recenice);

  it('ništa odande ne ulazi u bodove, a igra se i dalje može učitati', () => {
    const prije = { ...novoStanje(), minute: 1500, kulen: 70 };
    const poslije = { ...prije, obavljeno: [...POZDRAVI, 'usao', 'slozeno', 'cijel', 'zeton', 'gotovo'].map((o) => oznaka(o as Oznaka)) };
    expect(izracunajBodove(poslije)).toEqual(izracunajBodove(prije));
    expect(provjeriZapis({ verzija: 1, mjesto: 'swindon', gotovaMiniIgra: true, stanje: poslije }).vrsta).toBe('igra');
  });

  it('nagrada je samo energija: vrijeme, novac i kulen stoje', () => {
    const stanje = { ...novoStanje(), energija: 1 };
    expect(primijeni(stanje, { energija: 20 })).toEqual({ ...stanje, energija: 21 });
  });

  it('govore samo likovi koji postoje; majstor barem šest puta, ostali barem tri, a sve slike postoje', () => {
    const sve = recenice(stonehenge);
    for (const { tko, slika } of sve) {
      if (tko !== null) expect(Object.keys(likovi)).toContain(tko);
      if (slika && slika !== 'portret-jozo') expect(registar).toContain(`'${slika}'`);
    }
    const broj = (lik: string) => sve.filter(({ tko }) => tko === lik).length;
    expect(broj('grom')).toBeGreaterThanOrEqual(6);
    for (const lik of ['kamenko', 'rosa']) expect(broj(lik), lik).toBeGreaterThanOrEqual(3);
  });

  it('kad je krug čitav, u Londonu to spomenu svi', () => {
    for (const [lik, { prvi }] of Object.entries(london.likovi)) {
      expect(prvi.some((redak) => 'ako' in redak && redak.ako === oznaka('cijel') && /Stonehenge.*[Kk]o nov/.test(redak.tekst)), lik).toBe(true);
    }
  });
});
