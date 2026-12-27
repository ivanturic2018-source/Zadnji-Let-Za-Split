import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import podaci from '../podaci/koncert.json';
import { DUBINA } from '../sucelje/dubine';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { sBendom } from '../sustavi/bend';
import { igraSeDodirom } from '../sustavi/dodir';
import { manjePokreta, SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { sloziMelodiju } from '../sustavi/melodija';
import type { ImeMjesta } from '../sustavi/mjesto';
import { igra } from '../sustavi/stanje';
import { nakonMiniIgre } from '../sustavi/tajna';
import { sTitulom } from '../sustavi/vitez';
import { glazba, sviraj } from '../sustavi/zvuk';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const t = sBendom(podaci);
const PJESMA = 'kamen-na-kamen';
const DASKE = 131;
/** Prijelaz s prijašnje melodije; toliko pjesma kasni za scenom. */
const PREDTAKT = 500;
const REFLEKTORI = [[52, '#d8324a'], [106, '#3fa0ff'], [160, '#ffc247'], [214, '#3fa0ff'], [268, '#d8324a']] as const;

/** Bend odsvira jednu pjesmu, a zadnja nota pripada Jozi. E preskače na kraj. */
export class Koncert extends Phaser.Scene {
  private kontrole!: Kontrole;
  private tama!: Zatamnjenje;
  private snopovi!: Phaser.GameObjects.Graphics;
  private stihovi!: Phaser.GameObjects.BitmapText;
  private podloga!: Phaser.GameObjects.Rectangle;
  private publika!: Phaser.GameObjects.Image;
  private bend: { slika: Phaser.GameObjects.Sprite; uz?: Phaser.GameObjects.Image; y: number; skace: number; faza: number }[] = [];
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private mjesto!: ImeMjesta;
  private vrijeme = 0;
  private trajanje = 0;
  private doba = 0.43;
  /** Pjesma je gotova ili preskočena. */
  private kraj = false;

  constructor() {
    super('Koncert');
  }

  create({ mjesto }: { mjesto: ImeMjesta }): void {
    this.mjesto = mjesto;
    igra.mjesto = mjesto;
    this.kontrole = new Kontrole(this, ['radnja']);
    this.vrijeme = 0;
    this.kraj = false;
    this.bend = [];
    this.trajanje = sloziMelodiju(PJESMA).trajanje + PREDTAKT / 1000;
    this.doba = t.doba;
    glazba(PJESMA);

    this.add.image(0, 0, 'pozornica-koncert').setOrigin(0);
    this.snopovi = this.add.graphics().setDepth(1);
    this.add.image(3, DASKE, 'zvucnik').setOrigin(0, 1).setDepth(2);
    this.add.image(271, DASKE, 'zvucnik').setOrigin(0, 1).setDepth(2);
    this.jozo = this.add.sprite(294, DASKE - 75, 'jozo', 0).setOrigin(0.5, 1).setFlipX(true).setDepth(3);
    this.dodaj('mags', 205, DASKE - 20, 2, 0);
    this.add.image(170, DASKE - 2, 'bubnjevi-mags').setOrigin(0, 1).setDepth(4);
    // Duke spava, pa se jedini ne miče; Len se pomakne koliko mora.
    this.dodaj('duke', 104, DASKE, 0, 0, 0);
    this.dodaj('len', 70, DASKE, 1, 0.5, 1);
    this.dodaj('rex', 142, DASKE + 5, 4, 0, undefined, 6);
    this.add.image(152, DASKE + 5, 'mikrofon').setOrigin(0.5, 1).setDepth(7);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(5);
    this.mate = this.add.sprite(257, DASKE + 4, 'mate').setOrigin(0.5, 1).setFlipX(true).setDepth(5).play('mate-slavi');
    this.publika = this.add.image(0, 134, 'prvi-red', 0).setOrigin(0).setDepth(20);

    this.podloga = this.add.rectangle(SIRINA / 2, 30, 10, 14, boja(OSNOVNE.plocaTamna), 0.88).setOrigin(0.5, 0).setDepth(DUBINA.oznake).setVisible(false);
    this.stihovi = napisi(this, SIRINA / 2, 30, '', OSNOVNE.zlatna).setOrigin(0.5, 0).setDepth(DUBINA.oznake);
    const preskoci = igraSeDodirom() ? t.preskociDodir : t.preskoci;
    const uputa = napisi(this, 0, 166, preskoci, OSNOVNE.krema).setDepth(DUBINA.oznake).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1);
    uputa.x = igraSeDodirom() ? Math.round((SIRINA - uputa.width) / 2) : SIRINA - uputa.width - 6;
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    this.input.on('pointerdown', () => void this.zavrsi());
    sviraj('navijanje');
    this.crtaj();
  }

  /** @param gitara Kadar gitare, ako je lik ima. */
  private dodaj(lik: string, x: number, y: number, skace: number, faza: number, gitara?: number, dubina = 3): void {
    const slika = this.add.sprite(x, y, `lik-${lik}`).setOrigin(0.5, 1).setDepth(dubina).setFlipX(lik === 'mags').play(`${lik}-stoji`);
    const uz = gitara === undefined ? undefined : this.add.image(x, y - 8, 'gitara', gitara).setDepth(dubina + 0.5);
    this.bend.push({ slika, uz, y, skace, faza });
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    if (this.kontrole.radnja()) void this.zavrsi();
    this.vrijeme += Math.min(delta, 50) / 1000;
    if (!this.kraj && this.vrijeme >= this.trajanje) void this.zavrsi();
    this.crtaj();
  }

  private crtaj(): void {
    const mirno = manjePokreta() || this.kraj;
    const takt = Math.max(0, this.vrijeme - PREDTAKT / 1000) / this.doba;
    const poskok = (faza: number) => (mirno ? 0 : Math.abs(Math.sin((takt + faza) * Math.PI)));
    for (const { slika, uz, y, skace, faza } of this.bend) {
      slika.y = Math.round(y - poskok(faza) * skace);
      if (uz) uz.y = slika.y - 8;
    }
    this.jozo.y = Math.round(DASKE - 75 - poskok(0) * 2);
    this.publika.setFrame(mirno ? 0 : Math.floor(takt) % 2);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);

    const g = this.snopovi.clear();
    if (!this.kraj) {
      REFLEKTORI.forEach(([x, hex], i) => {
        const cilj = x + (manjePokreta() ? 0 : Math.sin(this.vrijeme * 1.1 + i * 1.3) * 46);
        g.fillStyle(boja(hex), 0.17).fillTriangle(x, 21, cilj - 26, DASKE, cilj + 26, DASKE).fillStyle(boja(hex), 0.2).fillTriangle(x, 21, cilj - 12, DASKE, cilj + 12, DASKE);
      });
    } else g.fillStyle(0xfff6c9, 0.3).fillTriangle(294, 21, 270, DASKE - 70, 318, DASKE - 70);
    if (this.kraj) return;
    const udio = this.vrijeme / this.trajanje;
    this.pisi(t.stihovi[Math.min(t.stihovi.length - 1, Math.floor(udio * t.stihovi.length))]!);
  }

  private pisi(tekst: string): void {
    const novi = sTitulom(tekst);
    if (this.stihovi.text === novi) return;
    this.stihovi.setText(novi);
    this.podloga.setVisible(novi !== '').setSize(this.stihovi.width + 12, 14);
    this.podloga.x = Math.round((SIRINA - this.stihovi.width - 12) / 2) + Math.round((this.stihovi.width + 12) / 2);
  }

  /** Muk, jedno svjetlo i jedan kukurik, točno na kraju. */
  private async zavrsi(): Promise<void> {
    if (this.kraj) return;
    this.kraj = true;
    glazba(null);
    this.pisi('');
    await cekaj(this, 350);
    this.jozo.setFrame(2);
    sviraj('pijetao');
    this.pisi(t.kukurik);
    await cekaj(this, 1300);
    this.jozo.setFrame(0);
    sviraj('navijanje');
    this.pisi(t.nakon);
    await cekaj(this, 1900);
    await this.tama.zatamni();
    this.scene.start(...nakonMiniIgre(this.mjesto));
  }
}
