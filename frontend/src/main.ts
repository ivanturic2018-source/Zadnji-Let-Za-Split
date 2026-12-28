import Phaser from 'phaser';
import { Blokovi } from './miniigre/Blokovi';
import { Brod } from './miniigre/Brod';
import { Gajde } from './miniigre/Gajde';
import { Hidroavion } from './miniigre/Hidroavion';
import { Kilt } from './miniigre/Kilt';
import { KoloNaDvoru } from './miniigre/KoloNaDvoru';
import { KulenUPublici } from './miniigre/KulenUPublici';
import { Moris } from './miniigre/Moris';
import { Nessie } from './miniigre/Nessie';
import { Paketi } from './miniigre/Paketi';
import { Penali } from './miniigre/Penali';
import { Ploca } from './miniigre/Ploca';
import { PokretneTrake } from './miniigre/PokretneTrake';
import { Sir } from './miniigre/Sir';
import { Garderoba } from './scene/Garderoba';
import { Izbornik } from './scene/Izbornik';
import { Karta } from './scene/Karta';
import { Komentar } from './scene/Komentar';
import { Koncert } from './scene/Koncert';
import { Ljestvica } from './scene/Ljestvica';
import { Mjesto } from './scene/Mjesto';
import { Obrat } from './scene/Obrat';
import { Pauza } from './scene/Pauza';
import { Postavke } from './scene/Postavke';
import { Poziv } from './scene/Poziv';
import { Priprema } from './scene/Priprema';
import { Putnik } from './scene/Putnik';
import { Putokaz } from './scene/Putokaz';
import { Spica } from './scene/Spica';
import { Stonehenge } from './scene/Stonehenge';
import { Tajna } from './scene/Tajna';
import { Trk } from './scene/Trk';
import { Upis } from './scene/Upis';
import { Uvod } from './scene/Uvod';
import { Voznja } from './scene/Voznja';
import { Zavrsetak } from './scene/Zavrsetak';
import { Zbirka } from './scene/Zbirka';
import { pripremiDodir } from './sucelje/gumbi';
import { pripremiPuniZaslon } from './sucelje/puniZaslon';
import { igraSeDodirom } from './sustavi/dodir';
import { SIRINA, VISINA } from './sustavi/ekran';
import { pripremiZvuk } from './sustavi/zvuk';

/** Ekran mobitela je toliko gust da se nejednaki pikseli od ovog uvećanja nadalje ne primijete. */
const DOVOLJNO_GUSTO = 4;

/**
 * Najveće uvećanje pri kojem je svaki piksel igre cijeli broj piksela ekrana.
 * Na mobitelu je važnije da slika ispuni ekran, pa se tamo ne zaokružuje.
 */
function uvecanje(): number {
  const gustoca = window.devicePixelRatio || 1;
  const stane = Math.min(window.innerWidth / SIRINA, window.innerHeight / VISINA) * gustoca;
  if (igraSeDodirom() && stane >= DOVOLJNO_GUSTO) return stane / gustoca;
  return Math.max(1, Math.floor(stane)) / gustoca;
}

const igra = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'igra',
  width: SIRINA,
  height: VISINA,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#2a1a38',
  banner: false,
  // Zvuk ne ide kroz Phaser, nego ga generira sustavi/zvuk.ts.
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, zoom: uvecanje() },
  scene: [
    Priprema,
    Izbornik,
    Uvod,
    Garderoba,
    Zbirka,
    Tajna,
    Ljestvica,
    Putnik,
    Mjesto,
    Paketi,
    Hidroavion,
    Nessie,
    Kilt,
    Gajde,
    Penali,
    Brod,
    KulenUPublici,
    Koncert,
    Ploca,
    Sir,
    Moris,
    KoloNaDvoru,
    PokretneTrake,
    Blokovi,
    Putokaz,
    Stonehenge,
    Karta,
    Voznja,
    Trk,
    Zavrsetak,
    Obrat,
    Spica,
    Poziv,
    Upis,
    Komentar,
    Pauza,
    Postavke,
  ],
});

const uvecaj = () => igra.scale.setZoom(uvecanje());
window.addEventListener('resize', uvecaj);
pripremiZvuk();
pripremiPuniZaslon();
pripremiDodir(igra);
// Tek se sada zna igra li se prstima.
igra.events.once('ready', uvecaj);

if (import.meta.env.DEV) Object.assign(window, { igra });
