import Phaser from 'phaser';
import { napisi, sirinaTeksta, uFontu, VISINA_REDA } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { igraSeDodirom } from '../sustavi/dodir';
import { SIRINA as SIRINA_SLIKE } from '../sustavi/ekran';
import { prelomi } from '../sustavi/tekst';

const RUB = 5;
const TREPTAJ = 500;
/** Ove tipke ne mijenjaju tekst, pa idu dalje igri: biranje na popisu i odustajanje. */
const ZA_IGRU = ['ArrowUp', 'ArrowDown', 'Escape'];

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;

/**
 * Polje za tekst u fontu igre. Piše se u pravo, nevidljivo polje preglednika iznad slike,
 * jer samo ono otvara tipkovnicu na mobitelu i zna za kvačice.
 */
export class PoljeZaUnos extends Phaser.GameObjects.Container {
  private readonly unos = document.createElement('input');
  private readonly natpis: Phaser.GameObjects.BitmapText;
  private readonly kursor: Phaser.GameObjects.Rectangle;
  private readonly visina: number;
  /** Prvi vidljivi redak, kad ih je više nego što stane. */
  private prvi = 0;

  /**
   * @param naEnter Potvrda s tipkovnice, i one na mobitelu.
   * @param redaka U koliko se redaka dulji tekst sam prelama.
   */
  constructor(
    scena: Phaser.Scene,
    x: number,
    y: number,
    private readonly sirina: number,
    najvise: number,
    private readonly uputa: string,
    naEnter: () => void,
    private readonly redaka = 1,
  ) {
    super(scena, x, y);
    scena.add.existing(this);
    this.visina = redaka * VISINA_REDA + 3;
    this.natpis = napisi(scena, RUB, 0, '', OSNOVNE.krema);
    this.kursor = scena.add.rectangle(RUB, 3, 1, 9, boja(OSNOVNE.zlatna)).setOrigin(0);
    this.add([
      scena.add.rectangle(0, 0, sirina, this.visina, boja(OSNOVNE.zlatna)).setOrigin(0),
      scena.add.rectangle(1, 1, sirina - 2, this.visina - 2, boja(OSNOVNE.plocaTamna)).setOrigin(0),
      this.natpis,
      this.kursor,
    ]);

    const { unos } = this;
    Object.assign(unos, { type: 'text', maxLength: najvise, autocomplete: 'off', spellcheck: false, enterKeyHint: 'send' });
    unos.setAttribute('aria-label', uputa);
    // Font od 16 px sprječava da iPhone poveća stranicu pri pisanju.
    unos.style.cssText = 'position:fixed;z-index:1;opacity:0;font-size:16px;border:0;padding:0;margin:0';
    unos.addEventListener('keydown', (dogadaj) => {
      if (!ZA_IGRU.includes(dogadaj.key)) dogadaj.stopPropagation();
      if (dogadaj.key !== 'Enter' || dogadaj.repeat || dogadaj.isComposing) return;
      dogadaj.preventDefault();
      naEnter();
    });
    // Na računalu polje uvijek čeka slova, da "e" u nadimku ne postane potvrda.
    unos.addEventListener('blur', () => {
      if (!igraSeDodirom()) window.setTimeout(() => unos.isConnected && unos.focus());
    });
    document.body.append(unos);
    this.namjesti();
    unos.focus();

    const namjesti = () => requestAnimationFrame(() => this.namjesti());
    const osvjezi = (vrijeme: number) => this.osvjezi(vrijeme);
    window.addEventListener('resize', namjesti);
    scena.events.on('update', osvjezi);
    this.once(Phaser.GameObjects.Events.DESTROY, () => {
      window.removeEventListener('resize', namjesti);
      scena.events.off('update', osvjezi);
      unos.remove();
    });
  }

  get vrijednost(): string {
    return this.unos.value.normalize('NFC').trim();
  }

  /** Nevidljivo polje stoji točno preko nacrtanog. */
  private namjesti(): void {
    const { left, top, width } = this.scene.game.canvas.getBoundingClientRect();
    const uvecanje = width / SIRINA_SLIKE;
    Object.assign(this.unos.style, {
      left: `${left + this.x * uvecanje}px`,
      top: `${top + this.y * uvecanje}px`,
      width: `${this.sirina * uvecanje}px`,
      height: `${this.visina * uvecanje}px`,
    });
  }

  private osvjezi(vrijeme: number): void {
    const { value, selectionEnd } = this.unos;
    const redci = prelomi(uFontu(value), this.sirina - 2 * RUB, sirinaTeksta);
    const mjesto = [...value.slice(0, selectionEnd ?? value.length)].length;
    const redak = redci.findLastIndex(({ od }) => od <= mjesto);
    this.prvi = Phaser.Math.Clamp(this.prvi, redak - this.redaka + 1, redak);
    const vidljivi = redci.slice(this.prvi, this.prvi + this.redaka).map(({ tekst }) => tekst);
    this.natpis.setText(value ? vidljivi.join('\n') : this.uputa).setTint(boja(value ? OSNOVNE.krema : OSNOVNE.plocaTekst));
    const { tekst, od } = redci[redak]!;
    const ispred = [...tekst].slice(0, mjesto - od).join('');
    this.kursor.setPosition(RUB + (ispred ? sirinaTeksta(ispred) + 1 : -1), 3 + (redak - this.prvi) * VISINA_REDA);
    this.kursor.setVisible(document.activeElement === this.unos && vrijeme % (TREPTAJ * 2) < TREPTAJ);
  }
}
