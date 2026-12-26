import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { OKVIR, POLICA } from '../grafika/vitrina';
import karta from '../podaci/karta.json';
import stonehenge from '../podaci/stonehenge.json';
import tekstovi from '../podaci/zbirka.json';
import { pokaziGumbe } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import type { ImeMjesta } from '../sustavi/mjesto';
import { tekstoviMjesta } from '../sustavi/razgovori';
import { ucitajZbirku } from '../sustavi/zbirka';
import { zavrseci } from '../sustavi/zavrsetak';

/** Nešto na što se može stati: suvenir, slika na zidu ili povratak. */
interface Izlozak {
  x: number;
  y: number;
  sirina: number;
  visina: number;
  naslov: string;
  tekst: string;
  naPolici?: boolean;
}

const SMJEROVI: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
};
const POTVRDE = ['Enter', 'Space', 'KeyE'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const popuni = (predlozak: string, broj: number, ukupno: number) =>
  predlozak.replace('{broj}', String(broj)).replace('{ukupno}', String(ukupno));

/** Mamina vitrina: pronađeni suveniri na policama i otključani završeci na zidu. */
export class Zbirka extends Phaser.Scene {
  private izlosci: Izlozak[] = [];
  /** Polica je šira od ekrana i klizi do odabranog suvenira. */
  private polica!: Phaser.GameObjects.Container;
  private odabran = 0;
  private isticanje!: Phaser.GameObjects.Graphics;
  private natpisNatrag!: Phaser.GameObjects.BitmapText;
  private naslov!: Phaser.GameObjects.BitmapText;
  private tekst!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('Zbirka');
  }

  create(): void {
    pokaziGumbe([]);
    const { suveniri, zavrseci: otkljucani } = ucitajZbirku();
    this.add.image(0, 0, 'soba').setOrigin(0);
    this.add.image(0, 0, 'traka').setOrigin(0);
    napisi(this, 6, 0, tekstovi.naslov, OSNOVNE.zlatna);

    this.izlosci = [];
    this.polica = this.add.container(0, 0, this.add.image(0, POLICA.y - 1, 'polica').setOrigin(0));
    const pronadeno = karta.ruta.filter(({ mjesto }) => suveniri.includes(mjesto)).length;
    napisi(this, 6, 67, popuni(tekstovi.suveniri, pronadeno, karta.ruta.length), OSNOVNE.krema);
    karta.ruta.forEach(({ mjesto, naziv }, i) => this.dodajSuvenir(mjesto as ImeMjesta, naziv, i, suveniri.includes(mjesto)));
    this.dodajTajni(suveniri.includes('stonehenge'));

    const otkljucano = zavrseci.filter(({ id }) => otkljucani.includes(id)).length;
    napisi(this, 6, 15, popuni(tekstovi.zavrseci, otkljucano, zavrseci.length), OSNOVNE.obrub);
    zavrseci.forEach(({ id, naziv, kartica, trag }, i) => {
      const ima = otkljucani.includes(id);
      this.dodajSliku(ima ? id : 'nepoznato', i, {
        naslov: ima ? naziv : tekstovi.prazanOkvir.naslov,
        tekst: ima ? kartica : trag,
      });
    });

    this.natpisNatrag = napisi(this, 0, 0, tekstovi.natrag.natpis, OSNOVNE.krema);
    this.natpisNatrag.x = SIRINA - 8 - this.natpisNatrag.width;
    const { naslov, tekst } = tekstovi.natrag;
    this.dodajIzlozak({ x: this.natpisNatrag.x - 5, y: 1, sirina: this.natpisNatrag.width + 10, visina: 12, naslov, tekst });

    // Iznad police, da zlatni rub ostane na svom mjestu dok ona klizi.
    this.isticanje = this.add.graphics();
    this.naslov = napisi(this, 10, 126, '', OSNOVNE.zlatna);
    this.tekst = napisi(this, 10, 139, '', OSNOVNE.krema).setLineSpacing(-1).setMaxWidth(300);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => this.naTipku(dogadaj));
    // Prvo se pokaže nešto što je igrač stvarno pronašao, ako takvo postoji.
    this.odaberi(Math.max(0, karta.ruta.findIndex(({ mjesto }) => suveniri.includes(mjesto))));
  }

  private dodajSuvenir(mjesto: ImeMjesta, naziv: string, i: number, ima: boolean): void {
    const x = POLICA.prva + i * POLICA.korak;
    const { slika, naslov, tekst } = tekstoviMjesta(mjesto).tocke.suvenir.poslije[0]!;
    this.naPolicu(x, ima ? slika! : 'suvenir-nepoznat', {
      naslov: ima ? naslov! : tekstovi.praznaPolica.naslov.replace('{mjesto}', naziv),
      // Kamen sa spiralom u vitrini kaže malo više nego na jezeru.
      tekst: !ima ? tekstovi.praznaPolica.tekst : mjesto === tekstovi.spirala.mjesto ? tekstovi.spirala.tekst : tekst,
    });
  }

  /** Jedanaesta polica: o njoj se ne govori dok nije puna. */
  private dodajTajni(ima: boolean): void {
    const { slika, naslov, tekst } = stonehenge.poslije.zeton.find((r) => 'slika' in r) as { slika: string; naslov: string; tekst: string };
    this.naPolicu(POLICA.prva + karta.ruta.length * POLICA.korak, ima ? slika : 'suvenir-nepoznat', ima ? { naslov, tekst } : tekstovi.skriveno);
  }

  private naPolicu(x: number, slika: string, opis: Pick<Izlozak, 'naslov' | 'tekst'>): void {
    this.polica.add(this.add.image(x, POLICA.y, slika).setOrigin(0));
    const { y, velicina } = POLICA;
    this.dodajIzlozak({ x, y, sirina: velicina, visina: velicina, naPolici: true, ...opis });
  }

  private dodajSliku(ime: string, i: number, opis: Pick<Izlozak, 'naslov' | 'tekst'>): void {
    const { sirina, visina, y } = OKVIR;
    const x = OKVIR.prvi + i * OKVIR.korak;
    this.add.image(x, y, `slika-${ime}`).setOrigin(0);
    this.dodajIzlozak({ x, y, sirina, visina, ...opis });
  }

  private dodajIzlozak(izlozak: Izlozak): void {
    const { x, y, sirina, visina } = izlozak;
    const i = this.izlosci.push(izlozak) - 1;
    const zona = this.add.zone(x, y, sirina, visina).setOrigin(0).setInteractive({ useHandCursor: true });
    if (izlozak.naPolici) this.polica.add(zona);
    zona.on('pointerover', () => this.odaberi(i));
    zona.on('pointerdown', () => {
      this.odaberi(i);
      if (this.jeNatrag(i)) this.natrag();
    });
  }

  /** Povratak je uvijek zadnji dodan. */
  private jeNatrag(i: number): boolean {
    return i === this.izlosci.length - 1;
  }

  private naTipku(dogadaj: KeyboardEvent): void {
    const smjer = SMJEROVI[dogadaj.code];
    const potvrda = POTVRDE.includes(dogadaj.code) && !dogadaj.repeat;
    const izlaz = dogadaj.code === 'Escape' && !dogadaj.repeat;
    if ((!smjer && !potvrda && !izlaz) || !preuzmi(dogadaj)) return;
    if (smjer) this.pomakni(...smjer);
    else if (izlaz || this.jeNatrag(this.odabran)) this.natrag();
  }

  /** Najbliži izložak u zadanom smjeru; onaj u istom redu ima prednost. */
  private pomakni(dx: number, dy: number): void {
    const sredina = ({ x, y, sirina, visina }: Izlozak) => [x + sirina / 2, y + visina / 2] as const;
    const [odX, odY] = sredina(this.izlosci[this.odabran]!);
    let najbolji = this.odabran;
    let najmanje = Infinity;
    this.izlosci.forEach((izlozak, i) => {
      const [x, y] = sredina(izlozak);
      const naprijed = (x - odX) * dx + (y - odY) * dy;
      const ustranu = Math.abs((x - odX) * dy) + Math.abs((y - odY) * dx);
      const udaljenost = naprijed + ustranu * 3;
      if (naprijed < 4 || udaljenost >= najmanje) return;
      [najbolji, najmanje] = [i, udaljenost];
    });
    this.odaberi(najbolji);
  }

  private odaberi(i: number): void {
    this.odabran = i;
    const { x: xNaPolici, y, sirina, visina, naslov, tekst, naPolici } = this.izlosci[i]!;
    if (naPolici) {
      // Susjedi s obje strane uvijek vire, da se vidi da polica ide dalje.
      const najdalje = SIRINA - POLICA.sirina;
      const [desno, lijevo] = [SIRINA - xNaPolici - sirina - 14, 14 - xNaPolici];
      this.polica.x = Phaser.Math.Clamp(Phaser.Math.Clamp(this.polica.x, lijevo, desno), najdalje, 0);
    }
    const x = xNaPolici + (naPolici ? this.polica.x : 0);
    const natrag = this.jeNatrag(i);
    this.natpisNatrag.setTint(boja(natrag ? OSNOVNE.obrub : OSNOVNE.krema));
    this.isticanje.clear().fillStyle(boja(OSNOVNE.zlatna));
    if (natrag) {
      this.isticanje.fillRect(x, y, sirina, visina);
      this.children.bringToTop(this.natpisNatrag);
    } else {
      // Zlatni rub debljine dva piksela oko slike
      for (const [rx, ry, w, h] of [
        [x - 2, y - 2, sirina + 4, 2],
        [x - 2, y + visina, sirina + 4, 2],
        [x - 2, y, 2, visina],
        [x + sirina, y, 2, visina],
      ] as const) {
        this.isticanje.fillRect(rx, ry, w, h);
      }
    }
    this.naslov.setText(naslov);
    this.tekst.setText(tekst);
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}
