export const MAMCI = ['trupac', 'patka', 'guma'] as const;
export type StoIzroni = 'nessie' | (typeof MAMCI)[number];

export interface Pojava {
  broj: number;
  vrsta: StoIzroni;
  x: number;
  y: number;
  /** Prvi mjehurići, izranjanje i povratak pod vodu, u sekundama od početka. */
  najava: number;
  izroni: number;
  do: number;
  snimljena: boolean;
}

export interface BrojkeJezera {
  trajanje: number;
  /** Koliko puta izroni Nessie i koliko je mamaca. */
  pojava: number;
  mamaca: number;
  /** Koliko se fotoaparat puni nakon svake slike. */
  punjenje: number;
  brzinaTrazila: number;
  najava: number;
  /** Koliko dugo je Nessie iznad vode, na početku i na kraju. */
  vidljiva: { od: number; do: number };
}

/** Po čemu se tražilo može pomicati i koliko mu je veliko polje. */
export const JEZERO = { lijevo: 26, desno: 294, gore: 76, dolje: 146, pola: { x: 21, y: 16 } };

/** Pravila mini igre "Nessie", bez crtanja, da ih može odigrati i automatski igrač. */
export class Jezero {
  vrijeme = 0;
  slika = 0;
  punjenje = 0;
  readonly trazilo = { x: 160, y: 110 };
  readonly pojave: Pojava[];

  constructor(
    private readonly brojke: BrojkeJezera,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.pojave = this.rasporedi();
  }

  get gotovo(): boolean {
    return this.vrijeme >= this.brojke.trajanje;
  }

  /** Sve što se upravo vidi: mjehurići ili ono što je izronilo. */
  get sada(): Pojava[] {
    return this.pojave.filter(({ najava, do: kraj }) => this.vrijeme >= najava && this.vrijeme < kraj);
  }

  jeVani({ izroni, do: kraj }: Pojava): boolean {
    return this.vrijeme >= izroni && this.vrijeme < kraj;
  }

  /** @param smjer Vodoravno i okomito, svako od -1 do 1. */
  osvjezi(dt: number, smjer: { x: number; y: number }): void {
    this.vrijeme += dt;
    this.punjenje = Math.max(0, this.punjenje - dt);
    const duljina = Math.max(1, Math.hypot(smjer.x, smjer.y));
    const korak = (this.brojke.brzinaTrazila * dt) / duljina;
    const { trazilo: t } = this;
    t.x = Math.min(JEZERO.desno, Math.max(JEZERO.lijevo, t.x + smjer.x * korak));
    t.y = Math.min(JEZERO.dolje, Math.max(JEZERO.gore, t.y + smjer.y * korak));
  }

  uTrazilu({ x, y }: Pojava): boolean {
    return Math.abs(x - this.trazilo.x) <= JEZERO.pola.x && Math.abs(y - this.trazilo.y) <= JEZERO.pola.y;
  }

  /** Snimi ono što je u tražilu; dok se fotoaparat puni, ništa se ne dogodi. */
  snimi(): { sto: StoIzroni | 'prazno' } | undefined {
    if (this.punjenje) return undefined;
    this.punjenje = this.brojke.punjenje;
    const vani = this.sada.filter((p) => this.jeVani(p) && !p.snimljena && this.uTrazilu(p));
    const pojava = vani.find(({ vrsta }) => vrsta === 'nessie') ?? vani[0];
    if (!pojava) return { sto: 'prazno' };
    pojava.snimljena = true;
    if (pojava.vrsta === 'nessie') this.slika++;
    // Kad je snimljena, još kratko pozira pa zaroni.
    pojava.do = Math.min(pojava.do, this.vrijeme + 0.5);
    return { sto: pojava.vrsta };
  }

  /** Nessie izranja u jednakim razmacima s malo slučaja, a mamci se ubacuju između. */
  private rasporedi(): Pojava[] {
    const { trajanje, pojava: nessie, mamaca, najava, vidljiva } = this.brojke;
    const razmak = (trajanje - 4) / nessie;
    const popis: Pojava[] = [];
    const dodaj = (vrsta: StoIzroni, kada: number) => {
      const izroni = kada + najava;
      const traje = vidljiva.od + ((vidljiva.do - vidljiva.od) * kada) / trajanje;
      popis.push({ broj: 0, vrsta, x: 0, y: 0, najava: kada, izroni, do: izroni + traje, snimljena: false });
    };
    for (let i = 0; i < nessie; i++) dodaj('nessie', 1 + razmak * i + this.slucaj() * razmak * 0.35);
    for (let i = 0; i < mamaca; i++) dodaj(MAMCI[i % MAMCI.length]!, 1.6 + (razmak * nessie * (i + 0.45 + this.slucaj() * 0.35)) / mamaca);
    popis.sort((a, b) => a.najava - b.najava);
    popis.forEach((p, i) => {
      p.broj = i + 1;
      const prije = popis[i - 1];
      do {
        p.x = JEZERO.lijevo + 8 + this.slucaj() * (JEZERO.desno - JEZERO.lijevo - 16);
        p.y = JEZERO.gore + 6 + this.slucaj() * (JEZERO.dolje - JEZERO.gore - 12);
      } while (prije && Math.hypot(p.x - prije.x, p.y - prije.y) < 70);
    });
    return popis;
  }
}
