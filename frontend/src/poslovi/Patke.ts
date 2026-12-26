import Phaser from 'phaser';
import { boja, Posao, type Okruzenje } from './Posao';

const TLO = 176;
const RUB = 14;
const RUKA_Y = 152;
/** Tri reda pataka; dalje su sporije na oko, ali brže u stvarnosti. */
const REDOVI = [128, 106, 84];

interface Patka {
  slika: Phaser.GameObjects.Image;
  x: number;
  y: number;
  brzina: number;
  sita: boolean;
}

interface Kruh {
  slika: Phaser.GameObjects.Rectangle;
  x: number;
  y: number;
}

/** Loch Ness: kruh leti ravno preko vode, a prva gladna patka na putu ga ulovi. */
export class Patke extends Posao<'loch-ness'> {
  private patke: Patka[] = [];
  private kruh: Kruh[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private x = 160;
  private predah = 0;

  constructor(okruzenje: Okruzenje) {
    super('loch-ness', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 0, 'jezero').setTint(this.svjetlo);
    this.crtez().fillStyle(boja('#2a1a38')).fillRect(0, 162, 320, 1).fillStyle(boja('#ffffff')).fillRect(0, 163, 320, 17);
    const { ukupno, brzinaPatke } = this.podaci;
    this.patke = Array.from({ length: ukupno }, (_, i) => {
      const red = i % REDOVI.length;
      const smjer = red % 2 ? -1 : 1;
      const x = 40 + ((i * 97) % 240);
      const y = REDOVI[red]!;
      const slika = this.slika(x, y, 'patka', 0).setOrigin(0.5, 1).setTint(this.svjetlo);
      return { slika, x, y, brzina: smjer * Phaser.Math.Linear(brzinaPatke.od, brzinaPatke.do, red / 2), sita: false };
    });
    this.mate = this.dodajMatu(this.x, TLO);
  }

  protected odigraj(dt: number): void {
    // Patke plivaju i prije početka, da igrač vidi kamo idu.
    for (const patka of this.patke) {
      patka.x += patka.brzina * dt;
      if (patka.x < RUB || patka.x > 320 - RUB) {
        patka.x = Phaser.Math.Clamp(patka.x, RUB, 320 - RUB);
        patka.brzina *= -1;
      }
      patka.slika.setX(Math.round(patka.x)).setFlipX(patka.brzina < 0);
    }
    if (!this.traje) return;

    const smjer = this.kontrole.smjer;
    this.x = Phaser.Math.Clamp(this.x + smjer * this.podaci.brzinaMate * dt, RUB, 320 - RUB);
    this.mate.setX(Math.round(this.x)).play(smjer ? 'mate-hoda' : 'mate-stoji', true);
    if (smjer) this.mate.setFlipX(smjer < 0);

    this.predah = Math.max(0, this.predah - dt);
    if (this.udarac() && !this.predah) this.baci();
    this.pomakniKruh(dt);
    if (this.patke.every(({ sita }) => sita)) this.zavrsi(true);
  }

  private baci(): void {
    this.predah = this.podaci.predah;
    const slika = this.scena.add.rectangle(this.x, RUKA_Y, 4, 3, boja('#f0c48a')).setStrokeStyle(1, boja('#2a1a38'));
    this.sloj.add(slika);
    this.kruh.push({ slika, x: this.x, y: RUKA_Y });
  }

  private pomakniKruh(dt: number): void {
    this.kruh = this.kruh.filter((komad) => {
      komad.y -= this.podaci.brzinaKruha * dt;
      komad.slika.setPosition(Math.round(komad.x), Math.round(komad.y));
      const patka = this.patke.find(({ x, y, sita }) => !sita && Math.abs(x - komad.x) <= this.podaci.hvat && Math.abs(y - 6 - komad.y) <= 5);
      if (patka) {
        patka.sita = true;
        patka.slika.setFrame(1);
        this.pogodi(patka.x, patka.y - 12);
      } else if (komad.y > 70) {
        return true;
      }
      komad.slika.destroy();
      return false;
    });
  }
}
