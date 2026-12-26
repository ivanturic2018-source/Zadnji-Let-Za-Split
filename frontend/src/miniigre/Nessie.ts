import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { Snijeg } from '../sucelje/Snijeg';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { Jezero, JEZERO, MAMCI, type Pojava } from '../sustavi/jezero';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Prst mora biti barem ovoliko daleko od sredine tražila da ga povuče. */
const MRTVO = 4;

/** Lov na dokaz: tražilo klizi po jezeru, a Nessie izranja samo na kratko. */
export class Nessie extends MiniIgra<'nessie'> {
  private jezero!: Jezero;
  private slike = new Map<number, Phaser.GameObjects.Sprite>();
  private trazilo!: Phaser.GameObjects.Graphics;
  private fiona!: Phaser.GameObjects.Sprite;
  private snijeg!: Snijeg;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisSlike!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('nessie');
  }

  protected pripremi(): void {
    this.jezero = new Jezero(this.podaci);
    this.slike = new Map();
    const doba = dobaDana(igra.sada.minute);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    this.add.image(0, -58, 'loch-daleko').setOrigin(0).setTint(svjetlo);
    this.add.image(0, 0, 'jezero').setOrigin(0).setTint(svjetlo);
    this.snijeg = new Snijeg(this, 150, 178);
    // Fiona stoji na obali i gleda na svoju stranu, a Jozo na pravu.
    this.fiona = this.add.sprite(26, 177, 'lik-fiona').setOrigin(0.5, 1).setDepth(180).setFlipX(true).setTint(svjetlo).play('fiona-stoji');
    this.add.sprite(52, 177, 'jozo', 0).setOrigin(0.5, 1).setDepth(180).setTint(svjetlo);
    this.trazilo = this.add.graphics().setDepth(200);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisSlike = natpis(0);
    this.nacrtajTrazilo();
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    this.snijeg.osvjezi(dt);
    if (!this.traje) return;
    this.jezero.osvjezi(dt, this.smjer());
    if (this.kontrole.radnja()) this.snimi();
    this.postaviPojave();
    this.nacrtajTrazilo();
    this.osvjeziNatpise();
    if (this.jezero.gotovo) this.zavrsi(ocjenaPoBroju(this.jezero.slika, this.podaci.slika));
  }

  /** Tipke, gumbi ili prst (i miš) koji vuče tražilo za sobom. */
  private smjer(): { x: number; y: number } {
    const { smjer: x, smjerOkomito: y } = this.kontrole;
    const { activePointer: prst } = this.input;
    if (x || y || !prst.isDown) return { x, y };
    const [dx, dy] = [prst.x - this.jezero.trazilo.x, prst.y - this.jezero.trazilo.y];
    const duljina = Math.hypot(dx, dy);
    return duljina < MRTVO ? { x: 0, y: 0 } : { x: dx / duljina, y: dy / duljina };
  }

  private snimi(): void {
    const slika = this.jezero.snimi();
    if (!slika) return;
    const { x, y } = this.jezero.trazilo;
    const { pola } = JEZERO;
    sviraj('skljoc');
    const bljesak = this.add.rectangle(x, y, pola.x * 2, pola.y * 2, 0xffffff).setDepth(199);
    this.tweens.add({ targets: bljesak, alpha: 0, duration: 260, onComplete: () => bljesak.destroy() });
    const pogodak = slika.sto === 'nessie';
    if (pogodak) sviraj('pogodak');
    const { natpisi } = this.podaci;
    const tekst = pogodak ? natpisi.pogodak : natpisi[slika.sto as Exclude<typeof slika.sto, 'nessie'>];
    const natpis = napisi(this, x, y - pola.y - 2, tekst, pogodak ? OSNOVNE.zlatna : OSNOVNE.krema)
      .setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: natpis.y - 10, alpha: { from: 1, to: 0 }, duration: 800, onComplete: () => natpis.destroy() });
  }

  private postaviPojave(): void {
    const { sada } = this.jezero;
    for (const pojava of sada) this.slikaZa(pojava).setFrame(this.kadar(pojava));
    for (const [broj, slika] of this.slike) {
      if (sada.some((p) => p.broj === broj)) continue;
      slika.destroy();
      this.slike.delete(broj);
    }
    // Čim Nessie izroni, Fiona pogleda na drugu stranu.
    const nessie = sada.find((p) => p.vrsta === 'nessie' && this.jezero.jeVani(p));
    if (nessie) this.fiona.setFlipX(true);
    else this.fiona.setFlipX(Math.floor(this.jezero.vrijeme / 2) % 2 === 0);
  }

  private slikaZa({ broj, x, y }: Pojava): Phaser.GameObjects.Sprite {
    const postoji = this.slike.get(broj);
    if (postoji) return postoji;
    // Niže na ekranu je bliže, pa stoji ispred.
    const nova = this.add.sprite(Math.round(x), Math.round(y) + 18, 'nessie', 0).setOrigin(0.5, 1).setDepth(y);
    this.slike.set(broj, nova);
    return nova;
  }

  /** Mjehurići su svima isti; tek kad izroni, vidi se tko je to. */
  private kadar(pojava: Pojava): number {
    const { vrsta, izroni, do: kraj, snimljena, broj } = pojava;
    const { vrijeme } = this.jezero;
    if (vrijeme < izroni) return 0;
    if (vrsta === 'nessie') return vrijeme < izroni + 0.12 || vrijeme > kraj - 0.12 ? 1 : snimljena ? 3 : 2;
    this.slike.get(broj)!.setTexture('mamac');
    return MAMCI.indexOf(vrsta);
  }

  private nacrtajTrazilo(): void {
    const { trazilo: { x: tx, y: ty }, punjenje } = this.jezero;
    const { pola } = JEZERO;
    const [x, y] = [Math.round(tx), Math.round(ty)];
    const [lijevo, vrh, sirina, visina] = [x - pola.x, y - pola.y, pola.x * 2, pola.y * 2];
    const g = this.trazilo.clear();
    for (const [pomak, nijansa] of [[1, OSNOVNE.obrub], [0, punjenje ? '#ffb3a0' : '#ffffff']] as const) {
      g.fillStyle(boja(nijansa));
      for (const [kx, sx] of [[lijevo, 1], [lijevo + sirina, -1]] as const) {
        for (const [ky, sy] of [[vrh, 1], [vrh + visina, -1]] as const) {
          g.fillRect(sx > 0 ? kx + pomak : kx - 9 + pomak, sy > 0 ? ky + pomak : ky - 2 + pomak, 9, 2);
          g.fillRect(sx > 0 ? kx + pomak : kx - 2 + pomak, sy > 0 ? ky + pomak : ky - 9 + pomak, 2, 9);
        }
      }
      g.fillRect(x - 3 + pomak, y + pomak, 7, 1).fillRect(x + pomak, y - 3 + pomak, 1, 7);
    }
    if (!punjenje) return;
    // Koliko još do iduće slike
    const dio = 1 - punjenje / this.podaci.punjenje;
    g.fillStyle(boja(OSNOVNE.obrub)).fillRect(lijevo, vrh + visina + 3, sirina, 4);
    g.fillStyle(boja(OSNOVNE.zlatna)).fillRect(lijevo + 1, vrh + visina + 4, Math.round((sirina - 2) * dio), 2);
  }

  private osvjeziNatpise(): void {
    this.natpisVrijeme.setText(this.jos(Math.max(0, this.podaci.trajanje - this.jezero.vrijeme)));
    this.natpisSlike.setText(popuni(this.podaci.natpisi.slike, { broj: this.jezero.slika }));
    this.natpisSlike.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisSlike.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisSlike]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }
}
