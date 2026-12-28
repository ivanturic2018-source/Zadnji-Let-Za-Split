import type Phaser from 'phaser';
import karta from '../podaci/karta.json';
import type { ImeMjesta } from './mjesto';
import { pohraniSamoUMemoriju } from './pohrana';
import type { Stanje } from './pravila';
import { igra } from './stanje';
import { oznaka, SPIRALA, type Oznaka } from './trag';
import { dolazakU, imaVoznju, voznjaIz } from './voznje';
import { PORUKA_O_ROKU } from './vrijeme';
import { zavrseci } from './zavrsetak';

/** "?tajna=...": dokle je Mate već stigao na putu do gradilišta. */
const TAJNA: Record<string, Oznaka[]> = {
  putokaz: ['kamen-3'],
  gradiliste: ['kamen-3', 'usao'],
  cijel: ['kamen-3', 'usao', 'grom', 'slozeno', 'cijel'],
  palo: ['kamen-3', 'usao', 'grom', 'slozeno'],
  povratak: ['kamen-3', 'usao', 'grom', 'slozeno', 'cijel', 'zeton', 'gotovo'],
};

/** Koliko minuta otprilike prođe u jednom mjestu. */
const MINUTA_PO_MJESTU = 60;

const mjesta = karta.ruta.map((m) => m.mjesto);

/** Put kakav bi mogao dovesti do zadanog završetka. */
function stanjeZa(id: string): Partial<Stanje> | undefined {
  const uvjet = zavrseci.find((z) => z.id === id)?.uvjet;
  if (!uvjet) return undefined;
  const ocjene = ['odlicno', 'prolaz', 'lose'] as const;
  const nacini = ['A', 'B', 'C'] as const;
  return {
    minute: uvjet.naVrijeme ? 1800 : 1950,
    obavljeno: [PORUKA_O_ROKU.join('/')],
    novac: 12,
    energija: 60,
    kulen: Math.min(100, uvjet.kulen + 9),
    odluke: Object.fromEntries(mjesta.map((m, i) => [m, nacini[i % 3]!])),
    miniIgre: Object.fromEntries(mjesta.map((m, i) => [m, ocjene[i % 3]!])),
    suveniri: mjesta.slice(0, uvjet.suvenira ?? 5),
    mamaPozivi: mjesta.slice(0, uvjet.mamaPoziva ?? 5),
  };
}

/**
 * Samo u razvoju: "?mjesto=london" kreće od zadanog mjesta, a "?zavrsetak=badnjak" od
 * završetka (uz "&od=trk", "&od=obrat", "&od=spica" ili "&od=poziv" od te scene), da se kraj igre može isprobati bez cijelog puta. Prava spremljena igra i
 * vitrina pritom ostaju netaknute.
 */
export function precac(scena: Phaser.Scene): boolean {
  const upit = new URLSearchParams(window.location.search);
  const broj = (ime: string, inace: number) => Number(upit.get(ime) ?? inace);

  // Uz završetak ili mjesto "?tajna=cijel" i "palo" znače da je gradilište već iza njega.
  const tajna = TAJNA[upit.get('tajna') ?? ''];
  const bioOndje = tajna?.includes('slozeno') ? [...tajna, 'zeton', 'gotovo', ...(tajna.includes('cijel') ? [] : ['palo'])].map((o) => oznaka(o as Oznaka)) : [];
  const stanje = stanjeZa(upit.get('zavrsetak') ?? '');
  if (stanje) {
    stanje.obavljeno!.push(...bioOndje);
    pohraniSamoUMemoriju();
    igra.ucitaj(stanje);
    igra.mjesto = 'aerodrom';
    const scene: Record<string, string> = { trk: 'Trk', obrat: 'Obrat', spica: 'Spica', poziv: 'Poziv' };
    scena.scene.start(scene[upit.get('od') ?? ''] ?? 'Zavrsetak');
    return true;
  }
  const mjesto = upit.get('mjesto') ?? '';
  const redni = mjesta.indexOf(mjesto);
  if (tajna && redni < 0) {
    pohraniSamoUMemoriju();
    igra.ucitaj({ minute: 1500, kulen: 78, energija: 60, suveniri: [SPIRALA], obavljeno: [PORUKA_O_ROKU.join('/'), ...tajna.map(oznaka)] });
    if (upit.get('tajna') === 'putokaz') scena.scene.start('Putokaz', { smjer: 'odlazak' });
    else if (upit.get('tajna') === 'povratak') scena.scene.start('Putokaz', { smjer: 'povratak' });
    else scena.scene.start('Stonehenge', { stize: true });
    return true;
  }
  if (redni < 0) return false;
  pohraniSamoUMemoriju();
  const prije = mjesta.slice(0, redni);
  const minute = prije.reduce((zbroj, m) => zbroj + MINUTA_PO_MJESTU + (imaVoznju(m) ? voznjaIz(m).minute : 0), 0);
  const obavljeno = redni > mjesta.indexOf(PORUKA_O_ROKU[0]) ? [PORUKA_O_ROKU.join('/')] : [];
  obavljeno.push(...bioOndje);
  const suveniri = upit.has('spirala') ? [SPIRALA] : [];
  igra.ucitaj({ suveniri, minute: broj('minute', minute), novac: broj('novac', 20), kulen: broj('kulen', redni ? 78 : 100), energija: broj('energija', redni ? 80 : 100), obavljeno });
  scena.scene.start(...dolazakU(mjesto as ImeMjesta, { uvod: upit.has('uvod') }));
  return true;
}
