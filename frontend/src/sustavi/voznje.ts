import type { VrstaVozila } from '../grafika/Vozilo';
import karta from '../podaci/karta.json';
import voznjeJson from '../podaci/voznje.json';
import { sBendom } from './bend';
import type { ImeMjesta } from './mjesto';
import type { Ucinak } from './pravila';
import type { Redak } from './razgovori';

export type DogadajVoznje = 'puz' | 'putokaz-belfast' | 'galeb' | 'bor' | 'putokaz-engleska' | 'zahod' | 'ploca-cijela' | 'bala-inje' | 'ovca-slovo';

export interface Voznja {
  do: ImeMjesta;
  minute: number;
  vozi: string;
  vozilo: VrstaVozila;
  /** Koliko brzo prolazi krajolik, u pikselima u sekundi. */
  brzina: number;
  /** Što se vidi uz cestu. */
  krajolik: 'irska' | 'let' | 'skotska' | 'stari-grad' | 'pruga' | 'engleska' | 'wales' | 'sela' | 'autocesta';
  snijeg?: boolean;
  kisa?: boolean;
  /** Razgovor po dijelovima; svaki može početi nečim što se vidi na cesti. */
  dijelovi: { dogadaj?: DogadajVoznje; /** Koliko je Mate zamotan u zavoje: 1 do pojasa, 2 cijeli. */ umotaj?: 1 | 2; redci: Redak[] }[];
  pitanje: string;
  odgovori: { natpis: string; ucinak: Ucinak; poslije: Redak[] }[];
  dolazak: string;
}

const voznje = sBendom(voznjeJson);
export type PocetakVoznje = keyof typeof voznje;

export function imaVoznju(mjesto: string): mjesto is PocetakVoznje {
  return Object.hasOwn(voznje, mjesto);
}

export function voznjaIz(mjesto: PocetakVoznje): Voznja {
  return voznje[mjesto] as Voznja;
}

export function nazivMjesta(mjesto: string): string {
  return karta.ruta.find((m) => m.mjesto === mjesto)?.naziv ?? mjesto;
}

/** Scena koja se otvori kad Mate stigne u mjesto. */
export function dolazakU(ime: ImeMjesta, ulaz: object = {}): [scena: string, ulaz: object] {
  return ['Mjesto', { ime, ...ulaz }];
}
