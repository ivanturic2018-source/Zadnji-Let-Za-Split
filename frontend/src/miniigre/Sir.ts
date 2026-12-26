import Phaser from 'phaser';
import { tloPadine } from '../grafika/coopersHill';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { BRIJEG, Nizbrdo, type Radnja, type Zapreka } from '../sustavi/nizbrdo';
import { ocjenaPoUdarcima } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { dobaDana } from '../sustavi/vrijeme';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const SLIKE = { krticnjak: 'krticnjak', bala: 'bala-inje', ograda: 'ograda-sir' } as const;
const JOZO_X = 44;
/** Pritisak malo prije doskoka još vrijedi, da igra ne kažnjava žurbu. */
const PAMTI = 0.13;
/** Koliko dugo se vidi kotrljanje nakon pada. */
const PAD = 0.55;

/** Trk nizbrdo: skok preko krtičnjaka i bala, kolut ispod ograde, a sir uvijek ispred. */
export class Sir extends MiniIgra<'sir'> {
  private pravila!: Nizbrdo;
  private daleko!: Phaser.GameObjects.TileSprite;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private sir!: Phaser.GameObjects.Sprite;
  private busenje: { slika: Phaser.GameObjects.Image; x: number; ispod: number }[] = [];
  private slike = new Map<number, Phaser.GameObjects.Sprite>();
  private zeli?: { radnja: Radnja; vrijedi: number };
  private pada = 0;
  private sekunde = 0;
  private drzao = false;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisPadovi!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('sir');
  }

  protected pripremi(): void {
    this.pravila = new Nizbrdo(this.podaci);
    this.slike = new Map();
    this.zeli = undefined;
    this.pada = 0;
    this.sekunde = 0;
    this.drzao = false;
    const doba = dobaDana(igra.sada.minute);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    this.daleko = this.add.tileSprite(0, 0, SIRINA, 180, 'sela-daleko').setOrigin(0).setTint(svjetlo);
    this.add.image(0, 0, 'padina').setOrigin(0).setTint(svjetlo);
    this.busenje = Array.from({ length: 46 }, (_, i) => ({
      slika: this.add.image(0, 0, 'busen-inje', i % 9 === 0 ? 2 : i % 2).setOrigin(0.5, 1).setTint(svjetlo),
      x: Math.random() * (SIRINA + 40) - 20,
      ispod: 8 + Math.pow(Math.random(), 0.8) * 100,
    }));
    this.jozo = this.add.sprite(JOZO_X, 0, 'jozo', 0).setOrigin(0.5, 1).setDepth(19).setTint(svjetlo);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(20).setTint(svjetlo);
    this.mate = this.add.sprite(BRIJEG.x, 0, 'mate').setOrigin(0.5, 1).setDepth(21).setTint(svjetlo).play('mate-stoji');
    dodajKorake(this.mate, () => this.pravila.radnja !== 'skok');
    this.sir = this.add.sprite(190, 0, 'kolut-sira', 0).setOrigin(0.5, 1).setDepth(18).setTint(svjetlo);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisPadovi = natpis(0);
    this.postavi(0);
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    this.sekunde += dt;
    const prst = this.input.activePointer.isDown;
    const dodir = prst && !this.drzao;
    this.drzao = prst;
    if (!this.traje) return;
    this.pada = Math.max(0, this.pada - dt);
    if (this.kontrole.radnja() || dodir) this.zeli = { radnja: 'skok', vrijedi: PAMTI };
    if (this.kontrole.okomito() > 0) this.zeli = { radnja: 'kolut', vrijedi: PAMTI };
    if (this.zeli) {
      if (this.pravila.kreni(this.zeli.radnja)) {
        sviraj('korak', this.zeli.radnja === 'skok' ? 1.7 : 0.6);
        this.zeli = undefined;
      } else if ((this.zeli.vrijedi -= dt) <= 0) this.zeli = undefined;
    }
    if (this.pravila.osvjezi(dt)) this.padni();
    this.postavi(this.pravila.brzina * dt);
    this.osvjeziNatpise();
    if (!this.pravila.gotovo) return;
    this.mate.setAlpha(1).setTexture('mate').play('mate-stoji');
    this.jozo.stop().setFrame(0);
    this.sir.stop();
    this.zavrsi(ocjenaPoUdarcima(this.pravila.padova, this.podaci.padova));
  }

  private padni(): void {
    this.pada = PAD;
    this.zeli = undefined;
    sviraj('promasaj');
    this.cameras.main.shake(130, 0.007);
    for (let i = 0; i < 8; i++) {
      const komad = this.add.rectangle(BRIJEG.x, this.mate.y - 8, 2, 2, boja(['#e6f2ea', '#7cb86a', '#8a6248'][i % 3]!)).setDepth(22);
      this.tweens.add({ targets: komad, x: komad.x + Phaser.Math.Between(-30, 24), y: komad.y + Phaser.Math.Between(-24, 12), alpha: 0, duration: 480, onComplete: () => komad.destroy() });
    }
  }

  private postavi(put: number): void {
    this.daleko.tilePositionX += put * 0.12;
    for (const b of this.busenje) {
      b.x -= put;
      if (b.x < -16) b.x += SIRINA + 32;
      b.slika.setPosition(Math.round(b.x), tloPadine(b.x) + Math.round(b.ispod));
    }
    this.postaviZapreke();

    const tlo = tloPadine(BRIJEG.x) + 3;
    const { radnja, zastita, visina, proslo } = this.pravila;
    const uKolutu = this.pada > 0 || radnja === 'kolut';
    if (uKolutu) this.mate.play('mate-kotrlja', true);
    else if (radnja === 'skok') this.mate.stop().setTexture('mate', 7);
    else this.mate.play(put ? 'mate-trci' : 'mate-stoji', true);
    this.mate.setY(tlo - Math.round(visina)).setAlpha(zastita && Math.floor(zastita * 12) % 2 ? 0.45 : 1);
    if (uKolutu) this.kulen.setVisible(false);
    else uskladiKulen(this.kulen, this.mate, igra.sada.kulen);

    // Jozo sve preleti u luku, i ne pravi od toga predstavu.
    const blizu = Math.min(40, ...this.pravila.zapreke.filter((z) => z.vrsta !== 'ograda' && this.pravila.vidi(z)).map(({ x }) => Math.abs(x - JOZO_X)));
    this.jozo.setY(tloPadine(JOZO_X) + 3 - Math.round(26 * Math.sin(((40 - blizu) / 40) * (Math.PI / 2))));
    if (put) this.jozo.play('jozo-trci', true);
    // Sir je sve dalje, i poskakuje od veselja.
    const sirX = 186 + proslo * 74 + Math.sin(this.sekunde * 1.3) * 7;
    this.sir.setPosition(Math.round(sirX), tloPadine(sirX) + 3 - Math.round(Math.abs(Math.sin(this.sekunde * 5)) * 6));
    if (put) this.sir.play('sir-kotrlja', true);
  }

  private postaviZapreke(): void {
    const postoje = new Set<number>();
    for (const z of this.pravila.zapreke) {
      postoje.add(z.broj);
      if (!this.pravila.vidi(z)) continue;
      this.slikaZa(z).setPosition(Math.round(z.x), tloPadine(z.x) + 4);
    }
    for (const [broj, slika] of this.slike) {
      if (postoje.has(broj)) continue;
      slika.destroy();
      this.slike.delete(broj);
    }
  }

  private slikaZa({ broj, vrsta, izviri }: Zapreka): Phaser.GameObjects.Sprite {
    const postoji = this.slike.get(broj);
    if (postoji) return postoji;
    const nova = this.add.sprite(0, 0, SLIKE[vrsta], vrsta === 'krticnjak' && izviri !== undefined ? 1 : 0).setOrigin(0.5, 1).setDepth(vrsta === 'ograda' ? 23 : 17).setTint(this.jozo.tintTopLeft);
    this.slike.set(broj, nova);
    if (izviri !== undefined) {
      // Krtica iskoči iz trave.
      sviraj('pogodak', 0.7);
      nova.setScale(1, 0.3);
      this.tweens.add({ targets: nova, scaleY: 1, duration: 110 });
    }
    return nova;
  }

  private osvjeziNatpise(): void {
    this.natpisVrijeme.setText(this.jos(this.pravila.preostalo));
    this.natpisPadovi.setText(popuni(this.podaci.natpisi.padovi, { broj: this.pravila.padova }));
    this.natpisPadovi.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisPadovi.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisPadovi]) this.podloge.fillRect(x - 4, 18, width + 8, 12);
  }
}
