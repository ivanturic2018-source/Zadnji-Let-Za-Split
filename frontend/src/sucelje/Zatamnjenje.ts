import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { sTitulom } from '../sustavi/vitez';
import { DUBINA } from './dubine';

/** Čeka zadano vrijeme igre; stane zajedno s pauzom. */
export function cekaj(scena: Phaser.Scene, ms: number): Promise<void> {
  return new Promise((gotovo) => scena.time.delayedCall(ms, gotovo));
}

/** Mrak s kratkim opisom, za ono što se ne prikazuje. Traka sa stanjem ostaje vidljiva. */
export class Zatamnjenje {
  private readonly tama: Phaser.GameObjects.Rectangle;
  private readonly natpis: Phaser.GameObjects.BitmapText;

  /**
   * @param mrak Scena počinje u mraku i odmah se razvedri.
   * @param opis Uz opis mrak ostaje dok se ne pozove razvedri().
   */
  constructor(
    private readonly scena: Phaser.Scene,
    mrak = false,
    opis = '',
  ) {
    this.tama = scena.add
      .rectangle(0, 0, SIRINA, VISINA, Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DUBINA.zatamnjenje)
      .setAlpha(mrak ? 1 : 0);
    this.natpis = napisi(scena, SIRINA / 2, 90, '', OSNOVNE.krema)
      .setOrigin(0.5)
      .setCenterAlign()
      .setScrollFactor(0)
      .setDepth(DUBINA.zatamnjenje);
    if (opis) this.opisi(opis);
    else if (mrak) void this.razvedri();
  }

  async zatamni(opis = ''): Promise<void> {
    await this.prelij(1);
    this.opisi(opis);
  }

  async razvedri(): Promise<void> {
    this.opisi('');
    await this.prelij(0);
  }

  opisi(opis: string): void {
    this.natpis.setText(sTitulom(opis));
  }

  private prelij(alpha: number): Promise<void> {
    return new Promise((gotovo) => {
      this.scena.tweens.add({ targets: this.tama, alpha, duration: 280, onComplete: () => gotovo() });
    });
  }
}
