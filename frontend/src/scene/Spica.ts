import Phaser from 'phaser';
import { napisi, VISINA_REDA } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import karta from '../podaci/karta.json';
import miniigre from '../podaci/miniigre.json';
import stonehenge from '../podaci/stonehenge.json';
import podaci from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { RutaNaKarti } from '../sucelje/RutaNaKarti';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import type { ImeMiniIgre } from '../miniigre/MiniIgra';
import { imena } from '../sustavi/bend';
import { brojOdlicnih, izracunajBodove, NAJVISE_BODOVA } from '../sustavi/bodovi';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { podaciMjesta, type ImeMjesta } from '../sustavi/mjesto';
import { opisOdluke, tekstoviMjesta } from '../sustavi/razgovori';
import { obrisiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { danISat } from '../sustavi/vrijeme';
import { MAMINIH_POZIVA, odaberiZavrsetak } from '../sustavi/zavrsetak';
import { glazba, sviraj } from '../sustavi/zvuk';

const { spica } = podaci;
/** Koliko dugo stoji kartica jednog mjesta i koliko traje put do idućeg. */
const KARTICA = 2300;
const PUT = 650;
const BRZINA_POPISA = 17;
/** Dok se drži E ili dodir, popis prolazi brže. */
const UBRZANJE = 6;
const BRZINA_LETA = 70;

/** Odjavna špica: karta cijelog puta s odlukama igrača, popis zasluga, pa pismo iz Tokija. */
export class Spica extends Phaser.Scene {
  private kontrole!: Kontrole;
  private tama!: Zatamnjenje;
  private preskoci: () => void = () => {};
  private popis?: Phaser.GameObjects.Container;
  private slojevi: { slika: Phaser.GameObjects.TileSprite; brzina: number }[] = [];
  private prijedeno = 0;
  /** Poziva se kad popis prođe cijeli ekran. */
  private popisProsao: () => void = () => {};
  private krajPopisa = 0;
  private brze!: Phaser.Input.Keyboard.Key[];

  constructor() {
    super('Spica');
  }

  create(): void {
    this.kontrole = new Kontrole(this);
    glazba('split');
    this.popis = undefined;
    this.slojevi = [];
    this.prijedeno = 0;
    const { E, SPACE } = Phaser.Input.Keyboard.KeyCodes;
    this.brze = [E, SPACE].map((kod) => this.input.keyboard!.addKey(kod));
    this.input.on('pointerdown', () => this.preskoci());
    void this.vodi();
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    if (this.kontrole.radnja()) this.preskoci();
    const dt = Math.min(delta, 50) / 1000;

    this.prijedeno += BRZINA_LETA * dt;
    for (const { slika, brzina } of this.slojevi) slika.tilePositionX = Math.floor(this.prijedeno * brzina);
    if (!this.popis) return;
    const brzo = this.input.activePointer.isDown || this.brze.some((tipka) => tipka.isDown);
    this.popis.y -= BRZINA_POPISA * (brzo ? UBRZANJE : 1) * dt;
    if (this.popis.y < this.krajPopisa) {
      this.popis = undefined;
      this.popisProsao();
    }
  }

  private async vodi(): Promise<void> {
    await this.pokaziKartu();
    await this.tama.zatamni();
    this.children.removeAll(true);
    await this.pokaziPopis();
    await this.tama.zatamni();
    this.children.removeAll(true);
    if (ima('gotovo')) {
      await this.pokaziRazglednicu();
      await this.tama.zatamni();
      this.children.removeAll(true);
    }
    await this.pokaziPismo();
    // Put je gotov, pa se više nema što nastaviti.
    obrisiIgru();
    const { naslov, tekst, upis, gumb } = spica.kraj;
    const odabir = await ponudi(this, this.kontrole, {
      naslov,
      tekst,
      bezGumba: true,
      mogucnosti: [
        { id: 'upis', natpis: upis },
        { id: 'izbornik', natpis: gumb },
      ],
    });
    await this.tama.zatamni();
    this.scene.start(odabir === 'upis' ? 'Upis' : 'Izbornik');
  }

  /** Prođe zadano vrijeme ili igrač pritisne E. */
  private pricekaj(ms: number): Promise<void> {
    return new Promise((gotovo) => {
      this.preskoci = gotovo;
      this.time.delayedCall(ms, gotovo);
    });
  }

  /* ---------- Karta puta ---------- */

  private async pokaziKartu(): Promise<void> {
    const ruta = new RutaNaKarti(this, 0, [0, karta.ruta.length - 1]);
    this.add.image(6, 0, 'ploca-spice').setOrigin(0);
    const naslov = napisi(this, 14, 16, '', OSNOVNE.zlatna);
    const opis = napisi(this, 14, 31, '', OSNOVNE.krema).setMaxWidth(124).setLineSpacing(0);
    this.tama = new Zatamnjenje(this, true);

    for (const [i, { mjesto, naziv }] of karta.ruta.entries()) {
      if (i) await ruta.idi(i, PUT);
      naslov.setText(naziv);
      opis.setText(this.opisMjesta(mjesto as ImeMjesta));
      await this.pricekaj(KARTICA);
    }
  }

  /** Što je igrač odlučio i kako je prošao u jednom mjestu. */
  private opisMjesta(mjesto: ImeMjesta): string {
    const { odluke, miniIgre, suveniri, mamaPozivi } = igra.sada;
    const { mama } = tekstoviMjesta(mjesto);
    const odluka = odluke[mjesto];
    const ocjena = miniIgre[mjesto];
    const t = spica.karta;
    if (!odluka && !ocjena) return t.preskoceno;
    const igraMjesta = miniigre[podaciMjesta(mjesto).miniigra as ImeMiniIgre].naziv;
    const poziv = !mama ? t.uzivo : mamaPozivi.includes(mjesto) ? t.javio : t.nijeJavio;
    return [
      odluka ? `${opisOdluke(mjesto, odluka)}.` : '',
      ocjena ? `${igraMjesta}: ${miniigre.zajednicko.ocjene[ocjena]}` : '',
      t.suvenir.replace('{ima}', suveniri.includes(mjesto) ? t.nasao : t.nijeNasao),
      t.mama.replace('{javio}', poziv),
    ]
      .filter(Boolean)
      .join('\n');
  }

  /* ---------- Popis zasluga ---------- */

  /** Avion leti kroz noć, a popis se diže iza oblaka prema zvijezdama. */
  private pokaziPopis(): Promise<void> {
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    this.popis = this.sloziPopis();
    this.slojevi = [
      { ime: 'let-sredina', brzina: 0.45 },
      { ime: 'let-oblaci', brzina: 1 },
    ].map(({ ime, brzina }) => ({
      slika: this.add.tileSprite(0, 0, SIRINA, VISINA, ime).setOrigin(0).setTint(SVJETLO.noc),
      brzina,
    }));
    const avion = this.add.sprite(74, 192, 'avion').setOrigin(0, 1).setTint(0xc4c0f0).play('pilot-mase');
    this.tweens.add({ targets: avion, y: 187, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tama = new Zatamnjenje(this, true);
    return new Promise((gotovo) => (this.popisProsao = gotovo));
  }

  /** Što je od gradilišta ostalo do danas ovisi o tome je li se Mate naslonio. */
  private async pokaziRazglednicu(): Promise<void> {
    const { cijel, palo, potpis } = stonehenge.razglednica;
    this.slojevi = [];
    this.add.rectangle(0, 0, SIRINA, VISINA, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color).setOrigin(0);
    this.add.image(SIRINA / 2, 74, 'razglednica', ima('cijel') ? 0 : 1).setAngle(2);
    napisi(this, SIRINA / 2, 138, ima('cijel') ? cijel : palo, OSNOVNE.zlatna).setOrigin(0.5, 0);
    napisi(this, SIRINA / 2, 152, potpis, OSNOVNE.krema).setOrigin(0.5, 0);
    this.tama = new Zatamnjenje(this, true);
    await cekaj(this, 500);
    await this.pricekaj(6000);
  }

  /** Karta je plaćena i mjesto je do prozora. Samo što na karti opet piše isti putnik. */
  private async pokaziPismo(): Promise<void> {
    const { naslov, redci, dalje } = spica.pismo;
    this.slojevi = [];
    this.add.rectangle(0, 0, SIRINA, VISINA, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color).setOrigin(0);
    const redak = (y: number, tekst: string, boja: string) => napisi(this, SIRINA / 2, y, tekst, boja).setOrigin(0.5, 0).setCenterAlign().setMaxWidth(300);
    redak(12, naslov, OSNOVNE.zlatna);
    redci.forEach((tekst, i) => redak(28 + i * VISINA_REDA, tekst, OSNOVNE.krema));
    const karta = this.add.image(SIRINA / 2, 92, 'karta-tokio').setAngle(-3).setScale(0.2).setVisible(false);
    const zadnje = redak(142, dalje, OSNOVNE.krema).setVisible(false);
    this.add.sprite(SIRINA / 2 + 104, 134, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true);
    this.add.sprite(SIRINA / 2 - 104, 134, 'mate').setOrigin(0.5, 1).play('mate-stoji');
    this.tama = new Zatamnjenje(this, true);
    await this.pricekaj(2200);
    sviraj('zig');
    karta.setVisible(true);
    this.tweens.add({ targets: karta, scale: 1, duration: 260, ease: 'Back.easeOut' });
    await cekaj(this, 400);
    await this.pricekaj(2600);
    zadnje.setVisible(true);
    await cekaj(this, 400);
    await this.pricekaj(6000);
  }

  private sloziPopis(): Phaser.GameObjects.Container {
    const { minute, kulen, suveniri, mamaPozivi } = igra.sada;
    const vrijednosti: Record<string, string | number> = {
      ...imena,
      zavrsetak: odaberiZavrsetak(igra.sada).naziv,
      stigao: danISat(minute),
      kulen,
      suveniri: suveniri.length,
      mama: mamaPozivi.length,
      odlicno: brojOdlicnih(igra.sada),
      bodovi: izracunajBodove(igra.sada).ukupno,
      najvise: NAJVISE_BODOVA,
      mjesta: karta.ruta.length,
      poziva: MAMINIH_POZIVA,
    };
    const popis = this.add.container(SIRINA / 2, 124);
    let y = 0;
    const redak = (tekst: string, boja: string) => {
      popis.add(napisi(this, 0, y, tekst, boja).setOrigin(0.5, 0));
      y += VISINA_REDA + 1;
    };
    for (const { naslov, redci, ako } of spica.popis as { naslov: string; redci: string[]; ako?: string }[]) {
      if (ako && !igra.sada.obavljeno.includes(ako)) continue;
      redak(popuni(naslov, vrijednosti), OSNOVNE.zlatna);
      for (const tekst of redci) redak(popuni(tekst, vrijednosti), OSNOVNE.krema);
      y += VISINA_REDA;
    }
    this.krajPopisa = -y;
    return popis;
  }
}
