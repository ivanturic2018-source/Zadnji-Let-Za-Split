/** Kamo paket ide: lijevo Slavonija, dolje Zagreb, desno Dalmacija. Isti redoslijed imaju kadrovi naljepnice. */
export const ODREDISTA = ['lijevo', 'dolje', 'desno'] as const;
export type Odrediste = (typeof ODREDISTA)[number];

export interface Paket {
  broj: number;
  cilj: Odrediste;
  y: number;
}

export interface BrojkePaketa {
  ukupno: number;
  /** Brzina trake na prvom i na zadnjem paketu, u pikselima u sekundi. */
  brzina: { od: number; do: number };
  /** Razmak između dva paketa, u pikselima. */
  razmak: number;
}

/** Sredina paketa kad ulazi na traku, kad izađe ispod zavjese i kad padne s kraja trake. */
export const PUT_PAKETA = { ulaz: 22, otkriven: 66, kraj: 118 };

/** Pravila mini igre "Paketi", bez crtanja, da ih može odigrati i automatski igrač. */
export class TrakaPaketa {
  readonly paketi: Paket[] = [];
  tocnih = 0;
  /** Koliko je paketa već otišlo s trake, točno ili krivo. */
  rijeseno = 0;
  private izdano = 0;

  constructor(
    private readonly brojke: BrojkePaketa,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.izdaj();
  }

  get gotovo(): boolean {
    return this.rijeseno === this.brojke.ukupno;
  }

  get brzina(): number {
    const { ukupno, brzina } = this.brojke;
    return brzina.od + ((brzina.do - brzina.od) * this.rijeseno) / (ukupno - 1);
  }

  /** Paket o kojem se upravo odlučuje; dok je ispod zavjese, nema ga. */
  get naRedu(): Paket | undefined {
    const prvi = this.paketi[0];
    return prvi && prvi.y >= PUT_PAKETA.otkriven ? prvi : undefined;
  }

  /** Pomakne traku i vrati paket koji je s nje pao, ako ga ima. */
  osvjezi(dt: number): Paket | undefined {
    const pomak = this.brzina * dt;
    for (const paket of this.paketi) paket.y += pomak;
    const zadnji = this.paketi.at(-1);
    if (this.izdano < this.brojke.ukupno && (!zadnji || zadnji.y - PUT_PAKETA.ulaz >= this.brojke.razmak)) this.izdaj();
    if (!this.paketi.length || this.paketi[0]!.y < PUT_PAKETA.kraj) return undefined;
    this.rijeseno++;
    return this.paketi.shift();
  }

  /** Pošalje paket na redu; ako ga nema, pritisak se ne broji. */
  posalji(kamo: Odrediste): { paket: Paket; tocno: boolean } | undefined {
    const paket = this.naRedu;
    if (!paket) return undefined;
    this.paketi.shift();
    this.rijeseno++;
    const tocno = paket.cilj === kamo;
    if (tocno) this.tocnih++;
    return { paket, tocno };
  }

  private izdaj(): void {
    const cilj = ODREDISTA[Math.floor(this.slucaj() * ODREDISTA.length)]!;
    this.paketi.push({ broj: ++this.izdano, cilj, y: PUT_PAKETA.ulaz });
  }
}
