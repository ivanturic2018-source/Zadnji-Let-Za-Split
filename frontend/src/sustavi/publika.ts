import type { Ocjena } from './pravila';

export interface BrojkePublike {
  /** Koliko je dvorana duga, od pozornice do zadnjeg reda, u pikselima. */
  duljina: number;
  trajanje: number;
  sekundi: { odlicno: number; prolaz: number };
  /** Koliko se padova smije imati za "Odlično". */
  padova: number;
  /** Koliko brzo ruke nose Matu kamo pokaže, i koliko brzo ga pritom prihvate. */
  surf: number;
  prihvat: number;
  /** Dokle Rex dobaci kulen. */
  daleko: number;
  /** Koliko brzo ruke nose kulen dalje od pozornice. */
  ruke: number;
  /** Svakih toliko sekundi netko kulen baci dalje. */
  bacanje: { od: number; do: number };
  rupa: number;
  transparenata: number;
  maramica: number;
  /** Koliko dugo Mate leži na podu nakon pada. */
  ustaje: number;
  zastita: number;
}

export type DogadajPublike = 'skok' | 'ulovljen' | 'mimo' | 'baceno' | 'rupa' | 'transparent' | 'maramica' | 'cilj' | 'istek';

export interface Rupa {
  x: number;
  y: number;
  najveca: number;
  /** Trenutačni polumjer; 0 je zatvorena. */
  polumjer: number;
  faza: number;
}
export interface Transparent {
  x: number;
  y: number;
  smjer: 1 | -1;
}
export interface Maramica {
  x: number;
  y: number;
  faza: number;
}

/** Između ograda se surfa; iznad je traka stanja. */
export const POLJE = { gore: 42, dolje: 168 };
/** Rub pozornice: donde treba donijeti kulen. */
export const POZORNICA = 52;
export const MATE = 6;
export const TRANSPARENT = { polaSirine: 5, polaVisine: 17, brzina: 26 };
export const MARAMICA = 7;
export const DOHVAT = 17;
export const SKOK = { trajanje: 0.36, brzina: 175, predah: 0.55 };
/** Rupa se otvori, stoji i zatvori; sve skupa u toliko sekundi. */
const KRUG_RUPE = 5.2;
const BACANJE = { trajanje: 0.7, daleko: 46 };
/** Struja: ruke sve polako nose prema zadnjem redu. */
const STRUJA = 9;
const MOKAR = { trajanje: 1.7, usporava: 0.45 };

const izmedu = (broj: number, od: number, doBroja: number) => Math.min(doBroja, Math.max(od, broj));

/** Pravila mini igre "Kulen u publici", bez crtanja, da ih može odigrati i automatski igrač. */
export class Publika {
  vrijeme = 0;
  x = POZORNICA + 14;
  y = (POLJE.gore + POLJE.dolje) / 2;
  vx = 0;
  vy = 0;
  padova = 0;
  /** Koliko još Mate leži na podu, koliko ga nakon toga čuvaju i koliko je još mokar. */
  lezi = 0;
  zastita = 0;
  mokar = 0;
  /** Koliko još traje skok; dok traje, rupe se preskaču. */
  skok = 0;
  private predah = 0;
  readonly kulen: { x: number; y: number; baci: number; let: number; odX: number; odY: number; doX: number; doY: number };
  ima = false;
  donesen = false;
  readonly rupe: Rupa[] = [];
  readonly transparenti: Transparent[] = [];
  readonly maramice: Maramica[] = [];

  constructor(
    readonly brojke: BrojkePublike,
    private readonly slucaj: () => number = Math.random,
  ) {
    const { duljina, rupa, transparenata, maramica } = brojke;
    const visina = POLJE.dolje - POLJE.gore;
    const y = 60 + slucaj() * 90;
    this.kulen = { x: brojke.daleko, y, baci: 1.6, let: 0, odX: 0, odY: 0, doX: 0, doY: 0 };
    const poredaj = (broj: number, od: number, dodaj: (x: number, i: number) => void) => {
      for (let i = 0; i < broj; i++) dodaj(od + ((i + 0.15 + slucaj() * 0.7) * (duljina - od - 40)) / broj, i);
    };
    poredaj(rupa, 120, (x, i) => {
      // Naizmjence gore i dolje, da uz svaku ostane put.
      const pola = i % 2 ? 0.52 : 0;
      this.rupe.push({ x, y: POLJE.gore + 16 + (pola + slucaj() * 0.34) * (visina - 26), najveca: 12 + slucaj() * 5, polumjer: 0, faza: slucaj() * KRUG_RUPE });
    });
    poredaj(transparenata, 170, (x, i) => this.transparenti.push({ x, y: POLJE.gore + 22 + slucaj() * (visina - 44), smjer: i % 2 ? 1 : -1 }));
    poredaj(maramica, 150, (x) => this.maramice.push({ x, y: POLJE.gore + 14 + slucaj() * (visina - 28), faza: slucaj() * 6 }));
    this.pomakniSmetnje(0);
  }

  get gotovo(): boolean {
    return this.donesen || this.vrijeme >= this.brojke.trajanje;
  }

  get ocjena(): Ocjena {
    if (!this.donesen) return 'lose';
    return this.vrijeme < this.brojke.sekundi.odlicno && this.padova <= this.brojke.padova ? 'odlicno' : 'prolaz';
  }

  /** Kulen je u zraku između dva reda, pa ga se tada ne može uhvatiti. */
  get uZraku(): boolean {
    return this.kulen.let > 0;
  }

  /** Dovoljno je blizu da ga skok uhvati. */
  get nadohvat(): boolean {
    return !this.ima && !this.uZraku && !this.lezi && Math.hypot(this.kulen.x - this.x, this.kulen.y - this.y) < DOHVAT + 26;
  }

  /** @param x,y Kamo Mate pokazuje, svaki od -1 do 1. @param skoci E je pritisnut u ovom kadru. */
  osvjezi(dt: number, x: number, y: number, skoci: boolean): DogadajPublike[] {
    if (this.gotovo) return [];
    const dogadaji: DogadajPublike[] = [];
    this.vrijeme += dt;
    this.zastita = Math.max(0, this.zastita - dt);
    this.mokar = Math.max(0, this.mokar - dt);
    this.predah = Math.max(0, this.predah - dt);
    this.pomakniSmetnje(dt);
    if (!this.ima) this.nosiKulen(dt, dogadaji);
    if (this.lezi) {
      this.lezi = Math.max(0, this.lezi - dt);
      if (!this.lezi) this.zastita = this.brojke.zastita;
    } else {
      if (skoci && !this.skok && !this.predah) this.odskoci(x, y, dogadaji);
      this.surfaj(dt, x, y, dogadaji);
      this.sudari(dogadaji);
    }
    if (this.ima && this.x <= POZORNICA) {
      this.donesen = true;
      dogadaji.push('cilj');
    } else if (this.gotovo) dogadaji.push('istek');
    return dogadaji;
  }

  private odskoci(x: number, y: number, dogadaji: DogadajPublike[]): void {
    const { kulen } = this;
    // Uz kulen skače ravno na njega, a inače kamo pokazuje.
    let [sx, sy] = this.nadohvat ? [kulen.x - this.x, kulen.y - this.y] : [x, y];
    const d = Math.hypot(sx, sy);
    if (d) [sx, sy] = [sx / d, sy / d];
    this.skok = SKOK.trajanje;
    [this.vx, this.vy] = [sx * SKOK.brzina, sy * SKOK.brzina];
    dogadaji.push('skok');
  }

  private surfaj(dt: number, x: number, y: number, dogadaji: DogadajPublike[]): void {
    const { surf, prihvat, duljina } = this.brojke;
    if (this.skok) {
      this.skok = Math.max(0, this.skok - dt);
      const { kulen } = this;
      if (!this.ima && !this.uZraku && Math.hypot(kulen.x - this.x, kulen.y - this.y) < DOHVAT) {
        this.ima = true;
        dogadaji.push('ulovljen');
      }
      if (!this.skok) {
        this.predah = SKOK.predah;
        // Promašen skok ljudima izgleda kao dodavanje.
        if (!this.ima && !this.uZraku && Math.hypot(kulen.x - this.x, kulen.y - this.y) < 60) {
          dogadaji.push('mimo');
          kulen.baci = Math.min(kulen.baci, 0.35);
        }
      }
    } else {
      const d = Math.max(1, Math.hypot(x, y));
      const brzina = surf * (this.mokar ? MOKAR.usporava : 1);
      const udio = Math.min(1, prihvat * dt);
      this.vx += ((x / d) * brzina + STRUJA - this.vx) * udio;
      this.vy += ((y / d) * brzina - this.vy) * udio;
    }
    this.x = izmedu(this.x + this.vx * dt, POZORNICA - 2, duljina - MATE);
    this.y = izmedu(this.y + this.vy * dt, POLJE.gore + MATE, POLJE.dolje - MATE);
  }

  private nosiKulen(dt: number, dogadaji: DogadajPublike[]): void {
    const { kulen, slucaj } = this;
    const { duljina, ruke, bacanje } = this.brojke;
    const kraj = duljina - 24;
    if (kulen.let) {
      kulen.let = Math.max(0, kulen.let - dt);
      const t = 1 - kulen.let / BACANJE.trajanje;
      kulen.x = kulen.odX + (kulen.doX - kulen.odX) * t;
      kulen.y = kulen.odY + (kulen.doY - kulen.odY) * t;
      return;
    }
    kulen.x = Math.min(kraj, kulen.x + ruke * dt);
    kulen.y = izmedu(kulen.y + Math.sin(this.vrijeme * 1.3) * ruke * 0.5 * dt, POLJE.gore + 10, POLJE.dolje - 10);
    kulen.baci -= dt;
    if (kulen.baci > 0 || this.skok) return;
    kulen.baci = bacanje.od + slucaj() * (bacanje.do - bacanje.od);
    // Najčešće dalje od pozornice, a u zadnjem redu nema kamo nego natrag.
    const kut = (slucaj() - 0.5) * 2.4 + (kulen.x > kraj - BACANJE.daleko ? Math.PI : 0);
    [kulen.odX, kulen.odY] = [kulen.x, kulen.y];
    kulen.doX = izmedu(kulen.x + Math.cos(kut) * BACANJE.daleko, 90, kraj);
    kulen.doY = izmedu(kulen.y + Math.sin(kut) * BACANJE.daleko, POLJE.gore + 10, POLJE.dolje - 10);
    kulen.let = BACANJE.trajanje;
    dogadaji.push('baceno');
  }

  private pomakniSmetnje(dt: number): void {
    for (const r of this.rupe) {
      r.faza = (r.faza + dt) % KRUG_RUPE;
      // Raste i smanjuje se polako, pa se uvijek vidi što dolazi.
      r.polumjer = r.najveca * izmedu(Math.sin((r.faza / KRUG_RUPE) * Math.PI) * 1.9 - 0.75, 0, 1);
    }
    for (const t of this.transparenti) {
      t.y += t.smjer * TRANSPARENT.brzina * dt;
      if (t.y < POLJE.gore + TRANSPARENT.polaVisine + 2) t.smjer = 1;
      if (t.y > POLJE.dolje - TRANSPARENT.polaVisine - 2) t.smjer = -1;
    }
    for (const m of this.maramice) {
      m.faza += dt;
      m.x += Math.cos(m.faza * 0.9) * 14 * dt;
      m.y = izmedu(m.y + Math.sin(m.faza * 1.4) * 20 * dt, POLJE.gore + 8, POLJE.dolje - 8);
    }
  }

  private sudari(dogadaji: DogadajPublike[]): void {
    if (this.zastita) return;
    const padni = (sto: DogadajPublike) => {
      this.padova++;
      this.lezi = this.brojke.ustaje;
      this.skok = 0;
      this.vx = this.vy = 0;
      dogadaji.push(sto);
    };
    if (!this.skok && this.rupe.some((r) => r.polumjer > 6 && Math.hypot(r.x - this.x, r.y - this.y) < r.polumjer)) {
      padni('rupa');
      return;
    }
    const { polaSirine, polaVisine } = TRANSPARENT;
    if (this.transparenti.some((t) => Math.abs(t.x - this.x) < polaSirine + MATE - 1 && Math.abs(t.y - this.y) < polaVisine + MATE - 2)) {
      padni('transparent');
      return;
    }
    const i = this.maramice.findIndex((m) => Math.hypot(m.x - this.x, m.y - this.y) < MARAMICA + MATE);
    if (i < 0) return;
    this.maramice.splice(i, 1);
    this.mokar = MOKAR.trajanje;
    dogadaji.push('maramica');
  }
}
