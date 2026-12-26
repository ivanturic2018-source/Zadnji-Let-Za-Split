import Phaser from 'phaser';
import { Posao, type Okruzenje } from './Posao';

const RUKA_X = 160;
const TRAKA_Y = 146;
/** Donji rub žiga dok čeka i dok udara. */
const RUKA_Y = { gore: 112, dolje: 129 };
const UDARAC = 0.12;

interface Paket {
  slika: Phaser.GameObjects.Image;
  otisak: Phaser.GameObjects.Image;
  x: number;
}

/** Dublin: paketi prolaze ispod ruke, a žig mora pasti točno na paket. */
export class Zig extends Posao<'dublin'> {
  private paketi: Paket[] = [];
  private ruka!: Phaser.GameObjects.Image;
  private izdano = 0;
  private doIduceg = 0;
  private zbunjen = 0;
  private udara = 0;

  constructor(okruzenje: Okruzenje) {
    super('dublin', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, TRAKA_Y, 'traka-zig');
    this.ruka = this.slika(RUKA_X, RUKA_Y.gore, 'ruka-zig', 0).setOrigin(0.5, 1);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { brzina, razmak, ukupno, doseg } = this.podaci;
    const pomak = Phaser.Math.Linear(brzina.od, brzina.do, this.izdano / ukupno) * dt;
    this.doIduceg -= pomak;
    if (this.doIduceg <= 0 && this.izdano < ukupno) {
      this.dodajPaket();
      this.doIduceg = Phaser.Math.Between(razmak.od, razmak.do);
    }
    for (const paket of this.paketi) {
      paket.x += pomak;
      paket.slika.x = Math.round(paket.x);
      paket.otisak.x = Math.round(paket.x);
    }

    this.udara = Math.max(0, this.udara - dt);
    this.zbunjen = Math.max(0, this.zbunjen - dt);
    if (this.udarac() && !this.zbunjen && !this.udara) this.udari(doseg);
    this.ruka.setY(this.udara ? RUKA_Y.dolje : RUKA_Y.gore).setFrame(this.udara ? 1 : 0);
    this.ruka.x = Math.round(RUKA_X + (this.zbunjen ? Math.sin(this.zbunjen * 60) * 2 : 0));

    // Kad je i zadnji paket prošao ispod ruke, nema se više što čekati.
    if (this.izdano === ukupno && this.paketi.every(({ x }) => x > RUKA_X + doseg + 6)) this.zavrsi(this.uspio());
  }

  private dodajPaket(): void {
    this.izdano++;
    const x = -18;
    const slika = this.slika(x, TRAKA_Y + 4, 'paket-zig').setOrigin(0.5, 1).setTint(this.svjetlo);
    const otisak = this.slika(x, TRAKA_Y - 13, 'otisak').setOrigin(0.5, 0).setVisible(false);
    this.paketi.push({ slika, otisak, x });
    this.sloj.bringToTop(this.ruka);
  }

  private udari(doseg: number): void {
    this.udara = UDARAC;
    const paket = this.paketi.find(({ x, otisak }) => Math.abs(x - RUKA_X) <= doseg && !otisak.visible);
    if (!paket) {
      this.promasi();
      this.zbunjen = this.podaci.zbunjen;
      return;
    }
    paket.otisak.setVisible(true);
    this.pogodi(RUKA_X, 90);
  }
}
