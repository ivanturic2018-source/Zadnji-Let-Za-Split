import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { Krajolik } from '../sustavi/krajolik';
import { LET, LetHidroaviona, type Prepreka } from '../sustavi/letHidroaviona';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Gdje je u slici ono što se udara: kod oblaka i galeba sredina, a kod dizalice vrh. */
const SLIKE = {
  oblak: { slika: 'oluja', dx: 27, dy: 15, animacija: 'oluja-sijeva' },
  galeb: { slika: 'galeb', dx: 12, dy: 8, animacija: 'galeb-ide' },
  dizalica: { slika: 'dizalica-let', dx: 18, dy: 4, animacija: undefined },
} as const;

/** Let iz Belfasta: drži za penjanje, pusti za spuštanje, a sve ostalo je Maevina briga. */
export class Hidroavion extends MiniIgra<'hidroavion'> {
  private let!: LetHidroaviona;
  private krajolik!: Krajolik;
  private avion!: Phaser.GameObjects.Sprite;
  private slike = new Map<number, Phaser.GameObjects.Sprite>();
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;
  private naMoru = false;

  constructor() {
    super('hidroavion');
  }

  protected pripremi(): void {
    this.let = new LetHidroaviona(this.podaci);
    this.slike = new Map();
    this.naMoru = false;
    this.krajolik = new Krajolik(this, igra.sada.minute, [
      { slika: 'let-daleko', brzina: 0.1 },
      { slika: 'let-sredina', brzina: 0.3 },
      { slika: 'more-luka', brzina: 1 },
    ]);
    this.avion = this.add.sprite(LET.x, this.let.y, 'avioncic').setDepth(20).setTint(this.krajolik.svjetlo).play('avioncic-ide');
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisUdarci = natpis(0);
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    // I dok se čitaju upute, krajolik polako prolazi.
    this.krajolik.pomakni((this.traje ? this.let.brzina : 40) * dt);
    if (!this.traje) return;
    const penje = this.kontrole.drziRadnju || this.input.activePointer.isDown;
    const udarena = this.let.osvjezi(dt, penje);
    if (udarena) this.udari(udarena);

    this.avion.setY(Math.round(this.let.y));
    this.avion.setAlpha(this.let.zastita && Math.floor(this.let.zastita * 12) % 2 ? 0.35 : 1);
    this.prskaj();
    this.postaviPrepreke();
    this.osvjeziNatpise();
    if (!this.let.gotovo) return;
    this.avion.setAlpha(1);
    this.zavrsi(ocjenaPoUdarcima(this.let.udaraca, this.podaci.udaraca));
  }

  private udari({ vrsta }: Prepreka): void {
    sviraj('promasaj');
    this.cameras.main.shake(140, 0.008);
    for (let i = 0; i < 6; i++) {
      const komad = this.add.rectangle(this.avion.x, this.avion.y, 2, 2, boja(vrsta === 'galeb' ? '#ffffff' : i % 2 ? '#e2513a' : '#fff1d0')).setDepth(21);
      this.tweens.add({ targets: komad, x: komad.x + Phaser.Math.Between(-34, 14), y: komad.y + Phaser.Math.Between(-20, 30), alpha: 0, duration: 520, onComplete: () => komad.destroy() });
    }
  }

  /** Kad plovci dotaknu more, prsne voda. */
  private prskaj(): void {
    const dira = this.let.y >= LET.more;
    if (dira && !this.naMoru) sviraj('korak', 0.7);
    this.naMoru = dira;
    if (!dira || Math.random() < 0.6) return;
    const kap = this.add.rectangle(this.avion.x - 14 - Math.random() * 14, 156, 2, 2, 0xcfe8f5).setDepth(21);
    this.tweens.add({ targets: kap, x: kap.x - 22, y: { from: 156, to: 147 }, alpha: 0, duration: 320, onComplete: () => kap.destroy() });
  }

  private postaviPrepreke(): void {
    const vidljive = new Set<number>();
    for (const { broj, vrsta, x, y } of this.let.prepreke) {
      const { slika, dx, dy, animacija } = SLIKE[vrsta];
      let slikaPrepreke = this.slike.get(broj);
      if (!slikaPrepreke) {
        // Dizalica raste iz mora, pa je iza valova; galeb gleda prema avionu.
        slikaPrepreke = this.add.sprite(0, 0, slika).setOrigin(0).setDepth(vrsta === 'dizalica' ? 5 : 15).setFlipX(vrsta === 'galeb').setTint(this.krajolik.svjetlo);
        if (vrsta === 'dizalica') slikaPrepreke.setCrop(0, 0, 44, 160 - y);
        if (animacija) slikaPrepreke.play(animacija);
        this.slike.set(broj, slikaPrepreke);
      }
      slikaPrepreke.setPosition(Math.round(x - dx), Math.round(y - dy));
      vidljive.add(broj);
    }
    for (const [broj, slika] of this.slike) {
      if (vidljive.has(broj)) continue;
      slika.destroy();
      this.slike.delete(broj);
    }
  }

  private osvjeziNatpise(): void {
    this.natpisVrijeme.setText(this.jos(this.let.preostalo));
    this.natpisUdarci.setText(popuni(this.podaci.natpisi.udarci, { broj: this.let.udaraca }));
    this.natpisUdarci.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUdarci.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisUdarci]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }
}
