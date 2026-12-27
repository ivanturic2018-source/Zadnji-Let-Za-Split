/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { DOHVAT, MATE, POLJE, POZORNICA, Publika, TRANSPARENT, type DogadajPublike } from '../src/sustavi/publika';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { publika } = miniigre;
const lakse = { ...publika, ...publika.lakse };
const mirna = { ...publika, rupa: 0, transparenata: 0, maramica: 0 };

interface Surfer {
  kasni: number;
  /** Koliko često pogriješi u procjeni gdje je što, u pikselima. */
  netocan: number;
  /** Koliko daleko ispred sebe gleda. */
  gleda: number;
  /** S koje udaljenosti skače na kulen. */
  skaceNa: number;
}
const ROBOT: Surfer = { kasni: 0.1, netocan: 0, gleda: 46, skaceNa: 34 };
const SPRETAN: Surfer = { kasni: 0.3, netocan: 7, gleda: 40, skaceNa: 36 };
const SPOR: Surfer = { kasni: 0.6, netocan: 15, gleda: 28, skaceNa: 42 };

interface Slika {
  x: number;
  y: number;
  kx: number;
  ky: number;
  smetnje: { x: number; y: number; r: number }[];
}

function surfaj({ kasni, netocan, gleda, skaceNa }: Surfer, brojke: typeof publika, sjeme: number): Publika {
  const slucaj = sijac(sjeme);
  const p = new Publika(brojke, slucaj);
  const prije: Slika[] = [];
  let greska = [0, 0];
  let doGreske = 0;
  while (!p.gotovo) {
    prije.push({
      x: p.x, y: p.y, kx: p.kulen.x, ky: p.kulen.y,
      smetnje: [
        ...p.rupe.filter((r) => r.polumjer > 2).map((r) => ({ x: r.x, y: r.y, r: r.najveca + 3 })),
        ...p.transparenti.flatMap((t) => [-12, 0, 12].map((d) => ({ x: t.x, y: t.y + d, r: 13 }))),
        ...p.maramice.map((m) => ({ x: m.x, y: m.y, r: 14 })),
      ],
    });
    const s = prije.length > Math.round(kasni / KADAR) ? prije.shift()! : prije[0]!;
    if ((doGreske -= KADAR) <= 0) [greska, doGreske] = [[(slucaj() * 2 - 1) * netocan, (slucaj() * 2 - 1) * netocan], 0.8];
    const cilj = p.ima ? { x: POZORNICA - 10, y: s.y } : { x: s.kx + greska[0]!, y: s.ky + greska[1]! };
    const daleko = Math.hypot(cilj.x - s.x, cilj.y - s.y);
    // Osam smjerova, kao na tipkovnici: onaj koji vodi cilju, a ne u smetnju.
    let najbolje = { x: 0, y: 0, cijena: Infinity };
    for (let k = 0; k < 8; k++) {
      const [dx, dy] = [Math.round(Math.cos((k * Math.PI) / 4)), Math.round(Math.sin((k * Math.PI) / 4))];
      const n = Math.hypot(dx, dy);
      let cijena = 0;
      for (const korak of [gleda * 0.4, gleda * 0.75, gleda]) {
        const [x, y] = [s.x + (dx / n) * korak, s.y + (dy / n) * korak];
        if (y < POLJE.gore + 4 || y > POLJE.dolje - 4) cijena += 30;
        for (const m of s.smetnje) if (Math.hypot(m.x + greska[0]! - x, m.y + greska[1]! - y) < m.r + MATE) cijena += 60;
      }
      cijena += Math.hypot(cilj.x - s.x - (dx / n) * gleda, cilj.y - s.y - (dy / n) * gleda) - daleko;
      if (cijena < najbolje.cijena) najbolje = { x: dx, y: dy, cijena };
    }
    const skoci = !p.ima && !p.uZraku && Math.hypot(s.kx - s.x, s.ky - s.y) < skaceNa;
    p.osvjezi(KADAR, najbolje.x, najbolje.y, skoci);
  }
  return p;
}
const udio = (tko: Surfer, brojke = publika) => udioOcjena(100, (sjeme) => surfaj(tko, brojke, sjeme).ocjena);

describe('kulen u publici', () => {
  it('ruke kulen nose sve dalje od pozornice, ali nikad iz dvorane', () => {
    for (let sjeme = 1; sjeme <= 20; sjeme++) {
      const p = new Publika(publika, sijac(sjeme));
      const pocetak = p.kulen.x;
      while (!p.gotovo) {
        p.osvjezi(KADAR, 0, 0, false);
        expect(p.kulen.x).toBeLessThan(publika.duljina);
        expect(p.kulen.y).toBeGreaterThanOrEqual(POLJE.gore);
        expect(p.kulen.y).toBeLessThanOrEqual(POLJE.dolje);
      }
      expect(p.kulen.x).toBeGreaterThan(pocetak + 100);
      expect(p.ocjena).toBe('lose');
    }
  });

  it('kulen se hvata samo skokom, i to dok nije u zraku', () => {
    const p = new Publika(mirna, sijac(1));
    [p.x, p.y] = [p.kulen.x - 5, p.kulen.y];
    p.osvjezi(KADAR, 0, 0, false);
    expect(p.ima).toBe(false);
    expect(p.nadohvat).toBe(true);
    expect(p.osvjezi(KADAR, 0, 0, true)).toEqual(['skok', 'ulovljen']);

    const u = new Publika(mirna, sijac(2));
    while (!u.uZraku) u.osvjezi(KADAR, 0, 0, false);
    [u.x, u.y] = [u.kulen.x, u.kulen.y];
    u.osvjezi(KADAR, 0, 0, true);
    expect(u.ima).toBe(false);
  });

  it('skok preskače rupu, a tko u nju zaleti, padne jednom i zatim ga čuvaju', () => {
    const uz = (skace: boolean) => {
      const p = new Publika(mirna, sijac(3));
      p.rupe.push({ x: 120, y: p.y, najveca: 14, polumjer: 14, faza: 2.6 });
      p.x = 98;
      let skocio = false;
      for (let i = 0; i < 50; i++) {
        p.osvjezi(KADAR, 1, 0, skace && !skocio);
        skocio = true;
      }
      return p.padova;
    };
    expect([uz(true), uz(false)]).toEqual([0, 1]);
  });

  it('kulen ostaje uz Matu i kad padne', () => {
    const p = new Publika(mirna, sijac(4));
    p.ima = true;
    p.transparenti.push({ x: p.x + 60, y: p.y, smjer: 1 });
    p.x += 60;
    expect(p.osvjezi(KADAR, 0, 0, false)).toEqual(['transparent']);
    expect([p.ima, p.padova, p.lezi > 0]).toEqual([true, 1, true]);
  });

  it('pokraj svakog transparenta uvijek ostane mjesta', () => {
    expect(POLJE.dolje - POLJE.gore).toBeGreaterThan(2 * (2 * TRANSPARENT.polaVisine + 4 * MATE));
    expect(DOHVAT).toBeGreaterThan(MATE);
  });

  it('ocjena: ispod 30 sekundi i najviše jedan pad', () => {
    const stigni = (vrijeme: number, padova: number): [string, DogadajPublike[]] => {
      const p = new Publika(mirna, sijac(5));
      Object.assign(p, { ima: true, vrijeme, padova, x: POZORNICA + 0.1, vx: -60 });
      const dogadaji = p.osvjezi(KADAR, -1, 0, false);
      return [p.ocjena, dogadaji];
    };
    expect(stigni(29, 1)).toEqual(['odlicno', ['cilj']]);
    expect(stigni(29, 2)[0]).toBe('prolaz');
    expect(stigni(30, 0)[0]).toBe('prolaz');
    expect(stigni(49, 9)[0]).toBe('prolaz');
    expect(publika).toMatchObject({ trajanje: 50, sekundi: { odlicno: 30, prolaz: 50 }, padova: 1 });
  });

  it('lakša ima sporije ruke i manje rupa', () => {
    expect(lakse.ruke).toBeLessThan(publika.ruke);
    expect(lakse.rupa).toBeLessThan(publika.rupa);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      console.log('publika', JSON.stringify(rezultati));
      for (const [ime, tko, b] of [['robot', ROBOT, publika], ['spretan', SPRETAN, publika], ['spor', SPOR, publika], ['lakse', SPOR, lakse]] as const) console.log('publika', ime, Array.from({ length: 14 }, (_, i) => { const p = surfaj(tko, b, i + 1); return `${p.vrijeme.toFixed(0)}s${p.padova}p`; }).join(' '));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.sporLakse.odlicno).toBeGreaterThan(rezultati.spor.odlicno * 1.5);
  }, 30000);
});
