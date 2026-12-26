/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { Blokovi, dohvat, POMACI, SMJEROVI, slozi, UKUPNO, type Raspored, type Smjer } from '../src/sustavi/blokovi';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { blokovi } = miniigre;
const LAKSE = { ...blokovi, ...blokovi.lakse };
const POMAK = (d: Smjer) => POMACI[d][0] + POMACI[d][1] * blokovi.stupaca;

/** Neovisno o tome kako je raspored nastao: traži rješenje među svim guranjima, prvo ona koja blokove vode bliže mjestima. */
function rjesiv({ stijene, mjesta, blokovi: pocetak, mate }: Raspored): boolean {
  const n = blokovi.stupaca;
  const daleko = (p: number) => Math.min(...mjesta.map((m) => Math.abs((m % n) - (p % n)) + Math.abs(Math.floor(m / n) - Math.floor(p / n))));
  const redovi: { b: number[]; m: number }[][] = [];
  const dodaj = (b: number[], m: number) => (redovi[b.reduce((zbroj, p) => zbroj + daleko(p), 0)] ??= []).push({ b, m });
  const vidio = new Set<string>();
  dodaj(pocetak, mate);
  for (;;) {
    const stanje = redovi.find((r) => r?.length)?.pop();
    if (!stanje) return false;
    const { b, m } = stanje;
    if (b.every((x) => mjesta.includes(x))) return true;
    const doMate = dohvat(m, (p) => stijene.has(p) || b.includes(p), n);
    const kljuc = `${[...b].sort((x, y) => x - y).join()}|${Math.min(...doMate)}`;
    if (vidio.has(kljuc)) continue;
    vidio.add(kljuc);
    b.forEach((polje, i) => {
      for (const d of SMJEROVI) {
        const novo = polje + POMAK(d);
        if (doMate.has(polje - POMAK(d)) && !stijene.has(novo) && !b.includes(novo)) dodaj(b.map((x, j) => (j === i ? novo : x)), polje);
      }
    });
  }
}

/** Najkraći put hodanja do zadanog polja, kao popis smjerova. */
function hodaj(od: number, cilj: number, zauzeto: (p: number) => boolean): Smjer[] | undefined {
  const odakle = new Map<number, [number, Smjer]>();
  const red = [od];
  for (const p of red) {
    if (p === cilj) break;
    for (const d of SMJEROVI) {
      const novo = p + POMAK(d);
      if (novo === od || odakle.has(novo) || zauzeto(novo)) continue;
      odakle.set(novo, [p, d]);
      red.push(novo);
    }
  }
  if (od !== cilj && !odakle.has(cilj)) return undefined;
  const put: Smjer[] = [];
  for (let p = cilj; p !== od; p = odakle.get(p)![0]) put.unshift(odakle.get(p)![1]);
  return put;
}

type Polozaj = Pick<Blokovi, 'raspored' | 'blokovi' | 'mate'>;

/** Načini da se jedan blok dogura na neko od zadanih mjesta dok ostali miruju, od najkraćeg; razlikuju se po strani s koje dođe. */
function doguraj({ raspored: { stijene }, blokovi: b, mate: od }: Polozaj, i: number, ciljevi: number[], najvise: number): { koraci: Smjer[]; polje: number; mate: number }[] {
  const ostali = b.filter((_, k) => k !== i);
  const stoji = (p: number) => stijene.has(p) || ostali.includes(p);
  const red: { polje: number; mate: number; koraci: Smjer[] }[] = [{ polje: b[i]!, mate: od, koraci: [] }];
  const vidio = new Set<string>();
  const nacini: typeof red = [];
  for (const stanje of red) {
    const { polje, mate, koraci } = stanje;
    if (koraci.length && ciljevi.includes(polje) && nacini.push(stanje) >= najvise) break;
    for (const d of SMJEROVI) {
      const novo = polje + POMAK(d);
      if (stoji(novo) || stoji(polje - POMAK(d)) || vidio.has(`${novo},${d}`)) continue;
      const hod = hodaj(mate, polje - POMAK(d), (p) => p === polje || stoji(p));
      if (!hod) continue;
      vidio.add(`${novo},${d}`);
      red.push({ polje: novo, mate: polje, koraci: [...koraci, ...hod, d] });
    }
  }
  return nacini;
}

/** Cijelo rješenje, za svaki blok njegovi koraci: prvo koji god redom na najbliže mjesto, a ako to ne ide, isprobaju se i sva ostala. */
function plan(t: Polozaj, tocno = false): Smjer[][] | undefined {
  const slobodna = t.raspored.mjesta.filter((m) => !t.blokovi.includes(m));
  const ostalo = t.blokovi.map((b, i) => (t.raspored.mjesta.includes(b) ? -1 : i)).filter((i) => i >= 0);
  if (!ostalo.length) return [];
  for (const i of ostalo) for (const prvi of doguraj(t, i, slobodna, tocno ? Infinity : 1)) {
    const dalje = plan({ raspored: t.raspored, blokovi: t.blokovi.map((b, k) => (k === i ? prvi.polje : b)), mate: prvi.mate }, tocno);
    if (dalje) return [prvi.koraci, ...dalje];
  }
  return undefined;
}
const rijesi = (t: Polozaj) => plan(t) ?? plan(t, true);

interface Zidar {
  /** Koliko kasni pri svakoj promjeni smjera, u sekundama. */
  kasni: number;
  /** Koliko dugo smišlja put idućeg bloka, u sekundama; robot rješenje zna unaprijed. */
  misli: { od: number; do: number };
  /** Koliko često gurne kamen jedno polje predaleko. */
  pogrijesi: number;
}
const ROBOT: Zidar = { kasni: 0.2, misli: { od: 0.2, do: 0.2 }, pogrijesi: 0 };
const SPRETAN: Zidar = { kasni: 0.3, misli: { od: 6, do: 18 }, pogrijesi: 0.13 };
const SPOR: Zidar = { kasni: 0.55, misli: { od: 9, do: 24 }, pogrijesi: 0.24 };

function slazi({ kasni, misli, pogrijesi }: Zidar, brojke: typeof blokovi, sjeme: number): Blokovi {
  const slucaj = sijac(sjeme);
  const t = new Blokovi(brojke, slucaj);
  const cekaj = (s: number) => {
    for (let i = 0; i < s / KADAR && !t.gotovo; i++) t.osvjezi(KADAR);
  };
  const stani = () => {
    while (t.potez && !t.gotovo) t.osvjezi(KADAR);
  };
  let prije: Smjer | undefined;
  const korak = (d: Smjer) => {
    if (d !== prije) cekaj(kasni);
    prije = d;
    t.osvjezi(KADAR, d);
    stani();
  };
  while (!t.gotovo) {
    cekaj(misli.od + slucaj() * (misli.do - misli.od));
    const rjesenje = rijesi(t);
    if (!rjesenje) {
      // Ništa ne ide: vrati prvi blok koji nije na svojem početku, pa makar bio i dobar.
      const i = t.blokovi.findIndex((b, k) => b !== t.raspored.blokovi[k] && (!t.raspored.mjesta.includes(b) || slucaj() < 0.5));
      if (i < 0) continue;
      const uz = SMJEROVI.map((d) => ({ d, hod: hodaj(t.mate, t.blokovi[i]! - POMAK(d), (p) => t.raspored.stijene.has(p) || t.blokovi.includes(p)) })).filter((u) => u.hod);
      const { d, hod } = uz[0] ?? { d: t.gleda, hod: [] };
      for (const s of hod!) korak(s);
      stani();
      t.gleda = d;
      if (!t.vrati().length) for (const s of SMJEROVI) if (!t.raspored.stijene.has(t.ispred(s)) && !t.blokovi.includes(t.ispred(s))) { korak(s); break; }
      continue;
    }
    // Dok sve ide po planu, nakon svakog bloka samo zastane; kad pogriješi, mora misliti ispočetka.
    poPlanu: for (const [n, koraci] of rjesenje.entries()) {
      if (n) cekaj(misli.od + slucaj() * (misli.do - misli.od));
      for (const [k, d] of koraci.entries()) {
        const gura = t.blokovi.includes(t.ispred(d));
        korak(d);
        if (t.gotovo) break poPlanu;
        // Predaleko gurne samo ondje gdje bi trebao stati i obići kamen.
        if (!gura || koraci[k + 1] === d || slucaj() >= pogrijesi) continue;
        const novo = t.ispred(d);
        korak(d);
        if (t.mate === novo) break poPlanu;
      }
    }
  }
  return t;
}
const udio = (tko: Zidar, brojke = blokovi) => udioOcjena(150, (sjeme) => slazi(tko, brojke, sjeme).ocjena);

describe('blokovi', () => {
  it('svaki raspored je rješiv, i u običnoj i u lakšoj igri', () => {
    for (const brojke of [blokovi, LAKSE]) for (let sjeme = 1; sjeme <= 60; sjeme++) expect(rjesiv(slozi(brojke, sijac(sjeme))), `sjeme ${sjeme}`).toBe(true);
  }, 30000);

  it('tri bloka, tri mjesta, ništa nije već složeno, a Mate stoji na slobodnom', () => {
    for (let sjeme = 1; sjeme <= 200; sjeme++) {
      const { stijene, mjesta, blokovi: b, mate } = slozi(blokovi, sijac(sjeme));
      expect(new Set([...mjesta, ...b, mate]).size).toBe(UKUPNO * 2 + 1);
      expect([...mjesta, ...b, mate].some((p) => stijene.has(p))).toBe(false);
    }
  });

  it('kamen se gura, ne vuče, i ne ide kroz stijenu ni kroz drugi kamen', () => {
    const slucaj = sijac(9);
    const t = new Blokovi({ ...blokovi, trajanje: 1e6 }, sijac(8));
    for (let i = 0; i < 20000 && !t.gotovo; i++) {
      t.osvjezi(KADAR * 4, SMJEROVI[Math.floor(slucaj() * 4)]);
      if (i % 97 === 0) t.vrati();
      expect(new Set([...t.blokovi, t.mate]).size).toBe(UKUPNO + 1);
      expect([...t.blokovi, t.mate].some((p) => t.raspored.stijene.has(p))).toBe(false);
    }
  });

  it('E vraća kamen na početak, pa se nikad ne može zaglaviti', () => {
    for (let sjeme = 1; sjeme <= 40; sjeme++) {
      const slucaj = sijac(sjeme + 500);
      const t = new Blokovi({ ...blokovi, trajanje: 1e6 }, sijac(sjeme));
      for (let i = 0; i < 400 && !t.gotovo; i++) t.osvjezi(1, SMJEROVI[Math.floor(slucaj() * 4)]);
      if (t.gotovo) continue;
      t.osvjezi(1);
      const prije = [...t.blokovi];
      const vraceni = t.vrati();
      for (const i of vraceni) expect(t.blokovi[i]).toBe(t.raspored.blokovi[i]);
      t.blokovi.forEach((b, i) => vraceni.includes(i) || expect(b).toBe(prije[i]));
    }
    // Kad se vrate sva tri, Mate može svuda, pa vrijedi isto rješenje kao na početku.
    for (let sjeme = 1; sjeme <= 200; sjeme++) {
      const { stijene, blokovi: b, mate } = slozi(blokovi, sijac(sjeme));
      expect(dohvat(mate, (p) => stijene.has(p) || b.includes(p), blokovi.stupaca).size).toBe(blokovi.stupaca * blokovi.redaka - stijene.size - UKUPNO);
    }
  });

  it('ocjena: tri bloka, dva, pa sve ostalo; s trećim igra odmah završi', () => {
    const t = new Blokovi(blokovi, sijac(3));
    const slozi = (n: number) => t.raspored.mjesta.forEach((m, i) => (t.blokovi[i] = i < n ? m : t.raspored.blokovi[i]!));
    const ocjene = [0, 1, 2, 3].map((n) => (slozi(n), [t.ocjena, t.gotovo]));
    expect(ocjene).toEqual([['lose', false], ['lose', false], ['prolaz', false], ['odlicno', true]]);
    expect(blokovi.nagrade).toEqual({ odlicno: { energija: 20 }, prolaz: { energija: 10 }, lose: {} });
  });

  it('težina: odlično je moguće, ali čovjeku nije zajamčeno', () => {
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, LAKSE) };
    if (import.meta.env.VITE_TEZINA) {
      console.log('blokovi', JSON.stringify(rezultati));
      for (const [ime, tko, b] of [['robot', ROBOT, blokovi], ['spretan', SPRETAN, blokovi], ['spor', SPOR, blokovi], ['lakse', SPOR, LAKSE]] as const) console.log('blokovi', ime, Array.from({ length: 12 }, (_, i) => { const t = slazi(tko, b, i + 1); return `${t.vrijeme.toFixed(0)}s/${t.naMjestu}`; }).join(' '));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  }, 30000);
});
