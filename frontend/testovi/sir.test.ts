/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { BRIJEG, Nizbrdo, ZAPREKE } from '../src/sustavi/nizbrdo';
import { ocjenaPoUdarcima } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { sir } = miniigre;

interface Trkac {
  /** Najbrže što može na novu zapreku reagirati, u sekundama. */
  kasni: number;
  /** Koliko najviše pogriješi u trenutku pritiska, u sekundama. */
  rasap: number;
  /** Koliko često zamijeni skok i kolut. */
  zbuni: number;
}
const ROBOT: Trkac = { kasni: 0.2, rasap: 0.05, zbuni: 0 };
const SPRETAN: Trkac = { kasni: 0.3, rasap: 0.12, zbuni: 0.03 };
const SPOR: Trkac = { kasni: 0.45, rasap: 0.2, zbuni: 0.1 };

function trci({ kasni, rasap, zbuni }: Trkac, brojke: typeof sir, sjeme: number): number {
  const slucaj = sijac(sjeme);
  const igra = new Nizbrdo(brojke, slucaj);
  const plan = new Map<number, { greska: number; zbunjen: boolean; vidio: number; gotovo: boolean }>();
  let sekunde = 0;
  while (!igra.gotovo) {
    sekunde += KADAR;
    for (const z of igra.zapreke) {
      if (!igra.vidi(z)) continue;
      if (!plan.has(z.broj)) plan.set(z.broj, { greska: (slucaj() + slucaj() - 1) * rasap, zbunjen: slucaj() < zbuni, vidio: sekunde, gotovo: false });
      const p = plan.get(z.broj)!;
      if (p.gotovo || z.x < BRIJEG.x || sekunde < p.vidio + kasni) continue;
      const radnja = (z.vrsta === 'ograda') !== p.zbunjen ? 'kolut' : 'skok';
      // Sredina skoka ili koluta treba pasti točno na zapreku.
      const pola = (radnja === 'skok' ? brojke.skok.trajanje : brojke.kolut) / 2;
      if ((z.x - BRIJEG.x) / igra.brzina <= pola + p.greska && igra.kreni(radnja)) p.gotovo = true;
    }
    igra.osvjezi(KADAR);
  }
  return igra.padova;
}
const udio = (tko: Trkac, brojke = sir) => udioOcjena(300, (sjeme) => ocjenaPoUdarcima(trci(tko, brojke, sjeme), sir.padova));

describe('kolut sira', () => {
  it('skok prelazi sve osim ograde, a kolut prolazi samo ispod nje', () => {
    for (const vrsta of ['krticnjak', 'bala', 'ograda'] as const) {
      for (const radnja of ['skok', 'kolut'] as const) {
        const igra = new Nizbrdo(sir, sijac(1));
        while (!igra.zapreke.length) igra.osvjezi(KADAR);
        const [z] = igra.zapreke;
        z!.vrsta = vrsta;
        const pola = (radnja === 'skok' ? sir.skok.trajanje : sir.kolut) / 2;
        while ((z!.x - BRIJEG.x) / igra.brzina > pola) igra.osvjezi(KADAR);
        igra.kreni(radnja);
        while (z!.x > BRIJEG.x - 30) igra.osvjezi(KADAR);
        expect(igra.padova, `${vrsta} ${radnja}`).toBe((vrsta === 'ograda') === (radnja === 'kolut') ? 0 : 1);
      }
    }
  });

  it('tko ništa ne radi padne više od četiri puta, a u zraku se ne može kotrljati', () => {
    const igra = new Nizbrdo(sir, sijac(3));
    while (!igra.gotovo) igra.osvjezi(KADAR);
    expect(igra.padova).toBeGreaterThan(sir.padova.prolaz);
    const skok = new Nizbrdo(sir, sijac(3));
    expect([skok.kreni('skok'), skok.kreni('kolut')]).toEqual([true, false]);
  });

  it('i najbrži par zapreka ostavlja vremena za obje radnje', () => {
    const najdulja = Math.max(sir.skok.trajanje, sir.kolut);
    expect(sir.uParu.od).toBeGreaterThan(najdulja);
    for (const { pola } of Object.values(ZAPREKE)) expect((2 * (pola + BRIJEG.pola)) / sir.brzina.od).toBeLessThan(sir.kolut);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...sir, ...sir.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('sir', JSON.stringify(rezultati));
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
