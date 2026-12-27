import type Phaser from 'phaser';
import type { ImeLika } from '../sustavi/razgovori';

export type VrstaVozila = 'posta' | 'hidroavion' | 'razgled' | 'riksa' | 'vlak' | 'kosti' | 'curry' | 'turneja' | 'sirar' | 'zavoji' | 'moris' | 'kocija';

/** Ono što scene traže od svakog vozila. */
export interface Vozilo extends Phaser.GameObjects.Container {
  /** Vodoravni položaj lika na ekranu, za strelicu razgovora. */
  gdje(tko: ImeLika): number | undefined;
  uspavajMatu(): void;
  /** Colin mota i dok vozi. */
  umotaj?(koliko: 1 | 2): void;
  /** Vozač se vraća sam: bez Mate i Joze. */
  bezPutnika(): this;
  /** Poziva se svaki kadar. */
  osvjezi(dt: number): void;
}
