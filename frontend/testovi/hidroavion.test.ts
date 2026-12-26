/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { LET, LetHidroaviona, OBLICI } from '../src/sustavi/letHidroaviona';
import { ocjenaPoUdarcima } from '../src/sustavi/pravila';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { hidroavion } = miniigre;

interface Pilot {
  /** Koliko kasni ono što vidi, u sekundama. */
  kasni: number;
  /** Isto za vlastiti avion; čovjek ga osjeća pod prstom pa kasni manje. */
  kasniSvoje: number;
  /** Koliko najviše promaši visinu koju je htio, u pikselima. */
  netocan: number;
  /** Koliko daleko ispred sebe gleda, u pikselima. */
  gleda: number;
}
const ROBOT: Pilot = { kasni: 0.2, kasniSvoje: 0.2, netocan: 0, gleda: 280 };
const SPRETAN: Pilot = { kasni: 0.3, kasniSvoje: 0.12, netocan: 8, gleda: 200 };
const SPOR: Pilot = { kasni: 0.5, kasniSvoje: 0.2, netocan: 14, gleda: 140 };

interface Slika { y: number; vy: number; prepreke: { broj: number; vrsta: keyof typeof OBLICI; x: number; y: number }[] }

/** Visina na kojoj avion prođe pokraj onoga što je pred njim, po mogućnosti i pokraj idućeg. */
function cilj({ y, prepreke }: Slika, { gleda, netocan }: Pilot): number {
  const ispred = prepreke.filter(({ x, vrsta }) => x > LET.x - LET.pola.x - OBLICI[vrsta].x && x < LET.x + gleda);
  const prva = Math.min(...ispred.map(({ x }) => x));
  // Tko zna da nije precizan, drži se malo dalje.
  const razmak = LET.pola.y + Math.max(9, netocan);
  let najbolji = y;
  let najmanje = Infinity;
  for (let v = LET.vrh; v <= LET.more; v += 3) {
    let cijena = Math.abs(v - y);
    for (const p of ispred) {
      const smeta = p.vrsta === 'dizalica' ? v > p.y - razmak : Math.abs(v - p.y) < OBLICI[p.vrsta].y + razmak;
      if (smeta) cijena += p.x < prva + 80 ? 1000 : 60;
      // U zadnji čas nitko ne prelazi na drugu stranu prepreke.
      if (p.vrsta !== 'dizalica' && p.x < LET.x + 85 && v < p.y !== y < p.y) cijena += 400;
    }
    if (cijena < najmanje) [najmanje, najbolji] = [cijena, v];
  }
  return najbolji;
}

function odleti(pilot: Pilot, brojke: typeof hidroavion, sjeme: number): number {
  const { kasni, kasniSvoje, netocan } = pilot;
  const slucaj = sijac(sjeme);
  const igra = new LetHidroaviona(brojke, slucaj);
  const vidio: Slika['prepreke'][] = [];
  const osjetio: { y: number; vy: number }[] = [];
  const greske = new Map<number, number>();
  /** Uzme zapis star zadani broj sekundi; na početku najstariji koji postoji. */
  const prije = <Z>(red: Z[], sekundi: number): Z => (red.length > Math.round(sekundi / KADAR) ? red.shift()! : red[0]!);
  while (!igra.gotovo) {
    vidio.push(igra.prepreke.map((p) => ({ ...p })));
    osjetio.push({ y: igra.y, vy: igra.vy });
    const slika: Slika = { ...prije(osjetio, kasniSvoje), prepreke: prije(vidio, kasni) };
    const prva = slika.prepreke.find(({ x }) => x > LET.x - 40)?.broj ?? 0;
    if (!greske.has(prva)) greske.set(prva, (slucaj() * 2 - 1) * netocan);
    igra.osvjezi(KADAR, slika.y + slika.vy * (kasniSvoje + 0.2) > cilj(slika, pilot) + greske.get(prva)!);
  }
  return igra.udaraca;
}
const udio = (pilot: Pilot, brojke = hidroavion) => udioOcjena(80, (sjeme) => ocjenaPoUdarcima(odleti(pilot, brojke, sjeme), hidroavion.udaraca));

describe('hidroavion', () => {
  it('drži se između oblaka i mora, a more nije udarac', () => {
    const igra = new LetHidroaviona({ ...hidroavion, trajanje: 2.5 }, () => 0.99);
    while (!igra.gotovo) igra.osvjezi(KADAR, false);
    expect([igra.y, igra.udaraca]).toEqual([LET.more, 0]);
    const gore = new LetHidroaviona({ ...hidroavion, trajanje: 2.5 }, () => 0.99);
    while (!gore.gotovo) gore.osvjezi(KADAR, true);
    expect(gore.y).toBe(LET.vrh);
  });

  it('isti udarac ne broji se dvaput, a tko ne dira ništa ne prolazi čist', () => {
    let udaraca = 0;
    for (let i = 1; i <= 20; i++) {
      const igra = new LetHidroaviona(hidroavion, sijac(i));
      while (!igra.gotovo) igra.osvjezi(KADAR, false);
      expect(igra.udaraca).toBeLessThanOrEqual(hidroavion.trajanje / hidroavion.zastita);
      udaraca += igra.udaraca;
    }
    expect(udaraca / 20).toBeGreaterThan(5);
  });

  it('između dizalice i oblaka iznad nje uvijek se može proći', () => {
    for (let i = 1; i <= 200; i++) {
      const igra = new LetHidroaviona(hidroavion, sijac(i));
      while (!igra.gotovo) {
        igra.osvjezi(KADAR, igra.y > 90);
        for (const d of igra.prepreke.filter(({ vrsta }) => vrsta === 'dizalica')) {
          const oblak = igra.prepreke.find((p) => p.vrsta === 'oblak' && Math.abs(p.x - d.x) < 1);
          const strop = oblak ? oblak.y + OBLICI.oblak.y : LET.vrh - LET.pola.y;
          expect(d.y - strop).toBeGreaterThan(LET.pola.y * 2 + 20);
        }
      }
    }
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, { ...hidroavion, ...hidroavion.lakse }) };
    if (import.meta.env.VITE_TEZINA) console.log('hidroavion', rezultati);
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  });
});
