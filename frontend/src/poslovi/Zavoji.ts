import Phaser from 'phaser';
import { boja, Posao, type Okruzenje } from './Posao';

const STOL_Y = 96;
const TRAKA = { x: 40, y: STOL_Y + 26, visina: 18 };
const OZNAKA = { od: 130, do: 288 };

/** Cooper's Hill: zavoj se odmotava dok se drži E, a treba stati točno na crvenoj crti. */
export class Zavoji extends Posao<'coopers-hill'> {
  private crtezZavoja!: Phaser.GameObjects.Graphics;
  private smotak!: Phaser.GameObjects.Image;
  private duljina = 0;
  private oznaka = 200;
  private redom = 0;
  private ceka = 0;
  /** Mota se tek kad se E pritisne nanovo, a ne ako je ostao pritisnut. */
  private pusteno = false;
  private mota = false;

  constructor(okruzenje: Okruzenje) {
    super('coopers-hill', okruzenje);
  }

  protected pripremi(): void {
    this.lik(56, STOL_Y + 2, 'lik-colin').play('colin-stoji');
    this.dodajMatu(28, STOL_Y + 2);
    this.slika(0, STOL_Y, 'stol-zavoj').setTint(this.svjetlo);
    this.crtezZavoja = this.crtez();
    this.smotak = this.slika(TRAKA.x, TRAKA.y + 9, 'smotak', 0).setOrigin(0.5).setTint(this.svjetlo);
    this.noviZavoj();
    this.nacrtaj();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const drzi = this.kontrole.drziRadnju || this.scena.input.activePointer.isDown;
    if (this.ceka > 0) {
      this.ceka -= dt;
      if (this.ceka <= 0) {
        if (this.redom >= this.podaci.ukupno) {
          this.zavrsi(this.uspio());
          return;
        }
        this.noviZavoj();
      }
    } else if (!drzi) {
      if (this.mota) this.odrezi();
      this.pusteno = true;
    } else if (this.pusteno) {
      this.mota = true;
      const { od, do: kraj } = this.podaci.brzina;
      this.duljina += Phaser.Math.Linear(od, kraj, this.redom / (this.podaci.ukupno - 1)) * dt;
      if (this.krajX > OZNAKA.do + 14) this.odrezi();
    }
    this.nacrtaj();
  }

  private get krajX(): number {
    return TRAKA.x + this.duljina;
  }

  private odrezi(): void {
    this.mota = false;
    this.pusteno = false;
    this.redom++;
    this.ceka = this.podaci.predah;
    if (Math.abs(this.krajX - this.oznaka) <= this.podaci.doseg) this.pogodi(this.oznaka, TRAKA.y - 10);
    else this.promasi();
  }

  private noviZavoj(): void {
    this.duljina = 0;
    this.oznaka = Phaser.Math.Between(OZNAKA.od, OZNAKA.do);
  }

  private nacrtaj(): void {
    const { x, y, visina } = TRAKA;
    const g = this.crtezZavoja.clear();
    const { doseg } = this.podaci;
    g.fillStyle(boja('#d8342f'), 0.3).fillRect(this.oznaka - doseg, y - 5, doseg * 2, visina + 10);
    const kraj = Math.round(this.krajX);
    if (this.duljina > 2) {
      g.fillStyle(boja('#2a1a38')).fillRect(x, y - 1, kraj - x + 1, visina + 2).fillStyle(boja('#fffaf0')).fillRect(x, y, kraj - x, visina);
      g.fillStyle(boja('#d5d0e0'));
      for (let i = x + 6; i < kraj - 1; i += 5) g.fillRect(i, y + 2, 1, visina - 4);
      g.fillRect(x, y + visina - 2, kraj - x, 1);
    }
    g.fillStyle(boja('#d8342f')).fillRect(this.oznaka, y - 7, 1, visina + 14).fillTriangle(this.oznaka - 4, y - 12, this.oznaka + 5, y - 12, this.oznaka, y - 6);
    this.smotak.setX(Math.max(x, kraj)).setFrame(Math.floor(this.duljina / 9) % 2);
  }
}
