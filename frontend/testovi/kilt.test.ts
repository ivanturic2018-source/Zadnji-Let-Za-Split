/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoUdarcima, type Ocjena } from '../src/sustavi/pravila';
import { Uspon } from '../src/sustavi/uspon';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { kilt } = miniigre;

interface Hodac {
  /** Koliko prosječno kasni za zastavama i koliko to kašnjenje varira, u sekundama. */
  kasni: number;
  varira: number;
  /** Koliko dugo još drži kilt nakon što vjetar stane. */
  oprez: number;
}
const ROBOT: Hodac = { kasni: 0.2, varira: 0, oprez: 0.2 };
const SPRETAN: Hodac = { kasni: 0.32, varira: 0.1, oprez: 0.3 };
const SPOR: Hodac = { kasni: 0.52, varira: 0.22, oprez: 0.55 };

function popni({ kasni, varira, oprez }: Hodac, brojke: typeof kilt, sjeme: number): { ocjena: Ocjena; uspon: Uspon } {
  const slucaj = sijac(sjeme);
  const uspon = new Uspon(brojke, slucaj);
  const plan = uspon.zapusi.map(({ najava, kraj }) => ({ od: najava + kasni + (slucaj() * 2 - 1) * varira, do: kraj + oprez }));
  while (!uspon.gotovo) {
    const drzi = plan.some((p) => uspon.vrijeme >= p.od && uspon.vrijeme < p.do);
    uspon.osvjezi(KADAR, drzi ? 0 : 1, drzi);
  }
  return { uspon, ocjena: uspon.stigao ? ocjenaPoUdarcima(uspon.dizanja, brojke.dizanja) : 'lose' };
}
const udio = (tko: Hodac, brojke = kilt) => udioOcjena(300, (sjeme) => popni(tko, brojke, sjeme).ocjena);

describe('uspon', () => {
  it('svaki se udar najavi, i između njih uvijek ima mira', () => {
    for (let i = 1; i <= 100; i++) {
      const { zapusi } = new Uspon(kilt, sijac(i));
      expect(zapusi.length).toBeGreaterThan(8);
      zapusi.forEach(({ najava, udar, kraj }, j) => {
        expect(udar - najava).toBeGreaterThan(0.3);
        expect(kraj).toBeGreaterThan(udar);
        if (j) expect(najava - zapusi[j - 1]!.kraj).toBeGreaterThanOrEqual(kilt.mir.od);
      });
    }
  });

  it('tko samo hoda gubi kilt svaki put, a tko samo stoji i drži ne stigne', () => {
    const hoda = new Uspon(kilt, sijac(4));
    while (!hoda.gotovo) hoda.osvjezi(KADAR, 1, false);
    expect(hoda.dizanja).toBeGreaterThan(kilt.dizanja.prolaz);
    const stoji = new Uspon(kilt, sijac(4));
    while (!stoji.gotovo) stoji.osvjezi(KADAR, 0, true);
    expect([stoji.dizanja, stoji.x, stoji.stigao]).toEqual([0, 0, false]);
  });

  it('jedan zapuh vrijedi jednom, a držati u hodu nije dovoljno dok se Mate kliže', () => {
    const uspon = new Uspon(kilt, sijac(7));
    const [prvi] = uspon.zapusi;
    while (uspon.vrijeme < prvi!.udar - KADAR * 2) uspon.osvjezi(KADAR, 1, false);
    while (uspon.vrijeme < prvi!.kraj) uspon.osvjezi(KADAR, 1, true);
    expect(uspon.dizanja).toBe(1);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...kilt, ...kilt.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('kilt', rezultati, 'robot stigne za', popni(ROBOT, kilt, 1).uspon.vrijeme, 'spor', popni(SPOR, kilt, 1).uspon.vrijeme);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
