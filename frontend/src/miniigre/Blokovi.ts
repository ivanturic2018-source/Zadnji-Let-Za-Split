import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import stonehenge from '../podaci/stonehenge.json';
import { DUBINA } from '../sucelje/dubine';
import { Blokovi as Pravila, POMACI, UKUPNO, type Dogadaj, type Smjer } from '../sustavi/blokovi';
import { igraSeDodirom, naGumb } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import type { Ocjena, Ucinak } from '../sustavi/pravila';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { zapamti } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, glazba, sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const POLJE = 20;
const LIJEVO = 20;
const VRH = 17;
const TIPKE: Record<string, Smjer> = {
  ArrowLeft: 'lijevo', KeyA: 'lijevo', ArrowDown: 'dolje', KeyS: 'dolje', ArrowUp: 'gore', KeyW: 'gore', ArrowRight: 'desno', KeyD: 'desno',
};
const jeSmjer = (gumb: string): gumb is Smjer => Object.hasOwn(POMACI, gumb);

/** Gradilište 2500. prije Krista: tri kamena, tri mjesta i nitko drugi ne radi. */
export class Blokovi extends MiniIgra<'blokovi'> {
  protected override readonly sat = stonehenge.sat;
  private pravila!: Pravila;
  private mate!: Phaser.GameObjects.Sprite;
  private blokovi: Phaser.GameObjects.Image[] = [];
  private mjesta: Phaser.GameObjects.Image[] = [];
  /** Zadnji pritisak koji još nije iskorišten, da se kratak dodir ne izgubi usred koraka. */
  private novi?: Smjer;
  private drzan?: Smjer;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('blokovi');
  }

  protected override nagrada(ocjena: Ocjena): Ucinak {
    return this.podaci.nagrade[ocjena];
  }

  /** Na gradilištu se ništa ne upisuje među obične rezultate. */
  protected override zapisi(ocjena: Ocjena): void {
    zapamti('slozeno');
    if (ocjena === 'odlicno') zapamti('cijel');
    spremiIgru({ mjesto: this.mjesto, gotovaMiniIgra: true, stanje: igra.sada });
  }

  protected override okolnaGlazba(): void {
    glazba('pretpovijest');
  }

  protected override kamoDalje(): [string] {
    return ['Stonehenge'];
  }

  protected pripremi(): void {
    this.pravila = new Pravila(this.podaci);
    this.novi = undefined;
    this.drzan = undefined;
    const { stijene, mjesta } = this.pravila.raspored;
    this.add.image(0, 0, 'polje-blokovi').setOrigin(0);
    this.mjesta = mjesta.map((m) => this.add.image(...this.kut(m), 'mjesto-blok', 0).setOrigin(0, 1));
    for (const s of stijene) {
      const [x, y] = this.kut(s);
      this.add.image(x, y, 'stijena-polje', (s * 7) % 3 ? 0 : 1).setOrigin(0, 1).setDepth(y);
    }
    this.blokovi = this.pravila.blokovi.map(() => this.add.image(0, 0, 'blok-kamen', 0).setOrigin(0, 1));
    this.mate = this.add.sprite(0, 0, 'mate').setOrigin(0.5, 1).play('mate-stoji');
    dodajKorake(this.mate);
    this.add.image(0, 15, 'okvir-spilja').setOrigin(0).setDepth(DUBINA.oznake - 1);

    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 23, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(20);
    this.natpisBroj = natpis(0);
    this.slusaj();
    this.postavi();
  }

  private slusaj(): void {
    this.input.keyboard!.on('keydown', ({ code, repeat }: KeyboardEvent) => {
      if (TIPKE[code] && !repeat) this.novi = this.drzan = TIPKE[code];
    });
    const prestani = naGumb((gumb) => {
      if (jeSmjer(gumb)) this.novi = this.drzan = gumb;
    });
    this.events.once('shutdown', prestani);
  }

  protected odigraj(dt: number): void {
    if (!this.traje) {
      this.novi = undefined;
      return;
    }
    if (this.kontrole.radnja()) this.vrati();
    const bioPotez = Boolean(this.pravila.potez);
    const smjer = this.smjer();
    for (const dogadaj of this.pravila.osvjezi(dt, smjer)) this.javi(dogadaj);
    if (this.pravila.potez && this.pravila.potez.dio === 0) this.novi = undefined;
    else if (!bioPotez && smjer) this.novi = undefined;
    this.postavi();
    if (this.pravila.gotovo) this.zavrsi(this.pravila.ocjena);
  }

  /** Novi pritisak ima prednost, a zatim smjer koji se drži; od dva vrijedi zadnji pritisnuti. */
  private smjer(): Smjer | undefined {
    if (this.novi) return this.novi;
    const { smjer, smjerOkomito } = this.kontrole;
    const drzani: Smjer[] = [];
    if (smjer) drzani.push(smjer < 0 ? 'lijevo' : 'desno');
    if (smjerOkomito) drzani.push(smjerOkomito < 0 ? 'gore' : 'dolje');
    return drzani.find((d) => d === this.drzan) ?? drzani[0];
  }

  private vrati(): void {
    const vraceni = this.pravila.vrati();
    const { natpisi } = this.podaci;
    sviraj(vraceni.length ? 'skljoc' : 'promasaj', 1);
    this.iskoci(vraceni.length ? natpisi.natrag : natpisi.nista, OSNOVNE.krema);
    for (const i of vraceni) this.tweens.add({ targets: this.blokovi[i], alpha: { from: 0, to: 1 }, duration: 260 });
  }

  private javi(dogadaj: Dogadaj): void {
    if (dogadaj === 'gurnuo') sviraj('korak', 0.45);
    if (dogadaj === 'sjeo') {
      sviraj('pogodak', 0.8);
      this.iskoci(this.podaci.natpisi.sjeo, OSNOVNE.zlatna);
    }
  }

  private iskoci(tekst: string, hex: string): void {
    const znak = napisi(this, this.mate.x, this.mate.y - 26, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: znak.y - 12, alpha: { from: 1, to: 0 }, delay: 300, duration: 500, onComplete: () => znak.destroy() });
  }

  /* ---------- Crtanje ---------- */

  /** Donji lijevi kut polja na ekranu. */
  private kut(polje: number): [number, number] {
    const { stupaca } = this.podaci;
    return [LIJEVO + (polje % stupaca) * POLJE, VRH + (Math.floor(polje / stupaca) + 1) * POLJE];
  }

  private postavi(): void {
    const { potez, mate, blokovi, gleda, raspored, vrijeme } = this.pravila;
    // Pravila već znaju kamo se ide; slika to polako sustigne.
    const jos = potez ? 1 - Math.min(1, potez.dio) : 0;
    const [dx, dy] = [POMACI[gleda][0] * POLJE * jos, POMACI[gleda][1] * POLJE * jos];
    const [mx, my] = this.kut(mate);
    this.mate.setPosition(Math.round(mx + POLJE / 2 - dx), Math.round(my - 2 - dy)).setDepth(my - dy);
    if (gleda === 'lijevo' || gleda === 'desno') this.mate.setFlipX(gleda === 'lijevo');
    this.mate.play(potez ? 'mate-hoda' : 'mate-stoji', true);
    blokovi.forEach((b, i) => {
      const [x, y] = this.kut(b);
      const gura = potez?.blok === i;
      const sjeo = raspored.mjesta.includes(b) && !gura;
      this.blokovi[i]!.setPosition(Math.round(x - (gura ? dx : 0)), Math.round(y + 1 - (gura ? dy : 0))).setDepth(y - (gura ? dy : 0)).setFrame(sjeo ? 1 : 0);
    });
    this.mjesta.forEach((slika, i) => slika.setFrame(!blokovi.includes(raspored.mjesta[i]!) && Math.floor(vrijeme * 2.5) % 2 ? 1 : 0));

    this.natpisVrijeme.setText(this.jos(this.podaci.trajanje - vrijeme));
    this.natpisBroj.setText(popuni(this.podaci.natpisi.blokovi, { broj: this.pravila.naMjestu, ukupno: UKUPNO }));
    this.natpisBroj.x = SIRINA - (igraSeDodirom() ? 48 : 20) - this.natpisBroj.width;
    const g = this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.88);
    for (const { x, width } of [this.natpisVrijeme, this.natpisBroj]) g.fillRect(x - 4, 24, width + 8, 12);
  }
}
