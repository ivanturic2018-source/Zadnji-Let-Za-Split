import Phaser from 'phaser';
import { ljestvica, type Plasman, type RedakLjestvice } from '../api/ljestvica';
import { napisi, uFontu } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import tekstovi from '../podaci/ljestvica.json';
import { Popis } from '../sucelje/Popis';
import { naGumb, pokaziGumbe } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { popuni } from '../sustavi/tekst';
import { danISat } from '../sustavi/vrijeme';

const RUB = 8;
const PRVI_REDAK = 31;
const VISINA_RETKA = 13;
/** Koliko ih stane na ploču; ostali se vide listanjem. */
const VIDLJIVIH = 10;
const NATRAG = { x: 95, y: VISINA - 15, sirina: 130 };
/** Lijevi rub nadimka i desni rubovi brojčanih stupaca. */
const X = { mjesto: 24, nadimak: 34, stigao: 206, kulen: 256, bodovi: 304 };
const POMACI: Record<string, number> = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1, PageUp: -VIDLJIVIH, PageDown: VIDLJIVIH };
const POTVRDE = ['Enter', 'Space', 'KeyE'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

export interface UlazLjestvice {
  /** Upravo poslan rezultat, koji se istakne. */
  moj?: Plasman;
  /** Povratak s pojedinosti: isti popis, bez novog učitavanja. */
  popis?: RedakLjestvice[];
  odabran?: number;
}

/** Svi putnici na ploči dolazaka. Odabir jednog otvara kako je prošao put. */
export class Ljestvica extends Phaser.Scene {
  private moj?: Plasman;
  private putnici: RedakLjestvice[] = [];
  /** Redni broj putnika; jedan iza zadnjeg je povratak u izbornik. */
  private odabran = 0;
  private prvi = 0;
  private redovi!: Phaser.GameObjects.Container;
  private aktivan = false;
  /** Raste sa svakim učitavanjem, da zakašnjeli odgovor ne crta po novoj sceni. */
  private redni = 0;

  constructor() {
    super('Ljestvica');
  }

  create({ moj, popis, odabran }: UlazLjestvice): void {
    this.moj = moj;
    this.aktivan = false;
    const prestaniSlusati = naGumb((gumb) => {
      if (!this.aktivan || !this.scene.isActive()) return;
      if (gumb === 'gore' || gumb === 'dolje') this.odaberi(this.odabran + (gumb === 'gore' ? -1 : 1));
    });
    this.events.once('shutdown', () => {
      this.redni++;
      prestaniSlusati();
    });
    this.input.keyboard!.addCapture([Phaser.Input.Keyboard.KeyCodes.SPACE]);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => this.naTipku(dogadaj));
    this.input.on('wheel', (_p: unknown, _o: unknown, _x: number, y: number) => {
      if (this.aktivan && y) this.odaberi(this.odabran + Math.sign(y));
    });
    if (popis) {
      this.nacrtajPlocu();
      this.pokazi(popis, odabran);
    } else {
      void this.ucitaj();
    }
  }

  private naTipku(dogadaj: KeyboardEvent): void {
    if (dogadaj.code === 'Escape') {
      if (!dogadaj.repeat && preuzmi(dogadaj)) this.natrag();
      return;
    }
    const pomak = POMACI[dogadaj.code];
    const potvrda = POTVRDE.includes(dogadaj.code) && !dogadaj.repeat;
    if (!this.aktivan || (!pomak && !potvrda) || !preuzmi(dogadaj)) return;
    if (pomak) this.odaberi(this.odabran + pomak);
    else this.potvrdi();
  }

  private async ucitaj(): Promise<void> {
    const redni = ++this.redni;
    this.nacrtajPlocu();
    const cekanje = this.poruka(80, tekstovi.ucitava, OSNOVNE.plocaTekst);
    // Dok se čeka, može se samo natrag.
    this.pokazi([]);

    const odgovor = await ljestvica.najbolji();
    if (redni !== this.redni) return;
    cekanje.destroy();
    if (odgovor.vrsta === 'ok') {
      if (!odgovor.podaci.length) this.poruka(80, tekstovi.prazna, OSNOVNE.krema);
      this.pokazi(odgovor.podaci);
      return;
    }
    this.aktivan = false;
    this.redovi.destroy();
    pokaziGumbe([]);
    this.poruka(66, tekstovi.nedostupno, OSNOVNE.zlatna);
    this.poruka(80, tekstovi.nedostupnoOpis, OSNOVNE.krema);
    const stavke = [
      { id: 'ponovi', natpis: tekstovi.ponovi },
      { id: 'natrag', natpis: tekstovi.natrag },
    ];
    new Popis(this, NATRAG.x, 102, NATRAG.sirina, stavke, ({ id }) => {
      if (id === 'ponovi') void this.ucitaj();
      else this.natrag();
    });
  }

  private nacrtajPlocu(): void {
    this.children.removeAll(true);
    this.add.rectangle(0, 0, SIRINA, VISINA, boja(OSNOVNE.plocaTamna)).setOrigin(0);
    this.add.image(0, 0, 'traka').setOrigin(0);
    napisi(this, RUB, 0, tekstovi.naslov, OSNOVNE.zlatna);
    const { nadimak, stigao, kulen, bodovi } = tekstovi.stupci;
    napisi(this, X.nadimak, 17, nadimak, OSNOVNE.plocaTekst);
    zdesna(this, X.stigao, 17, stigao, OSNOVNE.plocaTekst);
    zdesna(this, X.kulen, 17, kulen, OSNOVNE.plocaTekst);
    zdesna(this, X.bodovi, 17, bodovi, OSNOVNE.plocaTekst);
    for (let i = 0; i < VIDLJIVIH; i++) {
      this.add.rectangle(RUB, PRVI_REDAK + i * VISINA_RETKA, SIRINA - RUB * 2, VISINA_RETKA - 1, boja(OSNOVNE.ploca)).setOrigin(0);
    }
    this.redovi = this.add.container();

    // Polja za dodir stoje na mjestu, a mijenja se tko je u kojem retku.
    for (let i = 0; i <= VIDLJIVIH; i++) {
      const jeNatrag = i === VIDLJIVIH;
      const polje = jeNatrag
        ? this.add.zone(NATRAG.x, NATRAG.y, NATRAG.sirina, VISINA_RETKA)
        : this.add.zone(RUB, PRVI_REDAK + i * VISINA_RETKA, SIRINA - RUB * 2, VISINA_RETKA);
      const koji = () => (jeNatrag ? this.putnici.length : this.prvi + i);
      const postoji = () => this.aktivan && (jeNatrag || koji() < this.putnici.length);
      polje.setOrigin(0).setInteractive({ useHandCursor: true });
      polje.on('pointerover', (pokazivac: Phaser.Input.Pointer) => {
        if (postoji() && !pokazivac.wasTouch) this.odaberi(koji());
      });
      polje.on('pointerdown', () => {
        if (!postoji()) return;
        this.odaberi(koji());
        this.potvrdi();
      });
    }
  }

  private pokazi(putnici: RedakLjestvice[], odabran?: number): void {
    this.putnici = putnici;
    this.aktivan = true;
    this.prvi = 0;
    // Redak se otvara dodirom, pa gumbi trebaju samo za listanje dugog popisa.
    pokaziGumbe(putnici.length > VIDLJIVIH ? ['gore', 'dolje'] : []);
    if (this.moj) zdesna(this, X.bodovi, 0, popuni(tekstovi.tvoje, this.moj), OSNOVNE.krema);
    else if (putnici.length) zdesna(this, X.bodovi, 0, popuni(tekstovi.ukupno, { broj: putnici.length }), OSNOVNE.krema);
    // Tko je upravo stigao, odmah vidi sebe.
    this.odaberi(odabran ?? (this.moj ? Math.min(this.moj.mjesto - 1, putnici.length) : 0));
  }

  private odaberi(i: number): void {
    const n = this.putnici.length;
    this.odabran = Phaser.Math.Clamp(i, 0, n);
    if (this.odabran < n) {
      this.prvi = Phaser.Math.Clamp(this.prvi, this.odabran - VIDLJIVIH + 1, this.odabran);
    }
    this.nacrtajRetke();
  }

  private nacrtajRetke(): void {
    this.redovi.removeAll(true);
    this.putnici.slice(this.prvi, this.prvi + VIDLJIVIH).forEach((putnik, i) => this.nacrtajRedak(putnik, i));
    // Strelice pokazuju da popis ide dalje.
    const zadnji = PRVI_REDAK + VIDLJIVIH * VISINA_RETKA;
    if (this.prvi > 0) this.redovi.add(this.add.image(SIRINA - 8, PRVI_REDAK - 6, 'dalje').setOrigin(0).setFlipY(true));
    if (this.prvi + VIDLJIVIH < this.putnici.length) {
      this.redovi.add(this.add.image(SIRINA - 8, zadnji + 1, 'dalje').setOrigin(0));
    }

    const istaknut = this.odabran === this.putnici.length;
    if (istaknut) {
      this.redovi.add([
        this.add.rectangle(NATRAG.x, NATRAG.y, NATRAG.sirina, VISINA_RETKA, boja(OSNOVNE.zlatna)).setOrigin(0),
        this.add.image(NATRAG.x + 4, NATRAG.y + 4, 'kulen').setOrigin(0),
      ]);
    }
    this.redovi.add(napisi(this, NATRAG.x + 20, NATRAG.y - 1, tekstovi.natrag, istaknut ? OSNOVNE.obrub : OSNOVNE.krema));
  }

  private nacrtajRedak({ mjesto, nadimak, minute, kulen, bodovi }: RedakLjestvice, i: number): void {
    const y = PRVI_REDAK + i * VISINA_RETKA;
    const istaknut = this.prvi + i === this.odabran;
    const jeMoj = mjesto === this.moj?.mjesto;
    if (istaknut) {
      this.redovi.add(this.add.rectangle(RUB, y, SIRINA - RUB * 2, VISINA_RETKA - 1, boja(OSNOVNE.zlatna)).setOrigin(0));
    }
    const tinta = istaknut ? OSNOVNE.obrub : jeMoj ? OSNOVNE.zlatna : OSNOVNE.krema;
    this.redovi.add([
      zdesna(this, X.mjesto, y - 1, `${mjesto}.`, istaknut ? OSNOVNE.obrub : OSNOVNE.zlatna),
      napisi(this, X.nadimak, y - 1, uFontu(nadimak), tinta),
      zdesna(this, X.stigao, y - 1, danISat(minute), tinta),
      zdesna(this, X.kulen, y - 1, `${kulen} %`, tinta),
      zdesna(this, X.bodovi, y - 1, `${bodovi}`, tinta),
    ]);
  }

  private poruka(y: number, tekst: string, hex: string): Phaser.GameObjects.BitmapText {
    return napisi(this, SIRINA / 2, y, tekst, hex).setOrigin(0.5, 0).setDepth(1);
  }

  private potvrdi(): void {
    if (this.odabran === this.putnici.length) this.natrag();
    else this.scene.start('Putnik', { natrag: { moj: this.moj, popis: this.putnici, odabran: this.odabran } });
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}

/** Natpis čiji je zadan desni rub. */
export function zdesna(scena: Phaser.Scene, x: number, y: number, tekst: string, hex: string): Phaser.GameObjects.BitmapText {
  const natpis = napisi(scena, 0, y, tekst, hex);
  return natpis.setX(x - natpis.width);
}
