import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import tekstovi from '../podaci/poslovi.json';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom, naGumb, type Gumb } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import type { Kontrole } from '../sustavi/kontrole';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, sviraj } from '../sustavi/zvuk';

const { zajednicko, ...poslovi } = tekstovi;
export type ImePosla = keyof typeof poslovi;
export type Smjer = 'lijevo' | 'desno' | 'gore' | 'dolje';
export const SMJEROVI: readonly Smjer[] = ['lijevo', 'desno', 'gore', 'dolje'];

const TIPKE: Record<string, Smjer> = {
  ArrowLeft: 'lijevo', KeyA: 'lijevo', ArrowRight: 'desno', KeyD: 'desno', ArrowUp: 'gore', KeyW: 'gore', ArrowDown: 'dolje', KeyS: 'dolje',
};

export interface Okruzenje {
  scena: Phaser.Scene;
  kontrole: Kontrole;
  lakse: boolean;
  /** Boja svjetla u mjestu, da se likovi slažu s pozadinom. */
  svjetlo: number;
}

export function podaciPosla<I extends ImePosla>(ime: I, lakse: boolean): (typeof poslovi)[I] {
  return { ...poslovi[ime], ...(lakse && poslovi[ime].lakse) };
}

export const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/**
 * Sitan posao: igra od najviše 15 sekundi koja se odigra usred mjesta, iznad njegove slike.
 * Sve stoji u jednom sloju prikvačenom za ekran, a pauza radi sama jer scena ostaje ista.
 */
export abstract class Posao<I extends ImePosla = ImePosla> {
  readonly podaci: (typeof poslovi)[I];
  readonly sloj: Phaser.GameObjects.Container;
  /** Lik iz mjesta koji se u igri crta na drugom mjestu, pa ga se dotad sakrije. */
  readonly glumi?: string;
  /** Koliko je Mate usput prešao; Mjesto za toliko pomakne pogled. */
  pomak = 0;
  protected readonly scena: Phaser.Scene;
  protected readonly kontrole: Kontrole;
  protected readonly svjetlo: number;
  protected traje = false;
  protected preostalo: number;
  protected broj = 0;
  /** Dodir ili klik koji je počeo upravo u ovom kadru. */
  protected dodir?: { x: number; y: number };
  private drzao = false;
  private readonly novi: Smjer[] = [];
  private readonly prestani: () => void;
  /** Tamne pločice ispod brojki, da se čitaju i na svijetlom nebu. */
  private podloge!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisBroj!: Phaser.GameObjects.BitmapText;
  private javi: (uspjeh: boolean) => void = () => {};

  constructor(ime: I, { scena, kontrole, lakse, svjetlo }: Okruzenje) {
    this.podaci = podaciPosla(ime, lakse);
    this.scena = scena;
    this.kontrole = kontrole;
    this.svjetlo = svjetlo;
    this.preostalo = this.podaci.trajanje;
    this.sloj = scena.add.container(0, 0).setScrollFactor(0).setDepth(DUBINA.oznake + 50);

    // Pritisci se pamte iz događaja, da se ne izgubi nijedan brži od jednog kadra.
    const naTipku = ({ code, repeat }: KeyboardEvent) => {
      const smjer = TIPKE[code];
      if (smjer && !repeat) this.novi.push(smjer);
    };
    scena.input.keyboard!.on('keydown', naTipku);
    const prestaniGumb = naGumb((gumb) => {
      if ((SMJEROVI as readonly Gumb[]).includes(gumb)) this.novi.push(gumb as Smjer);
    });
    this.prestani = () => {
      scena.input.keyboard?.off('keydown', naTipku);
      prestaniGumb();
    };
  }

  /** Slaže sliku; igra još ne počinje. */
  protected abstract pripremi(): void;
  /** Jedan kadar, i prije početka i nakon kraja. */
  protected abstract odigraj(dt: number): void;

  /** Kad istekne vrijeme. */
  protected uspio(): boolean {
    return this.broj >= this.podaci.cilj;
  }

  postavi(): this {
    this.pripremi();
    this.podloge = this.crtez();
    this.natpisVrijeme = this.natpis(6, 16, OSNOVNE.krema);
    this.natpisBroj = this.natpis(0, 16, OSNOVNE.zlatna);
    this.osvjeziNatpise();
    return this;
  }

  get gumbi(): Gumb[] {
    return [...(this.podaci.gumbi as Gumb[]), 'pauza'];
  }

  /** Naputak prije početka, s brojkama iz istih podataka. */
  get upute(): string {
    return popuni(igraSeDodirom() ? this.podaci.uputeDodir : this.podaci.upute, this.podaci);
  }

  igraj(): Promise<boolean> {
    this.novi.length = 0;
    this.traje = true;
    return new Promise((gotovo) => (this.javi = gotovo));
  }

  osvjezi(dt: number): void {
    const { activePointer: prst } = this.scena.input;
    this.dodir = prst.isDown && !this.drzao ? { x: prst.x, y: prst.y } : undefined;
    this.drzao = prst.isDown;
    if (this.traje) this.preostalo = Math.max(0, this.preostalo - dt);
    this.odigraj(dt);
    this.osvjeziNatpise();
    if (this.traje && this.preostalo === 0) this.zavrsi(this.uspio());
    this.novi.length = 0;
  }

  unisti(): void {
    this.prestani();
    this.scena.tweens.killTweensOf(this.sloj.list);
    this.sloj.destroy();
  }

  protected zavrsi(uspjeh: boolean): void {
    if (!this.traje) return;
    this.traje = false;
    for (const lik of this.sloj.list) {
      if (lik instanceof Phaser.GameObjects.Sprite && lik.anims.getName() === 'mate-hoda') lik.play('mate-stoji');
    }
    sviraj(uspjeh ? 'uspjeh' : 'neuspjeh');
    this.natpis(SIRINA / 2, 32, uspjeh ? OSNOVNE.zlatna : '#ffb3a0')
      .setOrigin(0.5, 0)
      .setText(uspjeh ? zajednicko.uspjeh : zajednicko.neuspjeh);
    this.javi(uspjeh);
  }

  /* ---------- Što je igrač pritisnuo ---------- */

  /** Smjerovi pritisnuti od prošlog kadra, redom. */
  protected pritisnuti(): Smjer[] {
    return this.traje ? this.novi.splice(0) : [];
  }

  /** E, razmaknica ili dodir bilo gdje. */
  protected udarac(): boolean {
    // Oboje se mora pročitati, da jedan pritisak ne ostane za idući kadar.
    const tipka = this.kontrole.radnja();
    return this.traje && (tipka || this.dodir !== undefined);
  }

  /** -1 do 1: tipke, gumbi ili prst lijevo i desno od zadane točke. */
  protected vuca(odX: number, mrtvo = 3): number {
    const { smjer } = this.kontrole;
    const { activePointer: prst } = this.scena.input;
    if (smjer || !prst.isDown || Math.abs(prst.x - odX) <= mrtvo) return smjer;
    return Math.sign(prst.x - odX);
  }

  /* ---------- Crtanje u sloj ---------- */

  protected slika(x: number, y: number, ime: string, kadar?: number): Phaser.GameObjects.Image {
    const nova = this.scena.add.image(x, y, ime, kadar).setOrigin(0);
    this.sloj.add(nova);
    return nova;
  }

  /** Lik kojem je ishodište između stopala. */
  protected lik(x: number, y: number, ime: string): Phaser.GameObjects.Sprite {
    const novi = this.scena.add.sprite(x, y, ime).setOrigin(0.5, 1).setTint(this.svjetlo);
    this.sloj.add(novi);
    return novi;
  }

  protected dodajMatu(x: number, y: number): Phaser.GameObjects.Sprite {
    const mate = this.lik(x, y, 'mate').play('mate-stoji');
    dodajKorake(mate);
    return mate;
  }

  protected crtez(): Phaser.GameObjects.Graphics {
    const novi = this.scena.add.graphics();
    this.sloj.add(novi);
    return novi;
  }

  protected natpis(x: number, y: number, hex: string): Phaser.GameObjects.BitmapText {
    const novi = napisi(this.scena, x, y, '', hex).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1);
    this.sloj.add(novi);
    return novi;
  }

  /** Kratak znak koji se digne i nestane. */
  protected iskoci(x: number, y: number, tekst: string, hex: string = OSNOVNE.zlatna): void {
    const znak = this.natpis(Math.round(x), Math.round(y), hex).setOrigin(0.5, 1).setText(tekst);
    this.scena.tweens.add({ targets: znak, y: y - 14, alpha: { from: 1, to: 0 }, duration: 650, onComplete: () => znak.destroy() });
  }

  protected pogodi(x: number, y: number): void {
    this.broj++;
    sviraj('pogodak');
    this.iskoci(x, y, '+1');
  }

  protected promasi(): void {
    sviraj('promasaj');
  }

  private osvjeziNatpise(): void {
    this.natpisVrijeme.setText(popuni(zajednicko.preostalo, { sekundi: Math.ceil(this.preostalo) }));
    this.natpisBroj.setText(popuni(this.podaci.brojac, { ...this.podaci, broj: this.broj }));
    // Gumb za pauzu na mobitelu stoji uz desni rub.
    this.natpisBroj.x = SIRINA - (igraSeDodirom() ? 44 : 6) - this.natpisBroj.width;
    this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisBroj]) this.podloge.fillRect(x - 4, 17, width + 8, 12);
  }
}
