import { greskaNadimka, ljestvica, rezultatIz } from '../api/ljestvica';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_POSTAVKI as PLOCA } from '../grafika/registar';
import tekstovi from '../podaci/ljestvica.json';
import { PoljeZaUnos } from '../sucelje/PoljeZaUnos';
import { Popis } from '../sucelje/Popis';
import { izracunajBodove } from '../sustavi/bodovi';
import { SIRINA } from '../sustavi/ekran';
import { igra } from '../sustavi/stanje';
import { sviraj } from '../sustavi/zvuk';
import { Obrazac } from './Obrazac';

const { upis } = tekstovi;

/** Nakon špice igrač može upisati nadimak i poslati rezultat, ili to preskočiti. */
export class Upis extends Obrazac {
  private polje!: PoljeZaUnos;

  constructor() {
    super('Upis');
  }

  create(): void {
    this.pripremi();
    const x = (SIRINA - PLOCA.sirina) / 2;
    const y = PLOCA.nosac;
    this.add.image(x, 0, 'ploca-postavki').setOrigin(0);
    napisi(this, x + 24, y + 5, upis.naslov, OSNOVNE.zlatna);
    const bodovi = `${izracunajBodove(igra.sada).ukupno}`;
    napisi(this, x + 24, y + 18, upis.bodova.replace('{bodovi}', bodovi), OSNOVNE.krema);
    this.poruka = napisi(this, x + 24, y + 87, upis.uputa, OSNOVNE.plocaTekst)
      .setLineSpacing(-1)
      .setMaxWidth(PLOCA.sirina - 34);

    const stavke = [
      { id: 'posalji', natpis: upis.posalji },
      { id: 'preskoci', natpis: upis.preskoci },
    ];
    const popis = new Popis(this, x + 4, y + 56, PLOCA.sirina - 8, stavke, ({ id }) => {
      if (id === 'posalji') void this.posalji();
      else this.preskoci();
    });
    this.polje = new PoljeZaUnos(this, x + 24, y + 35, PLOCA.sirina - 48, tekstovi.nadimak.do, upis.polje, () =>
      popis.potvrdi(),
    );
  }

  private async posalji(): Promise<void> {
    if (this.salje) return;
    const nadimak = this.polje.vrijednost;
    const greska = greskaNadimka(nadimak);
    if (greska) {
      this.reci(greska, true);
      return;
    }
    this.salje = true;
    this.reci(upis.salje);
    const odgovor = await ljestvica.posalji(rezultatIz(igra.sada, nadimak));
    this.salje = false;
    // Igrač je u međuvremenu mogao preskočiti.
    if (!this.scene.isActive()) return;
    if (odgovor.vrsta === 'ok') {
      sviraj('uspjeh');
      this.scene.start('Komentar', { moj: odgovor.podaci, nadimak });
    } else {
      this.reci(odgovor.vrsta === 'odbijeno' ? odgovor.greska : upis.nedostupno, true);
    }
  }

  protected preskoci(): void {
    this.scene.start('Izbornik');
  }
}
