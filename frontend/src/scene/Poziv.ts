import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { PLOCICA } from '../grafika/ploca';
import podaci from '../podaci/poziv.json';
import zavrseci from '../podaci/zavrseci.json';
import { DUBINA } from '../sucelje/dubine';
import { ponudi, type Mogucnost } from '../sucelje/ponudi';
import { PreklopniNaslov } from '../sucelje/PreklopniNaslov';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom, pokaziGumbe } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { Redak } from '../sustavi/razgovori';
import { obrisiIgru } from '../sustavi/spremanje';
import type { PodaciPozornice } from '../sustavi/zavrsetak';
import { glazba, sviraj } from '../sustavi/zvuk';
import { Prica } from './Prica';

/** Kadrovi redom; "kraj" je sama kartica, za one koji preskoče. */
type Kadar = 'kuhinja' | 'dogovor' | 'polazak' | 'ploca' | 'kraj';

const { kuhinja, dogovor, polazak, ploca } = podaci;
const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Svečana glazba iz ormara, prije nego što se splitska vrati. */
const SVECANO = 3300;
const KOFER_KORAK = 1000;
const ZATVOREN = 3;
const STUPACA = ploca.poslije.length;
const RUB = 5;

/** Nakon pisma iz Tokija: tko putuje, s kojim kulenom i zašto to neće biti jednostavno. */
export class Poziv extends Prica {
  private kadar: Kadar = 'kuhinja';
  private odlazi = false;
  /** Dok Mate ne uđe u autobus, kulen mu viri iz ruksaka. */
  private kulenPutuje = true;
  private preskakanje: Phaser.GameObjects.GameObject[] = [];
  /** Na ploči E ili dodir skraćuju čekanje. */
  private pozuri: () => void = () => {};

  constructor() {
    super('Poziv');
  }

  create({ kadar = 'kuhinja' }: { kadar?: Kadar }): void {
    this.kadar = kadar;
    this.odlazi = false;
    this.kulenPutuje = true;
    this.pozuri = () => {};
    if (kadar === 'ploca' || kadar === 'kraj') {
      void this.naPloci(kadar === 'kraj');
      return;
    }
    this.postavi(podaci[kadar].pozornica as PodaciPozornice, kadar === 'kuhinja' ? kuhinja.natpis : '');
    this.dodajPreskakanje();
    void this[kadar]();
  }

  override update(vrijeme: number, delta: number): void {
    if (this.kadar !== 'ploca' && this.kadar !== 'kraj') {
      super.update(vrijeme, delta);
      return;
    }
    if (this.naEsc()) return;
    if (this.kontrole.radnja()) this.pozuri();
  }

  /** Esc preskače scenu, a na kartici s izborom otvara pauzu kao i drugdje. */
  protected override naEsc(): boolean {
    if (this.kontrole.popisOtvoren || this.kadar === 'kraj') return super.naEsc();
    if (!this.kontrole.preskace()) return false;
    void this.idi('kraj');
    return true;
  }

  protected override dodajJozu(x: number, y: number): Phaser.GameObjects.Sprite {
    // Ishodište je između nogu, a ne na sredini šire slike.
    return this.add.sprite(x, y, 'jozo-za-put').setOrigin(8 / 22, 1);
  }

  protected override postotakKulena(): number {
    return this.kulenPutuje ? 100 : 0;
  }

  private dodajPreskakanje(): void {
    pokaziGumbe([]);
    const natpis = napisi(this, 0, 0, igraSeDodirom() ? podaci.preskociDodir : podaci.preskoci, OSNOVNE.krema).setDepth(DUBINA.traka + 1);
    natpis.setX(SIRINA - natpis.width - 6);
    // Polje je veće od natpisa, da ga prst lako pogodi.
    const polje = this.add.zone(natpis.x - 14, 0, SIRINA - natpis.x + 14, 24).setOrigin(0).setDepth(DUBINA.traka + 1);
    this.preskakanje = [natpis, polje];
    polje.setInteractive({ useHandCursor: true });
    polje.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, dogadaj: Phaser.Types.Input.EventData) => {
      dogadaj.stopPropagation();
      void this.idi('kraj');
    });
  }

  private async idi(kadar: Kadar): Promise<void> {
    if (this.odlazi) return;
    this.odlazi = true;
    await this.tama.zatamni();
    this.scene.restart({ kadar });
  }

  /* ---------- Kuhinja tete Kate ---------- */

  private async kuhinja(): Promise<void> {
    await cekaj(this, 2000);
    await this.tama.razvedri();
    await cekaj(this, 500);
    await this.razgovor.prikazi(kuhinja.stol as Redak[]);

    await this.prijedi('kata', kuhinja.ormarX, 1300);
    const ormar = this.predmet('ormar-kata');
    glazba(null);
    await cekaj(this, 400);
    sviraj('skljoc');
    sviraj('svecano');
    ormar.setFrame(1);
    this.pokazi('zraka-ormar');
    const zraka = this.predmet('zraka-ormar').setAlpha(0);
    this.tweens.add({ targets: zraka, alpha: 1, duration: 700 });
    await cekaj(this, 1900);
    ormar.setFrame(2);
    sviraj('novac');
    await cekaj(this, SVECANO - 1900);
    glazba('split');
    await this.razgovor.prikazi(kuhinja.ormar as Redak[]);
    await cekaj(this, 400);
    await this.idi('dogovor');
  }

  private async dogovor(): Promise<void> {
    await cekaj(this, 600);
    await this.razgovor.prikazi(dogovor.plan as Redak[]);
    const zatvoren = this.zatvoriKofer();
    await this.razgovor.prikazi(dogovor.mama as Redak[]);
    await zatvoren;
    await cekaj(this, 900);
    await this.idi('polazak');
  }

  private async zatvoriKofer(): Promise<void> {
    const kofer = this.predmet('kofer-mama');
    for (let kadar = 1; kadar <= ZATVOREN; kadar++) {
      await cekaj(this, KOFER_KORAK);
      kofer.setFrame(kadar);
    }
  }

  /* ---------- Riva ---------- */

  private async polazak(): Promise<void> {
    const camac = this.predmet('camac-stipe').play('camac-mase');
    this.tweens.add({ targets: camac, x: polazak.camac.do, duration: polazak.camac.trajanje });
    this.tweens.add({ targets: this.predmet('kofer-na-putu'), x: polazak.koferViri, delay: 1800, duration: 900, ease: 'Sine.easeInOut' });
    await this.hodaj(polazak.hod);
    await this.razgovor.prikazi(polazak.redci as Redak[]);
    // Jozo uđe prvi, pa Mate za njim.
    this.tweens.add({ targets: this.jozo, x: polazak.ulaz.do, duration: polazak.ulaz.trajanje / 2, onComplete: () => this.jozo.setVisible(false) });
    await this.dovedi(polazak.ulaz);
    this.mate.setVisible(false);
    this.kulenPutuje = false;
    await cekaj(this, 500);
    await this.idi('ploca');
  }

  /** Mate i Jozo zajedno, uvijek istim razmakom. */
  private async hodaj({ do: cilj, trajanje }: { do: number; trajanje: number }): Promise<void> {
    this.tweens.add({ targets: this.jozo, x: this.jozo.x + cilj - this.mate.x, duration: trajanje });
    await this.dovedi({ do: cilj, trajanje });
  }

  private async dovedi({ do: cilj, trajanje }: { do: number; trajanje: number }): Promise<void> {
    this.mate.play('mate-hoda');
    await new Promise<void>((gotovo) => this.tweens.add({ targets: this.mate, x: cilj, duration: trajanje, onComplete: () => gotovo() }));
    this.mate.play('mate-stoji');
  }

  /* ---------- Ploča i kartica "Kraj" ---------- */

  private async naPloci(odmahKartica: boolean): Promise<void> {
    this.kontrole = new Kontrole(this);
    pokaziGumbe([]);
    glazba('split');
    this.add.image(0, 0, 'nebo-noc').setOrigin(0);
    this.add.image(0, 0, 'more-daleko').setOrigin(0).setTint(SVJETLO.noc);

    const sirina = STUPACA * (PLOCICA.sirina + 1) - 1 + RUB * 2;
    const visina = PLOCICA.visina + RUB * 2;
    const okvir = this.add.rectangle(0, 0, sirina, visina, boja(OSNOVNE.ploca)).setOrigin(0).setStrokeStyle(1, boja(OSNOVNE.obrub));
    const naslov = new PreklopniNaslov(this, RUB, RUB, [odmahKartica ? ploca.poslije : ploca.prije], STUPACA);
    const tekst = napisi(this, sirina / 2, visina + 6, ploca.tekst, OSNOVNE.krema)
      .setOrigin(0.5, 0)
      .setCenterAlign()
      .setDropShadow(1, 1, boja(OSNOVNE.obrub), 1)
      .setVisible(odmahKartica);
    const cijela = this.add.container(Math.round((SIRINA - sirina) / 2), odmahKartica ? ploca.yUzKarticu : ploca.y, [okvir, naslov, tekst]);
    this.tama = new Zatamnjenje(this, true);

    if (!odmahKartica) {
      this.dodajPreskakanje();
      this.input.on('pointerdown', () => this.pozuri());
      await this.pricekaj(2600);
      sviraj('brodska-sirena');
      naslov.okreni([ploca.poslije]);
      await cekaj(this, manjePokreta() ? 300 : 1700);
      tekst.setVisible(true);
      await cekaj(this, 400);
      await this.pricekaj(4500);
      if (this.odlazi) return;
      this.kadar = 'kraj';
      for (const dio of this.preskakanje) dio.destroy();
      this.tweens.add({ targets: cijela, y: ploca.yUzKarticu, duration: 300, ease: 'Sine.easeInOut' });
    }
    await this.kartica();
  }

  private pricekaj(ms: number): Promise<void> {
    return new Promise((gotovo) => {
      this.pozuri = gotovo;
      this.time.delayedCall(ms, gotovo);
    });
  }

  private async kartica(): Promise<void> {
    // Put je gotov, pa se više nema što nastaviti.
    obrisiIgru();
    const { naslov, tekst, upis, gumb } = zavrseci.spica.kraj;
    const adresa: string = podaci.nastavakAdresa;
    const mogucnosti: Mogucnost<'nastavak' | 'upis' | 'izbornik'>[] = [
      { id: 'upis', natpis: upis },
      { id: 'izbornik', natpis: gumb },
    ];
    if (adresa) mogucnosti.unshift({ id: 'nastavak', natpis: podaci.nastavakGumb });
    // Uz tri mogućnosti na ploči više nema mjesta za tekst.
    const kartica = { naslov, tekst: adresa ? undefined : tekst, bezGumba: true, mogucnosti };
    let odabir = await ponudi(this, this.kontrole, kartica);
    // Nastavak se otvara zasebno, da upis na ljestvicu i dalje čeka.
    while (odabir === 'nastavak') {
      window.open(adresa, '_blank', 'noopener');
      odabir = await ponudi(this, this.kontrole, kartica);
    }
    await this.tama.zatamni();
    this.scene.start(odabir === 'upis' ? 'Upis' : 'Izbornik');
  }
}
