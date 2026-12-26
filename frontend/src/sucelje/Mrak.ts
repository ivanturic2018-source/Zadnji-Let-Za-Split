import type Phaser from 'phaser';
import { SIRINA, VISINA } from '../sustavi/ekran';

export interface Svjetlo {
  /** Sredina na ekranu, ne na mapi. */
  x: number;
  y: number;
  polumjer: number;
}

const BOJA = [18, 9, 34] as const;
/** Uzorak kojim se rub svjetla rasprši u točke, umjesto glatkog prijelaza. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Od kojeg se udjela polumjera svjetlo počne gubiti. */
const PUNO = 0.62;

/** Mrak preko cijelog ekrana, s rupom oko svakog svjetla. Traka sa stanjem ostaje vidljiva. */
export class Mrak {
  private readonly tekstura: Phaser.Textures.CanvasTexture;
  private readonly slika: ImageData;

  /** @param gustoca Koliko se vidi izvan svjetla: 1 je potpuni mrak. */
  constructor(scena: Phaser.Scene, dubina: number, private readonly gustoca: number) {
    const kljuc = 'mrak-na-ekranu';
    if (scena.textures.exists(kljuc)) scena.textures.remove(kljuc);
    this.tekstura = scena.textures.createCanvas(kljuc, SIRINA, VISINA)!;
    this.slika = this.tekstura.context.createImageData(SIRINA, VISINA);
    for (let i = 0; i < this.slika.data.length; i += 4) this.slika.data.set(BOJA, i);
    scena.add.image(0, 0, kljuc).setOrigin(0).setScrollFactor(0).setDepth(dubina);
  }

  osvjezi(svjetla: readonly Svjetlo[]): void {
    const { data } = this.slika;
    const tama = Math.round(this.gustoca * 255);
    for (let i = 3; i < data.length; i += 4) data[i] = tama;
    for (const { x, y, polumjer } of svjetla) {
      if (x < -polumjer || x > SIRINA + polumjer || y < -polumjer || y > VISINA + polumjer) continue;
      for (let py = Math.max(0, Math.floor(y - polumjer)); py < Math.min(VISINA, y + polumjer); py++) {
        for (let px = Math.max(0, Math.floor(x - polumjer)); px < Math.min(SIRINA, x + polumjer); px++) {
          const dio = Math.hypot(px - x, py - y) / polumjer;
          if (dio >= 1) continue;
          // Tri stupnja mraka; gdje jedan prelazi u drugi, odlučuje uzorak.
          const prag = (BAYER[(py % 4) * 4 + (px % 4)]! + 0.5) / 16;
          const stupanj = Math.min(3, Math.floor(Math.max(0, (dio - PUNO) / (1 - PUNO)) * 3 + prag));
          const i = (py * SIRINA + px) * 4 + 3;
          data[i] = Math.min(data[i]!, Math.round((tama * stupanj) / 3));
        }
      }
    }
    this.tekstura.context.putImageData(this.slika, 0, 0);
    this.tekstura.refresh();
  }
}
