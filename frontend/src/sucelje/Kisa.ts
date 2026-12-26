import type Phaser from 'phaser';
import { SIRINA, VISINA, manjePokreta } from '../sustavi/ekran';

interface Kap {
  x: number;
  y: number;
  bliza: boolean;
}

/** Kiša u dva sloja: daleka je sitna i spora, bliza duga i brza. Stoji na ekranu, ne na mapi. */
export class Kisa {
  /** Desno od ove crte ne pada; na izlazu iz grada crta prijeđe cijeli ekran. */
  granica = SIRINA + 40;
  private readonly crtez: Phaser.GameObjects.Graphics;
  private readonly kapi: Kap[];

  /** @param tlo Gdje se kapi razbijaju; blize padaju do dna ekrana. */
  constructor(
    scena: Phaser.Scene,
    dubina: number,
    private readonly tlo = 152,
  ) {
    this.crtez = scena.add.graphics().setScrollFactor(0).setDepth(dubina);
    this.kapi = Array.from({ length: 84 }, (_, i) => ({
      x: Math.random() * (SIRINA + 60),
      y: Math.random() * VISINA,
      bliza: i % 3 === 0,
    }));
    this.osvjezi(0);
  }

  osvjezi(dt: number): void {
    const korak = manjePokreta() ? 0 : dt;
    this.crtez.clear();
    for (const kap of this.kapi) {
      const { bliza } = kap;
      kap.y += (bliza ? 300 : 190) * korak;
      kap.x -= (bliza ? 60 : 32) * korak;
      const dno = bliza ? VISINA : this.tlo;
      if (kap.y > dno) {
        if (kap.x < this.granica) this.crtez.fillStyle(0xe6eef6, 0.6).fillRect(Math.round(kap.x) - 1, dno - 1, 3, 1);
        kap.y = 14 + Math.random() * 10;
        kap.x = Math.random() * (SIRINA + 60);
      }
      if (kap.x > this.granica) continue;
      const [x, y] = [Math.round(kap.x), Math.round(kap.y)];
      // Kosa kap od dva ili tri kratka komada, da ostane u pikselima.
      this.crtez.fillStyle(bliza ? 0xe6eef6 : 0xc4d0de, bliza ? 0.7 : 0.5);
      this.crtez.fillRect(x, y, 1, bliza ? 4 : 3).fillRect(x - 1, y + (bliza ? 4 : 3), 1, bliza ? 4 : 2);
    }
  }
}
