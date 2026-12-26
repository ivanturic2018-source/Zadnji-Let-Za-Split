import Phaser from 'phaser';
import { KADAR_OKRET, PLOCICA, REDOSLIJED } from '../grafika/ploca';
import { manjePokreta } from '../sustavi/ekran';

const RAZMAK = 1;
const TRAJANJE_KADRA = 40;

/** Naslov od preklopnih pločica koje se pri otvaranju izvrte do pravog slova. */
export class PreklopniNaslov extends Phaser.GameObjects.Container {
  constructor(scena: Phaser.Scene, x: number, y: number, redovi: string[], stupaca: number) {
    super(scena, x, y);
    scena.add.existing(this);
    const odmah = manjePokreta();

    redovi.forEach((red, j) => {
      [...red.padEnd(stupaca)].forEach((slovo, i) => {
        const cilj = Math.max(0, REDOSLIJED.indexOf(slovo));
        const plocica = scena.add
          .image(i * (PLOCICA.sirina + RAZMAK), j * (PLOCICA.visina + RAZMAK), 'plocica', odmah ? cilj : 0)
          .setOrigin(0);
        this.add(plocica);
        if (odmah || cilj === 0) return;

        const okretaja = 5 + i + j * 3;
        let n = 0;
        scena.time.addEvent({
          delay: TRAJANJE_KADRA,
          startAt: -150,
          repeat: okretaja * 2,
          callback: () => {
            // Naizmjence slovo i pločica u okretu; zadnji korak je pravo slovo.
            const ostalo = okretaja - n / 2;
            const kadar = n % 2 ? KADAR_OKRET : (cilj - ostalo + REDOSLIJED.length * 4) % REDOSLIJED.length;
            plocica.setFrame(kadar);
            n++;
          },
        });
      });
    });
  }
}
