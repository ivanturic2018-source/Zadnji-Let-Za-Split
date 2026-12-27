import Phaser from 'phaser';
import { napraviVozilo } from '../grafika/napraviVozilo';
import type { Vozilo, VrstaVozila } from '../grafika/Vozilo';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { ponudi } from '../sucelje/ponudi';
import { PRIKAZ_RAZLIKE, TrakaStanja } from '../sucelje/TrakaStanja';
import { Kisa } from '../sucelje/Kisa';
import { Snijeg } from '../sucelje/Snijeg';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { SIRINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { Krajolik } from '../sustavi/krajolik';
import { ucinakVoznje } from '../sustavi/pravila';
import { igra } from '../sustavi/stanje';
import {
  dolazakU,
  voznjaIz,
  type DogadajVoznje,
  type PocetakVoznje,
  type Voznja as PodaciVoznje,
} from '../sustavi/voznje';

/** Tko pretječe: trajanje prolaska i dio puta nakon kojeg ga netko komentira. */
const PROLAZNICI: Record<
  DogadajVoznje,
  {
    trajanje: number;
    komentar: number;
    animacija?: string;
    /** Visina, za one koji lete ili stoje u daljini. */
    y?: number;
    /** Ne pretječe, nego ostaje iza vozila. */
    ostaje?: boolean;
    /** Ostaje, ali bliže kameri nego vozilo. */
    ispred?: boolean;
  }
> = {
  // Znak stoji uz cestu, pa prolazi jednako brzo kao i ona.
  'putokaz-belfast': { trajanje: 4040, komentar: 0.45, y: 151, ostaje: true },
  bor: { trajanje: 4300, komentar: 0.45, y: 150, ostaje: true },
  'putokaz-engleska': { trajanje: 3540, komentar: 0.34, y: 178, ostaje: true, ispred: true },
  // Ime je toliko dugo da ploča prolazi još i dok se o njoj priča.
  'ploca-cijela': { trajanje: 6800, komentar: 0.3, y: 150, ostaje: true },
  'bala-inje': { trajanje: 3700, komentar: 0.2, y: 150, ostaje: true },
  'ovca-slovo': { trajanje: 3600, komentar: 0.2, y: 150, ostaje: true },
  zahod: { trajanje: 3800, komentar: 0.2, y: 150, ostaje: true },
  galeb: { trajanje: 4200, komentar: 0.45, animacija: 'galeb-ide', y: 124 },
  puz: { trajanje: 9000, komentar: 0.3, animacija: 'puz-ide' },
};
/** Donji lijevi kut vozila, tako da svako stoji otprilike na sredini ekrana. */
const MJESTO_VOZILA: Record<VrstaVozila, { x: number; y: number }> = {
  posta: { x: 104, y: 170 },
  hidroavion: { x: 96, y: 140 },
  razgled: { x: 90, y: 171 },
  riksa: { x: 110, y: 170 },
  vlak: { x: 40, y: 172 },
  kosti: { x: 92, y: 170 },
  curry: { x: 104, y: 171 },
  turneja: { x: 70, y: 172 },
  sirar: { x: 100, y: 171 },
  zavoji: { x: 104, y: 171 },
  moris: { x: 116, y: 171 },
  kocija: { x: 58, y: 173 },
};
/** Slojevi krajolika, od najudaljenijeg do onoga po kojem se ide. */
const SLOJEVI: Record<PodaciVoznje['krajolik'], [string, string, string]> = {
  irska: ['irska-daleko', 'irska-sredina', 'cesta'],
  let: ['let-daleko', 'let-sredina', 'let-oblaci'],
  skotska: ['skotska-daleko', 'skotska-sredina', 'cesta-snijeg'],
  'stari-grad': ['skotska-daleko', 'stari-grad', 'cesta-snijeg'],
  pruga: ['skotska-daleko', 'skotska-sredina', 'pruga-snijeg'],
  engleska: ['engleska-daleko', 'engleska-sredina', 'cesta'],
  wales: ['wales-daleko', 'wales-sredina', 'cesta'],
  autocesta: ['london-kotrlja', 'predgradje', 'autocesta'],
  sela: ['sela-daleko', 'engleska-sredina', 'cesta'],
};
/** Pretječu bliže kameri, da ih vozilo ne sakrije. */
const TRAKA_ZA_PRETJECANJE = 178;

/** Vožnja između dva mjesta: krajolik prolazi, likovi razgovaraju i igrač bira odgovor. */
export class Voznja extends Phaser.Scene {
  private kontrole!: Kontrole;
  private krajolik!: Krajolik;
  private vozilo!: Vozilo;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private brzina = 0;
  private oborine?: Snijeg | Kisa;

  constructor() {
    super('Voznja');
  }

  create({ iz }: { iz: PocetakVoznje }): void {
    const voznja = voznjaIz(iz);
    igra.mjesto = iz;
    this.brzina = voznja.brzina;
    this.kontrole = new Kontrole(this);
    this.krajolik = this.slozi(voznja.krajolik);
    this.oborine = voznja.snijeg ? new Snijeg(this, 200, 180) : voznja.kisa ? new Kisa(this, 200) : undefined;
    const { x, y } = MJESTO_VOZILA[voznja.vozilo];
    this.vozilo = napraviVozilo(this, voznja.vozilo, x, y, this.krajolik.svjetlo).setDepth(170);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.vozilo.gdje(tko));
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, true);
    void this.vozi(voznja);
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    const dt = Math.min(delta, 50) / 1000;
    this.krajolik.pomakni(this.brzina * dt);
    this.vozilo.osvjezi(dt);
    this.oborine?.osvjezi(dt);
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  private async vozi(voznja: PodaciVoznje): Promise<void> {
    await cekaj(this, 900);
    for (const { dogadaj, umotaj, redci } of voznja.dijelovi) {
      if (umotaj) this.vozilo.umotaj?.(umotaj);
      if (dogadaj) await this.pretekni(dogadaj);
      await this.razgovor.prikazi(redci);
    }

    const odabir = await ponudi(this, this.kontrole, {
      naslov: voznja.pitanje,
      mogucnosti: voznja.odgovori.map(({ natpis, ucinak }, i) => ({ id: String(i), natpis, ucinak })),
    });
    const odgovor = voznja.odgovori[Number(odabir)]!;
    igra.obavi(odgovor.ucinak);
    await cekaj(this, PRIKAZ_RAZLIKE);
    await this.razgovor.prikazi(odgovor.poslije);

    this.vozilo.uspavajMatu();
    await cekaj(this, 1200);
    await this.tama.zatamni(voznja.dolazak);
    igra.obavi(ucinakVoznje(voznja.minute));
    await cekaj(this, 3000);
    this.tama.opisi('');
    this.scene.start(...dolazakU(voznja.do));
  }

  private slozi(krajolik: PodaciVoznje['krajolik']): Krajolik {
    const [daleko, sredina, blizu] = SLOJEVI[krajolik];
    return new Krajolik(this, igra.sada.minute, [
      { slika: daleko, brzina: 0.15 },
      { slika: sredina, brzina: 0.45 },
      { slika: blizu, brzina: 1 },
    ]);
  }

  /** Netko pretekne vozilo ili nešto prođe uz cestu; razgovor se nastavlja kad je već dobro vidljiv. */
  private async pretekni(tko: DogadajVoznje): Promise<void> {
    const { trajanje, komentar, animacija, y = TRAKA_ZA_PRETJECANJE, ostaje, ispred = !ostaje } = PROLAZNICI[tko];
    const slika = this.add
      .sprite(0, y, tko)
      .setOrigin(0.5, 1)
      .setDepth(ispred ? TRAKA_ZA_PRETJECANJE : 1)
      .setTint(this.krajolik.svjetlo);
    if (animacija) slika.play(animacija);
    const izvan = slika.width / 2 + 6;
    const [od, doX] = ostaje ? [SIRINA + izvan, -izvan] : [-izvan, SIRINA + izvan];
    slika.x = od;
    this.tweens.add({ targets: slika, x: doX, duration: trajanje, onComplete: () => slika.destroy() });
    await cekaj(this, trajanje * komentar);
  }
}
