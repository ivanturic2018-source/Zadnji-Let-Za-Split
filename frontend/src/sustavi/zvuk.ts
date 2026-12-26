import type Phaser from 'phaser';
import karta from '../podaci/karta.json';
import { KRAJEVI, sloziMelodiju, ZADACI, type ImeMelodije, type Nota, type Zadatak } from './melodija';
import { NAJGLASNIJE, postavke, pratiPostavke } from './postavke';
import * as sinteza from './sinteza';

/** Koliko sekundi unaprijed se note predaju pregledniku i koliko često se to radi (ms). */
const UNAPRIJED = 0.4;
const PROVJERA = 100;
/** Prijelaz između dvije melodije, u sekundama. */
const PRIJELAZ = 0.5;
/** Glazba je pozadina: i najglasnija ostaje tiša od zvukova. */
const NAJVISE = { glazba: 1.3, zvukovi: 1.4 };

interface Svira {
  ime: ImeMelodije;
  note: Nota[];
  trajanje: number;
  pojacalo: GainNode;
  /** Trenutak u kojem počinje trenutno ponavljanje melodije. */
  pocetak: number;
  /** Isto, ali prvog ponavljanja; po njemu se ravna ples. */
  prviPocetak: number;
  iduca: number;
}

let zvuk: AudioContext | undefined;
let izlaz: Record<'glazba' | 'zvukovi', GainNode> | undefined;
let svira: Svira | undefined;
/** Što bi trebalo svirati; prije prvog pritiska zapamti se i čeka. */
let zeljeni: ImeMelodije | null = null;
/** Igra stoji, npr. dok je mobitel uspravan. */
let utisano = false;

/** Uho glasnoću ne čuje linearno, pa se razina kvadrira. */
const jacina = (sto: 'glazba' | 'zvukovi') => NAJVISE[sto] * (postavke()[sto] / NAJGLASNIJE) ** 2;

function uskladiRad(): void {
  if (!zvuk) return;
  if (utisano || document.hidden) void zvuk.suspend();
  else if (zvuk.state !== 'running') void zvuk.resume();
}

/** Preglednici zvuk dopuštaju tek nakon što igrač nešto pritisne. */
function otkljucaj(): void {
  if (!zvuk) {
    zvuk = new AudioContext();
    // Kad se poklopi vie glasnih zvukova, limiter ih stisne umjesto da zakre.
    const limiter = new DynamicsCompressorNode(zvuk, { threshold: -6, knee: 0, ratio: 12, attack: 0.003, release: 0.12 });
    limiter.connect(zvuk.destination);
    const pojacalo = (sto: 'glazba' | 'zvukovi') => {
      const novo = zvuk!.createGain();
      novo.gain.value = jacina(sto);
      novo.connect(limiter);
      return novo;
    };
    izlaz = { glazba: pojacalo('glazba'), zvukovi: pojacalo('zvukovi') };
    pustiZeljenu();
  }
  uskladiRad();
}

export function pripremiZvuk(): void {
  for (const dogadaj of ['pointerdown', 'pointerup', 'keydown'] as const) {
    window.addEventListener(dogadaj, otkljucaj, { capture: true });
  }
  document.addEventListener('visibilitychange', uskladiRad);
  pratiPostavke(() => {
    if (!zvuk || !izlaz) return;
    for (const sto of ['glazba', 'zvukovi'] as const) {
      izlaz[sto].gain.setTargetAtTime(jacina(sto), zvuk.currentTime, 0.03);
    }
  });
  window.setInterval(predajNote, PROVJERA);
}

export function utisaj(da: boolean): void {
  utisano = da;
  uskladiRad();
}

/* ---------- Zvukovi ---------- */

export function sviraj(ime: sinteza.Zvuk, visina?: number): void {
  if (zvuk?.state === 'running') sinteza.odsvirajZvuk(zvuk, izlaz!.zvukovi, ime, zvuk.currentTime, visina);
}

/**
 * Koraci u ritmu Matinog hoda i trka: čuju se kad stopalo dotakne tlo.
 * Ne čuju se dok se Mate ne vidi, npr. kad sjedne u kombi.
 * @param naTlu Dok je Mate u zraku, koraka nema.
 */
export function dodajKorake(mate: Phaser.GameObjects.Sprite, naTlu: () => boolean = () => true): void {
  mate.on('animationupdate', (animacija: Phaser.Animations.Animation, kadar: Phaser.Animations.AnimationFrame) => {
    const hoda = animacija.key === 'mate-hoda' || animacija.key === 'mate-trci';
    // Kadrovi se broje od 1, a u prvom i trećem je noga ispružena.
    if (hoda && kadar.index % 2 === 1 && mate.visible && naTlu()) sviraj('korak', kadar.index === 1 ? 1 : 1.2);
  });
}

/* ---------- Glazba ---------- */

/** Pušta melodiju; ako već svira ista, samo se nastavlja. `null` je tišina. */
export function glazba(ime: ImeMelodije | null): void {
  zeljeni = ime;
  pustiZeljenu();
}

export function glazbaMjesta(mjesto: string): void {
  const kraj = karta.ruta.find((m) => m.mjesto === mjesto)?.kraj;
  // Krajevi koji još nemaju svoju melodiju dotad sviraju irsku.
  glazba(KRAJEVI.find((k) => k === kraj) ?? 'irska');
}

/** Dok traje zadatak, umjesto glazbe kraja svira njegova. Zadatak bez svoje ostavlja sve kako jest. */
export function glazbaZadatka(miniIgra: string): void {
  if (ZADACI.includes(miniIgra as Zadatak)) glazba(miniIgra as Zadatak);
}

/** Koliko sekundi zadana melodija već svira; prije prve dobe je negativno. Bez zvuka ne vraća ništa. */
export function uMelodiji(ime: ImeMelodije): number | undefined {
  return zvuk?.state === 'running' && svira?.ime === ime ? zvuk.currentTime - svira.prviPocetak : undefined;
}

function pustiZeljenu(): void {
  if (!zvuk || !izlaz || (svira?.ime ?? null) === zeljeni) return;
  const sada = zvuk.currentTime;
  if (svira) {
    const { pojacalo } = svira;
    pojacalo.gain.setTargetAtTime(0, sada, PRIJELAZ / 3);
    window.setTimeout(() => pojacalo.disconnect(), (PRIJELAZ + UNAPRIJED) * 1000 + 500);
    svira = undefined;
  }
  if (!zeljeni) return;
  const { note, trajanje, jacina: ujednaci } = sloziMelodiju(zeljeni);
  const pojacalo = zvuk.createGain();
  pojacalo.gain.value = ujednaci;
  pojacalo.connect(izlaz.glazba);
  svira = { ime: zeljeni, note, trajanje, pojacalo, pocetak: sada + PRIJELAZ, prviPocetak: sada + PRIJELAZ, iduca: 0 };
}

/** Predaje pregledniku note koje uskoro dolaze na red; melodija se ponavlja u krug. */
function predajNote(): void {
  if (!zvuk || !svira || zvuk.state !== 'running') return;
  const sada = zvuk.currentTime;
  const cujeSe = postavke().glazba > 0;
  for (;;) {
    const nota = svira.note[svira.iduca]!;
    const kada = svira.pocetak + nota.pocetak;
    if (kada > sada + UNAPRIJED) return;
    // Nakon zastoja preglednika propuštene note se preskoče.
    if (cujeSe && kada > sada - 0.05) sinteza.odsvirajNotu(zvuk, svira.pojacalo, nota, Math.max(kada, sada));
    svira.iduca++;
    if (svira.iduca === svira.note.length) {
      svira.iduca = 0;
      svira.pocetak += svira.trajanje;
    }
  }
}
