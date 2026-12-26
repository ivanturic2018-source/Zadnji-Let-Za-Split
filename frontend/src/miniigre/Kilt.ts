import Phaser from 'phaser';
import { KADAR_KILT_DIGNUT, tloUspona, USPON } from '../grafika/edinburgh';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { Snijeg } from '../sucelje/Snijeg';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { Uspon, type Vjetar } from '../sustavi/uspon';
import { dobaDana } from '../sustavi/vrijeme';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Zastave su dovoljno guste da je uvijek barem jedna na ekranu. */
const RAZMAK_ZASTAVA = 150;
/** Koliko snijeg ide ukoso dok je mir, dok se vjetar diže i dok puše. */
const NOSI: Record<Vjetar, number> = { mir: 8, najava: 70, udar: 290 };
const KADAR_DRZI = 6;

interface Prug {
  x: number;
  y: number;
  duljina: number;
}

/** Uspon do kolodvora: zastave najave udar, a tada treba stati i držati kilt. */
export class Kilt extends MiniIgra<'kilt'> {
  private uspon!: Uspon;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private zastave: Phaser.GameObjects.Sprite[] = [];
  private snijeg!: Snijeg;
  /** Bijele pruge preko ekrana dok puše. */
  private pruge: Prug[] = [];
  private crtez!: Phaser.GameObjects.Graphics;
  private prije: Vjetar = 'mir';
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisDizanja!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('kilt');
  }

  protected pripremi(): void {
    this.uspon = new Uspon(this.podaci);
    this.prije = 'mir';
    const doba = dobaDana(igra.sada.minute);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, 'edinburgh-daleko').setOrigin(0).setScrollFactor(0.1, 0).setTint(svjetlo);
    this.add.image(0, 0, 'uspon').setOrigin(0).setTint(svjetlo);
    if (doba === 'noc' || doba === 'zalazak') this.add.image(0, 0, 'uspon-svjetla').setOrigin(0);
    this.zastave = [];
    for (let x = 86; x < USPON.pocetak + this.podaci.put; x += RAZMAK_ZASTAVA) {
      this.zastave.push(this.add.sprite(x, tloUspona(x) + 3, 'zastava', 0).setOrigin(0.1, 1).setTint(svjetlo));
    }
    this.jozo = this.add.sprite(0, 0, 'jozo', 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(9);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo).setDepth(10);
    this.mate = this.add.sprite(0, 0, 'mate-kilt', 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(11);
    this.cameras.main.setBounds(0, 0, USPON.sirina, USPON.visina);
    this.snijeg = new Snijeg(this, 150, VISINA, NOSI.mir);
    this.crtez = this.add.graphics().setScrollFactor(0).setDepth(151);
    this.pruge = Array.from({ length: 16 }, () => ({ x: Math.random() * SIRINA, y: 34 + Math.random() * 130, duljina: 18 + Math.random() * 34 }));
    this.podloge = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisDizanja = natpis(0);
    this.postavi();
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    this.snijeg.osvjezi(dt);
    if (!this.traje) return;
    const drzi = this.kontrole.drziRadnju;
    if (this.uspon.osvjezi(dt, this.kontrole.smjer, drzi)) this.digni();
    this.pusi(dt);
    this.postavi();
    this.osvjeziNatpise();
    if (!this.uspon.gotovo) return;
    this.snijeg.vjetar = NOSI.mir;
    this.crtez.clear();
    for (const zastava of this.zastave) zastava.setFrame(0);
    this.mate.setFrame(0);
    this.jozo.anims.stop();
    this.jozo.setFrame(0);
    this.zavrsi(this.uspon.stigao ? ocjenaPoUdarcima(this.uspon.dizanja, this.podaci.dizanja) : 'lose');
  }

  private digni(): void {
    sviraj('promasaj');
    this.cameras.main.shake(120, 0.005);
    const natpis = napisi(this, this.mate.x, this.mate.y - 28, this.podaci.natpisi.digao, OSNOVNE.zlatna)
      .setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: natpis, y: natpis.y - 12, alpha: { from: 1, to: 0 }, duration: 900, onComplete: () => natpis.destroy() });
  }

  /** Zastave, snijeg i pruge vjetra pokazuju isto, da se udar ne može previdjeti. */
  private pusi(dt: number): void {
    const { vjetar, zapuh, vrijeme } = this.uspon;
    if (vjetar === 'udar' && this.prije !== 'udar') sviraj('vjetar');
    this.prije = vjetar;
    this.snijeg.vjetar += (NOSI[vjetar] - this.snijeg.vjetar) * Math.min(1, dt * 9);
    const njise = Math.floor(vrijeme * 9) % 2;
    // Prvo se vidi da se zastava diže, a tek onda vijori.
    const kadar = vjetar === 'mir' ? 0 : vjetar === 'najava' && vrijeme < zapuh!.najava + 0.12 ? 1 : 2 + njise;
    for (const zastava of this.zastave) zastava.setFrame(kadar);
    this.crtez.clear();
    if (vjetar !== 'udar') return;
    this.crtez.fillStyle(0xffffff, 0.55);
    for (const pruga of this.pruge) {
      pruga.x += (420 + pruga.duljina * 4) * dt;
      if (pruga.x > SIRINA) pruga.x = -pruga.duljina - Math.random() * 60;
      this.crtez.fillRect(Math.round(pruga.x), Math.round(pruga.y), Math.round(pruga.duljina), 1);
    }
  }

  private postavi(): void {
    const { x: prijedeno, sram, drzi, brzina } = this.uspon;
    const x = Math.round(USPON.pocetak + prijedeno);
    const y = tloUspona(x) + 4;
    this.mate.setPosition(x, y);
    if (brzina) this.mate.setFlipX(brzina < 0);
    if (sram) this.mate.play('kilt-dignut', true);
    else if (Math.abs(brzina) > 6 && !drzi) this.mate.play('kilt-hoda', true);
    else {
      this.mate.anims.stop();
      this.mate.setFrame(drzi ? KADAR_DRZI : 0);
    }
    const kadar = Number(this.mate.frame.name);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (kadar >= KADAR_KILT_DIGNUT) this.kulen.y = y - 22;
    // Jozo ide za Matom, a dok puše hoda pješice iza njega kao iza zida.
    const jozoX = x - 24;
    this.jozo.setPosition(jozoX, tloUspona(jozoX) + 4);
    if (Math.abs(brzina) > 6) this.jozo.play('jozo-trci', true);
    else {
      this.jozo.anims.stop();
      this.jozo.setFrame(sram ? 1 : 0);
    }
    this.cameras.main.setScroll(
      Phaser.Math.Clamp(x - 120, 0, USPON.sirina - SIRINA),
      Phaser.Math.Clamp(y - 138, 0, USPON.visina - VISINA),
    );
  }

  private osvjeziNatpise(): void {
    this.natpisVrijeme.setText(this.jos(this.uspon.preostalo));
    this.natpisDizanja.setText(popuni(this.podaci.natpisi.dizanja, { broj: this.uspon.dizanja }));
    this.natpisDizanja.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisDizanja.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisDizanja]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
    // Koliko je još do kolodvora
    const dio = this.uspon.x / this.podaci.put;
    this.podloge.fillRect(100, 20, 104, 7).fillStyle(boja(OSNOVNE.zlatna), 1).fillRect(102, 22, Math.round(100 * dio), 3);
  }
}
