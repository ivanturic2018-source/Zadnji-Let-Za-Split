/** Što vjetar upravo radi: miruje, diže zastave ili puše. */
export type Vjetar = 'mir' | 'najava' | 'udar';

export interface Zapuh {
  /** Kad se zastave počnu dizati i kad vjetar udari i stane, u sekundama od početka. */
  najava: number;
  udar: number;
  kraj: number;
}

interface Raspon {
  od: number;
  do: number;
}

export interface BrojkeUspona {
  /** Najviše sekundi za cijeli put. */
  trajanje: number;
  /** Koliko je kolodvor daleko, u pikselima. */
  put: number;
  brzina: number;
  /** Koliko dugo se zastave dižu prije udara; prema kraju sve kraće. */
  najava: Raspon;
  /** Svaka najava može biti kraća ili dulja za ovaj dio. */
  hirovitost: number;
  puse: Raspon;
  /** Mir između dva zapuha. */
  mir: Raspon;
  /** Koliko Mate stoji i spašava dostojanstvo nakon što mu vjetar digne kilt. */
  sram: number;
}

/** Ulica je zaleđena, pa Mate ne stane u trenu. */
const TRENJE = 210;
/** Sporije od ovoga računa se da stoji. */
const STOJI = 6;

/** Pravila mini igre "Kilt na vjetru", bez crtanja, da ih može odigrati i automatski igrač. */
export class Uspon {
  vrijeme = 0;
  x = 0;
  brzina = 0;
  /** Koliko je puta vjetar digao kilt. */
  dizanja = 0;
  /** Koliko još traje sramota. */
  sram = 0;
  drzi = false;
  readonly zapusi: Zapuh[];
  private uhvacen = -1;

  constructor(
    private readonly brojke: BrojkeUspona,
    slucaj: () => number = Math.random,
  ) {
    const { trajanje, najava, hirovitost, puse, mir } = brojke;
    this.zapusi = [];
    const izmedu = ({ od, do: kraj }: Raspon) => od + (kraj - od) * slucaj();
    for (let kada = 1.6; kada < trajanje; ) {
      const dio = kada / trajanje;
      const dize = (najava.od + (najava.do - najava.od) * dio) * (1 + (slucaj() * 2 - 1) * hirovitost);
      const udar = kada + dize;
      const kraj = udar + izmedu(puse);
      this.zapusi.push({ najava: kada, udar, kraj });
      kada = kraj + izmedu(mir);
    }
  }

  get preostalo(): number {
    return Math.max(0, this.brojke.trajanje - this.vrijeme);
  }

  get stigao(): boolean {
    return this.x >= this.brojke.put;
  }

  get gotovo(): boolean {
    return this.stigao || this.preostalo === 0;
  }

  get zapuh(): Zapuh | undefined {
    return this.zapusi.find(({ najava, kraj }) => this.vrijeme >= najava && this.vrijeme < kraj);
  }

  get vjetar(): Vjetar {
    const { zapuh } = this;
    if (!zapuh) return 'mir';
    return this.vrijeme < zapuh.udar ? 'najava' : 'udar';
  }

  /**
   * @param smjer -1 do 1; dok drži kilt ili se srami, Mate ne hoda.
   * @returns Je li vjetar upravo digao kilt.
   */
  osvjezi(dt: number, smjer: number, drzi: boolean): boolean {
    this.vrijeme += dt;
    this.sram = Math.max(0, this.sram - dt);
    this.drzi = drzi && !this.sram;
    const zeli = this.drzi || this.sram ? 0 : smjer * this.brojke.brzina;
    const korak = TRENJE * dt;
    this.brzina += Math.min(korak, Math.max(-korak, zeli - this.brzina));
    this.x = Math.min(this.brojke.put, Math.max(0, this.x + this.brzina * dt));

    const redni = this.zapusi.findIndex(({ udar, kraj }) => this.vrijeme >= udar && this.vrijeme < kraj);
    // Jedan zapuh digne kilt najviše jednom.
    if (redni < 0 || redni === this.uhvacen || this.stigao) return false;
    if (this.drzi && Math.abs(this.brzina) <= STOJI) return false;
    this.uhvacen = redni;
    this.dizanja++;
    this.sram = this.brojke.sram;
    return true;
  }
}
