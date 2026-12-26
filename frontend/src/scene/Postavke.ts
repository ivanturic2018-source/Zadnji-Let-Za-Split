import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_POSTAVKI as PLOCA } from '../grafika/registar';
import tekstovi from '../podaci/postavke.json';
import { Popis, type Stavka } from '../sucelje/Popis';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { BRZINE_TEKSTA, NAJGLASNIJE, postavke, promijeniPostavke, slovaUSekundi } from '../sustavi/postavke';
import { sviraj } from '../sustavi/zvuk';

interface StavkaPostavki extends Stavka {
  opis: string;
}

/** Ploča s postavkama preko izbornika ili zaustavljene igre. Svaka promjena vrijedi odmah. */
export class Postavke extends Phaser.Scene {
  /** Scena koja čeka ispod: izbornik ili igra u pauzi. */
  private iz = '';
  private popis!: Popis<StavkaPostavki>;
  private opis!: Phaser.GameObjects.BitmapText;
  /** Opis, već prelomljen; pri promjeni brzine teksta ispisuje se slovo po slovo. */
  private cijeli = '';
  private ispisano = 0;

  constructor() {
    super('Postavke');
  }

  create({ iz }: { iz: string }): void {
    this.iz = iz;
    pokaziGumbe([]);
    this.scene.bringToTop();
    const boja = Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color;
    this.add.rectangle(0, 0, SIRINA, VISINA, boja, 0.55).setOrigin(0).setInteractive();

    const x = (SIRINA - PLOCA.sirina) / 2;
    const y = PLOCA.nosac;
    this.add.image(x, 0, 'ploca-postavki').setOrigin(0);
    napisi(this, x + 24, y + 6, tekstovi.naslov, OSNOVNE.krema);
    const redY = y + 22;
    this.opis = napisi(this, x + 24, redY + tekstovi.stavke.length * 13 + 3, '', OSNOVNE.plocaTekst).setLineSpacing(-1);

    this.popis = new Popis(
      this,
      x + 4,
      redY,
      PLOCA.sirina - 8,
      tekstovi.stavke.map((stavka) => ({ ...stavka, ...this.prikaz(stavka.id) })),
      ({ id }) => (id === 'natrag' ? this.natrag() : this.promijeni(id, 1, true)),
      ({ opis }) => this.opisi(opis),
      ({ id }, smjer) => this.promijeni(id, smjer, false),
    );
    this.input.keyboard!.on('keydown-ESC', (dogadaj: KeyboardEvent) => {
      if (!dogadaj.repeat && preuzmi(dogadaj)) this.natrag();
    });
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.ispisano >= this.cijeli.length) return;
    this.ispisano += (Math.min(delta, 50) / 1000) * slovaUSekundi();
    this.opis.setText(this.cijeli.slice(0, Math.floor(this.ispisano)));
  }

  private opisi(tekst: string, odPocetka = false): void {
    this.opis.setMaxWidth(PLOCA.sirina - 34).setText(tekst);
    this.cijeli = this.opis.getTextBounds().wrappedText;
    this.opis.setMaxWidth(0).setText(odPocetka ? '' : this.cijeli);
    this.ispisano = odPocetka ? 0 : this.cijeli.length;
  }

  /** Kako se trenutna vrijednost vidi na desnom rubu retka. */
  private prikaz(id: string): Pick<Stavka, 'stanje' | 'razina'> {
    const { glazba, zvukovi, brzinaTeksta, lakseMiniIgre } = postavke();
    const glasnoca = (sada: number) =>
      sada ? { razina: { sada, od: NAJGLASNIJE }, stanje: undefined } : { razina: undefined, stanje: tekstovi.iskljuceno };
    if (id === 'glazba') return glasnoca(glazba);
    if (id === 'zvukovi') return glasnoca(zvukovi);
    if (id === 'brzinaTeksta') return { stanje: brzinaTeksta };
    if (id === 'lakseMiniIgre') return { stanje: lakseMiniIgre ? tekstovi.da : tekstovi.ne };
    return {};
  }

  /** @param uKrug E i dodir nakon najveće vrijednosti kreću od najmanje; strelice stanu. */
  private promijeni(id: string, smjer: -1 | 1, uKrug: boolean): void {
    const iduci = (sada: number, ukupno: number) =>
      uKrug ? (sada + smjer + ukupno) % ukupno : Phaser.Math.Clamp(sada + smjer, 0, ukupno - 1);
    if (id === 'glazba' || id === 'zvukovi') {
      promijeniPostavke({ [id]: iduci(postavke()[id], NAJGLASNIJE + 1) });
      if (id === 'zvukovi') sviraj('novac');
    } else if (id === 'brzinaTeksta') {
      const sada = BRZINE_TEKSTA.indexOf(postavke().brzinaTeksta);
      promijeniPostavke({ brzinaTeksta: BRZINE_TEKSTA[iduci(sada, BRZINE_TEKSTA.length)]! });
      this.opisi(tekstovi.stavke.find((stavka) => stavka.id === id)!.opis, true);
    } else if (id === 'lakseMiniIgre') {
      promijeniPostavke({ lakseMiniIgre: !postavke().lakseMiniIgre });
    } else {
      return;
    }
    this.popis.promijeni(id, this.prikaz(id));
  }

  private natrag(): void {
    if (this.iz === 'Izbornik') {
      this.scene.resume(this.iz);
      this.scene.stop();
    } else {
      this.scene.start('Pauza', { iz: this.iz });
    }
  }
}
