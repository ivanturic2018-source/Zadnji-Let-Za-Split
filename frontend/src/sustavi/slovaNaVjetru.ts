/** Stvarno ime mjesta, 58 slova. Nitko ga ne izgovori iz prve, a razglas ni iz druge. */
export const IME_MJESTA = 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch';

export interface Slovo {
  broj: number;
  znak: string;
  x: number;
  y: number;
  /** Svako se njiše u svom ritmu. */
  faza: number;
}

export interface BrojkePloce {
  trajanje: number;
  /** Koliko slova nedostaje na ploči. */
  nedostaje: number;
  /** Brzina vjetra na početku i kad je ploča gotovo puna, u pikselima u sekundi. */
  vjetar: { od: number; do: number };
  /** Razmak između dva slova koja vjetar nosi. */
  razmak: { od: number; do: number };
  /** Koliko često naiđe baš slovo koje se traži. */
  trazeno: number;
  /** Najviše ovoliko drugih zaredom, jer se bez njega ne može dalje. */
  najviseBez: number;
  brzinaMate: number;
  /** Koliko daleko Mate dohvati, lijevo i desno. */
  doseg: number;
  /** Sekunde koje odnese krivo slovo. */
  kazna: number;
  /** Nakon svakog hvatanja ruke su kratko zauzete. */
  predah: number;
}

/** Kuda slova lete i gdje Mate hoda. */
export const VJETAR = { odX: 334, doX: -14, visina: 128, njihaj: 7, rub: 14 };

/** Pravila mini igre "Ploča", bez crtanja, da ih može odigrati i automatski igrač. */
export class SlovaNaVjetru {
  x = 160;
  preostalo: number;
  popunjeno = 0;
  krivih = 0;
  predah = 0;
  slova: Slovo[] = [];
  /** Mjesta na ploči koja treba popuniti, slijeva nadesno. */
  readonly praznine: number[];
  private doIduceg = 0;
  private izdano = 0;
  private bezTrazenog = 0;

  constructor(
    private readonly brojke: BrojkePloce,
    private readonly slucaj: () => number = Math.random,
  ) {
    this.preostalo = brojke.trajanje;
    this.praznine = this.odaberiPraznine();
  }

  get gotovo(): boolean {
    return this.preostalo === 0 || this.popunjeno === this.praznine.length;
  }

  /** Slovo koje upravo treba; ploča ga pokaže obrisom. */
  get trazi(): string | undefined {
    const mjesto = this.praznine[this.popunjeno];
    return mjesto === undefined ? undefined : IME_MJESTA[mjesto];
  }

  get vjetar(): number {
    const { od, do: kraj } = this.brojke.vjetar;
    return od + ((kraj - od) * this.popunjeno) / this.praznine.length;
  }

  osvjezi(dt: number, smjer: number): void {
    this.preostalo = Math.max(0, this.preostalo - dt);
    this.predah = Math.max(0, this.predah - dt);
    this.x = Math.min(320 - VJETAR.rub, Math.max(VJETAR.rub, this.x + smjer * this.brojke.brzinaMate * dt));
    const put = this.vjetar * dt;
    for (const slovo of this.slova) {
      slovo.x -= put;
      slovo.y = VJETAR.visina + Math.sin(slovo.x / 17 + slovo.faza) * VJETAR.njihaj;
    }
    this.slova = this.slova.filter(({ x }) => x > VJETAR.doX);
    this.doIduceg -= put;
    if (this.doIduceg <= 0) this.pusti();
  }

  /** Najbliže slovo na dohvat ruke. */
  get naDohvat(): Slovo | undefined {
    return this.slova
      .filter(({ x }) => Math.abs(x - this.x) <= this.brojke.doseg)
      .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
  }

  /** Uhvati najbliže slovo; krivo odnese vrijeme i odleti dalje bez njega. */
  uhvati(): { slovo?: Slovo; tocno: boolean } | undefined {
    if (this.predah || this.gotovo) return undefined;
    this.predah = this.brojke.predah;
    const slovo = this.naDohvat;
    if (!slovo) return { tocno: false };
    this.slova = this.slova.filter((s) => s !== slovo);
    const tocno = slovo.znak === this.trazi;
    if (tocno) this.popunjeno++;
    else {
      this.krivih++;
      this.preostalo = Math.max(0, this.preostalo - this.brojke.kazna);
    }
    return { slovo, tocno };
  }

  private pusti(): void {
    const { od, do: kraj } = this.brojke.razmak;
    this.doIduceg += od + (kraj - od) * this.slucaj();
    const { trazi } = this;
    const pravo = trazi && (this.bezTrazenog >= this.brojke.najviseBez || this.slucaj() < this.brojke.trazeno);
    this.bezTrazenog = pravo ? 0 : this.bezTrazenog + 1;
    const znak = pravo ? trazi : IME_MJESTA[Math.floor(this.slucaj() * IME_MJESTA.length)]!.toLowerCase();
    this.slova.push({ broj: ++this.izdano, znak, x: VJETAR.odX, y: VJETAR.visina, faza: this.slucaj() * 6 });
  }

  /** Praznine su rasute po cijeloj ploči i nikad dvije jedna do druge. */
  private odaberiPraznine(): number[] {
    const { nedostaje } = this.brojke;
    const mjesta: number[] = [];
    // Prvo slovo ostaje, da se vidi gdje ime počinje.
    const dio = (IME_MJESTA.length - 1) / nedostaje;
    for (let i = 0; i < nedostaje; i++) {
      const mjesto = 1 + Math.floor(i * dio + this.slucaj() * (dio - 1));
      mjesta.push(mjesto <= (mjesta.at(-1) ?? 0) + 1 ? (mjesta.at(-1) ?? 0) + 2 : mjesto);
    }
    return mjesta;
  }
}
