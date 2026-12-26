/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Jezero, JEZERO, type Pojava } from '../src/sustavi/jezero';
import { ocjenaPoBroju } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { nessie } = miniigre;

interface Fotograf {
  /** Koliko kasni za onim što se dogodi na jezeru, u sekundama. */
  kasni: number;
  /** Koliko često škljocne i na mamac. */
  zaleti: number;
  /** Koliko često ne primijeti mjehuriće, pa krene tek kad nešto izroni. */
  neVidi: number;
}
const ROBOT: Fotograf = { kasni: 0.2, zaleti: 0, neVidi: 0 };
const SPRETAN: Fotograf = { kasni: 0.4, zaleti: 0.25, neVidi: 0.35 };
const SPOR: Fotograf = { kasni: 0.7, zaleti: 0.5, neVidi: 0.7 };

function snimaj({ kasni, zaleti, neVidi }: Fotograf, brojke: typeof nessie, sjeme: number): number {
  const slucaj = sijac(sjeme);
  const jezero = new Jezero(brojke, slucaj);
  const navike = new Map(jezero.pojave.map((p) => [p.broj, { zaleti: slucaj() < zaleti, neVidi: slucaj() < neVidi }]));
  while (!jezero.gotovo) {
    const sada = jezero.vrijeme;
    const primijeti = (p: Pojava) => (navike.get(p.broj)!.neVidi ? p.izroni : p.najava) + kasni;
    const zna = (p: Pojava) => sada >= p.izroni + kasni;
    const zanima = jezero.sada
      .filter((p) => !p.snimljena && sada >= primijeti(p) && !(zna(p) && p.vrsta !== 'nessie' && !navike.get(p.broj)!.zaleti))
      .sort((a, b) => Number(zna(b) && b.vrsta === 'nessie') - Number(zna(a) && a.vrsta === 'nessie') || a.najava - b.najava);
    const cilj = zanima[0];
    const { trazilo } = jezero;
    const smjer = { x: 0, y: 0 };
    if (cilj) {
      if (Math.abs(cilj.x - trazilo.x) > 8) smjer.x = Math.sign(cilj.x - trazilo.x);
      if (Math.abs(cilj.y - trazilo.y) > 6) smjer.y = Math.sign(cilj.y - trazilo.y);
      if (zna(cilj) && jezero.uTrazilu(cilj)) jezero.snimi();
    }
    jezero.osvjezi(KADAR, smjer);
  }
  return jezero.slika;
}
const udio = (tko: Fotograf, brojke = nessie) => udioOcjena(300, (sjeme) => ocjenaPoBroju(snimaj(tko, brojke, sjeme), nessie.slika));

describe('jezero', () => {
  it('Nessie izroni točno 8 puta, uvijek na dohvat tražila i prije kraja', () => {
    for (let i = 1; i <= 100; i++) {
      const { pojave } = new Jezero(nessie, sijac(i));
      expect(pojave.filter(({ vrsta }) => vrsta === 'nessie')).toHaveLength(8);
      expect(new Set(pojave.map(({ vrsta }) => vrsta))).toEqual(new Set(['nessie', 'trupac', 'patka', 'guma']));
      for (const p of pojave) {
        expect(p.do).toBeLessThanOrEqual(nessie.trajanje);
        expect(p.x > JEZERO.lijevo && p.x < JEZERO.desno && p.y > JEZERO.gore && p.y < JEZERO.dolje).toBe(true);
      }
    }
  });

  it('jedna pojava vrijedi jednu sliku, mamac nijednu, a fotoaparat se puni sekundu', () => {
    const jezero = new Jezero(nessie, sijac(3));
    const namjesti = (p: Pojava) => {
      while (!jezero.jeVani(p)) jezero.osvjezi(KADAR, { x: 0, y: 0 });
      Object.assign(jezero.trazilo, { x: p.x, y: p.y });
    };
    const [prva, mamac] = [jezero.pojave.find((p) => p.vrsta === 'nessie')!, jezero.pojave.findLast((p) => p.vrsta !== 'nessie')!];
    namjesti(prva);
    expect(jezero.snimi()).toEqual({ sto: 'nessie' });
    expect(jezero.snimi()).toBeUndefined();
    expect(jezero.punjenje).toBe(1);
    namjesti(mamac);
    expect(jezero.snimi()).toEqual({ sto: mamac.vrsta });
    expect(jezero.slika).toBe(1);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...nessie, ...nessie.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('nessie', rezultati);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
