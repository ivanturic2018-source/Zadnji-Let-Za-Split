import Phaser from 'phaser';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { pokaziGumbe } from '../sustavi/dodir';
import { preuzmi } from '../sustavi/kontrole';
import { glazba } from '../sustavi/zvuk';

/** Ploča s poljem za pisanje ispred noćnog Splita; na Esc se preskače. */
export abstract class Obrazac extends Phaser.Scene {
  protected poruka!: Phaser.GameObjects.BitmapText;
  /** Dok jedan upit traje, drugi se ne šalje, da se isto ne upiše dvaput. */
  protected salje = false;

  protected abstract preskoci(): void;

  protected pripremi(): void {
    this.salje = false;
    pokaziGumbe([]);
    glazba('split');
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    for (const sloj of ['more-daleko', 'split-sredina', 'split-tlo']) {
      this.add.image(0, 0, sloj).setOrigin(0).setTint(SVJETLO.noc);
    }
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) this.preskoci();
    });
  }

  protected reci(tekst: string, greska = false): void {
    const hex = greska ? '#ffb3a0' : OSNOVNE.plocaTekst;
    this.poruka.setText(tekst).setTint(Phaser.Display.Color.HexStringToColor(hex).color);
  }
}
