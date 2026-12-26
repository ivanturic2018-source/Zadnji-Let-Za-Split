import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { KOLICA } from '../grafika/posta';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom, naGumb } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { ODREDISTA, TrakaPaketa, type Odrediste, type Paket } from '../sustavi/trakaPaketa';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const TRAKA_X = SIRINA / 2;
const TIPKE: Record<string, Odrediste> = {
  ArrowLeft: 'lijevo', KeyA: 'lijevo', ArrowDown: 'dolje', KeyS: 'dolje', ArrowRight: 'desno', KeyD: 'desno',
};
const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Sortirnica dublinske pošte: svaki paket treba poslati u svoja kolica prije nego što padne s trake. */
export class Paketi extends MiniIgra<'paketi'> {
  private traka!: TrakaPaketa;
  private slike = new Map<number, Phaser.GameObjects.Container>();
  private pritisnuto: Odrediste[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private natpisPaket!: Phaser.GameObjects.BitmapText;
  private natpisTocno!: Phaser.GameObjects.BitmapText;
  /** Tamne pločice, da se brojke čitaju i ispred polica s pismima. */
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('paketi');
  }

  protected pripremi(): void {
    this.traka = new TrakaPaketa(this.podaci);
    this.slike = new Map();
    this.pritisnuto = [];

    this.add.image(0, 0, 'sortirnica').setOrigin(0);
    this.add.sprite(100, 88, 'lik-siobhan').setOrigin(0.5, 1).play('siobhan-stoji');
    const kulen = this.add.image(0, 0, 'kulen-ruksak');
    this.mate = this.add.sprite(214, 88, 'mate').setOrigin(0.5, 1).setFlipX(true).play('mate-stoji');
    uskladiKulen(kulen, this.mate, igra.sada.kulen);
    this.add.sprite(252, 88, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true);
    this.add.image(TRAKA_X, 14, 'zavjesa').setOrigin(0.5, 0).setDepth(20);

    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.natpisPaket = natpis(8);
    this.natpisTocno = natpis(0).setTint(boja(OSNOVNE.zlatna));
    this.osvjeziNatpise();

    // Pritisci se pamte iz događaja, da se ne izgubi nijedan kraći od jednog kadra.
    this.input.keyboard!.on('keydown', ({ code, repeat }: KeyboardEvent) => {
      if (!repeat && TIPKE[code]) this.pritisnuto.push(TIPKE[code]);
    });
    const prestani = naGumb((gumb) => {
      const kamo = ODREDISTA.find((o) => o === gumb);
      if (kamo) this.pritisnuto.push(kamo);
    });
    this.events.once('shutdown', prestani);
    // Može se i dodirnuti ili kliknuti kolica.
    this.input.on('pointerdown', ({ x, y }: Phaser.Input.Pointer) => {
      const blizu = ODREDISTA.find((o) => Math.abs(KOLICA[o].x - x) < 42 && Math.abs(KOLICA[o].y - y) < 26);
      if (blizu) this.pritisnuto.push(blizu);
    });
  }

  protected odigraj(dt: number): void {
    const pritisci = this.pritisnuto.splice(0);
    if (!this.traje) return;
    for (const kamo of pritisci) this.posalji(kamo);
    const pao = this.traka.osvjezi(dt);
    if (pao) this.propusti(pao);
    for (const paket of this.traka.paketi) this.slikaZa(paket).setY(Math.round(paket.y));
    this.osvjeziNatpise();
    if (!this.traka.gotovo) return;
    this.zavrsi(ocjenaPoBroju(this.traka.tocnih, this.podaci.tocnih));
    if (this.traka.tocnih >= this.podaci.tocnih.odlicno) this.mate.play('mate-slavi');
  }

  private slikaZa({ broj, cilj, y }: Paket): Phaser.GameObjects.Container {
    const postoji = this.slike.get(broj);
    if (postoji) return postoji;
    const nova = this.add.container(TRAKA_X, y, [
      this.add.image(0, 0, 'paket-traka', broj % 3),
      this.add.image(0, 0, 'naljepnica', ODREDISTA.indexOf(cilj)),
    ]).setDepth(10);
    this.slike.set(broj, nova);
    return nova;
  }

  private posalji(kamo: Odrediste): void {
    const ishod = this.traka.posalji(kamo);
    if (!ishod) return;
    const { paket, tocno } = ishod;
    const { x, y } = KOLICA[kamo];
    this.tweens.add({
      targets: this.slikaZa(paket).setDepth(12),
      x,
      y: y - 14,
      scale: 0.7,
      duration: 190,
      ease: 'Quad.easeIn',
      onComplete: () => this.makni(paket),
    });
    sviraj(tocno ? 'pogodak' : 'promasaj');
    this.iskoci(x, y - 20, tocno ? '+1' : this.podaci.natpisi.krivo, tocno ? OSNOVNE.zlatna : '#ffb3a0');
  }

  /** Paket koji nitko nije poslao padne s ruba trake i ostane na podu. */
  private propusti(paket: Paket): void {
    sviraj('promasaj');
    this.iskoci(TRAKA_X, 116, this.podaci.natpisi.propusten, '#ffb3a0');
    this.tweens.add({ targets: this.slikaZa(paket), y: 134, scale: 0.3, alpha: 0, duration: 260, onComplete: () => this.makni(paket) });
  }

  private makni({ broj }: Paket): void {
    this.slike.get(broj)?.destroy();
    this.slike.delete(broj);
  }

  private iskoci(x: number, y: number, tekst: string, hex: string): void {
    const znak = napisi(this, x, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: y - 12, alpha: { from: 1, to: 0 }, duration: 620, onComplete: () => znak.destroy() });
  }

  private osvjeziNatpise(): void {
    const { ukupno, natpisi } = this.podaci;
    this.natpisPaket.setText(popuni(natpisi.paket, { broj: Math.min(ukupno, this.traka.rijeseno + 1), ukupno }));
    this.natpisTocno.setText(popuni(natpisi.tocno, { broj: this.traka.tocnih }));
    // Gumb za pauzu na mobitelu stoji uz desni rub.
    this.natpisTocno.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisTocno.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.9);
    for (const { x, width } of [this.natpisPaket, this.natpisTocno]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }
}
