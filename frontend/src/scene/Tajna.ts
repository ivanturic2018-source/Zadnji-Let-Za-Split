import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import tekstovi from '../podaci/tajna.json';
import { Popis } from '../sucelje/Popis';
import { Zatamnjenje } from '../sucelje/Zatamnjenje';
import { pokaziGumbe } from '../sustavi/dodir';
import { VISINA } from '../sustavi/ekran';
import { preuzmi } from '../sustavi/kontrole';
import { podaciMjesta, Prizor } from '../sustavi/mjesto';
import { ucitajIgru } from '../sustavi/spremanje';
import { KRUZNI_TOK, tragDoTajne } from '../sustavi/trag';
import { ucitajZbirku } from '../sustavi/zbirka';
import { glazba } from '../sustavi/zvuk';

const PLOCA = 176;
const RUB = 9;
const TEKST_X = 25;
const PRVI_KORAK = 20;
const VISINA_KORAKA = 38;
/** Swindon u zalasku, s kamenom u sredini slobodnog dijela ekrana. */
const MINUTA = 390;

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/** Pomoć za tajni level: tri koraka i dokle je s njima stigla spremljena igra. */
export class Tajna extends Phaser.Scene {
  constructor() {
    super('Tajna');
  }

  create(): void {
    pokaziGumbe([]);
    glazba('pretpovijest');
    new Prizor(this, KRUZNI_TOK, MINUTA);
    const kamen = podaciMjesta(KRUZNI_TOK).kamen!;
    this.add.sprite(kamen.x, kamen.y, 'kamen-otok', 2).setOrigin(0.5, 1);
    this.cameras.main.setScroll(kamen.x - PLOCA - (320 - PLOCA) / 2, 0);

    const { koraci, jos } = tragDoTajne(ucitajIgru());
    const otkriven = ucitajZbirku().suveniri.includes('stonehenge');
    const ploca = this.add.container(0, 0).setScrollFactor(0);
    ploca.add(this.add.rectangle(0, 0, PLOCA, VISINA, boja(OSNOVNE.ploca)).setOrigin(0));
    ploca.add(this.add.rectangle(PLOCA, 0, 1, VISINA, boja(OSNOVNE.obrub)).setOrigin(0));
    ploca.add(napisi(this, RUB, 3, tekstovi.naslov, OSNOVNE.zlatna));
    tekstovi.koraci.forEach(({ gdje, tekst }, i) => {
      const y = PRVI_KORAK + i * VISINA_KORAKA;
      // Zvjezdica svijetli tek kad je korak obavljen.
      const znak = this.add.image(RUB, y + 2, 'zvjezdica').setOrigin(0);
      if (!koraci[i]) znak.setTint(boja(OSNOVNE.plocaSvijetla));
      ploca.add(znak);
      ploca.add(napisi(this, TEKST_X, y, gdje, OSNOVNE.krema));
      ploca.add(napisi(this, TEKST_X, y + 12, tekst, OSNOVNE.plocaTekst).setLineSpacing(-1));
    });
    const savjet = jos ? tekstovi.savjet.jos : otkriven ? tekstovi.savjet.otkriven : tekstovi.savjet.nova;
    ploca.add(napisi(this, RUB, PRVI_KORAK + 3 * VISINA_KORAKA, savjet, OSNOVNE.zlatna).setLineSpacing(-1));

    new Popis(this, 4, VISINA - 17, PLOCA - 8, [{ id: 'natrag', natpis: tekstovi.natrag }], () => this.natrag()).prikvaciZaEkran();
    this.input.keyboard!.addCapture([Phaser.Input.Keyboard.KeyCodes.SPACE]);
    this.input.keyboard!.on('keydown', (dogadaj: KeyboardEvent) => {
      if (dogadaj.code === 'Escape' && !dogadaj.repeat && preuzmi(dogadaj)) this.natrag();
    });
    new Zatamnjenje(this, true);
  }

  private natrag(): void {
    this.scene.start('Izbornik');
  }
}
