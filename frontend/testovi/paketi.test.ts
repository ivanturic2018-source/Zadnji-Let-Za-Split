/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoBroju } from '../src/sustavi/pravila';
import { ODREDISTA, PUT_PAKETA, TrakaPaketa, type Odrediste } from '../src/sustavi/trakaPaketa';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { paketi } = miniigre;

interface Igrac {
  /** Najkraće i najdulje vrijeme od pojave sličice do pritiska, u sekundama. */
  reakcija: [number, number];
  /** Koliko često pritisne krivu tipku. */
  griješi: number;
}
const ROBOT: Igrac = { reakcija: [0.2, 0.2], griješi: 0 };
const SPRETAN: Igrac = { reakcija: [0.4, 0.75], griješi: 0.05 };
const SPOR: Igrac = { reakcija: [0.6, 1.3], griješi: 0.1 };

function odigraj(igrac: Igrac, brojke: typeof paketi, sjeme: number): { tocnih: number; trajanje: number } {
  const slucaj = sijac(sjeme);
  const traka = new TrakaPaketa(brojke, slucaj);
  let trajanje = 0;
  let plan: { broj: number; kada: number; kamo: Odrediste } | undefined;
  while (!traka.gotovo) {
    const { naRedu } = traka;
    if (naRedu && plan?.broj !== naRedu.broj) {
      const [od, doo] = igrac.reakcija;
      const krivo = ODREDISTA.filter((o) => o !== naRedu.cilj)[Math.floor(slucaj() * 2)]!;
      plan = { broj: naRedu.broj, kada: trajanje + od + (doo - od) * slucaj(), kamo: slucaj() < igrac.griješi ? krivo : naRedu.cilj };
    }
    if (naRedu && plan && trajanje >= plan.kada) traka.posalji(plan.kamo);
    traka.osvjezi(KADAR);
    trajanje += KADAR;
  }
  return { tocnih: traka.tocnih, trajanje };
}

const udio = (igrac: Igrac, brojke = paketi) =>
  udioOcjena(400, (sjeme) => ocjenaPoBroju(odigraj(igrac, brojke, sjeme).tocnih, paketi.tocnih));

describe('traka s paketima', () => {
  it('izda točno 24 paketa, a tko ne pritisne ništa, ne pogodi nijedan', () => {
    const traka = new TrakaPaketa(paketi, sijac(1));
    let palo = 0;
    for (let i = 0; i < 60 * 120 && !traka.gotovo; i++) if (traka.osvjezi(KADAR)) palo++;
    expect([palo, traka.tocnih, traka.gotovo]).toEqual([24, 0, true]);
  });

  it('pritisak dok je paket pod zavjesom ne vrijedi, a krivi smjer ga potroši', () => {
    const traka = new TrakaPaketa(paketi, () => 0);
    expect(traka.posalji('lijevo')).toBeUndefined();
    while (!traka.naRedu) traka.osvjezi(KADAR);
    expect(traka.posalji('desno')).toMatchObject({ tocno: false });
    expect([traka.rijeseno, traka.tocnih]).toEqual([1, 0]);
  });

  it('na traci se nikad ne odlučuje o dva paketa odjednom', () => {
    expect(paketi.razmak).toBeGreaterThan(PUT_PAKETA.kraj - PUT_PAKETA.otkriven);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...paketi, ...paketi.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log(rezultati, odigraj(ROBOT, paketi, 1).trajanje);
    expect(rezultati.robot.odlicno).toBe(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.odlicno).toBeLessThan(0.1);
    // Tko je spor, uz lakše mini igre gotovo uvijek prođe.
    expect(rezultati.sporLakse.lose).toBeLessThan(0.1);
  });
});
