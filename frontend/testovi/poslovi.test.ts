/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import mjesta from '../src/podaci/mjesta.json';
import likovi from '../src/podaci/likovi.json';
import podaci from '../src/podaci/poslovi.json';
import pravila from '../src/podaci/pravila.json';
import { popuni } from '../src/sustavi/tekst';
import registar from '../src/grafika/registar.ts?raw';

const { zajednicko: _, ...poslovi } = podaci;
const izvori = import.meta.glob('../src/poslovi/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('sitni poslovi', () => {
  it('svako gotovo mjesto ima svoj, i nijedan ne traje duže od 15 sekundi', () => {
    expect(Object.keys(poslovi)).toEqual(Object.keys(mjesta));
    for (const [mjesto, posao] of Object.entries(poslovi)) {
      for (const { trajanje } of [posao, { ...posao, ...posao.lakse }]) {
        expect(trajanje, mjesto).toBeGreaterThan(5);
        expect(trajanje, mjesto).toBeLessThanOrEqual(15);
      }
    }
  });

  it('upute i brojač uzimaju brojke iz istih podataka i stanu u dva retka', () => {
    for (const [mjesto, posao] of Object.entries(poslovi)) {
      for (const p of [posao, { ...posao, ...posao.lakse }]) {
        for (const upute of [p.upute, p.uputeDodir]) {
          expect(popuni(upute, p), mjesto).not.toMatch(/[{}]/);
          expect(upute.split('\n').length, mjesto).toBe(2);
        }
        expect(popuni(p.brojac, { ...p, broj: 1 }), mjesto).not.toMatch(/[{}]/);
        expect(p.cilj, mjesto).toBeLessThanOrEqual(p.ukupno);
      }
    }
  });

  it('lakša inačica mijenja samo ono što posao već ima', () => {
    for (const [mjesto, posao] of Object.entries(poslovi)) {
      expect(Object.keys(posao.lakse).length, mjesto).toBeGreaterThan(0);
      for (const polje of Object.keys(posao.lakse)) expect(Object.keys(posao), mjesto).toContain(polje);
    }
  });

  it('neuspjeh donosi pola plaće, a o tome govore likovi koji postoje', () => {
    const { posao, posaoLose } = pravila.radnje;
    expect(posaoLose).toEqual({ ...posao, novac: posao.novac / 2 });
    for (const { neuspjeh } of Object.values(poslovi)) {
      for (const { tko, tekst } of neuspjeh.poslije) {
        expect(Object.keys(likovi)).toContain(tko);
        expect(tekst).toMatch(/pet (eura|funti)/);
      }
    }
  });

  it('koriste samo slike koje postoje', () => {
    const imena = Object.values(izvori).flatMap((izvor) =>
      [...izvor.matchAll(/this\.(?:slika|lik)\([^\n]*?, '([a-z-]+)'/g), ...izvor.matchAll(/setTexture\('([a-z-]+)'/g)].map((m) => m[1]!),
    );
    expect(imena.length).toBeGreaterThan(3);
    for (const ime of imena) {
      const postoji = new RegExp(`^\\s*'?${ime}'?: \\{`, 'm').test(registar) || Object.keys(likovi).includes(ime.replace('lik-', '')) || ime === 'portret-mate';
      expect(postoji, ime).toBe(true);
    }
  });
});
