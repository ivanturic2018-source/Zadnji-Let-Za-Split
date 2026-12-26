import Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { uskladiKulen } from '../grafika/likovi';
import { OSNOVNE } from '../grafika/palete';
import { napraviVozilo } from '../grafika/napraviVozilo';
import type { Vozilo } from '../grafika/Vozilo';
import { kljucMiniIgre, type ImeMiniIgre } from '../miniigre/MiniIgra';
import tekstoviPoslova from '../podaci/poslovi.json';
import pravila from '../podaci/pravila.json';
import stonehenge from '../podaci/stonehenge.json';
import type { Posao } from '../poslovi/Posao';
import { napraviPosao } from '../poslovi/poslovi';
import { DUBINA } from '../sucelje/dubine';
import { Kaplje } from '../sucelje/Kaplje';
import { Kisa } from '../sucelje/Kisa';
import { Mrak } from '../sucelje/Mrak';
import { OkvirRazgovora } from '../sucelje/OkvirRazgovora';
import { opisUcinka, ponudi } from '../sucelje/ponudi';
import { Snijeg } from '../sucelje/Snijeg';
import { TrakaStanja } from '../sucelje/TrakaStanja';
import { cekaj, Zatamnjenje } from '../sucelje/Zatamnjenje';
import { igraSeDodirom, pokaziGumbe, prikazaniGumbi } from '../sustavi/dodir';
import { SIRINA, VISINA } from '../sustavi/ekran';
import { Kontrole } from '../sustavi/kontrole';
import { Prizor, podaciMjesta, type ImeMjesta, type PodaciMjesta } from '../sustavi/mjesto';
import { postavke } from '../sustavi/postavke';
import { nedostaje, ucinak, zbroji, type Nacin, type Ucinak } from '../sustavi/pravila';
import {
  opciTekstovi,
  razgovorS,
  tekstoviMjesta,
  type GlavniRazgovor,
  type ImeLika,
  type Redak,
  type SporedniRazgovor,
  type TekstoviMjesta,
} from '../sustavi/razgovori';
import { spremiIgru } from '../sustavi/spremanje';
import { igra } from '../sustavi/stanje';
import { imaSpiralu, pozdrava, zapamti } from '../sustavi/tajna';
import { PORUKA_O_ROKU, trajanje } from '../sustavi/vrijeme';
import { dodajUZbirku } from '../sustavi/zbirka';
import { dodajKorake, glazbaMjesta, sviraj } from '../sustavi/zvuk';

const BRZINA_HODA = pravila.hodanje.hod;
const BRZINA_TRKA = pravila.hodanje.trk;
/** Mate ostaje barem ovoliko udaljen od ruba mape. */
const RUB = 10;
/** Koliko blizu treba stati da bi se moglo nešto učiniti. */
const DOSEG = 22;
const RAZMAK_U_RAZGOVORU = 14;
/** Koliko snijeg ide ukoso ondje gdje puše, u pikselima u sekundi. */
const VJETAR_U_MJESTU = 46;
/** Pod zemljom: dokle svijetle Matina svijeća i zidne lampe, i koliko je tamno drugdje. */
const SVJETLA = { mate: 78, lampa: 62, gustoca: 0.7 };
/** Uputa pri dnu ekrana; na mobitelu je pomaknuta, da je ne prekriju gumbi za hodanje. */
const UPUTA_X = { tipke: 10, dodir: 64 };

interface Ulaz {
  ime: ImeMjesta;
  /** Avion odlazi pred nosom, a Mate dotrči prekasno. */
  uvod?: boolean;
  /** Nastavak usred mjesta: Mate stoji ovdje, bez uvoda i dolaska. */
  x?: number;
}

interface Osoba {
  lik: ImeLika;
  slika: Phaser.GameObjects.Sprite;
  /** Gleda od Mate umjesto prema njemu. */
  okrenutOd: boolean;
}

/** Lik ili stvar uz koju Mate može nešto učiniti pritiskom na E. */
interface Meta {
  x: number;
  /** Visina na kojoj stoji oblačić. */
  vrh: number;
  uputa: string;
  cijena: string;
  radnja: () => Promise<void>;
}

/** Jedno mjesto: hodanje, razgovori, glavni problem i polazak. */
export class Mjesto extends Phaser.Scene {
  private ime!: ImeMjesta;
  private mjesto!: PodaciMjesta;
  private tekstovi!: TekstoviMjesta;
  private kontrole!: Kontrole;
  private prizor!: Prizor;
  private razgovor!: OkvirRazgovora;
  private tama!: Zatamnjenje;
  private mate!: Phaser.GameObjects.Sprite;
  private kulen!: Phaser.GameObjects.Image;
  private jozo!: Phaser.GameObjects.Sprite;
  private oborine?: Kisa | Snijeg | Kaplje;
  private mrak?: Mrak;
  /** Lampe na mapi koje svijetle kroz mrak. */
  private lampe: { x: number; y: number }[] = [];
  /** Matine noge naopako, vide se samo iznad lokve. */
  private odraz?: Phaser.GameObjects.Image;
  private sjaj?: Phaser.GameObjects.Sprite;
  /** Kamen usred kružnog toka; grije se od pozdrava. */
  private kamen?: Phaser.GameObjects.Sprite;
  private osobe: Osoba[] = [];
  private uputa!: Phaser.GameObjects.BitmapText;
  private podloga?: Phaser.GameObjects.Rectangle;
  private oblacic!: Phaser.GameObjects.Image;
  private uvod?: { avion: Phaser.GameObjects.Sprite; brzina: number; stao: boolean };
  /** Mate odlazi u mini igru, pa mu se kontrola više ne vraća. */
  private odlazi = false;
  /** Vozilo kojim je Mate stigao, dok ne ode s ekrana. */
  private dostava?: Vozilo;
  /** Kratka igra dok Mate radi sitan posao. */
  private posao?: { igra: Posao; odX: number };
  /** Točan položaj; lik se crta na cijelim pikselima. */
  private x = 0;
  /** Traje razgovor ili neka radnja, pa Mate ne može hodati. */
  private zauzet = false;
  /** Koliko dugo je Mate već hodao, u sekundama; nakon toga početna uputa nestaje. */
  private hodao = 0;

  constructor() {
    super('Mjesto');
  }

  create({ ime, uvod, x: nastavak }: Ulaz): void {
    this.ime = ime;
    igra.mjesto = ime;
    this.mjesto = podaciMjesta(ime);
    this.tekstovi = tekstoviMjesta(ime);
    this.kontrole = new Kontrole(this, ['lijevo', 'desno', 'trk', 'radnja']);
    this.zauzet = false;
    this.hodao = 0;
    this.uvod = undefined;
    this.odlazi = false;
    this.dostava = undefined;
    this.posao = undefined;
    glazbaMjesta(ime);
    if (nastavak === undefined) spremiIgru({ mjesto: ime, gotovaMiniIgra: false, stanje: igra.sada });

    this.prizor = new Prizor(this, this.ime, igra.sada.minute);
    this.cameras.main.setBounds(0, 0, this.mjesto.sirina, VISINA);

    const { avion, tlo, pocetakX, susreti = [] } = this.mjesto;
    this.dodajJozu();
    this.osobe = [...this.mjesto.likovi, ...susreti.map(({ lik, x }) => ({ lik, x, y: undefined, doKoljena: false, okrenutOd: false }))].map(({ lik, x, y = tlo - 1, doKoljena, okrenutOd = false }) => {
      const slika = this.add.sprite(x, y, `lik-${lik}`).setOrigin(0.5, 1).setDepth(y);
      this.prizor.dodaj(slika).play(`${lik}-stoji`);
      if (doKoljena) slika.setCrop(0, 0, 16, 19);
      return { lik: lik as ImeLika, slika, okrenutOd };
    });
    this.dodajSuvenir();
    this.dodajBrojIzlaza();
    this.dodajKamen();
    if (igra.obavljeno(ime, 'posao')) this.prizor.sakrij(this.mjesto.tocke.posaoSlika);
    if (ime in igra.sada.odluke) this.prizor.sakrij(...(this.mjesto.sakrijKadRijeseno ?? []));
    else this.skrivene(false);
    // Tko nastavi spremljenu igru, vozilo koje je uletjelo zatekne na mjestu.
    if (this.mjesto.dolazak?.uleti && nastavak !== undefined) this.ostaviVozilo();

    this.x = uvod ? -14 : Phaser.Math.Clamp(nastavak ?? pocetakX, RUB, this.mjesto.sirina - RUB);
    this.kulen = this.prizor.dodaj(this.add.image(0, 0, 'kulen-ruksak').setDepth(tlo));
    this.mate = this.prizor.dodaj(this.add.sprite(this.x, tlo, 'mate').setOrigin(0.5, 1).setDepth(tlo));
    dodajKorake(this.mate);

    const { kisa, snijeg, vjetar, lokve, mrak } = this.mjesto;
    this.oborine = kisa ? new Kisa(this, DUBINA.oznake - 10) : snijeg ? new Snijeg(this, DUBINA.oznake - 10, undefined, vjetar ? VJETAR_U_MJESTU : 0) : mrak ? new Kaplje(this, tlo + 20, this.mjesto.sirina, 30, tlo + 3) : undefined;
    this.mrak = mrak ? new Mrak(this, DUBINA.oznake - 20, SVJETLA.gustoca) : undefined;
    this.lampe = this.mjesto.predmeti.filter(({ svjetla }) => svjetla).map(({ slika, x, y }) => {
      const { width, height } = this.textures.get(slika).get();
      return { x: x + width / 2, y: y - height * 0.45 };
    });
    this.odraz = lokve
      ? this.add.image(0, tlo + 5, 'mate').setOrigin(0.5, 0).setFlipY(true).setAlpha(0.4).setTint(0x9fb6d0).setDepth(1)
      : undefined;
    this.dodajSucelje(!uvod);

    if (uvod && avion) {
      // Iza krovova, a ispred neba
      const slika = this.add.sprite(avion.x, avion.y, 'avion').setOrigin(0, 1).setScrollFactor(0).setDepth(-5);
      slika.play({ key: 'pilot-mase', repeatDelay: 300 });
      sviraj('avion');
      this.uvod = { avion: slika, brzina: 0, stao: false };
      this.mate.play('mate-trci');
    } else {
      this.mate.play('mate-stoji');
      if (this.mjesto.dolazak && nastavak === undefined) void this.zauzmi(() => this.stigni());
    }
  }

  override update(_vrijeme: number, delta: number): void {
    if (this.kontrole.pauziraj()) return;
    // Nakon povratka iz druge kartice delta zna biti golema.
    const dt = Math.min(delta, 50) / 1000;

    if (this.uvod) this.odigrajUvod(dt);
    else if (this.posao) this.radi(dt);
    else if (this.zauzet) this.vodiRazgovor(dt);
    else this.hodaj(dt);

    this.dostava?.osvjezi(dt);
    this.oborine?.osvjezi(dt);
    this.postaviMatu();
    for (const { slika, okrenutOd } of this.osobe) slika.setFlipX(this.x < slika.x !== okrenutOd);
    this.jozo.setFlipX(this.x < this.jozo.x);
  }

  /* ---------- Postavljanje scene ---------- */

  private dodajJozu(): void {
    const { jozo } = this.mjesto;
    this.jozo = this.prizor.dodaj(this.add.sprite(jozo.x, jozo.y, 'jozo', 0).setOrigin(0.5, 1));
    this.time.addEvent({ delay: 2900, loop: true, callback: () => this.trepniJozo() });
  }

  /** Suvenir je skriven: vidi se samo povremeni odsjaj. */
  private dodajSuvenir(): void {
    this.sjaj = undefined;
    if (igra.sada.suveniri.includes(this.ime)) return;
    const { tocke, tlo } = this.mjesto;
    this.sjaj = this.add.sprite(tocke.suvenir, tlo - 8, 'sjaj').play('sjaj');
  }

  private dodajKamen(): void {
    const { kamen } = this.mjesto;
    this.kamen = kamen && this.prizor.dodaj(this.add.sprite(kamen.x, kamen.y, 'kamen-otok').setOrigin(0.5, 1).setDepth(kamen.y - 1));
    this.zagrijKamen();
  }

  private zagrijKamen(): void {
    this.kamen?.setFrame([0, 0, 1, 2][pozdrava()]!);
  }

  /** Broj na ploči s letovima ne miruje ni dok nitko ne gleda. */
  private dodajBrojIzlaza(): void {
    const { izlaz } = this.mjesto;
    if (!izlaz) return;
    const broj = napisi(this, izlaz.x, izlaz.y, '14', OSNOVNE.zlatna).setDepth(1);
    this.time.addEvent({ delay: 3400, loop: true, callback: () => broj.setText(String(Phaser.Math.Between(1, 98))) });
  }

  private dodajSucelje(izMraka: boolean): void {
    new TrakaStanja(this);
    this.tama = new Zatamnjenje(this, izMraka);
    this.razgovor = new OkvirRazgovora(this, (tko) => this.naEkranu(tko));
    const x = igraSeDodirom() ? UPUTA_X.dodir : UPUTA_X.tipke;
    this.podloga = this.mjesto.svijetloTlo
      ? this.add
          .rectangle(x - 4, 156, 10, 23, Phaser.Display.Color.HexStringToColor(OSNOVNE.plocaTamna).color)
          .setOrigin(0)
          .setScrollFactor(0)
          .setDepth(DUBINA.oznake)
          .setVisible(false)
      : undefined;
    this.uputa = napisi(this, x, 156, '', OSNOVNE.krema)
      .setLineSpacing(-1)
      .setScrollFactor(0)
      .setDepth(DUBINA.oznake);
    this.oblacic = this.add.image(0, 0, 'oblacic').setOrigin(0.5, 1).setDepth(DUBINA.oznake).setVisible(false);
  }

  /* ---------- Kretanje ---------- */

  private hodaj(dt: number): void {
    const { smjer, trci } = this.kontrole;
    const pomak = smjer * (trci ? BRZINA_TRKA : BRZINA_HODA) * dt;
    const novi = Phaser.Math.Clamp(this.x + pomak, RUB, this.mjesto.sirina - RUB);
    const krece = novi !== this.x;
    this.x = novi;
    if (krece) this.hodao += dt;

    if (smjer) this.mate.setFlipX(smjer < 0);
    this.mate.play(!krece ? 'mate-stoji' : trci ? 'mate-trci' : 'mate-hoda', true);

    if (this.x >= (this.mjesto.mamaZoveX ?? Infinity) && !igra.obavljeno(this.ime, 'mama')) {
      void this.zauzmi(() => this.mamaZove());
      return;
    }
    if (this.x >= (this.mjesto.maliAvionX ?? Infinity) && !igra.obavljeno(this.ime, 'mali-avion')) {
      void this.zauzmi(() => this.maliAvionPrelijece());
      return;
    }
    const najava = this.mjesto.najave?.findIndex((x, i) => this.x >= x && !igra.obavljeno(this.ime, `najava-${i}`)) ?? -1;
    if (najava >= 0) {
      void this.zauzmi(() => this.najavi(najava));
      return;
    }
    if (this.x >= (this.mjesto.mateZoveX ?? Infinity) && !igra.obavljeno(this.ime, 'zove-mamu')) {
      void this.zauzmi(() => this.nazoviMamu());
      return;
    }
    if (this.x >= (this.mjesto.vlakX ?? Infinity) && !igra.obavljeno(this.ime, 'vlak')) {
      void this.zauzmi(() => this.vlakProlazi());
      return;
    }
    const susret = this.mjesto.susreti?.find(({ lik, x, odX }) => this.x >= odX && this.x <= x && !igra.obavljeno(this.ime, lik));
    if (susret) {
      void this.zauzmi(() => this.zaustavi(susret.lik as ImeLika));
      return;
    }
    const meta = this.najblizaMeta();
    this.pokaziUputu(meta);
    if (this.kontrole.radnja() && meta) void this.zauzmi(meta.radnja);
  }

  private postaviMatu(): void {
    this.mate.x = Math.round(this.x);
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.mate.x - SIRINA / 2, 0, this.mjesto.sirina - SIRINA);
    uskladiKulen(this.kulen, this.mate, igra.sada.kulen);
    if (!this.mate.visible || (this.mjesto.kulenOdeKadRijeseno && this.ime in igra.sada.odluke)) this.kulen.setVisible(false);
    this.osvijetli();
    if (!this.odraz) return;
    const uLokvi = this.mjesto.lokve!.some(([x, sirina]) => this.x > x! + 6 && this.x < x! + sirina! - 6);
    this.odraz
      .setVisible(uLokvi)
      .setPosition(this.mate.x, this.mjesto.tlo + 5)
      .setFrame(this.mate.frame.name)
      .setFlipX(this.mate.flipX)
      // Lokva je plića od Mate, pa se vidi samo 14 redaka, od stopala naviše.
      .setCrop(0, 0, 16, 14);
  }

  /** Mrak se povuče od Mate i od svake lampe. */
  private osvijetli(): void {
    if (!this.mrak) return;
    const { scrollX } = this.cameras.main;
    // Dok se radi posao, slika je cijela osvijetljena svijećama.
    const svjetla = this.posao ? [{ x: SIRINA / 2, y: VISINA / 2, polumjer: SIRINA * 1.7 }] : [
      { x: this.mate.x - scrollX, y: this.mjesto.tlo - 16, polumjer: SVJETLA.mate },
      ...this.lampe.map(({ x, y }) => ({ x: x - scrollX, y, polumjer: SVJETLA.lampa })),
    ];
    this.mrak.osvjezi(svjetla);
  }

  /* ---------- Što se može učiniti ---------- */

  private najblizaMeta(): Meta | undefined {
    const udaljenost = (meta: Meta) => Math.abs(meta.x - this.x);
    return this.mete()
      .filter((meta) => udaljenost(meta) <= DOSEG)
      .sort((a, b) => udaljenost(a) - udaljenost(b))[0];
  }

  private mete(): Meta[] {
    const { tocke, tlo } = this.mjesto;
    const { hrana, posao, suvenir } = this.tekstovi.tocke;
    // S prolaznicima je razgovor već gotov, pa se do njih više ne prilazi.
    const sugovornici = this.osobe.filter(({ lik, slika }) => slika.visible && lik in this.tekstovi.likovi);
    const mete: Meta[] = sugovornici.map((osoba) => {
      const razgovor = razgovorS(this.ime, osoba.lik);
      const kosta = !('izbor' in razgovor) && !igra.obavljeno(this.ime, osoba.lik);
      return {
        x: osoba.slika.x,
        vrh: osoba.slika.y - osoba.slika.height - 1,
        uputa: razgovor.uputa,
        cijena: kosta ? opisUcinka(ucinak('razgovor')) : '',
        radnja: () => this.razgovaraj(osoba),
      };
    });
    if (this.mjesto.kamen) {
      const { x, y } = this.mjesto.kamen;
      mete.push({ x, vrh: y - 34, uputa: stonehenge.kamen.uputa, cijena: '', radnja: () => this.pozdraviKamen() });
    }
    if (!igra.obavljeno(this.ime, 'hrana')) {
      mete.push({
        x: tocke.hrana,
        vrh: tlo - 40,
        uputa: hrana.uputa,
        cijena: opisUcinka(ucinak('hrana')),
        radnja: () => this.pojedi(),
      });
    }
    if (!igra.obavljeno(this.ime, 'posao')) {
      mete.push({
        x: tocke.posao,
        vrh: tlo - 17,
        uputa: posao.uputa,
        cijena: opisUcinka(ucinak('posao')),
        radnja: () => this.zaradi(),
      });
    }
    if (this.sjaj) {
      mete.push({
        x: tocke.suvenir,
        vrh: tlo - 25,
        uputa: suvenir.uputa,
        cijena: '',
        radnja: () => this.uzmiSuvenir(),
      });
    }
    return mete;
  }

  /** Uputa na cesti: što se može učiniti i koliko to košta. */
  private pokaziUputu(meta?: Meta): void {
    this.oblacic.setVisible(meta !== undefined);
    if (meta) {
      this.oblacic.setPosition(meta.x, meta.vrh);
      this.postaviUputu([meta.uputa, meta.cijena && `${meta.cijena}.`].filter(Boolean).join('\n'));
      return;
    }
    const { uputa, uputaDodir = uputa } = this.mjesto;
    if (this.ime in igra.sada.odluke) this.postaviUputu(this.obavijest());
    else this.postaviUputu(this.hodao > 1.2 ? '' : igraSeDodirom() ? uputaDodir : uputa);
  }

  private postaviUputu(tekst: string): void {
    if (this.uputa.text === tekst) return;
    this.uputa.setText(tekst);
    this.podloga?.setVisible(tekst !== '').setSize(this.uputa.width + 8, tekst.includes('\n') ? 23 : 13);
  }

  /** Što dalje kad je glavni problem riješen. */
  private obavijest(): string {
    const glavni = Object.values(this.tekstovi.likovi).find((razgovor): razgovor is GlavniRazgovor => 'izbor' in razgovor);
    return glavni?.obavijest ?? '';
  }

  /* ---------- Razgovori i radnje ---------- */

  private vodiRazgovor(dt: number): void {
    this.razgovor.osvjezi(dt * 1000);
    if (this.kontrole.radnja()) this.razgovor.dalje();
  }

  /** Dok radnja traje, Mate stoji i upute su skrivene. */
  private async zauzmi(radnja: () => Promise<void>): Promise<void> {
    this.zauzet = true;
    this.oblacic.setVisible(false);
    this.postaviUputu('');
    this.mate.play('mate-stoji', true);
    await radnja();
    if (this.odlazi) return;
    // Tek kad je radnja gotova, da se nikad ne spremi napola obavljena.
    spremiIgru({ mjesto: this.ime, gotovaMiniIgra: false, x: Math.round(this.x), stanje: igra.sada });
    this.kontrole.otpusti();
    this.zauzet = false;
  }

  private async razgovaraj({ lik, slika }: Osoba): Promise<void> {
    // Korak u stranu, da se dva lika ne crtaju jedan preko drugoga.
    const strana = this.x < slika.x ? -1 : 1;
    if (Math.abs(this.x - slika.x) < RAZMAK_U_RAZGOVORU) this.x = slika.x + strana * RAZMAK_U_RAZGOVORU;
    this.mate.setFlipX(strana > 0);

    const razgovor = razgovorS(this.ime, lik);
    if (!('izbor' in razgovor)) await this.popricaj(lik, razgovor);
    else if (this.ime in igra.sada.odluke) await this.krenimo(razgovor);
    else await this.rijesiProblem(lik, razgovor);
  }

  private async popricaj(lik: ImeLika, { prvi, poslije }: SporedniRazgovor): Promise<void> {
    if (igra.obavljeno(this.ime, lik)) {
      await this.razgovor.prikazi(poslije);
      return;
    }
    await this.razgovor.prikazi(prvi);
    igra.zabiljezi(this.ime, lik);
    await this.obavi(ucinak('razgovor'));
  }

  private async rijesiProblem(lik: ImeLika, { prvi, podsjetnik, izbor }: GlavniRazgovor): Promise<void> {
    await this.razgovor.prikazi(igra.obavljeno(this.ime, lik) ? podsjetnik : prvi);
    igra.zabiljezi(this.ime, lik);

    const nacini: Nacin[] = ['A', 'B', 'C'];
    const odabir = await ponudi<Nacin | 'odustani'>(this, this.kontrole, {
      naslov: izbor.zaglavlje.replace('{osnovno}', trajanje(ucinak('osnovno').minute ?? 0)),
      mogucnosti: [
        ...nacini.map((id) => ({ id, natpis: izbor[id].natpis, ucinak: ucinak(id) })),
        { id: 'odustani', natpis: izbor.odustani.natpis },
      ],
    });
    if (odabir === 'odustani') {
      await this.razgovor.prikazi(izbor.odustani.poslije);
      return;
    }
    igra.odluci(this.ime, odabir);
    await this.obavi(zbroji(ucinak('osnovno'), ucinak(odabir)), izbor[odabir].prizor, this.mjesto.sakrijKadRijeseno, () => this.skrivene(true));
    await this.razgovor.prikazi(izbor[odabir].poslije);
  }

  /** Nešto za pojesti, jednom po mjestu. */
  private async pojedi(): Promise<void> {
    const manjak = nedostaje(igra.sada, ucinak('hrana'));
    if (manjak) {
      await this.razgovor.prikazi([{ tko: null, tekst: opciTekstovi.nedostaje[manjak] }]);
      return;
    }
    const { prizor, poslije } = this.tekstovi.tocke.hrana;
    igra.zabiljezi(this.ime, 'hrana');
    await this.obavi(ucinak('hrana'), prizor);
    if (poslije.length) await this.razgovor.prikazi(poslije);
  }

  /** Sitan posao je kratka igra; tko ne uspije, dobije pola plaće. */
  private async zaradi(): Promise<void> {
    const uspjeh = await this.igrajPosao();
    if (uspjeh === undefined) return;
    const { prizor, poslije } = uspjeh ? this.tekstovi.tocke.posao : (tekstoviPoslova[this.ime].neuspjeh as { prizor: string; poslije: Redak[] });
    igra.zabiljezi(this.ime, 'posao');
    // Ostaje mrak iz igre, pa se samo ispiše kako je prošlo.
    await this.obavi(ucinak(uspjeh ? 'posao' : 'posaoLose'), prizor);
    await this.razgovor.prikazi(poslije);
  }

  /** Vraća je li uspio, ili ništa ako je igrač odustao prije početka. */
  private async igrajPosao(): Promise<boolean | undefined> {
    const { kreni, kasnije } = tekstoviPoslova.zajednicko;
    await this.tama.zatamni();
    this.mate.setVisible(false);
    const posao = napraviPosao(this.ime, {
      scena: this,
      kontrole: this.kontrole,
      lakse: postavke().lakseMiniIgre,
      svjetlo: this.prizor.svjetlo,
    });
    const { posaoSlika } = this.mjesto.tocke;
    const glumac = this.osobe.find(({ lik }) => lik === posao.glumi)?.slika.setVisible(false);
    this.prizor.sakrij(posaoSlika);
    const odX = this.x;
    const gumbi = prikazaniGumbi();
    pokaziGumbe(posao.gumbi);
    this.posao = { igra: posao, odX };
    await this.tama.razvedri();

    const odabir = await ponudi(this, this.kontrole, {
      naslov: this.tekstovi.tocke.posao.uputa,
      tekst: posao.upute,
      mogucnosti: [
        { id: 'kreni', natpis: kreni },
        { id: 'kasnije', natpis: kasnije },
      ],
    });
    this.kontrole.otpusti();
    let uspjeh: boolean | undefined;
    if (odabir === 'kreni') {
      uspjeh = await posao.igraj();
      await cekaj(this, 1000);
    }
    await this.tama.zatamni();
    posao.unisti();
    this.posao = undefined;
    this.x = odX;
    this.mate.setVisible(true);
    glumac?.setVisible(true);
    pokaziGumbe(gumbi);
    if (uspjeh === undefined) {
      this.prizor.pokazi(posaoSlika);
      await this.tama.razvedri();
    }
    return uspjeh;
  }

  private radi(dt: number): void {
    const { igra: posao, odX } = this.posao!;
    posao.osvjezi(dt);
    this.x = Phaser.Math.Clamp(odX + posao.pomak, RUB, this.mjesto.sirina - RUB);
  }

  private async uzmiSuvenir(): Promise<void> {
    this.sjaj?.destroy();
    this.sjaj = undefined;
    igra.nasaoSuvenir(this.ime);
    dodajUZbirku('suveniri', this.ime);
    sviraj('uspjeh');
    await this.razgovor.prikazi(this.tekstovi.tocke.suvenir.poslije);
  }

  /** Mama zove jednom u svakom mjestu i uvijek pita isto, osim ako po kiši već zna odgovor. */
  private async mamaZove(): Promise<void> {
    igra.zabiljezi(this.ime, 'mama');
    sviraj('mobitel');
    const { zaglavlje, javiSe, neJaviSe, pitanje, propusteno } = opciTekstovi.mama;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'javiSe', natpis: javiSe, ucinak: ucinak('mama') },
        { id: 'neJaviSe', natpis: neJaviSe },
      ],
    });
    if (odabir === 'neJaviSe') {
      await this.razgovor.prikazi(propusteno);
      return;
    }
    igra.javioSeMami(this.ime);
    const mama = this.tekstovi.mama!;
    const odgovor = mama[igra.sada.kulen === 100 ? 'citav' : 'nacet'];
    await this.razgovor.prikazi([mama.pitanje ?? pitanje, ...odgovor]);
    await this.obavi(ucinak('mama'));
  }

  /**
   * Provodi radnju; dulje radnje prođu u mraku, uz opis i sat koji juri.
   * @param nestaje Predmeti kojih nakon radnje više nema na mapi.
   * @param uMraku Što se još promijeni dok se ništa ne vidi.
   */
  private async obavi(promjena: Ucinak, opis?: string, nestaje: string[] = [], uMraku?: () => void): Promise<void> {
    if (opis) await this.tama.zatamni(opis);
    this.prizor.sakrij(...nestaje);
    uMraku?.();
    const zaspao = igra.obavi(promjena);
    this.prizor.postaviVrijeme(igra.sada.minute);
    if (opis) {
      await cekaj(this, 2400);
      await this.tama.razvedri();
    }
    if (zaspao) await this.zaspi();
  }

  private async zaspi(): Promise<void> {
    this.mate.play('mate-spava');
    await cekaj(this, 900);
    if (igra.zaspi()) {
      this.jozo.setFrame(2);
      this.mate.play('mate-stoji');
      await this.razgovor.prikazi(opciTekstovi.san.jozo);
      return;
    }
    await this.tama.zatamni();
    this.prizor.postaviVrijeme(igra.sada.minute);
    await cekaj(this, 1400);
    await this.tama.razvedri();
    this.mate.play('mate-stoji');
    await this.razgovor.prikazi(opciTekstovi.san.prespavao);
  }

  /** Vodoravni položaj lika na ekranu, ako je u ovom mjestu. */
  private naEkranu(tko: ImeLika): number | undefined {
    const uVozilu = tko === 'mate' ? undefined : this.dostava?.gdje(tko);
    if (uVozilu !== undefined) return uVozilu;
    const x = tko === 'mate' ? this.mate.x : this.osobe.find((o) => o.lik === tko && o.slika.visible)?.slika.x;
    return x === undefined ? undefined : x - this.cameras.main.scrollX;
  }

  /* ---------- Dolazak i polazak ---------- */

  /** Uvod u mjesto: pozdrav s vozačem, koji se zatim vraća kući. */
  private async stigni(): Promise<void> {
    const { x, y, vozilo: vrsta, uzlet, uleti, natraske } = this.mjesto.dolazak!;
    const vozilo = napraviVozilo(this, vrsta, x, y, this.prizor.svjetlo).setDepth(y).bezPutnika();
    this.dostava = vozilo;
    if (uleti) {
      await this.uleti(vozilo, x);
      return;
    }
    const { dolaziUZavojima } = this.mjesto;
    if (dolaziUZavojima) this.mate.stop().setTexture('mate-zavoj-2', 0);
    await cekaj(this, 700);
    // Zavoje skine prije nego što prvi put progovori svojim glasom.
    const zamotan = dolaziUZavojima ? this.tekstovi.uvod.findIndex(({ tko }) => tko === 'mate') : 0;
    await this.razgovor.prikazi(this.tekstovi.uvod.slice(0, zamotan));
    if (dolaziUZavojima) this.mate.setTexture('mate').play('mate-stoji');
    await this.razgovor.prikazi(this.tekstovi.uvod.slice(zamotan));
    if (this.ime === PORUKA_O_ROKU[0]) igra.zabiljezi(...PORUKA_O_ROKU);
    this.tweens.add({
      targets: vozilo,
      x: natraske ? -260 : x + SIRINA * 1.5,
      y: uzlet ? y - 150 : y,
      duration: 6500,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.dostava = undefined;
        vozilo.destroy();
      },
    });
  }

  /** Vozilo bez kočnica: Moris kroz živicu, rikša kroz bačve. Stane tek kad mu se da. */
  private async uleti(vozilo: Vozilo, x: number): Promise<void> {
    // Tko je u vozilu, ne može u isto vrijeme stajati u vrtu.
    const putnici = this.osobe.filter(({ lik }) => vozilo.gdje(lik) !== undefined);
    for (const { slika } of putnici) slika.setVisible(false);
    this.mate.setVisible(false);
    vozilo.x = x - 230;
    // Prvo se čuje da kočnica nema, a tek onda se to i vidi.
    await this.razgovor.prikazi(this.tekstovi.uvod.slice(0, 1));
    const { krhotine } = this.mjesto.dolazak!;
    sviraj(krhotine ? 'kotrljanje' : 'truba');
    await new Promise<void>((stao) => {
      this.tweens.add({ targets: vozilo, x, duration: 900, ease: 'Quad.easeOut', onComplete: () => stao() });
      this.time.delayedCall(260, () => {
        sviraj('promasaj', 0.8);
        this.cameras.main.shake(320, 0.012);
        for (let i = 0; i < 18; i++) {
          const list = this.add.rectangle(x + 30 + Math.random() * 60, 120, 3, 2, krhotine ? Phaser.Display.Color.HexStringToColor(krhotine[i % krhotine.length]!).color : i % 3 ? 0x2f6a48 : 0x93cc7c).setDepth(160);
          this.tweens.add({ targets: list, x: list.x + Phaser.Math.Between(-60, 90), y: { from: 118 - Math.random() * 30, to: 152 }, angle: 360, duration: 900 + Math.random() * 700, onComplete: () => list.destroy() });
        }
      });
    });
    this.mate.setVisible(true);
    await this.razgovor.prikazi(this.tekstovi.uvod.slice(1));
    this.dostava = undefined;
    vozilo.destroy();
    this.ostaviVozilo();
    for (const { slika } of putnici) slika.setVisible(true);
  }

  private ostaviVozilo(): void {
    const { x, y, vozilo } = this.mjesto.dolazak!;
    this.prizor.dodaj(this.add.image(x, y, vozilo).setOrigin(0, 1).setDepth(y - 2));
  }

  /** Likovi koji se pojave tek kad je glavni problem riješen. */
  private skrivene(vidljive: boolean): void {
    this.osobe.forEach(({ slika }, i) => {
      if (this.mjesto.likovi[i]?.tekKadRijeseno) slika.setVisible(vidljive);
    });
  }

  /** Isti mali avion prati Matu cijelim putem, a on ga nijednom ne prepozna. */
  private async maliAvionPrelijece(): Promise<void> {
    igra.zabiljezi(this.ime, 'mali-avion');
    sviraj('avion');
    const avion = this.prizor.dodaj(this.add.sprite(-70, 102, 'mali-avion').setOrigin(0, 1).setScrollFactor(0).setDepth(DUBINA.oznake - 5));
    avion.play('mali-avion-mase');
    this.tweens.add({ targets: avion, x: SIRINA + 20, y: 96, duration: 4800, onComplete: () => avion.setVisible(false) });
    // Prvo ga se mora vidjeti, tek onda se o njemu priča.
    await cekaj(this, 2700);
    await this.razgovor.prikazi(this.tekstovi.maliAvion ?? []);
  }

  /** Najava počne prva, ali vlak je brži. */
  private async vlakProlazi(): Promise<void> {
    igra.zabiljezi(this.ime, 'vlak');
    const vlak = this.prizor.dodaj(this.add.sprite(SIRINA + 10, 178, 'vlak-wales').setOrigin(0, 1).setScrollFactor(0).setDepth(DUBINA.oznake - 5));
    this.time.delayedCall(700, () => sviraj('vlak'));
    this.tweens.add({ targets: vlak, x: -vlak.width - 10, delay: 700, duration: 2600, onComplete: () => vlak.setVisible(false) });
    await this.razgovor.prikazi(this.tekstovi.vlak ?? []);
  }

  /** Prvi trag prema gradilištu; tko nema kamen sa spiralom, dobije samo činjenice. */
  private async pozdraviKamen(): Promise<void> {
    const { bezSpirale, pozdravi, bruji } = stonehenge.kamen;
    const redni = pozdrava();
    if (!imaSpiralu()) {
      await this.razgovor.prikazi([{ tko: null, tekst: bezSpirale }]);
      return;
    }
    const oznaka = (['kamen-1', 'kamen-2', 'kamen-3'] as const)[redni];
    if (oznaka) zapamti(oznaka);
    this.zagrijKamen();
    if (redni === 2) {
      sviraj('sirena', 0.5);
      this.cameras.main.shake(500, 0.003);
    }
    await this.razgovor.prikazi([{ tko: redni === 0 ? 'mate' : null, tekst: pozdravi[redni] ?? bruji }]);
  }

  /** Izlaz se opet promijenio. */
  private async najavi(i: number): Promise<void> {
    igra.zabiljezi(this.ime, `najava-${i}`);
    await this.razgovor.prikazi(this.tekstovi.najave?.[i] ?? []);
  }

  /** Prvi put u obrnutom smjeru: ne košta ništa i ne broji se među mamine pozive. */
  private async nazoviMamu(): Promise<void> {
    igra.zabiljezi(this.ime, 'zove-mamu');
    await this.razgovor.prikazi(this.tekstovi.zoveMamu ?? []);
  }

  /** Mate pita na engleskom, a odgovore mu na hrvatskom. */
  private async zaustavi(lik: ImeLika): Promise<void> {
    igra.zabiljezi(this.ime, lik);
    this.mate.setFlipX(false);
    await this.razgovor.prikazi(this.tekstovi.susreti?.[lik] ?? []);
  }

  private async krenimo({ rijeseno }: GlavniRazgovor): Promise<void> {
    await this.razgovor.prikazi(rijeseno);
    const { zaglavlje, kreni, scena } = this.tekstovi.polazak;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: zaglavlje,
      mogucnosti: [
        { id: 'kreni', natpis: kreni },
        { id: 'ostani', natpis: opciTekstovi.polazak.ostani },
      ],
    });
    if (odabir === 'ostani') return;

    this.odlazi = true;
    await this.razgovor.prikazi(scena);
    await this.tama.zatamni();
    this.scene.start(kljucMiniIgre(this.mjesto.miniigra as ImeMiniIgre), { mjesto: this.ime });
  }

  /* ---------- Uvod i Jozo ---------- */

  private odigrajUvod(dt: number): void {
    const uvod = this.uvod!;
    const cilj = this.mjesto.pocetakX;

    uvod.brzina = Math.min(uvod.brzina + 60 * dt, 150);
    const { avion } = uvod;
    avion.x += uvod.brzina * dt;
    avion.y = Math.round(this.mjesto.avion!.y - Math.max(0, avion.x + 20) * 0.24);

    if (!uvod.stao) {
      this.x = Math.min(this.x + BRZINA_TRKA * dt, cilj);
      if (this.x === cilj) {
        uvod.stao = true;
        this.mate.play('mate-stoji');
      }
    }

    const otisao = avion.x > SIRINA + 10;
    if (this.kontrole.radnja() || (uvod.stao && otisao)) {
      uvod.avion.destroy();
      this.x = cilj;
      this.uvod = undefined;
      this.kontrole.otpusti();
      void this.zauzmi(() => this.razgovor.prikazi(this.tekstovi.uvod));
    }
  }

  /** Jozo većinom gleda, a kad mu Mate priđe, polako ga procijeni. */
  private trepniJozo(): void {
    const blizu = Math.abs(this.x - this.jozo.x) < 45;
    this.jozo.setFrame(blizu ? 2 : 1);
    this.time.delayedCall(blizu ? 900 : 130, () => this.jozo.setFrame(0));
  }
}
