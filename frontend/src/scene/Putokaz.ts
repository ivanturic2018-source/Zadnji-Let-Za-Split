import Phaser from 'phaser';
import { uskladiKulen } from '../grafika/likovi';
import { SVJETLO } from '../grafika/palete';
import stonehenge from '../podaci/stonehenge.json';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { Redak } from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { ima, zapamti } from '../sustavi/tajna';
import { KRUZNI_TOK } from '../sustavi/trag';
import { dobaDana } from '../sustavi/vrijeme';
import { glazbaMjesta, sviraj } from '../sustavi/zvuk';

const { putokaz: t } = stonehenge;
const CESTA = 168;
const MORIS_X = 26;
const MATE_X = 138;
const SORRY_X = 214;

/** Cesta iza Swindona: ovdje se u magli pojavi putokaz, i ovamo se Moris vrati s gradilišta. */
export class Putokaz extends Phaser.Scene {
  private kontrole!: Kontrole;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private magla!: Phaser.GameObjects.TileSprite[];
  private mate!: Phaser.GameObjects.Sprite;
  private jozo!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private moris!: Phaser.GameObjects.Image;
  private znak!: Phaser.GameObjects.Image;

  constructor() {
    super('Putokaz');
  }

  create({ smjer }: { smjer: 'odlazak' | 'povratak' }): void {
    const odlazak = smjer === 'odlazak';
    igra.mjesto = KRUZNI_TOK;
    this.kontrole = new Kontrole(this);
    glazbaMjesta(KRUZNI_TOK);
    const doba = dobaDana(igra.sada.minute);
    const svjetlo = SVJETLO[doba];
    this.add.image(0, 0, `nebo-${doba}`).setOrigin(0);
    for (const sloj of ['engleska-daleko', 'engleska-sredina', 'cesta']) this.add.image(0, 0, sloj).setOrigin(0).setTint(svjetlo);
    this.znak = this.add.image(196, 152, 'putokaz-stonehenge').setOrigin(0, 1).setTint(svjetlo).setAlpha(0);
    this.moris = this.add.image(MORIS_X, CESTA + 2, 'moris').setOrigin(0, 1).setTint(svjetlo).setDepth(CESTA - 2);
    this.jozo = this.add.sprite(MATE_X - 24, CESTA + 3, 'jozo', 0).setOrigin(0.5, 1).setTint(svjetlo).setDepth(CESTA + 3);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo).setDepth(CESTA);
    this.mate = this.add.sprite(MATE_X, CESTA, 'mate').setOrigin(0.5, 1).setTint(svjetlo).setDepth(CESTA).play('mate-stoji');
    if (!odlazak) this.add.sprite(SORRY_X, CESTA, 'lik-sorry').setOrigin(0.5, 1).setFlipX(true).setTint(svjetlo).setDepth(CESTA).play('sorry-stoji');
    this.magla = [0, 34].map((y, i) =>
      this.add.tileSprite(0, y + 20, SIRINA, VISINA - 20, 'magla').setOrigin(0).setDepth(CESTA + 10 - i * 30).setAlpha(odlazak ? 0 : 0.6),
    );
    this.razgovor = new OkvirRazgovora(this, (tko) => (tko === 'mate' ? this.mate.x : tko === 'sorry' ? SORRY_X : undefined));
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void (odlazak ? this.dodi() : this.vrati());
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50);
    this.magla.forEach((sloj, i) => (sloj.tilePositionX += (dt / 1000) * (i ? 9 : -14)));
    this.razgovor.osvjezi(dt);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (!this.mate.visible) this.kulen.setVisible(false);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  private async dodi(): Promise<void> {
    sviraj('vjetar');
    this.tweens.add({ targets: this.magla, alpha: 1, duration: 2200 });
    await cekaj(this, 1500);
    await this.razgovor.prikazi(t.dolazi.slice(0, 1) as Redak[]);
    this.tweens.add({ targets: this.znak, alpha: 1, duration: 1200 });
    await cekaj(this, 900);
    await this.razgovor.prikazi(t.dolazi.slice(1) as Redak[]);

    const odabir = await ponudi(this, this.kontrole, {
      naslov: t.pitanje,
      mogucnosti: [
        { id: 'skreni', natpis: t.skreni },
        { id: 'odbij', natpis: t.odbij },
      ],
    });
    if (odabir === 'odbij') {
      this.tweens.add({ targets: [this.znak, ...this.magla], alpha: 0, duration: 1600 });
      await this.razgovor.prikazi(t.odbijen as Redak[]);
      await this.nastaviPut();
      return;
    }
    zapamti('usao');
    spremiIgru({ mjesto: KRUZNI_TOK, gotovaMiniIgra: true, stanje: igra.sada });
    for (const lik of [this.mate, this.jozo]) lik.setVisible(false);
    sviraj('truba');
    this.tweens.add({ targets: this.moris, x: SIRINA + 20, duration: 2300, ease: 'Quad.easeIn' });
    await cekaj(this, 2000);
    await this.tama.zatamni(t.put);
    await cekaj(this, 4200);
    this.tama.opisi('');
    this.scene.start('Stonehenge', { stize: true });
  }

  private async vrati(): Promise<void> {
    this.tweens.add({ targets: this.magla, alpha: 0, duration: 2600 });
    await cekaj(this, 1300);
    await this.razgovor.prikazi(t.sorry as Redak[]);
    await this.nastaviPut();
  }

  private async nastaviPut(): Promise<void> {
    // Tko je bio na gradilištu to je već zabilježio; tko je odbio, putokaz više neće vidjeti.
    if (!ima('usao')) zapamti('odbio');
    spremiIgru({ mjesto: KRUZNI_TOK, gotovaMiniIgra: true, stanje: igra.sada });
    await this.tama.zatamni();
    this.scene.start('Karta', { iz: KRUZNI_TOK });
  }
}
