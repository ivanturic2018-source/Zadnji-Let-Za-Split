import { describe, expect, it } from 'vitest';
import type { Gumb } from '../src/sustavi/dodir';
import { smjeroviKriza } from '../src/sustavi/kriz';

const SVI: Gumb[] = ['lijevo', 'desno', 'gore', 'dolje'];

describe('križ sa strelicama', () => {
  it('svaka strelica daje svoj smjer, a sredina ništa', () => {
    expect(smjeroviKriza(-0.7, 0.1, SVI)).toEqual(['lijevo']);
    expect(smjeroviKriza(0.7, -0.1, SVI)).toEqual(['desno']);
    expect(smjeroviKriza(0.1, -0.7, SVI)).toEqual(['gore']);
    expect(smjeroviKriza(-0.1, 0.7, SVI)).toEqual(['dolje']);
    expect(smjeroviKriza(0.05, 0.05, SVI)).toEqual([]);
  });

  it('dva smjera odjednom vrijede samo gdje se kreće po cijelom polju', () => {
    expect(smjeroviKriza(0.6, -0.5, SVI)).toEqual(['desno']);
    expect(smjeroviKriza(0.6, -0.5, [...SVI, 'koso'])).toEqual(['desno', 'gore']);
    expect(smjeroviKriza(0.9, -0.1, [...SVI, 'koso'])).toEqual(['desno']);
  });

  it('smjer koji igra nema ne može se pritisnuti', () => {
    expect(smjeroviKriza(0, -0.7, ['lijevo', 'desno', 'dolje'])).toEqual([]);
  });
});
