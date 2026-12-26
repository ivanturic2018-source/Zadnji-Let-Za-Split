import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Preglednik u kojem je igrač već igrao prvu igru; obje igre dijele istu pohranu. */
let zapisi: Map<string, string>;
beforeEach(() => {
  zapisi = new Map();
  vi.resetModules();
  vi.stubGlobal('localStorage', {
    getItem: (kljuc: string) => zapisi.get(kljuc) ?? null,
    setItem: (kljuc: string, vrijednost: string) => void zapisi.set(kljuc, vrijednost),
    removeItem: (kljuc: string) => void zapisi.delete(kljuc),
  });
});
afterEach(() => vi.unstubAllGlobals());

const IZ_PRVE = { glazba: 1, zvukovi: 2, brzinaTeksta: 'brzo', lakseMiniIgre: true };

describe('pohrana uz prvu igru', () => {
  it('sve sprema pod svojim prefiksom, a spremljenu igru iz busa ne dira', async () => {
    zapisi.set('zadnji-bus/igra', '"bus"');
    const { obrisi, procitaj, zapisi: spremi } = await import('../src/sustavi/pohrana');
    expect(procitaj('igra')).toBeUndefined();
    spremi('igra', { mjesto: 'dublin' });
    expect(Object.fromEntries(zapisi)).toEqual({ 'zadnji-bus/igra': '"bus"', 'zadnji-let/igra': '{"mjesto":"dublin"}' });
    obrisi('igra');
    expect(Object.fromEntries(zapisi)).toEqual({ 'zadnji-bus/igra': '"bus"' });
  });

  it('postavke preuzme iz prve igre, a promjenu zapiše samo u svoje', async () => {
    const { BRZINE_TEKSTA } = await import('../src/sustavi/postavke');
    vi.resetModules();
    const stare = { ...IZ_PRVE, brzinaTeksta: BRZINE_TEKSTA.at(-1) };
    zapisi.set('zadnji-bus/postavke', JSON.stringify(stare));
    const { postavke, promijeniPostavke } = await import('../src/sustavi/postavke');
    expect(postavke()).toEqual(stare);
    promijeniPostavke({ glazba: 5 });
    expect(JSON.parse(zapisi.get('zadnji-let/postavke')!)).toEqual({ ...stare, glazba: 5 });
    expect(JSON.parse(zapisi.get('zadnji-bus/postavke')!)).toEqual(stare);
  });

  it('svoje postavke imaju prednost, a oštećene tuđe ne smetaju', async () => {
    zapisi.set('zadnji-bus/postavke', JSON.stringify(IZ_PRVE));
    zapisi.set('zadnji-let/postavke', JSON.stringify({ ...IZ_PRVE, glazba: 4 }));
    expect((await import('../src/sustavi/postavke')).postavke().glazba).toBe(4);
    vi.resetModules();
    zapisi.clear();
    zapisi.set('zadnji-bus/postavke', '{ovo nije json');
    const { postavke, provjeriPostavke } = await import('../src/sustavi/postavke');
    expect(postavke()).toEqual(provjeriPostavke(undefined));
  });
});
