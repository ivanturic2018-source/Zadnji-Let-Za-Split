import Phaser from 'phaser';
import { jeDrzan, naGumb, pokaziGumbe, prikazaniGumbi, type Gumb } from './dodir';

type Tipke = Record<
  'lijevo' | 'desno' | 'gore' | 'dolje' | 'a' | 'd' | 'w' | 's' | 'trk' | 'e' | 'razmaknica' | 'enter',
  Phaser.Input.Keyboard.Key
>;
type Pritisak = 'radnja' | 'pauza' | 'gore' | 'dolje';

const PRITISCI: Record<string, Pritisak> = {
  KeyE: 'radnja',
  Space: 'radnja',
  Enter: 'radnja',
  Escape: 'pauza',
  ArrowUp: 'gore',
  KeyW: 'gore',
  ArrowDown: 'dolje',
  KeyS: 'dolje',
};
/** Gumbi kod kojih je važan sam pritisak, a ne koliko dugo se drže. */
const jePritisak = (gumb: Gumb): gumb is Pritisak =>
  gumb === 'radnja' || gumb === 'pauza' || gumb === 'gore' || gumb === 'dolje';

const preuzeti = new WeakSet<KeyboardEvent>();

/**
 * Vraća true samo prvom dijelu igre koji zatraži pritisak. Phaser isti pritisak zna
 * javiti više puta, i to raznim scenama, pa bi inače jedan Esc zatvorio i opet otvorio pauzu.
 */
export function preuzmi(dogadaj: KeyboardEvent): boolean {
  if (preuzeti.has(dogadaj)) return false;
  preuzeti.add(dogadaj);
  return true;
}

/** Tipke i gumbi na ekranu na jednom mjestu; scene ne moraju znati odakle pritisak dolazi. */
export class Kontrole {
  private readonly tipke: Tipke;
  /** Prikazuju se nakon pauze; dok je otvoren popis, to su gumbi za biranje. */
  private gumbi: readonly Gumb[];
  /** Bilježi se iz događaja, da se ne izgubi pritisak kraći od jednog kadra. */
  private readonly pritisci = new Set<Pritisak>();
  /** Dok je otvoren popis s izborom, sve pritiske osim pauze prima on. */
  popisOtvoren = false;

  /** @param gumbi Što se na mobitelu prikazuje uz gumb za pauzu. */
  constructor(
    private readonly scena: Phaser.Scene,
    gumbi: readonly Gumb[] = [],
  ) {
    const k = Phaser.Input.Keyboard.KeyCodes;
    const tipkovnica = scena.input.keyboard!;
    this.tipke = tipkovnica.addKeys({
      lijevo: k.LEFT,
      desno: k.RIGHT,
      gore: k.UP,
      dolje: k.DOWN,
      a: k.A,
      d: k.D,
      w: k.W,
      s: k.S,
      trk: k.SHIFT,
      e: k.E,
      razmaknica: k.SPACE,
      enter: k.ENTER,
    }) as Tipke;
    tipkovnica.addCapture([k.SPACE, k.UP, k.DOWN]);
    // Phaser sam uklanja slušače tipkovnice kad se scena ugasi, a događaje scene ne.
    tipkovnica.on('keydown', (dogadaj: KeyboardEvent) => {
      const pritisak = PRITISCI[dogadaj.code];
      if (!pritisak || dogadaj.repeat || (this.popisOtvoren && pritisak !== 'pauza')) return;
      if (preuzmi(dogadaj)) this.pritisci.add(pritisak);
    });

    this.gumbi = [...gumbi, 'pauza'];
    pokaziGumbe(this.gumbi);
    const prestaniSlusati = naGumb((gumb) => {
      if (!jePritisak(gumb) || !scena.sys.isActive()) return;
      if (!this.popisOtvoren || gumb === 'pauza') this.pritisci.add(gumb);
    });
    scena.events.on('resume', this.nastavi, this);
    scena.events.once('shutdown', () => {
      prestaniSlusati();
      scena.events.off('resume', this.nastavi, this);
    });
  }

  /** -1 lijevo, 1 desno, 0 stoji. */
  get smjer(): number {
    const t = this.tipke;
    const lijevo = t.lijevo.isDown || t.a.isDown || jeDrzan('lijevo');
    const desno = t.desno.isDown || t.d.isDown || jeDrzan('desno');
    return Number(desno) - Number(lijevo);
  }

  /** -1 gore, 1 dolje, 0 stoji; dok se tipka drži. */
  get smjerOkomito(): number {
    const t = this.tipke;
    const gore = t.gore.isDown || t.w.isDown || jeDrzan('gore');
    const dolje = t.dolje.isDown || t.s.isDown || jeDrzan('dolje');
    return Number(dolje) - Number(gore);
  }

  get trci(): boolean {
    return this.tipke.trk.isDown || jeDrzan('trk');
  }

  /** Dok se drži E, razmaknica, Enter ili gumb na ekranu. */
  get drziRadnju(): boolean {
    const { e, razmaknica, enter } = this.tipke;
    return e.isDown || razmaknica.isDown || enter.isDown || jeDrzan('radnja');
  }

  /** E, razmaknica ili Enter; svaki pritisak vrijedi jednom. */
  radnja(): boolean {
    return this.pritisci.delete('radnja');
  }

  /** Pomak za jednu traku: -1 gore, 1 dolje, 0 ništa. */
  okomito(): number {
    return Number(this.pritisci.delete('dolje')) - Number(this.pritisci.delete('gore'));
  }

  /** Esc u sceni koja se njime preskače umjesto da stane. */
  preskace(): boolean {
    return this.pritisci.delete('pauza');
  }

  /** Na Esc zaustavi scenu i otvori pauzu. Vraća true ako je scena zaustavljena. */
  pauziraj(): boolean {
    if (!this.pritisci.delete('pauza')) return false;
    this.gumbi = prikazaniGumbi();
    this.scena.scene.launch('Pauza', { iz: this.scena.scene.key });
    this.scena.scene.pause();
    return true;
  }

  /** Zaboravlja pritisnute tipke, npr. kad se igra vrati iz pauze. */
  otpusti(): void {
    this.pritisci.clear();
    for (const tipka of Object.values(this.tipke)) tipka.reset();
  }

  private nastavi(): void {
    this.otpusti();
    pokaziGumbe(this.gumbi);
  }
}
