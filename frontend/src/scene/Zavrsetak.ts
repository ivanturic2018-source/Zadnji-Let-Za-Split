import { presvuciMatu } from '../grafika/registar';
import tekstoviOdjece from '../podaci/odjeca.json';
import stonehenge from '../podaci/stonehenge.json';
import podaci from '../podaci/zavrseci.json';
import { ponudi } from '../sucelje/ponudi';
import { cekaj } from '../sucelje/Zatamnjenje';
import { odjecaZa, zapamtiOdjecu } from '../sustavi/odjeca';
import { igra } from '../sustavi/stanje';
import type { Redak } from '../sustavi/razgovori';
import { ima } from '../sustavi/tajna';
import { popuni } from '../sustavi/tekst';
import { dodajUZbirku, ucitajZbirku } from '../sustavi/zbirka';
import { naVrijeme } from '../sustavi/vrijeme';
import { kasno, mamaPamti, odaberiZavrsetak, type Zavrsetak as PodaciZavrsetka } from '../sustavi/zavrsetak';
import { sviraj } from '../sustavi/zvuk';
import { Prica } from './Prica';

/** Jedan od šest završetaka, prema tome kad je Mate stigao i s koliko kulena. Tko zakasni, avion dočeka tek poslije. */
export class Zavrsetak extends Prica {
  private prviPut = false;

  constructor() {
    super('Zavrsetak');
  }

  create(): void {
    const kraj = odaberiZavrsetak(igra.sada);
    this.prviPut = !ucitajZbirku().zavrseci.includes(kraj.id);
    dodajUZbirku('zavrseci', kraj.id);
    this.postavi(kraj.pozornica);
    void this.odigraj(kraj);
  }

  /** Prvi put viđen završetak otključa odjeću, a može se i odmah obući. */
  private async otkljucajOdjecu(zavrsetak: string): Promise<void> {
    const odjeca = this.prviPut && odjecaZa(zavrsetak);
    if (!odjeca) return;
    sviraj('uspjeh');
    const { naslov, tekst, obuci, kasnije } = tekstoviOdjece.nova;
    const odabir = await ponudi(this, this.kontrole, {
      naslov: popuni(naslov, odjeca),
      tekst,
      mogucnosti: [
        { id: 'obuci', natpis: obuci },
        { id: 'kasnije', natpis: kasnije },
      ],
    });
    if (odabir === 'kasnije') return;
    zapamtiOdjecu(odjeca.id);
    presvuciMatu(this);
    this.slavi();
    await cekaj(this, 1200);
  }

  /** Majstor Grom i ekipa stignu dovršiti, malo nakon petka. */
  private async dodeGrom({ x, y } = { x: 34, y: 177 }): Promise<void> {
    sviraj('udarac');
    await cekaj(this, 500);
    for (const [i, lik] of ['grom', 'kamenko'].entries()) {
      this.dodajGlumca(lik, -14 - i * 18, y).setDepth(206 + i);
      void this.prijedi(lik, x - i * 18, 1000);
    }
    await cekaj(this, 1100);
    await this.razgovor.prikazi(stonehenge.zavrsetak as Redak[]);
  }

  private async odigraj({ id, naziv, dijelovi, kartica, pozornica }: PodaciZavrsetka): Promise<void> {
    await cekaj(this, 900);
    const stigao = naVrijeme(igra.sada.minute);
    for (const dio of [...(stigao ? [] : kasno), ...dijelovi]) await this.odigrajDio(dio);
    if (ima('gotovo')) await this.dodeGrom(pozornica.vrata);
    const mama = mamaPamti(igra.sada);
    if (mama.length) await this.razgovor.prikazi(mama);

    await ponudi(this, this.kontrole, {
      naslov: podaci.kartica.naslov.replace('{naziv}', naziv),
      tekst: kartica,
      mogucnosti: [{ id: 'dalje', natpis: podaci.kartica.gumb }],
    });
    await this.otkljucajOdjecu(id);
    await this.tama.zatamni();
    this.scene.start(stigao ? 'Spica' : 'Obrat');
  }
}
