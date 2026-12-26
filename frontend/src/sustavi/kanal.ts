import { ocjenaPoUdarcima, type Ocjena } from './pravila';

export interface BrojkeKanala {
  /** Duljina kanala u pikselima. */
  put: number;
  /** Polovica širine kanala, bez zavoja. */
  sirina: number;
  /** Koliko daleko od sredine vijuga. */
  zavoj: number;
  trajanje: number;
  udaraca: { odlicno: number; prolaz: number };
  /** Ubrzanje naprijed i natrag, u pikselima u sekundi na kvadrat. */
  gas: number;
  natrag: number;
  okret: number;
  /** Koliko brzo voda zaustavi brod naprijed, u stranu i u okretu; manje znači da dulje kliže. */
  otpor: { naprijed: number; ustranu: number; okret: number };
  /** Koliko se ustava otvara. */
  otvaranje: number;
  zastita: number;
  pataka: number;
  brodova: number;
}

export type Dogadaj = 'rub' | 'patka' | 'brod' | 'vrata' | 'otvara' | 'otvorena' | 'cilj' | 'istek';

export interface Ustava {
  x: number;
  /** 0 zatvorena, 1 otvorena. */
  otvoreno: number;
  otvara: boolean;
}
export interface Patka {
  x: number;
  y: number;
  smjer: 1 | -1;
  /** Uz koju obalu pliva; druga strana ostaje slobodna. */
  strana: 1 | -1;
  odletjela: boolean;
}
export interface TudiBrod {
  x: number;
  y: number;
  boja: number;
}

/** Brod je dug, pa ga za sudare zamjenjuju tri kruga u nizu. */
export const BROD = { polaDuljine: 21, polumjer: 5, krugovi: [-16, 0, 16] };
export const TUDI = { polaDuljine: 20, polaSirine: 5 };
/** S koje se udaljenosti od vrata, od pramca, može otvoriti ustava. */
export const DOHVAT_USTAVE = 46;
const PATKA = 5;
const BRZINA_PATKE = 12;
/** Koliko se najviše patka približi sredini kanala. */
const PATKA_DO = 7;
const BRZINA_TUDEG = 15;
export const USTAVA_POLA = 20;

const izmedu = (broj: number, od: number, doBroja: number) => Math.min(doBroja, Math.max(od, broj));

/** Pravila mini igre "Uski brod", bez crtanja, da ih može odigrati i automatski igrač. */
export class Kanal {
  vrijeme = 0;
  x = 30;
  y: number;
  /** Kamo pramac gleda, u radijanima; 0 je niz kanal, a plus prema dolje. */
  kut = 0;
  vx = 0;
  vy = 0;
  vrtnja = 0;
  udaraca = 0;
  zastita = 0;
  readonly ustave: Ustava[];
  readonly patke: Patka[] = [];
  readonly brodovi: TudiBrod[] = [];
  stigao = false;
  private readonly faza: number;

  constructor(
    readonly brojke: BrojkeKanala,
    slucaj: () => number = Math.random,
  ) {
    const { put, pataka, brodova } = brojke;
    this.faza = slucaj() * 6;
    this.y = this.sredina(this.x);
    this.ustave = [0.27, 0.55, 0.83].map((dio) => ({ x: Math.round(put * dio), otvoreno: 0, otvara: false }));
    const uz = (x: number, koliko: number) => this.ustave.some((u) => Math.abs(u.x - x) < koliko);
    const rasporedi = (broj: number, razmak: number, dodaj: (x: number, i: number) => void) => {
      for (let i = 0; i < broj; i++) {
        let x = 0;
        do x = 210 + ((i + slucaj()) * (put - 300)) / broj;
        while (uz(x, razmak));
        dodaj(x, i);
      }
    };
    rasporedi(pataka, 70, (x, i) => {
      const strana = slucaj() < 0.5 ? 1 : -1;
      this.patke.push({ x, y: this.sredina(x) + strana * (8 + slucaj() * 12), smjer: i % 2 ? 1 : -1, strana, odletjela: false });
    });
    // Tuđi brodovi drže se svoje strane, desne u smjeru iz kojeg dolaze.
    rasporedi(brodova, 90, (x, i) => this.brodovi.push({ x, y: 0, boja: i % 3 }));
    this.pomakniTude(0);
  }

  /** Sredina kanala na zadanom mjestu; oko ustave je ravan. */
  sredina(x: number): number {
    const { zavoj } = this.brojke;
    return Math.sin(x / 118 + this.faza) * zavoj * Math.min(1, x / 160) * (1 - this.uzUstavu(x));
  }

  polaSirine(x: number): number {
    const { sirina } = this.brojke;
    return sirina - (sirina - USTAVA_POLA) * this.uzUstavu(x);
  }

  /** 0 daleko od ustave, 1 točno u njoj. */
  uzUstavu(x: number): number {
    const blizu = Math.min(...(this.ustave ?? []).map((u) => Math.abs(u.x - x)), Infinity);
    const t = izmedu((96 - blizu) / 62, 0, 1);
    return t * t * (3 - 2 * t);
  }

  get gotovo(): boolean {
    return this.stigao || this.vrijeme >= this.brojke.trajanje || this.udaraca > this.brojke.udaraca.prolaz;
  }

  get ocjena(): Ocjena {
    return this.stigao ? ocjenaPoUdarcima(this.udaraca, this.brojke.udaraca) : 'lose';
  }

  get pramac(): number {
    return this.x + Math.cos(this.kut) * BROD.polaDuljine;
  }

  /** Ustava ispred pramca koja se još ne otvara, ako je dovoljno blizu. */
  get ustavaIspred(): Ustava | undefined {
    return this.ustave.find((u) => !u.otvara && u.x - this.pramac > -4 && u.x - this.pramac < DOHVAT_USTAVE);
  }

  otvori(): boolean {
    const ustava = this.ustavaIspred;
    if (!ustava || this.gotovo) return false;
    ustava.otvara = true;
    return true;
  }

  /** @param okret -1 lijevo, 1 desno. @param gas 1 naprijed, -1 natrag. */
  osvjezi(dt: number, okret: number, gas: number): Dogadaj[] {
    if (this.gotovo) return [];
    const dogadaji: Dogadaj[] = [];
    this.vrijeme += dt;
    this.zastita = Math.max(0, this.zastita - dt);
    this.plovi(dt, okret, gas);
    this.pomakniTude(dt);
    for (const u of this.ustave) {
      if (!u.otvara || u.otvoreno >= 1) continue;
      if (!u.otvoreno) dogadaji.push('otvara');
      u.otvoreno = Math.min(1, u.otvoreno + dt / this.brojke.otvaranje);
      if (u.otvoreno === 1) dogadaji.push('otvorena');
    }
    this.sudari(dogadaji);
    if (this.x >= this.brojke.put) {
      this.stigao = true;
      dogadaji.push('cilj');
    } else if (this.gotovo) dogadaji.push('istek');
    return dogadaji;
  }

  private plovi(dt: number, okret: number, gas: number): void {
    const { gas: naprijed, natrag, okret: jacina, otpor } = this.brojke;
    this.vrtnja += (okret * jacina - this.vrtnja * otpor.okret) * dt;
    // Uz obalu se ne može okrenuti natrag: kanal je za to preuzak.
    this.kut = izmedu(this.kut + this.vrtnja * dt, -1.25, 1.25);
    const [c, s] = [Math.cos(this.kut), Math.sin(this.kut)];
    let uz = this.vx * c + this.vy * s;
    let bocno = -this.vx * s + this.vy * c;
    uz += (gas > 0 ? naprijed : gas < 0 ? -natrag : 0) * dt - uz * otpor.naprijed * dt;
    bocno -= bocno * otpor.ustranu * dt;
    this.vx = uz * c - bocno * s;
    this.vy = uz * s + bocno * c;
    this.x = Math.max(24, this.x + this.vx * dt);
    this.y += this.vy * dt;
  }

  private pomakniTude(dt: number): void {
    for (const p of this.patke) {
      if (p.odletjela || Math.abs(p.x - this.x) > 260) continue;
      p.y += p.smjer * BRZINA_PATKE * dt;
      const odmak = (p.y - this.sredina(p.x)) * p.strana;
      const uzObalu = this.polaSirine(p.x) - PATKA - 2;
      if (odmak < PATKA_DO || odmak > uzObalu) {
        p.y = this.sredina(p.x) + p.strana * izmedu(odmak, PATKA_DO, uzObalu);
        p.smjer = (odmak < PATKA_DO ? p.strana : -p.strana) as 1 | -1;
      }
    }
    for (const b of this.brodovi) {
      // Pred ustavom pristojno stane i pusti druge.
      const stane = this.ustave.some((u) => b.x - u.x > 0 && b.x - u.x < 78);
      if (!stane && b.x - this.x < 250) b.x -= BRZINA_TUDEG * dt;
      b.y = this.sredina(b.x) - this.polaSirine(b.x) + TUDI.polaSirine + 4;
    }
  }

  private sudari(dogadaji: Dogadaj[]): void {
    const [c, s] = [Math.cos(this.kut), Math.sin(this.kut)];
    const { polumjer } = BROD;
    const uda = (sto: Dogadaj) => {
      if (this.zastita) return;
      this.udaraca++;
      this.zastita = this.brojke.zastita;
      dogadaji.push(sto);
    };
    for (const d of BROD.krugovi) {
      const [kx, ky] = [this.x + c * d, this.y + s * d];
      for (const p of this.patke) {
        if (p.odletjela || Math.hypot(p.x - kx, p.y - ky) > PATKA + polumjer) continue;
        p.odletjela = true;
        uda('patka');
      }
      for (const b of this.brodovi) {
        const [dx, dy] = [Math.abs(b.x - kx), ky - b.y];
        if (dx > TUDI.polaDuljine + polumjer || Math.abs(dy) > TUDI.polaSirine + polumjer) continue;
        this.y += (Math.sign(dy) || 1) * (TUDI.polaSirine + polumjer - Math.abs(dy));
        this.vy = Math.abs(this.vy) * 0.3;
        uda('brod');
      }
    }
    for (const d of BROD.krugovi) {
      const kx = this.x + c * d;
      const odmak = this.y + s * d - this.sredina(kx);
      const rub = this.polaSirine(kx) - polumjer;
      if (Math.abs(odmak) <= rub) continue;
      const strana = Math.sign(odmak);
      // Obala ga odgurne, a kraj kojim je zapeo skrene natrag prema sredini.
      this.y -= strana * (Math.abs(odmak) - rub);
      if (this.vy * strana > 0) this.vy *= -0.25;
      this.vrtnja -= strana * Math.sign(d) * 0.35;
      if (Math.abs(this.vx) > 9) uda('rub');
      this.vx *= 0.93;
    }
    for (const u of this.ustave) {
      const preko = this.pramac - (u.x - 3);
      if (u.otvoreno >= 0.75 || preko <= 0 || this.x > u.x) continue;
      this.x -= preko;
      if (this.vx > 12) uda('vrata');
      this.vx = Math.min(0, this.vx) - 2;
    }
  }
}
