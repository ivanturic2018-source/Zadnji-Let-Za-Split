import Phaser from 'phaser';
import { boja, Posao, type Okruzenje } from './Posao';

const TLO = 128;
const LIJEVO = 40;
const DESNO = 280;
/** Odakle reflektor svijetli. */
const IZVOR = { x: 160, y: 24 };

/** Liverpool: Rex šeće po pozornici i nikad ne kaže kamo, a svjetlo mora za njim. */
export class Reflektor extends Posao<'liverpool'> {
  readonly glumi = 'rex';
  private rex!: Phaser.GameObjects.Sprite;
  private svjetloCrtez!: Phaser.GameObjects.Graphics;
  private x = 160;
  private cilj = 220;
  private brzina = 0;
  private stoji = 0.8;
  private snop = 160;
  private osvijetljen = 0;
  private uMraku = 0;

  constructor(okruzenje: Okruzenje) {
    super('liverpool', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 0, 'pozornica-koncert').setTint(0x8a80b8);
    for (const [ime, x] of [['duke', 62], ['len', 98], ['mags', 238]] as const) this.lik(x, TLO - 4, `lik-${ime}`).setTint(0x8a80b8).play(`${ime}-stoji`);
    this.slika(0, 138, 'prvi-red', 0);
    this.svjetloCrtez = this.crtez();
    this.rex = this.lik(this.x, TLO, 'lik-rex').play('rex-stoji');
    this.brzina = this.podaci.brzina.od;
    this.osvijetli();
  }

  protected odigraj(dt: number): void {
    if (this.traje) {
      this.setaj(dt);
      this.snop = Phaser.Math.Clamp(this.snop + this.vuca(this.snop) * this.podaci.reflektor * dt, LIJEVO - 10, DESNO + 10);
      if (Math.abs(this.x - this.snop) <= this.podaci.svjetlo) {
        this.osvijetljen += dt;
        this.uMraku = 0;
        if (Math.floor(this.osvijetljen) > this.broj) this.pogodi(this.x, TLO - 28);
      } else {
        // Podsjeti jednom kad ga izgubi, a ne u svakom kadru.
        if (this.uMraku < 0.4 && this.uMraku + dt >= 0.4) {
          this.promasi();
          this.iskoci(this.x, TLO - 28, this.podaci.mrak, '#ffb3a0');
        }
        this.uMraku += dt;
      }
    }
    this.osvijetli();
  }

  /** Rex hoda, stane, predomisli se. Prema kraju pjesme sve je življi. */
  private setaj(dt: number): void {
    if (this.stoji > 0) {
      this.stoji -= dt;
      if (this.stoji > 0) return;
      const { od, do: najvise } = this.podaci.brzina;
      const dalje = 1 - this.preostalo / this.podaci.trajanje;
      this.brzina = Phaser.Math.Linear(od, najvise, dalje) * (0.8 + Math.random() * 0.4);
      const pomak = 45 + Math.random() * 95;
      const strana = this.x - pomak < LIJEVO ? 1 : this.x + pomak > DESNO ? -1 : Math.random() < 0.5 ? 1 : -1;
      this.cilj = Phaser.Math.Clamp(this.x + strana * pomak, LIJEVO, DESNO);
      this.rex.setFlipX(strana < 0).play('rex-trci');
    }
    const ostalo = this.cilj - this.x;
    const korak = this.brzina * dt;
    if (Math.abs(ostalo) > korak) this.x += Math.sign(ostalo) * korak;
    else {
      this.x = this.cilj;
      this.stoji = 0.25 + Math.random() * 0.6;
      this.rex.play('rex-stoji');
    }
    this.rex.x = Math.round(this.x);
  }

  private osvijetli(): void {
    const { svjetlo } = this.podaci;
    const pogoden = Math.abs(this.x - this.snop) <= svjetlo;
    this.rex.setTint(pogoden ? 0xffffff : 0x7068a0);
    const g = this.svjetloCrtez.clear();
    const x = Math.round(this.snop);
    for (const [sirina, alfa] of [[svjetlo + 8, 0.16], [svjetlo, 0.3]] as const) {
      g.fillStyle(boja('#ffe9a8'), alfa).fillTriangle(IZVOR.x, IZVOR.y, x - sirina, TLO, x + sirina, TLO).fillEllipse(x, TLO, sirina * 2, 10);
    }
  }
}
