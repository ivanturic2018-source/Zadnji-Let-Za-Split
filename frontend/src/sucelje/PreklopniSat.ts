import Phaser from 'phaser';
import { KADAR_OKRET, PLOCICA, REDOSLIJED } from '../grafika/ploca';
import { manjePokreta } from '../sustavi/ekran';

const RAZMAK = 1;
const TRAJANJE_KADRA = 45;
const kadarZnaka = (znak: string) => Math.max(0, REDOSLIJED.indexOf(znak));

/** Sat s kolodvorske ploče: pri promjeni svaka se znamenka okreće prema naprijed do prave. */
export class PreklopniSat extends Phaser.GameObjects.Container {
  static readonly SIRINA = 5 * (PLOCICA.sirina + RAZMAK) - RAZMAK;
  private readonly plocice: Phaser.GameObjects.Image[];
  private okreti: Phaser.Time.TimerEvent[] = [];

  /** @param vrijeme Pet znakova, npr. "17:35". */
  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    private vrijeme: string,
  ) {
    super(scena, x, y);
    scena.add.existing(this);
    this.plocice = [...vrijeme].map((znak, i) =>
      scena.add.image(i * (PLOCICA.sirina + RAZMAK), 0, 'plocica', kadarZnaka(znak)).setOrigin(0),
    );
    this.add(this.plocice);
  }

  postavi(vrijeme: string): void {
    for (const okret of this.okreti) okret.remove();
    this.okreti = [];
    const staro = this.vrijeme;
    this.vrijeme = vrijeme;

    this.plocice.forEach((plocica, i) => {
      const cilj = vrijeme[i]!;
      const koraka = cilj === ':' ? 0 : (Number(cilj) - Number(staro[i]) + 10) % 10;
      if (!koraka || manjePokreta()) {
        plocica.setFrame(kadarZnaka(cilj));
        return;
      }
      let n = 0;
      this.okreti.push(
        this.scene.time.addEvent({
          delay: TRAJANJE_KADRA,
          repeat: koraka * 2 - 1,
          callback: () => {
            // Naizmjence pločica u okretu i iduća znamenka.
            n++;
            const znamenka = (Number(staro[i]) + n / 2) % 10;
            plocica.setFrame(n % 2 ? KADAR_OKRET : kadarZnaka(`${znamenka}`));
          },
        }),
      );
    });
  }
}
