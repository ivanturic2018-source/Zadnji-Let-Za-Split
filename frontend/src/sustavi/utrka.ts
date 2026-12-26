import type { Ocjena } from './pravila';

export type VrstaSmetnje = 'rupa' | 'lokva' | 'jez';
/** Što se upravo dogodilo; `krivo` je obilazak kružnog toka s krive strane. */
export type Dogadaj = 'rupa' | 'jez' | 'auto' | 'sorry' | 'otok' | 'krivo' | 'lokva' | 'pretekao' | 'pretekli';

export interface Smetnja {
  broj: number;
  vrsta: VrstaSmetnje;
  /** Udaljenost od starta. */
  s: number;
  /** Odmak od sredine ceste; minus je lijevo. */
  x: number;
  pogodena: boolean;
}

export interface Auto {
  broj: number;
  s: number;
  x: number;
  pogoden: boolean;
}

interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeUtrke {
  /** Duljina staze u pikselima. */
  put: number;
  otoka: number;
  /** Polovica širine ceste. */
  cesta: number;
  brzina: { koci: number; pusta: number; gas: number; sorry: number };
  skretanje: number;
  truba: number;
  /** Razmak između smetnji na cesti, u pikselima. */
  razmak: Raspon;
  /** Sekunde između dva auta iz suprotnog smjera. */
  promet: Raspon;
  /** Koliko često gospodin Sorry stane i propusti ježa. */
  propusta: number;
  zastita: number;
  udaraca: { odlicno: number };
  /** Najviše sekundi zaostatka za "prolaz". */
  zaostatak: number;
}

export const UTRKA = {
  otok: 21,
  /** Koliko se cesta proširi oko kružnog toka. */
  prosirenje: 22,
  auto: { x: 9, s: 14 },
  sorry: { x: 10, s: 17 },
  /** Koliko se ispred sebe vidi. */
  vidik: 136,
  dometTrube: 150,
};
const UBRZANJE = 105;
const KOCENJE = 230;
const TRAK = 31;
const SMETNJE: Record<VrstaSmetnje, { x: number; s: number }> = { rupa: { x: 8, s: 6 }, lokva: { x: 15, s: 7 }, jez: { x: 6, s: 5 } };
const BRZINA_JEZA = 20;
const BRZINA_PROMETA = 74;

const izmedu = (broj: number, od: number, doBroja: number) => Math.min(doBroja, Math.max(od, broj));

/** Pravila mini igre "Mini Moris", bez crtanja, da ih može odigrati i automatski igrač. */
export class Utrka {
  s = 0;
  x = -TRAK;
  v = 0;
  vrijeme = 0;
  udaraca = 0;
  zastita = 0;
  /** Koliko još auto kliže po lokvi. */
  klize = 0;
  truba: number;
  sorry = { s: 58, x: -TRAK, v: 0, mice: 0, stoji: 0, stigao: undefined as number | undefined };
  readonly smetnje: Smetnja[] = [];
  readonly otoci: number[];
  promet: Auto[] = [];
  private readonly prosao = new Set<number>();
  private readonly propustio = new Set<number>();
  private zanosi = 0;
  private doAuta = 1.5;
  private izdano = 0;
  private prvi = false;
  private stigao?: number;

  constructor(
    private readonly brojke: BrojkeUtrke,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.truba = brojke.truba;
    const { put, otoka, razmak } = brojke;
    this.otoci = Array.from({ length: otoka }, (_, i) => Math.round((put * (i + 0.75)) / otoka));
    for (let s = 330; s < put - 160; s += this.iz(razmak)) {
      // Uz kružni tok i pred ciljem cesta je čista.
      if (this.otoci.some((o) => Math.abs(o - s) < 95)) continue;
      const kocka = slucaj();
      const vrsta = kocka < 0.42 ? 'rupa' : kocka < 0.66 ? 'lokva' : 'jez';
      const trak = slucaj() < 0.85 ? -TRAK : TRAK;
      const x = vrsta === 'jez' ? -58 + slucaj() * 34 : trak + (slucaj() < 0.5 ? -15 : 14);
      this.smetnje.push({ broj: ++this.izdano, vrsta, s, x, pogodena: false });
    }
  }

  get gotovo(): boolean {
    // Kad je Sorry odavno na cilju, nema se što čekati.
    return this.stigao !== undefined || (this.sorry.stigao !== undefined && this.vrijeme > this.sorry.stigao + this.brojke.zaostatak + 9);
  }

  /** Vozi li Mate ispred gospodina Sorryja. */
  get vodi(): boolean {
    return this.sorry.stigao === undefined ? this.s > this.sorry.s : (this.stigao ?? Infinity) <= this.sorry.stigao;
  }

  get ocjena(): Ocjena {
    if (this.stigao === undefined) return 'lose';
    const kasni = this.sorry.stigao === undefined ? 0 : this.stigao - this.sorry.stigao;
    if (kasni <= 0) return this.udaraca <= this.brojke.udaraca.odlicno ? 'odlicno' : 'prolaz';
    return kasni <= this.brojke.zaostatak ? 'prolaz' : 'lose';
  }

  /** Koliko je cesta široka na tom mjestu, od sredine do ruba. */
  polaCeste(s: number): number {
    return this.brojke.cesta + UTRKA.prosirenje * this.uzOtok(s);
  }

  /** 0 daleko od kružnog toka, 1 točno uz njega. */
  uzOtok(s: number): number {
    const blizu = Math.min(...this.otoci.map((o) => Math.abs(o - s)));
    const t = izmedu(1 - (blizu - 18) / 48, 0, 1);
    return t * t * (3 - 2 * t);
  }

  /** Vraća true ako je truba imala punjenja. Tko je na dometu i pristojan je, makne se. */
  zatrubi(): boolean {
    if (!this.truba || this.gotovo) return false;
    this.truba--;
    const ispred = this.sorry.s - this.s;
    if (ispred > -20 && ispred < UTRKA.dometTrube) this.sorry.mice = 2.2;
    return true;
  }

  /** @param gas 1 gas, 0 pušta, -1 koči. @returns Sve što se u ovom koraku dogodilo. */
  osvjezi(dt: number, smjer: number, gas: number): Dogadaj[] {
    const dogodilo: Dogadaj[] = [];
    if (this.gotovo) return dogodilo;
    this.vrijeme += dt;
    this.zastita = Math.max(0, this.zastita - dt);
    this.klize = Math.max(0, this.klize - dt);
    this.vozi(dt, smjer, gas);
    this.voziSorry(dt);
    this.pustiPromet(dt);
    this.sudari(dogodilo);

    if (this.vodi !== this.prvi) {
      this.prvi = this.vodi;
      dogodilo.push(this.prvi ? 'pretekao' : 'pretekli');
    }
    if (this.s >= this.brojke.put) this.stigao = this.vrijeme;
    return dogodilo;
  }

  private vozi(dt: number, smjer: number, gas: number): void {
    const { brzina, skretanje } = this.brojke;
    const zeli = gas > 0 ? brzina.gas : gas < 0 ? brzina.koci : brzina.pusta;
    this.v += izmedu(zeli - this.v, -KOCENJE * dt, UBRZANJE * dt);
    this.x += this.klize ? this.zanosi * dt : smjer * skretanje * izmedu(this.v / 80, 0.3, 1) * dt;
    const rub = this.polaCeste(this.s) - UTRKA.auto.x;
    // Živica ne boli, ali usporava.
    if (Math.abs(this.x) > rub) {
      this.x = Math.sign(this.x) * rub;
      this.v = Math.min(this.v, 85);
    }
    this.s += this.v * dt;
  }

  private voziSorry(dt: number): void {
    const { sorry } = this;
    if (sorry.stigao !== undefined) return;
    sorry.mice = Math.max(0, sorry.mice - dt);
    sorry.stoji = Math.max(0, sorry.stoji - dt);
    // Ježa prvo pozdravi, a onda ga ponekad i propusti.
    const jez = this.smetnje.find((z) => z.vrsta === 'jez' && z.s > sorry.s && z.s - sorry.s < 46 && !this.propustio.has(z.broj));
    if (jez) {
      this.propustio.add(jez.broj);
      if (this.slucaj() < this.brojke.propusta) sorry.stoji = 1.3;
    }
    // Pristojan je i u utrci: ako puno vodi, malo pričeka, a ako zaostaje, potrudi se.
    const prednost = izmedu((this.s - sorry.s) / 900, -0.07, 0.08);
    const zeli = sorry.stoji ? 0 : this.brojke.brzina.sorry * (1 + prednost) * (sorry.mice ? 0.5 : 1);
    sorry.v += izmedu(zeli - sorry.v, -KOCENJE * dt, UBRZANJE * dt);
    const rub = this.polaCeste(sorry.s) - UTRKA.sorry.x;
    const ciljX = sorry.mice ? -rub : -TRAK - 12 * this.uzOtok(sorry.s);
    sorry.x += izmedu(ciljX - sorry.x, -60 * dt, 60 * dt);
    sorry.s += sorry.v * dt;
    if (sorry.s >= this.brojke.put) sorry.stigao = this.vrijeme;
  }

  private pustiPromet(dt: number): void {
    for (const auto of this.promet) {
      if (!auto.pogoden) auto.s -= BRZINA_PROMETA * dt;
      auto.x = TRAK + 16 * this.uzOtok(auto.s);
    }
    this.promet = this.promet.filter(({ s }) => s > this.s - 80);
    this.doAuta -= dt;
    if (this.doAuta <= 0) {
      this.doAuta = this.iz(this.brojke.promet);
      const s = this.s + 260;
      if (s < this.brojke.put - 60) this.promet.push({ broj: ++this.izdano, s, x: TRAK, pogoden: false });
    }
    for (const jez of this.smetnje) if (jez.vrsta === 'jez' && !jez.pogodena && jez.s - this.s < 190 && jez.s > this.s - 60) jez.x += BRZINA_JEZA * dt;
  }

  private sudari(dogodilo: Dogadaj[]): void {
    const { auto, sorry: kombi, otok } = UTRKA;
    const dira = (s: number, x: number, polaS: number, polaX: number) => Math.abs(s - this.s) < polaS + auto.s && Math.abs(x - this.x) < polaX + auto.x - 1;

    for (const z of this.smetnje) {
      if (z.pogodena || !dira(z.s, z.x, SMETNJE[z.vrsta].s, SMETNJE[z.vrsta].x)) continue;
      if (z.vrsta === 'lokva') {
        z.pogodena = true;
        this.klize = 0.5;
        this.zanosi = (this.slucaj() < 0.5 ? -1 : 1) * 38;
        dogodilo.push('lokva');
      } else if (!this.zastita) {
        z.pogodena = true;
        this.udari(z.vrsta, dogodilo, 55);
      }
    }
    for (const a of this.promet) {
      if (this.zastita || a.pogoden || !dira(a.s, a.x, auto.s, auto.x)) continue;
      a.pogoden = true;
      this.udari('auto', dogodilo, 25);
    }
    if (this.sorry.stigao === undefined && dira(this.sorry.s, this.sorry.x, kombi.s, kombi.x)) {
      if (!this.zastita) this.udari('sorry', dogodilo, Math.min(this.v, this.sorry.v) * 0.7);
      // Tko je straga, ne može kroz njega.
      if (this.s < this.sorry.s) this.v = Math.min(this.v, this.sorry.v);
    }
    this.otoci.forEach((o, i) => {
      if (this.prosao.has(i)) return;
      if (Math.hypot(o - this.s, this.x) < otok + auto.x) {
        this.prosao.add(i);
        this.udari('otok', dogodilo, 30);
        this.x = -(otok + auto.x + 6);
      } else if (this.s > o) {
        this.prosao.add(i);
        if (this.x > 0) this.udari('krivo', dogodilo, this.v * 0.6);
      }
    });
  }

  private udari(sto: Dogadaj, dogodilo: Dogadaj[], brzina: number): void {
    this.udaraca++;
    this.zastita = this.brojke.zastita;
    this.v = Math.min(this.v, brzina);
    dogodilo.push(sto);
  }

  private iz({ od, do: kraj }: Raspon): number {
    return od + (kraj - od) * this.slucaj();
  }
}
