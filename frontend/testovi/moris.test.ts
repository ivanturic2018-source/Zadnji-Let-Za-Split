/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Utrka, UTRKA } from '../src/sustavi/utrka';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { moris } = miniigre;

interface Vozac {
  /** Koliko kasni za onim što se vidi na cesti, u sekundama. */
  kasni: number;
  /** Koliko daleko ispred sebe gleda, u pikselima. */
  gleda: number;
  /** Koliko najviše promaši mjesto na koje je htio, u pikselima. */
  netocan: number;
  /** Koliko brzo se usudi voziti: 1 stalno drži gas. */
  hrabrost: number;
}
const ROBOT: Vozac = { kasni: 0.2, gleda: 130, netocan: 0, hrabrost: 1 };
const SPRETAN: Vozac = { kasni: 0.35, gleda: 105, netocan: 7, hrabrost: 0.95 };
const SPOR: Vozac = { kasni: 0.5, gleda: 95, netocan: 10, hrabrost: 0.85 };

interface Tijelo { broj: number; s: number; x: number; polaX: number; vs: number; vx: number }

/** Gdje na cesti ima mjesta, i koliko je ono daleko od svega što dolazi. */
function odaberi(u: Utrka, vidio: Tijelo[], { kasni, gleda }: Vozac): { cilj: number; opasno: boolean } {
  let najbolji = { cilj: -31, cijena: Infinity };
  const rub = u.polaCeste(u.s + 40) - UTRKA.auto.x - 2;
  for (let x = -rub; x <= 12; x += 4) {
    let cijena = Math.abs(x - u.x) * 0.5 + Math.abs(x + 31) * 0.4 + Math.max(0, x + 12) * 1.5;
    for (const t of vidio) {
      const s = t.s + t.vs * kasni;
      const doNje = (s - u.s) / Math.max(30, u.v - t.vs);
      if (s < u.s - 32 || s - u.s > gleda || doNje > 2) continue;
      const preko = t.polaX + UTRKA.auto.x + 4 - Math.abs(t.x + t.vx * (kasni + Math.max(0, doNje)) - x);
      if (preko > 0) cijena += 200 + preko * 10;
    }
    for (const o of u.otoci) if (o > u.s - 30 && o - u.s < gleda && x > -(UTRKA.otok + UTRKA.auto.x + 4)) cijena += 900 + (x + 60) * 5;
    if (cijena < najbolji.cijena) najbolji = { cilj: x, cijena };
  }
  return { cilj: najbolji.cilj, opasno: najbolji.cijena > 190 };
}

function odvozi(vozac: Vozac, brojke: typeof moris, sjeme: number): Utrka {
  const slucaj = sijac(sjeme);
  const u = new Utrka(brojke, slucaj);
  const red: Tijelo[][] = [];
  let greska = 0;
  let doGreske = 0;
  while (!u.gotovo) {
    red.push([
      ...u.smetnje.filter((z) => !z.pogodena && Math.abs(z.s - u.s) < 200).map((z) => ({ broj: z.broj, s: z.s, x: z.x, polaX: z.vrsta === 'lokva' ? 15 : 8, vs: 0, vx: z.vrsta === 'jez' ? 20 : 0 })),
      ...u.promet.map((a) => ({ broj: a.broj, s: a.s, x: a.x, polaX: UTRKA.auto.x, vs: a.pogoden ? 0 : -74, vx: 0 })),
      ...(u.sorry.stigao === undefined ? [{ broj: 0, s: u.sorry.s, x: u.sorry.x, polaX: UTRKA.sorry.x, vs: u.sorry.v, vx: 0 }] : []),
    ]);
    const vidio = red.length > Math.round(vozac.kasni / KADAR) ? red.shift()! : red[0]!;
    doGreske -= KADAR;
    if (doGreske <= 0) [greska, doGreske] = [(slucaj() * 2 - 1) * vozac.netocan, 0.7];
    const { cilj, opasno } = odaberi(u, vidio, vozac);
    const razlika = cilj + greska - u.x;
    const ispred = u.sorry.s - u.s;
    if (u.sorry.stigao === undefined && ispred > 25 && ispred < 70 && !u.sorry.mice && u.vrijeme > 3) u.zatrubi();
    const zeli = brojke.brzina.gas * vozac.hrabrost;
    const gas = opasno && Math.abs(razlika) > 14 ? (u.v > 90 ? -1 : 0) : opasno ? 0 : u.v < zeli ? 1 : 0;
    u.osvjezi(KADAR, Math.abs(razlika) < 2.5 ? 0 : Math.sign(razlika), gas);
  }
  return u;
}
const udio = (tko: Vozac, brojke = moris) => udioOcjena(60, (sjeme) => odvozi(tko, brojke, sjeme).ocjena);

/** Vozi ravno na zadanom mjestu ceste, bez ičega osim kružnih tokova. */
function ravno(x: number): Utrka {
  const u = new Utrka({ ...moris, razmak: { od: 1e6, do: 1e6 }, promet: { od: 1e6, do: 1e6 } }, sijac(1));
  u.smetnje.length = 0;
  u.sorry.stigao = 1e6;
  while (u.s < moris.put - 5) {
    u.x = x;
    u.osvjezi(KADAR, 0, 1);
  }
  return u;
}

describe('utrka', () => {
  it('pet kružnih tokova obilazi se slijeva, a krivi smjer svaki put je udarac', () => {
    const { otoci } = new Utrka(moris, sijac(1));
    expect(otoci).toHaveLength(5);
    expect(ravno(-50).udaraca).toBe(0);
    expect(ravno(50).udaraca).toBe(5);
    expect(ravno(0).udaraca).toBe(5);
  });

  it('truba ima tri punjenja, a gospodin Sorry se na nju makne u stranu', () => {
    const u = new Utrka(moris, sijac(2));
    u.sorry.s = 100;
    const prije = u.sorry.x;
    expect(u.zatrubi()).toBe(true);
    for (let i = 0; i < 60; i++) u.osvjezi(KADAR, 0, -1);
    expect(u.sorry.x).toBeLessThan(prije - 10);
    expect([u.zatrubi(), u.zatrubi(), u.zatrubi()]).toEqual([true, true, false]);
  });

  it('ocjena: prvi i najviše 3 udarca, prvi s više ili do 3 sekunde iza, pa sve ostalo', () => {
    const zavrsi = (udaraca: number, sorryPrije: number | undefined) => {
      const u = ravno(-50);
      u.udaraca = udaraca;
      u.sorry.stigao = undefined;
      u.sorry.s = 0;
      while (!u.gotovo) u.osvjezi(KADAR, 0, 1);
      if (sorryPrije !== undefined) u.sorry.stigao = u.vrijeme - sorryPrije;
      return u.ocjena;
    };
    expect(zavrsi(3, undefined)).toBe('odlicno');
    expect(zavrsi(4, undefined)).toBe('prolaz');
    expect(zavrsi(0, 2.9)).toBe('prolaz');
    expect(zavrsi(0, 3.1)).toBe('lose');
  });

  it('tko stoji na mjestu izgubi, i utrka ipak završi', () => {
    const u = new Utrka(moris, sijac(3));
    let sekunde = 0;
    while (!u.gotovo && sekunde < 200) {
      u.s = 0;
      u.osvjezi(KADAR, 0, -1);
      sekunde += KADAR;
    }
    expect([u.gotovo, u.ocjena]).toEqual([true, 'lose']);
    expect(sekunde).toBeLessThan(110);
  });

  it('barem je 30 % lakša nego u prvoj objavi: manje udaraca', () => {
    const prije = { ...moris, cesta: 62, skretanje: 96, zastita: 1.2, razmak: { od: 125, do: 200 }, promet: { od: 1.5, do: 2.7 }, brzina: { ...moris.brzina, sorry: 152 } };
    const udaraca = (tko: Vozac, brojke: typeof moris) => Array.from({ length: 150 }, (_, i) => odvozi(tko, brojke, i + 1).udaraca).reduce((a, b) => a + b) / 150;
    for (const tko of [SPRETAN, SPOR]) {
      if (import.meta.env.VITE_TEZINA) console.log('moris udaraca', udaraca(tko, prije), udaraca(tko, moris));
      expect(udaraca(tko, moris)).toBeLessThan(udaraca(tko, prije) * 0.7);
    }
  }, 30000);

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...moris, ...moris.lakse }) };
    if (import.meta.env.VITE_TEZINA) {
      const opis = (t: Vozac, b = moris) => [1, 2, 3, 4, 5].map((i) => { const u = odvozi(t, b, i); return `${u.vrijeme.toFixed(0)}s ${u.udaraca}u ${u.vodi ? 'prvi' : `-${(u.vrijeme - (u.sorry.stigao ?? 0)).toFixed(1)}`}`; }).join(', ');
      console.log('moris', JSON.stringify(rezultati));
      for (const [ime, t, b] of [['robot', ROBOT, moris], ['spretan', SPRETAN, moris], ['spor', SPOR, moris], ['lakse', SPOR, { ...moris, ...moris.lakse }]] as const) console.log('moris', ime, opis(t, b));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    // Ni spor vozač više ne gubi često, pa se lakša igra vidi po odličnima.
    expect(rezultati.spor.lose).toBeLessThan(0.1);
    expect(rezultati.sporLakse.odlicno).toBeGreaterThan(rezultati.spor.odlicno);
  }, 20000);
});
