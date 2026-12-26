import type { Ocjena } from './pravila';
import { ocjenaPoBroju } from './pravila';

export type Smjer = 'desno' | 'dolje' | 'lijevo' | 'gore';
export const POMACI: Record<Smjer, readonly [number, number]> = { desno: [1, 0], dolje: [0, 1], lijevo: [-1, 0], gore: [0, -1] };
export const SMJEROVI = Object.keys(POMACI) as Smjer[];

export interface BrojkeBlokova {
  stupaca: number;
  redaka: number;
  trajanje: number;
  /** Koliko blokova treba za ocjenu. */
  blokova: { odlicno: number; prolaz: number };
  /** Koliko guranja najmanje i najviše dijeli blok od mjesta. */
  guranja: { od: number; do: number };
  /** Stijene koje smetaju usred polja. */
  stijena: number;
  /** Koliko sekundi traje jedan korak, i koliko kad se pritom gura kamen. */
  korak: number;
  guranje: number;
}

/** Tri bloka, uvijek: toliko ih majstoru Gromu nedostaje. */
export const UKUPNO = 3;
export type Dogadaj = 'gurnuo' | 'sjeo' | 'maknuo' | 'zapeo';

/** Polje je jedan broj: redak * stupaca + stupac. */
export interface Raspored {
  stijene: Set<number>;
  mjesta: number[];
  blokovi: number[];
  mate: number;
}

/** Sva polja do kojih Mate može doći, a da ništa ne gurne. */
export function dohvat(od: number, zauzeto: (polje: number) => boolean, stupaca: number): Set<number> {
  const vidio = new Set([od]);
  const red = [od];
  for (const polje of red) {
    for (const d of SMJEROVI) {
      const dalje = polje + POMACI[d][0] + POMACI[d][1] * stupaca;
      if (vidio.has(dalje) || zauzeto(dalje)) continue;
      vidio.add(dalje);
      red.push(dalje);
    }
  }
  return vidio;
}

/**
 * Slaže raspored unatrag: blokovi krenu sa svojih mjesta, a Mate ih jedan po jedan *vuče* odande.
 * Tko te poteze ponovi obrnutim redom gurajući, riješio je zagonetku, pa je svaka rješiva.
 */
export function slozi(brojke: BrojkeBlokova, slucaj: () => number): Raspored {
  const { stupaca, redaka, guranja, stijena } = brojke;
  const uzmi = <T>(popis: readonly T[]): T => popis[Math.floor(slucaj() * popis.length)]!;
  const rub = (polje: number) => {
    const [s, r] = [polje % stupaca, Math.floor(polje / stupaca)];
    return s === 0 || r === 0 || s === stupaca - 1 || r === redaka - 1;
  };
  const unutra = Array.from({ length: stupaca * redaka }, (_, i) => i).filter((i) => !rub(i));

  for (;;) {
    const stijene = new Set(Array.from({ length: stupaca * redaka }, (_, i) => i).filter(rub));
    for (let i = 0; i < stijena; i++) stijene.add(uzmi(unutra));
    const slobodna = unutra.filter((i) => !stijene.has(i));
    // Bez džepova do kojih se ne može doći.
    if (dohvat(slobodna[0]!, (i) => stijene.has(i), stupaca).size !== slobodna.length) continue;

    const mjesta: number[] = [];
    while (mjesta.length < UKUPNO) {
      const polje = uzmi(slobodna);
      if (!mjesta.includes(polje)) mjesta.push(polje);
    }
    const blokovi = [...mjesta];
    let mate = uzmi(slobodna.filter((i) => !mjesta.includes(i)));
    if (!blokovi.every((_, i) => {
      const izbor = odvuci(blokovi, i, mate, stijene, stupaca).filter(({ vukao, polje }) => vukao >= guranja.od && vukao <= guranja.do && !mjesta.includes(polje));
      if (!izbor.length) return false;
      const kraj = uzmi(izbor);
      blokovi[i] = kraj.polje;
      mate = kraj.mate;
      return true;
    })) continue;

    // S blokovima na početku Mate mora moći svuda, pa ih E uvijek vrati u rješiv raspored.
    const doMate = dohvat(mate, (i) => stijene.has(i) || blokovi.includes(i), stupaca);
    if (doMate.size !== slobodna.length - UKUPNO) continue;
    return { stijene, mjesta, blokovi, mate: uzmi([...doMate].filter((i) => !mjesta.includes(i))) };
  }
}

/** Kamo se jedan blok može odvući dok ostali miruju, i s koliko povlačenja. */
function odvuci(blokovi: readonly number[], i: number, odakle: number, stijene: Set<number>, stupaca: number): { polje: number; mate: number; vukao: number }[] {
  const ostali = blokovi.filter((_, k) => k !== i);
  const stoji = (p: number) => stijene.has(p) || ostali.includes(p);
  const red = [{ polje: blokovi[i]!, mate: odakle, vukao: 0 }];
  const vidio = new Set<string>();
  for (const { polje, mate, vukao } of red) {
    const doMate = dohvat(mate, (p) => p === polje || stoji(p), stupaca);
    for (const d of SMJEROVI) {
      const korak = POMACI[d][0] + POMACI[d][1] * stupaca;
      const [novo, iza] = [polje + korak, polje + 2 * korak];
      if (!doMate.has(novo) || stoji(iza) || vidio.has(`${novo},${d}`)) continue;
      vidio.add(`${novo},${d}`);
      red.push({ polje: novo, mate: iza, vukao: vukao + 1 });
    }
  }
  return red.slice(1);
}

/** Pravila mini igre "Blokovi", bez crtanja, da ih može odigrati i automatski igrač. */
export class Blokovi {
  vrijeme = 0;
  readonly raspored: Raspored;
  readonly blokovi: number[];
  mate: number;
  gleda: Smjer = 'dolje';
  /** Korak u tijeku: odakle i koliko ga je prošlo, od 0 do 1. */
  potez?: { od: number; dio: number; trajanje: number; blok?: number };
  private zadnji?: number;

  constructor(
    readonly brojke: BrojkeBlokova,
    slucaj: () => number = Math.random,
  ) {
    this.raspored = slozi(brojke, slucaj);
    this.blokovi = [...this.raspored.blokovi];
    this.mate = this.raspored.mate;
  }

  get naMjestu(): number {
    return this.blokovi.filter((b) => this.raspored.mjesta.includes(b)).length;
  }

  get gotovo(): boolean {
    return this.vrijeme >= this.brojke.trajanje || (this.naMjestu === UKUPNO && !this.potez);
  }

  get ocjena(): Ocjena {
    return ocjenaPoBroju(this.naMjestu, this.brojke.blokova);
  }

  ispred(d: Smjer, od = this.mate): number {
    return od + POMACI[d][0] + POMACI[d][1] * this.brojke.stupaca;
  }

  /** @param smjer Kamo igrač želi; novi korak počinje tek kad stari završi. */
  osvjezi(dt: number, smjer?: Smjer): Dogadaj[] {
    if (this.gotovo) return [];
    this.vrijeme += dt;
    if (this.potez) {
      this.potez.dio += dt / this.potez.trajanje;
      if (this.potez.dio < 1) return [];
      this.potez = undefined;
    }
    return smjer ? this.kreni(smjer) : [];
  }

  private kreni(smjer: Smjer): Dogadaj[] {
    this.gleda = smjer;
    const { stijene, mjesta } = this.raspored;
    const novo = this.ispred(smjer);
    if (stijene.has(novo)) return [];
    const blok = this.blokovi.indexOf(novo);
    const { korak, guranje } = this.brojke;
    if (blok < 0) {
      this.potez = { od: this.mate, dio: 0, trajanje: korak };
      this.mate = novo;
      return [];
    }
    const iza = this.ispred(smjer, novo);
    this.zadnji = blok;
    if (stijene.has(iza) || this.blokovi.includes(iza)) return ['zapeo'];
    const bioNaMjestu = mjesta.includes(novo);
    this.blokovi[blok] = iza;
    this.potez = { od: this.mate, dio: 0, trajanje: guranje, blok };
    this.mate = novo;
    return ['gurnuo', ...(mjesta.includes(iza) ? ['sjeo' as const] : bioNaMjestu ? ['maknuo' as const] : [])];
  }

  /**
   * Vrati na početak blok pred Matom, a ako ga ondje nema, onaj koji je zadnji gurnuo.
   * @returns Blokovi koji su se vratili; prazno ako nema što ili Mate stoji na tom mjestu.
   */
  vrati(): number[] {
    if (this.potez || this.gotovo) return [];
    const pred = this.blokovi.indexOf(this.ispred(this.gleda));
    let blok = pred >= 0 ? pred : (this.zadnji ?? -1);
    const vraceni: number[] = [];
    // Ako je na njegovu mjestu drugi blok, vrati se i on.
    while (blok >= 0 && !vraceni.includes(blok)) {
      const pocetak = this.raspored.blokovi[blok]!;
      if (pocetak === this.mate) return [];
      if (this.blokovi[blok] !== pocetak) vraceni.push(blok);
      blok = this.blokovi.findIndex((b, i) => b === pocetak && i !== blok);
    }
    for (const i of vraceni) this.blokovi[i] = this.raspored.blokovi[i]!;
    return vraceni;
  }
}
