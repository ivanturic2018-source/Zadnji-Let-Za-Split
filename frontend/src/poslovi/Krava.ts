import Phaser from 'phaser';
import { Posao, type Okruzenje } from './Posao';

const KRAVA = { x: 52, y: 40 };
/** Gdje su čupe, od gornjeg lijevog kuta krave. */
const CUPE = [[46, 50], [92, 46], [128, 40], [166, 44], [200, 56], [84, 82], [118, 76], [154, 80], [190, 86]] as const;
const POLJE = { lijevo: 70, desno: 296, gore: 60, dolje: 150 };

interface Cupa {
  slika: Phaser.GameObjects.Image;
  x: number;
  y: number;
  /** Koliko je piksela češlja već prošlo preko nje. */
  proslo: number;
  gotova: boolean;
}

/** Edinburgh: češalj ide naprijed-natrag preko svake čupe dok se ne raspetlja. */
export class Krava extends Posao<'edinburgh'> {
  private cupe: Cupa[] = [];
  private krava!: Phaser.GameObjects.Image;
  private cesalj!: Phaser.GameObjects.Image;
  private x = 170;
  private y = 104;

  constructor(okruzenje: Okruzenje) {
    super('edinburgh', okruzenje);
  }

  protected pripremi(): void {
    this.krava = this.slika(KRAVA.x, KRAVA.y, 'krava-velika', 0).setTint(this.svjetlo);
    this.cupe = CUPE.slice(0, this.podaci.ukupno).map(([dx, dy]) => {
      const [x, y] = [KRAVA.x + dx, KRAVA.y + dy];
      return { slika: this.slika(x, y, 'cupa', 0).setOrigin(0.5).setTint(this.svjetlo), x, y, proslo: 0, gotova: false };
    });
    this.cesalj = this.slika(this.x, this.y, 'cesalj').setOrigin(0.5);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const korak = this.podaci.brzina * dt;
    const { x: smjerX, y: smjerY } = this.kamo(korak);
    const duljina = Math.max(1, Math.hypot(smjerX, smjerY));
    const [prijeX, prijeY] = [this.x, this.y];
    this.x = Phaser.Math.Clamp(this.x + (smjerX / duljina) * korak, POLJE.lijevo, POLJE.desno);
    this.y = Phaser.Math.Clamp(this.y + (smjerY / duljina) * korak, POLJE.gore, POLJE.dolje);
    this.cesalj.setPosition(Math.round(this.x), Math.round(this.y));
    this.cesljaj(Math.hypot(this.x - prijeX, this.y - prijeY));
    if (this.cupe.every(({ gotova }) => gotova)) this.zavrsi(true);
  }

  /** Tipke ili gumbi, a prst vuče češalj za sobom. */
  private kamo(korak: number): { x: number; y: number } {
    const { smjer: x, smjerOkomito: y } = this.kontrole;
    const { activePointer: prst } = this.scena.input;
    if (x || y || !prst.isDown) return { x, y };
    const [dx, dy] = [prst.x - this.x, prst.y - this.y];
    return Math.hypot(dx, dy) <= korak ? { x: 0, y: 0 } : { x: dx * 100, y: dy * 100 };
  }

  private cesljaj(pomak: number): void {
    if (!pomak) return;
    const cupa = this.cupe.find((c) => !c.gotova && Math.abs(c.x - this.x) <= this.podaci.doseg + 6 && Math.abs(c.y - this.y) <= this.podaci.doseg);
    if (!cupa) return;
    cupa.proslo += pomak;
    // Čupa se trza dok se češlja, pa se vidi da nešto popušta.
    cupa.slika.setX(cupa.x + (Math.floor(cupa.proslo / 6) % 2 ? 1 : -1));
    if (cupa.proslo < this.podaci.potez) return;
    cupa.gotova = true;
    cupa.slika.setX(cupa.x).setFrame(1);
    this.pogodi(cupa.x, cupa.y - 8);
    if (this.broj === this.podaci.cilj) this.krava.setFrame(1);
  }
}
