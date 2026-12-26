import type Phaser from 'phaser';
import { boja, Posao, type Okruzenje, type Smjer } from './Posao';

const BUBANJ = { x: 120, y: 44 };
/** Dio bubnja na koji se konop slaže, od njegova lijevog gornjeg kuta. */
const LEZAJ = { x: 31, y: 34, sirina: 74, visina: 32, zavoj: 4 };
const TLO = 151;

/** Belfast: konop se namata naizmjence lijevom i desnom rukom. */
export class Konop extends Posao<'belfast'> {
  private konop!: Phaser.GameObjects.Graphics;
  private mate!: Phaser.GameObjects.Sprite;
  private zadnji?: Smjer;
  private zapetljan = 0;

  constructor(okruzenje: Okruzenje) {
    super('belfast', okruzenje);
  }

  protected pripremi(): void {
    this.slika(BUBANJ.x, BUBANJ.y, 'bubanj').setTint(this.svjetlo);
    this.konop = this.crtez();
    this.mate = this.dodajMatu(92, TLO);
    this.nacrtaj();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.zapetljan = Math.max(0, this.zapetljan - dt);
    for (const smjer of this.pritisnuti()) {
      if (this.zapetljan || (smjer !== 'lijevo' && smjer !== 'desno')) continue;
      this.povuci(smjer);
    }
    this.mate.x = 92 + (this.zapetljan ? Math.round(Math.sin(this.zapetljan * 50) * 2) : this.zadnji === 'lijevo' ? -3 : 3);
    if (this.broj >= this.podaci.cilj) this.zavrsi(true);
  }

  private povuci(smjer: Smjer): void {
    if (smjer === this.zadnji) {
      this.zapetljan = this.podaci.zapetljan;
      this.broj = Math.max(0, this.broj - this.podaci.kazna);
      this.promasi();
    } else {
      this.broj++;
      // Tiho, jer ih ima puno
      if (this.broj % 6 === 0) this.iskoci(BUBANJ.x + 68, BUBANJ.y + 28, `${this.broj}`);
    }
    this.zadnji = smjer;
    this.nacrtaj();
  }

  /** Zavoj do zavoja, u dva sloja, i kraj konopa u Matinim rukama. */
  private nacrtaj(): void {
    const { x, y, sirina, visina, zavoj } = LEZAJ;
    const uRedu = Math.floor(sirina / zavoj);
    const ukupno = uRedu * 2;
    const zavoja = Math.round((this.broj / this.podaci.cilj) * ukupno);
    this.konop.clear();
    for (let i = 0; i < zavoja; i++) {
      const sloj = Math.floor(i / uRedu);
      const zx = BUBANJ.x + x + (i % uRedu) * zavoj;
      const zy = BUBANJ.y + y - 3 - sloj * 3;
      this.konop.fillStyle(boja('#2a1a38')).fillRect(zx, zy, zavoj, visina + 6 + sloj * 6);
      this.konop.fillStyle(boja('#e0b878')).fillRect(zx, zy + 1, zavoj - 1, visina + 4 + sloj * 6);
      this.konop.fillStyle(boja('#f8e4b8')).fillRect(zx, zy + 3, zavoj - 1, 5);
    }
    const krajX = BUBANJ.x + x + (zavoja % uRedu) * zavoj;
    const [odX, odY, doY] = [98, TLO - 11, BUBANJ.y + y + visina];
    this.konop.fillStyle(boja('#e0b878'));
    for (let i = 0; i <= 40; i++) this.konop.fillRect(Math.round(odX + ((krajX - odX) * i) / 40), Math.round(odY + ((doY - odY) * i) / 40 + (this.zapetljan ? Math.sin(i) * 4 : 0)), 2, 2);
  }
}
