import type { Izgled } from '../grafika/osobe';
import likoviJson from '../podaci/likovi.json';
import opcenito from '../podaci/razgovori/opcenito.json';
import aerodrom from '../podaci/razgovori/aerodrom.json';
import belfast from '../podaci/razgovori/belfast.json';
import birmingham from '../podaci/razgovori/birmingham.json';
import coopersHill from '../podaci/razgovori/coopers-hill.json';
import dublin from '../podaci/razgovori/dublin.json';
import edinburgh from '../podaci/razgovori/edinburgh.json';
import podzemlje from '../podaci/razgovori/edinburgh-podzemlje.json';
import liverpool from '../podaci/razgovori/liverpool.json';
import llanfair from '../podaci/razgovori/llanfair.json';
import london from '../podaci/razgovori/london.json';
import lochNess from '../podaci/razgovori/loch-ness.json';
import manchester from '../podaci/razgovori/manchester.json';
import swindon from '../podaci/razgovori/swindon.json';
import { sBendom } from './bend';
import type { ImeMjesta } from './mjesto';
import type { Nacin } from './pravila';
import type { Zvuk } from './sinteza';

export type ImeLika = keyof typeof likoviJson;

export interface Lik {
  ime: string;
  izgled: Izgled;
}

/** Jedna rečenica; bez govornika (null) to je opis onoga što se dogodilo. */
export interface Redak {
  tko: ImeLika | null;
  tekst: string;
  /** Slika i naslov umjesto portreta i imena, npr. za suvenir. */
  slika?: string;
  naslov?: string;
  /** Čuje se čim se rečenica pojavi, npr. kad Jozo kukurikne. */
  zvuk?: Zvuk;
  /** Čuje se samo ako je ovo među obavljenim stvarima, npr. "tajna/cijel". */
  ako?: string;
}

interface Opcija {
  natpis: string;
  poslije: Redak[];
}

export interface Izbor extends Record<Nacin, Opcija & { prizor: string }> {
  zaglavlje: string;
  odustani: Opcija;
}

/** Sporedni lik: razgovor prvi put košta vrijeme, poslije ima samo kratku rečenicu. */
export interface SporedniRazgovor {
  uputa: string;
  prvi: Redak[];
  poslije: Redak[];
}

/** Lik s glavnim problemom mjesta i izborom A, B ili C. */
export interface GlavniRazgovor {
  uputa: string;
  prvi: Redak[];
  podsjetnik: Redak[];
  izbor: Izbor;
  rijeseno: Redak[];
  /** Što dalje, nakon što je problem riješen. */
  obavijest: string;
}

export type Razgovor = SporedniRazgovor | GlavniRazgovor;

/** Kava ili hrana i sitni posao; svako se može jednom po mjestu. */
interface Usputno {
  uputa: string;
  prizor: string;
  poslije: Redak[];
}

export interface TekstoviMjesta {
  uvod: Redak[];
  /** Nakon mini igre u palači: Jozo postaje vitez. */
  vitez?: Redak[];
  /** Kad iznad Mate proleti mali avion, a pilot maše. */
  maliAvion?: Redak[];
  /** Dok razglas izgovori ime mjesta, vlak je već otišao. */
  vlak?: Redak[];
  /** Glas s razglasa mijenja izlaz; svaka najava ima svoju točku na mapi. */
  najave?: Redak[][];
  /** Na aerodromu Mate prvi put sam nazove mamu. */
  zoveMamu?: Redak[];
  /** Što se kaže kad Mate zaustavi prolaznika. */
  susreti?: Partial<Record<ImeLika, Redak[]>>;
  /** Matin odgovor mami, ovisno o tome je li kulen još čitav. */
  mama?: Record<'citav' | 'nacet', Redak[]> & { /** Umjesto uobičajenog maminog pitanja. */ pitanje?: Redak };
  tocke: { hrana: Usputno; posao: Usputno; suvenir: { uputa: string; poslije: Redak[] } };
  /** `scena` se odigra nakon što igrač potvrdi polazak. */
  polazak: { zaglavlje: string; kreni: string; scena: Redak[] };
  likovi: Partial<Record<ImeLika, Razgovor>>;
}

export const likovi = likoviJson as Record<ImeLika, Lik>;
export const opciTekstovi = opcenito as {
  nedostaje: Record<'novac' | 'kulen', string>;
  san: Record<'jozo' | 'prespavao', Redak[]>;
  mama: { zaglavlje: string; javiSe: string; neJaviSe: string; pitanje: Redak; propusteno: Redak[] };
  polazak: { ostani: string };
};

const mjesta = sBendom({ dublin, belfast, 'loch-ness': lochNess, edinburgh, 'edinburgh-podzemlje': podzemlje, manchester, birmingham, liverpool, llanfair, 'coopers-hill': coopersHill, swindon, london, aerodrom }) as Partial<Record<ImeMjesta, TekstoviMjesta>>;

/** Glas prati izgled: brkovi su dublji, pundže i marame više, a svatko ima i svoju boju. */
export function visinaGlasa(tko: ImeLika): number {
  const { frizura, pokrivalo, brkovi, star } = likovi[tko].izgled;
  const visok = frizura === 'duga' || frizura === 'pundja' || pokrivalo === 'marama';
  const osobno = [...tko].reduce((zbroj, slovo) => zbroj + slovo.charCodeAt(0), 0) % 9;
  return (visok ? 1.5 : brkovi ? 0.72 : 1) * (star ? 0.9 : 1) * (0.92 + osobno * 0.02);
}

export function tekstoviMjesta(mjesto: ImeMjesta): TekstoviMjesta {
  return mjesta[mjesto]!;
}

/** Kako se zvao odgovor kojim je riješen glavni problem mjesta, npr. "Utovari najteže vreće". */
export function opisOdluke(mjesto: ImeMjesta, nacin: 'A' | 'B' | 'C'): string | undefined {
  const glavni = Object.values(mjesta[mjesto]?.likovi ?? {}).find((r): r is GlavniRazgovor => 'izbor' in r);
  return glavni?.izbor[nacin].natpis;
}

export function razgovorS(mjesto: ImeMjesta, lik: ImeLika): Razgovor {
  const razgovor = mjesta[mjesto]?.likovi[lik];
  if (!razgovor) throw new Error(`Lik "${lik}" nema razgovor u mjestu "${mjesto}".`);
  return razgovor;
}
