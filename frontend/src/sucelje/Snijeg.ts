import type Phaser from 'phaser';
import { SIRINA, manjePokreta } from '../sustavi/ekran';

interface Pahulja {
  x: number;
  y: number;
  bliza: boolean;
  /** Svaka se njiše u svom ritmu. */
  faza: number;
}

/** Snijeg u dva sloja: daleke pahulje su sitne i spore, bliže veće i brže. Stoji na ekranu, ne na mapi. */
export class Snijeg {
  private readonly crtez: Phaser.GameObjects.Graphics;
  private readonly pahulje: Pahulja[];
  private vrijeme = 0;

  /** @param tlo Do ove visine padaju; ispod nje ostaje mirno, da se tekst može čitati. */
  constructor(
    scena: Phaser.Scene,
    dubina: number,
    private readonly tlo = 152,
    /** Koliko ga vjetar nosi udesno, u pikselima u sekundi; smije se mijenjati dok pada. */
    public vjetar = 0,
  ) {
    this.crtez = scena.add.graphics().setScrollFactor(0).setDepth(dubina);
    this.pahulje = Array.from({ length: 90 }, (_, i) => ({
      x: Math.random() * SIRINA,
      y: Math.random() * tlo,
      bliza: i % 4 === 0,
      faza: Math.random() * Math.PI * 2,
    }));
    this.osvjezi(0);
  }

  osvjezi(dt: number): void {
    const korak = manjePokreta() ? 0 : dt;
    this.vrijeme += korak;
    this.crtez.clear();
    for (const pahulja of this.pahulje) {
      const { bliza, faza } = pahulja;
      pahulja.y += (bliza ? 26 : 14) * korak;
      pahulja.x += (bliza ? this.vjetar - 9 : this.vjetar * 0.6 - 5) * korak;
      if (pahulja.y > this.tlo) {
        pahulja.y = -3;
        pahulja.x = Math.random() * (SIRINA + 40);
        pahulja.y -= Math.random() * 6;
      }
      if (pahulja.x < -4) pahulja.x += SIRINA + 8;
      if (pahulja.x > SIRINA + 44) pahulja.x -= SIRINA + 48;
      const x = Math.round(pahulja.x + Math.sin(this.vrijeme * 1.3 + faza) * (bliza ? 3 : 2));
      this.crtez.fillStyle(0xffffff, bliza ? 0.95 : 0.7).fillRect(x, Math.round(pahulja.y), (bliza ? 2 : 1) + Math.floor(this.vjetar / 70), bliza ? 2 : 1);
    }
  }
}
