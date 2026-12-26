import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { kljucMiniIgre } from '../miniigre/MiniIgra';
import pravila from '../podaci/pravila.json';
import opcenito from '../podaci/razgovori/opcenito.json';
import tekstovi from '../podaci/stonehenge.json';
import { DUBINA } from '../sucelje/dubine';
import { Kisa } from '../sucelje/Kisa';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { ImeLika, Redak } from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, zapamti } from '../sustavi/tajna';
import { KRUZNI_TOK } from '../sustavi/trag';
import { dodajUZbirku } from '../sustavi/zbirka';
import { dodajKorake, glazba, sviraj } from '../sustavi/zvuk';

export const GRADILISTE = { sirina: 1090 };
const TLO = 156;
const RUB = 18;
const DOSEG = 22;
const MORIS_X = 62;
const MAMA_X = 420;
const JOZO = { x: 590, y: 131 };
const GROM_X = 846;
/** Gdje stoje tri kamena koja je Mate dogurao. */
const STUPOVI = [905, 949, 993];
const DNO_STUPOVA = 152;
/** Koliko se koji nagne kad padne: prva dva se naslone na idući. */
const PAD = [47, 50, 88];

interface Meta {
  x: number;
  vrh: number;
  uputa: string;
  radnja: () => Promise<void>;
}

const kao = (redci: unknown) => redci as Redak[];
const SUGOVORNICI = [['kamenko', 300], ['rosa', 474], ['grom', GROM_X]] as const;

/** Tajni level: Stonehenge u izgradnji, 2500. prije Krista. Vrijeme stoji, a radovi također. */
export class Stonehenge extends Phaser.Scene {
  private kontrole!: Kontrole;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private osobe = new Map<ImeLika, Phaser.GameObjects.Sprite>();
  private stupovi: Phaser.GameObjects.Image[] = [];
  private kisa?: Kisa;
  private uputa!: Phaser.GameObjects.BitmapText;
  private podloga!: Phaser.GameObjects.Rectangle;
  private oblacic!: Phaser.GameObjects.Image;
  private x = 0;
  private zauzet = false;
  private hodao = 0;

  constructor() {
    super('Stonehenge');
  }

  /** @param ulaz `stize`: Moris je upravo izašao iz magle. */
  create({ stize = false }: { stize?: boolean }): void {
    igra.mjesto = KRUZNI_TOK;
    this.kontrole = new Kontrole(this, ['lijevo', 'desno', 'trk', 'radnja']);
    this.zauzet = false;
    this.hodao = 0;
    this.kisa = undefined;
    glazba('pretpovijest');
    this.cameras.main.setBounds(0, 0, GRADILISTE.sirina, VISINA);

    this.add.image(0, 0, 'nebo-noc').setOrigin(0).setScrollFactor(0);
    this.add.image(0, 0, 'stonehenge-daleko').setOrigin(0).setScrollFactor(0.2, 0);
    this.add.image(0, 0, 'stonehenge-sredina').setOrigin(0).setScrollFactor(0.5, 0);
    this.add.image(0, 0, 'stonehenge-tlo').setOrigin(0);
    this.dodajPredmete();
    this.dodajLjude();

    this.x = ima('slozeno') ? GROM_X + 30 : ima('grom') ? GROM_X - 30 : MORIS_X + 56;
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(TLO);
    this.mate = this.add.sprite(this.x, TLO, 'mate').setOrigin(0.5, 1).setDepth(TLO).play('mate-stoji');
    dodajKorake(this.mate);
    if (ima('rosa')) this.zakisi();
    this.dodajSucelje();
    if (ima('slozeno') && !ima('zeton')) void this.zauzmi(() => this.nakonBlokova());
    else if (stize) void this.zauzmi(() => this.pozdravi());
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50) / 1000;
    if (this.zauzet) {
      this.razgovor.osvjezi(dt * 1000);
      if (this.kontrole.radnja()) this.razgovor.dalje();
    } else {
      this.hodaj(dt);
    }
    this.kisa?.osvjezi(dt);
    this.mate.x = Math.round(this.x);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, GRADILISTE.sirina - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (!this.mate.visible) this.kulen.setVisible(false);
    for (const slika of this.osobe.values()) slika.setFlipX(this.x < slika.x);
    this.jozo.setFlipX(this.x < this.jozo.x);
  }

  /* ---------- Postavljanje ---------- */

  private dodajPredmete(): void {
    const slika = (ime: string, x: number, y = 151) => this.add.sprite(x, y, ime).setOrigin(0, 1).setDepth(y - 30);
    slika('moris', MORIS_X - 44, 155);
    slika('baraka', 158);
    slika('valjci', 322, 153);
    slika('krijes', 500, 153).play('krijes-gori');
    slika('oltar', JOZO.x - 22, 153);
    slika('pauza-ekipe', 682, 154);
    slika('nacrt', 800, 152);
    slika('krug-gradnja', 868, 144);
    slika('krijes', 1052, 154).play('krijes-gori');
    if (!ima('slozeno')) {
      for (const x of STUPOVI) slika('rupa-stup', x - 13, DNO_STUPOVA + 2);
      this.stupovi = [];
      return;
    }
    // Ishodište je donji desni kut, jer se preko njega i pada.
    this.stupovi = STUPOVI.map((x, i) => this.add.image(x + 10, DNO_STUPOVA, 'stup-kamen').setOrigin(1, 1).setDepth(128 - i).setAngle(ima('palo') ? PAD[i]! : 0));
    if (ima('cijel')) this.add.image(893, DNO_STUPOVA - 58, 'nadvoj-kamen').setOrigin(0, 1).setDepth(129);
  }

  private dodajLjude(): void {
    const lik = (slika: string, x: number, y: number) => this.add.sprite(x, y, slika).setOrigin(0.5, 1).setDepth(y);
    this.osobe = new Map(SUGOVORNICI.map(([ime, x]) => [ime, lik(`lik-${ime}`, x, TLO - 1).play(`${ime}-stoji`)]));
    this.jozo = lik('jozo-hrast', JOZO.x, JOZO.y);
    this.time.addEvent({
      delay: 2900,
      loop: true,
      callback: () => {
        this.jozo.setFrame(1);
        this.time.delayedCall(130, () => this.jozo.setFrame(0));
      },
    });
    // Klanjaju se redom, i nitko ne objašnjava zašto.
    [[-44, 0], [-64, 2], [40, 1]].forEach(([dx, koji], i) => {
      const poklonik = lik(`graditelj-${koji}`, JOZO.x + dx!, TLO - 2).setFlipX(dx! > 0);
      if (manjePokreta()) poklonik.setAngle(dx! > 0 ? -30 : 30);
      else this.tweens.add({ targets: poklonik, angle: dx! > 0 ? -38 : 38, duration: 700, yoyo: true, hold: 500, repeat: -1, repeatDelay: 900, delay: i * 380, ease: 'Sine.easeInOut' });
    });
  }

  private dodajSucelje(): void {
    this.add.image(0, 15, 'okvir-spilja').setOrigin(0).setScrollFactor(0).setDepth(DUBINA.oznake - 1);
    new TrakaStanja(this, tekstovi.sat);
    this.tama = new Zatamnjenje(this, true);
    this.razgovor = new OkvirRazgovora(this, (tko) => {
      const x = tko === 'mate' ? this.mate.x : this.osobe.get(tko)?.x;
      return x === undefined ? undefined : x - this.cameras.main.scrollX;
    });
    const x = igraSeDodirom() ? 70 : 20;
    this.podloga = this.add
      .rectangle(x - 5, 147, 10, 23, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DUBINA.oznake)
      .setVisible(false);
    this.uputa = napisi(this, x, 147, '', OSNOVNE.krema).setLineSpacing(-1).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.oblacic = this.add.image(0, 0, 'oblacic').setOrigin(0.5, 1).setDepth(DUBINA.oznake).setVisible(false);
  }

  /** Rosina prognoza je uvijek točna. */
  private zakisi(): void {
    this.kisa ??= new Kisa(this, DUBINA.oznake - 10);
  }

  /* ---------- Kretanje ---------- */

  private hodaj(dt: number): void {
    const { smjer, trci } = this.kontrole;
    const { hod, trk } = pravila.hodanje;
    const novi = Phaser.Math.Clamp(this.x + smjer * (trci ? trk : hod) * dt, RUB, GRADILISTE.sirina - RUB);
    const krece = novi !== this.x;
    this.x = novi;
    if (krece) this.hodao += dt;
    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!krece ? 'mate-stoji' : trci ? 'mate-trci' : 'mate-hoda', true);
    if (this.x >= MAMA_X && !ima('mama') && !ima('slozeno')) {
      void this.zauzmi(() => this.mamaZove());
      return;
    }
    const meta = this.mete()
      .filter((m) => Math.abs(m.x - this.x) <= DOSEG)
      .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
    this.pokaziUputu(meta);
    if (meta && this.kontrole.radnja()) void this.zauzmi(meta.radnja);
  }

  private mete(): Meta[] {
    const vrh = TLO - 27;
    const { kamenko, rosa, grom, jozo, poslije } = tekstovi;
    const gotovo = ima('slozeno');
    const reci = (redci: unknown) => () => this.razgovor.prikazi(kao(redci));
    return [
      { x: 300, vrh, uputa: kamenko.uputa, radnja: gotovo ? reci(poslije.opetKamenko) : () => this.popricaj('kamenko') },
      { x: 474, vrh, uputa: rosa.uputa, radnja: () => this.popricaj('rosa') },
      { x: JOZO.x, vrh: JOZO.y - 18, uputa: jozo.uputa, radnja: () => this.popricaj('jozo') },
      { x: GROM_X, vrh, uputa: grom.uputa, radnja: gotovo ? reci(poslije.opet) : () => this.kodGroma() },
      ...(gotovo ? [{ x: MORIS_X, vrh: TLO - 46, uputa: poslije.uputa, radnja: () => this.vratiSe() }] : []),
    ];
  }

  private pokaziUputu(meta?: Meta): void {
    this.oblacic.setVisible(meta !== undefined);
    if (meta) this.oblacic.setPosition(meta.x, meta.vrh);
    this.postaviUputu(meta?.uputa ?? (ima('slozeno') ? tekstovi.poslije.obavijest : this.hodao < 1.5 ? tekstovi.uputa : ''));
  }

  private postaviUputu(tekst: string): void {
    if (this.uputa.text === tekst) return;
    this.uputa.setText(tekst);
    this.podloga.setVisible(tekst !== '').setSize(this.uputa.width + 10, tekst.includes('\n') ? 23 : 13);
  }

  private async zauzmi(radnja: () => Promise<void>): Promise<void> {
    this.zauzet = true;
    this.oblacic.setVisible(false);
    this.postaviUputu('');
    this.mate.play('mate-stoji', true);
    await radnja();
    if (!this.scene.isActive()) return;
    this.spremi();
    this.kontrole.otpusti();
    this.zauzet = false;
  }

  /** Igra se sprema kao da je Mate u Swindonu; oznake znaju dokle je stigao ovdje. */
  private spremi(): void {
    spremiIgru({ mjesto: KRUZNI_TOK, gotovaMiniIgra: true, stanje: igra.sada });
  }

  /* ---------- Događaji ---------- */

  private async pozdravi(): Promise<void> {
    await cekaj(this, 700);
    await this.razgovor.prikazi(kao(tekstovi.dolazak));
  }

  private async popricaj(s: 'kamenko' | 'rosa' | 'jozo'): Promise<void> {
    const { prvi, poslije } = tekstovi[s];
    const opet = ima(s);
    await this.razgovor.prikazi(kao(opet ? poslije : prvi));
    zapamti(s);
    if (s === 'rosa') this.zakisi();
  }

  private async mamaZove(): Promise<void> {
    zapamti('mama');
    sviraj('mobitel');
    const { javiSe, neJaviSe, propusteno } = opcenito.mama;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: tekstovi.mama.zaglavlje,
      mogucnosti: [
        { id: 'javiSe', natpis: javiSe },
        { id: 'neJaviSe', natpis: neJaviSe },
      ],
    });
    await this.razgovor.prikazi(kao(odabir === 'javiSe' ? tekstovi.mama.poslije : propusteno));
  }

  private async kodGroma(): Promise<void> {
    const { prvi, podsjetnik, zaglavlje, guraj, razgledaj, odbio, krenimo } = tekstovi.grom;
    await this.razgovor.prikazi(kao(ima('grom') ? podsjetnik : prvi));
    zapamti('grom');
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'guraj', natpis: guraj },
        { id: 'razgledaj', natpis: razgledaj },
      ],
    });
    if (odabir === 'razgledaj') {
      await this.razgovor.prikazi(kao(odbio));
      return;
    }
    await this.razgovor.prikazi(kao(krenimo));
    this.spremi();
    await this.tama.zatamni();
    this.scene.start(kljucMiniIgre('blokovi'), { mjesto: KRUZNI_TOK });
  }

  private async nakonBlokova(): Promise<void> {
    const { cijel, nasloni, palo, zeton } = tekstovi.poslije;
    await cekaj(this, 800);
    if (ima('cijel')) await this.razgovor.prikazi(kao(cijel));
    else {
      await this.razgovor.prikazi(kao(nasloni));
      await this.srusi();
      zapamti('palo');
      await this.razgovor.prikazi(kao(palo));
    }
    await this.razgovor.prikazi(kao(zeton));
    zapamti('zeton');
    dodajUZbirku('suveniri', 'stonehenge');
  }

  /** Mate se nasloni na jedan kamen. On padne, pa drugi, pa treći. */
  private async srusi(): Promise<void> {
    this.mate.setFlipX(false).play('mate-hoda');
    await new Promise<void>((gotovo) => this.tweens.add({ targets: this, x: STUPOVI[0]! - 16, duration: 500, onComplete: () => gotovo() }));
    this.mate.play('mate-stoji');
    await cekaj(this, 700);
    for (const [i, stup] of this.stupovi.entries()) {
      await new Promise<void>((gotovo) => this.tweens.add({ targets: stup, angle: PAD[i]!, duration: 620, ease: 'Quad.easeIn', onComplete: () => gotovo() }));
      sviraj('udarac', 0.6);
      this.cameras.main.shake(180, 0.006);
    }
    await cekaj(this, 900);
  }

  private async vratiSe(): Promise<void> {
    zapamti('gotovo');
    this.spremi();
    this.mate.setVisible(false);
    sviraj('truba');
    await this.tama.zatamni(tekstovi.putokaz.povratak);
    await cekaj(this, 3400);
    this.tama.opisi('');
    this.scene.start('Putokaz', { smjer: 'povratak' });
  }
}
