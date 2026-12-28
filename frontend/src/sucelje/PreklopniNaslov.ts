import Phaser from 'phaser';
import { KADAR_OKRET, PLOCICA, REDOSLIJED } from '../grafika/ploca';
import { manjePokreta } from '../sustavi/ekran';

const RAZMAK = 1;
const TRAJANJE_KADRA = 40;

/** Naslov od preklopnih pločica koje se pri otvaranju izvrte do pravog slova. */
export class PreklopniNaslov extends Phaser.GameObjects.Container {
  private readonly plocice: { slika: Phaser.GameObjects.Image; cilj: number; vrti?: Phaser.Time.TimerEvent }[][] = [];

  constructor(scena: Phaser.Scene, x: number, y: number, redovi: string[], private readonly stupaca: number) {
    super(scena, x, y);
    scena.add.existing(this);
    this.plocice = redovi.map((_red, j) =>
      Array.from({ length: stupaca }, (_, i) => {
        const slika = scena.add.image(i * (PLOCICA.sirina + RAZMAK), j * (PLOCICA.visina + RAZMAK), 'plocica', 0).setOrigin(0);
        this.add(slika);
        return { slika, cilj: 0 };
      }),
    );
    this.okreni(redovi);
  }

  /** Izvrti pločice do novog teksta; one koje već pokazuju pravo slovo miruju. */
  okreni(redovi: string[]): void {
    const odmah = manjePokreta();
    redovi.forEach((red, j) => {
      [...red.padEnd(this.stupaca)].forEach((slovo, i) => {
        const plocica = this.plocice[j]![i]!;
        const cilj = Math.max(0, REDOSLIJED.indexOf(slovo));
        if (cilj === plocica.cilj) return;
        plocica.cilj = cilj;
        plocica.vrti?.remove();
        if (odmah) {
          plocica.slika.setFrame(cilj);
          return;
        }

        const okretaja = 5 + i + j * 3;
        let n = 0;
        plocica.vrti = this.scene.time.addEvent({
          delay: TRAJANJE_KADRA,
          startAt: -150,
          repeat: okretaja * 2,
          callback: () => {
            // Naizmjence slovo i pločica u okretu; zadnji korak je pravo slovo.
            const ostalo = okretaja - n / 2;
            const kadar = n % 2 ? KADAR_OKRET : (cilj - ostalo + REDOSLIJED.length * 4) % REDOSLIJED.length;
            plocica.slika.setFrame(kadar);
            n++;
          },
        });
      });
    });
  }
}
