/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import miniigre from '../src/podaci/miniigre.json';
import { PokretneTrake, POLJE, POMACI, type Smjer } from '../src/sustavi/pokretneTrake';
import { KADAR, sijac, udioOcjena } from './pomoc';

const { trake } = miniigre;
const SMJEROVI = Object.keys(POMACI) as Smjer[];

interface Trkac {
  /** Koliko kasni za onim što vidi, u sekundama. */
  kasni: number;
  /** Koliko često na raskrižju skrene krivo i koliko polja prođe prije nego što to shvati. */
  zaluta: number;
  shvati: number;
  /** Koliko stane i razmisli kad trake okrenu smjer ili kad se vraća. */
  razmisli: number;
}
const ROBOT: Trkac = { kasni: 0.2, zaluta: 0, shvati: 0, razmisli: 0 };
const SPRETAN: Trkac = { kasni: 0.3, zaluta: 0.12, shvati: 2, razmisli: 0.45 };
const SPOR: Trkac = { kasni: 0.45, zaluta: 0.26, shvati: 3, razmisli: 1.1 };

/** Susjedi svakog polja [redni broj, pomak x, pomak y]; labirint se ne mijenja, pa se pamte. */
const susjedi = new WeakMap<PokretneTrake, [number, number, number][][]>();
function susjediU(t: PokretneTrake): [number, number, number][][] {
  const { stupaca, redaka } = t.brojke;
  const svi = susjedi.get(t) ?? Array.from({ length: stupaca * redaka }, (_, i) => {
    const [s, r] = [Math.floor(i / redaka), i % redaka];
    return SMJEROVI.filter((d) => t.slobodno(s, r, d)).map((d): [number, number, number] => [(s + POMACI[d][0]) * redaka + r + POMACI[d][1], ...POMACI[d]]);
  });
  susjedi.set(t, svi);
  return svi;
}

/** Iz svakog polja: koliko sekundi treba do kulenova stupca, s obzirom na to kamo trake sada guraju. */
function udaljenosti(t: PokretneTrake): number[] {
  const { stupaca, redaka, trk, traka } = t.brojke;
  const svi = susjediU(t);
  const cijena = svi.map(() => Infinity);
  cijena[(stupaca - 1) * redaka + Math.min(redaka - 1, Math.max(0, Math.floor(t.kulen.y / POLJE)))] = 0;
  // Mreža je mala, pa je dovoljno ponavljati dok se nešto mijenja. Cilj je desno, pa se odande i kreće.
  for (let promjena = true; promjena; ) {
    promjena = false;
    for (let i = svi.length - 1; i >= 0; i--) {
      const u = t.trake[Math.floor(i / redaka)]![i % redaka];
      for (const [j, dx, dy] of svi[i]!) {
        const gura = u ? (POMACI[u][0] * dx + POMACI[u][1] * dy) * traka * t.okrenuto : 0;
        const nova = cijena[j]! + POLJE / (trk + gura);
        if (nova >= cijena[i]! - 1e-9) continue;
        cijena[i] = nova;
        promjena = true;
      }
    }
  }
  return cijena;
}

function pretrci({ kasni, zaluta, shvati, razmisli }: Trkac, brojke: typeof trake, sjeme: number): PokretneTrake {
  const slucaj = sijac(sjeme);
  const t = new PokretneTrake(brojke, slucaj);
  const vidio: { x: number; y: number }[] = [];
  let polje = '';
  let cilj: [number, number] = [0, 2];
  let krivo = 0;
  let stoji = kasni;
  let cijene = udaljenosti(t);
  while (!t.gotovo) {
    vidio.push({ ...t.mate });
    const sada = vidio.length > Math.round(kasni / KADAR) ? vidio.shift()! : vidio[0]!;
    // Kraj sebe čovjek osjeti brže nego što vidi, pa se položaj pogađa napola.
    const x = (sada.x + t.mate.x) / 2;
    const y = (sada.y + t.mate.y) / 2;
    const [s, r] = [Math.floor(t.mate.x / POLJE), Math.floor(t.mate.y / POLJE)];
    const blizu = Math.abs(x - (cilj[0] + 0.5) * POLJE) < 6 && Math.abs(y - (cilj[1] + 0.5) * POLJE) < 6;
    if (s === t.brojke.stupaca - 1) cilj = [s, Math.floor(t.kulen.y / POLJE)];
    else if (`${s},${r}` !== polje && (blizu || polje === '')) {
      polje = `${s},${r}`;
      const izlazi = SMJEROVI.filter((d) => t.slobodno(s, r, d));
      const poCijeni = (d: Smjer) => cijene[(s + POMACI[d][0]) * t.brojke.redaka + r + POMACI[d][1]]!;
      izlazi.sort((a, b) => poCijeni(a) - poCijeni(b));
      if (krivo > 0 && --krivo === 0) stoji = razmisli;
      if (!krivo && izlazi.length > 2 && slucaj() < zaluta) krivo = shvati;
      const d = krivo ? izlazi[Math.min(1, izlazi.length - 1)]! : izlazi[0]!;
      cilj = [s + POMACI[d][0], r + POMACI[d][1]];
    }
    const [dx, dy] = [(cilj[0] + 0.5) * POLJE - x, (cilj[1] + 0.5) * POLJE - y];
    stoji -= KADAR;
    const vodi = (razlika: number) => (Math.abs(razlika) < 3 ? 0 : Math.sign(razlika));
    const dogadaji = t.osvjezi(KADAR, stoji > 0 ? { x: 0, y: 0 } : { x: vodi(dx), y: vodi(dy) });
    if (dogadaji.includes('okret')) {
      cijene = udaljenosti(t);
      stoji = Math.max(stoji, razmisli);
    }
    // Traka ga je odnijela u drugo polje: kreće odande.
    if (Math.hypot(dx, dy) > POLJE * 1.7) polje = '';
  }
  return t;
}
const udio = (tko: Trkac, brojke = trake) => udioOcjena(200, (sjeme) => pretrci(tko, brojke, sjeme).ocjena);

describe('pokretne trake', () => {
  it('do kulena se može doći iz svakog polja, u svakom labirintu i u oba smjera traka', () => {
    for (let sjeme = 1; sjeme <= 60; sjeme++) {
      const t = new PokretneTrake(trake, sijac(sjeme));
      for (const smjer of [1, -1] as const) {
        t.okrenuto = smjer;
        expect(udaljenosti(t).every(Number.isFinite)).toBe(true);
      }
    }
  });

  it('traka je uvijek sporija od trka, pa nitko ne može ostati zarobljen', () => {
    for (const b of [trake, { ...trake, ...trake.lakse }]) expect(b.traka).toBeLessThan(b.trk * 0.7);
  });

  it('kroz pregradu se ne može, ma kamo igrač trčao', () => {
    const slucaj = sijac(5);
    const t = new PokretneTrake({ ...trake, trajanje: 1000 }, sijac(4));
    let smjer = { x: 1, y: 0 };
    for (let i = 0; i < 40000 && !t.gotovo; i++) {
      if (i % 25 === 0) smjer = { x: Math.floor(slucaj() * 3) - 1, y: Math.floor(slucaj() * 3) - 1 };
      const [s, r] = [Math.floor(t.mate.x / POLJE), Math.floor(t.mate.y / POLJE)];
      t.osvjezi(KADAR, smjer);
      const [s2, r2] = [Math.floor(t.mate.x / POLJE), Math.floor(t.mate.y / POLJE)];
      if (s === s2 && r === r2) continue;
      // Preko kuta se u istom kadru prvo prijeđe u susjedni stupac, a zatim u redak.
      if (s !== s2) expect(t.slobodno(s, r, s2 > s ? 'desno' : 'lijevo'), `${s},${r} -> ${s2},${r2}`).toBe(true);
      if (r !== r2) expect(t.slobodno(s2, r, r2 > r ? 'dolje' : 'gore'), `${s},${r} -> ${s2},${r2}`).toBe(true);
    }
  });

  it('trake okrenu smjer tek nakon najave, a u lakšoj igri nikad', () => {
    const t = new PokretneTrake(trake, sijac(6));
    const redom: string[] = [];
    while (t.vrijeme < trake.okret * 2.5) redom.push(...t.osvjezi(KADAR, { x: 0, y: 0 }));
    expect(redom).toEqual(['najava', 'okret', 'najava', 'okret']);
    expect(t.okrenuto).toBe(1);
    expect(trake.lakse.okret).toBe(0);
  });

  it('ocjena: ispod 35 sekundi, do 60, i istek vremena', () => {
    const uhvati = (sekundi: number) => {
      const t = new PokretneTrake(trake, sijac(7));
      t.vrijeme = sekundi - KADAR;
      Object.assign(t.mate, t.kulen);
      t.osvjezi(KADAR, { x: 0, y: 0 });
      return t.ocjena;
    };
    expect([uhvati(34.9), uhvati(35.1), uhvati(59.5)]).toEqual(['odlicno', 'prolaz', 'prolaz']);
    const t = new PokretneTrake(trake, sijac(8));
    while (!t.gotovo) t.osvjezi(KADAR, { x: 0, y: 0 });
    expect(t.ocjena).toBe('lose');
    expect(t.vrijeme).toBeCloseTo(60, 0);
  });

  it('težina: odlično je moguće, ali nije zajamčeno', () => {
    const lakse = { ...trake, ...trake.lakse };
    const rezultati = { robot: udio(ROBOT), spretan: udio(SPRETAN), spor: udio(SPOR), sporLakse: udio(SPOR, lakse) };
    if (import.meta.env.VITE_TEZINA) {
      console.log('trake', JSON.stringify(rezultati));
      for (const [ime, tko, b] of [['robot', ROBOT, trake], ['spretan', SPRETAN, trake], ['spor', SPOR, trake], ['lakse', SPOR, lakse]] as const) console.log('trake', ime, Array.from({ length: 14 }, (_, i) => pretrci(tko, b, i + 1).vrijeme.toFixed(0)).join(' '));
    }
    expect(rezultati.robot.odlicno).toBeGreaterThan(0.5);
    expect(rezultati.robot.odlicno).toBeLessThan(1);
    expect(rezultati.spretan.odlicno).toBeGreaterThan(0.25);
    expect(rezultati.spretan.odlicno).toBeLessThan(0.9);
    expect(rezultati.spor.lose).toBeGreaterThan(rezultati.sporLakse.lose);
  }, 30000);
});
