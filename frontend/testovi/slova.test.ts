/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { ocjenaPoBroju } from '../src/sustavi/pravila';
import { IME_MJESTA, SlovaNaVjetru } from '../src/sustavi/slovaNaVjetru';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { ploca } = miniigre;

interface Lovac {
  /** Koliko treba da pročita novo slovo i koliko kasni pritisak, u sekundama. */
  cita: number;
  kasni: number;
  /** Koliko često pritisne prerano ili prekasno, pa ulovi susjedno slovo ili zrak. */
  promasi: number;
}
const ROBOT: Lovac = { cita: 0.2, kasni: 0.2, promasi: 0 };
const SPRETAN: Lovac = { cita: 0.7, kasni: 0.2, promasi: 0.16 };
const SPOR: Lovac = { cita: 1.4, kasni: 0.35, promasi: 0.38 };

function lovi({ cita, kasni, promasi }: Lovac, brojke: typeof ploca, sjeme: number): SlovaNaVjetru {
  const slucaj = sijac(sjeme);
  const igra = new SlovaNaVjetru(brojke, slucaj);
  let trazi = igra.popunjeno;
  let znaOd = cita;
  let pritisni = Infinity;
  let sekunde = 0;
  while (!igra.gotovo) {
    sekunde += KADAR;
    if (igra.popunjeno !== trazi) [trazi, znaOd] = [igra.popunjeno, sekunde + cita];
    const zna = sekunde >= znaOd;
    // Najbliže pravo slovo koje se još može stići.
    const cilj = zna ? igra.slova.filter(({ znak, x }) => znak === igra.trazi && x > 6).sort((a, b) => Math.abs(a.x - igra.x) - Math.abs(b.x - igra.x))[0] : undefined;
    // Gdje će slovo biti kad ruka stigne do njega.
    const razlika = cilj ? cilj.x - igra.vjetar * kasni - igra.x : 0;
    if (cilj && pritisni === Infinity && !igra.predah && Math.abs(razlika) < 5) {
      const greska = slucaj() < promasi ? (slucaj() < 0.5 ? -0.3 : 0.3) : 0;
      pritisni = sekunde + Math.max(0, kasni + greska);
    }
    if (sekunde >= pritisni) {
      igra.uhvati();
      pritisni = Infinity;
    }
    igra.osvjezi(KADAR, pritisni < Infinity || Math.abs(razlika) < 3 ? 0 : Math.sign(razlika));
  }
  return igra;
}
const udio = (tko: Lovac, brojke = ploca) => udioOcjena(300, (sjeme) => ocjenaPoBroju(lovi(tko, brojke, sjeme).popunjeno, ploca.slova));

describe('slova na vjetru', () => {
  it('ime mjesta ima 58 slova', () => {
    expect(IME_MJESTA).toHaveLength(58);
  });

  it('nedostaje ih 15, slijeva nadesno, nikad dva susjedna i nikad prvo', () => {
    for (let i = 1; i <= 200; i++) {
      const { praznine } = new SlovaNaVjetru(ploca, sijac(i));
      expect(praznine).toHaveLength(15);
      praznine.forEach((mjesto, j) => expect(mjesto).toBeGreaterThan(j ? praznine[j - 1]! + 1 : 0));
      expect(praznine.at(-1)).toBeLessThan(IME_MJESTA.length);
    }
  });

  it('krivo slovo odnese dvije sekunde, a pravo popuni mjesto', () => {
    const igra = new SlovaNaVjetru(ploca, sijac(2));
    const namjesti = (znak: (z: string) => boolean) => {
      while (!igra.slova.some((s) => znak(s.znak) && s.x > 40 && s.x < 280)) igra.osvjezi(KADAR, 0);
      igra.x = igra.slova.find((s) => znak(s.znak) && s.x > 40 && s.x < 280)!.x;
    };
    namjesti((z) => z !== igra.trazi);
    const prije = igra.preostalo;
    expect(igra.uhvati()?.tocno).toBe(false);
    expect(prije - igra.preostalo).toBeCloseTo(ploca.kazna);
    expect(igra.uhvati()).toBeUndefined();
    while (igra.predah) igra.osvjezi(KADAR, 0);
    namjesti((z) => z === igra.trazi);
    expect(igra.uhvati()?.tocno).toBe(true);
    expect([igra.popunjeno, igra.krivih]).toEqual([1, 1]);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...ploca, ...ploca.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('ploca', JSON.stringify(rezultati), 'robotu ostane', lovi(ROBOT, ploca, 1).preostalo, 'spretnom', lovi(SPRETAN, ploca, 1).preostalo);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
