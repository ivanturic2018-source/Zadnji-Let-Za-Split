export type VrstaPrepreke = 'oblak' | 'galeb' | 'dizalica';

export interface Prepreka {
  broj: number;
  vrsta: VrstaPrepreke;
  /** Sredina; kod dizalice y je njezin vrh. */
  x: number;
  y: number;
  pogodena: boolean;
}

export interface BrojkeLeta {
  trajanje: number;
  brzina: { od: number; do: number };
  /** Razmak između prepreka, u pikselima. */
  razmak: { od: number; do: number };
  /** Koliko sekundi nakon udarca novi ne vrijedi. */
  zastita: number;
}

/** Avion stoji na istom mjestu ekrana, a svijet ide prema njemu. */
export const LET = { x: 74, vrh: 32, more: 143, pola: { x: 18, y: 6 } };
const PREMA_GORE = 190;
const PREMA_DOLJE = 165;
const NAJBRZE = 74;
const POJAVA_X = 350;
/** Galeb leti prema avionu, pa se približava brže od ostalih. */
const BRZINA_GALEBA = 14;
const MIRNI_KRAJ = 3;
/** Polovica širine i visine onoga u što se može udariti. */
export const OBLICI: Record<VrstaPrepreke, { x: number; y: number }> = { oblak: { x: 19, y: 10 }, galeb: { x: 8, y: 4 }, dizalica: { x: 13, y: 0 } };

const izmedu = (broj: number, od: number, doBroja: number) => Math.min(doBroja, Math.max(od, broj));

/** Pravila mini igre "Hidroavion", bez crtanja, da ih može odigrati i automatski igrač. */
export class LetHidroaviona {
  y = 100;
  vy = 0;
  udaraca = 0;
  preostalo: number;
  zastita = 0;
  prepreke: Prepreka[] = [];
  private doIduce = 120;
  private izdano = 0;

  constructor(
    private readonly brojke: BrojkeLeta,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.preostalo = brojke.trajanje;
  }

  /** Koliko je leta prošlo, 0-1. */
  get proslo(): number {
    return 1 - this.preostalo / this.brojke.trajanje;
  }

  get brzina(): number {
    const { od, do: kraj } = this.brojke.brzina;
    return od + (kraj - od) * this.proslo;
  }

  get gotovo(): boolean {
    return this.preostalo === 0;
  }

  /** @returns Prepreka koju je avion upravo udario. */
  osvjezi(dt: number, penje: boolean): Prepreka | undefined {
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.zastita = Math.max(0, this.zastita - dt);
    this.vy = izmedu(this.vy + (penje ? -PREMA_GORE : PREMA_DOLJE) * dt, -NAJBRZE, NAJBRZE);
    const y = this.y + this.vy * dt;
    this.y = izmedu(y, LET.vrh, LET.more);
    // Na moru avion klizi na plovcima, a pod oblacima se samo izravna.
    if (this.y !== y) this.vy = 0;

    const put = this.brzina * dt;
    for (const p of this.prepreke) p.x -= put + (p.vrsta === 'galeb' ? BRZINA_GALEBA * dt : 0);
    this.prepreke = this.prepreke.filter(({ x }) => x > -40);
    this.doIduce -= put;
    if (this.doIduce <= 0 && this.preostalo > MIRNI_KRAJ) this.dodaj();

    const udarena = this.zastita ? undefined : this.prepreke.find((p) => !p.pogodena && this.dira(p));
    if (!udarena) return undefined;
    udarena.pogodena = true;
    this.udaraca++;
    this.zastita = this.brojke.zastita;
    return udarena;
  }

  private dira({ vrsta, x, y }: Prepreka): boolean {
    const oblik = OBLICI[vrsta];
    if (Math.abs(x - LET.x) > oblik.x + LET.pola.x) return false;
    return vrsta === 'dizalica' ? this.y + LET.pola.y > y : Math.abs(y - this.y) < oblik.y + LET.pola.y;
  }

  private dodaj(): void {
    const { od, do: kraj } = this.brojke.razmak;
    this.doIduce = (od + (kraj - od) * this.proslo) * (0.9 + 0.2 * this.slucaj());
    const kocka = this.slucaj();
    if (kocka < 0.36) {
      const vrh = 84 + 34 * this.slucaj();
      this.stavi('dizalica', vrh);
      // Kasnije se iznad dizalice zna naći i oblak; između njih uvijek ostane prolaz.
      if (vrh > 100 && this.slucaj() < this.proslo) this.stavi('oblak', 38);
    } else if (kocka < 0.7) {
      this.stavi('oblak', this.visina(34, 38, 100));
    } else {
      this.stavi('galeb', this.visina(22, 36, 130));
    }
  }

  /** Svaka druga prepreka cilja otprilike na avion, a ostale su bilo gdje. */
  private visina(rasap: number, od: number, doVisine: number): number {
    if (this.slucaj() < 0.5) return od + (doVisine - od) * this.slucaj();
    return izmedu(this.y - rasap + rasap * 2 * this.slucaj(), od, doVisine);
  }

  private stavi(vrsta: VrstaPrepreke, y: number): void {
    this.prepreke.push({ broj: ++this.izdano, vrsta, x: POJAVA_X, y, pogodena: false });
  }
}
