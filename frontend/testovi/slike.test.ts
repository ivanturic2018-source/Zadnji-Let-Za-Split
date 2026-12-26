/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import likovi from '../src/podaci/likovi.json';
import registar from '../src/grafika/registar.ts?raw';

const podaci = import.meta.glob('../src/podaci/**/*.json', { import: 'default', eager: true }) as Record<string, unknown>;

/** Sva imena slika iz podataka: polja "slika", "posaoSlika" i "sakrijKadRijeseno" te popisi slojeva. */
function slike(x: unknown): string[] {
  if (typeof x !== 'object' || x === null) return [];
  return Object.entries(x).flatMap(([kljuc, v]) => {
    if (['slika', 'posaoSlika'].includes(kljuc) && typeof v === 'string') return [v];
    if (['slojevi', 'sakrijKadRijeseno'].includes(kljuc) && Array.isArray(v)) return v.flatMap((s) => (typeof s === 'string' ? [s] : slike(s)));
    return slike(v);
  });
}
const postoji = (ime: string) =>
  new RegExp(`^\\s*'?${ime}'?: \\{|saSvjetlima\\('${ime}'`, 'm').test(registar) ||
  Object.keys(likovi).includes(ime.replace(/^(lik|portret)-/, '')) ||
  (ime.startsWith('kuca-') && registar.includes(`kucaUNizu('${ime.slice(5)}')`));

describe('slike', () => {
  it.each(Object.keys(podaci).map((f) => [f.split('/podaci/')[1]!, f]))('%s: svaka spomenuta slika ima crtež', (_ime, f) => {
    expect([...new Set(slike(podaci[f]))].filter((ime) => !postoji(ime))).toEqual([]);
  });
});
