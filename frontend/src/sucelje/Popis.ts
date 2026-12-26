import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { naGumb, type Gumb } from '../sustavi/dodir';
import { preuzmi } from '../sustavi/kontrole';

export interface Stavka {
  id: string;
  natpis: string;
  /** Kratka oznaka na desnom rubu retka. */
  stanje?: string;
  /** Razina u kvadratićima na desnom rubu, npr. glasnoća. */
  razina?: { sada: number; od: number };
  /** Oznake su prigušene jer se stavka trenutno ne može odabrati. */
  nedostupna?: boolean;
  /** Cijena odabira u stupcima, da se redovi mogu usporediti. */
  cijene?: { x: number; ikona: number; tekst: string }[];
}

interface Redak {
  natpis: Phaser.GameObjects.BitmapText;
  stanje: Phaser.GameObjects.BitmapText;
  razina: Phaser.GameObjects.Graphics;
  cijene: Phaser.GameObjects.BitmapText[];
}

const VISINA_RETKA = 13;
const DESNI_RUB = 5;
const KVADRATIC = { sirina: 6, visina: 7, razmak: 2 };
const POMACI: Record<string, number> = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 };
const PROMJENE: Record<string, -1 | 1> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const POTVRDE = ['Enter', 'Space', 'KeyE'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Popis za izbornike: strelice, W/S, E, razmaknica, Enter, miš ili prst. */
export class Popis<S extends Stavka> extends Phaser.GameObjects.Container {
  private odabran = 0;
  private aktivan = true;
  private potvrdaDrugimDodirom = false;
  private readonly stavke: S[];
  private readonly pruga: Phaser.GameObjects.Rectangle;
  private readonly kulen: Phaser.GameObjects.Image;
  private readonly redovi: Redak[];

  /** @param naPromjenu Lijevo i desno na stavci kojoj se mijenja vrijednost. */
  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    private readonly sirina: number,
    stavke: readonly S[],
    private readonly naPotvrdu: (stavka: S) => void,
    private readonly naOdabir: (stavka: S) => void = () => {},
    private readonly naPromjenu?: (stavka: S, smjer: -1 | 1) => void,
  ) {
    super(scena, x, y);
    scena.add.existing(this);
    this.stavke = [...stavke];

    this.pruga = scena.add.rectangle(0, 0, sirina, VISINA_RETKA, boja(OSNOVNE.zlatna)).setOrigin(0);
    this.kulen = scena.add.image(4, 0, 'kulen').setOrigin(0);
    this.add([this.pruga, this.kulen]);
    this.redovi = this.stavke.map((stavka, i) => this.dodajRedak(stavka, i));

    const tipkovnica = scena.input.keyboard!;
    tipkovnica.on('keydown', this.naTipku, this);
    const prestaniSlusati = naGumb((gumb) => this.naGumbEkrana(gumb));
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      tipkovnica.off('keydown', this.naTipku, this);
      prestaniSlusati();
    });

    this.odaberi(0);
  }

  private dodajRedak(stavka: S, i: number): Redak {
    const { scene: scena } = this;
    const y = i * VISINA_RETKA;
    const redak: Redak = {
      natpis: napisi(scena, 20, y - 1, stavka.natpis, OSNOVNE.krema),
      stanje: napisi(scena, 0, y - 1, '', OSNOVNE.krema),
      razina: scena.add.graphics({ x: 0, y }),
      cijene: [],
    };
    for (const { x, ikona, tekst } of stavka.cijene ?? []) {
      this.add(scena.add.image(x, y + 2, 'ikone', ikona).setOrigin(0));
      redak.cijene.push(napisi(scena, x + 11, y - 1, tekst, OSNOVNE.krema));
    }
    const zona = scena.add.zone(0, y, this.sirina, VISINA_RETKA).setOrigin(0);
    zona.setInteractive({ useHandCursor: true });
    // Prst nema "prelazak preko": Phaser ga javi zajedno s dodirom, pa bi redak uvijek već bio istaknut.
    zona.on('pointerover', (pokazivac: Phaser.Input.Pointer) => {
      if (!pokazivac.wasTouch) this.odaberi(i);
    });
    zona.on('pointerdown', (pokazivac: Phaser.Input.Pointer) => {
      const samoIstakni = this.potvrdaDrugimDodirom && pokazivac.wasTouch && i !== this.odabran;
      this.odaberi(i);
      if (!samoIstakni) this.potvrdi();
    });
    this.add([redak.natpis, redak.stanje, redak.razina, ...redak.cijene, zona]);
    return redak;
  }

  /**
   * Popis stoji na ekranu dok se mapa pomiče. Polja za klik moraju to znati sama:
   * Phaserov setScrollFactor(0, 0, true) njima vrijednost ne prenese.
   */
  prikvaciZaEkran(): this {
    this.setScrollFactor(0);
    for (const dio of this.list) (dio as Phaser.GameObjects.Zone).setScrollFactor(0);
    return this;
  }

  /** Za odluke koje nešto koštaju: dodir drugog retka ga istakne, a tek idući ga potvrdi. */
  prviDodirSamoIstakne(): this {
    this.potvrdaDrugimDodirom = true;
    return this;
  }

  /** Zaključan popis ne reagira na pritiske, nego ih prepušta drugima. */
  zakljucaj(zakljucan = true): void {
    this.aktivan = !zakljucan;
  }

  istakni(id: string): void {
    this.odaberi(this.stavke.findIndex((stavka) => stavka.id === id));
  }

  /** Nova vrijednost na desnom rubu jedne stavke. */
  promijeni(id: string, novo: Pick<Stavka, 'stanje' | 'razina'>): void {
    const i = this.stavke.findIndex((stavka) => stavka.id === id);
    this.stavke[i] = { ...this.stavke[i]!, ...novo };
    this.oboji(i);
  }

  private naTipku(dogadaj: KeyboardEvent): void {
    if (!this.aktivan) return;
    const pomak = POMACI[dogadaj.code];
    const promjena = this.naPromjenu && PROMJENE[dogadaj.code];
    const potvrda = POTVRDE.includes(dogadaj.code) && !dogadaj.repeat;
    if ((!pomak && !promjena && !potvrda) || !preuzmi(dogadaj)) return;

    if (pomak) this.pomakni(pomak);
    else if (promjena) this.naPromjenu!(this.stavke[this.odabran]!, promjena);
    else this.potvrdi();
  }

  private naGumbEkrana(gumb: Gumb): void {
    if (!this.aktivan || !this.scene.sys.isActive()) return;
    if (gumb === 'radnja') this.potvrdi();
    else if (gumb === 'gore' || gumb === 'dolje') this.pomakni(gumb === 'gore' ? -1 : 1);
  }

  private pomakni(pomak: number): void {
    const n = this.stavke.length;
    this.odaberi((this.odabran + pomak + n) % n);
  }

  private odaberi(i: number): void {
    if (!this.aktivan) return;
    this.odabran = i;
    this.pruga.y = i * VISINA_RETKA;
    this.kulen.y = i * VISINA_RETKA + 4;
    this.redovi.forEach((_, j) => this.oboji(j));
    this.naOdabir(this.stavke[i]!);
  }

  /** Odabrani redak je taman na zlatnoj pruzi, a ostali svijetli na ploči. */
  private oboji(i: number): void {
    const { natpis, stanje, razina, cijene } = this.redovi[i]!;
    const stavka = this.stavke[i]!;
    const istaknut = i === this.odabran;
    const osnovna = boja(istaknut ? OSNOVNE.obrub : OSNOVNE.krema);
    const oznaka = istaknut || !stavka.nedostupna ? osnovna : boja(OSNOVNE.plocaTekst);

    natpis.setTint(osnovna);
    stanje.setText(stavka.stanje ?? '').setTint(oznaka);
    stanje.x = this.sirina - DESNI_RUB - stanje.width;
    for (const cijena of cijene) cijena.setTint(oznaka);

    razina.clear();
    if (!stavka.razina) return;
    const { sada, od } = stavka.razina;
    const korak = KVADRATIC.sirina + KVADRATIC.razmak;
    const pocetak = this.sirina - DESNI_RUB - od * korak + KVADRATIC.razmak;
    for (let k = 0; k < od; k++) {
      // Prazni kvadratići ostaju kao crtica pri dnu, da se vidi dokle razina ide.
      const visina = k < sada ? KVADRATIC.visina : 1;
      razina.fillStyle(oznaka).fillRect(pocetak + k * korak, 3 + KVADRATIC.visina - visina, KVADRATIC.sirina, visina);
    }
  }

  /** Kao pritisak na Enter. */
  potvrdi(): void {
    if (this.aktivan) this.naPotvrdu(this.stavke[this.odabran]!);
  }

  /** Kratak trzaj kulena kad stavka još nije dostupna. */
  odbij(): void {
    this.scene.tweens.killTweensOf(this.kulen);
    this.kulen.x = 4;
    this.scene.tweens.add({ targets: this.kulen, x: 7, duration: 50, yoyo: true, repeat: 2 });
  }
}
