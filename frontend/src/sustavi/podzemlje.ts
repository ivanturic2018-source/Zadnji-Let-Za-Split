import { ocjenaPoVremenu, type Ocjena } from './pravila';

/** Prolazi i zidovi složeni su od kvadrata ove veličine, u pikselima. */
export const POLJE = 20;
/** Koliko Mate mora ostati od zida. */
const ODMAK = 6;
/** Koliko blizu treba doći dijelu gajdi, izlazu i lampi. */
const DOHVAT = 13;
export const DOHVAT_LAMPE = 27;
/** Tko zapne za kut, sam se pomakne prema prolazu, u pikselima u sekundi. */
const PODVUCI = 58;
export const DIJELOVA = 3;

export interface BrojkePodzemlja {
  /** Broj hodnika po širini i visini; zidovi stoje između njih. */
  stupaca: number;
  redaka: number;
  /** Koliko zidova nedostaje, pa ima više putova. */
  prolaza: number;
  lampi: number;
  trajanje: number;
  sekundi: { odlicno: number; prolaz: number };
  hod: number;
  /** Polumjer svjetla svijeće na početku i na kraju, te trajno svjetlo zidne lampe. */
  svijeca: { od: number; do: number };
  lampa: number;
  /** Svakih koliko sekundi zapuše, koliko dugo i koliki dio svjetla ostane. */
  propuh: { svakih: number; traje: number; ostane: number };
}

export interface Tocka {
  x: number;
  y: number;
}
export type Dogadaj = 'dio' | 'svi' | 'propuh' | 'zakljucano' | 'izlaz' | 'istek';

const SUSJEDI = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

/** Pravila mini igre "Gajde u mraku", bez crtanja, da ih može odigrati i automatski igrač. */
export class Podzemlje {
  vrijeme = 0;
  /** Širina i visina u poljima, zajedno sa zidovima. */
  readonly sirina: number;
  readonly visina: number;
  readonly mate: Tocka;
  readonly izlaz: Tocka;
  readonly dijelovi: (Tocka & { uzet: boolean })[];
  readonly lampe: (Tocka & { gori: boolean })[];
  izasao = false;
  private readonly zid: boolean[];
  private uPropuhu = false;
  private rekao = false;

  constructor(
    readonly brojke: BrojkePodzemlja,
    slucaj: () => number = Math.random,
  ) {
    const { stupaca, redaka, prolaza, lampi } = brojke;
    this.sirina = stupaca * 2 + 1;
    this.visina = redaka * 2 + 1;
    this.zid = Array.from({ length: this.sirina * this.visina }, () => true);
    const uzmi = <T>(popis: readonly T[]): T => popis[Math.floor(slucaj() * popis.length)]!;
    const otvori = (x: number, y: number) => (this.zid[y * this.sirina + x] = false);

    // Labirint: s kraja puta uvijek se krene u neposjećeni hodnik, pa se do svakog može doći.
    const kraj = Math.floor(redaka / 2);
    const put: [number, number][] = [[0, kraj]];
    otvori(1, kraj * 2 + 1);
    while (put.length) {
      const [s, r] = put[put.length - 1]!;
      const dalje = SUSJEDI.filter(([dx, dy]) => s + dx >= 0 && s + dx < stupaca && r + dy >= 0 && r + dy < redaka && this.jeZid((s + dx) * 2 + 1, (r + dy) * 2 + 1));
      if (!dalje.length) {
        put.pop();
        continue;
      }
      const [dx, dy] = uzmi(dalje);
      otvori(s * 2 + 1 + dx, r * 2 + 1 + dy);
      otvori((s + dx) * 2 + 1, (r + dy) * 2 + 1);
      put.push([s + dx, r + dy]);
    }
    for (let y = 1; y < this.visina - 1; y++) for (let x = 1; x < this.sirina - 1; x++) {
      if ((x + y) % 2 && this.jeZid(x, y) && slucaj() < prolaza) otvori(x, y);
    }

    const sredina = (s: number, r: number): Tocka => ({ x: (s * 2 + 1.5) * POLJE, y: (r * 2 + 1.5) * POLJE });
    this.mate = sredina(0, kraj);
    this.izlaz = sredina(stupaca - 1, Math.floor(slucaj() * redaka));
    // Po jedan dio u svakoj trećini, da se ne traže svi na istoj hrpi.
    const trecina = stupaca / DIJELOVA;
    this.dijelovi = Array.from({ length: DIJELOVA }, (_, i) => {
      let mjesto: Tocka;
      do mjesto = sredina(Math.min(stupaca - 1, Math.floor((i + slucaj()) * trecina)), Math.floor(slucaj() * redaka));
      while (Math.hypot(mjesto.x - this.mate.x, mjesto.y - this.mate.y) < POLJE * 3 || Math.hypot(mjesto.x - this.izlaz.x, mjesto.y - this.izlaz.y) < POLJE * 3);
      return { ...mjesto, uzet: false };
    });
    // Lampe vise na zidu iznad hodnika, ravnomjerno po širini.
    this.lampe = Array.from({ length: lampi }, (_, i) => {
      const s = Math.min(stupaca - 1, Math.floor(((i + 0.2 + slucaj() * 0.6) * stupaca) / lampi));
      const zidovi = Array.from({ length: redaka }, (_, r) => r).filter((r) => this.jeZid(s * 2 + 1, r * 2));
      const { x, y } = sredina(s, uzmi(zidovi));
      return { x, y: y - POLJE / 2, gori: false };
    });
  }

  jeZid(x: number, y: number): boolean {
    return x < 0 || y < 0 || x >= this.sirina || y >= this.visina || this.zid[y * this.sirina + x]!;
  }

  get ima(): number {
    return this.dijelovi.filter(({ uzet }) => uzet).length;
  }

  get gotovo(): boolean {
    return this.izasao || this.vrijeme >= this.brojke.trajanje;
  }

  get ocjena(): Ocjena {
    return this.izasao ? ocjenaPoVremenu(this.vrijeme, this.brojke.sekundi) : 'lose';
  }

  get puse(): boolean {
    const { svakih, traje } = this.brojke.propuh;
    return this.vrijeme >= svakih && this.vrijeme % svakih < traje;
  }

  /** Dokle svijeća trenutno svijetli; pri kraju dogorijeva. */
  get svjetlo(): number {
    const { svijeca, trajanje, propuh } = this.brojke;
    const punoSvjetlo = svijeca.od + (svijeca.do - svijeca.od) * Math.min(1, this.vrijeme / trajanje);
    return punoSvjetlo * (this.puse ? propuh.ostane : 1);
  }

  /** Najbliži dio koji nedostaje, a kad su svi tu, izlaz. Prema njemu se čuje gdje treba ići. */
  get cilj(): Tocka {
    const daleko = (t: Tocka) => Math.hypot(t.x - this.mate.x, t.y - this.mate.y);
    return this.dijelovi.filter(({ uzet }) => !uzet).sort((a, b) => daleko(a) - daleko(b))[0] ?? this.izlaz;
  }

  /** Najbliža ugašena lampa na dohvat ruke. */
  get lampaUzMatu(): (Tocka & { gori: boolean }) | undefined {
    return this.lampe.find(({ x, y, gori }) => !gori && Math.hypot(x - this.mate.x, y - this.mate.y) < DOHVAT_LAMPE);
  }

  upali(): boolean {
    const lampa = this.lampaUzMatu;
    if (!lampa || this.gotovo) return false;
    lampa.gori = true;
    return true;
  }

  /** @param smjer Kamo igrač hoda; dijagonala nije brža. */
  osvjezi(dt: number, smjer: Tocka): Dogadaj[] {
    if (this.gotovo) return [];
    const dogadaji: Dogadaj[] = [];
    this.vrijeme += dt;
    if (this.puse !== this.uPropuhu) {
      this.uPropuhu = this.puse;
      if (this.puse) dogadaji.push('propuh');
    }
    const v = this.brojke.hod / Math.max(1, Math.hypot(smjer.x, smjer.y));
    this.pomakni('x', smjer.x * v * dt, dt);
    this.pomakni('y', smjer.y * v * dt, dt);

    const uz = (t: Tocka) => Math.hypot(t.x - this.mate.x, t.y - this.mate.y) < DOHVAT;
    for (const dio of this.dijelovi) {
      if (dio.uzet || !uz(dio)) continue;
      dio.uzet = true;
      dogadaji.push(this.ima === DIJELOVA ? 'svi' : 'dio');
    }
    if (uz(this.izlaz)) {
      if (this.ima === DIJELOVA) {
        this.izasao = true;
        dogadaji.push('izlaz');
      } else if (!this.rekao) {
        this.rekao = true;
        dogadaji.push('zakljucano');
      }
    } else this.rekao = false;
    if (!this.izasao && this.gotovo) dogadaji.push('istek');
    return dogadaji;
  }

  /** Pomak po jednoj osi, do zida; tko zapne samo jednim ramenom, sklizne u prolaz. */
  private pomakni(os: 'x' | 'y', pomak: number, dt: number): void {
    if (!pomak) return;
    const { mate } = this;
    const po = os === 'x' ? 'y' : 'x';
    const znak = Math.sign(pomak);
    const celo = Math.floor((mate[os] + pomak + znak * ODMAK) / POLJE);
    const zid = (preko: number) => (os === 'x' ? this.jeZid(celo, Math.floor(preko / POLJE)) : this.jeZid(Math.floor(preko / POLJE), celo));
    const [a, b] = [zid(mate[po] - ODMAK), zid(mate[po] + ODMAK - 0.01)];
    if (!a && !b) {
      mate[os] += pomak;
      return;
    }
    if (a !== b) mate[po] += (a ? 1 : -1) * Math.min(PODVUCI * dt, ODMAK);
  }
}
