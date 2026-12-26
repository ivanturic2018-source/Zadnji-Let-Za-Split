import Phaser from 'phaser';
import { boja, Posao, type Okruzenje } from './Posao';

const PLADANJ_Y = 98;
const DNO = PLADANJ_Y + 64;
const RAZMAK = 35;
const PRVA_X = 37;

interface Zlicica {
  slika: Phaser.GameObjects.Image;
  velicina: number;
  mjesto: number;
  uzeta: boolean;
}

/** London: žličice se uzimaju od najmanje do najveće, a Percival gleda. */
export class Zlicice extends Posao<'london'> {
  private zlicice: Zlicica[] = [];
  private pokazivac!: Phaser.GameObjects.Graphics;
  private odabrana = 0;
  private zbunjen = 0;

  constructor(okruzenje: Okruzenje) {
    super('london', okruzenje);
  }

  protected pripremi(): void {
    this.lik(286, PLADANJ_Y + 2, 'lik-percival').setFlipX(true).play('percival-stoji');
    this.dodajMatu(258, PLADANJ_Y + 2);
    this.slika(0, PLADANJ_Y, 'pladanj-zlicice').setTint(this.svjetlo);
    this.pokazivac = this.crtez();
    const { ukupno } = this.podaci;
    const velicine = Phaser.Utils.Array.Shuffle(Array.from({ length: ukupno }, (_, i) => i));
    this.zlicice = velicine.map((velicina, mjesto) => ({
      slika: this.slika(PRVA_X + mjesto * RAZMAK, DNO, 'zlicica-red', velicina).setOrigin(0.5, 1).setTint(this.svjetlo),
      velicina,
      mjesto,
      uzeta: false,
    }));
    this.nacrtajPokazivac();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    this.zbunjen = Math.max(0, this.zbunjen - dt);
    for (const smjer of this.pritisnuti()) {
      if (smjer === 'lijevo') this.pomakni(-1);
      if (smjer === 'desno') this.pomakni(1);
    }
    const { dodir } = this;
    const dodirnuta = dodir && this.zlicice.find((z) => !z.uzeta && Math.abs(PRVA_X + z.mjesto * RAZMAK - dodir.x) < RAZMAK / 2 && dodir.y > PLADANJ_Y);
    const uzmi = this.kontrole.radnja();
    if (dodirnuta) this.odabrana = dodirnuta.mjesto;
    if ((uzmi || dodirnuta) && !this.zbunjen) this.uzmi();
    this.nacrtajPokazivac();
    if (this.zlicice.every(({ uzeta }) => uzeta)) this.zavrsi(true);
  }

  /** Preskoči prazna mjesta i s ruba prijeđe na drugi kraj. */
  private pomakni(smjer: number): void {
    const n = this.zlicice.length;
    for (let i = 1; i <= n; i++) {
      const mjesto = (this.odabrana + smjer * i + n * i) % n;
      if (this.zlicice[mjesto]!.uzeta) continue;
      this.odabrana = mjesto;
      return;
    }
  }

  private uzmi(): void {
    const zlicica = this.zlicice[this.odabrana]!;
    if (zlicica.uzeta) return;
    const najmanja = Math.min(...this.zlicice.filter(({ uzeta }) => !uzeta).map(({ velicina }) => velicina));
    const { slika } = zlicica;
    if (zlicica.velicina !== najmanja) {
      this.promasi();
      this.zbunjen = this.podaci.zbunjen;
      this.scena.tweens.add({ targets: slika, angle: { from: -10, to: 10 }, yoyo: true, repeat: 2, duration: 60, onComplete: () => slika.setAngle(0) });
      return;
    }
    zlicica.uzeta = true;
    this.pogodi(slika.x, DNO - 40);
    // Složene stoje u redu iznad pladnja, kao orgulje.
    this.scena.tweens.add({ targets: slika, x: 26 + this.broj * 20, y: PLADANJ_Y - 2, duration: 180 });
    this.pomakni(1);
  }

  private nacrtajPokazivac(): void {
    const g = this.pokazivac.clear();
    const zlicica = this.zlicice[this.odabrana];
    if (!zlicica || zlicica.uzeta) return;
    const x = PRVA_X + zlicica.mjesto * RAZMAK;
    g.fillStyle(boja(this.zbunjen ? '#ff9a86' : '#ffd76a')).fillRect(x - 13, PLADANJ_Y + 11, 27, 54);
    g.fillStyle(boja('#d8342f')).fillTriangle(x - 5, PLADANJ_Y + 76, x + 6, PLADANJ_Y + 76, x, PLADANJ_Y + 69);
  }
}
