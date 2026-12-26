import { ocjenaPoVremenu, type Ocjena } from './pravila';

/** Labirint je složen od kvadratnih polja ove veličine, u pikselima. */
export const POLJE = 32;
/** Koliko sredina Mate mora ostati od ruba polja u kojem je pregrada. */
const ODMAK = 9;
/** Koliko blizu kulenu treba doći da ga se uhvati. */
const DOSEG = 17;
/** Ako zapne za kut, Mate se sam pomakne prema prolazu, u pikselima u sekundi. */
const PODVUCI = 60;

export interface BrojkeTraka {
  stupaca: number;
  redaka: number;
  /** Koliko sekundi kulen putuje do otvora za Sydney. */
  trajanje: number;
  sekundi: { odlicno: number; prolaz: number };
  /** Matin trk i brzina trake, u pikselima u sekundi. */
  trk: number;
  traka: number;
  /** Udio polja na kojima je traka i udio pregrada koje nedostaju, pa ima više putova. */
  trakasto: number;
  prolaza: number;
  /** Svakih koliko sekundi trake okrenu smjer i koliko prije toga zazvoni; 0 znači nikad. */
  okret: number;
  najava: number;
}

export type Smjer = 'desno' | 'dolje' | 'lijevo' | 'gore';
export const POMACI: Record<Smjer, readonly [number, number]> = { desno: [1, 0], dolje: [0, 1], lijevo: [-1, 0], gore: [0, -1] };
const SMJEROVI = Object.keys(POMACI) as Smjer[];
export type Dogadaj = 'najava' | 'okret' | 'uhvacen' | 'ukrcan';

/** Pravila mini igre "Pokretne trake", bez crtanja, da ih može odigrati i automatski igrač. */
export class PokretneTrake {
  vrijeme = 0;
  /** 1 ili -1: trake idu kako su nacrtane ili obrnuto. */
  okrenuto: 1 | -1 = 1;
  uhvacen = false;
  readonly mate: { x: number; y: number };
  /** Traka u polju [stupac][redak], ili ništa ako je ondje običan pod. */
  readonly trake: (Smjer | undefined)[][];
  /** Prolazi iz polja; ključ je "stupac,redak,smjer". */
  private readonly prolazi = new Set<string>();
  private najavljeno = false;

  constructor(
    readonly brojke: BrojkeTraka,
    slucaj: () => number = Math.random,
  ) {
    const { stupaca, redaka, trakasto, prolaza } = brojke;
    const uzmi = <T>(popis: readonly T[]): T => popis[Math.floor(slucaj() * popis.length)]!;
    const labirint = stupaca - 1;

    // Labirint: s kraja puta uvijek se krene u nasumično neposjećeno polje, pa se do svakog može doći.
    const posjecena = new Set(['0,2']);
    const put: [number, number][] = [[0, Math.floor(redaka / 2)]];
    while (put.length) {
      const [s, r] = put[put.length - 1]!;
      const dalje = SMJEROVI.filter((d) => {
        const [x, y] = [s + POMACI[d][0], r + POMACI[d][1]];
        return x >= 0 && x < labirint && y >= 0 && y < redaka && !posjecena.has(`${x},${y}`);
      });
      if (!dalje.length) {
        put.pop();
        continue;
      }
      const d = uzmi(dalje);
      const novo: [number, number] = [s + POMACI[d][0], r + POMACI[d][1]];
      this.otvori(s, r, d);
      posjecena.add(novo.join(','));
      put.push(novo);
    }
    for (let s = 0; s < labirint; s++) for (let r = 0; r < redaka; r++) {
      if (s + 1 < labirint && slucaj() < prolaza) this.otvori(s, r, 'desno');
      if (r + 1 < redaka && slucaj() < prolaza) this.otvori(s, r, 'dolje');
    }
    // Zadnji stupac je dugačka traka za Sydney, s dva ulaza.
    for (let r = 0; r + 1 < redaka; r++) this.otvori(labirint, r, 'dolje');
    this.otvori(labirint - 1, Math.floor(slucaj() * 2), 'desno');
    this.otvori(labirint - 1, redaka - 1 - Math.floor(slucaj() * 2), 'desno');

    this.trake = Array.from({ length: stupaca }, (_, s) =>
      Array.from({ length: redaka }, (_, r) => {
        if (s === labirint || (s === 0 && r === 2) || slucaj() >= trakasto) return undefined;
        return uzmi(SMJEROVI.filter((d) => this.slobodno(s, r, d)));
      }),
    );
    this.mate = { x: POLJE / 2, y: (Math.floor(redaka / 2) + 0.5) * POLJE };
  }

  private otvori(s: number, r: number, d: Smjer): void {
    const [dx, dy] = POMACI[d];
    this.prolazi.add(`${s},${r},${d}`).add(`${s + dx},${r + dy},${SMJEROVI[(SMJEROVI.indexOf(d) + 2) % 4]}`);
  }

  slobodno(s: number, r: number, d: Smjer): boolean {
    return this.prolazi.has(`${s},${r},${d}`);
  }

  /** Kulen se vozi od dna zadnjeg stupca prema otvoru na vrhu. */
  get kulen(): { x: number; y: number } {
    const { stupaca, redaka, trajanje } = this.brojke;
    const dno = (redaka - 0.5) * POLJE;
    return { x: (stupaca - 0.5) * POLJE, y: dno - (dno - 20) * Math.min(1, this.vrijeme / trajanje) };
  }

  get gotovo(): boolean {
    return this.uhvacen || this.vrijeme >= this.brojke.trajanje;
  }

  get ocjena(): Ocjena {
    return this.uhvacen ? ocjenaPoVremenu(this.vrijeme, this.brojke.sekundi) : 'lose';
  }

  /** Koliko je sekundi do idućeg okreta; bez okretanja beskonačno. */
  get doOkreta(): number {
    const { okret } = this.brojke;
    return okret ? okret - (this.vrijeme % okret) : Infinity;
  }

  /** Kamo traka ispod zadane točke gura, u pikselima u sekundi. */
  guranje(x: number, y: number): readonly [number, number] {
    const traka = this.trake[Math.floor(x / POLJE)]?.[Math.floor(y / POLJE)];
    if (!traka) return [0, 0];
    const v = this.brojke.traka * this.okrenuto;
    return [POMACI[traka][0] * v, POMACI[traka][1] * v];
  }

  /** @param smjer Kamo igrač trči; dijagonala nije brža. */
  osvjezi(dt: number, smjer: { x: number; y: number }): Dogadaj[] {
    if (this.gotovo) return [];
    const dogadaji: Dogadaj[] = [];
    const prije = this.doOkreta;
    this.vrijeme += dt;
    if (this.doOkreta > prije) {
      this.okrenuto = this.okrenuto === 1 ? -1 : 1;
      this.najavljeno = false;
      dogadaji.push('okret');
    } else if (!this.najavljeno && this.doOkreta <= this.brojke.najava) {
      this.najavljeno = true;
      dogadaji.push('najava');
    }

    const duljina = Math.hypot(smjer.x, smjer.y);
    const v = duljina > 1 ? this.brojke.trk / duljina : this.brojke.trk;
    const [gx, gy] = this.guranje(this.mate.x, this.mate.y);
    this.pomakni('x', smjer.x * v + gx, dt);
    this.pomakni('y', smjer.y * v + gy, dt);

    const { kulen, mate } = this;
    if (Math.hypot(kulen.x - mate.x, kulen.y - mate.y) < DOSEG) {
      this.uhvacen = true;
      dogadaji.push('uhvacen');
    } else if (this.gotovo) dogadaji.push('ukrcan');
    return dogadaji;
  }

  /** Pomak po jednoj osi, do pregrade; tko zapne za kut, sklizne u prolaz. */
  private pomakni(os: 'x' | 'y', v: number, dt: number): void {
    const znak = Math.sign(v);
    if (!znak) return;
    const po = os === 'x' ? 'y' : 'x';
    const { mate } = this;
    const a = Math.floor(mate[os] / POLJE);
    const b = Math.floor(mate[po] / POLJE);
    const novo = mate[os] + v * dt;
    const rub = znak > 0 ? (a + 1) * POLJE - ODMAK : a * POLJE + ODMAK;
    if ((novo - rub) * znak <= 0) {
      mate[os] = novo;
      return;
    }
    const naprijed: Smjer = os === 'x' ? (znak > 0 ? 'desno' : 'lijevo') : znak > 0 ? 'dolje' : 'gore';
    const prolaz = (uzduz: number, preko: number, d: Smjer) => (os === 'x' ? this.slobodno(uzduz, preko, d) : this.slobodno(preko, uzduz, d));
    const stani = () => {
      if ((rub - mate[os]) * znak > 0) mate[os] = rub;
    };
    if (!prolaz(a, b, naprijed)) {
      stani();
      return;
    }
    // Stoji li dijelom u susjednom polju, i ondje mora biti slobodno.
    const uPolju = mate[po] - b * POLJE;
    const strana = uPolju < ODMAK ? -1 : uPolju > POLJE - ODMAK ? 1 : 0;
    const uStranu: Smjer = os === 'x' ? (strana > 0 ? 'dolje' : 'gore') : strana > 0 ? 'desno' : 'lijevo';
    if (strana && !(prolaz(a, b + strana, naprijed) && prolaz(a + znak, b, uStranu))) {
      if ((mate[os] - rub) * znak < 1) {
        stani();
        mate[po] -= strana * PODVUCI * dt;
        return;
      }
    }
    mate[os] = novo;
  }
}
