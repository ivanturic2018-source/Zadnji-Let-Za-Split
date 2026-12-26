import Phaser from 'phaser';
import { napisi, sirinaTeksta } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { PLOCA_U_IGRI } from '../grafika/llanfair';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { IME_MJESTA, SlovaNaVjetru, type Slovo } from '../sustavi/slovaNaVjetru';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const TLO = 152;
const KADAR_HVATA = 10;

/** Vjetar nosi slova s ploče, a Mate hvata baš ono koje svijetli. */
export class Ploca extends MiniIgra<'ploca'> {
  private pravila!: SlovaNaVjetru;
  private slike = new Map<number, Phaser.GameObjects.Container>();
  private naPloci: { slika: Phaser.GameObjects.BitmapText; x: number; sirina: number }[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private mjesta!: Phaser.GameObjects.Graphics;
  private trazeno!: Phaser.GameObjects.BitmapText;
  private pruge: { x: number; y: number; duljina: number }[] = [];
  private vjetar!: Phaser.GameObjects.Graphics;
  /** Dok drži ruku u zraku. */
  private hvata = 0;
  private sekunde = 0;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisSlova!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('ploca');
  }

  protected pripremi(): void {
    this.pravila = new SlovaNaVjetru(this.podaci);
    this.slike = new Map();
    this.hvata = 0;
    this.sekunde = 0;
    const doba = dobaDana(igra.sada.minute);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    for (const sloj of ['daleko', 'sredina', 'tlo']) this.add.image(0, 0, `llanfair-${sloj}`).setOrigin(0).setTint(svjetlo);
    this.add.image(0, 0, 'ploca-igra').setOrigin(0).setTint(svjetlo === 0xffffff ? svjetlo : 0xe4e2f6);
    this.mjesta = this.add.graphics();
    let x = PLOCA_U_IGRI.x;
    this.naPloci = [...IME_MJESTA].map((znak) => {
      const sirina = sirinaTeksta(znak);
      const slovo = { slika: napisi(this, x, PLOCA_U_IGRI.y - 3, znak, OSNOVNE.obrub), x, sirina };
      x += sirina + 1;
      return slovo;
    });
    // Emrys gleda odozdo; ljestve je posudio Mati.
    this.add.sprite(26, TLO, 'lik-emrys').setOrigin(0.5, 1).setTint(svjetlo).play('emrys-stoji');
    this.add.sprite(296, TLO, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo).setDepth(23);
    this.mate = this.add.sprite(160, TLO, 'mate').setOrigin(0.5, 1).setTint(svjetlo).setDepth(24).play('mate-stoji');
    dodajKorake(this.mate);
    this.vjetar = this.add.graphics().setDepth(9);
    this.pruge = Array.from({ length: 12 }, () => ({ x: Math.random() * SIRINA, y: 74 + Math.random() * 76, duljina: 14 + Math.random() * 26 }));

    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (nx: number, y = 164) => napisi(this, nx, y, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(igraSeDodirom() ? 92 : 8);
    this.natpisSlova = natpis(0);
    natpis(134, 66).setText(this.podaci.natpisi.trazi);
    this.trazeno = natpis(180, 59).setScale(2).setTint(boja(OSNOVNE.zlatna));
    this.osvjeziPlocu();
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    this.sekunde += dt;
    this.pusi(this.traje ? this.pravila.vjetar : 40, dt);
    if (!this.traje) return;
    this.hvata = Math.max(0, this.hvata - dt);
    const smjer = this.hvata ? 0 : this.kontrole.smjer;
    this.pravila.osvjezi(dt, smjer);
    if (this.kontrole.radnja()) this.uhvati();
    this.postaviMatu(smjer);
    this.postaviSlova();
    this.osvjeziPlocu();
    this.osvjeziNatpise();
    if (!this.pravila.gotovo) return;
    this.mate.play('mate-stoji');
    this.zavrsi(ocjenaPoBroju(this.pravila.popunjeno, this.podaci.slova));
  }

  private uhvati(): void {
    const ulov = this.pravila.uhvati();
    if (!ulov) return;
    this.hvata = 0.2;
    const { natpisi, kazna } = this.podaci;
    const { x } = this.mate;
    if (!ulov.slovo) {
      sviraj('korak', 1.6);
      this.iskoci(x, 116, natpisi.prazno, OSNOVNE.krema);
      return;
    }
    const slika = this.slike.get(ulov.slovo.broj);
    this.slike.delete(ulov.slovo.broj);
    if (ulov.tocno) {
      sviraj('pogodak');
      const cilj = this.naPloci[this.pravila.praznine[this.pravila.popunjeno - 1]!]!;
      // Slovo odleti na svoje mjesto i ostane tamo.
      cilj.slika.setAlpha(0);
      this.tweens.add({ targets: slika, x: cilj.x + cilj.sirina / 2, y: PLOCA_U_IGRI.y + 4, scale: 0.4, duration: 260, onComplete: () => { slika?.destroy(); cilj.slika.setAlpha(1); } });
    } else {
      sviraj('promasaj');
      this.iskoci(x, 112, popuni(natpisi.krivo, { kazna }), '#ffb3a0');
      this.tweens.add({ targets: slika, x: x - 70, y: 40, angle: -200, alpha: 0, duration: 520, onComplete: () => slika?.destroy() });
    }
  }

  private postaviMatu(smjer: number): void {
    this.mate.setX(Math.round(this.pravila.x));
    if (this.hvata) this.mate.stop().setFrame(KADAR_HVATA);
    else this.mate.play(smjer ? 'mate-trci' : 'mate-stoji', true);
    if (smjer) this.mate.setFlipX(smjer < 0);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
  }

  private postaviSlova(): void {
    const vidljiva = new Set<number>();
    const blizu = this.pravila.naDohvat;
    for (const slovo of this.pravila.slova) {
      this.slikaZa(slovo).setPosition(Math.round(slovo.x), Math.round(slovo.y)).setScale(slovo === blizu ? 1.12 : 1);
      vidljiva.add(slovo.broj);
    }
    for (const [broj, slika] of this.slike) {
      if (vidljiva.has(broj)) continue;
      slika.destroy();
      this.slike.delete(broj);
    }
  }

  private slikaZa({ broj, znak }: Slovo): Phaser.GameObjects.Container {
    const postoji = this.slike.get(broj);
    if (postoji) return postoji;
    const tekst = napisi(this, 0, 0, znak, '#c2352f').setScale(2);
    tekst.setPosition(-tekst.width / 2, -14);
    const nova = this.add.container(0, 0, [this.add.image(0, 0, 'plocica-slovo'), tekst]).setDepth(22);
    this.slike.set(broj, nova);
    return nova;
  }

  /** Prazna mjesta su siva, a ono koje se traži žmirka. */
  private osvjeziPlocu(): void {
    const { praznine, popunjeno, trazi } = this.pravila;
    const g = this.mjesta.clear();
    praznine.forEach((mjesto, i) => {
      const { slika, x, sirina } = this.naPloci[mjesto]!;
      if (i < popunjeno) {
        slika.setVisible(true).setTint(boja('#c2352f'));
        return;
      }
      const sad = i === popunjeno;
      slika.setVisible(sad).setTint(boja('#8a5232'));
      const svijetli = sad && Math.floor(this.sekunde * 4) % 2 === 0;
      g.fillStyle(boja(sad ? (svijetli ? '#ffd84a' : '#ffe9a8') : '#cfc4b6')).fillRect(x - (sad ? 1 : 0), PLOCA_U_IGRI.y - 1, sirina + (sad ? 2 : 0), 12);
      if (sad) g.fillStyle(boja('#d8342f')).fillTriangle(x + sirina / 2 - 4, PLOCA_U_IGRI.y + 23, x + sirina / 2 + 4, PLOCA_U_IGRI.y + 23, x + sirina / 2, PLOCA_U_IGRI.y + 18);
    });
    this.trazeno.setText(trazi ?? '');
  }

  private pusi(brzina: number, dt: number): void {
    const g = this.vjetar.clear().fillStyle(0xffffff, 0.35);
    for (const pruga of this.pruge) {
      pruga.x -= (brzina * 2 + pruga.duljina * 3) * dt;
      if (pruga.x < -pruga.duljina) pruga.x = SIRINA + Math.random() * 50;
      g.fillRect(Math.round(pruga.x), Math.round(pruga.y), Math.round(pruga.duljina), 1);
    }
  }

  private iskoci(x: number, y: number, tekst: string, hex: string): void {
    const znak = napisi(this, x, y, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: y - 12, alpha: { from: 1, to: 0 }, duration: 700, onComplete: () => znak.destroy() });
  }

  private osvjeziNatpise(): void {
    const { natpisi, nedostaje } = this.podaci;
    this.natpisVrijeme.setText(this.jos(this.pravila.preostalo));
    this.natpisSlova.setText(popuni(natpisi.slova, { broj: this.pravila.popunjeno, nedostaje }));
    this.natpisSlova.x = SIRINA - (igraSeDodirom() ? 70 : 8) - this.natpisSlova.width;
    const g = this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.9);
    for (const { x, width } of [this.natpisVrijeme, this.natpisSlova]) g.fillRect(x - 4, 165, width + 8, 12);
    g.fillRect(126, 64, 76, 21);
  }
}
