import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { IKONA, KULEN_DUGI } from '../grafika/sucelje';
import type { Stanje } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import { danISat, doLeta, naVrijeme, trajanje, vazeciRok } from '../sustavi/vrijeme';
import { sviraj } from '../sustavi/zvuk';
import { DUBINA } from './dubine';

const X = { sat: 5, rok: 58, novac: 149, energija: 188, kulen: 246 };
const SIRINA_ENERGIJE = 26;
const TRAJANJE_PROMJENE = 900;
/** Nakon ovoliko vremena iznosi ispod trake nestanu i ne smetaju idućoj ploči. */
export const PRIKAZ_RAZLIKE = 1250;

type Brojke = Pick<Stanje, 'minute' | 'novac' | 'energija' | 'kulen'>;

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const predznak = (broj: number) => (broj > 0 ? `+${broj}` : `${broj}`);

/** Vrijeme, novac, energija i kulen na vrhu ekrana. Sama prati promjene stanja. */
export class TrakaStanja extends Phaser.GameObjects.Container {
  /** Brojke koje su trenutno prikazane; pri promjeni klize prema pravima. */
  private readonly prikaz: Brojke;
  private readonly sat: Phaser.GameObjects.BitmapText;
  private readonly rok: Phaser.GameObjects.BitmapText;
  private readonly novac: Phaser.GameObjects.BitmapText;
  private readonly energija: Phaser.GameObjects.BitmapText;
  private readonly crtaEnergije: Phaser.GameObjects.Rectangle;
  private readonly kulen: Phaser.GameObjects.BitmapText;
  private readonly mjerac: Phaser.GameObjects.Image;
  private readonly rez: Phaser.GameObjects.Image;

  /** @param samoSat Zadani sat bez odbrojavanja do leta, za scene nakon njega. */
  constructor(scena: Phaser.Scene, private readonly samoSat = '') {
    super(scena, 0, 0);
    scena.add.existing(this);

    const slika = (x: number, y: number, ime: string, kadar?: number) => {
      const nova = scena.add.image(x, y, ime, kadar).setOrigin(0);
      this.add(nova);
      return nova;
    };
    const tekst = (x: number) => {
      const novi = napisi(scena, x, 0, '', OSNOVNE.krema);
      this.add(novi);
      return novi;
    };

    slika(0, 0, 'traka');
    this.sat = tekst(X.sat).setTint(boja(OSNOVNE.zlatna));
    this.rok = tekst(X.rok);

    slika(X.novac, 2, 'ikone', IKONA.novac);
    this.novac = tekst(X.novac + 11);

    slika(X.energija, 2, 'ikone', IKONA.energija);
    this.add(scena.add.rectangle(X.energija + 10, 3, SIRINA_ENERGIJE + 2, 7, boja(OSNOVNE.obrub)).setOrigin(0));
    this.crtaEnergije = scena.add.rectangle(X.energija + 11, 4, SIRINA_ENERGIJE, 5, 0xffffff).setOrigin(0);
    this.add(this.crtaEnergije);
    this.energija = tekst(X.energija + 41);

    slika(X.kulen, 2, 'kulen-mjerac', 1);
    this.mjerac = slika(X.kulen, 2, 'kulen-mjerac', 0);
    this.rez = slika(X.kulen, 2, 'kulen-rez');
    this.kulen = tekst(X.kulen + KULEN_DUGI.sirina + 2);

    const { minute, novac, energija, kulen } = igra.sada;
    this.prikaz = { minute, novac, energija, kulen };
    this.osvjezi();

    this.setDepth(DUBINA.traka).setScrollFactor(0);
    igra.on('promjena', this.naPromjenu, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => igra.off('promjena', this.naPromjenu, this));
  }

  private naPromjenu(novo: Stanje, staro: Stanje): void {
    if (vazeciRok(novo) !== vazeciRok(staro)) {
      this.pokaziRazliku(X.rok, `+${trajanje(vazeciRok(novo) - vazeciRok(staro))}`, '#c9f08a');
      this.osvjezi();
    }
    const { minute, novac, energija, kulen } = novo;
    const razlika = {
      minute: minute - staro.minute,
      novac: novac - staro.novac,
      energija: energija - staro.energija,
      kulen: kulen - staro.kulen,
    };
    if (!Object.values(razlika).some(Boolean)) return;
    if (razlika.novac) sviraj('novac');
    if (razlika.kulen < 0) sviraj('kulen');

    if (razlika.minute) this.pokaziRazliku(X.sat, `+${trajanje(razlika.minute)}`, OSNOVNE.krema);
    if (razlika.novac) this.pokaziRazliku(X.novac, `${predznak(razlika.novac)} ${igra.valuta}`, this.bojaRazlike(razlika.novac));
    if (razlika.energija) this.pokaziRazliku(X.energija, predznak(razlika.energija), this.bojaRazlike(razlika.energija));
    if (razlika.kulen) this.pokaziRazliku(X.kulen, `${predznak(razlika.kulen)} %`, this.bojaRazlike(razlika.kulen));

    this.scene.tweens.killTweensOf(this.prikaz);
    this.scene.tweens.add({
      targets: this.prikaz,
      minute,
      novac,
      energija,
      kulen,
      duration: TRAJANJE_PROMJENE,
      ease: 'Cubic.easeOut',
      onUpdate: () => this.osvjezi(),
      onComplete: () => this.osvjezi(),
    });
  }

  private bojaRazlike(broj: number): string {
    return broj > 0 ? '#c9f08a' : '#ffb3a0';
  }

  /** Iznos promjene nakratko sklizne ispod brojke na koju se odnosi. */
  private pokaziRazliku(x: number, iznos: string, bojaTeksta: string): void {
    const natpis = napisi(this.scene, x, 12, iznos, bojaTeksta).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1);
    this.addAt(natpis, 0);
    this.scene.tweens.add({ targets: natpis, y: 16, duration: 200, ease: 'Quad.easeOut' });
    this.scene.tweens.add({
      targets: natpis,
      alpha: 0,
      delay: 1000,
      duration: 200,
      onComplete: () => natpis.destroy(),
    });
  }

  private osvjezi(): void {
    const minute = Math.round(this.prikaz.minute);
    const energija = Math.round(this.prikaz.energija);
    const kulen = Math.round(this.prikaz.kulen);

    this.sat.setText(this.samoSat || danISat(minute));
    const rok = vazeciRok(igra.sada);
    this.rok.setText(this.samoSat ? '' : doLeta(minute, rok)).setTint(boja(naVrijeme(minute, rok) ? OSNOVNE.krema : '#ffb3a0'));
    this.novac.setText(`${Math.round(this.prikaz.novac)} ${igra.valuta}`);

    this.energija.setText(`${energija}`);
    this.crtaEnergije.width = Math.ceil((SIRINA_ENERGIJE * energija) / 100);
    this.crtaEnergije.setFillStyle(boja(energija > 50 ? '#8fd04f' : energija > 25 ? OSNOVNE.zlatna : '#e8392f'));

    this.kulen.setText(`${kulen} %`);
    const duljina = Math.round((KULEN_DUGI.sirina * kulen) / 100);
    this.mjerac.setCrop(0, 0, duljina, KULEN_DUGI.visina);
    this.rez.setVisible(kulen > 0 && kulen < 100).setX(X.kulen + Math.max(0, duljina - 3));
  }
}
