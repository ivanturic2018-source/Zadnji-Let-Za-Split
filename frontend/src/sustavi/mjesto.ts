import type Phaser from 'phaser';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import type { VrstaVozila } from '../grafika/Vozilo';
import mjestaJson from '../podaci/mjesta.json';
import { SIRINA, manjePokreta } from './ekran';
import { dobaDana, sat, type DobaDana } from './vrijeme';

/** Sva mjesta na ruti, redom. */
export const MJESTA = [
  'dublin', 'belfast', 'loch-ness', 'edinburgh', 'edinburgh-podzemlje', 'manchester', 'birmingham', 'liverpool', 'llanfair', 'coopers-hill', 'swindon', 'london', 'aerodrom',
] as const;
export type ImeMjesta = (typeof MJESTA)[number];

interface Polozaj {
  x: number;
  y: number;
}

export interface PodaciMjesta {
  naziv: string;
  sirina: number;
  /** Visina na kojoj Mate hoda. */
  tlo: number;
  pocetakX: number;
  miniigra: string;
  slojevi: { slika: string; brzina: number }[];
  oblaci: (Polozaj & { kadar: number; brzina: number })[];
  /** `svjetla`: navečer se preko predmeta pali slika "<slika>-svjetla". `animacija`: npr. žaruljice koje trepere. */
  predmeti: (Polozaj & { slika: string; svjetla?: boolean; animacija?: string })[];
  /** Javni sat čije kazaljke prate vrijeme. */
  sat?: Polozaj;
  /** `doKoljena`: noge se ne vide, jer je lik na prozoru, u plićaku ili sjedi. */
  likovi: { lik: string; x: number; y?: number; doKoljena?: boolean; /** Uporno gleda na krivu stranu. */ okrenutOd?: boolean; /** Pojavi se tek kad je glavni problem riješen. */ tekKadRijeseno?: boolean }[];
  /** Prolaznici koje Mate sam zaustavi kad prvi put prođe točku `odX`. */
  susreti?: { lik: string; x: number; odX: number }[];
  /** `posaoSlika`: predmet koji se makne dok Mate radi; nema ga ako se posao radi na šalteru. */
  tocke: { hrana: number; posao: number; posaoSlika?: string; suvenir: number };
  /** Nema ga na aerodromu: tamo Mate prvi put nazove nju. */
  mamaZoveX?: number;
  /** Kad Mate prvi put prođe ovu točku, proleti mali avion. */
  maliAvionX?: number;
  /** Kad Mate prvi put prođe ovu točku, vlak prođe prije nego što ga razglas najavi. */
  vlakX?: number;
  /** Točke na kojima razglas nešto promijeni. */
  najave?: number[];
  /** Ovdje Mate sam nazove mamu. */
  mateZoveX?: number;
  /** Gdje na ploči s letovima stoji broj izlaza, koji se stalno mijenja. */
  izlaz?: Polozaj;
  /** Kamen koji pozdravi natrag, ako Mate nosi drugi s istom spiralom. */
  kamen?: Polozaj;
  /** Kulen ostane na skeneru, pa ga više nema u ruksaku. */
  kulenOdeKadRijeseno?: boolean;
  jozo: Polozaj;
  /** Avion koji na početku odlazi Mati pred nosom; točka od koje se penje iza krovova. */
  avion?: Polozaj;
  kisa?: boolean;
  snijeg?: boolean;
  /** Snijeg nosi jak vjetar, pa pada ukoso i brže. */
  vjetar?: boolean;
  /** Pod zemljom: vidi se samo oko Mate i lampi, a sa svoda kaplje. */
  mrak?: boolean;
  /** Lokve na cesti, [lijevi rub, širina]; Mate se u njima zrcali. */
  lokve?: number[][];
  /** Predmeti kojih više nema kad je glavni problem riješen. */
  sakrijKadRijeseno?: string[];
  /** Colin ga je zamotao, pa se u uvodu vidi mumija. */
  dolaziUZavojima?: boolean;
  /** Vozilo kojim je Mate stigao i koje nakon uvoda odlazi. */
  dolazak?: Polozaj & { vozilo: VrstaVozila; /** Odleti, umjesto da se odveze. */ uzlet?: boolean; /** Uleti bez kočnica i ostane gdje je stao. */ uleti?: boolean; /** Boje onoga što pritom razleti; bez toga lišće živice. */ krhotine?: string[]; /** Vrati se natraške, jer se ne zna okrenuti. */ natraske?: boolean };
  /** Ispod upute ide tamna podloga, jer se na pijesku ili preko crta na cesti ne bi vidjela. */
  svijetloTlo?: boolean;
  /** Stoji dok igrač ne krene; na mobitelu, ako postoji, ona za gumbe na ekranu. */
  uputa: string;
  uputaDodir?: string;
}

type Obojivo = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

const mjesta = mjestaJson as Partial<Record<ImeMjesta, PodaciMjesta>>;

export function podaciMjesta(ime: ImeMjesta): PodaciMjesta {
  const mjesto = mjesta[ime];
  if (!mjesto) throw new Error(`Mjesto "${ime}" još nije napravljeno.`);
  return mjesto;
}

/** Kazaljke javnog sata; (x, y) je sredina brojčanika. */
export function nacrtajKazaljke(
  crtez: Phaser.GameObjects.Graphics,
  { x, y }: Polozaj,
  { sati, minute }: { sati: number; minute: number },
): void {
  const kazaljka = (krug: number, duljina: number) => {
    const kut = krug * Math.PI * 2;
    for (let i = 0; i <= duljina; i++) {
      crtez.fillRect(x + Math.round(Math.sin(kut) * i), y - Math.round(Math.cos(kut) * i), 1, 1);
    }
  };
  crtez.clear().fillStyle(Number(OSNOVNE.obrub.replace('#', '0x')));
  kazaljka(((sati % 12) + minute / 60) / 12, 3);
  kazaljka(minute / 60, 4);
}

/**
 * Pozadina i predmeti jednog mjesta u zadanom trenutku. Izbornik i igra koriste isti
 * prizor pa je prijelaz između njih neprimjetan.
 */
export class Prizor {
  private readonly slike: Obojivo[] = [];
  /** Predmeti po imenu slike; kod ponovljenih (npr. bala) ostaje zadnji. */
  private readonly predmeti = new Map<string, Phaser.GameObjects.Sprite>();
  /** Svjetla se ne zatamnjuju s ostatkom prizora. */
  private readonly svjetla: Phaser.GameObjects.Image[] = [];
  private readonly kazaljke: Phaser.GameObjects.Graphics;
  private nebo: Phaser.GameObjects.Image;
  private doba: DobaDana;
  private readonly mjesto: PodaciMjesta;

  constructor(
    private readonly scena: Phaser.Scene,
    private readonly ime: ImeMjesta,
    minute: number,
  ) {
    const mjesto = podaciMjesta(ime);
    this.mjesto = mjesto;
    this.doba = dobaDana(minute, ime);
    this.nebo = this.dodajNebo();
    this.dodajOblake();
    for (const { slika, brzina } of mjesto.slojevi) {
      this.dodaj(scena.add.image(0, 0, slika).setOrigin(0).setScrollFactor(brzina, 0));
    }
    for (const { slika, x, y, svjetla, animacija } of mjesto.predmeti) {
      const predmet = this.dodaj(scena.add.sprite(x, y, slika, animacija ? 0 : undefined).setOrigin(0, 1));
      if (animacija && !manjePokreta()) predmet.play(animacija);
      this.predmeti.set(slika, predmet);
      if (svjetla) this.svjetla.push(scena.add.image(x, y, `${slika}-svjetla`).setOrigin(0, 1));
    }
    this.upaliSvjetla();
    this.kazaljke = scena.add.graphics();
    this.postaviVrijeme(minute);
  }

  /** Predaje sliku prizoru, da dobije boju svjetla doba dana. */
  dodaj<T extends Obojivo>(slika: T): T {
    this.slike.push(slika);
    slika.setTint(SVJETLO[this.doba]);
    return slika;
  }

  get svjetlo(): number {
    return SVJETLO[this.doba];
  }

  /** Miče predmet s mape, npr. kad ga Mate uzme ili kad vozilo krene. */
  sakrij(...slike: (string | undefined)[]): void {
    for (const slika of slike) this.predmeti.get(slika ?? '')?.setVisible(false);
  }

  /** Vraća sakriveni predmet, npr. kad Mate ipak odustane od posla. */
  pokazi(slika = ''): void {
    this.predmeti.get(slika)?.setVisible(true);
  }

  /** Pomiče kazaljke na satu i po potrebi mijenja nebo i svjetlo. */
  postaviVrijeme(minute: number): void {
    if (this.mjesto.sat) nacrtajKazaljke(this.kazaljke, this.mjesto.sat, sat(minute));
    const doba = dobaDana(minute, this.ime);
    if (doba === this.doba) return;

    this.doba = doba;
    for (const slika of this.slike) slika.setTint(SVJETLO[doba]);
    this.upaliSvjetla();
    const staro = this.nebo;
    this.nebo = this.dodajNebo().setAlpha(0);
    this.scena.tweens.add({
      targets: this.nebo,
      alpha: 1,
      duration: 1200,
      onComplete: () => staro.destroy(),
    });
  }

  private upaliSvjetla(): void {
    const vecer = this.doba === 'zalazak' || this.doba === 'noc';
    for (const svjetlo of this.svjetla) svjetlo.setVisible(vecer);
  }

  private dodajNebo(): Phaser.GameObjects.Image {
    return this.scena.add.image(0, 0, `nebo-${this.doba}`).setOrigin(0).setScrollFactor(0).setDepth(-10);
  }

  private dodajOblake(): void {
    const { scena } = this;
    const put = SIRINA + 48;
    const oblaci = this.mjesto.oblaci.map((oblak) => ({
      ...oblak,
      slika: this.dodaj(scena.add.image(0, oblak.y, 'oblak', oblak.kadar).setOrigin(0).setScrollFactor(0)),
    }));
    // Položaj ovisi o ukupnom vremenu, pa oblaci ne skoče kad se promijeni scena.
    const pomakni = () => {
      const sekunde = manjePokreta() ? 0 : scena.game.loop.time / 1000;
      for (const o of oblaci) o.slika.x = Math.round(((o.x + 48 + sekunde * o.brzina) % put) - 48);
    };
    pomakni();
    scena.events.on('update', pomakni);
    scena.events.once('shutdown', () => scena.events.off('update', pomakni));
  }
}
