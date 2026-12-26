/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { GOL, Penali } from '../src/sustavi/penali';
import { ocjenaPoBroju } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { penali } = miniigre;

interface Strijelac {
  /** Koliko kasni za Dorisinim nagibom, u sekundama. */
  kasni: number;
  /** Koliko najviše pogriješi u trenutku pritiska, u sekundama. */
  rasap: number;
  /** Koliko često uopće ne gleda Doris, nego puca nasumce. */
  neGleda: number;
}
const ROBOT: Strijelac = { kasni: 0.2, rasap: 0.05, neGleda: 0 };
const SPRETAN: Strijelac = { kasni: 0.35, rasap: 0.11, neGleda: 0.12 };
const SPOR: Strijelac = { kasni: 0.6, rasap: 0.24, neGleda: 0.4 };

function pucaj({ kasni, rasap, neGleda }: Strijelac, brojke: typeof penali, sjeme: number): number {
  const slucaj = sijac(sjeme);
  const igra = new Penali(brojke, slucaj);
  const greska = () => (slucaj() + slucaj() - 1) * rasap;
  while (!igra.gotovo) {
    const nagadja = slucaj() < neGleda;
    // Pričeka da se nagne, pa cilja sredinu suprotne strane.
    while (igra.vrijeme < 0.3 + kasni) igra.osvjezi(KADAR);
    const strana = nagadja ? (slucaj() < 0.5 ? -1 : 1) : -igra.nagib;
    const cilj = strana * 0.6;
    let kada = igra.vrijeme + kasni;
    while (Math.abs(igra.smjerU(kada) - cilj) > 0.06) kada += KADAR / 4;
    kada += greska();
    while (igra.vrijeme < kada && igra.faza === 'smjer') igra.osvjezi(KADAR);
    if (igra.faza === 'smjer') igra.odaberi();
    // Malo pričeka da vidi hoće li se predomisliti; ako hoće, traži kut iznad njezina dosega.
    while (igra.vrijeme < 0.55 + kasni) igra.osvjezi(KADAR);
    const naNjoj = igra.nagib * igra.cilj.x > 0 && !nagadja;
    const visina = naNjoj ? (GOL.doseg + 1) / 2 : 0.45;
    kada = igra.vrijeme;
    while (Math.abs(igra.visinaU(kada) - visina) > 0.02) kada += KADAR / 4;
    kada += greska();
    while (igra.vrijeme < kada && igra.faza === 'visina') igra.osvjezi(KADAR);
    if (igra.faza === 'visina') igra.odaberi();
    igra.namjestiIduci();
  }
  return igra.golova;
}
const udio = (tko: Strijelac, brojke = penali) => udioOcjena(400, (sjeme) => ocjenaPoBroju(pucaj(tko, brojke, sjeme), penali.golova));

/** Udarac u točno zadanu točku; vraća što se dogodilo i kamo se Doris bacila. */
function puca(sjeme: number, x: number, y: number) {
  const igra = new Penali({ ...penali, predomisli: 0 }, sijac(sjeme));
  while (igra.nagib === 0) igra.osvjezi(KADAR);
  const { nagib } = igra;
  while (Math.abs(igra.smjerU(igra.vrijeme) - x * nagib) > 0.08) igra.osvjezi(KADAR);
  igra.odaberi();
  while (Math.abs(igra.visinaU(igra.vrijeme) - y) > 0.04) igra.osvjezi(KADAR);
  return igra.odaberi();
}

describe('penali', () => {
  it('Doris pokriva svoju stranu do visine koju doseže, a drugu ne', () => {
    for (let i = 1; i <= 20; i++) {
      expect(puca(i, 0.6, 0.4)).toBe('obrana');
      expect(puca(i, -0.6, 0.4)).toBe('gol');
      expect(puca(i, 0.6, 0.9)).toBe('gol');
      expect(puca(i, 0, 0.4)).toBe('obrana');
      expect(puca(i, -0.6, 1.15)).toBe('precka');
      expect(puca(i, 1.17, 0.4)).toBe('pored');
    }
  });

  it('udaraca je točno pet, a kad igrač čeka predugo, sudac puca umjesto njega', () => {
    const igra = new Penali(penali, sijac(5));
    let zvizduka = 0;
    for (let i = 0; i < 60 * 200 && !igra.gotovo; i++) {
      if (igra.osvjezi(KADAR)) zvizduka++;
      if (igra.faza === 'leti') igra.namjestiIduci();
    }
    expect([igra.ishodi.length, zvizduka]).toEqual([5, 10]);
    expect(igra.odaberi()).toBeUndefined();
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...penali, ...penali.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('penali', rezultati);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
