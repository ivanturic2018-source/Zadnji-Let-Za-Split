import { ljestvica, type Plasman } from '../api/ljestvica';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_KOMENTARA as PLOCA } from '../grafika/registar';
import tekstovi from '../podaci/ljestvica.json';
import { PoljeZaUnos } from '../sucelje/PoljeZaUnos';
import { Popis } from '../sucelje/Popis';
import { cekaj } from '../sucelje/Zatamnjenje';
import { SIRINA } from '../sustavi/ekran';
import { sviraj } from '../sustavi/zvuk';
import { Obrazac } from './Obrazac';

const { komentar: t } = tekstovi;
const RUB = 10;
const REDAKA = 5;
const HVALA_TRAJE = 1100;

interface Ulaz {
  moj: Plasman;
  nadimak: string;
}

/** Tko se upisao na ljestvicu može ostaviti i komentar na igru. Polje je visoko, da ga tipkovnica mobitela ne sakrije. */
export class Komentar extends Obrazac {
  private ulaz!: Ulaz;
  private polje!: PoljeZaUnos;

  constructor() {
    super('Komentar');
  }

  create(ulaz: Ulaz): void {
    this.ulaz = ulaz;
    this.pripremi();
    const x = (SIRINA - PLOCA.sirina) / 2;
    const y = PLOCA.nosac;
    this.add.image(x, 0, 'ploca-komentara').setOrigin(0);
    napisi(this, x + RUB, y + 4, t.naslov, OSNOVNE.zlatna);
    const popis = new Popis(
      this,
      x + 4,
      y + 88,
      PLOCA.sirina - 8,
      [
        { id: 'posalji', natpis: t.posalji },
        { id: 'preskoci', natpis: t.preskoci },
      ],
      ({ id }) => {
        if (id === 'posalji') void this.posalji();
        else this.preskoci();
      },
    );
    this.poruka = napisi(this, x + RUB, y + 118, t.uputa, OSNOVNE.plocaTekst);
    this.polje = new PoljeZaUnos(this, x + RUB, y + 20, PLOCA.sirina - 2 * RUB, t.do, t.polje, () => popis.potvrdi(), REDAKA);
  }

  private async posalji(): Promise<void> {
    if (this.salje) return;
    const komentar = this.polje.vrijednost;
    if ([...komentar].length < t.od) {
      this.reci(t.duljina, true);
      return;
    }
    this.salje = true;
    this.reci(t.salje);
    const odgovor = await ljestvica.komentiraj(this.ulaz.nadimak, komentar);
    // Igrač je u međuvremenu mogao preskočiti.
    if (!this.scene.isActive()) return;
    if (odgovor.vrsta === 'ok') {
      sviraj('uspjeh');
      this.reci(t.hvala);
      await cekaj(this, HVALA_TRAJE);
      this.preskoci();
      return;
    }
    this.salje = false;
    this.reci(odgovor.vrsta === 'odbijeno' ? odgovor.greska : t.nedostupno, true);
  }

  protected preskoci(): void {
    this.scene.start('Ljestvica', { moj: this.ulaz.moj });
  }
}
