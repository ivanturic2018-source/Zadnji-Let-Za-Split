/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { DIJELOVA, Podzemlje, POLJE, type Tocka } from '../src/sustavi/podzemlje';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { gajde } = miniigre;

interface Tragac {
  /** Koliko stane i razmisli na svakom novom cilju, u sekundama. */
  misli: number;
  /** Koliko često krene prema krivom mraku. */
  zaluta: number;
  /** Koliko dijela svjetla stvarno iskoristi: tko se žuri, ne gleda do ruba. */
  gleda: number;
  brzina: number;
}
/** Nitko ne zna labirint unaprijed, ni robot: vidi samo ono što svijeća obasja. */
const ROBOT: Tragac = { misli: 0.2, zaluta: 0, gleda: 1, brzina: 1 };
const SPRETAN: Tragac = { misli: 0.35, zaluta: 0.12, gleda: 0.9, brzina: 0.95 };
const SPOR: Tragac = { misli: 0.7, zaluta: 0.16, gleda: 0.75, brzina: 0.85 };
const OKO = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

function trazi({ misli, zaluta, gleda, brzina }: Tragac, brojke: typeof gajde, sjeme: number): Podzemlje {
  const slucaj = sijac(sjeme);
  const p = new Podzemlje(brojke, slucaj);
  const { sirina, visina } = p;
  const poznato = new Uint8Array(sirina * visina);
  const polje = (t: Tocka) => Math.floor(t.y / POLJE) * sirina + Math.floor(t.x / POLJE);
  let put: number[] = [];
  let ceka = 0;

  const vidi = () => {
    const doseg = p.svjetlo * gleda;
    for (let i = 0; i < poznato.length; i++) {
      const [x, y] = [((i % sirina) + 0.5) * POLJE, (Math.floor(i / sirina) + 0.5) * POLJE];
      if (Math.hypot(x - p.mate.x, y - p.mate.y) < doseg) poznato[i] = 1;
    }
  };
  const planiraj = () => {
    const od = polje(p.mate);
    const iz = new Map<number, number>([[od, -1]]);
    const korak = new Map<number, number>([[od, 0]]);
    const red = [od];
    const mrak: { i: number; cijena: number }[] = [];
    const ciljevi = new Set([...p.dijelovi.filter(({ uzet }) => !uzet), ...(p.ima === DIJELOVA ? [p.izlaz] : [])].map(polje).filter((i) => poznato[i]));
    let nadeno: number | undefined;
    for (const i of red) {
      if (ciljevi.has(i)) {
        nadeno = i;
        break;
      }
      for (const [dx, dy] of OKO) {
        const [x, y] = [(i % sirina) + dx, Math.floor(i / sirina) + dy];
        const j = y * sirina + x;
        if (iz.has(j) || (poznato[j] && p.jeZid(x, y))) continue;
        iz.set(j, i);
        korak.set(j, korak.get(i)! + 1);
        if (poznato[j]) red.push(j);
        else mrak.push({ i: j, cijena: korak.get(j)! * POLJE + 1.2 * Math.hypot((x + 0.5) * POLJE - p.cilj.x, (y + 0.5) * POLJE - p.cilj.y) });
      }
    }
    mrak.sort((a, b) => a.cijena - b.cijena);
    let cilj = nadeno ?? mrak[slucaj() < zaluta ? Math.min(mrak.length - 1, 1 + Math.floor(slucaj() * 3)) : 0]!.i;
    put = [];
    for (; cilj !== od; cilj = iz.get(cilj)!) put.unshift(cilj);
    ceka = nadeno === undefined ? misli : misli / 2;
  };

  vidi();
  planiraj();
  let doPogleda = 0;
  while (!p.gotovo) {
    if ((doPogleda -= KADAR) <= 0) {
      doPogleda = 0.1;
      vidi();
    }
    const iduce = put[0];
    // Mrak u koji se krenulo razjasni se prije nego što se u njega uđe.
    if (iduce === undefined || (poznato[iduce] && p.jeZid(iduce % sirina, Math.floor(iduce / sirina))) || (put.length === 1 && poznato[iduce] && polje(p.mate) !== iduce && !p.dijelovi.some((d) => !d.uzet && polje(d) === iduce) && !(p.ima === DIJELOVA && polje(p.izlaz) === iduce))) planiraj();
    const cilj = put[0] ?? polje(p.mate);
    const [dx, dy] = [((cilj % sirina) + 0.5) * POLJE - p.mate.x, (Math.floor(cilj / sirina) + 0.5) * POLJE - p.mate.y];
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) put.shift();
    ceka -= KADAR;
    const v = (d: number) => (Math.abs(d) < 2 ? 0 : Math.sign(d));
    if (p.lampaUzMatu && slucaj() < 0.05) p.upali();
    p.osvjezi(KADAR, ceka > 0 ? { x: 0, y: 0 } : { x: v(dx) * brzina, y: v(dy) * brzina });
  }
  return p;
}
const udio = (tko: Tragac, brojke = gajde) => udioOcjena(200, (sjeme) => trazi(tko, brojke, sjeme).ocjena);

describe('gajde u mraku', () => {
  it('labirint je uvijek prohodan: od Mate se dođe do svakog dijela, svake lampe i izlaza', () => {
    for (const brojke of [gajde, { ...gajde, ...gajde.lakse }]) {
      for (let sjeme = 1; sjeme <= 200; sjeme++) {
        const p = new Podzemlje(brojke, sijac(sjeme));
        const kljuc = (t: Tocka) => `${Math.floor(t.x / POLJE)},${Math.floor(t.y / POLJE)}`;
        const red = [[Math.floor(p.mate.x / POLJE), Math.floor(p.mate.y / POLJE)] as [number, number]];
        const bio = new Set(red.map(String));
        for (const [x, y] of red) for (const [dx, dy] of OKO) {
          if (p.jeZid(x + dx, y + dy) || bio.has(`${x + dx},${y + dy}`)) continue;
          bio.add(`${x + dx},${y + dy}`);
          red.push([x + dx, y + dy]);
        }
        expect(p.dijelovi).toHaveLength(DIJELOVA);
        for (const t of [...p.dijelovi, p.izlaz]) expect(bio.has(kljuc(t)), `${sjeme}`).toBe(true);
        for (const { x, y } of p.lampe) expect(bio.has(kljuc({ x, y: y + POLJE / 2 }))).toBe(true);
      }
    }
  });

  it('kroz zid se ne može, ma kamo igrač hodao', () => {
    const slucaj = sijac(5);
    const p = new Podzemlje({ ...gajde, trajanje: 1000 }, sijac(4));
    let smjer = { x: 1, y: 0 };
    for (let i = 0; i < 30000; i++) {
      if (i % 25 === 0) smjer = { x: Math.floor(slucaj() * 3) - 1, y: Math.floor(slucaj() * 3) - 1 };
      p.osvjezi(KADAR, smjer);
      expect(p.jeZid(Math.floor(p.mate.x / POLJE), Math.floor(p.mate.y / POLJE))).toBe(false);
    }
  });

  it('izlaz pušta tek sa sva tri dijela, a do tada kaže koliko nedostaje', () => {
    const p = new Podzemlje(gajde, sijac(6));
    Object.assign(p.mate, p.izlaz);
    expect(p.osvjezi(KADAR, { x: 0, y: 0 })).toEqual(['zakljucano']);
    expect(p.osvjezi(KADAR, { x: 0, y: 0 })).toEqual([]);
    const redom = p.dijelovi.flatMap((dio) => {
      Object.assign(p.mate, { x: dio.x, y: dio.y });
      return p.osvjezi(KADAR, { x: 0, y: 0 });
    });
    expect(redom).toEqual(['dio', 'dio', 'svi']);
    Object.assign(p.mate, p.izlaz);
    expect(p.osvjezi(KADAR, { x: 0, y: 0 })).toEqual(['izlaz']);
    expect(p.ocjena).toBe('odlicno');
  });

  it('svijeća se smanjuje, propuh je priguši, a upaljena lampa ostaje', () => {
    const p = new Podzemlje(gajde, sijac(7));
    const pocetak = p.svjetlo;
    p.vrijeme = gajde.propuh.svakih - KADAR / 2;
    expect(p.svjetlo).toBeLessThan(pocetak);
    const prije = p.svjetlo;
    expect(p.osvjezi(KADAR, { x: 0, y: 0 })).toEqual(['propuh']);
    expect(p.svjetlo).toBeLessThan(prije * 0.7);
    const lampa = p.lampe[0]!;
    Object.assign(p.mate, { x: lampa.x, y: lampa.y + POLJE / 2 });
    expect([p.upali(), p.upali(), lampa.gori]).toEqual([true, false, true]);
  });

  it('ocjena: ispod 40 sekundi, do 60, i istek vremena', () => {
    const izadi = (sekundi: number) => {
      const p = new Podzemlje(gajde, sijac(8));
      for (const dio of p.dijelovi) dio.uzet = true;
      p.vrijeme = sekundi - KADAR;
      Object.assign(p.mate, p.izlaz);
      p.osvjezi(KADAR, { x: 0, y: 0 });
      return p.ocjena;
    };
    expect([izadi(39.9), izadi(40.1), izadi(59.5)]).toEqual(['odlicno', 'prolaz', 'prolaz']);
    const p = new Podzemlje(gajde, sijac(9));
    let zadnje: string[] = [];
    while (!p.gotovo) zadnje = p.osvjezi(KADAR, { x: 0, y: 0 });
    expect([p.ocjena, zadnje]).toEqual(['lose', ['istek']]);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const lakse = { ...gajde, ...gajde.lakse };
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      console.log('gajde', JSON.stringify(rezultati));
      for (const [ime, tko, b] of [['robot', ROBOT, gajde], ['spretan', SPRETAN, gajde], ['spor', SPOR, gajde], ['lakse', SPOR, lakse]] as const) console.log('gajde', ime, Array.from({ length: 14 }, (_, i) => trazi(tko, b, i + 1).vrijeme.toFixed(0)).join(' '));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  }, 30000);
});
