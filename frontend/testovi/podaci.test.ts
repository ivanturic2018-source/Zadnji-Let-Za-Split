import { describe, expect, it } from 'vitest';
import karta from '../src/podaci/karta.json';
import likovi from '../src/podaci/likovi.json';
import krajevi from '../src/podaci/melodije.json';
import zadaci from '../src/podaci/melodije-zadataka.json';
import miniigre from '../src/podaci/miniigre.json';
import mjesta from '../src/podaci/mjesta.json';
import pravila from '../src/podaci/pravila.json';
import voznje from '../src/podaci/voznje.json';
import { boljaOcjena } from '../src/sustavi/pravila';
import { duljinaZapisa, frekvencija, KRAJEVI, sloziMelodiju, ZADACI } from '../src/sustavi/melodija';
import { opciTekstovi, tekstoviMjesta, type Redak } from '../src/sustavi/razgovori';
import { MJESTA, podaciMjesta } from '../src/sustavi/mjesto';

const imena = [...MJESTA];
const { zajednicko: _, ...igre } = miniigre;

/** Sve rečenice iz podataka, ma koliko duboko bile. */
function recenice(podaci: unknown): Redak[] {
  if (typeof podaci !== 'object' || podaci === null) return [];
  if ('tko' in podaci && 'tekst' in podaci) return [podaci as Redak];
  return Object.values(podaci).flatMap(recenice);
}
const sve = recenice([imena.map(tekstoviMjesta), opciTekstovi, voznje, miniigre]);

describe('mjesta', () => {
  it('ruta ide istim redom kao popis mjesta, i sva su gotova', () => {
    expect(karta.ruta.map((m) => m.mjesto)).toEqual([...MJESTA]);
    expect(imena).toEqual([...MJESTA]);
    expect(Object.keys(mjesta)).toEqual(imena);
  });

  it('svako ima mini igru, a u svakom osim na aerodromu mama zove', () => {
    for (const ime of imena) {
      expect(Object.keys(igre)).toContain(podaciMjesta(ime).miniigra);
      expect('mamaZoveX' in podaciMjesta(ime)).toBe(ime !== 'aerodrom');
      expect(tekstoviMjesta(ime).mama !== undefined).toBe(ime !== 'aerodrom');
    }
  });

  it('svaki lik na mapi ima što reći, i nitko ne stoji izvan nje', () => {
    for (const ime of imena) {
      const { likovi: naMapi, susreti = [], sirina } = podaciMjesta(ime);
      const tekstovi = tekstoviMjesta(ime);
      expect(naMapi.map(({ lik }) => lik).sort()).toEqual(Object.keys(tekstovi.likovi).sort());
      expect(susreti.map(({ lik }) => lik)).toEqual(Object.keys(tekstovi.susreti ?? {}));
      for (const { x } of [...naMapi, ...susreti]) expect(x).toBeLessThan(sirina);
      // Mama ne smije zvati dok traje susret.
      for (const { odX } of susreti) expect(Math.abs(odX - podaciMjesta(ime).mamaZoveX!)).toBeGreaterThan(20);
    }
  });

  it('svako ima suvenir sa slikom i imenom za vitrinu', () => {
    for (const ime of imena) {
      expect(tekstoviMjesta(ime).tocke.suvenir.poslije[0]).toMatchObject({
        slika: expect.stringMatching(/^suvenir-/),
        naslov: expect.stringContaining('Suvenir'),
      });
    }
  });

  it('najbrži mogući put ostaje 1510 minuta, pa rok s trinaest mjesta i dalje ostaje ostvariv', () => {
    const vozi = Object.values(voznje).reduce((zbroj, { minute }) => zbroj + minute, 0);
    const { osnovno, A } = pravila.radnje;
    expect(vozi).toBe(990);
    expect(vozi + MJESTA.length * (osnovno.minute + A.minute)).toBe(1510);
  });

  it('svaka vožnja vodi u iduće mjesto na ruti', () => {
    for (const ime of imena) {
      const dalje = MJESTA[MJESTA.indexOf(ime) + 1];
      if (dalje) expect(voznje[ime as keyof typeof voznje].do).toBe(dalje);
    }
  });
});

describe('razgovori', () => {
  it('govore samo likovi koji postoje', () => {
    for (const { tko } of sve) if (tko !== null) expect(Object.keys(likovi)).toContain(tko);
  });

  it('sporedni lik ima barem tri rečenice, a glavni barem šest', () => {
    for (const ime of imena) {
      for (const [lik, razgovor] of Object.entries(tekstoviMjesta(ime).likovi)) {
        expect(sve.filter(({ tko }) => tko === lik).length, lik).toBeGreaterThanOrEqual('izbor' in razgovor ? 6 : 3);
      }
    }
  });

  it('odgovor u vožnji mijenja najviše 5 i nikad vrijeme', () => {
    for (const { odgovori } of Object.values(voznje)) {
      expect(odgovori.length).toBeGreaterThanOrEqual(2);
      for (const { ucinak } of odgovori) {
        expect(Object.keys(ucinak)).not.toContain('minute');
        for (const promjena of Object.values(ucinak)) expect(Math.abs(promjena)).toBeLessThanOrEqual(5);
      }
    }
  });
});

describe('mini igre', () => {
  it('lakša inačica mijenja samo ono što igra već ima, i nikad pragove za ocjenu', () => {
    const pragovi = ['udaraca', 'tocnih', 'posto', 'sekundi', 'slika', 'golova', 'padova'];
    for (const [ime, igra] of Object.entries(igre)) {
      const promjene = Object.keys(igra.lakse);
      expect(promjene.length, ime).toBeGreaterThan(0);
      for (const promjena of promjene) {
        expect(Object.keys(igra), ime).toContain(promjena);
        expect(pragovi, ime).not.toContain(promjena);
      }
    }
  });
});

describe('kameni žeton', () => {
  it('uvijek ostavi bolji rezultat', () => {
    expect(boljaOcjena('lose', 'prolaz')).toBe('prolaz');
    expect(boljaOcjena('prolaz', 'lose')).toBe('prolaz');
    expect(boljaOcjena('odlicno', 'odlicno')).toBe('odlicno');
  });
});

describe('melodije', () => {
  it('svako gotovo mjesto ima melodiju kraja, a njegova mini igra svoju, bržu', () => {
    expect([...ZADACI].sort()).toEqual(Object.keys(igre).sort());
    expect(new Set(Object.values(zadaci).map((m) => m.note)).size).toBe(ZADACI.length);
    for (const ime of imena) {
      const kraj = karta.ruta.find((m) => m.mjesto === ime)!.kraj;
      expect(KRAJEVI as string[]).toContain(kraj);
      const miniigra = podaciMjesta(ime).miniigra as (typeof ZADACI)[number];
      expect(zadaci[miniigra].tempo, miniigra).toBeGreaterThan(krajevi[kraj as keyof typeof krajevi].tempo);
      const glazbala = new Set(sloziMelodiju(miniigra).note.map((n) => n.glazbalo));
      expect([...glazbala]).toEqual(expect.arrayContaining(['bubanj', 'dobos', 'cinela']));
    }
    // Zadatak i kraj istog imena pregazili bi jedan drugoga.
    expect(KRAJEVI.filter((k) => (ZADACI as string[]).includes(k))).toEqual([]);
  });

  it.each([...KRAJEVI, ...ZADACI])('%s: note točno popune taktove i sve su u dosegu', (kraj) => {
    const { note, akordi } = duljinaZapisa(kraj);
    expect(note).toBe(akordi);
    expect(akordi).toBe({ ...krajevi, ...zadaci }[kraj].akordi.length * 8);
    const slozena = sloziMelodiju(kraj);
    for (const nota of slozena.note) {
      expect(nota.pocetak).toBeGreaterThanOrEqual(0);
      expect(nota.pocetak).toBeLessThan(slozena.trajanje);
      expect(nota.frekvencija).toBeGreaterThan(50);
      expect(nota.frekvencija).toBeLessThan(1400);
    }
  });

  it('A4 je 440 Hz, a oktava više dvostruko', () => {
    expect(frekvencija('A4')).toBeCloseTo(440);
    expect(frekvencija('A5')).toBeCloseTo(880);
    expect(frekvencija('Bb4')).toBeCloseTo(frekvencija('A#4'));
    expect(() => frekvencija('H4')).toThrow();
  });
});
