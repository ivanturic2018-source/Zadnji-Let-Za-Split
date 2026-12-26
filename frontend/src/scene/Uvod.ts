import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { IKONA } from '../grafika/sucelje';
import karta from '../podaci/karta.json';
import pravila from '../podaci/pravila.json';
import podaci from '../podaci/uvod.json';
import { PreklopniSat } from '../sucelje/PreklopniSat';
import { RutaNaKarti } from '../sucelje/RutaNaKarti';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom, pokaziGumbe } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { nacrtajKazaljke } from '../sustavi/mjesto';
import { slovaUSekundi } from '../sustavi/postavke';
import { popuni } from '../sustavi/tekst';
import { danISat } from '../sustavi/vrijeme';
import { glazba, sviraj } from '../sustavi/zvuk';

/** Ploča ispod slike: lijevo sat, desno tekst. */
const PLOCA_Y = 128;
const SAT = { x: 9, y: PLOCA_Y + 11 };
const TEKST_X = SAT.x + PreklopniSat.SIRINA + 12;
/** Na zadnjem kadru ploča zauzme lijevu stranu, da ostane mjesta za cilj. */
const SIRINA_CILJA = 158;
const TRAJANJE_RUTE = 2600;
const DALJE = ['KeyE', 'Space', 'Enter', 'ArrowRight'];

interface Dio {
  slika: string;
  x: number;
  /** Gornji rub; za ono što stoji na tlu umjesto toga je zadan donji. */
  y?: number;
  dno?: number;
  lijevo?: boolean;
  animacija?: string;
  /** Pozadina koja prolazi, u pikselima u sekundi. */
  brzina?: number;
  /** Hoda do zadane točke. */
  ideDo?: number;
  trajanje?: number;
  /** Pojavi se tek kad je tekst ispisan. */
  naKraju?: boolean;
  nosiKulen?: boolean;
  /** Uz `ideDo`: i donji rub se pomiče, npr. kad avion polijeće. */
  ideDoY?: number;
  /** Kadar slike koja ih ima više. */
  kadar?: number;
}

interface Kadar {
  sat: string;
  tekst: string;
  svjetlo: keyof typeof SVJETLO;
  /** Sredina javnog sata. */
  kazaljke?: { x: number; y: number };
  dijelovi: Dio[];
}

const kadrovi = podaci.kadrovi as Kadar[];
const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Kako je kulen dobio kartu, a Mate nije: pet slika, a između njih se okreće sat na ploči polazaka. */
export class Uvod extends Phaser.Scene {
  private redni = 0;
  private gotov = false;
  private slika!: Phaser.GameObjects.Container;
  private sat!: PreklopniSat;
  private tama!: Zatamnjenje;
  private tekst!: Phaser.GameObjects.BitmapText;
  private znakDalje!: Phaser.GameObjects.Image;
  private cijeli = '';
  private ispisano = 0;
  private naKraju: Phaser.GameObjects.Image[] = [];
  private prolaze: { sloj: Phaser.GameObjects.TileSprite; brzina: number }[] = [];
  private nosac?: { mate: Phaser.GameObjects.Sprite; kulen: Phaser.GameObjects.Image };

  constructor() {
    super('Uvod');
  }

  create(): void {
    this.redni = 0;
    this.gotov = false;
    pokaziGumbe([]);
    glazba('irska');

    this.slika = this.add.container();
    this.add.rectangle(0, PLOCA_Y, SIRINA, VISINA - PLOCA_Y, boja(OSNOVNE.ploca)).setOrigin(0).setName('ploca');
    this.add.rectangle(0, PLOCA_Y, SIRINA, 1, boja(OSNOVNE.obrub)).setOrigin(0).setName('ploca');
    this.add.rectangle(0, PLOCA_Y + 1, SIRINA, 1, boja(OSNOVNE.plocaSvijetla)).setOrigin(0).setName('ploca');
    this.tekst = napisi(this, TEKST_X, PLOCA_Y + 6, '', OSNOVNE.krema).setLineSpacing(1);
    this.znakDalje = this.add.image(SIRINA - 14, VISINA - 9, 'dalje').setOrigin(0).setDepth(10);
    this.sat = new PreklopniSat(this, SAT.x, SAT.y, kadrovi[0]!.sat).setDepth(10);
    this.dodajPreskakanje();

    this.input.on('pointerdown', () => this.dalje());
    this.input.keyboard!.addCapture([Phaser.Input.Keyboard.KeyCodes.SPACE]);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => {
      const preskace = dogadaj.code === 'Escape';
      if (dogadaj.repeat || (!preskace && !DALJE.includes(dogadaj.code)) || !preuzmi(dogadaj)) return;
      if (preskace) void this.zavrsi();
      else this.dalje();
    });

    this.pokazi(kadrovi[0]!);
    this.tama = new Zatamnjenje(this, true);
  }

  override update(_vrijeme: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    for (const { sloj, brzina } of this.prolaze) sloj.tilePositionX += brzina * dt;
    if (this.nosac) uskladiKulen(this.nosac.kulen, this.nosac.mate, 100);
    if (this.ispisano >= this.cijeli.length) return;
    this.ispisano = Math.min(this.cijeli.length, this.ispisano + slovaUSekundi() * dt);
    this.tekst.setText(this.cijeli.slice(0, Math.floor(this.ispisano)));
    if (this.ispisano === this.cijeli.length) this.tekstGotov();
  }

  private dodajPreskakanje(): void {
    const y = SAT.y + 21;
    const natpis = igraSeDodirom() ? podaci.preskociDodir : podaci.preskoci;
    napisi(this, SAT.x, y, natpis, OSNOVNE.plocaTekst).setDepth(10);
    // Polje je veće od natpisa, da ga prst lako pogodi.
    const polje = this.add.zone(0, y - 4, TEKST_X - 6, VISINA - y + 4).setOrigin(0).setDepth(10);
    polje.setInteractive({ useHandCursor: true });
    polje.on(
      'pointerdown',
      (_pokazivac: Phaser.Input.Pointer, _x: number, _y: number, dogadaj: Phaser.Types.Input.EventData) => {
        dogadaj.stopPropagation();
        void this.zavrsi();
      },
    );
  }

  /** Prvi pritisak ispiše cijeli tekst, drugi prelazi na idući kadar. */
  private dalje(): void {
    if (this.gotov) return;
    if (this.ispisano < this.cijeli.length) {
      this.ispisano = this.cijeli.length;
      this.tekst.setText(this.cijeli);
      this.tekstGotov();
      return;
    }
    this.redni++;
    const kadar = kadrovi[this.redni];
    if (kadar) this.pokazi(kadar);
    else if (this.redni === kadrovi.length) this.pokaziCilj();
    else void this.zavrsi(true);
  }

  private pokazi({ sat, tekst, svjetlo, kazaljke, dijelovi }: Kadar): void {
    this.ocisti(sat);
    for (const dio of dijelovi) this.slika.add(this.dodajDio(dio, SVJETLO[svjetlo]));
    if (kazaljke) {
      const crtez = this.add.graphics();
      const [sati, minute] = sat.split(':').map(Number) as [number, number];
      nacrtajKazaljke(crtez, kazaljke, { sati, minute });
      this.slika.add(crtez);
    }
    this.tekst.setMaxWidth(SIRINA - TEKST_X - 16).setText(tekst);
    this.cijeli = this.tekst.getTextBounds().wrappedText;
    this.tekst.setMaxWidth(0).setText('');
    this.ispisano = 0;
    this.znakDalje.setVisible(false);
  }

  private dodajDio(dio: Dio, svjetlo: number): Phaser.GameObjects.GameObject[] {
    const { slika, x, y = 0, dno, lijevo = false, animacija, brzina, ideDo, trajanje, naKraju, nosiKulen, ideDoY, kadar } = dio;
    if (brzina) {
      const sloj = this.add.tileSprite(x, y, SIRINA, VISINA, slika).setOrigin(0).setTint(svjetlo);
      if (!manjePokreta()) this.prolaze.push({ sloj, brzina });
      return [sloj];
    }
    const novi = this.add.sprite(x, dno ?? y, slika, kadar).setOrigin(0, dno === undefined ? 0 : 1).setFlipX(lijevo);
    if (!slika.startsWith('nebo') && !slika.startsWith('uvod')) novi.setTint(svjetlo);
    if (animacija) novi.play(animacija);
    if (ideDo !== undefined) this.tweens.add({ targets: novi, x: ideDo, duration: trajanje });
    if (ideDoY !== undefined) this.tweens.add({ targets: novi, y: ideDoY, duration: trajanje, ease: 'Quad.easeIn' });
    if (naKraju) this.naKraju.push(novi.setVisible(false));
    if (!nosiKulen) return [novi];
    // Kulen u ruksaku računa s Matom kojem je ishodište između stopala.
    novi.setOrigin(0.5, 1);
    const kulen = this.add.image(0, 0, 'kulen-ruksak').setTint(svjetlo);
    this.nosac = { mate: novi, kulen };
    return [kulen, novi];
  }

  /** Karta s rutom, a na ploči što igrač treba napraviti i na što paziti. */
  private pokaziCilj(): void {
    const { sat, naslov, stavke } = podaci.cilj;
    this.ocisti(sat);
    this.cijeli = '';
    this.ispisano = 0;
    this.tekst.setText('');
    for (const dio of this.children.getAll('name', 'ploca')) dio.destroy();

    const zadnji = karta.ruta.length - 1;
    void new RutaNaKarti(this, 0, [0, zadnji]).idi(zadnji, TRAJANJE_RUTE, 700);
    this.add.rectangle(0, 0, SIRINA_CILJA, VISINA, boja(OSNOVNE.ploca)).setOrigin(0).setDepth(5);
    this.add.rectangle(SIRINA_CILJA, 0, 1, VISINA, boja(OSNOVNE.obrub)).setOrigin(0).setDepth(5);
    napisi(this, SAT.x, 5, naslov, OSNOVNE.zlatna).setDepth(10);
    // Od npr. "24.12. 15:00" ostaje samo sat.
    const vrijednosti = { novac: pravila.pocetak.novac, rok: danISat(pravila.rok).split(' ')[1] };
    stavke.forEach(({ ikona, tekst }, i) => {
      const y = 21 + i * 28;
      this.add.image(SAT.x, y + 2, 'ikone', IKONA[ikona as keyof typeof IKONA]).setOrigin(0).setDepth(10);
      napisi(this, SAT.x + 14, y, popuni(tekst, vrijednosti), OSNOVNE.krema).setLineSpacing(-1).setDepth(10);
    });
    this.znakDalje.setVisible(true).setX(SIRINA_CILJA - 14);
    this.tama = new Zatamnjenje(this);
  }

  private ocisti(sat: string): void {
    this.tweens.killTweensOf(this.slika.list);
    this.slika.removeAll(true);
    this.naKraju = [];
    this.prolaze = [];
    this.nosac = undefined;
    if (this.redni) sviraj('korak', 1.7);
    this.sat.postavi(sat);
  }

  private tekstGotov(): void {
    this.znakDalje.setVisible(true);
    for (const slika of this.naKraju) slika.setVisible(true);
    if (this.naKraju.length) sviraj('kulen');
  }

  /** @param docekao Tko je pogledao sve, vidi još i kako sat okrene na odlazak aviona. */
  private async zavrsi(docekao = false): Promise<void> {
    if (this.gotov) return;
    this.gotov = true;
    if (docekao) {
      sviraj('korak', 1.7);
      this.sat.postavi(podaci.polazak);
      await cekaj(this, 1100);
    }
    await this.tama.zatamni();
    this.scene.start('Mjesto', { ime: 'dublin', uvod: true });
  }
}
