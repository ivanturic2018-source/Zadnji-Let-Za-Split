import imena from '../podaci/bend.json';
import { popuni } from './tekst';

export { imena };

/** Ime benda i pjesme stoji samo u bend.json; u tekstovima su {bend}, {benda}, {bendu} i {pjesma}. */
export function sBendom<T>(podaci: T): T {
  if (typeof podaci === 'string') return popuni(podaci, imena) as T;
  if (Array.isArray(podaci)) return podaci.map(sBendom) as T;
  if (typeof podaci !== 'object' || podaci === null) return podaci;
  return Object.fromEntries(Object.entries(podaci).map(([kljuc, v]) => [kljuc, sBendom(v)])) as T;
}
