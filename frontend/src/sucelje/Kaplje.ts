import type Phaser from 'phaser';
import { manjePokreta } from '../sustavi/ekran';

/** Voda koja kaplje sa svoda uvijek na istim mjestima; na podu se razbije. */
export class Kaplje {
  private readonly crtez: Phaser.GameObjects.Graphics;
  private readonly kapi: { x: number; y: number; ceka: number; prsne: number }[];

  constructor(scena: Phaser.Scene, dubina: number, sirina: number, private readonly svod: number, private readonly tlo: number) {
    this.crtez = scena.add.graphics().setDepth(dubina);
    this.kapi = Array.from({ length: Math.floor(sirina / 74) }, (_, i) => ({ x: 40 + i * 74 + ((i * 37) % 31), y: svod, ceka: Math.random() * 3, prsne: 0 }));
  }

  osvjezi(dt: number): void {
    this.crtez.clear();
    if (manjePokreta()) return;
    for (const kap of this.kapi) {
      kap.prsne = Math.max(0, kap.prsne - dt);
      if (kap.prsne) this.crtez.fillStyle(0xbfe3f2, 0.8).fillRect(kap.x - 3, this.tlo - 2, 1, 1).fillRect(kap.x + 3, this.tlo - 3, 1, 1).fillRect(kap.x - 1, this.tlo, 3, 1);
      if ((kap.ceka -= dt) > 0) {
        // Prije pada se skupi na rubu kamena.
        if (kap.ceka < 0.7) this.crtez.fillStyle(0x9fd0e6, 0.9).fillRect(kap.x, this.svod, 1, kap.ceka < 0.3 ? 2 : 1);
        continue;
      }
      kap.y += 210 * dt;
      this.crtez.fillStyle(0xbfe3f2, 0.9).fillRect(kap.x, Math.round(kap.y), 1, 4);
      if (kap.y < this.tlo - 4) continue;
      Object.assign(kap, { y: this.svod, ceka: 1.4 + Math.random() * 3, prsne: 0.16 });
    }
  }
}
