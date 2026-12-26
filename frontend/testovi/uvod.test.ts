/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import registar from '../src/grafika/registar.ts?raw';
import priprema from '../src/scene/Priprema.ts?raw';
import sucelje from '../src/grafika/sucelje.ts?raw';
import likovi from '../src/podaci/likovi.json';
import uvod from '../src/podaci/uvod.json';
import { danISat } from '../src/sustavi/vrijeme';

const dijelovi = uvod.kadrovi.flatMap((kadar) => kadar.dijelovi as { slika: string; animacija?: string }[]);
const imaKljuc = (izvor: string, ime: string) => new RegExp(`(^|[\\s{('])${ime}'?(:|',)`, 'm').test(izvor);

describe('uvodna priča', () => {
  it('sat ide prema naprijed i stane točno na početku igre', () => {
    const satovi = [...uvod.kadrovi.map(({ sat }) => sat), uvod.cilj.sat, uvod.polazak];
    for (const sat of satovi) expect(sat).toMatch(/^\d\d:\d\d$/);
    expect(satovi).toEqual([...new Set(satovi)].sort());
    expect(danISat(0)).toBe(`23.12. ${uvod.polazak}`);
  });

  it('koristi samo slike, animacije i ikone koje postoje', () => {
    const imena = Object.keys(likovi);
    for (const { slika, animacija } of dijelovi) {
      expect(imaKljuc(registar, slika) || imena.includes(slika.replace('lik-', '')), slika).toBe(true);
      if (!animacija) continue;
      expect(imaKljuc(priprema, animacija) || imena.includes(animacija.replace('-stoji', '')), animacija).toBe(true);
    }
    const ikone = /IKONA = \{(.*)\}/.exec(sucelje)![1]!;
    for (const { ikona } of uvod.cilj.stavke) expect(ikone).toContain(`${ikona}:`);
  });
});
