import type Phaser from 'phaser';
import type { Vozilo, VrstaVozila } from './Vozilo';
import { RASPOREDI, ZatvorenoVozilo } from './ZatvorenoVozilo';

export function napraviVozilo(scena: Phaser.Scene, vrsta: VrstaVozila, x: number, y: number, svjetlo: number): Vozilo {
  return new ZatvorenoVozilo(scena, x, y, svjetlo, RASPOREDI[vrsta]);
}
