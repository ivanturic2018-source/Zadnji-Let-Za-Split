import Phaser from 'phaser';
import { uskladiKulen } from '../grafika/likovi';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import type { ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { kulenKadar, suputnici, type DioPrice, type PodaciPozornice, type Predmet } from '../sustavi/zavrsetak';
import { glazba, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const BOJE_KONFETA = ['#e8392f', '#ffc247', '#74b345', '#2ba7b8', '#ff9ab0', '#ffffff'];
/** Noć na Rivi uz sve upaljene lampe svjetlija je od obične noći. */
const SVJETLA = { ...SVJETLO, svecano: 0xd9cff2 };

/** Scena bez hodanja: likovi stoje na pozornici i razgovaraju. */
export abstract class Prica extends Phaser.Scene {
  protected kontrole!: Kontrole;
  protected razgovor!: OkvirRazgovora;
  protected tama!: Zatamnjenje;
  protected svjetlo = 0xffffff;
  protected mate!: Phaser.GameObjects.Sprite;
  protected jozo!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private bezKulena = false;
  private predmeti: { slika: string; predmet: Phaser.GameObjects.Sprite; skriveno: boolean }[] = [];
  private glumci = new Map<string, Phaser.GameObjects.Sprite>();

  /**
   * Slaže scenu; poziva se jednom, na početku.
   * @param natpis Scena s natpisom ostaje u mraku dok se ne razvedri.
   */
  protected postavi(p: PodaciPozornice, natpis = ''): void {
    this.kontrole = new Kontrole(this);
    if (p.glazba) glazbaMjesta(p.glazba);
    else glazba('split');
    this.svjetlo = p.svjetlo ? SVJETLA[p.svjetlo] : 0xffffff;
    this.bezKulena = Boolean(p.bezKulena);
    this.predmeti = [];
    this.glumci = new Map();

    for (const sloj of p.slojevi) {
      const slika = this.add.image(0, 0, sloj).setOrigin(0);
      if (sloj.startsWith('nebo')) continue;
      slika.setTint(p.vani && sloj.startsWith('aerodrom') ? SVJETLO[p.vani] : this.svjetlo);
    }
    if (p.svi) this.dodajSve(p);
    for (const predmet of p.predmeti) this.dodajPredmet(predmet, predmet.y);
    for (const { lik, x, y, lijevo } of p.glumci) this.dodajGlumca(lik, x, y, lijevo);
    for (const predmet of p.ispred ?? []) this.dodajPredmet(predmet, 200);

    this.jozo = this.dodajJozu(p.jozo.x, p.jozo.y).setDepth(p.jozo.dubina ?? p.jozo.y);
    this.jozo.setFlipX(Boolean(p.jozo.lijevo)).setTint(this.svjetlo);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(p.mate.y).setTint(this.svjetlo);
    this.mate = this.add.sprite(p.mate.x, p.mate.y, 'mate').setOrigin(0.5, 1).setDepth(p.mate.y);
    this.mate.setFlipX(Boolean(p.mate.lijevo)).setTint(this.svjetlo).play('mate-stoji');

    this.razgovor = new OkvirRazgovora(this, (tko) => this.gdje(tko));
    if (p.bezStanja) this.add.image(0, 0, 'traka').setOrigin(0).setDepth(DUBINA.traka);
    else new TrakaStanja(this, p.sat);
    this.tama = new Zatamnjenje(this, true, natpis);
  }

  protected dodajJozu(x: number, y: number): Phaser.GameObjects.Sprite {
    return this.add.sprite(x, y, 'jozo', 0).setOrigin(0.5, 1);
  }

  private dodajPredmet({ slika, x, y, kadar = 0, animacija, dubina, skriveno = false }: Predmet, inace: number): void {
    const predmet = this.add
      .sprite(x, y, slika, kadar === 'kulen' ? kulenKadar(igra.sada.kulen) : kadar)
      .setOrigin(0, 1)
      .setDepth(dubina ?? inace)
      .setTint(this.svjetlo)
      .setVisible(!skriveno);
    if (animacija && !manjePokreta()) predmet.play(animacija);
    this.predmeti.push({ slika, predmet, skriveno });
  }

  /** Pokaže skriveni predmet, npr. stolnjak kad ga mama izvadi. */
  protected pokazi(slika: string): void {
    for (const p of this.predmeti) if (p.slika === slika && p.skriveno) p.predmet.setVisible(true);
  }

  protected predmet(slika: string): Phaser.GameObjects.Sprite {
    return this.predmeti.find((p) => p.slika === slika)!.predmet;
  }

  protected makni(slika: string): void {
    const p = this.predmeti.find((i) => i.slika === slika)?.predmet;
    if (p) this.tweens.add({ targets: p, y: p.y + 24, duration: 500, onComplete: () => p.setVisible(false) });
  }

  protected glumac(lik: string): Phaser.GameObjects.Sprite {
    return this.glumci.get(lik)!;
  }

  /** Lik prijeđe preko pozornice i stane. */
  protected prijedi(lik: string, x: number, trajanje: number): Promise<void> {
    const slika = this.glumac(lik);
    slika.setFlipX(x < slika.x).play(`${lik}-trci`);
    return new Promise((gotovo) =>
      this.tweens.add({
        targets: slika,
        x,
        duration: trajanje,
        onComplete: () => {
          slika.play(`${lik}-stoji`);
          gotovo();
        },
      }),
    );
  }

  /** Jedan dio priče: tko uđe, što se pokaže i što se pritom kaže. */
  protected async odigrajDio({ ulazi, pokazi = [], odbrojavanje, slavlje, redci }: DioPrice): Promise<void> {
    if (ulazi) await this.prijedi(ulazi.lik, ulazi.x, 1100);
    for (const slika of pokazi) this.pokazi(slika);
    if (slavlje) this.slavi();
    await this.razgovor.prikazi(redci);
    if (odbrojavanje) await this.odbroji();
  }

  /** Pet, četiri, tri... pa vatromet. */
  private async odbroji(): Promise<void> {
    for (let i = 5; i > 0; i--) {
      sviraj(i > 1 ? 'pogodak' : 'zvono');
      const broj = napisi(this, SIRINA / 2, 80, String(i), OSNOVNE.zlatna).setOrigin(0.5).setScale(5).setDepth(DUBINA.oznake);
      const sjena = napisi(this, SIRINA / 2 + 3, 83, String(i), OSNOVNE.obrub).setOrigin(0.5).setScale(5).setDepth(DUBINA.oznake - 1);
      this.tweens.add({ targets: [broj, sjena], alpha: 0, delay: 500, duration: 280, onComplete: () => [broj, sjena].forEach((o) => o.destroy()) });
      await cekaj(this, 850);
    }
    this.vatromet();
  }

  private vatromet(): void {
    sviraj('vatromet');
    if (manjePokreta()) return;
    const prasni = () => {
      const [x, y] = [Phaser.Math.Between(20, SIRINA - 20), Phaser.Math.Between(76, 108)];
      const boja = Phaser.Display.Color.HexStringToColor(Phaser.Utils.Array.GetRandom(BOJE_KONFETA)).color;
      for (let k = 0; k < 20; k++) {
        const kut = (k / 20) * Math.PI * 2;
        const daleko = k % 2 ? 26 : 16;
        const iskra = this.add.rectangle(x, y, 3, 3, boja).setDepth(2);
        this.tweens.add({ targets: iskra, x: x + Math.cos(kut) * daleko, y: y + Math.sin(kut) * daleko + 5, alpha: { from: 1, to: 0.1 }, duration: 1100, ease: 'Quad.easeOut', onComplete: () => iskra.destroy() });
      }
    };
    prasni();
    this.time.addEvent({ delay: 520, loop: true, callback: prasni });
  }

  protected dodajGlumca(lik: string, x: number, y: number, lijevo = false): Phaser.GameObjects.Sprite {
    const slika = this.add
      .sprite(x, y, `lik-${lik}`)
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setFlipX(lijevo)
      .setTint(this.svjetlo)
      .play(`${lik}-stoji`);
    this.glumci.set(lik, slika);
    return slika;
  }

  /** Svi s puta u dva reda, iza onih koji već stoje sprijeda. */
  private dodajSve(p: PodaciPozornice): void {
    const sprijeda = new Set(p.glumci.map(({ lik }) => lik));
    const ostali = suputnici().filter((ime) => !sprijeda.has(ime));
    const uRedu = Math.ceil(ostali.length / 2);
    const naStrani = Math.ceil(uRedu / 2);
    ostali.forEach((ime, i) => {
      const straga = i < uRedu;
      const stupac = i % uRedu;
      // Sredina ostaje prazna, da se vidi stol.
      const desno = stupac >= naStrani;
      const x = (desno ? 200 : 12) + (straga ? 0 : 8) + (stupac % naStrani) * (112 / naStrani);
      this.dodajGlumca(ime, Math.round(x), straga ? 144 : 151, x > SIRINA / 2);
    });
  }

  private gdje(tko: ImeLika): number | undefined {
    return tko === 'mate' ? this.mate.x : this.glumci.get(tko)?.x;
  }

  /** Svi poskakuju, Mate diže ruku, a s neba pada konfet. */
  protected slavi(): void {
    sviraj('uspjeh');
    this.mate.play('mate-slavi');
    if (manjePokreta()) return;
    let i = 0;
    for (const slika of [...this.glumci.values(), this.jozo]) {
      this.tweens.add({
        targets: slika,
        y: slika.y - 4,
        duration: 170,
        delay: (i++ % 5) * 60,
        yoyo: true,
        repeat: -1,
        repeatDelay: 130,
        ease: 'Quad.easeOut',
      });
    }
    for (let k = 0; k < 46; k++) {
      const boja = Phaser.Display.Color.HexStringToColor(Phaser.Utils.Array.GetRandom(BOJE_KONFETA)).color;
      const x = Phaser.Math.Between(4, SIRINA - 4);
      const papiric = this.add.rectangle(x, 10, 2, k % 3 ? 2 : 3, boja).setDepth(210);
      this.tweens.add({
        targets: papiric,
        y: 184,
        x: x + Phaser.Math.Between(-18, 18),
        duration: Phaser.Math.Between(2600, 4600),
        delay: Phaser.Math.Between(0, 2600),
        repeat: -1,
      });
    }
  }

  /** Vraća true ako je Esc prekinuo scenu. */
  protected naEsc(): boolean {
    return this.kontrole.pauziraj();
  }

  /** Koliko se kulena vidi u ruksaku. */
  protected postotakKulena(): number {
    return igra.sada.kulen;
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.naEsc()) return;
    const dt = Math.min(delta, 50) / 1000;
    if (this.bezKulena) this.kulen.setVisible(false);
    else uskladiKulen(this.kulen, this.mate, this.postotakKulena());
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }
}
