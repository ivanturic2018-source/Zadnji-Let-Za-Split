import Phaser from 'phaser';
import { OSNOVNE } from '../grafika/palete';
import { sviraj } from '../sustavi/zvuk';
import { popuni } from '../sustavi/tekst';
import { boja, Posao, type Okruzenje, type Smjer } from './Posao';

const PULT_Y = 102;
const POSUDICE: { smjer: Smjer; x: number }[] = [{ smjer: 'lijevo', x: 70 }, { smjer: 'dolje', x: 160 }, { smjer: 'desno', x: 250 }];
const POSUDICA_Y = PULT_Y + 42;
const PUTNICI = ['prolaznik', 'prolaznica', 'gospodin', 'navijacica', 'cuvar', 'slavko', 'declan'];
const NOVCANICE = [5, 10, 20];

/** Llanfair: putnik plati kartu, a ostatak je u jednoj od tri posudice. */
export class Karte extends Posao<'llanfair'> {
  private putnik!: Phaser.GameObjects.Sprite;
  private oblak!: Phaser.GameObjects.Graphics;
  private cijena!: Phaser.GameObjects.BitmapText;
  private dao!: Phaser.GameObjects.BitmapText;
  private iznosi: Phaser.GameObjects.BitmapText[] = [];
  private ponuda: number[] = [];
  private ostatak = 0;
  private redom = 0;
  private ceka = 0;

  constructor(okruzenje: Okruzenje) {
    super('llanfair', okruzenje);
  }

  protected pripremi(): void {
    this.nacrtajCekaonicu();
    this.putnik = this.lik(120, PULT_Y + 2, 'lik-prolaznik').setScale(2);
    this.slika(0, PULT_Y, 'pult-karte').setTint(this.svjetlo);
    this.oblak = this.crtez();
    this.oblak.fillStyle(boja(OSNOVNE.obrub)).fillRect(148, 50, 96, 32).fillTriangle(138, 74, 150, 64, 150, 76);
    this.oblak.fillStyle(boja('#fffaf0')).fillRect(149, 51, 94, 30).fillTriangle(141, 73, 150, 66, 150, 74);
    const natpis = (x: number, y: number) => this.natpis(x, y, OSNOVNE.obrub).setDropShadow(0, 0, 0, 0);
    this.cijena = natpis(156, 53);
    this.dao = natpis(156, 66).setTint(boja('#c2352f'));
    this.iznosi = POSUDICE.map(({ x }) => {
      this.slika(x - 26, POSUDICA_Y - 6, 'novcic');
      return this.natpis(x - 8, POSUDICA_Y - 13, OSNOVNE.krema).setScale(2);
    });
    this.noviPutnik();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    if (this.ceka > 0) {
      this.ceka -= dt;
      this.pritisnuti();
      if (this.ceka > 0) return;
      if (this.redom >= this.podaci.ukupno) {
        this.zavrsi(this.uspio());
        return;
      }
      this.noviPutnik();
      return;
    }
    const [smjer] = this.pritisnuti();
    const { dodir } = this;
    const odabrana = POSUDICE.findIndex((p) => p.smjer === smjer || (dodir && Math.abs(dodir.x - p.x) < 36 && Math.abs(dodir.y - POSUDICA_Y) < 28));
    if (odabrana >= 0) this.vrati(odabrana);
  }

  /** Pogled sa šaltera u čekaonicu, da putnik ne stoji na krovu. */
  private nacrtajCekaonicu(): void {
    const g = this.crtez();
    const r = (hex: string, x: number, y: number, w: number, h: number) => g.fillStyle(boja(hex)).fillRect(x, y, w, h);
    r('#8d7a92', 0, 16, 320, 87);
    for (let x = 0; x < 320; x += 20) r('#7d6b84', x, 16, 10, 58);
    r('#2a1a38', 0, 73, 320, 1);
    r('#6a4a4a', 0, 74, 320, 29);
    for (let x = 6; x < 320; x += 26) r('#5a3d40', x, 78, 16, 25);
    // Vozni red: samo jedno mjesto, ali u pet redaka
    r('#2a1a38', 262, 26, 46, 42);
    r('#fffaf0', 263, 27, 44, 40);
    for (let i = 0; i < 5; i++) r(i ? '#5b6384' : '#c2352f', 267, 32 + i * 6, i === 4 ? 14 : 36, 2);
    r('#2a1a38', 18, 34, 44, 30);
    r('#1c1a4c', 19, 35, 42, 28);
    r('#fff1c4', 46, 40, 6, 6);
    r('#fffaf0', 39, 35, 2, 28);
  }

  private vrati(i: number): void {
    const { x } = POSUDICE[i]!;
    this.redom++;
    if (this.ponuda[i] === this.ostatak) {
      this.pogodi(x, POSUDICA_Y - 22);
      sviraj('novac');
      this.ceka = 0.3;
    } else {
      this.promasi();
      // Pokaže koliko je trebalo biti.
      this.iznosi[this.ponuda.indexOf(this.ostatak)]!.setTint(boja('#ffd84a'));
      this.ceka = this.podaci.zbunjen;
    }
  }

  private noviPutnik(): void {
    const { najviseCijena, natpisKarta, natpisDao } = this.podaci;
    const cijena = Phaser.Math.Between(1, najviseCijena);
    const dao = Phaser.Utils.Array.GetRandom(NOVCANICE.filter((n) => n > cijena && n - cijena <= 15));
    this.ostatak = dao - cijena;
    // Krivi iznosi su blizu, da se mora računati, a ne pogađati.
    const krivi = Phaser.Utils.Array.Shuffle([-2, -1, 1, 2, 3].map((d) => this.ostatak + d).filter((n) => n > 0)).slice(0, 2);
    this.ponuda = Phaser.Utils.Array.Shuffle([this.ostatak, ...krivi]);
    this.cijena.setText(popuni(natpisKarta, { cijena }));
    this.dao.setText(popuni(natpisDao, { dao }));
    this.ponuda.forEach((iznos, i) => this.iznosi[i]!.setText(`${iznos}`).setTint(boja(OSNOVNE.krema)));
    this.putnik.play(`${PUTNICI[this.redom % PUTNICI.length]}-stoji`);
  }
}
