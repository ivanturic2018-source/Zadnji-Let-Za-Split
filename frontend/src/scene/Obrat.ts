import podaci from '../podaci/zavrseci.json';
import { cekaj } from '../sucelje/Zatamnjenje';
import type { Redak } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { naVrijeme } from '../sustavi/vrijeme';
import type { PodaciPozornice } from '../sustavi/zavrsetak';
import { sviraj } from '../sustavi/zvuk';
import { Prica } from './Prica';

const { uAvionu, uZoru } = podaci.obrat;
/** Avion stane ulijevo, tako da su vrata odmah do Mate. */
const AVION = { x: 14, y: 166 };

/**
 * Oba obrata. Tko stigne na vrijeme, u avionu sazna tko ga vozi i tko sjedi do njega.
 * Tko zakasni, mamu je već sreo na izlazu 99, a Stipe po njega doleti u zoru.
 */
export class Obrat extends Prica {
  constructor() {
    super('Obrat');
  }

  create(): void {
    const stigao = naVrijeme(igra.sada.minute);
    const { pozornica, natpis } = stigao ? uAvionu : uZoru;
    this.postavi(pozornica as PodaciPozornice, natpis);
    void (stigao ? this.uAvionu() : this.uZoru());
  }

  private async pocni(): Promise<void> {
    await cekaj(this, 2400);
    await this.tama.razvedri();
  }

  private async uAvionu(): Promise<void> {
    await this.pocni();
    await this.razgovor.prikazi(uAvionu.prije as Redak[]);
    // Stipe izađe kroz zavjesu, a zatim se ipak sjeti da vozi.
    const stipe = this.dodajGlumca('stipe', 296, 172, true).setDepth(206);
    await this.prijedi('stipe', 230, 900);
    await this.razgovor.prikazi(uAvionu.stipe as Redak[]);
    await this.prijedi('stipe', 296, 700);
    stipe.setVisible(false);
    await cekaj(this, 500);
    this.makni('novine');
    await this.razgovor.prikazi(uAvionu.mama as Redak[]);
    await this.dalje('Zavrsetak');
  }

  private async uZoru(): Promise<void> {
    await this.pocni();
    await this.razgovor.prikazi(uZoru.prije as Redak[]);
    const avion = this.add.sprite(-190, 90, 'avion').setOrigin(0, 1).setDepth(100).play('pilot-mase');
    sviraj('avion');
    await new Promise<void>((gotovo) => {
      this.tweens.add({ targets: avion, x: AVION.x, duration: 3000, ease: 'Quad.easeOut' });
      this.tweens.add({ targets: avion, y: AVION.y, duration: 1900, ease: 'Quad.easeOut', onComplete: () => sviraj('udarac') });
      this.time.delayedCall(3100, gotovo);
    });
    avion.stop().setFrame(0);
    this.dodajGlumca('stipe', 156, 168);
    await this.prijedi('stipe', 206, 700);
    await this.razgovor.prikazi(uZoru.stipe as Redak[]);
    await this.dalje('Spica');
  }

  private async dalje(scena: string): Promise<void> {
    await cekaj(this, 400);
    await this.tama.zatamni();
    this.scene.start(scena);
  }
}
