/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import font from '../src/grafika/font.ts?raw';
import { REDOSLIJED } from '../src/grafika/ploca';
import izbornik from '../src/podaci/izbornik.json';

describe('slova', () => {
  it('preklopna ploča ima svako slovo naslova', () => {
    for (const slovo of izbornik.naslov.join('')) expect(REDOSLIJED).toContain(slovo);
  });

  it('font ima znakove obiju valuta', () => {
    for (const valuta of ['€', '£']) expect(font).toContain(`'${valuta}': '`);
  });
});
