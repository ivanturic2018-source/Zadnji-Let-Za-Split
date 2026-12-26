import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE, SVJETLO } from '../grafika/palete';
import { presvuciMatu } from '../grafika/registar';
import tekstovi from '../podaci/odjeca.json';
import podaciZavrsetaka from '../podaci/zavrseci.json';
import { igraSeDodirom, pokaziGumbe } from '../sustavi/dodir';
import { manjePokreta, SIRINA, VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { odabrana, ODJECA, otkljucana, zapamtiOdjecu } from '../sustavi/odjeca';
import { popuni } from '../sustavi/tekst';
import { dodajKorake, glazba, sviraj } from '../sustavi/zvuk';

/** Štrik je zategnut između dvije palme na Rivi i malo se objesi. */
const STRIK = { od: 16, do: 304, y: 34, objesen: 8 };
const PRVA = 41;
const RAZMAK = 34;
const TLO = 125;
const PLOCA_Y = 131;
const TEKST_X = 48;
const BRZINA = 120;
const SMJEROVI: Record<string, -1 | 1> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const POTVRDE = ['Enter', 'Space', 'KeyE'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const visinaStrika = (x: number) => {
  const t = (x - STRIK.od) / (STRIK.do - STRIK.od);
  return Math.round(STRIK.y + STRIK.objesen * 4 * t * (1 - t));
};

/** Matina odjeća suši se na buri, nasred Rive; svaki završetak doda jedan komad. */
export class Garderoba extends Phaser.Scene {
  private komadi: Phaser.GameObjects.Image[] = [];
  /** Redni broj odjeće; -1 je povratak u izbornik. */
  private odabran = 0;
  private isticanje!: Phaser.GameObjects.Graphics;
  private naziv!: Phaser.GameObjects.BitmapText;
  private stanje!: Phaser.GameObjects.BitmapText;
  private opis!: Phaser.GameObjects.BitmapText;
  private natpisNatrag!: Phaser.GameObjects.BitmapText;
  private mate!: Phaser.GameObjects.Sprite;
  private slavi = 0;

  constructor() {
    super('Garderoba');
  }

  create(): void {
    pokaziGumbe([]);
    glazba('split');
    this.slavi = 0;
    this.add.image(0, 0, 'nebo-dan').setOrigin(0);
    this.add.image(120, 20, 'oblak', 1).setOrigin(0);
    for (const sloj of ['more-daleko', 'split-sredina', 'split-tlo']) this.add.image(0, TLO - 153, sloj).setOrigin(0);
    for (const x of [STRIK.od, STRIK.do]) this.add.image(x, TLO - 5, 'palma').setOrigin(0.5, 1).setScale(1, 1.3);
    const strik = this.add.graphics().fillStyle(boja(OSNOVNE.obrub));
    for (let x = STRIK.od; x <= STRIK.do; x++) strik.fillRect(x, visinaStrika(x), 1, 1);
    this.dodajKomade();

    this.mate = this.add.sprite(PRVA, TLO, 'mate').setOrigin(0.5, 1).setTint(SVJETLO.dan).play('mate-stoji');
    dodajKorake(this.mate);
    this.dodajPlocu();
    this.input.keyboard!.addCapture([Phaser.Input.Keyboard.KeyCodes.SPACE]);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => this.naTipku(dogadaj));

    const nosi = ODJECA.findIndex(({ id }) => id === odabrana());
    this.mate.x = PRVA + nosi * RAZMAK;
    this.odaberi(nosi);
  }

  /** Mate dođe pod odjeću koju igrač gleda. */
  override update(vrijeme: number, delta: number): void {
    this.slavi = Math.max(0, this.slavi - delta);
    const razmak = PRVA + Math.max(0, this.odabran) * RAZMAK - this.mate.x;
    const korak = (BRZINA * Math.min(delta, 50)) / 1000;
    this.mate.x = Math.abs(razmak) <= korak ? this.mate.x + razmak : this.mate.x + Math.sign(razmak) * korak;
    if (razmak) this.mate.setFlipX(razmak < 0);
    this.mate.play(razmak ? 'mate-hoda' : this.slavi ? 'mate-slavi' : 'mate-stoji', true);
    if (manjePokreta()) return;
    // Povjetarac prolazi štrikom slijeva nadesno.
    this.komadi.forEach((komad, i) => (komad.x = PRVA + i * RAZMAK + Math.round(Math.sin(vrijeme / 520 - i * 0.7) * 1.2)));
  }

  private dodajKomade(): void {
    this.komadi = ODJECA.map((odjeca, i) => {
      const x = PRVA + i * RAZMAK;
      const y = visinaStrika(x);
      const komad = this.add.image(x, y - 1, `odjeca-${odjeca.id}`).setOrigin(0.5, 0);
      if (!otkljucana(odjeca)) komad.setTintFill(boja(OSNOVNE.plocaTamna));
      for (const pomak of [-6, 4]) this.add.rectangle(x + pomak, y - 2, 2, 5, boja('#e9b84a')).setOrigin(0);
      const polje = this.add.zone(x, y - 6, RAZMAK, TLO - y).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });
      polje.on('pointerdown', () => {
        this.odaberi(i);
        this.potvrdi();
      });
      return komad;
    });
    this.isticanje = this.add.graphics();
  }

  private dodajPlocu(): void {
    this.add.image(0, 0, 'traka').setOrigin(0);
    napisi(this, 6, 0, tekstovi.naslov, OSNOVNE.zlatna);
    this.natpisNatrag = napisi(this, 0, 0, tekstovi.natrag, OSNOVNE.krema).setDepth(2);
    this.natpisNatrag.x = SIRINA - 8 - this.natpisNatrag.width;
    this.add.zone(this.natpisNatrag.x - 8, 0, 60, 18).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.natrag());

    this.add.rectangle(0, PLOCA_Y, SIRINA, VISINA - PLOCA_Y, boja(OSNOVNE.ploca)).setOrigin(0);
    this.add.rectangle(0, PLOCA_Y - 1, SIRINA, 1, boja(OSNOVNE.obrub)).setOrigin(0);
    this.add.rectangle(7, PLOCA_Y + 6, 34, 34, boja(OSNOVNE.obrub)).setOrigin(0);
    this.add.image(8, PLOCA_Y + 7, 'portret-mate', 0).setOrigin(0);
    this.naziv = napisi(this, TEKST_X, PLOCA_Y + 1, '', OSNOVNE.zlatna);
    this.stanje = napisi(this, 0, PLOCA_Y + 1, '', OSNOVNE.plocaTekst);
    this.opis = napisi(this, TEKST_X, PLOCA_Y + 13, '', OSNOVNE.krema).setLineSpacing(-1).setMaxWidth(SIRINA - TEKST_X - 8);
  }

  private naTipku(dogadaj: KeyboardEvent): void {
    const { code, repeat } = dogadaj;
    const smjer = SMJEROVI[code];
    const okomito = ['ArrowUp', 'KeyW'].includes(code) ? -1 : ['ArrowDown', 'KeyS'].includes(code) ? 1 : 0;
    const potvrda = POTVRDE.includes(code) && !repeat;
    const izlaz = code === 'Escape' && !repeat;
    if ((!smjer && !okomito && !potvrda && !izlaz) || !preuzmi(dogadaj)) return;
    if (izlaz) this.natrag();
    else if (potvrda) this.potvrdi();
    else if (okomito) this.odaberi(okomito < 0 ? -1 : Math.max(0, this.odabran));
    else if (this.odabran >= 0) this.odaberi(Phaser.Math.Clamp(this.odabran + smjer!, 0, ODJECA.length - 1));
    else if (smjer === -1) this.odaberi(ODJECA.length - 1);
  }

  private odaberi(i: number): void {
    this.odabran = i;
    this.natpisNatrag.setTint(boja(i < 0 ? OSNOVNE.obrub : OSNOVNE.krema));
    this.isticanje.clear().fillStyle(boja(OSNOVNE.zlatna)).setDepth(i < 0 ? 1 : 0);
    if (i < 0) {
      this.isticanje.fillRect(this.natpisNatrag.x - 5, 1, this.natpisNatrag.width + 10, 12);
      return;
    }
    const x = PRVA + i * RAZMAK;
    // Kutovi okvira, da se odjeća i štrik između njih vide.
    const [lijevo, vrh, sirina, visina] = [x - 16, visinaStrika(x) - 6, 32, 37];
    for (const [kx, ky, sx, sy] of [[lijevo, vrh, 1, 1], [lijevo + sirina, vrh, -1, 1], [lijevo, vrh + visina, 1, -1], [lijevo + sirina, vrh + visina, -1, -1]] as const) {
      this.isticanje.fillRect(sx > 0 ? kx : kx - 7, sy > 0 ? ky : ky - 2, 7, 2).fillRect(sx > 0 ? kx : kx - 2, sy > 0 ? ky : ky - 7, 2, 7);
    }
    this.opisi();
  }

  private opisi(): void {
    const odjeca = ODJECA[this.odabran]!;
    const { naSebi, obuci, obuciDodir, zakljucano } = tekstovi.stanje;
    const dostupna = otkljucana(odjeca);
    const zavrsetak = podaciZavrsetaka.zavrseci.find(({ id }) => id === odjeca.zavrsetak);
    this.naziv.setText(odjeca.naziv);
    this.opis
      .setText(dostupna ? odjeca.opis : odjeca.prvaIgra ? tekstovi.kljucPrveIgre : popuni(tekstovi.kljuc, { zavrsetak: zavrsetak?.naziv, trag: zavrsetak?.trag }))
      .setTint(boja(dostupna ? OSNOVNE.krema : OSNOVNE.plocaTekst));
    this.stanje.setText(!dostupna ? zakljucano : odjeca.id === odabrana() ? naSebi : igraSeDodirom() ? obuciDodir : obuci);
    this.stanje.x = SIRINA - 8 - this.stanje.width;
  }

  private potvrdi(): void {
    if (this.odabran < 0) {
      this.natrag();
      return;
    }
    const odjeca = ODJECA[this.odabran]!;
    if (!otkljucana(odjeca)) {
      sviraj('korak', 0.6);
      return;
    }
    if (odjeca.id === odabrana()) return;
    zapamtiOdjecu(odjeca.id);
    presvuciMatu(this);
    sviraj('uspjeh');
    this.slavi = 900;
    this.opisi();
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}
