export type VrstaZapreke = 'krticnjak' | 'bala' | 'ograda';
export type Radnja = 'skok' | 'kolut';

export interface Zapreka {
  broj: number;
  vrsta: VrstaZapreke;
  x: number;
  pogodena: boolean;
  /** Krtica koja izviri tek pred Matom; prije toga se ništa ne vidi. Sekunde do nailaska. */
  izviri?: number;
}

export interface BrojkeNizbrdice {
  trajanje: number;
  brzina: { od: number; do: number };
  /** Koliko sekundi prođe između dvije zapreke. */
  razmak: { od: number; do: number };
  /** Koliko često krtica izviri u zadnji čas i koliko sekundi prije Mate. */
  iznenadi: number;
  izviri: { od: number; do: number };
  /** Koliko često druga stigne odmah iza prve i koliko sekundi iza nje. */
  parova: number;
  uParu: { od: number; do: number };
  skok: { trajanje: number; visina: number };
  kolut: number;
  /** Koliko sekundi nakon pada novi ne vrijedi. */
  zastita: number;
}

/** Mate je uvijek na istom mjestu ekrana, a brijeg ide prema njemu. */
export const BRIJEG = { x: 84, pojava: 350, pola: 4, mirniKraj: 2.4 };
/** Polovica širine zapreke i koliko visoko treba skočiti; ispod ograde se samo kotrlja. */
export const ZAPREKE: Record<VrstaZapreke, { pola: number; visina: number }> = {
  krticnjak: { pola: 8, visina: 8 },
  bala: { pola: 10, visina: 16 },
  ograda: { pola: 7, visina: Infinity },
};

/** Pravila mini igre "Kolut sira", bez crtanja, da ih može odigrati i automatski igrač. */
export class Nizbrdo {
  padova = 0;
  preostalo: number;
  zastita = 0;
  zapreke: Zapreka[] = [];
  radnja?: Radnja;
  /** Koliko radnja već traje, u sekundama. */
  uRadnji = 0;
  private doIduce = 1.4;
  private iducaUParu = false;
  private izdano = 0;

  constructor(
    private readonly brojke: BrojkeNizbrdice,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.preostalo = brojke.trajanje;
  }

  /** Koliko je utrke prošlo, 0-1. */
  get proslo(): number {
    return 1 - this.preostalo / this.brojke.trajanje;
  }

  /** Sir ubrzava, pa i Mate za njim. */
  get brzina(): number {
    const { od, do: kraj } = this.brojke.brzina;
    return od + (kraj - od) * this.proslo;
  }

  get gotovo(): boolean {
    return this.preostalo === 0;
  }

  /** Visina stopala iznad trave. */
  get visina(): number {
    if (this.radnja !== 'skok') return 0;
    const dio = this.uRadnji / this.brojke.skok.trajanje;
    return 4 * this.brojke.skok.visina * dio * (1 - dio);
  }

  /** Nova radnja počinje tek kad stara završi; iz trka se ne može i skočiti i kotrljati. */
  kreni(radnja: Radnja): boolean {
    if (this.radnja || this.gotovo) return false;
    this.radnja = radnja;
    this.uRadnji = 0;
    return true;
  }

  /** @returns Zapreka preko koje je Mate upravo pao. */
  osvjezi(dt: number): Zapreka | undefined {
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.zastita = Math.max(0, this.zastita - dt);
    if (this.radnja) {
      this.uRadnji += dt;
      if (this.uRadnji >= (this.radnja === 'skok' ? this.brojke.skok.trajanje : this.brojke.kolut)) this.radnja = undefined;
    }
    const put = this.brzina * dt;
    for (const z of this.zapreke) z.x -= put;
    this.zapreke = this.zapreke.filter(({ x }) => x > -60);
    this.doIduce -= dt;
    if (this.doIduce <= 0 && this.preostalo > BRIJEG.mirniKraj) this.dodaj();

    const udarena = this.zastita ? undefined : this.zapreke.find((z) => !z.pogodena && this.dira(z));
    if (!udarena) return undefined;
    udarena.pogodena = true;
    this.padova++;
    this.zastita = this.brojke.zastita;
    this.radnja = undefined;
    return udarena;
  }

  /** Vidi li se zapreka već. */
  vidi({ x, izviri }: Zapreka): boolean {
    return izviri === undefined || (x - BRIJEG.x) / this.brzina <= izviri;
  }

  private dira({ vrsta, x }: Zapreka): boolean {
    const { pola, visina } = ZAPREKE[vrsta];
    if (Math.abs(x - BRIJEG.x) > pola + BRIJEG.pola) return false;
    return vrsta === 'ograda' ? this.radnja !== 'kolut' : this.visina < visina;
  }

  private dodaj(): void {
    const kocka = this.slucaj();
    const vrsta = kocka < 0.36 ? 'krticnjak' : kocka < 0.68 ? 'bala' : 'ograda';
    const krtica = vrsta === 'krticnjak' && this.slucaj() < this.brojke.iznenadi;
    const { od: prije, do: kasnije } = this.brojke.izviri;
    this.zapreke.push({ broj: ++this.izdano, vrsta, x: BRIJEG.pojava, pogodena: false, ...(krtica && { izviri: prije + (kasnije - prije) * this.slucaj() }) });
    // Prema kraju je sve više parova, ali nikad tri zaredom.
    this.iducaUParu = !this.iducaUParu && this.slucaj() < this.brojke.parova * (0.4 + this.proslo);
    const { od, do: kraj } = this.iducaUParu ? this.brojke.uParu : this.brojke.razmak;
    this.doIduce = od + (kraj - od) * this.slucaj();
  }
}
