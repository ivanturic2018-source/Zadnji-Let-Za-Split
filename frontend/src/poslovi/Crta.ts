import Phaser from 'phaser';
import { boja, Posao, type Okruzenje } from './Posao';

const VRH = 52;
const TRAVNJAK_VISINA = 128;
/** Gdje kolica stoje na ekranu i kojom visinom ide stara, iscrtkana crta. */
const KOLICA_X = 92;
const SREDINA = 124;
const RUB = 34;

/** Manchester: kolica idu sama, a zanose gore i dolje; treba ih držati na staroj crti. */
export class Crta extends Posao<'manchester'> {
  private travnjak!: Phaser.GameObjects.TileSprite;
  private crta!: Phaser.GameObjects.Graphics;
  private kolica!: Phaser.GameObjects.Image;
  private mate!: Phaser.GameObjects.Sprite;
  private prijedeno = 0;
  private odmak = 0;
  private zanosi = 0;
  private doPromjene = 0;
  /** Odmak na svakom pikselu puta, da se nacrtana crta vidi iza kolica. */
  private trag: number[] = [];
  private uDijelu = { ravno: 0, ukupno: 0 };
  private dio = 0;

  constructor(okruzenje: Okruzenje) {
    super('manchester', okruzenje);
  }

  protected pripremi(): void {
    this.travnjak = this.scena.add.tileSprite(0, VRH, 320, TRAVNJAK_VISINA, 'travnjak').setOrigin(0).setTint(this.svjetlo);
    this.sloj.add(this.travnjak);
    this.crta = this.crtez();
    this.kolica = this.slika(KOLICA_X, SREDINA, 'kolica-crta').setOrigin(0.62, 1);
    this.mate = this.dodajMatu(KOLICA_X - 22, SREDINA + 2);
    this.nacrtaj();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { brzina, upravljanje, zanosi, dopusteno, trajanje, ukupno } = this.podaci;
    const napredak = 1 - this.preostalo / trajanje;
    this.doPromjene -= dt;
    if (this.doPromjene <= 0) {
      // Češće na drugu stranu od prošle, ali ne uvijek: tko ništa ne radi, ode u živicu.
      const jacina = Phaser.Math.Linear(zanosi.od, zanosi.do, napredak) * Phaser.Math.FloatBetween(0.6, 1.1);
      const strana = Math.sign(this.zanosi) || (Math.random() < 0.5 ? 1 : -1);
      this.zanosi = strana * jacina * (Math.random() < 0.65 ? -1 : 1);
      this.doPromjene = Phaser.Math.FloatBetween(0.7, 1.4);
    }
    this.odmak = Phaser.Math.Clamp(this.odmak + (this.zanosi + this.okomito() * upravljanje) * dt, -RUB, RUB);
    this.prijedeno += brzina * dt;
    while (this.trag.length <= this.prijedeno) this.trag.push(Math.round(this.odmak));

    this.uDijelu.ukupno++;
    if (Math.abs(this.odmak) <= dopusteno) this.uDijelu.ravno++;
    const dio = Math.min(ukupno, Math.floor(napredak * ukupno + 0.0001));
    if (dio > this.dio) {
      const ravno = this.uDijelu.ravno / this.uDijelu.ukupno >= 0.5;
      this.dio = dio;
      this.uDijelu = { ravno: 0, ukupno: 0 };
      if (ravno) this.broj++;
      if (ravno && this.broj % 5 === 0) this.iskoci(KOLICA_X, SREDINA - 26, `${this.broj}`);
    }
    this.mate.play('mate-hoda', true);
    this.nacrtaj();
  }

  /** Tipke ili gumbi, a prst iznad ili ispod kolica. */
  private okomito(): number {
    const { smjerOkomito } = this.kontrole;
    const { activePointer: prst } = this.scena.input;
    const razlika = prst.y - (SREDINA + this.odmak - 6);
    if (smjerOkomito || !prst.isDown || Math.abs(razlika) < 3) return smjerOkomito;
    return Math.sign(razlika);
  }

  private nacrtaj(): void {
    this.travnjak.tilePositionX = Math.floor(this.prijedeno);
    const g = this.crta.clear();
    for (let x = 0; x < 320; x++) {
      const put = Math.floor(this.prijedeno) + x - KOLICA_X;
      if (((put % 12) + 12) % 12 < 6) g.fillStyle(boja('#d9e8c9'), 0.8).fillRect(x, SREDINA - 1, 1, 1);
      const trag = this.trag[put];
      if (x > KOLICA_X || trag === undefined) continue;
      g.fillStyle(boja('#ffffff')).fillRect(x, SREDINA - 1 + trag, 1, 3);
    }
    const y = SREDINA + Math.round(this.odmak);
    this.kolica.setPosition(KOLICA_X, y + 2);
    this.mate.setPosition(KOLICA_X - 22, y + 3);
  }
}
