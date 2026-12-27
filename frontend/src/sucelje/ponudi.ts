import type Phaser from 'phaser';
import { napisi } from '../grafika/font';
import { OSNOVNE } from '../grafika/palete';
import { PLOCA_IZBORA as PLOCA } from '../grafika/registar';
import { IKONA, TRAKA } from '../grafika/sucelje';
import tekstovi from '../podaci/sucelje.json';
import { pokaziGumbe, prikazaniGumbi, type Gumb } from '../sustavi/dodir';
import type { Kontrole } from '../sustavi/kontrole';
import { nedostaje, type Ucinak } from '../sustavi/pravila';
import { opciTekstovi } from '../sustavi/razgovori';
import { igra } from '../sustavi/stanje';
import { popuni } from '../sustavi/tekst';
import { sTitulom } from '../sustavi/vitez';
import { trajanje } from '../sustavi/vrijeme';
import { DUBINA } from './dubine';
import { Popis, type Stavka } from './Popis';
import { STUPCI } from './stupci';

export interface Mogucnost<T extends string> {
  id: T;
  natpis: string;
  /** Što odabir promijeni; prikazuje se u retku prije odluke. */
  ucinak?: Ucinak;
}

interface Ponuda<T extends string> {
  naslov: string;
  /** Najviše dva retka objašnjenja, uz najviše dvije mogućnosti. */
  tekst?: string;
  mogucnosti: Mogucnost<T>[];
  /** Na mobitelu bez gumba sa strane: ništa ne košta, pa je dovoljan jedan dodir retka. */
  bezGumba?: boolean;
}

/** Umjesto gumba za hodanje: gore i dolje biraju redak, a E potvrđuje. Pauza ostaje gdje je bila. */
function gumbiZaIzbor(mogucnosti: number, prije: readonly Gumb[]): Gumb[] {
  const biranje: Gumb[] = mogucnosti > 1 ? ['gore', 'dolje', 'radnja'] : ['radnja'];
  return prije.includes('pauza') ? [...biranje, 'pauza'] : biranje;
}

const predznak = (broj: number) => (broj > 0 ? `+${broj}` : `${broj}`);

/** Učinak u stupcima, istim redom i s istim sličicama kao na traci sa stanjem. */
function stupci(u: Ucinak = {}): Stavka['cijene'] {
  return [
    { x: STUPCI.minute, ikona: IKONA.sat, iznos: u.minute, tekst: `+${trajanje(u.minute ?? 0)}` },
    { x: STUPCI.energija, ikona: IKONA.energija, iznos: u.energija, tekst: predznak(u.energija ?? 0) },
    { x: STUPCI.novac, ikona: IKONA.novac, iznos: u.novac, tekst: `${predznak(u.novac ?? 0)} ${igra.valuta}` },
    { x: STUPCI.kulen, ikona: IKONA.kulen, iznos: u.kulen, tekst: `${predznak(u.kulen ?? 0)} %` },
  ].filter((stupac) => stupac.iznos);
}

/** Učinak u jednom retku, npr. "Traje 20 min, -5 energije, +10 €". */
export function opisUcinka(u: Ucinak): string {
  const { ucinak } = tekstovi;
  return [
    u.minute && popuni(ucinak.minute, { trajanje: trajanje(u.minute) }),
    u.energija && popuni(ucinak.energija, { broj: predznak(u.energija) }),
    u.novac && popuni(ucinak.novac, { broj: predznak(u.novac), valuta: igra.valuta }),
    u.kulen && popuni(ucinak.kulen, { broj: predznak(u.kulen) }),
  ]
    .filter(Boolean)
    .join(', ');
}

/** Ploča s mogućnostima i njihovom cijenom. Vraća što je igrač odabrao. */
export function ponudi<T extends string>(
  scena: Phaser.Scene,
  kontrole: Pick<Kontrole, 'popisOtvoren'>,
  { naslov: bezTitule, tekst: opis, mogucnosti, bezGumba = false }: Ponuda<T>,
): Promise<T> {
  const [naslov, tekst] = [sTitulom(bezTitule), opis && sTitulom(opis)];
  return new Promise((odabrano) => {
    kontrole.popisOtvoren = true;
    const prije = prikazaniGumbi();
    pokaziGumbe(bezGumba ? [] : gumbiZaIzbor(mogucnosti.length, prije));
    const manjak = (m: Mogucnost<T>) => nedostaje(igra.sada, m.ucinak ?? {});
    const stavke = mogucnosti.map((m) => ({
      ...m,
      cijene: stupci(m.ucinak),
      nedostupna: manjak(m) !== null,
    }));

    const y = TRAKA.visina - 1;
    const ploca = scena.add.container((scena.scale.width - PLOCA.sirina) / 2, y - PLOCA.visina);
    const natpis = napisi(scena, 24, PLOCA.nosac + 4, naslov, OSNOVNE.zlatna);
    const popis = new Popis(
      scena,
      4,
      PLOCA.nosac + (tekst ? 44 : 18),
      PLOCA.sirina - 8,
      stavke,
      (stavka) => {
        const nema = manjak(stavka);
        if (nema) {
          natpis.setText(opciTekstovi.nedostaje[nema]);
          popis.odbij();
          return;
        }
        ploca.destroy();
        kontrole.popisOtvoren = false;
        pokaziGumbe(prije);
        odabrano(stavka.id);
      },
      () => natpis.setText(naslov),
    );
    popis.prikvaciZaEkran();
    if (!bezGumba) popis.prviDodirSamoIstakne();
    ploca.add([scena.add.image(0, 0, 'ploca-izbora').setOrigin(0), natpis, popis]);
    if (tekst) {
      ploca.add(napisi(scena, 24, PLOCA.nosac + 17, tekst, OSNOVNE.krema).setLineSpacing(-1));
    }
    ploca.setDepth(DUBINA.razgovor).setScrollFactor(0);

    // Dok se ploča spušta popis je zaključan, da brzo klikanje kroz razgovor ne potroši kulen.
    popis.zakljucaj();
    scena.tweens.add({
      targets: ploca,
      y,
      duration: 260,
      ease: 'Back.easeOut',
      onComplete: () => popis.zakljucaj(false),
    });
  });
}
