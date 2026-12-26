import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { PokretneTrake as Pravila, POLJE, POMACI, type Dogadaj } from '../sustavi/pokretneTrake';
import { igra } from '../sustavi/stanje';
import { kulenKadar } from '../sustavi/zavrsetak';
import { dodajKorake, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Labirint stoji ispod trake sa stanjem i natpisa. */
const VRH = 20;
const KUTOVI = { desno: 0, dolje: 90, lijevo: 180, gore: 270 };
/** Prst mora biti barem ovoliko daleko od Mate da ga povuče. */
const MRTVO = 8;

/** Labirint traka ispod aerodroma: kulen putuje prema Sydneyu, a Mate protiv svega. */
export class PokretneTrake extends MiniIgra<'trake'> {
  private pravila!: Pravila;
  private trake: Phaser.GameObjects.Sprite[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private strelica!: Phaser.GameObjects.Graphics;
  private podloge!: Phaser.GameObjects.Graphics;
  private natpis!: Phaser.GameObjects.BitmapText;
  private uzbuna!: Phaser.GameObjects.Rectangle;
  /** Jozo ide točno Matinim tragom. */
  private trag: { x: number; y: number }[] = [];
  private pomakTrake = 0;

  constructor() {
    super('trake');
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.trag = [];
    this.pomakTrake = 0;
    const { stupaca, redaka } = this.podaci;
    const sirina = stupaca * POLJE;
    this.cameras.main.setBounds(0, 0, sirina, 180);
    this.add.tileSprite(0, VRH, sirina, redaka * POLJE, 'pod-traka').setOrigin(0);
    this.trake = [];
    const staviTraku = (s: number, r: number, kut: number) =>
      this.add.sprite((s + 0.5) * POLJE, VRH + (r + 0.5) * POLJE, 'traka-gore', 0).setAngle(kut);
    this.pravila.trake.forEach((stupac, s) => stupac.forEach((smjer, r) => {
      if (smjer) this.trake.push(staviTraku(s, r, KUTOVI[smjer]).setData('kut', KUTOVI[smjer]));
    }));
    // Traka za Sydney ide uvijek na istu stranu.
    for (let r = 0; r < redaka; r++) this.trake.push(staviTraku(stupaca - 1, r, KUTOVI.gore).setTint(0xffb0a0).setData('sydney', true));
    this.nacrtajPregrade();
    this.add.image(sirina - POLJE / 2, VRH - 6, 'otvor-sydney').setOrigin(0.5, 0).setDepth(6);

    this.kulen = this.add.image(0, 0, 'prvak', kulenKadar(igra.sada.kulen)).setDepth(8);
    this.jozo = this.add.sprite(0, 0, 'jozo').setOrigin(0.5, 1).setDepth(9).play('jozo-trci');
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).setDepth(10).play('mate-stoji');
    dodajKorake(this.mate);

    this.uzbuna = this.add.rectangle(0, VRH, SIRINA, redaka * POLJE, boja('#ff9a3c')).setOrigin(0).setScrollFactor(0).setDepth(20).setAlpha(0);
    this.strelica = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    this.podloge = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    this.natpis = napisi(this, 8, 17, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    // Trake se vrte i dok se čitaju upute, samo bez Mate.
    this.pomakTrake += dt * this.podaci.traka;
    const kadar = Math.floor(this.pomakTrake / 4) % 4;
    for (const traka of this.trake) traka.setFrame(kadar);
    if (!this.traje) return;

    const smjer = this.smjer();
    const hoda = Boolean(smjer.x || smjer.y);
    this.mate.play(hoda ? 'mate-trci' : 'mate-stoji', true);
    if (smjer.x) this.mate.setFlipX(smjer.x < 0);
    for (const dogadaj of this.pravila.osvjezi(dt, smjer)) this.javi(dogadaj);
    this.postavi();
    if (!this.pravila.gotovo) return;
    this.uzbuna.setAlpha(0);
    this.jozo.play('jozo-trci').stop();
    this.zavrsi(this.pravila.ocjena);
  }

  /** Tipke, gumbi ili prst (i miš) prema kojem Mate trči. */
  private smjer(): { x: number; y: number } {
    const { smjer: x, smjerOkomito: y } = this.kontrole;
    const { activePointer: prst } = this.input;
    if (x || y || !prst.isDown) return { x, y };
    const dx = prst.x + this.cameras.main.scrollX - this.mate.x;
    const dy = prst.y - (this.mate.y - 8);
    return { x: Math.abs(dx) < MRTVO ? 0 : Math.sign(dx), y: Math.abs(dy) < MRTVO ? 0 : Math.sign(dy) };
  }

  private javi(dogadaj: Dogadaj): void {
    const { natpisi } = this.podaci;
    if (dogadaj === 'najava') {
      sviraj('zvono');
      this.iskoci(natpisi.okret, '#ffd23f');
    } else if (dogadaj === 'okret') {
      sviraj('skljoc');
      for (const traka of this.trake) if (!traka.getData('sydney')) traka.setAngle(traka.getData('kut') + (this.pravila.okrenuto === 1 ? 0 : 180));
    } else {
      sviraj(dogadaj === 'uhvacen' ? 'pogodak' : 'avion');
      this.iskoci(natpisi[dogadaj], dogadaj === 'uhvacen' ? OSNOVNE.zlatna : '#ffb3a0');
    }
  }

  private iskoci(tekst: string, hex: string): void {
    const znak = napisi(this, SIRINA / 2, 60, tekst, hex).setOrigin(0.5, 1).setScrollFactor(0).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: 50, alpha: { from: 1, to: 0 }, delay: 700, duration: 500, onComplete: () => znak.destroy() });
  }

  /* ---------- Crtanje ---------- */

  private postavi(): void {
    const { mate, kulen, uhvacen } = this.pravila;
    this.mate.setPosition(Math.round(mate.x), Math.round(mate.y) + VRH + 9);
    const zadnje = this.trag[this.trag.length - 1];
    if (!zadnje || Math.hypot(zadnje.x - mate.x, zadnje.y - mate.y) > 1.5) this.trag.push({ ...mate });
    if (this.trag.length > 14) this.trag.shift();
    const iza = this.trag[0]!;
    this.jozo.setPosition(Math.round(iza.x) - (this.trag.length < 6 ? 10 : 0), Math.round(iza.y) + VRH + 9).setFlipX(iza.x > mate.x);
    if (uhvacen) this.kulen.setPosition(this.mate.x, this.mate.y - 30);
    else this.kulen.setPosition(Math.round(kulen.x), Math.round(kulen.y) + VRH).setVisible(!this.pravila.gotovo);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, this.podaci.stupaca * POLJE - SIRINA);

    // Prije okreta svjetla trepere, da se vidi i bez zvuka.
    const uskoro = this.traje && this.pravila.doOkreta <= this.podaci.najava;
    this.uzbuna.setAlpha(uskoro && Math.floor(this.pravila.doOkreta * 6) % 2 ? 0.16 : 0);
    this.osvjeziNatpise();
  }

  private osvjeziNatpise(): void {
    const { vrijeme, kulen } = this.pravila;
    const { trajanje } = this.podaci;
    this.natpis.setText(this.jos(trajanje - vrijeme));
    const g = this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.88);
    g.fillRect(4, 18, this.natpis.width + 8, 12);
    // Kulenov put do otvora
    const desno = SIRINA - (igraSeDodirom() ? 44 : 8);
    const [od, duljina] = [desno - 80, 74];
    g.fillRect(od - 8, 18, duljina + 14, 12).fillStyle(boja('#58647f')).fillRect(od, 24, duljina, 1);
    g.fillStyle(boja('#d02f35')).fillRect(od + duljina, 20, 3, 8);
    g.fillStyle(boja('#dc5642')).fillRect(od + Math.round((duljina - 7) * Math.min(1, vrijeme / trajanje)), 22, 7, 5);

    // Dok se kulen ne vidi, strelica na rubu pokazuje na kojoj je visini.
    const strelica = this.strelica.clear();
    const x = kulen.x - this.cameras.main.scrollX;
    if (x < SIRINA + 6) return;
    const y = Math.round(kulen.y) + VRH;
    strelica.fillStyle(boja(OSNOVNE.obrub)).fillTriangle(305, y - 8, 305, y + 8, 318, y).fillStyle(boja('#ffd23f')).fillTriangle(307, y - 5, 307, y + 5, 315, y);
  }

  /** Metalne pregrade među poljima; gdje ih nema, može se proći. */
  private nacrtajPregrade(): void {
    const { stupaca, redaka } = this.podaci;
    const pregrada = (x: number, y: number, w: number, h: number) => {
      this.add.rectangle(x, y + 2, w, h, 0x2a1a38, 0.35).setOrigin(0).setDepth(4);
      this.add.rectangle(x, y, w, h, 0x2a1a38).setOrigin(0).setDepth(5);
      this.add.rectangle(x + 1, y + 1, w - 2, h - 2, 0xc3cede).setOrigin(0).setDepth(5);
      this.add.rectangle(x + 1, y + 1, w > h ? w - 2 : 1, w > h ? 1 : h - 2, 0xffffff).setOrigin(0).setDepth(5);
    };
    for (let s = 0; s < stupaca; s++) for (let r = 0; r < redaka; r++) {
      if (s + 1 < stupaca && !this.pravila.slobodno(s, r, 'desno')) pregrada((s + POMACI.desno[0]) * POLJE - 2, VRH + r * POLJE - 2, 4, POLJE + 4);
      if (r + 1 < redaka && !this.pravila.slobodno(s, r, 'dolje')) pregrada(s * POLJE - 2, VRH + (r + 1) * POLJE - 2, POLJE + 4, 4);
    }
    pregrada(0, VRH - 3, stupaca * POLJE, 5);
    pregrada(0, VRH + redaka * POLJE - 4, stupaca * POLJE, 5);
    pregrada(-1, VRH, 4, redaka * POLJE);
    pregrada(stupaca * POLJE - 3, VRH, 4, redaka * POLJE);
  }
}
