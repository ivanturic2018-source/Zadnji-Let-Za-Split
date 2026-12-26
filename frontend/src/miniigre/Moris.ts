import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { Utrka, type Dogadaj } from '../sustavi/utrka';
import { dobaDana } from '../sustavi/vrijeme';
import { sviraj } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
/** Gdje je Moris na ekranu; cesta ide prema njemu odozgo. */
const MORIS_Y = 146;
const SREDINA = 160;
/** Cesta se crta u trakama od toliko piksela. */
const KORAK = 3;
const SLIKE = { rupa: 'rupa-gore', lokva: 'lokva-gore', jez: 'jez' } as const;

/** Utrka do izlaza za London: lijeva strana, pet kružnih tokova i jedan jako pristojan protivnik. */
export class Moris extends MiniIgra<'moris'> {
  private utrka!: Utrka;
  private livada!: Phaser.GameObjects.TileSprite;
  private cesta!: Phaser.GameObjects.Graphics;
  private moris!: Phaser.GameObjects.Sprite;
  private sorry!: Phaser.GameObjects.Sprite;
  private slike = new Map<string, Phaser.GameObjects.Sprite>();
  private svjetlo = 0xffffff;
  private natpisMjesto!: Phaser.GameObjects.BitmapText;
  private natpisUdarci!: Phaser.GameObjects.BitmapText;
  private podloge!: Phaser.GameObjects.Graphics;

  constructor() {
    super('moris');
  }

  protected pripremi(): void {
    this.utrka = new Utrka(this.podaci);
    this.slike = new Map();
    this.svjetlo = SVJETLO[dobaDana(igra.sada.minute)];
    this.livada = this.add.tileSprite(0, 0, SIRINA, VISINA, 'livada').setOrigin(0).setTint(this.svjetlo);
    this.cesta = this.add.graphics();
    this.sorry = this.add.sprite(0, 0, 'sorry-gore', 0).setDepth(12).setTint(this.svjetlo);
    this.moris = this.add.sprite(0, MORIS_Y, 'moris-gore', 0).setDepth(13).setTint(this.svjetlo);
    this.podloge = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 17, '', OSNOVNE.krema).setDepth(DUBINA.oznake);
    this.natpisMjesto = natpis(8);
    this.natpisUdarci = natpis(0);
    this.nacrtaj();
    this.osvjeziNatpise();
  }

  protected odigraj(dt: number): void {
    if (!this.traje) return;
    if (this.kontrole.radnja()) this.zatrubi();
    const { smjer, smjerOkomito } = this.kontrole;
    // Jedan palac ne može i skretati i držati gas, pa ga na mobitelu Moris daje sam.
    const gas = igraSeDodirom() && !smjerOkomito ? 1 : -smjerOkomito;
    for (const dogadaj of this.utrka.osvjezi(dt, smjer, gas)) this.javi(dogadaj);
    this.moris.setFrame(this.utrka.klize ? 0 : smjer < 0 ? 1 : smjer > 0 ? 2 : 0);
    this.moris.setAngle(this.utrka.klize ? Math.sin(this.utrka.klize * 26) * 14 : 0);
    this.moris.setAlpha(this.utrka.zastita && Math.floor(this.utrka.zastita * 12) % 2 ? 0.45 : 1);
    this.nacrtaj();
    this.osvjeziNatpise();
    if (!this.utrka.gotovo) return;
    this.moris.setAlpha(1).setAngle(0);
    this.zavrsi(this.utrka.ocjena);
  }

  private zatrubi(): void {
    if (!this.utrka.zatrubi()) return;
    sviraj('truba');
    for (let i = 0; i < 3; i++) {
      const luk = this.add.circle(this.moris.x, MORIS_Y - 16, 5 + i * 5).setStrokeStyle(1, boja(OSNOVNE.zlatna)).setDepth(14);
      this.tweens.add({ targets: luk, y: MORIS_Y - 60 - i * 12, scale: 2.4, alpha: 0, duration: 480, onComplete: () => luk.destroy() });
    }
    if (this.utrka.sorry.mice > 2.1) this.iskoci(this.sorry.x, this.sorry.y - 22, this.podaci.natpisi.makni, OSNOVNE.krema);
  }

  private javi(dogadaj: Dogadaj): void {
    if (dogadaj === 'pretekao' || dogadaj === 'pretekli') {
      sviraj(dogadaj === 'pretekao' ? 'pogodak' : 'razgovor');
      return;
    }
    const kliznuo = dogadaj === 'lokva';
    sviraj(kliznuo ? 'korak' : 'promasaj', kliznuo ? 1.8 : 1);
    if (!kliznuo) this.cameras.main.shake(130, 0.007);
    this.iskoci(this.moris.x, MORIS_Y - 22, this.podaci.natpisi[dogadaj], kliznuo ? '#d3e6f5' : '#ffb3a0');
  }

  /* ---------- Crtanje ---------- */

  /** Blagi zavoji: cesta se njiše lijevo-desno, a s njom i sve na njoj. */
  private sredina(s: number): number {
    // Uz kružni tok i na startu je ravna, da se vidi kamo se ide.
    return SREDINA + Math.sin(s / 310) * 24 * Math.min(1, s / 400) * (1 - 0.7 * this.utrka.uzOtok(s));
  }

  private y(s: number): number {
    return MORIS_Y - (s - this.utrka.s);
  }

  private nacrtaj(): void {
    this.livada.tilePositionY = -Math.floor(this.utrka.s);
    this.nacrtajCestu();
    const { utrka } = this;
    this.moris.setX(Math.round(this.sredina(utrka.s) + utrka.x));
    const { sorry } = utrka;
    this.sorry
      .setPosition(Math.round(this.sredina(sorry.s) + sorry.x), Math.round(this.y(sorry.s)))
      .setFrame(sorry.mice || sorry.stoji ? Math.floor(utrka.vrijeme * 6) % 2 : 0)
      .setVisible(Math.abs(this.y(sorry.s) - 90) < 130);

    const vidljive = new Set<string>();
    const stavi = (kljuc: string, slika: string, s: number, x: number, dubina: number, kadar = 0) => {
      const y = this.y(s);
      if (y < -30 || y > VISINA + 30) return undefined;
      vidljive.add(kljuc);
      let sprite = this.slike.get(kljuc);
      if (!sprite) {
        sprite = this.add.sprite(0, 0, slika, kadar).setDepth(dubina).setTint(this.svjetlo);
        this.slike.set(kljuc, sprite);
      }
      return sprite.setPosition(Math.round(this.sredina(s) + x), Math.round(y));
    };
    for (const z of utrka.smetnje) {
      const slika = stavi(`s${z.broj}`, SLIKE[z.vrsta], z.s, z.x, z.vrsta === 'jez' ? 9 : 7);
      if (!slika || z.vrsta !== 'jez') continue;
      // Pogođen jež se samo sklupča i pričeka da nestašni ljudi odu.
      if (z.pogodena) slika.stop().setFrame(2);
      else slika.play('jez-hoda', true);
    }
    for (const a of utrka.promet) stavi(`a${a.broj}`, 'auto-gore', a.s, a.x, 11, a.broj % 4);
    utrka.otoci.forEach((o, i) => stavi(`o${i}`, 'otok-gore', o, 0, 8));
    for (const [kljuc, slika] of this.slike) {
      if (vidljive.has(kljuc)) continue;
      slika.destroy();
      this.slike.delete(kljuc);
    }
  }

  private nacrtajCestu(): void {
    const g = this.cesta.clear();
    const { utrka, svjetlo } = this;
    const nijansa = (hex: string) => {
      const c = boja(hex);
      const kanal = (pomak: number) => (((c >> pomak) & 255) * ((svjetlo >> pomak) & 255)) / 255;
      return (kanal(16) << 16) | (kanal(8) << 8) | kanal(0);
    };
    const [obrub, asfalt, crta, pjescenjak] = [nijansa('#2a1a38'), nijansa('#5c5e77'), nijansa('#f2ecdf'), nijansa('#c9c5d2')];
    const prijelazi = utrka.smetnje.filter(({ vrsta, s }) => vrsta === 'jez' && Math.abs(this.y(s) - 90) < 120);
    for (let y = 12; y < VISINA; y += KORAK) {
      const s = utrka.s + MORIS_Y - y;
      const c = Math.round(this.sredina(s));
      const w = Math.round(utrka.polaCeste(s));
      g.fillStyle(obrub).fillRect(c - w - 4, y, w * 2 + 8, KORAK);
      g.fillStyle(pjescenjak).fillRect(c - w - 3, y, w * 2 + 6, KORAK);
      g.fillStyle(asfalt).fillRect(c - w, y, w * 2, KORAK);
      const faza = ((Math.floor(s) % 26) + 26) % 26;
      const uz = utrka.uzOtok(s);
      if (uz < 0.15) {
        g.fillStyle(crta);
        if (faza < 13) g.fillRect(c - 1, y, 2, KORAK);
        g.fillRect(c - w + 3, y, 1, KORAK).fillRect(c + w - 4, y, 1, KORAK);
      }
      // Cilj: šahovnica preko cijele ceste
      const doCilja = this.podaci.put - s;
      if (doCilja > -12 && doCilja <= 0) {
        for (let k = 0; k * 8 < w * 2; k++) g.fillStyle(k % 2 === Math.floor(-doCilja / 6) % 2 ? obrub : crta).fillRect(c - w + k * 8, y, 8, KORAK);
      }
      // Pješački prijelaz ispod svakog ježa; jež zna propise
      const zebra = prijelazi.find((z) => Math.abs(z.s - s) < 9);
      if (zebra) {
        g.fillStyle(crta);
        for (let x = -w + 5; x < w - 6; x += 12) g.fillRect(c + x, y, 7, KORAK);
      }
    }
  }

  private iskoci(x: number, y: number, tekst: string, hex: string): void {
    const znak = napisi(this, Phaser.Math.Clamp(x, 44, SIRINA - 44), Math.max(44, y), tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: znak.y - 12, alpha: { from: 1, to: 0 }, delay: 250, duration: 650, onComplete: () => znak.destroy() });
  }

  private osvjeziNatpise(): void {
    const { natpisi, put, truba } = this.podaci;
    const { utrka } = this;
    this.natpisMjesto.setText(popuni(natpisi.mjesto, { broj: utrka.vodi ? 1 : 2 })).setTint(boja(utrka.vodi ? OSNOVNE.zlatna : OSNOVNE.krema));
    this.natpisUdarci.setText(popuni(natpisi.udarci, { broj: utrka.udaraca }));
    this.natpisUdarci.x = SIRINA - (igraSeDodirom() ? 44 : 8) - this.natpisUdarci.width;
    const g = this.podloge.clear().fillStyle(boja(OSNOVNE.plocaTamna), 0.88);
    for (const { x, width } of [this.natpisMjesto, this.natpisUdarci]) g.fillRect(x - 4, 18, width + 8, 12);
    // Punjenja trube: male zlatne trube, potrošene su sive
    g.fillRect(4, 32, 12 + truba * 11, 11);
    for (let i = 0; i < truba; i++) {
      const x = 9 + i * 11;
      g.fillStyle(boja(i < utrka.truba ? OSNOVNE.zlatna : '#58647f')).fillRect(x, 36, 4, 3).fillRect(x + 4, 35, 1, 5).fillRect(x + 5, 34, 2, 7);
    }
    // Put do cilja: plavi je Moris, ružičasti je kombi
    // Na mobitelu ispod toga stoji križ sa strelicama.
    const [vrh, dno] = [50, igraSeDodirom() ? 96 : 158];
    const naPutu = (s: number) => Math.round(dno - (dno - vrh) * Math.min(1, s / put));
    g.fillStyle(boja(OSNOVNE.plocaTamna), 0.88).fillRect(5, vrh - 5, 11, dno - vrh + 10);
    g.fillStyle(boja('#58647f')).fillRect(10, vrh, 1, dno - vrh);
    for (const o of utrka.otoci) g.fillStyle(boja('#93cc7c')).fillRect(9, naPutu(o) - 1, 3, 3);
    g.fillStyle(boja('#ffb3cd')).fillRect(7, naPutu(utrka.sorry.s) - 2, 4, 5).fillStyle(boja('#6f9cec')).fillRect(11, naPutu(utrka.s) - 2, 4, 5);
  }
}
