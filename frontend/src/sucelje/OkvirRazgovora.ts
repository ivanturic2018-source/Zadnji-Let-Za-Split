import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_RAZGOVORA as PLOCA } from '../grafika/registar';
import { TRAKA } from '../grafika/sucelje';
import { slovaUSekundi } from '../sustavi/postavke';
import { likovi, visinaGlasa, type ImeLika, type Redak } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { sTitulom } from '../sustavi/vitez';
import { sviraj } from '../sustavi/zvuk';
import { DUBINA } from './dubine';

/** Dok se rečenica ispisuje, lik "progovori" svakih toliko milisekundi. */
const RAZMAK_GLASA = 85;
const VRH = PLOCA.nosac;
const LIJEVO_S_PORTRETOM = 48;
const LIJEVO_BEZ_PORTRETA = 12;

/** Razgovor na ploči koja visi s trake: portret, ime i tekst slovo po slovo. */
export class OkvirRazgovora extends Phaser.GameObjects.Container {
  private readonly rubPortreta: Phaser.GameObjects.Rectangle;
  private readonly portret: Phaser.GameObjects.Image;
  private readonly ime: Phaser.GameObjects.BitmapText;
  private readonly tekst: Phaser.GameObjects.BitmapText;
  private readonly rep: Phaser.GameObjects.Image;
  private readonly znakDalje: Phaser.GameObjects.Image;

  private redci: Redak[] = [];
  private zavrsi?: () => void;
  /** Cijela rečenica, već prelomljena u redove. */
  private cijeli = '';
  private ispisano = 0;
  /** Tko govori; dok se samo opisuje što se dogodilo, portret miruje i glasa nema. */
  private govornik: ImeLika | null = null;
  private doGlasa = 0;

  /** @param gdjeJe Vodoravni položaj lika na ekranu, za strelicu prema govorniku. */
  constructor(
    scena: Phaser.Scene,
    private readonly gdjeJe: (tko: ImeLika) => number | undefined,
  ) {
    super(scena, (scena.scale.width - PLOCA.sirina) / 2, TRAKA.visina - 1);
    scena.add.existing(this);

    const obrub = Phaser.Display.Color.HexStringToColor(OSNOVNE.obrub).color;
    this.rubPortreta = scena.add.rectangle(7, VRH + 8, 34, 34, obrub).setOrigin(0);
    this.portret = scena.add.image(8, VRH + 9, 'portret-mate').setOrigin(0);
    this.ime = napisi(scena, LIJEVO_S_PORTRETOM, VRH + 2, '', OSNOVNE.zlatna);
    this.tekst = napisi(scena, LIJEVO_S_PORTRETOM, VRH + 14, '', OSNOVNE.krema).setLineSpacing(-1);
    this.rep = scena.add.image(0, VRH + PLOCA.visina - 1, 'rep-razgovora').setOrigin(0.5, 0);
    this.znakDalje = scena.add.image(PLOCA.sirina - 14, VRH + PLOCA.visina - 8, 'dalje').setOrigin(0);
    this.add([
      scena.add.image(0, 0, 'ploca-razgovora').setOrigin(0),
      this.rubPortreta,
      this.portret,
      this.ime,
      this.tekst,
      this.rep,
      this.znakDalje,
    ]);
    this.setDepth(DUBINA.razgovor).setScrollFactor(0).setVisible(false);

    scena.input.on('pointerdown', this.dalje, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => scena.input.off('pointerdown', this.dalje, this));
  }

  /** Prikaže rečenice redom; gotovo je kad igrač prođe i zadnju. */
  prikazi(redci: Redak[]): Promise<void> {
    // Neke se rečenice čuju samo ako se ranije nešto dogodilo.
    this.redci = redci.filter(({ ako }) => !ako || igra.sada.obavljeno.includes(ako));
    if (!this.redci.length) return Promise.resolve();
    this.setVisible(true);
    this.iduciRedak();
    return new Promise((gotovo) => (this.zavrsi = gotovo));
  }

  /** Prvi pritisak ispiše cijelu rečenicu, drugi prelazi na iduću. */
  dalje(): void {
    if (!this.visible) return;
    if (this.ispisano < this.cijeli.length) {
      this.ispisano = this.cijeli.length;
      this.tekst.setText(this.cijeli);
    } else {
      this.iduciRedak();
    }
  }

  /** Poziva se svaki kadar dok je scena aktivna. */
  osvjezi(delta: number): void {
    if (!this.visible) return;
    const pise = this.ispisano < this.cijeli.length;
    if (pise) {
      if (this.govornik) this.progovori(this.govornik, delta);
      this.ispisano = Math.min(this.cijeli.length, this.ispisano + (delta / 1000) * slovaUSekundi());
      this.tekst.setText(this.cijeli.slice(0, Math.floor(this.ispisano)));
    }
    if (this.govornik) this.portret.setFrame(pise && Math.floor(this.ispisano / 5) % 2 === 0 ? 1 : 0);
    this.znakDalje.setVisible(!pise);
  }

  /** Kratki tonovi umjesto riječi, svakom liku na njegovoj visini. */
  private progovori(tko: ImeLika, delta: number): void {
    this.doGlasa -= delta;
    if (this.doGlasa > 0) return;
    this.doGlasa = RAZMAK_GLASA;
    sviraj('razgovor', visinaGlasa(tko) * (0.94 + Math.random() * 0.12));
  }

  private iduciRedak(): void {
    const redak = this.redci.shift();
    if (!redak) {
      this.setVisible(false);
      this.zavrsi?.();
      return;
    }

    const { tko, slika = tko && `portret-${tko}` } = redak;
    const lijevo = slika ? LIJEVO_S_PORTRETOM : LIJEVO_BEZ_PORTRETA;
    this.rubPortreta.setVisible(Boolean(slika));
    this.portret.setVisible(Boolean(slika));
    this.ime.setText(sTitulom(redak.naslov ?? (tko ? likovi[tko].ime : '')));
    if (slika) this.portret.setTexture(slika, tko ? 0 : undefined);
    this.govornik = tko;
    this.doGlasa = 0;
    if (redak.zvuk) sviraj(redak.zvuk);

    const mjestoGovornika = tko ? this.gdjeJe(tko) : undefined;
    this.rep.setVisible(mjestoGovornika !== undefined);
    if (mjestoGovornika !== undefined) {
      this.rep.x = Phaser.Math.Clamp(Math.round(mjestoGovornika - this.x), 10, PLOCA.sirina - 10);
    }

    // Prelomi unaprijed, da riječ ne skoči u novi red usred ispisivanja.
    this.tekst.setPosition(lijevo, VRH + (slika ? 14 : 8));
    this.tekst.setMaxWidth(PLOCA.sirina - lijevo - 10).setText(sTitulom(redak.tekst));
    this.cijeli = this.tekst.getTextBounds().wrappedText;
    this.tekst.setMaxWidth(0).setText('');
    this.ispisano = 0;
  }
}
