import Phaser from 'phaser';
import { Posao, type Okruzenje } from './Posao';

const X = 150;
/** Površina čokolade u kotlu i odakle vilica kreće. */
const POVRSINA = 101;
const POCETAK = 34;
/** Koliko je zlatna crta niže od vrha slike. */
const CRTA = 19;

/** Birmingham: pralinka se spušta u čokoladu, a stati mora točno na zlatnoj crti. */
export class Praline extends Posao<'birmingham'> {
  private pralinka!: Phaser.GameObjects.Image;
  private kotao!: Phaser.GameObjects.Image;
  private redni = 0;
  private y = POCETAK;
  /** Dok se umočena pralinka diže i odlaže. */
  private stanka = 0;

  constructor(okruzenje: Okruzenje) {
    super('birmingham', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'kuhinja-praline');
    this.lik(306, 118, 'lik-cadwell').setFlipX(true).play('cadwell-stoji');
    this.dodajMatu(66, 118);
    this.pralinka = this.slika(X, this.y, 'pralinka', 0).setOrigin(0.5, 0);
    this.kotao = this.slika(X, POVRSINA - 7, 'kotao').setOrigin(0.5, 0);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { brzina, ukupno, doseg } = this.podaci;
    if (this.stanka) {
      this.stanka = Math.max(0, this.stanka - dt);
      this.udarac();
      if (this.stanka) return;
      if (this.redni === ukupno) {
        this.zavrsi(this.uspio());
        return;
      }
      this.y = POCETAK + Phaser.Math.Between(-6, 10);
      this.pralinka = this.slika(X, this.y, 'pralinka', 0).setOrigin(0.5, 0);
      this.sloj.bringToTop(this.kotao);
      return;
    }
    this.y += Phaser.Math.Linear(brzina.od, brzina.do, this.redni / ukupno) * dt;
    this.pralinka.y = Math.round(this.y);
    const odmak = this.y + CRTA - POVRSINA;
    if (this.udarac()) this.izvadi(Math.abs(odmak) <= doseg ? 1 : odmak < 0 ? 0 : 2);
    else if (odmak > doseg + 9) this.izvadi(2);
  }

  /** @param kadar 1 je savršena, 0 premalo umočena, 2 utopljena. */
  private izvadi(kadar: 0 | 1 | 2): void {
    this.redni++;
    this.stanka = 0.55;
    if (kadar === 1) this.pogodi(X, 84);
    else {
      this.promasi();
      this.iskoci(X, 84, this.podaci.krivo[kadar === 0 ? 'rano' : 'kasno'], '#ffb3a0');
    }
    const { pralinka } = this;
    pralinka.setFrame(kadar);
    const mjesto = 218 + ((this.redni - 1) % 4) * 20;
    // Prvo gore iz kotla, pa na pladanj uz gospodina Cadwella.
    this.scena.tweens.chain({
      targets: pralinka,
      tweens: [
        { y: 58, duration: 230, ease: 'Sine.easeOut' },
        { x: mjesto, y: 86 + Math.floor((this.redni - 1) / 4) * 8, scale: 0.8, duration: 260 },
      ],
    });
  }
}
