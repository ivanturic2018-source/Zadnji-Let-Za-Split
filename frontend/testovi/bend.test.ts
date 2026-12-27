/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import imena from '../src/podaci/bend.json';
import koncert from '../src/podaci/koncert.json';
import { sBendom } from '../src/sustavi/bend';
import { tekstoviMjesta } from '../src/sustavi/razgovori';
import { voznjaIz } from '../src/sustavi/voznje';

const podaci = import.meta.glob('../src/podaci/**/*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const kod = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('bend', () => {
  it('ime stoji samo u bend.json', () => {
    const gdje = Object.entries({ ...podaci, ...kod }).filter(([, tekst]) => tekst.includes(imena.bend)).map(([put]) => put);
    expect(gdje).toEqual(['../src/podaci/bend.json']);
  });

  it('u tekstovima se upiše svugdje', () => {
    for (const mjesto of ['birmingham', 'liverpool', 'llanfair'] as const) expect(JSON.stringify(tekstoviMjesta(mjesto))).not.toMatch(/\{(benda?|bendu|pjesma)\}/);
    expect(voznjaIz('liverpool').vozi).toContain(imena.bend);
    expect(sBendom(koncert).stihovi[0]).toBe(`${imena.bend}: "${imena.pjesma}"`);
  });
});
