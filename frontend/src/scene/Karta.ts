import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import podaci from '../podaci/karta.json';
import sucelje from '../podaci/sucelje.json';
import { RutaNaKarti } from '../sucelje/RutaNaKarti';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { Kontrole } from '../sustavi/kontrole';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { trajanje } from '../sustavi/vrijeme';
import { nazivMjesta, voznjaIz, type PocetakVoznje } from '../sustavi/voznje';
import { glazbaMjesta } from '../sustavi/zvuk';

const TRAJANJE_PUTA = 2200;

/** Karta Irske i Britanije između dva mjesta; kulen pokazuje dokle je Mate stigao. */
export class Karta extends Phaser.Scene {
  private kontrole!: Kontrole;
  private iz!: PocetakVoznje;
  private tama!: Zatamnjenje;
  private odlazi = false;

  constructor() {
    super('Karta');
  }

  create({ iz }: { iz: PocetakVoznje }): void {
    this.iz = iz;
    igra.mjesto = iz;
    this.odlazi = false;
    this.kontrole = new Kontrole(this);
    glazbaMjesta(iz);

    const voznja = voznjaIz(iz);
    const od = podaci.ruta.findIndex((m) => m.mjesto === iz);
    void new RutaNaKarti(this, od, [od, od + 1]).idi(od + 1, TRAJANJE_PUTA, 600);

    this.add.image(12, 14, 'ploca-karte').setOrigin(0);
    napisi(this, 20, 21, `${nazivMjesta(iz)} - ${nazivMjesta(voznja.do)}`, OSNOVNE.zlatna);
    const vozi = popuni(sucelje.karta.vozi, { tko: voznja.vozi });
    const traje = popuni(sucelje.karta.traje, { trajanje: trajanje(voznja.minute) });
    napisi(this, 20, 37, `${vozi}\n${traje}`, OSNOVNE.krema)
      .setMaxWidth(114)
      .setLineSpacing(1);

    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    this.input.on('pointerdown', () => void this.dalje());
    void cekaj(this, TRAJANJE_PUTA + 2300).then(() => this.dalje());
  }

  override update(): void {
    if (this.kontrole.pauziraj()) return;
    if (this.kontrole.radnja()) void this.dalje();
  }

  private async dalje(): Promise<void> {
    if (this.odlazi) return;
    this.odlazi = true;
    await this.tama.zatamni();
    this.scene.start('Voznja', { iz: this.iz });
  }
}
