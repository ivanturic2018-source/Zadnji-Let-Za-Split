import type Phaser from 'phaser';
import { sviraj } from '../sustavi/zvuk';
import { boja, Posao, type Okruzenje } from './Posao';

const DNO = 128;
const RAZMAK = 44;

interface Svijeca {
  slika: Phaser.GameObjects.Image;
  x: number;
}

/** Podzemlje: Morag pokaže redoslijed, a Mate ga mora ponoviti. Svaki krug ima svijeću više. */
export class Svijece extends Posao<'edinburgh-podzemlje'> {
  private svijece: Svijeca[] = [];
  private pokazivac!: Phaser.GameObjects.Graphics;
  private morag!: Phaser.GameObjects.Sprite;
  private red: number[] = [];
  /** Koliko je svijeća ovog kruga igrač već točno upalio. */
  private upaljeno = 0;
  private odabrana = 0;
  /** Dok Morag pokazuje, broji se na dolje; igrač čeka. */
  private pokazuje = -1;
  private stanka = 0;

  constructor(okruzenje: Okruzenje) {
    super('edinburgh-podzemlje', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 15, 'zid-svijece');
    this.morag = this.lik(26, DNO + 14, 'lik-morag').play('morag-stoji');
    this.dodajMatu(48, DNO + 14);
    this.pokazivac = this.crtez();
    const { svijeca: broj } = this.podaci;
    const prva = 186 - ((broj - 1) * RAZMAK) / 2;
    this.svijece = Array.from({ length: broj }, (_, i) => ({ x: prva + i * RAZMAK, slika: this.slika(prva + i * RAZMAK, DNO + 18, 'svijeca-red', 0).setOrigin(0.5, 1) }));
    this.odabrana = Math.floor(broj / 2);
    this.noviKrug();
    this.nacrtajPokazivac();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.stanka = Math.max(0, this.stanka - dt);
    if (this.pokazuje >= 0) this.pokazi();
    else this.igrac();
    this.nacrtajPokazivac();
  }

  private noviKrug(): void {
    const { prvi, svijeca: broj } = this.podaci;
    const duljina = prvi + this.broj;
    this.red = [];
    while (this.red.length < duljina) {
      const i = Math.floor(Math.random() * broj);
      if (i !== this.red[this.red.length - 1]) this.red.push(i);
    }
    this.pokazuje = 0;
    this.upaljeno = 0;
    this.stanka = 0.45;
  }

  /** Jedna po jedna zasja i ugasi se. */
  private pokazi(): void {
    if (this.stanka) return;
    const { pokaz } = this.podaci;
    const korak = this.pokazuje++;
    const gori = korak % 2 === 0;
    const koja = this.red[korak >> 1];
    this.ugasi();
    if (koja === undefined) {
      this.pokazuje = -1;
      return;
    }
    if (gori) this.zapali(koja);
    this.stanka = gori ? pokaz : pokaz * 0.35;
  }

  private zapali(i: number): void {
    this.svijece[i]!.slika.setFrame(1);
    // Svaka svijeća ima svoj ton, pa se redoslijed može i čuti.
    sviraj('pogodak', 0.7 + i * 0.16);
  }

  private ugasi(): void {
    for (const { slika } of this.svijece) slika.setFrame(0);
  }

  private igrac(): void {
    if (this.stanka) return;
    const n = this.svijece.length;
    for (const smjer of this.pritisnuti()) {
      if (smjer === 'lijevo') this.odabrana = (this.odabrana + n - 1) % n;
      if (smjer === 'desno') this.odabrana = (this.odabrana + 1) % n;
    }
    const { dodir } = this;
    const dodirnuta = dodir ? this.svijece.findIndex(({ x }) => Math.abs(x - dodir.x) < RAZMAK / 2) : -1;
    const uzmi = this.kontrole.radnja();
    if (dodirnuta >= 0) this.odabrana = dodirnuta;
    if (!uzmi && dodirnuta < 0) return;

    this.ugasi();
    if (this.odabrana !== this.red[this.upaljeno]) {
      this.promasi();
      this.iskoci(this.morag.x + 14, DNO - 14, this.podaci.krivo, '#ffb3a0');
      this.noviKrug();
      this.stanka = 0.8;
      return;
    }
    this.zapali(this.odabrana);
    this.upaljeno++;
    if (this.upaljeno < this.red.length) return;
    this.pogodi(this.svijece[this.odabrana]!.x, DNO - 44);
    if (this.uspio()) {
      for (const { slika } of this.svijece) slika.setFrame(1);
      this.zavrsi(true);
      return;
    }
    this.noviKrug();
    this.stanka = 0.7;
  }

  private nacrtajPokazivac(): void {
    const g = this.pokazivac.clear();
    if (this.pokazuje >= 0) return;
    const { x } = this.svijece[this.odabrana]!;
    g.fillStyle(boja('#ffd76a')).fillRect(x - 15, DNO + 20, 31, 2).fillTriangle(x - 5, DNO + 31, x + 6, DNO + 31, x, DNO + 24);
  }
}
