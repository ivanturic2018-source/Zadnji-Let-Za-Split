import Phaser from 'phaser';
import { KANAL } from '../grafika/birmingham';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { BROD, Kanal, USTAVA_POLA, type Dogadaj } from '../sustavi/kanal';
import { popuni } from '../sustavi/tekst';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Gdje je na ekranu sredina ravnog kanala. */
const SREDINA = 99;
/** Kanal se crta u stupcima od toliko piksela. */
const KORAK = 2;
const BOJE = Object.fromEntries(Object.entries(KANAL).map(([ime, hex]) => [ime, boja(hex)])) as Record<keyof typeof KANAL, number>;

/** Uski brod do tvornice čokolade: tri ustave, puno pataka i kočnica nigdje. */
export class Brod extends MiniIgra<'brod'> {
  private kanal!: Kanal;
  private voda!: Phaser.GameObjects.Graphics;
  private brod!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Image;
  private patke: Phaser.GameObjects.Image[] = [];
  private tudi: Phaser.GameObjects.Image[] = [];
  private vrata: [Phaser.GameObjects.Image, Phaser.GameObjects.Image][] = [];
  private oznake!: Phaser.GameObjects.Graphics;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private natpisUstave!: Phaser.GameObjects.BitmapText;
  private brazda: { x: number; y: number; do: number }[] = [];

  constructor() {
    super('brod');
  }

  protected pripremi(): void {
    this.kanal = new Kanal(this.podaci);
    this.brazda = [];
    const { put } = this.podaci;
    this.cameras.main.setBounds(0, 0, put + 200, VISINA);
    this.add.rectangle(0, 0, SIRINA, VISINA, BOJE.trava).setOrigin(0).setScrollFactor(0);
    this.voda = this.add.graphics();
    this.uzKanal();
    this.vrata = this.kanal.ustave.map(({ x }) => {
      const jedna = (strana: 1 | -1) => this.add.image(x, SREDINA - strana * USTAVA_POLA, 'vrata-ustave').setOrigin(0.5, 0).setFlipY(false).setAngle(strana === 1 ? 0 : 180).setDepth(4);
      this.add.sprite(x - 16, SREDINA - USTAVA_POLA - 9, 'lik-barry').setOrigin(0.5, 1).setDepth(5).play('barry-stoji');
      return [jedna(1), jedna(-1)];
    });
    this.patke = this.kanal.patke.map(() => this.add.image(0, 0, 'patka-gore', 0).setDepth(3));
    this.tudi = this.kanal.brodovi.map(({ boja: b }) => this.add.image(0, 0, 'brod-gore', b).setFlipX(true).setDepth(3));
    this.brod = this.add.image(0, 0, 'brod-gore', 0).setOrigin(0.5, 0.5).setDepth(6);
    this.jozo = this.add.image(0, 0, 'jozo', 0).setOrigin(0.5, 0.8).setDepth(7);
    this.oznake = this.add.graphics().setScrollFactor(0).setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setScrollFactor(0).setDepth(DUBINA.oznake);
    this.natpisVrijeme = natpis(8);
    this.natpisUdarci = natpis(0);
    this.natpisUstave = natpis(0).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1);
    this.postavi();
  }

  /** Drveće, klupe i kućice uz put; uvijek ista, da se obala pamti. */
  private uzKanal(): void {
    const rnd = new Phaser.Math.RandomDataGenerator(['kanal']);
    const { sirina, zavoj, put } = this.podaci;
    const odmak = sirina + zavoj + 23;
    for (let x = 20; x < put + 200; x += rnd.between(26, 58)) {
      const gore = rnd.frac() < 0.5;
      const y = SREDINA + (gore ? -1 : 1) * (odmak + rnd.between(0, 10));
      if (y < 12 || y > VISINA + 8) continue;
      this.add.image(x, y, 'uz-kanal', rnd.weightedPick([0, 0, 1, 1, 2, 3])).setDepth(2);
    }
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    const { smjer, smjerOkomito } = this.kontrole;
    if (this.kontrole.radnja()) this.kanal.otvori();
    // Kanal ide udesno, pa je desno naprijed, a gore i dolje skreću onamo kamo i pokazuju.
    for (const dogadaj of this.kanal.osvjezi(dt, smjerOkomito, smjer)) this.javi(dogadaj);
    this.postavi();
    if (!this.kanal.gotovo) return;
    this.brod.setAlpha(1);
    this.zavrsi(this.kanal.ocjena);
  }

  private javi(dogadaj: Dogadaj): void {
    if (dogadaj === 'istek') return;
    const tekst = this.podaci.natpisi[dogadaj];
    if (dogadaj === 'cilj') sviraj('brodsko-zvono');
    else if (dogadaj === 'otvara') sviraj('skljoc', 0.7);
    else if (dogadaj === 'otvorena') sviraj('kap');
    else {
      sviraj(dogadaj === 'patka' ? 'razgovor' : 'promasaj', dogadaj === 'patka' ? 2.2 : 1);
      this.cameras.main.shake(120, 0.005);
    }
    const dobro = ['cilj', 'otvara', 'otvorena'].includes(dogadaj);
    this.iskoci(tekst, dobro ? OSNOVNE.krema : '#ffb3a0');
  }

  private iskoci(tekst: string, hex: string): void {
    const x = this.kanal.x - this.cameras.main.scrollX;
    const znak = napisi(this, x, Math.max(48, this.brod.y - 20), tekst, hex).setOrigin(0.5, 1).setScrollFactor(0).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    znak.x = Math.round(Phaser.Math.Clamp(x, znak.width / 2 + 4, SIRINA - znak.width / 2 - 4));
    this.tweens.add({ targets: znak, y: znak.y - 12, alpha: { from: 1, to: 0 }, delay: 500, duration: 550, onComplete: () => znak.destroy() });
  }

  /* ---------- Crtanje ---------- */

  private postavi(): void {
    const { kanal } = this;
    const { x, y, kut, vrijeme } = kanal;
    // Brod je u lijevoj trećini, jer se mora vidjeti što dolazi.
    this.cameras.main.scrollX = Phaser.Math.Clamp(Math.round(x) - 96, 0, this.podaci.put + 200 - SIRINA);
    this.brod.setPosition(Math.round(x), Math.round(SREDINA + y)).setRotation(kut).setAlpha(kanal.zastita && Math.floor(kanal.zastita * 10) % 2 ? 0.5 : 1);
    this.jozo.setPosition(Math.round(x + Math.cos(kut) * 14), Math.round(SREDINA + y + Math.sin(kut) * 14)).setAlpha(this.brod.alpha);
    kanal.patke.forEach((patka, i) => {
      const slika = this.patke[i]!;
      if (patka.odletjela && slika.frame.name !== '1') {
        slika.setFrame(1).setDepth(8);
        this.tweens.add({ targets: slika, y: slika.y - 80, x: slika.x + 60, alpha: 0, duration: 900 });
      } else if (!patka.odletjela) slika.setPosition(Math.round(patka.x), Math.round(SREDINA + patka.y)).setFlipY(patka.smjer === 1);
    });
    kanal.brodovi.forEach((b, i) => this.tudi[i]!.setPosition(Math.round(b.x), Math.round(SREDINA + b.y)));
    kanal.ustave.forEach(({ otvoreno }, i) => {
      // Vrata se otvaraju niz kanal, svako krilo na svoju stranu.
      const kutVrata = Phaser.Math.Easing.Sine.InOut(otvoreno) * 82;
      this.vrata[i]![0].setAngle(-kutVrata);
      this.vrata[i]![1].setAngle(180 + kutVrata);
    });
    if (Math.hypot(kanal.vx, kanal.vy) > 14 && (!this.brazda.length || vrijeme > this.brazda[this.brazda.length - 1]!.do - 1.15)) {
      this.brazda.push({ x: x - Math.cos(kut) * BROD.polaDuljine, y: y - Math.sin(kut) * BROD.polaDuljine, do: vrijeme + 1.3 });
    }
    this.brazda = this.brazda.filter((b) => b.do > vrijeme);
    this.nacrtajVodu();
    this.osvjeziNatpise();
  }

  private nacrtajVodu(): void {
    const g = this.voda.clear();
    const { kanal } = this;
    const od = Math.floor(this.cameras.main.scrollX / KORAK) * KORAK;
    for (let x = od - KORAK; x < od + SIRINA + KORAK * 2; x += KORAK) {
      const c = Math.round(SREDINA + kanal.sredina(x));
      const w = Math.round(kanal.polaSirine(x));
      const kamen = kanal.uzUstavu(x) > 0.75;
      g.fillStyle(boja(OSNOVNE.obrub)).fillRect(x, c - w - 14, KORAK, w * 2 + 28);
      g.fillStyle(BOJE.put).fillRect(x, c - w - 13, KORAK, w * 2 + 26);
      if (x % 14 < KORAK) g.fillStyle(BOJE.putTamni).fillRect(x, c - w - 13, 1, 10).fillRect(x, c + w + 3, 1, 10);
      g.fillStyle(BOJE.rub).fillRect(x, c - w - 3, KORAK, 2).fillRect(x, c + w + 1, KORAK, 2);
      if (kamen) g.fillStyle(BOJE.rub).fillRect(x, c - w - 13, KORAK, 10).fillRect(x, c + w + 3, KORAK, 10);
      g.fillStyle(boja(OSNOVNE.obrub)).fillRect(x, c - w - 1, KORAK, 1).fillRect(x, c + w, KORAK, 1);
      g.fillStyle(BOJE.voda).fillRect(x, c - w, KORAK, w * 2);
      g.fillStyle(BOJE.vodaTamna).fillRect(x, c - w, KORAK, 3);
    }
    // Odsjaji miruju na vodi, pa se vidi koliko brod još kliže.
    for (let i = Math.floor(od / 17); i <= (od + SIRINA) / 17; i++) {
      const x = i * 17 + ((i * 7) % 11);
      const w = kanal.polaSirine(x) - 7;
      const y = SREDINA + kanal.sredina(x) + (((i * 53) % 100) / 50 - 1) * w;
      g.fillStyle(i % 3 ? BOJE.vodaSvijetla : BOJE.vodaTamna).fillRect(x, Math.round(y), 4 + (i % 4) * 2, 1);
    }
    for (const b of this.brazda) {
      const starost = 1.3 - (b.do - kanal.vrijeme);
      g.fillStyle(0xdcefe8, 0.75 - starost * 0.5).fillRect(Math.round(b.x), Math.round(SREDINA + b.y - 2 - starost * 5), 3, 1).fillRect(Math.round(b.x), Math.round(SREDINA + b.y + 2 + starost * 5), 3, 1);
    }
    // Cilj: šahovnica preko vode
    const cilj = this.podaci.put + BROD.polaDuljine;
    if (cilj < od + SIRINA + 10) {
      const w = Math.round(kanal.polaSirine(cilj));
      const c = Math.round(SREDINA + kanal.sredina(cilj));
      for (let y = -w; y < w; y += 5) for (const s of [0, 1]) g.fillStyle(((y + w) / 5 + s) % 2 ? 0xfffaf0 : boja(OSNOVNE.obrub)).fillRect(cilj + s * 5, c + y, 5, Math.min(5, w - y));
    }
  }

  private osvjeziNatpise(): void {
    const { natpisi, trajanje, put } = this.podaci;
    const { kanal } = this;
    this.natpisVrijeme.setText(this.jos(trajanje - kanal.vrijeme));
    this.natpisUdarci.setText(popuni(natpisi.udarci, { broj: kanal.udaraca }));
    this.natpisUdarci.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUdarci.width;
    const g = this.oznake.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.88);
    for (const { x, width } of [this.natpisVrijeme, this.natpisUdarci]) g.fillRect(x - 4, 18, width + 8, 12);
    // Put do tvornice: tri crte su ustave.
    const [od, duljina] = [106, 104];
    const na = (x: number) => od + Math.round(duljina * Math.min(1, x / put));
    g.fillRect(od - 6, 18, duljina + 14, 12).fillStyle(boja('#58647f')).fillRect(od, 24, duljina, 1);
    for (const u of kanal.ustave) g.fillStyle(boja(u.otvoreno === 1 ? '#93cc7c' : OSNOVNE.krema)).fillRect(na(u.x), 21, 1, 7);
    g.fillStyle(boja('#96573a')).fillRect(od + duljina, 21, 4, 7).fillStyle(boja('#d8432f')).fillRect(na(kanal.x) - 3, 23, 6, 3);

    const ustava = this.traje ? kanal.ustavaIspred : undefined;
    this.natpisUstave.setVisible(Boolean(ustava));
    if (ustava) this.natpisUstave.setText(natpisi.ustava).setPosition(Math.round(ustava.x - this.cameras.main.scrollX), SREDINA + USTAVA_POLA + 30);
  }
}
