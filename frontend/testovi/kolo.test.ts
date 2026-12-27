/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import zadaci from '../src/podaci/melodije-zadataka.json';
import miniigre from '../src/podaci/miniigre.json';
import { Kolo, KORACI } from '../src/sustavi/kolo';
import { ocjenaPoPostotku } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { kolo } = miniigre;

interface Plesac {
  /** Koliko treba da pročita korak, u sekundama. */
  kasni: number;
  /** Koliko najviše pogriješi u ritmu, u sekundama. */
  rasap: number;
  /** Koliko često pritisne krivu strelicu, a koliko često ne pritisne ništa. */
  zbuni: number;
  propusti: number;
}
const ROBOT: Plesac = { kasni: 0.2, rasap: 0.05, zbuni: 0, propusti: 0 };
const SPRETAN: Plesac = { kasni: 0.4, rasap: 0.15, zbuni: 0.05, propusti: 0.03 };
const SPOR: Plesac = { kasni: 0.6, rasap: 0.27, zbuni: 0.12, propusti: 0.1 };

function plesi({ kasni, rasap, zbuni, propusti }: Plesac, brojke: typeof kolo, sjeme: number): number {
  const slucaj = sijac(sjeme);
  const igra = new Kolo(brojke, slucaj);
  const plan = igra.note
    .map((n) => {
      const kada = Math.max(n.kada + (slucaj() + slucaj() - 1) * rasap, n.otkrij === undefined ? 0 : n.kada - n.otkrij + kasni);
      const korak = slucaj() < zbuni ? (brojke.strelica === 2 ? (['lijevo', 'desno'] as const) : KORACI)[Math.floor(slucaj() * brojke.strelica)]! : n.korak;
      return { kada, korak, propusti: slucaj() < propusti };
    })
    .filter((p) => !p.propusti)
    .sort((a, b) => a.kada - b.kada);
  while (!igra.gotovo) {
    igra.osvjezi(KADAR);
    while (plan[0] && plan[0].kada <= igra.vrijeme) igra.pritisni(plan.shift()!.korak);
  }
  return igra.posto;
}
const udio = (tko: Plesac, brojke = kolo) => udioOcjena(300, (sjeme) => ocjenaPoPostotku(plesi(tko, brojke, sjeme), kolo.posto));

describe('kolo na dvoru', () => {
  it('note padaju točno na dobe ili pola dobe iste melodije koja svira', () => {
    expect(kolo.tempo).toBe(zadaci.kolo.tempo);
    const pola = 30 / kolo.tempo;
    const { note } = new Kolo(kolo, sijac(1));
    expect(note.length).toBeGreaterThan(60);
    for (const { kada } of note) {
      expect(Math.abs(kada / pola - Math.round(kada / pola))).toBeLessThan(1e-6);
      expect(kada).toBeGreaterThanOrEqual(kolo.putuje);
      expect(kada).toBeLessThan(kolo.trajanje);
    }
  });

  it('u lakšoj igri su samo dvije strelice, a u običnoj sve četiri', () => {
    const koraci = (brojke: typeof kolo) => new Set(new Kolo(brojke, sijac(2)).note.map((n) => n.korak));
    expect(koraci(kolo).size).toBe(4);
    expect(koraci({ ...kolo, ...kolo.lakse })).toEqual(new Set(['lijevo', 'desno']));
  });

  it('jedna nota vrijedi jednom, kriva strelica je promašaj, a pritisak u prazno ništa', () => {
    const igra = new Kolo(kolo, sijac(3));
    expect(igra.pritisni('lijevo')).toBeUndefined();
    const [prva, druga] = igra.note;
    while (igra.vrijeme < prva!.kada) igra.osvjezi(KADAR);
    expect(igra.pritisni(prva!.korak)?.tocno).toBe(true);
    expect([igra.pogodaka, igra.niz]).toEqual([1, 1]);
    while (igra.vrijeme < druga!.kada) igra.osvjezi(KADAR);
    expect(igra.pritisni(KORACI.find((k) => k !== druga!.korak)!)?.tocno).toBe(false);
    expect([igra.pogodaka, igra.niz]).toEqual([1, 0]);
  });

  it('usklađivanje s glazbom nikad ne preskoči više od pola dobe', () => {
    const igra = new Kolo(kolo, sijac(4));
    igra.vrijeme = 10;
    for (let i = 0; i < 600; i++) igra.uskladi(73.1, KADAR);
    expect(Math.abs(igra.vrijeme - 10)).toBeLessThanOrEqual(30 / kolo.tempo + 0.01);
    const doba = 60 / kolo.tempo;
    const razlika = (73.1 - igra.vrijeme) / doba;
    expect(Math.abs(razlika - Math.round(razlika))).toBeLessThan(0.02);
  });

  it('barem je 30 % lakše nego u prvoj objavi: manje promašaja i neuspjeha', () => {
    const prije = { ...kolo, prozor: 0.105, stanka: 0.12, brzih: { od: 0, do: 0.34 }, kraljicinih: 0.14, putuje: 1.9 };
    const promasaja = (brojke: typeof kolo) => Array.from({ length: 200 }, (_, i) => 100 - plesi(SPRETAN, brojke, i + 1)).reduce((a, b) => a + b) / 200;
    if (import.meta.env.VITE_TEZINA) console.log('kolo promašaja', promasaja(prije), promasaja(kolo));
    expect(promasaja(kolo)).toBeLessThan(promasaja(prije) * 0.7);
    expect(udio(SPOR).lose).toBeLessThan(udio(SPOR, prije).lose * 0.7);
  });

  it('na mobitelu je još barem 10 % lakše, a ni uz lakše mini igre nije teže', () => {
    const { lakse, ...prstima } = kolo.prstima;
    const promasaja = (tko: Plesac, brojke: typeof kolo) => Array.from({ length: 300 }, (_, i) => 100 - plesi(tko, brojke, i + 1)).reduce((a, b) => a + b) / 300;
    const parovi = [[kolo, { ...kolo, ...prstima }], [{ ...kolo, ...kolo.lakse }, { ...kolo, ...kolo.lakse, ...prstima, ...lakse }]] as const;
    // Uz lakše mini igre pogrešaka je već toliko malo da se tek ne smiju povećati.
    for (const [i, [tipke, prsti]] of parovi.entries()) {
      if (import.meta.env.VITE_TEZINA) console.log('kolo na mobitelu', promasaja(SPRETAN, tipke), promasaja(SPRETAN, prsti), JSON.stringify([udio(SPRETAN, prsti), udio(SPOR, prsti)]));
      expect(promasaja(SPRETAN, prsti)).toBeLessThan(promasaja(SPRETAN, tipke) * (i ? 1 : 0.9));
    }
    // Spor igrač griješi i strelicu, ne samo ritam, pa se kod njega gleda koliko često izgubi.
    expect(udio(SPOR, parovi[0][1]).lose).toBeLessThan(udio(SPOR, parovi[0][0]).lose * 0.9);
  });

  it('težina: odlično je moguće, ali spretnom igraču nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...kolo, ...kolo.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('kolo', JSON.stringify(rezultati), [1, 2, 3].map((i) => [plesi(ROBOT, kolo, i), plesi(SPRETAN, kolo, i), plesi(SPOR, kolo, i)].map(Math.round).join('/')).join(' '));
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
