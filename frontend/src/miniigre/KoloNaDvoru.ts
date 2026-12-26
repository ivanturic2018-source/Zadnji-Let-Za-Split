import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { DUBINA } from '../sucelje/dubine';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { igraSeDodirom, naGumb, pokaziGumbe } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { KORACI, Kolo, type Korak, type Nota } from '../sustavi/kolo';
import { ocjenaPoPostotku } from '../sustavi/pravila';
import { tekstoviMjesta, type ImeLika } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { sviraj, uMelodiji } from '../sustavi/zvuk';
import { MiniIgra } from './MiniIgra';

const boja = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const TIPKE: Record<string, Korak> = {
  ArrowLeft: 'lijevo', KeyA: 'lijevo', ArrowDown: 'dolje', KeyS: 'dolje', ArrowUp: 'gore', KeyW: 'gore', ArrowRight: 'desno', KeyD: 'desno',
};
const CRTA = { x: 52, y: 31 };
const KRUNA = 4;
const POD = 160;
const RAZMAK = 27;
/** Tko koga drži za ruku; Mate je u sredini, a kraljica do njega. */
const KRUG = ['dvorjanin-0', 'graham', 'dvorjanin-1', 'percival', 'kraljica', 'mate', 'sorry', 'dvorjanin-2', 'dvorjanin-3', 'dvorjanin-1'] as const;
const MATE = KRUG.indexOf('mate');
const KRALJICA = KRUG.indexOf('kraljica');

/** Ples u kojem se cijeli dvor uhvati za ruke, a strelice stižu u ritmu glazbe. */
export class KoloNaDvoru extends MiniIgra<'kolo'> {
  private kolo!: Kolo;
  private krenulo = false;
  private plesaci: Phaser.GameObjects.Sprite[] = [];
  private ruke!: Phaser.GameObjects.Graphics;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private slike = new Map<number, Phaser.GameObjects.Image>();
  private traka!: Phaser.GameObjects.Graphics;
  private pritisnuto: Korak[] = [];
  /** Koliko visoko se skače: raste s nizom pogodaka, a pad ga sruši. */
  private polet = 0.35;
  private spotice = 0;
  private bljesak = 0;
  private razgovor!: OkvirRazgovora;
  private natpisVrijeme!: Phaser.GameObjects.BitmapText;
  private natpisTocno!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('kolo');
  }

  protected pripremi(): void {
    this.kolo = new Kolo(this.podaci);
    this.krenulo = false;
    this.slike = new Map();
    this.pritisnuto = [];
    this.polet = 0.35;
    this.spotice = 0;
    this.bljesak = 0;
    this.add.image(0, 0, 'dvorana-ples').setOrigin(0);
    this.ruke = this.add.graphics().setDepth(9);
    this.kulen = this.add.image(0, 0, 'kulen-ruksak').setDepth(10);
    this.plesaci = KRUG.map((ime, i) => {
      const slika = ime === 'mate' ? 'mate' : ime.startsWith('dvorjanin') ? ime : `lik-${ime}`;
      return this.add.sprite(0, 0, slika, 0).setOrigin(0.5, 1).setDepth(11).setFlipX(i > MATE);
    });
    this.jozo = this.add.sprite(0, 0, 'jozo', 0).setOrigin(0.5, 1).setDepth(12);
    this.add.sprite(300, 172, 'henrietta').setOrigin(0.5, 1).setDepth(12).setFlipX(true).play('henrietta-gleda');
    this.traka = this.add.graphics().setDepth(DUBINA.oznake);
    const natpis = (x: number) => napisi(this, x, 47, '', OSNOVNE.krema).setDepth(DUBINA.oznake).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1);
    this.natpisVrijeme = natpis(6);
    this.natpisTocno = natpis(0);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.gdje(tko));
    this.postavi();
    this.nacrtajTraku();

    this.input.keyboard!.on('keydown', ({ code, repeat }: KeyboardEvent) => {
      if (!repeat && TIPKE[code]) this.pritisnuto.push(TIPKE[code]);
    });
    this.events.once('shutdown', naGumb((gumb) => {
      const korak = KORACI.find((k) => k === gumb);
      if (korak) this.pritisnuto.push(korak);
    }));
  }

  protected odigraj(dt: number): void {
    const pritisci = this.pritisnuto.splice(0);
    if (!this.traje) {
      this.razgovor.osvjezi(dt * 1000);
      if (this.kontrole.radnja()) this.razgovor.dalje();
      return;
    }
    const svira = uMelodiji('kolo');
    if (!this.krenulo) {
      // Prva doba plesa je prva doba melodije.
      this.krenulo = true;
      this.kolo = new Kolo(this.podaci, Math.random, svira === undefined ? 0.5 : -svira);
    }
    if (svira !== undefined) this.kolo.uskladi(svira, dt);
    for (const nota of this.kolo.osvjezi(dt)) this.pogrijesi(nota);
    for (const korak of pritisci) this.zakoraci(korak);
    this.spotice = Math.max(0, this.spotice - dt);
    this.bljesak = Math.max(0, this.bljesak - dt);
    this.polet += (Math.min(1, 0.4 + this.kolo.niz * 0.05) - this.polet) * Math.min(1, dt * 4);
    this.postavi();
    this.nacrtajTraku();
    if (!this.kolo.gotovo) return;
    this.zavrsi(ocjenaPoPostotku(this.kolo.posto, this.podaci.posto));
    if (this.kolo.posto > this.podaci.posto.odlicno) this.plesaci[MATE]!.play('mate-slavi');
  }

  private zakoraci(korak: Korak): void {
    const ishod = this.kolo.pritisni(korak);
    if (!ishod) return;
    if (!ishod.tocno) {
      this.pogrijesi(ishod.nota);
      return;
    }
    // Pogodak se vidi, a ne čuje, da ne smeta ritmu.
    this.bljesak = 0.14;
    const slika = this.slike.get(ishod.nota.broj);
    this.slike.delete(ishod.nota.broj);
    if (slika) this.tweens.add({ targets: slika, scale: 1.7, alpha: 0, duration: 200, onComplete: () => slika.destroy() });
    const { niz } = this.kolo;
    if (niz && niz % 10 === 0) this.iskoci(popuni(this.podaci.natpisi.niz, { broj: niz }), OSNOVNE.zlatna);
  }

  private pogrijesi({ broj }: Nota): void {
    this.spotice = 0.3;
    sviraj('korak', 0.6);
    const slika = this.slike.get(broj);
    this.slike.delete(broj);
    if (slika) this.tweens.add({ targets: slika.setTint(0x77718a), y: slika.y + 26, angle: 60, alpha: 0, duration: 320, onComplete: () => slika.destroy() });
    this.iskoci(this.podaci.natpisi.krivo, '#ffb3a0');
  }

  /* ---------- Svečanost ---------- */

  protected override async prijeZapisa(): Promise<void> {
    const redci = this.vitez();
    await this.svecano(redci.slice(0, this.dodir(redci)));
    this.cameras.main.flash(260, 255, 246, 201);
  }

  protected override async nakonZapisa(): Promise<void> {
    const redci = this.vitez();
    await this.svecano(redci.slice(this.dodir(redci)));
  }

  private vitez() {
    return tekstoviMjesta('london').vitez ?? [];
  }

  /** Mjesto u razgovoru na kojem mač dotakne krilo; od tada Jozo ima titulu i šljem. */
  private dodir(redci: { zvuk?: string }[]): number {
    return redci.findIndex(({ zvuk }) => zvuk) + 1;
  }

  private async svecano(redci: Parameters<OkvirRazgovora['prikazi']>[0]): Promise<void> {
    pokaziGumbe(['radnja', 'pauza']);
    this.plesaci[MATE]!.play('mate-stoji');
    await this.razgovor.prikazi(redci);
  }

  private gdje(tko: ImeLika): number | undefined {
    const i = (KRUG as readonly string[]).indexOf(tko);
    return i < 0 ? undefined : this.plesaci[i]!.x;
  }

  /* ---------- Crtanje ---------- */

  /** Lanac ide četiri dobe desno pa četiri lijevo, a na svaku dobu poskoči. */
  private postavi(): void {
    const doba = Math.max(0, this.traje || this.krenulo ? (this.kolo.vrijeme * this.podaci.tempo) / 60 : 0);
    const plese = this.traje;
    const hod = plese ? Math.sin((doba * Math.PI) / 4) * 14 : 0;
    const prviX = SIRINA / 2 - ((KRUG.length - 1) * RAZMAK) / 2 - 8 + hod;
    this.ruke.clear();
    this.plesaci.forEach((plesac, i) => {
      // Val prođe kroz lanac, jer nitko nije baš istodobno.
      const poskok = plese ? Math.abs(Math.sin((doba - i * 0.06) * Math.PI)) * 7 * this.polet : 0;
      const spotice = this.spotice && i === MATE ? 3 : 0;
      plesac.setPosition(Math.round(prviX + i * RAZMAK), Math.round(POD - poskok + spotice));
      if (plese) plesac.setFrame(i === MATE ? (Math.floor(doba) % 2 ? 3 : 5) : Math.floor(doba + i) % 2 ? 2 : 0);
      if (!i) return;
      const lijevi = this.plesaci[i - 1]!;
      for (const [debljina, nijansa] of [[3, OSNOVNE.obrub], [1, '#f3c9a8']] as const) {
        const [x1, y1, x2, y2] = [lijevi.x + 4, lijevi.y - 10, plesac.x - 4, plesac.y - 10];
        for (let k = 0; k <= 10; k++) {
          const y = y1 + ((y2 - y1) * k) / 10 + Math.sin((k / 10) * Math.PI) * 3;
          this.ruke.fillStyle(boja(nijansa)).fillRect(Math.round(x1 + ((x2 - x1) * k) / 10) - (debljina >> 1), Math.round(y) - (debljina >> 1), debljina, debljina);
        }
      }
    });
    uskladiKulen(this.kulen, this.plesaci[MATE]!, igra.sada.kulen);
    // Jozo pleše sam, ispred svih, i ne gleda u noge.
    this.jozo.setPosition(Math.round(this.plesaci[KRALJICA]!.x + 13 - hod * 0.4), Math.round(175 - (plese ? Math.abs(Math.sin(doba * Math.PI)) * 5 : 0)));
    if (plese) this.jozo.setFrame(Math.floor(doba * 2) % 4 === 0 ? 3 : 0).setFlipX(Math.floor(doba / 4) % 2 === 1);
  }

  private nacrtajTraku(): void {
    const { putuje, natpisi } = this.podaci;
    const g = this.traka.clear();
    g.fillStyle(boja(OSNOVNE.obrub)).fillRect(0, 17, SIRINA, 29).fillStyle(boja(OSNOVNE.plocaTamna)).fillRect(0, 18, SIRINA, 27);
    g.fillStyle(boja(OSNOVNE.plocaSvijetla)).fillRect(0, CRTA.y, SIRINA, 1);
    // Zlatna crta i mjesto na kojem se nota hvata
    const zlatna = boja(this.bljesak ? '#fff6c9' : OSNOVNE.zlatna);
    g.fillStyle(boja(OSNOVNE.obrub)).fillCircle(CRTA.x + 0.5, CRTA.y + 0.5, 13).fillStyle(zlatna).fillCircle(CRTA.x + 0.5, CRTA.y + 0.5, 12).fillStyle(boja(this.bljesak ? '#7a6a3a' : OSNOVNE.ploca)).fillCircle(CRTA.x + 0.5, CRTA.y + 0.5, 10);
    g.fillStyle(zlatna).fillRect(CRTA.x, 18, 1, 3).fillRect(CRTA.x, 42, 1, 3);

    const put = SIRINA + 12 - CRTA.x;
    for (const nota of this.kolo.note) {
      const doCrte = nota.kada - this.kolo.vrijeme;
      if (nota.stanje !== 'ceka' || doCrte > putuje || !this.krenulo) continue;
      let slika = this.slike.get(nota.broj);
      if (!slika) {
        slika = this.add.image(0, CRTA.y, 'strelica-kola', 0).setDepth(DUBINA.oznake + 1);
        this.slike.set(nota.broj, slika);
      }
      slika.setX(Math.round(CRTA.x + (doCrte / putuje) * put)).setFrame(this.kolo.vidiKorak(nota) ? KORACI.indexOf(nota.korak) : KRUNA);
    }

    this.natpisVrijeme.setText(this.jos(Math.max(0, Math.min(this.podaci.trajanje, this.podaci.trajanje - this.kolo.vrijeme))));
    this.natpisTocno.setText(popuni(natpisi.tocno, { broj: this.kolo.postoDosad }));
    this.natpisTocno.x = SIRINA - (igraSeDodirom() ? 44 : 6) - this.natpisTocno.width;
    g.fillStyle(boja(OSNOVNE.plocaTamna), 0.85);
    for (const { x, width } of [this.natpisVrijeme, this.natpisTocno]) g.fillRect(x - 4, 48, width + 8, 12);
  }

  private iskoci(tekst: string, hex: string): void {
    const znak = napisi(this, CRTA.x + 24, 78, tekst, hex).setOrigin(0.5, 1).setDropShadow(1, 1, boja(OSNOVNE.obrub), 1).setDepth(DUBINA.oznake);
    this.tweens.add({ targets: znak, y: 66, alpha: { from: 1, to: 0 }, duration: 700, onComplete: () => znak.destroy() });
  }
}
