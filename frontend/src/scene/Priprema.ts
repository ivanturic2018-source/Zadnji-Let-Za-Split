import Phaser from 'phaser';
import { napraviFont } from '../grafika/font';
import { KADAR_SLAVI, KADAR_SPAVA } from '../grafika/likovi';
import { nacrtajOstale, presvuciJozu, ucitajZamjene } from '../grafika/registar';
import type { Stanje } from '../sustavi/pravila';
import { precac } from '../sustavi/precac';
import { likovi } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { jeVitez } from '../sustavi/vitez';

/** Priprema slike, font i animacije pa otvara glavni izbornik. */
export class Priprema extends Phaser.Scene {
  constructor() {
    super('Priprema');
  }

  preload(): void {
    ucitajZamjene(this);
  }

  create(): void {
    napraviFont(this);
    nacrtajOstale(this);
    this.napraviAnimacije();
    igra.on('promjena', (novo: Stanje, staro: Stanje) => {
      if (jeVitez(novo) !== jeVitez(staro)) presvuciJozu(this, jeVitez(novo));
    });
    if (!import.meta.env.DEV || !precac(this)) this.scene.start('Izbornik');
  }

  private napraviAnimacije(): void {
    const kadrovi = (slika: string, start: number, end: number) =>
      this.anims.generateFrameNumbers(slika, { start, end });

    this.anims.create({
      key: 'mate-stoji',
      frames: [
        { key: 'mate', frame: 0, duration: 2600 },
        { key: 'mate', frame: 1, duration: 120 },
      ],
      repeat: -1,
    });
    this.anims.create({ key: 'mate-hoda', frames: kadrovi('mate', 2, 5), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'mate-trci', frames: kadrovi('mate', 6, 9), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'mate-spava', frames: [{ key: 'mate', frame: KADAR_SPAVA }] });
    this.anims.create({
      key: 'mate-slavi',
      frames: kadrovi('mate', KADAR_SLAVI, KADAR_SLAVI + 1),
      frameRate: 4,
      repeat: -1,
    });
    Object.keys(likovi)
      .filter((ime) => ime !== 'mate')
      .forEach((ime, i) => {
        // Svatko trepće u svom ritmu.
        this.anims.create({
          key: `${ime}-stoji`,
          frames: [
            { key: `lik-${ime}`, frame: 0, duration: 2100 + (i % 5) * 370 },
            { key: `lik-${ime}`, frame: 1, duration: 120 },
          ],
          repeat: -1,
        });
        this.anims.create({ key: `${ime}-trci`, frames: kadrovi(`lik-${ime}`, 2, 3), frameRate: 9, repeat: -1 });
      });
    this.anims.create({
      key: 'jozo-trci',
      frames: [{ key: 'jozo', frame: 0 }, { key: 'jozo', frame: 3 }],
      frameRate: 10,
      repeat: -1,
    });
    this.anims.create({
      key: 'sjaj',
      frames: [
        { key: 'sjaj', frame: 0, duration: 900 },
        { key: 'sjaj', frame: 1, duration: 110 },
        { key: 'sjaj', frame: 2, duration: 160 },
        { key: 'sjaj', frame: 1, duration: 110 },
      ],
      repeat: -1,
    });
    for (const [key, slika] of [['lampice-trepere', 'lampice'], ['jelka-treperi', 'jelka'], ['jelka-aerodrom-treperi', 'jelka-aerodrom']] as const) {
      this.anims.create({ key, frames: kadrovi(slika, 0, 1), frameRate: 1.6, repeat: -1 });
    }
    this.anims.create({
      key: 'pilot-mase',
      frames: [1, 2, 1, 2, 1, 2, 0].map((frame) => ({ key: 'avion', frame })),
      frameRate: 6,
      repeat: -1,
      repeatDelay: 6000,
    });
    this.anims.create({ key: 'hidroavion-ide', frames: kadrovi('hidroavion', 0, 1), frameRate: 18, repeat: -1 });
    this.anims.create({ key: 'avioncic-ide', frames: kadrovi('avioncic', 0, 1), frameRate: 18, repeat: -1 });
    this.anims.create({ key: 'mali-avion-mase', frames: kadrovi('mali-avion', 0, 1), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'oluja-sijeva', frames: [{ key: 'oluja', frame: 0, duration: 420 }, { key: 'oluja', frame: 1, duration: 160 }], repeat: -1 });
    // Nessie u mjestu viri iza Fione, a zadnji put sa sendvičem.
    this.anims.create({
      key: 'nessie-viri',
      frames: [[0, 2600], [1, 160], [2, 1500], [1, 160], [0, 1800], [1, 160], [3, 1900], [1, 160]].map(([frame, duration]) => ({ key: 'nessie', frame, duration })),
      repeat: -1,
    });
    this.anims.create({ key: 'zastava-vijori', frames: kadrovi('zastava', 2, 3), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'krava-zvace', frames: [{ key: 'krava', frame: 0, duration: 520 }, { key: 'krava', frame: 1, duration: 380 }], repeat: -1 });
    this.anims.create({ key: 'vlak-svira', frames: kadrovi('vlak-klana', 0, 1), frameRate: 3, repeat: -1 });
    this.anims.create({ key: 'kilt-hoda', frames: kadrovi('mate-kilt', 2, 5), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'kilt-dignut', frames: kadrovi('mate-kilt', 7, 8), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'lopta-leti', frames: kadrovi('lopta', 0, 2), frameRate: 16, repeat: -1 });
    this.anims.create({ key: 'razglas-prica', frames: kadrovi('razglas', 0, 1), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'ovca-zvace', frames: [{ key: 'ovca-slovo', frame: 0, duration: 1300 }, { key: 'ovca-slovo', frame: 1, duration: 900 }], repeat: -1 });
    this.anims.create({ key: 'sir-kotrlja', frames: kadrovi('kolut-sira', 0, 3), frameRate: 14, repeat: -1 });
    this.anims.create({ key: 'mate-kotrlja', frames: kadrovi('mate-kolut', 0, 3), frameRate: 16, repeat: -1 });
    this.anims.create({ key: 'jez-hoda', frames: kadrovi('jez', 0, 1), frameRate: 7, repeat: -1 });
    this.anims.create({ key: 'henrietta-gleda', frames: [{ key: 'henrietta', frame: 0, duration: 2200 }, { key: 'henrietta', frame: 1, duration: 900 }], repeat: -1 });
    this.anims.create({ key: 'kocija-ide', frames: kadrovi('kocija-zlatna', 0, 1), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'krijes-gori', frames: kadrovi('krijes', 0, 2), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'galeb-ide', frames: kadrovi('galeb', 0, 1), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'bura-puse', frames: kadrovi('prozor-bura', 0, 1), frameRate: 5, repeat: -1 });
    this.anims.create({ key: 'camac-mase', frames: kadrovi('camac-stipe', 0, 1), frameRate: 4, repeat: -1 });
    this.anims.create({ key: 'puz-ide', frames: kadrovi('puz', 0, 1), frameRate: 3, repeat: -1 });
  }
}
