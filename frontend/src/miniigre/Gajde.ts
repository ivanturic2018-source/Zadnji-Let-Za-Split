import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { Mrak } from '../sucelje/Mrak';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { DIJELOVA, Podzemlje, POLJE, type Dogadaj, type Tocka } from '../sustavi/podzemlje';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Labirint počinje ispod trake sa stanjem. */
const VRH = 15;
/** Prst ovoliko blizu Mati više ga ne vuče. */
const MRTVO = 7;
/** Svakih koliko sekundi se začuje dio koji nedostaje, i koliko se vidi nota. */
const ZOV = { svakih: 3.2, traje: 1.1 };

/** Labirint ispod staroga grada: vidi se samo dokle dopire svijeća, i što su lampe već osvijetlile. */
export class Gajde extends MiniIgra<'gajde'> {
  private pravila!: Podzemlje;
  private mrak!: Mrak;
  private mate!: Phaser.GameObjects.Sprite;
  private dijelovi: Phaser.GameObjects.Image[] = [];
  private lampe: Phaser.GameObjects.Image[] = [];
  private izlaz!: Phaser.GameObjects.Image;
  private oznake!: Phaser.GameObjects.Graphics;
  private uputaLampe!: Phaser.GameObjects.BitmapText;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private zovNa = 0;
  private titraj = 0;

  constructor() {
    super('gajde');
  }

  protected pripremi(): void {
    this.pravila = new Podzemlje(this.podaci);
    this.zovNa = 1.2;
    this.titraj = 0;
    const { sirina, visina } = this.pravila;
    this.cameras.main.setBounds(0, 0, sirina * POLJE, visina * POLJE + VRH);
    const rnd = new Phaser.Math.RandomDataGenerator(['podzemlje']);
    for (let y = 0; y < visina; y++) for (let x = 0; x < sirina; x++) {
      const zid = this.pravila.jeZid(x, y);
      // Zid koji ispod sebe ima prolaz pokaže i lice, pa hodnik dobije visinu.
      const kadar = zid ? Number(!this.pravila.jeZid(x, y + 1) && y + 1 < visina) : rnd.frac() < 0.08 ? 1 : rnd.frac() < 0.2 ? 2 : 0;
      this.add.image(x * POLJE, y * POLJE + VRH, zid ? 'zid-podzemlje' : 'pod-podzemlje', kadar).setOrigin(0);
    }
    const naMapu = (t: Tocka, slika: string, kadar?: number) => this.add.image(t.x, t.y + VRH, slika, kadar);
    this.izlaz = naMapu(this.pravila.izlaz, 'izlaz-podzemlje');
    this.dijelovi = this.pravila.dijelovi.map((dio, i) => naMapu(dio, 'gajde-dio', i));
    this.lampe = this.pravila.lampe.map((lampa) => naMapu(lampa, 'lampa-gore', 0).setDepth(2));
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setDepth(3).play('mate-stoji');
    dodajKorake(this.mate);
    this.mrak = new Mrak(this, DUBINA.oznake - 20, 0.985);
    this.oznake = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    const natpis = (x: number, y: number) => napisi(this, x, y, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8, 17);
    this.natpisBroj = natpis(0, 17);
    this.uputaLampe = natpis(0, 0).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    this.titraj += dt;
    if (this.traje) {
      if (this.kontrole.radnja() && this.pravila.upali()) sviraj('uspjeh', 1.5);
      const smjer = this.smjer();
      const hoda = Boolean(smjer.x || smjer.y);
      this.mate.play(hoda ? 'mate-hoda' : 'mate-stoji', true);
      if (smjer.x) this.mate.setFlipX(smjer.x < 0);
      for (const dogadaj of this.pravila.osvjezi(dt, smjer)) this.javi(dogadaj);
      if (this.pravila.vrijeme >= this.zovNa + ZOV.traje) this.zovNa = this.pravila.vrijeme + ZOV.svakih;
    }
    this.postavi();
    if (this.traje && this.pravila.gotovo) this.zavrsi(this.pravila.ocjena);
  }

  /** Tipke, gumbi ili prst (i miš) prema kojem Mate hoda. */
  private smjer(): Tocka {
    const { smjer: x, smjerOkomito: y } = this.kontrole;
    const { activePointer: prst } = this.input;
    if (x || y || !prst.isDown) return { x, y };
    const { scrollX, scrollY } = this.cameras.main;
    const [dx, dy] = [prst.x + scrollX - this.mate.x, prst.y + scrollY - (this.mate.y - 8)];
    return { x: Math.abs(dx) < MRTVO ? 0 : Math.sign(dx), y: Math.abs(dy) < MRTVO ? 0 : Math.sign(dy) };
  }

  private javi(dogadaj: Dogadaj): void {
    const { natpisi } = this.podaci;
    if (dogadaj === 'dio' || dogadaj === 'svi') {
      sviraj('pogodak');
      const i = this.pravila.dijelovi.findIndex(({ uzet }, k) => uzet && this.dijelovi[k]!.visible);
      this.dijelovi[i]?.setVisible(false);
      this.iskoci(natpisi.dio[i] ?? '', OSNOVNE.zlatna);
      if (dogadaj === 'svi') this.time.delayedCall(700, () => this.iskoci(natpisi.svi, OSNOVNE.krema));
      this.zovNa = this.pravila.vrijeme + 0.8;
    } else if (dogadaj === 'propuh') {
      sviraj('korak', 0.4);
      this.iskoci(natpisi.propuh, '#bcd3f5');
    } else if (dogadaj === 'zakljucano') {
      sviraj('promasaj');
      this.iskoci(popuni(natpisi.zakljucano, { broj: DIJELOVA - this.pravila.ima }), '#ffb3a0');
    } else if (dogadaj === 'izlaz') {
      this.iskoci(natpisi.izlaz, OSNOVNE.zlatna);
    }
  }

  private iskoci(tekst: string, hex: string): void {
    const { scrollX, scrollY } = this.cameras.main;
    const y = Math.max(46, this.mate.y - scrollY - 24);
    const znak = napisi(this, this.mate.x - scrollX, y, tekst, hex).setOrigin(0.5, 1).setScrollFactor(0).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    znak.x = Math.round(Phaser.Math.Clamp(znak.x, znak.width / 2 + 4, SIRINA - znak.width / 2 - 4));
    this.tweens.add({ targets: znak, y: y - 12, alpha: { from: 1, to: 0 }, delay: 450, duration: 550, onComplete: () => znak.destroy() });
  }

  /* ---------- Crtanje ---------- */

  private postavi(): void {
    const { mate, svjetlo, izlaz } = this.pravila;
    const kamera = this.cameras.main;
    this.mate.setPosition(Math.round(mate.x), Math.round(mate.y) + VRH + 6);
    kamera.setScroll(
      Phaser.Math.Clamp(Math.round(mate.x) - SIRINA / 2, 0, this.pravila.sirina * POLJE - SIRINA),
      Phaser.Math.Clamp(Math.round(mate.y) + VRH - 97, 0, this.pravila.visina * POLJE + VRH - VISINA),
    );
    const naEkranu = (t: Tocka) => ({ x: t.x - kamera.scrollX, y: t.y + VRH - kamera.scrollY });
    // Plamen nikad nije posve miran.
    const plamen = svjetlo + Math.sin(this.titraj * 9) * 1.2 + Math.sin(this.titraj * 23) * 0.8;
    this.mrak.osvjezi([
      { ...naEkranu(mate), polumjer: plamen },
      ...this.pravila.lampe.filter(({ gori }) => gori).map((lampa) => ({ ...naEkranu({ x: lampa.x, y: lampa.y + 8 }), polumjer: this.podaci.lampa })),
      ...(this.pravila.ima === DIJELOVA ? [{ ...naEkranu(izlaz), polumjer: 26 }] : []),
    ]);
    this.pravila.lampe.forEach(({ gori }, i) => this.lampe[i]!.setFrame(Number(gori)));
    this.izlaz.setTint(this.pravila.ima === DIJELOVA ? 0xffffff : 0x9a90b0);

    const lampa = this.traje ? this.pravila.lampaUzMatu : undefined;
    this.uputaLampe.setVisible(Boolean(lampa));
    if (lampa) {
      const { x, y } = naEkranu(lampa);
      this.uputaLampe.setText(this.podaci.natpisi.lampa).setPosition(Math.round(x), Math.max(44, y - 8));
    }
    this.nacrtajOznake(naEkranu(this.pravila.cilj), naEkranu(mate), svjetlo);
  }

  /** Natpisi i nota na rubu svjetla, u smjeru najbližeg dijela koji nedostaje. */
  private nacrtajOznake(cilj: Tocka, mate: Tocka, svjetlo: number): void {
    this.natpisVrijeme.setText(this.jos(this.podaci.trajanje - this.pravila.vrijeme));
    this.natpisBroj.setText(popuni(this.podaci.natpisi.dijelovi, { broj: this.pravila.ima, ukupno: DIJELOVA }));
    this.natpisBroj.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisBroj.width;
    const g = this.oznake.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.88);
    for (const { x, width } of [this.natpisVrijeme, this.natpisBroj]) g.fillRect(x - 4, 18, width + 8, 12);

    const od = this.pravila.vrijeme - this.zovNa;
    const daleko = Math.hypot(cilj.x - mate.x, cilj.y - mate.y);
    if (!this.traje || od < 0 || od > ZOV.traje || daleko < svjetlo * 0.7) return;
    const r = Math.min(svjetlo * 0.72 + od * 8, daleko);
    const x = Math.round(mate.x + ((cilj.x - mate.x) / daleko) * r);
    const y = Math.round(mate.y + ((cilj.y - mate.y) / daleko) * r + Math.sin(od * 12) * 2);
    const zadnja = this.pravila.ima === DIJELOVA;
    for (const [pomak, hex] of [[1, OSNOVNE.obrub], [0, zadnja ? '#cfe0ff' : OSNOVNE.zlatna]] as const) {
      g.fillStyle(boja(hex), od > ZOV.traje * 0.75 ? 0.5 : 1).fillRect(x - 3 + pomak, y + 1 + pomak, 4, 3).fillRect(x + pomak, y - 6 + pomak, 1, 8).fillRect(x + 1 + pomak, y - 6 + pomak, 3, 2);
    }
  }
}
