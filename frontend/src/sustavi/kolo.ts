export type Korak = 'lijevo' | 'dolje' | 'gore' | 'desno';
export const KORACI: readonly Korak[] = ['lijevo', 'dolje', 'gore', 'desno'];

export interface Nota {
  broj: number;
  /** Kad je na crti, u sekundama od početka melodije. */
  kada: number;
  korak: Korak;
  /** Kraljičin korak: dok nije ovoliko sekundi do crte, vidi se samo kruna. */
  otkrij?: number;
  stanje: 'ceka' | 'pogodena' | 'promasena';
}

export interface BrojkeKola {
  trajanje: number;
  /** Otkucaja u minuti; mora biti isti kao tempo melodije. */
  tempo: number;
  /** Koliko strelica se koristi: četiri, a u lakšoj igri samo lijevo i desno. */
  strelica: number;
  /** Koliko sekundi nota putuje do crte. */
  putuje: number;
  /** Koliko se najviše smije pogriješiti, u sekundama. */
  prozor: number;
  /** Udio otkucaja na kojima je stanka, i udio na kojima dolazi još jedna nota na pola otkucaja. */
  stanka: number;
  brzih: { od: number; do: number };
  kraljicinih: number;
}

/** Pravila mini igre "Kolo na dvoru", bez crtanja, da ih može odigrati i automatski igrač. */
export class Kolo {
  vrijeme: number;
  pogodaka = 0;
  /** Koliko je nota zaredom pogođeno. */
  niz = 0;
  readonly note: Nota[] = [];

  /** @param doPocetka Sekunde do prve dobe melodije. */
  constructor(
    private readonly brojke: BrojkeKola,
    slucaj: () => number = Math.random,
    doPocetka = 0.5,
  ) {
    this.vrijeme = -doPocetka;
    const { trajanje, tempo, strelica, putuje, stanka, brzih, kraljicinih } = brojke;
    const doba = 60 / tempo;
    const koraci: Korak[] = strelica === 2 ? ['lijevo', 'desno'] : [...KORACI];
    let prije: Korak | undefined;
    const dodaj = (kada: number, brza: boolean) => {
      // Dva ista brza koraka zaredom noge ne stignu.
      const izbor = brza ? koraci.filter((k) => k !== prije) : koraci;
      const korak = izbor[Math.floor(slucaj() * izbor.length)]!;
      const kraljicin = !brza && kada > trajanje * 0.3 && slucaj() < kraljicinih;
      this.note.push({ broj: this.note.length, kada, korak, stanje: 'ceka', ...(kraljicin && { otkrij: 0.62 + slucaj() * 0.2 }) });
      prije = korak;
    };
    // Prve note krenu tek kad stignu proći cijeli put.
    for (let i = Math.ceil(putuje / doba); (i + 1) * doba < trajanje; i++) {
      if (i % 8 === 7 || slucaj() < stanka) continue;
      dodaj(i * doba, false);
      const dio = (i * doba) / trajanje;
      if (slucaj() < brzih.od + (brzih.do - brzih.od) * dio) dodaj((i + 0.5) * doba, true);
    }
  }

  get gotovo(): boolean {
    return this.vrijeme >= this.brojke.trajanje;
  }

  get posto(): number {
    return (100 * this.pogodaka) / this.note.length;
  }

  /** Postotak među notama koje su već prošle, za prikaz dok se pleše. */
  get postoDosad(): number {
    const proslo = this.note.filter(({ stanje }) => stanje !== 'ceka').length;
    return proslo ? Math.round((100 * this.pogodaka) / proslo) : 100;
  }

  vidiKorak({ kada, otkrij }: Nota): boolean {
    return otkrij === undefined || kada - this.vrijeme <= otkrij;
  }

  /** Lagano poravna korak s glazbom; razlika se gleda unutar jedne dobe, pa pauza ne smeta. */
  uskladi(uMelodiji: number, dt: number): void {
    const doba = 60 / this.brojke.tempo;
    const razlika = ((((uMelodiji - this.vrijeme + doba / 2) % doba) + doba) % doba) - doba / 2;
    this.vrijeme += Math.min(dt * 0.25, Math.max(-dt * 0.25, razlika));
  }

  /** @returns Note koje su upravo prošle crtu, a nitko ih nije otplesao. */
  osvjezi(dt: number): Nota[] {
    this.vrijeme += dt;
    const propustene = this.note.filter(({ stanje, kada }) => stanje === 'ceka' && this.vrijeme > kada + this.brojke.prozor);
    for (const nota of propustene) this.promasi(nota);
    return propustene;
  }

  /** Pritisak vrijedi za najbližu notu na crti; kad na crti nema ničega, ništa se ne dogodi. */
  pritisni(korak: Korak): { nota: Nota; tocno: boolean } | undefined {
    const nota = this.note
      .filter(({ stanje, kada }) => stanje === 'ceka' && Math.abs(kada - this.vrijeme) <= this.brojke.prozor)
      .sort((a, b) => Number(b.korak === korak) - Number(a.korak === korak) || Math.abs(a.kada - this.vrijeme) - Math.abs(b.kada - this.vrijeme))[0];
    if (!nota) return undefined;
    const tocno = nota.korak === korak;
    if (tocno) {
      nota.stanje = 'pogodena';
      this.pogodaka++;
      this.niz++;
    } else this.promasi(nota);
    return { nota, tocno };
  }

  private promasi(nota: Nota): void {
    nota.stanje = 'promasena';
    this.niz = 0;
  }
}
