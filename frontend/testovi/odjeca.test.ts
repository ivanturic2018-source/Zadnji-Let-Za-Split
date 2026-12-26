import { beforeEach, describe, expect, it, vi } from 'vitest';
import podaci from '../src/podaci/odjeca.json';
import zavrseci from '../src/podaci/zavrseci.json';
import { STILOVI } from '../src/grafika/odjeca';
import { ODJECA, odabrana, odjecaZa, otkljucana, zapamtiOdjecu } from '../src/sustavi/odjeca';
import { obrisi, zapisi } from '../src/sustavi/pohrana';
import { dodajUZbirku } from '../src/sustavi/zbirka';

/** Pohrana preglednika kakvu dijele obje igre. */
const pohrana = new Map<string, string>();
const pisanja: string[] = [];
vi.stubGlobal('localStorage', {
  getItem: (k: string) => pohrana.get(k) ?? null,
  setItem: (k: string, v: string) => (pisanja.push(k), pohrana.set(k, v)),
  removeItem: (k: string) => (pisanja.push(k), pohrana.delete(k)),
});
beforeEach(() => {
  pohrana.clear();
  ['zbirka', 'odjeca'].forEach(obrisi);
  pisanja.length = 0;
});

describe('Matina odjeća', () => {
  it('svaki završetak otključava točno jedan komad, a svaki komad ima crtež', () => {
    expect(ODJECA.flatMap((o) => o.zavrsetak ?? []).sort()).toEqual(zavrseci.zavrseci.map(({ id }) => id).sort());
    expect(ODJECA.map(({ id }) => id).sort()).toEqual(Object.keys(STILOVI).sort());
    expect(Object.fromEntries(zavrseci.zavrseci.map(({ id }) => [id, odjecaZa(id)?.id]))).toEqual({
      legenda: 'oklop', prvak: 'odijelo', sin: 'dzemper', medalja: 'kilt', badnjak: 'pilot', smjena: 'prsluk',
    });
  });

  it('na početku je dostupna samo zimska jakna', () => {
    expect(ODJECA.filter(otkljucana)).toEqual([podaci.stavke[0]]);
    expect(odabrana()).toBe('obicna');
  });

  it('završetak otključa svoju, i ona ostane na Mati', () => {
    dodajUZbirku('zavrseci', 'legenda');
    zapamtiOdjecu('oklop');
    expect(odabrana()).toBe('oklop');
    expect(ODJECA.filter(otkljucana)).toHaveLength(2);
  });

  it('zaključana, nepoznata ili oštećena znači zimsku jaknu', () => {
    for (const zapis of ['oklop', 'zlatni', 7, null, { id: 'oklop' }]) {
      zapisi('odjeca', zapis);
      expect(odabrana()).toBe('obicna');
    }
  });

  it('ljetna košulja otključa se završetkom prve igre, a njezini se podaci samo čitaju', () => {
    const ljetna = ODJECA.find(({ id }) => id === 'ljetna')!;
    for (const zapis of ['', '{', 'null', '{"zavrseci":[]}', '{"suveniri":["vukovar"]}']) {
      pohrana.set('zadnji-bus/zbirka', zapis);
      expect(otkljucana(ljetna), zapis).toBe(false);
    }
    pohrana.set('zadnji-bus/zbirka', '{"suveniri":[],"zavrseci":["gulas"]}');
    expect(otkljucana(ljetna)).toBe(true);
    zapamtiOdjecu('ljetna');
    expect(odabrana()).toBe('ljetna');
    expect(pisanja.every((k) => k.startsWith('zadnji-let/'))).toBe(true);
    expect(pohrana.get('zadnji-bus/zbirka')).toBe('{"suveniri":[],"zavrseci":["gulas"]}');
  });
});
