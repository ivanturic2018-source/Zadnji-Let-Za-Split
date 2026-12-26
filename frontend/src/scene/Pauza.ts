import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_PAUZE } from '../grafika/registar';
import tekstovi from '../podaci/izbornik.json';
import { Popis } from '../sucelje/Popis';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';

/** Mala ploča preko zaustavljene scene. */
export class Pauza extends Phaser.Scene {
  /** Scena koja čeka ispod pauze. */
  private iz = '';

  constructor() {
    super('Pauza');
  }

  create({ iz }: { iz: string }): void {
    this.iz = iz;
    pokaziGumbe([]);
    this.scene.bringToTop();
    const boja = Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color;
    this.add.rectangle(0, 0, SIRINA, VISINA, boja, 0.55).setOrigin(0).setInteractive();

    const x = (SIRINA - PLOCA_PAUZE.sirina) / 2;
    const y = PLOCA_PAUZE.nosac;
    this.add.image(x, 0, 'ploca-pauze').setOrigin(0);
    napisi(this, x + 24, y + 6, tekstovi.pauza.naslov, OSNOVNE.krema);

    new Popis(this, x + 4, y + 22, PLOCA_PAUZE.sirina - 8, tekstovi.pauza.stavke, ({ id }) => {
      if (id === 'nastavi') {
        this.nastavi();
      } else if (id === 'postavke') {
        this.scene.start('Postavke', { iz: this.iz });
      } else {
        this.scene.stop(this.iz);
        this.scene.start('Izbornik');
      }
    });
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) this.nastavi();
    });
  }

  private nastavi(): void {
    this.scene.resume(this.iz);
    this.scene.stop();
  }
}
