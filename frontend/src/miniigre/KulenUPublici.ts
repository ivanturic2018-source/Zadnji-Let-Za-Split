import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { GOMILA } from '../grafika/liverpool';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { POLJE, Publika, SKOK, type DogadajPublike } from '../sustavi/publika';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Publika skoči na svaku dobu glazbe. */
const DOBA = 60 / 152;
const DOBRI: DogadajPublike[] = ['ulovljen', 'cilj'];

/** Rex je kulen bacio u publiku, a Mate surfa za njim preko tri tisuće ljudi. */
export class KulenUPublici extends MiniIgra<'publika'> {
  private publika!: Publika;
  private gomila: Phaser.GameObjects.Image[] = [];
  private rupe!: Phaser.GameObjects.Graphics;
  private transparenti: Phaser.GameObjects.Image[] = [];
  private maramice: Phaser.GameObjects.Image[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private sjena!: Phaser.GameObjects.Ellipse;
  private kulen!: Phaser.GameObjects.Image;
  private sjenaKulena!: Phaser.GameObjects.Ellipse;
  private rex!: Phaser.GameObjects.Sprite;
  private oznake!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisPadovi!: Phaser.GameObjects.BitmapText;
  private natpisUhvati!: Phaser.GameObjects.Container;

  constructor() {
    super('publika');
  }

  protected pripremi(): void {
    this.publika = new Publika(this.podaci);
    const { duljina } = this.podaci;
    this.cameras.main.setBounds(0, 0, duljina, VISINA);
    this.add.rectangle(0, 0, duljina, VISINA, boja('#1c1030')).setOrigin(0);
    this.gomila = [];
    for (let x = 48; x < duljina; x += GOMILA.sirina) this.gomila.push(this.add.image(x, POLJE.gore - 4, 'gomila-gore', 0).setOrigin(0).setTint(0x9488c4));
    this.rupe = this.add.graphics().setDepth(1);
    this.add.image(0, POLJE.gore - 8, 'pozornica-gore').setOrigin(0).setDepth(2);
    this.rex = this.add.sprite(26, 104, 'lik-rex').setOrigin(0.5, 1).setDepth(3).play('rex-stoji');
    this.add.sprite(12, 126, 'lik-mags').setOrigin(0.5, 1).setDepth(3).play('mags-stoji');
    this.add.sprite(26, 57, 'jozo', 0).setOrigin(0.5, 1).setDepth(3);
    this.transparenti = this.publika.transparenti.map(() => this.add.image(0, 0, 'transparent-gore').setDepth(4));
    this.maramice = this.publika.maramice.map(() => this.add.image(0, 0, 'maramica-gore').setDepth(4));
    this.sjenaKulena = this.add.ellipse(0, 0, 12, 5, 0x120a22, 0.55).setDepth(5);
    this.sjena = this.add.ellipse(0, 0, 20, 8, 0x120a22, 0.55).setDepth(5);
    this.mate = this.add.sprite(0, 0, 'mate').setDepth(6).play('mate-stoji');
    this.kulen = this.add.image(0, 0, 'kulen').setDepth(7);
    this.oznake = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisPadovi = natpis(0);
    this.natpisUhvati = this.plocica(this.podaci.natpisi.uhvati, OSNOVNE.zlatna).setVisible(false);
    this.postavi();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { smjer, smjerOkomito } = this.kontrole;
    if (smjer) this.mate.setFlipX(smjer < 0);
    for (const dogadaj of this.publika.osvjezi(dt, smjer, smjerOkomito, this.kontrole.radnja())) this.javi(dogadaj);
    this.postavi();
    if (!this.publika.gotovo) return;
    this.natpisUhvati.setVisible(false);
    this.zavrsi(this.publika.ocjena);
  }

  /** Dok bend svira, a ne nakon mini igre: koncert dolazi prije karte. */
  protected override kamoDalje(): [scena: string, ulaz?: object] {
    return ['Koncert', { mjesto: this.mjesto }];
  }

  private javi(dogadaj: DogadajPublike): void {
    if (dogadaj === 'istek') return;
    const { x, y } = dogadaj === 'baceno' ? this.publika.kulen : this.publika;
    if (dogadaj === 'skok') sviraj('korak', 1.6);
    else if (dogadaj === 'baceno') sviraj('razgovor', 1.5);
    else if (DOBRI.includes(dogadaj)) sviraj(dogadaj === 'cilj' ? 'navijanje' : 'pogodak');
    else sviraj('promasaj');
    if (dogadaj === 'cilj') this.rex.play('rex-trci');
    if (dogadaj === 'rupa' || dogadaj === 'transparent') this.cameras.main.shake(130, 0.006);
    if (dogadaj !== 'skok') this.iskoci(x, y, this.podaci.natpisi[dogadaj], DOBRI.includes(dogadaj) ? OSNOVNE.zlatna : dogadaj === 'baceno' ? OSNOVNE.krema : '#ffb3a0');
  }

  /** Natpis na tamnoj pločici, jer se preko tolikih glava inače ne pročita. Ishodište je na sredini donjeg ruba. */
  private plocica(tekst: string, hex: string): Phaser.GameObjects.Container {
    const natpis = napisi(this, 0, -13, tekst, hex);
    natpis.x = -Math.round(natpis.width / 2);
    const podloga = this.add.rectangle(natpis.x - 4, -12, natpis.width + 8, 12, boja(OSNOVNE.plocaTamna), 0.88).setOrigin(0);
    return this.add.container(0, 0, [podloga, natpis]).setSize(natpis.width + 8, 12).setDepth(DUBINA.oznake);
  }

  private iskoci(x: number, y: number, tekst: string, hex: string): void {
    const naEkranu = x - this.cameras.main.scrollX;
    if (naEkranu < -10 || naEkranu > SIRINA + 10) return;
    const znak = this.plocica(tekst, hex).setScrollFactor(0);
    znak.y = Math.max(50, Math.round(y) - 16);
    znak.x = Math.round(Phaser.Math.Clamp(naEkranu, znak.width / 2 + 4, SIRINA - znak.width / 2 - 4));
    this.tweens.add({ targets: znak, y: znak.y - 12, alpha: { from: 1, to: 0 }, delay: 400, duration: 500, onComplete: () => znak.destroy() });
  }

  /* ---------- Crtanje ---------- */

  private postavi(): void {
    const { publika } = this;
    const { x, y, kulen, vrijeme, skok, lezi } = publika;
    // Pogled je malo ispred Mate: prema kulenu, a na povratku prema pozornici.
    const ispred = publika.ima ? -40 : 30;
    const zeli = Phaser.Math.Clamp(x + ispred - SIRINA / 2, 0, this.podaci.duljina - SIRINA);
    const kamera = this.cameras.main;
    kamera.scrollX = vrijeme ? Math.round(Phaser.Math.Linear(kamera.scrollX, zeli, 0.12)) : Math.round(zeli);
    if (!manjePokreta()) for (const slika of this.gomila) slika.setFrame(Math.floor(vrijeme / DOBA) % 2);

    const visina = skok ? Math.sin((1 - skok / SKOK.trajanje) * Math.PI) * 12 : 0;
    const njihaj = lezi ? 0 : Math.round(Math.sin(vrijeme * 9));
    this.sjena.setPosition(Math.round(x), Math.round(y) + 6);
    this.mate
      .setPosition(Math.round(x), Math.round(y - visina) + njihaj)
      // Surfa na trbuhu, glavom naprijed; na podu leži na leđima.
      .setAngle(this.mate.flipX ? (lezi ? 90 : -90) : lezi ? -90 : 90)
      .setAlpha(publika.zastita && Math.floor(publika.zastita * 10) % 2 ? 0.5 : 1)
      .setTint(publika.mokar ? 0x9fd0ff : lezi ? 0x8f86b8 : 0xffffff);

    const luk = kulen.let ? Math.sin((1 - kulen.let / 0.7) * Math.PI) * 24 : Math.abs(Math.sin(vrijeme * 7)) * 2;
    this.kulen.setPosition(Math.round(publika.ima ? x : kulen.x), Math.round(publika.ima ? this.mate.y - 9 : kulen.y - luk));
    this.sjenaKulena.setVisible(!publika.ima).setPosition(Math.round(kulen.x), Math.round(kulen.y) + 4);
    this.transparenti.forEach((slika, i) => slika.setPosition(Math.round(publika.transparenti[i]!.x), Math.round(publika.transparenti[i]!.y)));
    this.maramice.forEach((slika, i) => {
      const m = publika.maramice[i];
      slika.setVisible(Boolean(m));
      if (m) slika.setPosition(Math.round(m.x), Math.round(m.y));
    });
    this.nacrtajRupe();
    this.osvjeziNatpise();
  }

  /** Pod koji proviri kad se ljudi razmaknu, s jednom izgubljenom tenisicom. */
  private nacrtajRupe(): void {
    const g = this.rupe.clear();
    for (const { x, y, polumjer, najveca } of this.publika.rupe) {
      if (polumjer < 1) continue;
      const [cx, cy] = [Math.round(x), Math.round(y)];
      g.fillStyle(boja(OSNOVNE.obrub)).fillCircle(cx, cy, polumjer + 2);
      g.fillStyle(boja('#120a22')).fillCircle(cx, cy, polumjer);
      if (polumjer > najveca * 0.6) g.fillStyle(boja('#d8324a')).fillRect(cx - 4, cy + 1, 6, 3).fillStyle(0xfffaf0).fillRect(cx - 4, cy + 4, 7, 1);
    }
  }

  private osvjeziNatpise(): void {
    const { publika } = this;
    const { natpisi, trajanje, duljina } = this.podaci;
    this.natpisVrijeme.setText(this.jos(trajanje - publika.vrijeme));
    this.natpisPadovi.setText(popuni(natpisi.padovi, { broj: publika.padova }));
    this.natpisPadovi.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisPadovi.width;
    const g = this.oznake.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.88);
    for (const { x, width } of [this.natpisVrijeme, this.natpisPadovi]) g.fillRect(x - 4, 18, width + 8, 12);
    // Dvorana u malom: gdje je pozornica, gdje Mate, a gdje kulen.
    const [od, siroko] = [112, 92];
    const na = (x: number) => od + Math.round((siroko * x) / duljina);
    g.fillRect(od - 6, 18, siroko + 12, 12).fillStyle(boja('#58647f')).fillRect(od, 24, siroko, 1).fillStyle(boja(OSNOVNE.zlatna)).fillRect(od, 21, 3, 7);
    g.fillStyle(0xfffaf0).fillRect(na(publika.x) - 1, 22, 3, 5);
    if (!publika.ima) g.fillStyle(boja('#ff5a4a')).fillRect(na(publika.kulen.x) - 2, 23, 5, 3);
    this.strelica(g);
    this.natpisUhvati.setVisible(this.traje && publika.nadohvat).setPosition(Math.round(publika.kulen.x), Math.round(publika.kulen.y) - 8);
  }

  /** Kulen izvan ekrana: strelica na rubu pokaže gdje je. */
  private strelica(g: Phaser.GameObjects.Graphics): void {
    const { ima, kulen } = this.publika;
    const x = kulen.x - this.cameras.main.scrollX;
    if (ima || (x > 0 && x < SIRINA)) return;
    const desno = x >= SIRINA;
    const y = Math.round(kulen.y);
    for (const [rub, hex] of [[2, OSNOVNE.obrub], [0, '#ff5a4a']] as const) {
      g.fillStyle(boja(hex));
      for (let i = 0; i < 6 + rub; i++) g.fillRect(desno ? SIRINA - 6 - i + rub : 5 + i - rub, y - i, 1, i * 2 + 1);
    }
  }
}
