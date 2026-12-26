import likovi from '../podaci/likovi.json';
import type { Kroj } from './likovi';
import { nacrtajPortret, type Izgled } from './osobe';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;
const ZLATNA = '#ffc93f';
const SAKO = { svijetli: '#4a4a74', osnovni: '#38385c', tamni: '#272742' };
const CRVENA = '#d8342f';
const JAKNA = { svijetla: '#ffcf6b', osnovna: '#f0a030', tamna: '#c06f25', rub: '#7d432f' };
const KOSULJA = { bijela: '#fffaf0', sjena: '#cdd2ea' };
const CELIK = { sjaj: '#ffffff', svijetli: '#dbe2f0', osnovni: '#b9c4d8', tamni: '#8794ad', sjena: '#5a6680' };
const VUNA = { crvena: '#c2352f', tamna: '#8f2530', bijela: '#fffaf0', zelena: '#2f7a55' };
const KLAN = { osnovna: '#7a4a9a', tamna: '#5a3577', pruga: '#86d4b0', carapa: '#f0e4cc', prsluk: '#33456e' };
const PILOT = { osnovna: '#33456e', svijetla: '#4a5f92', tamna: '#22304f' };
const PRSLUK = { osnovna: '#e8f04a', tamna: '#b5bf2c', traka: '#f4f7ff', narancasta: '#ff8a3c' };

interface Stil extends Kroj {
  portret?: Partial<Izgled>;
  naPortretu?: (p: Platno) => void;
  /** Kako odjeća visi na štriku, 22x26. */
  naStriku: (p: Platno) => void;
}

function majica(p: Platno, boja: string, sjena: string): void {
  p.r(4, 2, 14, 20, O).r(0, 3, 22, 8, O).r(1, 4, 4, 6, sjena).r(17, 4, 4, 6, sjena).r(5, 3, 12, 18, boja).r(14, 5, 3, 16, sjena);
  p.r(8, 2, 6, 3, O).r(9, 2, 4, 2, sjena);
}

/** Odjeća po imenu iz odjeca.json. */
export const STILOVI: Record<string, Stil> = {
  obicna: {
    boje: { w: JAKNA.osnovna, W: JAKNA.tamna, e: JAKNA.osnovna, E: JAKNA.tamna, 1: KOSULJA.bijela, 2: JAKNA.rub, 3: JAKNA.svijetla },
    uzorak(x, y, znak) {
      // Jakna seže do bokova i ispod pojasa ima tamniji rub.
      if (y === 16 && 'jJ'.includes(znak)) return '2';
      if (!'wW'.includes(znak)) return znak;
      // Otkopčana je pri vratu, pa se vidi košulja.
      if ((y === 11 && x >= 10) || (y === 12 && x >= 11)) return '1';
      if (x === 11) return '2';
      return y === 11 ? '3' : znak;
    },
    portret: { gore: JAKNA.osnovna },
    naPortretu(p) {
      p.trapez(11, 10, 14, 4, 27, 5, KOSULJA.bijela).linija(9, 26, 13, 31, JAKNA.rub).linija(22, 26, 18, 31, JAKNA.rub);
      p.r(5, 28, 4, 1, JAKNA.svijetla).r(23, 28, 3, 1, JAKNA.tamna).r(6, 30, 5, 1, JAKNA.tamna).r(21, 30, 5, 1, JAKNA.tamna);
    },
    naStriku(p) {
      majica(p, JAKNA.osnovna, JAKNA.tamna);
      p.trapez(8, 6, 10, 2, 3, 5, KOSULJA.bijela).r(10, 8, 2, 13, JAKNA.rub).r(5, 20, 12, 1, JAKNA.rub).r(6, 8, 3, 1, JAKNA.svijetla).r(6, 13, 3, 3, JAKNA.tamna).r(13, 13, 3, 3, JAKNA.rub);
    },
  },

  // Vizir je podignut, inače Mate hoda u izlazna vrata.
  oklop: {
    boje: { w: CELIK.osnovni, W: CELIK.tamni, e: CELIK.svijetli, E: CELIK.tamni, m: CELIK.osnovni, M: CELIK.tamni, j: CELIK.osnovni, J: CELIK.tamni, r: CELIK.sjena, 1: ZLATNA, 2: CELIK.sjena, 3: CELIK.sjaj },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return '1';
      if ('jJ'.includes(znak)) return y === 20 ? '2' : znak;
      if (!'wW'.includes(znak)) return znak;
      return y === 11 ? '1' : x === 10 ? '2' : x === 8 && y < 15 ? '3' : znak;
    },
    dodaci(p, y) {
      const vrh = Math.max(0, y);
      p.r(4, vrh, 9, 5 + y - vrh, O).r(5, vrh + 1, 7, 3 + y - vrh, CELIK.osnovni).r(6, vrh + 1, 5, 1, CELIK.sjaj).r(5, 4 + y, 3, 4, CELIK.tamni).r(4, 4 + y, 1, 4, O);
      p.r(8, 3 + y, 6, 2, O).r(9, 3 + y, 4, 1, CELIK.svijetli);
      p.r(1, vrh, 4, 3, O).r(2, vrh, 3, 2, CRVENA).r(0, vrh + 2, 3, 4, O).r(1, vrh + 2, 1, 3, CRVENA);
    },
    portret: { gore: CELIK.osnovni, pozadina: '#8a3a4a' },
    naPortretu(p) {
      p.isjeceno(0, 0, 32, 12, (q) => q.krug(16, 11, 12, O).krug(16, 11, 11, CELIK.osnovni).r(9, 3, 7, 2, CELIK.sjaj));
      p.r(4, 9, 24, 4, O).r(5, 10, 22, 2, CELIK.tamni).r(4, 11, 4, 12, O).r(5, 11, 2, 11, CELIK.osnovni).r(24, 11, 4, 12, O).r(25, 11, 2, 11, CELIK.tamni);
      for (const x of [10, 14, 18, 22]) p.r(x, 5, 2, 3, CELIK.sjena);
      p.r(1, 0, 9, 5, O).r(2, 0, 8, 4, CRVENA).r(0, 3, 5, 11, O).r(0, 3, 4, 10, CRVENA).r(1, 4, 1, 7, '#ff7a62');
      p.r(5, 27, 22, 1, ZLATNA).linija(16, 28, 16, 31, CELIK.sjena).r(7, 29, 4, 1, CELIK.sjaj);
    },
    naStriku(p) {
      majica(p, CELIK.osnovni, CELIK.tamni);
      p.r(8, 2, 6, 3, O).r(9, 3, 4, 2, ZLATNA).r(10, 6, 2, 15, CELIK.sjena).r(6, 6, 2, 9, CELIK.sjaj).r(5, 19, 12, 2, ZLATNA).r(1, 8, 4, 1, ZLATNA).r(17, 8, 4, 1, ZLATNA);
    },
  },

  odijelo: {
    boje: { w: SAKO.osnovni, W: SAKO.tamni, j: SAKO.osnovni, J: SAKO.tamni, r: '#7a4327', e: SAKO.svijetli, E: SAKO.tamni, 1: KOSULJA.bijela, 2: CRVENA, 3: ZLATNA, 4: '#2f63c4' },
    uzorak(x, y, znak) {
      if (!'wW'.includes(znak)) return znak;
      if (y === 11 && x >= 9) return x === 11 ? '2' : '1';
      if (x === 11 && y < 14) return '2';
      if (x === 12 && y === 12) return '1';
      // Medalja je kulenova. Posudio ju je.
      if (x === 9 && y === 12) return '4';
      return (x === 9 && (y === 13 || y === 14)) || (x === 8 && y === 13) ? '3' : znak;
    },
    portret: { gore: SAKO.osnovni, pozadina: '#c9669f' },
    naPortretu(p) {
      p.trapez(10, 12, 14, 4, 27, 5, KOSULJA.bijela).r(14, 27, 4, 2, CRVENA).r(15, 29, 2, 3, CRVENA);
      p.linija(9, 27, 13, 31, SAKO.tamni).linija(22, 27, 18, 31, SAKO.tamni).r(5, 27, 4, 2, '#2f63c4').krug(7, 30, 2, O).krug(7, 30, 1, ZLATNA);
    },
    naStriku(p) {
      majica(p, SAKO.osnovni, SAKO.tamni);
      p.trapez(7, 8, 10, 2, 3, 10, KOSULJA.bijela).r(10, 4, 2, 7, CRVENA).r(10, 13, 2, 8, SAKO.tamni).r(12, 15, 1, 1, ZLATNA).r(5, 8, 3, 3, '#2f63c4').krug(6, 13, 2, O).krug(6, 13, 1, ZLATNA);
    },
  },

  // Teta Kata plete istom rukom kojom puni kulen, pa pruge malo stežu.
  dzemper: {
    boje: { w: VUNA.crvena, W: VUNA.tamna, e: VUNA.crvena, E: VUNA.tamna, 1: VUNA.bijela, 2: VUNA.zelena },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return x % 2 ? '1' : '2';
      if (!'wW'.includes(znak)) return znak;
      if (y === 11) return '1';
      if (y === 13) return x % 2 ? '1' : znak;
      return y === 14 ? (x % 2 ? '2' : '1') : y === 15 ? (x % 2 ? '1' : znak) : znak;
    },
    portret: { gore: VUNA.crvena, pozadina: '#5fa88a' },
    naPortretu(p) {
      p.r(10, 25, 12, 3, O).r(11, 25, 10, 2, VUNA.bijela);
      for (let x = 12; x < 21; x += 2) p.r(x, 25, 1, 2, KOSULJA.sjena);
      for (let x = 5; x < 27; x += 2) p.r(x, 29, 1, 1, VUNA.bijela).r(x + 1, 30, 1, 1, VUNA.zelena).r(x, 31, 1, 1, VUNA.bijela);
    },
    naStriku(p) {
      majica(p, VUNA.crvena, VUNA.tamna);
      p.r(8, 2, 6, 3, O).r(9, 2, 4, 2, VUNA.bijela).r(1, 9, 4, 1, VUNA.bijela).r(17, 9, 4, 1, VUNA.bijela).r(5, 19, 12, 2, VUNA.zelena);
      for (let x = 5; x < 17; x += 2) p.r(x, 8, 1, 1, VUNA.bijela).r(x + 1, 9, 1, 1, VUNA.zelena).r(x, 10, 1, 1, VUNA.bijela).r(x, 19, 1, 2, VUNA.bijela);
      // U sredini nije sob, nego kulen
      p.r(7, 13, 8, 4, VUNA.bijela).r(8, 14, 6, 2, VUNA.tamna).r(10, 13, 1, 4, VUNA.bijela);
    },
  },

  kilt: {
    boje: { w: KLAN.prsluk, W: '#22304f', e: KOSULJA.bijela, E: KOSULJA.sjena, r: '#4a2b33', 1: KLAN.osnovna, 2: KLAN.pruga, 3: KLAN.tamna, 4: KLAN.carapa, 5: KOSULJA.bijela, 6: ZLATNA },
    uzorak(x, y, znak) {
      if ('wW'.includes(znak)) return y === 11 && x >= 10 ? '5' : x === 11 && y === 13 ? '6' : znak;
      if (!'jJ'.includes(znak)) return znak;
      if (y < 20) return x % 3 === 1 || y === 18 ? '2' : znak === 'J' ? '3' : '1';
      return y === 20 ? 's' : '4';
    },
    portret: { gore: KLAN.prsluk, dolje: KLAN.osnovna, tartan: KLAN.pruga, pozadina: '#8fb4a0' },
    naPortretu: (p) => p.trapez(12, 8, 14, 4, 27, 5, KOSULJA.bijela).krug(7, 28, 2, O).krug(7, 28, 1, ZLATNA),
    naStriku(p) {
      p.r(3, 0, 16, 5, O).r(4, 1, 14, 3, '#4a2b33').r(10, 1, 3, 3, ZLATNA).trapez(3, 16, 0, 22, 4, 19, O).trapez(4, 14, 1, 20, 5, 17, KLAN.osnovna);
      for (let x = 3; x < 20; x += 5) p.r(x, 6, 1, 15, KLAN.pruga).r(x + 2, 6, 1, 15, KLAN.tamna);
      for (const y of [9, 15]) p.r(2, y, 18, 1, KLAN.pruga);
      p.r(8, 9, 6, 7, O).r(9, 10, 4, 5, KLAN.carapa).r(10, 14, 2, 4, KLAN.carapa);
    },
  },

  pilot: {
    boje: { w: PILOT.osnovna, W: PILOT.tamna, e: PILOT.svijetla, E: PILOT.tamna, j: PILOT.osnovna, J: PILOT.tamna, r: '#4a4660', 1: KOSULJA.bijela, 2: O, 3: ZLATNA },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return '3';
      if (!'wW'.includes(znak)) return znak;
      if (y === 11 && x >= 9) return x === 11 ? '2' : '1';
      if (x === 11 && y === 12) return '2';
      return x === 9 && (y === 13 || y === 15) ? '3' : znak;
    },
    dodaci(p, y) {
      const vrh = Math.max(0, y);
      p.r(3, vrh, 10, 3 + y - vrh, O).r(4, vrh, 8, 2 + y - vrh, PILOT.svijetla).r(4, 2 + y, 9, 2, O).r(5, 2 + y, 7, 1, PILOT.tamna).r(9, 1 + y, 2, 2, ZLATNA).r(9, 4 + y, 6, 1, O);
    },
    portret: { gore: PILOT.osnovna, pozadina: '#7fb4e0' },
    naPortretu(p) {
      p.trapez(4, 24, 7, 18, 0, 5, O).trapez(5, 22, 8, 16, 0, 4, PILOT.svijetla).r(6, 5, 20, 4, O).r(7, 5, 18, 3, PILOT.tamna).r(9, 9, 16, 3, O).r(10, 9, 14, 1, '#4a4660');
      p.krug(16, 4, 3, O).krug(16, 4, 2, ZLATNA).r(11, 4, 3, 1, ZLATNA).r(19, 4, 3, 1, ZLATNA);
      p.trapez(11, 10, 14, 4, 27, 5, KOSULJA.bijela).r(15, 27, 2, 5, O).r(4, 27, 5, 1, ZLATNA).r(4, 29, 5, 1, ZLATNA).r(23, 27, 5, 1, ZLATNA).r(23, 29, 5, 1, ZLATNA);
    },
    naStriku(p) {
      majica(p, PILOT.osnovna, PILOT.tamna);
      p.trapez(8, 6, 10, 2, 3, 6, KOSULJA.bijela).r(10, 4, 2, 6, O);
      for (const y of [11, 14, 17]) p.r(8, y, 1, 1, ZLATNA).r(13, y, 1, 1, ZLATNA);
      for (const x of [1, 17]) p.r(x, 7, 4, 1, ZLATNA).r(x, 9, 4, 1, ZLATNA);
    },
  },

  prsluk: {
    boje: { w: PRSLUK.osnovna, W: PRSLUK.tamna, e: JAKNA.osnovna, E: JAKNA.tamna, 1: PRSLUK.traka, 2: PRSLUK.narancasta, 3: JAKNA.rub },
    uzorak(x, y, znak) {
      if (y === 16 && 'jJ'.includes(znak)) return '3';
      if (!'wW'.includes(znak)) return znak;
      return y === 13 || y === 15 ? '1' : x === 8 ? '1' : y === 11 ? '2' : znak;
    },
    portret: { gore: PRSLUK.osnovna, pozadina: '#5a7ca4' },
    naPortretu(p) {
      p.r(4, 30, 24, 1, PRSLUK.traka).r(8, 27, 2, 5, PRSLUK.traka).r(22, 27, 2, 5, PRSLUK.traka).linija(12, 26, 15, 30, PRSLUK.narancasta).linija(19, 26, 16, 30, PRSLUK.narancasta);
    },
    naStriku(p) {
      p.r(4, 2, 14, 21, O).r(5, 3, 12, 19, PRSLUK.osnovna).r(14, 5, 3, 17, PRSLUK.tamna).trapez(8, 6, 10, 2, 2, 7, O).r(10, 8, 2, 14, PRSLUK.narancasta);
      for (const y of [12, 17]) p.r(5, y, 12, 2, PRSLUK.traka).r(5, y + 2, 12, 1, KOSULJA.sjena);
      p.r(6, 3, 2, 9, PRSLUK.traka).r(14, 3, 2, 9, PRSLUK.traka);
    },
  },

  // Iz prve igre: samo košulja i traperice, i sunce koje se podrazumijeva.
  ljetna: {
    portret: { gore: KOSULJA.bijela, pozadina: '#ffd98c' },
    naStriku(p) {
      majica(p, KOSULJA.bijela, KOSULJA.sjena);
      p.r(10, 4, 1, 17, KOSULJA.sjena);
      for (const y of [7, 11, 15, 19]) p.r(11, y, 1, 1, O);
      p.r(13, 8, 3, 3, KOSULJA.sjena);
    },
  },
};

export function nacrtajPortretMate(p: Platno, kadar: number, odjeca: string): void {
  const { portret, naPortretu } = STILOVI[odjeca]!;
  nacrtajPortret(p, { ...(likovi.mate.izgled as Izgled), ...portret }, kadar);
  naPortretu?.(p);
}
