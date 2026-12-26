import Phaser from 'phaser';
import type { ImeMjesta } from './mjesto';
import {
  iscrpljen,
  novoStanje,
  prespavaj,
  primijeni,
  type Nacin,
  type Ocjena,
  type Stanje,
  type Ucinak,
} from './pravila';
import { valutaU } from './valuta';

/** Stanje trenutne igre. Na svaku promjenu javi događaj "promjena" (novo, staro). */
class StanjeIgre extends Phaser.Events.EventEmitter {
  private stanje: Stanje = novoStanje();
  /** Gdje je Mate upravo sada; o tome ovisi valuta. Postavlja ga scena koja se otvori. */
  mjesto: ImeMjesta = 'dublin';

  get valuta(): string {
    return valutaU(this.mjesto);
  }

  get sada(): Readonly<Stanje> {
    return this.stanje;
  }

  novaIgra(): void {
    this.postavi(novoStanje());
  }

  /** Nastavlja od zadanog stanja; što nije navedeno, kao da se nije dogodilo. */
  ucitaj(stanje: Partial<Stanje>): void {
    this.postavi({ ...novoStanje(), ...stanje });
  }

  /** Vraća true ako je Mate ostao bez energije i mora zaspati. */
  obavi(ucinak: Ucinak): boolean {
    this.postavi(primijeni(this.stanje, ucinak));
    return iscrpljen(this.stanje);
  }

  /** Vraća true ako ga je Jozo odmah probudio, a false ako je prespavao. */
  zaspi(): boolean {
    const budiJozo = !this.stanje.jozoBudio;
    this.postavi(prespavaj(this.stanje));
    return budiJozo;
  }

  odluci(mjesto: string, nacin: Nacin): void {
    this.dopuni({ odluke: { ...this.stanje.odluke, [mjesto]: nacin } });
  }

  ocijeni(mjesto: string, ocjena: Ocjena): void {
    this.dopuni({ miniIgre: { ...this.stanje.miniIgre, [mjesto]: ocjena } });
  }

  obavljeno(mjesto: string, sto: string): boolean {
    return this.stanje.obavljeno.includes(`${mjesto}/${sto}`);
  }

  zabiljezi(mjesto: string, sto: string): void {
    if (!this.obavljeno(mjesto, sto)) {
      this.dopuni({ obavljeno: [...this.stanje.obavljeno, `${mjesto}/${sto}`] });
    }
  }

  javioSeMami(mjesto: string): void {
    this.dopuni({ mamaPozivi: [...this.stanje.mamaPozivi, mjesto] });
  }

  nasaoSuvenir(mjesto: string): void {
    this.dopuni({ suveniri: [...this.stanje.suveniri, mjesto] });
  }

  private dopuni(dio: Partial<Stanje>): void {
    this.postavi({ ...this.stanje, ...dio });
  }

  private postavi(novo: Stanje): void {
    const staro = this.stanje;
    this.stanje = novo;
    this.emit('promjena', novo, staro);
  }
}

export const igra = new StanjeIgre();
