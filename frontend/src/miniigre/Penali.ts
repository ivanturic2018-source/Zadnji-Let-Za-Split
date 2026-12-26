import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { GOL_NA_EKRANU as G } from '../grafika/manchester';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { Kisa } from '../sucelje/Kisa';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { Penali as Pravila, type Ishod } from '../sustavi/penali';
import { ocjenaPoBroju } from '../sustavi/pravila';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const LOPTA = { x: 160, y: 163 };
const DORIS = { x: 160, y: 114 };
const DORIS_KADAR = { stoji: 0, nagnuta: 1, skok: 2, slavi: 3 };
/** Koliko lopta leti i koliko se nakon toga vidi ishod, u sekundama. */
const LET = 0.42;
const ISHOD = 1.15;

/** Pet udaraca protiv bake Doris: prvi pritisak bira smjer, a drugi visinu. */
export class Penali extends MiniIgra<'penali'> {
  private pravila!: Pravila;
  private doris!: Phaser.GameObjects.Sprite;
  private mate!: Phaser.GameObjects.Sprite;
  private lopta!: Phaser.GameObjects.Sprite;
  private strelica!: Phaser.GameObjects.Graphics;
  private kisa!: Kisa;
  private leti = 0;
  private drzao = false;
  private sekunde = 0;
  private natpisUdarac!: Phaser.GameObjects.BitmapText;
  private natpisGolovi!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('penali');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.leti = 0;
    this.sekunde = 0;
    this.drzao = false;
    this.add.image(0, 0, 'stadion').setOrigin(0);
    this.doris = this.add.sprite(DORIS.x, DORIS.y, 'doris-gol', 0).setOrigin(0.5, 1).setDepth(10);
    this.strelica = this.add.graphics().setDepth(30);
    this.lopta = this.add.sprite(LOPTA.x, LOPTA.y, 'lopta', 0).setDepth(31);
    this.mate = this.add.sprite(134, 176, 'mate').setOrigin(0.5, 1).setDepth(32).play('mate-stoji');
    this.add.sprite(108, 177, 'jozo', 0).setOrigin(0.5, 1).setDepth(32);
    this.kisa = new Kisa(this, 150, 150);
    this.add.rectangle(0, 0, SIRINA, 180, SVJETLO.kisa, 0.04).setOrigin(0).setDepth(149);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisUdarac = natpis(8);
    this.natpisGolovi = natpis(0);
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    this.sekunde += dt;
    this.kisa.osvjezi(dt);
    const prst = this.input.activePointer.isDown;
    const dodir = prst && !this.drzao;
    this.drzao = prst;
    if (!this.traje) return;
    const pritisak = this.kontrole.radnja() || dodir;
    if (this.pravila.faza === 'leti') this.pratiLoptu(dt);
    else {
      const prije = this.pravila.faza;
      if (this.pravila.osvjezi(dt)) sviraj('zvizdaljka');
      else if (pritisak) this.pravila.odaberi();
      if (prije !== this.pravila.faza) this.promijeniFazu();
      if (!this.letiLopta()) this.pokaziDoris();
    }
    this.nacrtajStrelicu();
    this.osvjeziNatpise();
  }

  private letiLopta(): boolean {
    return this.pravila.faza === 'leti';
  }

  private promijeniFazu(): void {
    if (this.pravila.faza === 'visina') {
      sviraj('pogodak', 0.8);
      return;
    }
    // Zalet je kratak, da lopta krene čim je odabrana visina.
    this.mate.play('mate-trci');
    this.tweens.add({ targets: this.mate, x: 150, duration: 110, onComplete: () => this.mate.play('mate-stoji') });
    sviraj('udarac');
    this.lopta.play('lopta-leti');
    this.leti = 0;
    this.baciDoris(this.pravila.ishodi.at(-1)!);
  }

  /** Dok čeka, Doris malo cupka, a prije skoka se nagne na svoju stranu. */
  private pokaziDoris(): void {
    const { nagib } = this.pravila;
    this.doris
      .setFrame(nagib ? DORIS_KADAR.nagnuta : DORIS_KADAR.stoji)
      .setFlipX(nagib < 0)
      .setPosition(DORIS.x + nagib * 3, DORIS.y - (Math.floor(this.sekunde * 3) % 2));
  }

  private baciDoris(ishod: Ishod): void {
    const { nagib, cilj } = this.pravila;
    const { x, y } = this.naEkranu(cilj);
    const smjer = nagib || 1;
    this.doris.setFrame(DORIS_KADAR.skok).setFlipX(smjer < 0);
    // Kad obrani, rukavica završi točno na lopti.
    const doX = ishod === 'obrana' ? x - smjer * 26 : DORIS.x + smjer * 40;
    const doY = ishod === 'obrana' ? y + 27 : DORIS.y - 10;
    this.tweens.add({ targets: this.doris, x: Math.round(doX), y: Math.round(Math.min(doY, DORIS.y + 2)), duration: LET * 1000, ease: 'Quad.easeOut' });
  }

  private pratiLoptu(dt: number): void {
    const prije = this.leti;
    this.leti += dt;
    const dio = Math.min(1, this.leti / LET);
    const { x, y } = this.naEkranu(this.pravila.cilj);
    // Nakon toga je pomiče samo pad na travu.
    if (prije < LET) this.lopta.setPosition(Phaser.Math.Linear(LOPTA.x, x, dio), Phaser.Math.Linear(LOPTA.y, y, dio) - Math.sin(dio * Math.PI) * 9).setScale(1 - dio * 0.3);
    if (prije < LET && this.leti >= LET) this.javi(this.pravila.ishodi.at(-1)!);
    if (this.leti < LET + ISHOD) return;
    if (this.pravila.gotovo) {
      this.zavrsi(ocjenaPoBroju(this.pravila.golova, this.podaci.golova));
      return;
    }
    this.pravila.namjestiIduci();
    this.lopta.setPosition(LOPTA.x, LOPTA.y).setScale(1).setAlpha(1).stop().setFrame(0);
    this.mate.setX(134).play('mate-stoji');
    this.kontrole.radnja();
    sviraj('zvizdaljka');
  }

  private javi(ishod: Ishod): void {
    const gol = ishod === 'gol';
    sviraj(gol ? 'uspjeh' : 'promasaj');
    this.lopta.stop();
    if (gol) {
      this.mate.play('mate-slavi');
      // Mreža se zanjiše, a lopta padne na travu.
      this.tweens.add({ targets: this.lopta, y: G.crta - 4, duration: 420, ease: 'Bounce.easeOut' });
    } else if (ishod === 'obrana') {
      this.tweens.add({ targets: this.lopta, y: G.crta + 4, delay: 380, duration: 300, ease: 'Bounce.easeOut' });
      this.time.delayedCall(420, () => {
        if (this.pravila.faza === 'leti') this.doris.setFrame(DORIS_KADAR.slavi).setFlipX(false).setPosition(DORIS.x, DORIS.y);
      });
    }
    // Promašena lopta ode u noć i pod kišobrane.
    if (ishod === 'precka' || ishod === 'pored') this.tweens.add({ targets: this.lopta, scale: 0.35, alpha: 0, y: '-=10', duration: 260 });
    const natpis = napisi(this, SIRINA / 2, 134, this.podaci.natpisi[ishod], gol ? OSNOVNE.zlatna : OSNOVNE.krema)
      .setOrigin(0.5, 1).setScale(2).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: 126, alpha: { from: 1, to: 0 }, delay: 500, duration: 550, onComplete: () => natpis.destroy() });
  }

  /** Iz mjera gola u piksele. */
  private naEkranu({ x, y }: { x: number; y: number }): { x: number; y: number } {
    const pola = (G.desno - G.lijevo) / 2;
    return { x: (G.lijevo + G.desno) / 2 + x * pola, y: G.crta - 2 - y * (G.crta - G.precka) };
  }

  /** Točkice od lopte do mjesta na koje strelica pokazuje. */
  private nacrtajStrelicu(): void {
    const g = this.strelica.clear();
    if (this.pravila.faza === 'leti') return;
    const cilj = this.naEkranu(this.pravila.strelica);
    const nijansa = this.pravila.faza === 'smjer' ? '#ffffff' : OSNOVNE.zlatna;
    for (let i = 2; i <= 11; i++) {
      const [x, y] = [Phaser.Math.Linear(LOPTA.x, cilj.x, i / 12), Phaser.Math.Linear(LOPTA.y, cilj.y, i / 12)].map(Math.round) as [number, number];
      g.fillStyle(boja(OSNOVNE.obrub)).fillRect(x - 1, y - 1, 4, 4).fillStyle(boja(nijansa)).fillRect(x, y, 2, 2);
    }
    const [x, y] = [Math.round(cilj.x), Math.round(cilj.y)];
    for (const [debljina, b] of [[1, OSNOVNE.obrub], [0, nijansa]] as const) {
      g.fillStyle(boja(b));
      g.fillRect(x - 7 - debljina, y - debljina, 5 + debljina * 2, 1 + debljina * 2).fillRect(x + 3 - debljina, y - debljina, 5 + debljina * 2, 1 + debljina * 2);
      g.fillRect(x - debljina, y - 7 - debljina, 1 + debljina * 2, 5 + debljina * 2).fillRect(x - debljina, y + 3 - debljina, 1 + debljina * 2, 5 + debljina * 2);
    }
  }

  private osvjeziNatpise(): void {
    const { natpisi, udaraca } = this.podaci;
    this.natpisUdarac.setText(popuni(natpisi.udarac, { broj: Math.min(udaraca, this.pravila.udarac + 1), udaraca }));
    this.natpisGolovi.setText(popuni(natpisi.golovi, { broj: this.pravila.golova }));
    this.natpisGolovi.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisGolovi.width;
    const g = this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisUdarac, this.natpisGolovi]) g.fillRect(x - 4, 18, width + 8, 12);
    // Pet lampica: zelena je gol, crvena nije
    const vidljivi = this.pravila.faza === 'leti' && this.leti < LET ? this.pravila.ishodi.slice(0, -1) : this.pravila.ishodi;
    for (let i = 0; i < udaraca; i++) {
      const ishod = vidljivi[i];
      g.fillStyle(boja(OSNOVNE.obrub)).fillRect(131 + i * 12, 20, 9, 8).fillStyle(boja(ishod === undefined ? '#58647f' : ishod === 'gol' ? '#5fe08a' : '#ff5a4f')).fillRect(132 + i * 12, 21, 7, 6);
    }
  }
}
