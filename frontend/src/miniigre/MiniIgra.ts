import Phaser from 'phaser';
import tekstovi from '../podaci/miniigre.json';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { ponudi } from '../sucelje/ponudi';
import { PRIKAZ_RAZLIKE, TrakaStanja } from '../sucelje/TrakaStanja';
import { igraSeDodirom, type Gumb } from '../sustavi/dodir';
import { Kontrole } from '../sustavi/kontrole';
import type { ImeMjesta } from '../sustavi/mjesto';
import { postavke } from '../sustavi/postavke';
import { boljaOcjena, ucinakOcjene, type Ocjena, type Ucinak } from '../sustavi/pravila';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { imaZeton, nakonMiniIgre, zapamti } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { glazbaMjesta, glazbaZadatka, sviraj } from '../sustavi/zvuk';

const { zajednicko } = tekstovi;
export type ImeMiniIgre = Exclude<keyof typeof tekstovi, 'zajednicko'>;

const HOD = ['mate-hoda', 'mate-trci'];

export const kljucMiniIgre = (ime: ImeMiniIgre) => `mini-${ime}`;

/**
 * Tekstovi i brojke jedne igre. Blaže brojke iz njezina odjeljka vrijede uz "Lakše mini igre" (`lakse`)
 * i kad se igra prstima (`prstima`), a tamo može biti i zasebno `lakse`.
 */
export function podaciMiniIgre<I extends ImeMiniIgre>(ime: I, lakse: boolean, prstima = false): (typeof tekstovi)[I] {
  const osnovni = tekstovi[ime];
  const { prstima: zaPrste = {} } = osnovni as { prstima?: { lakse?: object } };
  const dodir: { lakse?: object } = prstima ? zaPrste : {};
  return { ...osnovni, ...(lakse && osnovni.lakse), ...dodir, ...(lakse && dodir.lakse) };
}

/**
 * Zajednički tijek svih mini igara: upute, igra, ocjena i njezin učinak, pa karta.
 * Pojedina igra samo pripremi scenu i javi ocjenu.
 */
export abstract class MiniIgra<I extends ImeMiniIgre> extends Phaser.Scene {
  protected podaci!: (typeof tekstovi)[I];
  protected kontrole!: Kontrole;
  private lakse = false;
  /** Što piše umjesto sata, ako se igra ondje gdje vrijeme stoji. */
  protected readonly sat: string = '';
  protected mjesto!: ImeMjesta;
  /** Rezultat prije ponavljanja kamenim žetonom. */
  private ranije?: Ocjena;
  private tama!: Zatamnjenje;
  /** Igra je u tijeku, tj. nisu otvorene ni upute ni ocjena. */
  protected traje = false;
  private javiOcjenu: (ocjena: Ocjena) => void = () => {};

  /** @param postavkeScene Npr. fizika, ako je igra treba. */
  constructor(
    private readonly ime: I,
    postavkeScene: Phaser.Types.Scenes.SettingsConfig = {},
  ) {
    super({ ...postavkeScene, key: kljucMiniIgre(ime) });
  }

  /** Slaže scenu; igra još ne počinje. */
  protected abstract pripremi(): void;
  /** Jedan kadar, i dok su otvorene upute ili ocjena. */
  protected abstract odigraj(dt: number): void;

  /** Što igrač dobije za ocjenu; tajna mini igra ima svoje nagrade. */
  protected nagrada(ocjena: Ocjena): Ucinak {
    return ucinakOcjene(ocjena);
  }

  protected zapisi(ocjena: Ocjena): void {
    igra.ocijeni(this.mjesto, ocjena);
    spremiIgru({ mjesto: this.mjesto, gotovaMiniIgra: true, stanje: igra.sada });
  }

  /** Kratka svečanost oko upisa ocjene, npr. kad Jozo postane vitez. */
  protected async prijeZapisa(): Promise<void> {}
  protected async nakonZapisa(): Promise<void> {}

  /** Što svira prije i poslije same igre. */
  protected okolnaGlazba(): void {
    glazbaMjesta(this.mjesto);
  }

  protected kamoDalje(): [scena: string, ulaz?: object] {
    return nakonMiniIgre(this.mjesto);
  }

  create({ mjesto, ranije }: { mjesto: ImeMjesta; ranije?: Ocjena }): void {
    this.mjesto = mjesto;
    igra.mjesto = mjesto;
    this.ranije = ranije;
    this.traje = false;
    // Postavka vrijedi od početka igre, da se težina ne promijeni usred nje.
    this.lakse = postavke().lakseMiniIgre;
    this.podaci = podaciMiniIgre(this.ime, this.lakse, igraSeDodirom());
    this.kontrole = new Kontrole(this, this.podaci.gumbi as Gumb[]);
    this.okolnaGlazba();
    this.pripremi();
    new TrakaStanja(this, this.sat);
    this.tama = new Zatamnjenje(this, true);
    void this.vodi();
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    this.odigraj(Math.min(delta, 50) / 1000);
  }

  /** Natpis s preostalim vremenom, npr. "Još 12 s". */
  protected jos(sekundi: number): string {
    return popuni(zajednicko.preostalo, { sekundi: Math.ceil(sekundi) });
  }

  protected zavrsi(ocjena: Ocjena): void {
    this.traje = false;
    // Tko je na kraju još hodao stane, da ne korača na mjestu dok se čita ocjena.
    for (const lik of this.children.list) {
      if (lik instanceof Phaser.GameObjects.Sprite && HOD.includes(lik.anims.getName())) lik.play('mate-stoji');
    }
    this.javiOcjenu(ocjena);
  }

  private async vodi(): Promise<void> {
    const { naziv, upute, uputeDodir, komentari } = this.podaci;
    await ponudi(this, this.kontrole, {
      naslov: this.lakse ? popuni(zajednicko.lakse, { naziv }) : naziv,
      tekst: popuni(igraSeDodirom() ? uputeDodir : upute, this.podaci),
      mogucnosti: [{ id: 'kreni', natpis: zajednicko.kreni }],
    });
    this.kontrole.otpusti();
    this.traje = true;
    glazbaZadatka(this.ime);
    const osvojena = await new Promise<Ocjena>((gotovo) => (this.javiOcjenu = gotovo));
    const ocjena = this.ranije ? boljaOcjena(this.ranije, osvojena) : osvojena;

    // Napetost popusti čim je gotovo.
    this.okolnaGlazba();
    await cekaj(this, 500);
    sviraj(ocjena === 'lose' ? 'neuspjeh' : 'uspjeh');
    const ucinak = this.nagrada(ocjena);
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zajednicko.ocjene[ocjena],
      tekst: this.ranije ? zajednicko.vrijediBolji : komentari[ocjena],
      mogucnosti: [
        { id: 'dalje', natpis: zajednicko.dalje, ucinak },
        ...(ocjena !== 'odlicno' && imaZeton() ? [{ id: 'ponovi', natpis: zajednicko.ponovi }] : []),
      ],
    });
    if (odabir === 'ponovi') {
      zapamti('zeton-potrosen');
      await this.tama.zatamni();
      this.scene.restart({ mjesto: this.mjesto, ranije: ocjena });
      return;
    }
    const zaspao = igra.obavi(ucinak);
    await cekaj(this, PRIKAZ_RAZLIKE);

    if (zaspao) {
      await this.tama.zatamni();
      const budiJozo = igra.zaspi();
      if (budiJozo) sviraj('pijetao');
      await ponudi(this, this.kontrole, {
        naslov: naziv,
        tekst: zajednicko.zaspao[budiJozo ? 'jozo' : 'prespavao'],
        mogucnosti: [{ id: 'dalje', natpis: zajednicko.dalje }],
      });
    }
    await this.prijeZapisa();
    this.zapisi(ocjena);
    await this.nakonZapisa();
    await this.tama.zatamni();
    this.scene.start(...this.kamoDalje());
  }
}
