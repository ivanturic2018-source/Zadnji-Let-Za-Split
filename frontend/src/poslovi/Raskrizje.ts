import Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { Posao, type Okruzenje, type Smjer } from './Posao';

const VRH = 16;
const OTOK = { x: 160, y: VRH + 116 };
type Strana = 'lijevo' | 'gore' | 'desno';
/** Gdje stoji prvi auto u redu i kamo se red nastavlja. */
const REDOVI: Record<Strana, { x: number; y: number; dx: number; dy: number; kut: number; kroz: { x: number; y: number } }> = {
  lijevo: { x: 112, y: OTOK.y + 12, dx: -17, dy: 0, kut: 0, kroz: { x: 350, y: OTOK.y + 12 } },
  gore: { x: 172, y: OTOK.y - 44, dx: 0, dy: -15, kut: 90, kroz: { x: 172, y: 200 } },
  desno: { x: 208, y: OTOK.y - 12, dx: 17, dy: 0, kut: 180, kroz: { x: -30, y: OTOK.y - 12 } },
};
const STRANE = Object.keys(REDOVI) as Strana[];

/** Swindon: Clive ima pauzu, a Mate palicom pušta stranu gdje je red najduži. */
export class Raskrizje extends Posao<'swindon'> {
  override readonly glumi = 'clive';
  private redovi: Record<Strana, Phaser.GameObjects.Image[]> = { lijevo: [], gore: [], desno: [] };
  private mate!: Phaser.GameObjects.Sprite;
  private ceka = 0;
  private redom = 0;
  private boja = 0;

  constructor(okruzenje: Okruzenje) {
    super('swindon', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, VRH, 'raskrizje').setTint(this.svjetlo);
    this.mate = this.dodajMatu(OTOK.x, OTOK.y + 9);
    this.lik(226, 176, 'lik-clive').setFlipX(true).play('clive-stoji');
    this.popuni();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    if (this.ceka > 0) {
      this.ceka -= dt;
      this.pritisnuti();
      if (this.ceka > 0) return;
      this.mate.play('mate-stoji');
      if (this.redom >= this.podaci.ukupno) {
        this.zavrsi(this.uspio());
        return;
      }
      this.popuni();
      return;
    }
    const strana = this.odabrana();
    if (strana) this.pusti(strana);
  }

  private odabrana(): Strana | undefined {
    const [smjer] = this.pritisnuti() as Smjer[];
    if (smjer && smjer !== 'dolje') return smjer;
    if (!this.dodir) return undefined;
    const { x, y } = this.dodir;
    if (y < OTOK.y - 28 && Math.abs(x - OTOK.x) < 50) return 'gore';
    return x < OTOK.x - 30 ? 'lijevo' : x > OTOK.x + 30 ? 'desno' : undefined;
  }

  private pusti(strana: Strana): void {
    this.redom++;
    const najduzi = Math.max(...STRANE.map((s) => this.redovi[s].length));
    const { x, y, kroz } = REDOVI[strana];
    this.mate.stop().setFrame(10).setFlipX(strana === 'lijevo');
    if (this.redovi[strana].length < najduzi) {
      this.promasi();
      sviraj('truba', 0.8);
      this.iskoci(x, y - 10, '!', '#ffb3a0');
      this.ceka = this.podaci.zbunjen;
      return;
    }
    this.pogodi(x, y - 10);
    this.ceka = this.podaci.prolazi;
    // Cijeli red prođe, jedan za drugim.
    for (const [i, auto] of this.redovi[strana].entries()) {
      this.scena.tweens.add({ targets: auto, x: kroz.x, y: kroz.y, delay: i * 45, duration: 380, ease: 'Quad.easeIn', onComplete: () => auto.destroy() });
    }
    this.redovi[strana] = [];
  }

  /** Novi redovi: jedan je uvijek najduži, i nikad ista duljina na dvije strane. */
  private popuni(): void {
    const duljine = Phaser.Utils.Array.Shuffle([1, 2, 3, 4, 5].filter((n) => n <= this.podaci.najvise)).slice(0, STRANE.length);
    STRANE.forEach((strana, i) => {
      const red = this.redovi[strana];
      const { x, y, dx, dy, kut } = REDOVI[strana];
      while (red.length > duljine[i]!) red.pop()!.destroy();
      while (red.length < duljine[i]!) {
        const mjesto = red.length;
        const auto = this.slika(x + dx * mjesto, y + dy * mjesto, 'autic-red', this.boja++ % 4).setOrigin(0.5).setAngle(kut).setTint(this.svjetlo);
        red.push(auto);
      }
    });
    this.sloj.bringToTop(this.mate);
  }
}
