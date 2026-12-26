import type Phaser from 'phaser';
import { SVJETLO } from '../grafika/palete';
import { SIRINA, VISINA } from './ekran';
import type { ImeMjesta } from './mjesto';
import { dobaDana } from './vrijeme';

interface Sloj {
  slika: string;
  /** Koliko brzo prolazi u odnosu na cestu. */
  brzina: number;
  /** Okomiti pomak, npr. kad cesta zauzima više ekrana. */
  y?: number;
}

/** Krajolik koji beskonačno prolazi pokraj vozila. */
export class Krajolik {
  /** Boja svjetla doba dana, za sve ostalo u sceni. */
  readonly svjetlo: number;
  private readonly slojevi: { slika: Phaser.GameObjects.TileSprite; brzina: number }[];
  private readonly nebo: Phaser.GameObjects.Image;
  private prijedeno = 0;

  constructor(scena: Phaser.Scene, minute: number, slojevi: Sloj[], mjesto?: ImeMjesta) {
    const doba = dobaDana(minute, mjesto);
    this.svjetlo = SVJETLO[doba];
    this.nebo = scena.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    this.slojevi = slojevi.map(({ slika, brzina, y = 0 }) => ({
      slika: scena.add.tileSprite(0, y, SIRINA, VISINA, slika).setOrigin(0).setTint(this.svjetlo),
      brzina,
    }));
  }

  /** Novi krajolik polako prekrije stari, npr. kad cesta skrene od mora u brda. */
  zamijeni(stari: Krajolik, trajanje: number): this {
    this.pomakni(stari.prijedeno);
    const dijelovi = [this.nebo, ...this.slojevi.map(({ slika }) => slika)];
    for (const dio of dijelovi) dio.setAlpha(0);
    this.nebo.scene.tweens.add({ targets: dijelovi, alpha: 1, duration: trajanje, onComplete: () => stari.unisti() });
    return this;
  }

  private unisti(): void {
    this.nebo.destroy();
    for (const { slika } of this.slojevi.splice(0)) slika.destroy();
  }

  pomakni(piksela: number): void {
    this.prijedeno += piksela;
    for (const { slika, brzina } of this.slojevi) slika.tilePositionX = Math.floor(this.prijedeno * brzina);
  }
}
