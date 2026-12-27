import Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { uskladiKulen } from './likovi';
import type { Vozilo } from './Vozilo';

/** Kadar u kojem Mate drži oči zatvorene. */
const KADAR_ZMIRI = 1;

interface Raspored {
  /** Slika s prozirnim prozorima; likovi stoje iza nje. */
  slika: string;
  vozac: ImeLika;
  /** Vodoravna mjesta, u pikselima od donjeg lijevog kuta. */
  vozacX: number;
  mateX: number;
  /** Visina na kojoj su noge putnika, skrivene iza karoserije. */
  putniciY: number;
  /** Kad vozač sjedi na drugoj visini nego putnici, npr. u busu s katom. */
  vozacY?: number;
  /** Animacija karoserije, npr. propeler. */
  animacija?: string;
  /** U zraku se njiše umjesto da poskakuje. */
  leti?: boolean;
  /** Suvozači, ako ih ima. */
  uz?: { lik: ImeLika; x: number }[];
  /** Mate je za volanom, pa ne smije zaspati. */
  mateVozi?: boolean;
  jozo: { x: number; y: number };
  /** Tamna unutrašnjost iza putnika; y se mjeri od donjeg ruba. */
  unutra?: { x: number; y: number; sirina: number; visina: number };
}

export const RASPOREDI = {
  posta: {
    slika: 'kombi-posta-vozi',
    vozac: 'siobhan',
    vozacX: 73,
    mateX: 33,
    putniciY: -17,
    jozo: { x: 30, y: -49 },
    unutra: { x: 11, y: -43, sirina: 46, visina: 26 },
  },
  hidroavion: { slika: 'hidroavion', vozac: 'maeve', vozacX: 90, mateX: 67, putniciY: -18, jozo: { x: 48, y: -51 }, animacija: 'hidroavion-ide', leti: true },
  razgled: { slika: 'razgled', vozac: 'hamish', vozacX: 120, vozacY: -11, mateX: 58, putniciY: -42, jozo: { x: 88, y: -53 } },
  // Otvorena je, pa se putnik vidi cijeli, a Morag sjedi na biciklu.
  riksa: { slika: 'riksa', vozac: 'morag', vozacX: 73, vozacY: -13, mateX: 27, putniciY: -17, jozo: { x: 26, y: -58 } },
  vlak: {
    slika: 'vlak-klana',
    vozac: 'angus',
    vozacX: 133,
    mateX: 80,
    putniciY: -19,
    uz: [{ lik: 'agnes', x: 161 }],
    jozo: { x: 108, y: -64 },
    unutra: { x: 64, y: -48, sirina: 112, visina: 26 },
    animacija: 'vlak-svira',
  },
  kosti: {
    slika: 'kombi-kosti-vozi',
    vozac: 'trevor',
    vozacX: 102,
    mateX: 65,
    putniciY: -21,
    uz: [{ lik: 'doris', x: 86 }],
    jozo: { x: 72, y: -53 },
    unutra: { x: 52, y: -49, sirina: 58, visina: 24 },
  },
  curry: {
    slika: 'kombi-curry-vozi',
    vozac: 'priya',
    vozacX: 76,
    mateX: 25,
    putniciY: -21,
    jozo: { x: 66, y: -48 },
    unutra: { x: 8, y: -44, sirina: 82, visina: 22 },
  },
  // Bubnjarica vozi, a ostatak benda slaže križaljku.
  turneja: {
    slika: 'bus-turneja-vozi',
    vozac: 'mags',
    vozacX: 157,
    mateX: 50,
    putniciY: -28,
    uz: [{ lik: 'len', x: 76 }, { lik: 'duke', x: 102 }, { lik: 'rex', x: 128 }],
    jozo: { x: 66, y: -63 },
    unutra: { x: 10, y: -55, sirina: 162, visina: 23 },
  },
  sirar: {
    slika: 'kombi-sir-vozi',
    vozac: 'gareth',
    vozacX: 84,
    mateX: 20,
    putniciY: -19,
    jozo: { x: 52, y: -50 },
    unutra: { x: 7, y: -46, sirina: 90, visina: 24 },
  },
  zavoji: {
    slika: 'kombi-zavoji-vozi',
    vozac: 'colin',
    vozacX: 79,
    mateX: 33,
    putniciY: -19,
    jozo: { x: 66, y: -49 },
    unutra: { x: 7, y: -44, sirina: 84, visina: 21 },
  },
  // Mate je za volanom, a cilindar gospodina Sorryja viri kroz rupu na krovu.
  moris: {
    slika: 'moris-vozi',
    vozac: 'sorry',
    vozacX: 42,
    mateX: 55,
    mateVozi: true,
    putniciY: -14,
    jozo: { x: 28, y: -42 },
    unutra: { x: 20, y: -38, sirina: 44, visina: 14 },
  },
  kocija: {
    slika: 'kocija-zlatna',
    vozac: 'kraljica',
    vozacX: 99,
    vozacY: -25,
    mateX: 51,
    putniciY: -22,
    jozo: { x: 42, y: -53 },
    unutra: { x: 35, y: -48, sirina: 34, visina: 20 },
    animacija: 'kocija-ide',
  },
} satisfies Record<string, Raspored>;

/** Kombi, avion ili kočija: vozač i Mate vide se kroz prozor, a Jozo je na krovu. */
export class ZatvorenoVozilo extends Phaser.GameObjects.Container implements Vozilo {
  private readonly tijelo: Phaser.GameObjects.Container;
  private readonly mate: Phaser.GameObjects.Sprite;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly jozo: Phaser.GameObjects.Sprite;
  private vrijeme = 0;

  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    svjetlo: number,
    private readonly raspored: Raspored,
  ) {
    super(scena, x, y);
    scena.add.existing(this);

    const { slika, vozac, vozacX, mateX, putniciY, vozacY = putniciY, uz = [], jozo, unutra, animacija } = raspored;
    const likovi = [...uz, { lik: vozac, x: vozacX }].map(({ lik, x: likX }) =>
      scena.add.sprite(likX, lik === vozac ? vozacY : putniciY, `lik-${lik}`).setOrigin(0.5, 1).play(`${lik}-stoji`),
    );
    this.mate = scena.add.sprite(mateX, putniciY, 'mate', 0).setOrigin(0.5, 1);
    this.kulen = scena.add.image(0, 0, 'kulen-ruksak');
    this.jozo = scena.add.sprite(jozo.x, jozo.y, 'jozo', 0).setOrigin(0.5, 1);
    const karoserija = scena.add.sprite(0, 0, slika).setOrigin(0, 1);
    if (animacija) karoserija.play(animacija);
    this.tijelo = scena.add.container(0, 0, [this.kulen, this.mate, ...likovi, karoserija, this.jozo]);
    this.tijelo.each((dio: Phaser.GameObjects.Image) => dio.setTint(svjetlo));
    if (unutra) this.tijelo.addAt(scena.add.rectangle(unutra.x, unutra.y, unutra.sirina, unutra.visina, 0x3a2b4a).setOrigin(0), 0);
    this.add(this.tijelo);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  gdje(tko: ImeLika): number | undefined {
    const { vozac, vozacX, mateX, uz } = this.raspored;
    const mjesto = tko === 'mate' ? mateX : tko === vozac ? vozacX : uz?.find(({ lik }) => lik === tko)?.x;
    return mjesto === undefined ? undefined : this.x + mjesto - this.scene.cameras.main.scrollX;
  }

  uspavajMatu(): void {
    if (!this.raspored.mateVozi) this.mate.setFrame(KADAR_ZMIRI);
  }

  umotaj(koliko: 1 | 2): void {
    this.mate.setTexture(`mate-zavoj-${koliko}`, 0);
  }

  bezPutnika(): this {
    for (const dio of [this.mate, this.kulen, this.jozo]) dio.setVisible(false);
    return this;
  }

  osvjezi(dt: number): void {
    this.vrijeme += dt;
    this.tijelo.y = this.raspored.leti ? Math.round(Math.sin(this.vrijeme * 1.7) * 2) : this.vrijeme % 0.36 < 0.08 ? -1 : 0;
    if (this.mate.visible) uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }
}
