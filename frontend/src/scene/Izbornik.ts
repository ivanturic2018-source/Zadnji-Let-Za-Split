import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { SVJETLO } from '../grafika/palete';
import { PLOCA_IZBORNIKA as PLOCA } from '../grafika/registar';
import tekstovi from '../podaci/izbornik.json';
import karta from '../podaci/karta.json';
import { ponudi } from '../sucelje/ponudi';
import { Popis, type Stavka } from '../sucelje/Popis';
import { Snijeg } from '../sucelje/Snijeg';
import { PreklopniNaslov } from '../sucelje/PreklopniNaslov';
import { Zatamnjenje } from '../sucelje/Zatamnjenje';
import { pokaziGumbe } from '../sustavi/dodir';
import { manjePokreta } from '../sustavi/ekran';
import { ucitajIgru, type SpremljenaIgra, type Zapis } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ODJECA, otkljucana } from '../sustavi/odjeca';
import { popuni } from '../sustavi/tekst';
import { danISat } from '../sustavi/vrijeme';
import { nakonMiniIgre } from '../sustavi/tajna';
import { valutaU } from '../sustavi/valuta';
import { dolazakU, imaVoznju, nazivMjesta } from '../sustavi/voznje';
import { prosaoIgru, ucitajZbirku } from '../sustavi/zbirka';
import { zavrseci } from '../sustavi/zavrsetak';
import { glazba } from '../sustavi/zvuk';

const PLOCA_X = 8;
const STUPACA = 11;
/** Tko i što čeka uz avion; y je donji rub. */
const MATE = { x: 194, y: 158 };
const KOLICA = { x: 210, y: 159 };
const JOZO = { x: 262, y: 158 };
const AVION = { x: 146, y: 150 };

interface StavkaIzbornika extends Stavka {
  opis: string;
}

/** Glavni izbornik je ploča polazaka na zasniježenom aerodromu, a avion još čeka. */
export class Izbornik extends Phaser.Scene {
  private zapis!: Zapis;
  private ploca!: Phaser.GameObjects.Container;
  private popis!: Popis<StavkaIzbornika>;
  private opis!: Phaser.GameObjects.BitmapText;
  private tama!: Zatamnjenje;
  private snijeg!: Snijeg;

  constructor() {
    super('Izbornik');
  }

  create(): void {
    pokaziGumbe([]);
    glazba('izbornik');
    this.zapis = ucitajIgru();

    this.dodajAerodrom();

    this.opis = napisi(this, PLOCA_X + 2, 156, '', OSNOVNE.krema).setLineSpacing(-1);
    this.ploca = this.add.container(PLOCA_X, 0);
    this.ploca.add(this.add.image(0, 0, 'ploca-izbornika').setOrigin(0));
    this.ploca.add(this.add.image(0, PLOCA.nosac - 7, 'snijeg-na-ploci').setOrigin(0));
    this.ploca.add(new PreklopniNaslov(this, 7, PLOCA.nosac + 5, tekstovi.naslov, STUPACA));
    this.popis = new Popis(
      this,
      4,
      PLOCA.nosac + 44,
      PLOCA.sirina - 8,
      this.stavke(),
      ({ id }) => void this.odabrano(id),
      ({ opis }) => this.opis.setText(opis),
    );
    this.ploca.add(this.popis);
    // Tko ima spremljenu igru najčešće je želi nastaviti.
    if (this.zapis.vrsta === 'igra') this.popis.istakni('nastavi');
    this.tama = new Zatamnjenje(this);
  }

  override update(_vrijeme: number, delta: number): void {
    this.snijeg.osvjezi(Math.min(delta, 50) / 1000);
  }

  /** Zora, pista i avion; kulen se vozi na kolicima kao prvak, a Mate ga čuva. */
  private dodajAerodrom(): void {
    const { zora } = SVJETLO;
    this.add.image(0, 0, 'nebo-zora').setOrigin(0);
    this.add.image(0, 0, 'aerodrom-daleko').setOrigin(0).setTint(zora);
    this.add.image(0, 0, 'aerodrom-pista').setOrigin(0).setTint(zora);
    const avion = this.add.sprite(AVION.x, AVION.y, 'avion', 0).setOrigin(0, 1).setTint(zora);
    if (!manjePokreta()) avion.playAfterDelay('pilot-mase', 2500);
    this.snijeg = new Snijeg(this, 0, 150);
    // Mate čeka u odjeći koju je igrač odabrao.
    this.add.sprite(MATE.x, MATE.y, 'mate').setOrigin(0.5, 1).play('mate-stoji');
    this.add.image(KOLICA.x, KOLICA.y, 'kolica-kulen').setOrigin(0, 1);
    this.add.sprite(JOZO.x, JOZO.y, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true);
  }

  private stavke(): StavkaIzbornika[] {
    return tekstovi.stavke.map((stavka) => {
      if (stavka.id === 'nastavi') return { ...stavka, ...this.opisSpremljene() };
      // Vidi se od početka, da igrač zna da ga nešto čeka.
      if (stavka.id === 'tajna' && !prosaoIgru()) return { ...stavka, ...tekstovi.zakljucano, nedostupna: true };
      if (stavka.id === 'suveniri') {
        const { suveniri, zavrseci: otkljucani } = ucitajZbirku();
        // Tajni suvenir nije u ovom zbroju, da se ne oda.
        const broj = karta.ruta.filter(({ mjesto }) => suveniri.includes(mjesto)).length + otkljucani.length;
        const ukupno = karta.ruta.length + zavrseci.length;
        return { ...stavka, stanje: stavka.stanje!.replace('{broj}', `${broj}`).replace('{ukupno}', `${ukupno}`) };
      }
      if (stavka.id === 'odjeca') {
        const vrijednosti = { broj: ODJECA.filter(otkljucana).length, ukupno: ODJECA.length };
        return { ...stavka, stanje: popuni(stavka.stanje!, vrijednosti) };
      }
      return stavka;
    });
  }

  private opisSpremljene(): Pick<StavkaIzbornika, 'stanje' | 'opis' | 'nedostupna'> {
    const { nema, ostecena, igra: predlozak, dolazak, usred, voznja, trk } = tekstovi.nastavi;
    const { zapis } = this;
    if (zapis.vrsta === 'nema') return { ...nema, nedostupna: true };
    if (zapis.vrsta === 'ostecena') return { ...ostecena, nedostupna: true };
    const { mjesto, gotovaMiniIgra, x, stanje } = zapis;
    const uMjestu = x === undefined ? dolazak : usred;
    const opis = predlozak
      .replace('{vrijeme}', danISat(stanje.minute))
      .replace('{novac}', `${stanje.novac}`)
      .replace('{valuta}', valutaU(mjesto))
      .replace('{kulen}', `${stanje.kulen}`)
      .replace('{kamo}', !gotovaMiniIgra ? uMjestu : imaVoznju(mjesto) ? voznja : trk);
    return { stanje: nazivMjesta(mjesto), opis };
  }

  private async odabrano(id: string): Promise<void> {
    const { zapis } = this;
    if (id === 'suveniri') {
      this.scene.start('Zbirka');
    } else if (id === 'odjeca') {
      this.scene.start('Garderoba');
    } else if (id === 'tajna' && prosaoIgru()) {
      this.scene.start('Tajna');
    } else if (id === 'ljestvica') {
      this.scene.start('Ljestvica');
    } else if (id === 'postavke') {
      this.scene.launch('Postavke', { iz: this.scene.key });
      this.scene.pause();
    } else if (id === 'nova') {
      if (zapis.vrsta !== 'igra' || (await this.pitaj('zamjena'))) await this.novaIgra();
    } else if (id === 'nastavi' && zapis.vrsta === 'igra') {
      await this.nastavi(zapis);
    } else if (id === 'nastavi' && zapis.vrsta === 'ostecena') {
      if (await this.pitaj('ostecena')) await this.novaIgra();
    } else {
      this.popis.odbij();
    }
  }

  private async pitaj(sto: 'zamjena' | 'ostecena'): Promise<boolean> {
    const { naslov, tekst, da, ne } = tekstovi[sto];
    const { zapis } = this;
    await this.pomakniPlocu(true);
    const mogucnosti = [
      { id: 'da', natpis: da },
      { id: 'ne', natpis: ne },
    ] as const;
    const odabir = await ponudi(this, { popisOtvoren: false }, {
      naslov: naslov.replace('{mjesto}', zapis.vrsta === 'igra' ? nazivMjesta(zapis.mjesto) : ''),
      tekst,
      // Spremljenu igru ne smije zamijeniti slučajan dvostruki pritisak.
      mogucnosti: sto === 'zamjena' ? [mogucnosti[1], mogucnosti[0]] : [...mogucnosti],
    });
    if (odabir === 'ne') await this.pomakniPlocu(false);
    return odabir === 'da';
  }

  private async novaIgra(): Promise<void> {
    igra.novaIgra();
    await this.pomakniPlocu(true);
    await this.tama.zatamni();
    this.scene.start('Uvod');
  }

  private async nastavi({ mjesto, gotovaMiniIgra, x, stanje }: SpremljenaIgra): Promise<void> {
    igra.ucitaj(stanje);
    await this.pomakniPlocu(true);
    await this.tama.zatamni();
    if (!gotovaMiniIgra) this.scene.start(...dolazakU(mjesto, { uvod: mjesto === 'dublin' && x === undefined, x }));
    else this.scene.start(...nakonMiniIgre(mjesto));
  }

  /** Ploča se povuče iznad ekrana ili opet spusti; dok je nema, popis ne prima pritiske. */
  private pomakniPlocu(gore: boolean): Promise<void> {
    this.popis.zakljucaj();
    this.opis.setVisible(!gore);
    const y = gore ? -(PLOCA.visina + PLOCA.nosac + 4) : 0;
    if (this.ploca.y === y) return Promise.resolve();
    return new Promise((gotovo) =>
      this.tweens.add({
        targets: this.ploca,
        y,
        duration: 450,
        ease: gore ? 'Back.easeIn' : 'Back.easeOut',
        onComplete: () => {
          this.popis.zakljucaj(gore);
          gotovo();
        },
      }),
    );
  }
}
