import Phaser from 'phaser';
import { Posao, type Okruzenje, type Smjer } from './Posao';

const POLJE = 16;
const STUPACA = 19;
const REDAKA = 9;
const LIJEVO = 8;
const VRH = 32;
const POMAK: Record<Smjer, [number, number]> = { lijevo: [-1, 0], desno: [1, 0], gore: [0, -1], dolje: [0, 1] };
/** Nova kolica ne stoje uz rub, jer su ondje na mobitelu gumbi. */
const RUB = 3;

/** Aerodrom: Mate vuče vlak od kolica i kupi ona koja stoje posvuda. */
export class Kolica extends Posao<'aerodrom'> {
  private mate!: Phaser.GameObjects.Sprite;
  private vagoni: { slika: Phaser.GameObjects.Image; s: number; r: number }[] = [];
  private cekaju: { slika: Phaser.GameObjects.Image; s: number; r: number }[] = [];
  private s = 3;
  private r = 4;
  private smjer: Smjer = 'desno';
  private red: Smjer[] = [];
  private doKoraka = 0;

  constructor(okruzenje: Okruzenje) {
    super('aerodrom', okruzenje);
  }

  protected pripremi(): void {
    this.slika(0, 12, 'pod-kolica').setTint(this.svjetlo);
    for (let i = 0; i < 3; i++) this.staviKolica();
    this.mate = this.dodajMatu(0, 0);
    this.razmjesti();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    for (const smjer of this.pritisnuti()) {
      const prije = this.red[this.red.length - 1] ?? this.smjer;
      // Vlak ne može skrenuti sam u sebe.
      const natrag = POMAK[smjer][0] === -POMAK[prije][0] && POMAK[smjer][1] === -POMAK[prije][1];
      if (smjer !== prije && !(natrag && this.vagoni.length) && this.red.length < 2) this.red.push(smjer);
    }
    this.mate.play('mate-trci', true);
    this.doKoraka -= dt * this.podaci.brzina;
    if (this.doKoraka <= 0) {
      this.doKoraka += 1;
      this.korak();
    }
    this.razmjesti();
  }

  private korak(): void {
    this.smjer = this.red.shift() ?? this.smjer;
    const [dx, dy] = POMAK[this.smjer];
    const [s, r] = [this.s + dx, this.r + dy];
    // Uz zid Mate stane i čeka novi smjer.
    if (s < 0 || s >= STUPACA || r < 0 || r >= REDAKA) return;
    const udaren = this.vagoni.findIndex((v) => v.s === s && v.r === r);
    if (udaren >= 0 && udaren < this.vagoni.length - 1) {
      this.otkvaci();
      return;
    }
    let prije = { s: this.s, r: this.r };
    for (const vagon of this.vagoni) [vagon.s, vagon.r, prije] = [prije.s, prije.r, { s: vagon.s, r: vagon.r }];
    [this.s, this.r] = [s, r];
    if (dx) this.mate.setFlipX(dx < 0);
    const nova = this.cekaju.find((k) => k.s === s && k.r === r);
    if (!nova) return;
    this.cekaju = this.cekaju.filter((k) => k !== nova);
    this.vagoni.push({ slika: nova.slika.setFrame(1), ...prije });
    this.pogodi(this.naX(s), this.naY(r) - 18);
    if (this.broj >= this.podaci.ukupno) {
      this.zavrsi(true);
      return;
    }
    if (this.broj + this.cekaju.length < this.podaci.ukupno) this.staviKolica();
  }

  /** Vlak se zabio sam u sebe: zadnja kolica se otkvače. */
  private otkvaci(): void {
    const zadnja = this.vagoni.pop();
    if (!zadnja) return;
    this.promasi();
    this.broj--;
    this.scena.tweens.add({ targets: zadnja.slika, alpha: 0, angle: 180, duration: 400, onComplete: () => zadnja.slika.destroy() });
    this.staviKolica();
    this.red = [];
  }

  private staviKolica(): void {
    const slobodno = (s: number, r: number) =>
      Math.abs(s - this.s) + Math.abs(r - this.r) > 2 && ![...this.vagoni, ...this.cekaju].some((k) => k.s === s && k.r === r);
    let [s, r] = [0, 0];
    do [s, r] = [Phaser.Math.Between(RUB, STUPACA - 1 - RUB), Phaser.Math.Between(1, REDAKA - 2)];
    while (!slobodno(s, r));
    this.cekaju.push({ slika: this.slika(this.naX(s), this.naY(r), 'kolica-gore', 0).setOrigin(0.5).setTint(this.svjetlo), s, r });
  }

  private naX = (s: number) => LIJEVO + (s + 0.5) * POLJE;
  private naY = (r: number) => VRH + (r + 0.5) * POLJE;

  private razmjesti(): void {
    for (const { slika, s, r } of this.vagoni) slika.setPosition(this.naX(s), this.naY(r));
    this.mate.setPosition(this.naX(this.s), this.naY(this.r) + 9);
    this.sloj.bringToTop(this.mate);
  }
}
