export type Ishod = 'gol' | 'obrana' | 'precka' | 'pored';
export type Strana = -1 | 1;

export interface BrojkePenala {
  udaraca: number;
  /** Koliko sekundi traje jedan njihaj strelice, na prvom i na zadnjem udarcu. */
  njihaj: { smjer: { od: number; do: number }; visina: { od: number; do: number } };
  /** Koliko često se Doris predomisli nakon što vidi kamo Mate gleda. */
  predomisli: number;
  /** Nakon ovoliko sekundi sudac zasvira i lopta ode kamo strelica pokazuje. */
  strpljenje: number;
}

/**
 * Gol u svojim mjerama: x od -1 do 1 između stativa, y od 0 do 1 ispod prečke.
 * Doris pokriva svoju stranu i malo preko sredine, a u same kutove ne doseže: ima 78 godina.
 */
export const GOL = { rubSmjera: 1.28, vrhVisine: 1.22, preko: 0.16, doseg: 0.84 };

/** Mirna je ovoliko, pa se nagne prvi put. */
const NAGNE_SE = 0.3;
/** Kad se predomisli, to učini u ovom dijelu sekunde nakon što je smjer odabran. */
const PREDOMISLI_SE = { od: 0.2, do: 0.75 };

/** Pravila mini igre "Penali", bez crtanja, da ih može odigrati i automatski igrač. */
export class Penali {
  udarac = 0;
  golova = 0;
  faza: 'smjer' | 'visina' | 'leti' = 'smjer';
  /** Sekunde od početka faze. */
  vrijeme = 0;
  cilj = { x: 0, y: 0 };
  readonly ishodi: Ishod[] = [];
  private strana: Strana = 1;
  private okretUdarca = 0;
  private predomisao?: { kada: number; strana: Strana };

  constructor(
    private readonly brojke: BrojkePenala,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.namjesti();
  }

  get gotovo(): boolean {
    return this.ishodi.length >= this.brojke.udaraca;
  }

  /** Kamo se Doris upravo naginje; 0 dok još stoji ravno. */
  get nagib(): Strana | 0 {
    if (this.faza === 'smjer') return this.vrijeme < NAGNE_SE ? 0 : this.strana;
    return this.predomisao && (this.faza === 'leti' || this.vrijeme >= this.predomisao.kada) ? this.predomisao.strana : this.strana;
  }

  /** Dokle je strelica došla. */
  get strelica(): { x: number; y: number } {
    if (this.faza === 'smjer') return { x: this.smjerU(this.vrijeme), y: 0.3 };
    if (this.faza === 'visina') return { x: this.cilj.x, y: this.visinaU(this.vrijeme) };
    return this.cilj;
  }

  smjerU(vrijeme: number): number {
    return GOL.rubSmjera * Math.sin(((vrijeme / this.trajeNjihaj('smjer')) * 2 + this.okretUdarca) * Math.PI);
  }

  visinaU(vrijeme: number): number {
    return (GOL.vrhVisine * (1 - Math.cos((vrijeme / this.trajeNjihaj('visina')) * 2 * Math.PI))) / 2;
  }

  /** Vraća true kad sudac izgubi strpljenje, pa je odabrano što je odabrano. */
  osvjezi(dt: number): boolean {
    if (this.faza === 'leti' || this.gotovo) return false;
    this.vrijeme += dt;
    if (this.vrijeme < this.brojke.strpljenje) return false;
    this.odaberi();
    return true;
  }

  /** Prvi pritisak odabere smjer, a drugi visinu i pošalje loptu. */
  odaberi(): Ishod | undefined {
    if (this.faza === 'leti' || this.gotovo) return undefined;
    const { x, y } = this.strelica;
    if (this.faza === 'smjer') {
      this.cilj = { x, y: 0 };
      // Doris gleda kamo gleda Mate, i ponekad promijeni mišljenje.
      if (this.slucaj() < this.brojke.predomisli) {
        const strana = x < 0 ? -1 : 1;
        this.predomisao = { kada: PREDOMISLI_SE.od + this.slucaj() * (PREDOMISLI_SE.do - PREDOMISLI_SE.od), strana };
      }
      this.faza = 'visina';
      this.vrijeme = 0;
      return undefined;
    }
    // Tko puca prije nego se predomislila, prestigne je.
    if (this.predomisao && this.vrijeme < this.predomisao.kada) this.predomisao = undefined;
    this.cilj = { x, y };
    this.faza = 'leti';
    const ishod = this.presudi();
    this.ishodi.push(ishod);
    if (ishod === 'gol') this.golova++;
    return ishod;
  }

  /** Lopta je stigla kamo je stigla; ide idući udarac. */
  namjestiIduci(): void {
    if (this.gotovo) return;
    this.udarac++;
    this.namjesti();
  }

  private namjesti(): void {
    this.faza = 'smjer';
    this.vrijeme = 0;
    this.cilj = { x: 0, y: 0 };
    this.predomisao = undefined;
    this.strana = this.slucaj() < 0.5 ? -1 : 1;
    this.okretUdarca = this.slucaj() * 2;
  }

  private presudi(): Ishod {
    const { x, y } = this.cilj;
    if (Math.abs(x) > 1) return 'pored';
    if (y > 1) return 'precka';
    const premaNjoj = x * this.nagib;
    return premaNjoj > -GOL.preko && y <= GOL.doseg ? 'obrana' : 'gol';
  }

  private trajeNjihaj(sto: 'smjer' | 'visina'): number {
    const { od, do: kraj } = this.brojke.njihaj[sto];
    return od + ((kraj - od) * this.udarac) / Math.max(1, this.brojke.udaraca - 1);
  }
}
