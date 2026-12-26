/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { BROD, Kanal, TUDI } from '../src/sustavi/kanal';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { brod } = miniigre;

interface Kormilar {
  kasni: number;
  /** Koliko daleko ispred sebe gleda, u pikselima. */
  gleda: number;
  /** Koliko najviše promaši pravac, u pikselima. */
  netocan: number;
  /** Koliko brzo se usudi ploviti, u pikselima u sekundi. */
  brzina: number;
  /** Koliko mu treba da se sjeti pritisnuti E. */
  sjetiSe: number;
}
const ROBOT: Kormilar = { kasni: 0.2, gleda: 62, netocan: 0, brzina: 52, sjetiSe: 0.2 };
const SPRETAN: Kormilar = { kasni: 0.35, gleda: 56, netocan: 8, brzina: 50, sjetiSe: 0.5 };
const SPOR: Kormilar = { kasni: 0.55, gleda: 48, netocan: 14, brzina: 44, sjetiSe: 1.1 };

/** Kamo ciljati na zadanom mjestu: sredinom, osim ako ondje nešto stoji. */
function pravac(k: Kanal, x: number, vidio: { x: number; y: number; polaX: number; polaY: number }[]): number {
  const [c, w] = [k.sredina(x), k.polaSirine(x) - BROD.polumjer - 3];
  let najbolje = { y: c, cijena: Infinity };
  for (let y = c - w; y <= c + w; y += 3) {
    let cijena = Math.abs(y - c) * 0.5 + Math.abs(y - k.y) * 0.25;
    for (const t of vidio) if (Math.abs(t.x - x) < t.polaX + 34 && Math.abs(t.y - y) < t.polaY + BROD.polumjer + 5) cijena += 200 - Math.abs(t.y - y) * 4;
    if (cijena < najbolje.cijena) najbolje = { y, cijena };
  }
  return najbolje.y;
}

function plovi({ kasni, gleda, netocan, brzina, sjetiSe }: Kormilar, brojke: typeof brod, sjeme: number): Kanal {
  const slucaj = sijac(sjeme);
  const k = new Kanal(brojke, slucaj);
  const prije: { x: number; y: number; kut: number; vx: number; vrtnja: number }[] = [];
  let greska = 0;
  let doGreske = 0;
  let uzUstavu = 0;
  while (!k.gotovo) {
    prije.push({ x: k.x, y: k.y, kut: k.kut, vx: k.vx, vrtnja: k.vrtnja });
    const s = prije.length > Math.round(kasni / KADAR) ? prije.shift()! : prije[0]!;
    if ((doGreske -= KADAR) <= 0) [greska, doGreske] = [(slucaj() * 2 - 1) * netocan, 0.9];
    const vidio = [
      ...k.patke.filter((p) => !p.odletjela).map((p) => ({ x: p.x, y: p.y, polaX: 6, polaY: 9 })),
      ...k.brodovi.map((b) => ({ x: b.x, y: b.y, polaX: TUDI.polaDuljine, polaY: TUDI.polaSirine })),
    ];
    const naprijed = s.x + gleda;
    const zeli = Math.atan2(pravac(k, naprijed, vidio) + greska - s.y, gleda);
    const razlika = zeli - s.kut - s.vrtnja * 0.42;
    const vrata = k.ustave.find((u) => u.otvoreno < 0.75 && u.x > k.x);
    const doVrata = vrata ? vrata.x - k.pramac : Infinity;
    if (k.ustavaIspred) {
      uzUstavu += KADAR;
      if (uzUstavu > sjetiSe) k.otvori();
    } else uzUstavu = 0;
    // Pred zatvorenom ustavom na vrijeme pusti gas, jer brod kliže.
    const smije = doVrata < 95 ? Math.max(4, (doVrata - 12) * 0.62) : brzina;
    k.osvjezi(KADAR, Math.abs(razlika) < 0.05 ? 0 : Math.sign(razlika), s.vx < smije - 2 ? 1 : s.vx > smije + 6 ? -1 : 0);
  }
  return k;
}
const udio = (tko: Kormilar, brojke = brod) => udioOcjena(200, (sjeme) => plovi(tko, brojke, sjeme).ocjena);

describe('uski brod', () => {
  it('tri ustave, a kroz zatvorenu se ne može', () => {
    const k = new Kanal({ ...brod, pataka: 0, brodova: 0, zavoj: 0, trajanje: 500, udaraca: { odlicno: 1, prolaz: 1000 } }, sijac(1));
    expect(k.ustave).toHaveLength(3);
    for (let i = 0; i < 60 * 60; i++) k.osvjezi(KADAR, 0, 1);
    expect(k.pramac).toBeLessThanOrEqual(k.ustave[0]!.x);
    expect(k.udaraca).toBeGreaterThan(0);
    expect(k.otvori()).toBe(true);
    for (let i = 0; i < 60 * 12; i++) k.osvjezi(KADAR, 0, 1);
    expect(k.pramac).toBeGreaterThan(k.ustave[0]!.x);
  });

  it('ustava se otvara samo kad je brod uz nju', () => {
    const k = new Kanal(brod, sijac(2));
    expect(k.otvori()).toBe(false);
    k.x = k.ustave[0]!.x - BROD.polaDuljine - 20;
    expect([k.otvori(), k.otvori()]).toEqual([true, false]);
  });

  it('brod kliže i kad se gas pusti, a u lakšoj igri manje u stranu', () => {
    const k = new Kanal({ ...brod, pataka: 0, brodova: 0 }, sijac(3));
    for (let i = 0; i < 120; i++) k.osvjezi(KADAR, 0, 1);
    const [x, v] = [k.x, k.vx];
    for (let i = 0; i < 60; i++) k.osvjezi(KADAR, 0, 0);
    expect(k.vx).toBeGreaterThan(v * 0.4);
    expect(k.x).toBeGreaterThan(x + 15);
    expect(brod.lakse.otpor.ustranu).toBeGreaterThan(brod.otpor.ustranu);
  });

  it('brod ostaje u kanalu ma kako se vozilo, a patke i tuđi brodovi nikad nisu u ustavi', () => {
    const slucaj = sijac(4);
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const k = new Kanal({ ...brod, udaraca: { odlicno: 1, prolaz: 1000 } }, sijac(sjeme));
      for (const t of [...k.patke, ...k.brodovi]) for (const u of k.ustave) expect(Math.abs(u.x - t.x)).toBeGreaterThan(60);
      let [okret, gas] = [0, 1];
      for (let i = 0; !k.gotovo; i++) {
        if (i % 40 === 0) [okret, gas] = [Math.floor(slucaj() * 3) - 1, slucaj() < 0.8 ? 1 : -1];
        k.otvori();
        k.osvjezi(KADAR, okret, gas);
        expect(Math.abs(k.y - k.sredina(k.x))).toBeLessThan(k.polaSirine(k.x) + 4);
      }
    }
  });

  it('ocjena: do jednog udarca, do četiri, a peti ili istek vremena završe igru', () => {
    const stigni = (udaraca: number) => {
      const k = new Kanal(brod, sijac(5));
      k.udaraca = udaraca;
      k.x = brod.put;
      k.osvjezi(KADAR, 0, 0);
      return k.ocjena;
    };
    expect([0, 1, 2, 4].map(stigni)).toEqual(['odlicno', 'odlicno', 'prolaz', 'prolaz']);
    const k = new Kanal(brod, sijac(6));
    k.udaraca = 5;
    expect([k.gotovo, k.ocjena]).toEqual([true, 'lose']);
    const stoji = new Kanal(brod, sijac(7));
    while (!stoji.gotovo) stoji.osvjezi(KADAR, 0, 0);
    expect(stoji.ocjena).toBe('lose');
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const lakse = { ...brod, ...brod.lakse };
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      console.log('brod', JSON.stringify(rezultati));
      for (const [ime, tko, b] of [['robot', ROBOT, brod], ['spretan', SPRETAN, brod], ['spor', SPOR, brod], ['lakse', SPOR, lakse]] as const) console.log('brod', ime, Array.from({ length: 12 }, (_, i) => { const k = plovi(tko, b, i + 1); return `${k.vrijeme.toFixed(0)}s${k.udaraca}u`; }).join(' '));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  }, 30000);
});
