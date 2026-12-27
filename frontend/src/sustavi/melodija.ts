import krajevi from '../podaci/melodije.json';
import zadaci from '../podaci/melodije-zadataka.json';

export type Kraj = keyof typeof krajevi;
/** Mini igre s vlastitom, napetijom melodijom. */
export type Zadatak = keyof typeof zadaci;
/** Zadatak se zove kao njegova mini igra, a kraj kao na karti; imena se ne smiju poklopiti. */
export type ImeMelodije = Kraj | Zadatak;

const podaci = {
  ...krajevi,
  ...zadaci,
};
export type Glazbalo = 'gajde' | 'bordun' | 'klarinet' | 'frula' | 'mandolina' | 'cembalo' | 'gitara' | 'harfa' | 'zvoncici' | 'bas' | 'pratnja' | Udaraljka;
export type Udaraljka = 'bubanj' | 'dobos' | 'cinela';

/** Jedna nota na vremenskoj crti, u sekundama od početka melodije. */
export interface Nota {
  pocetak: number;
  trajanje: number;
  frekvencija: number;
  glazbalo: Glazbalo;
}

/** Takt ima osam osminki; u njima su zapisane i note u melodije.json. */
const OSMINKI_U_TAKTU = 8;
const POLUTONOVI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Npr. "F#5" ili "Bb4"; A4 je 440 Hz. */
export function frekvencija(nota: string): number {
  const dijelovi = /^([A-G])([#b]?)(\d)$/.exec(nota);
  if (!dijelovi) throw new Error(`Nepoznata nota "${nota}".`);
  const [, slovo, znak, oktava] = dijelovi;
  const polutona = POLUTONOVI[slovo!]! + (znak === '#' ? 1 : znak === 'b' ? -1 : 0) + (Number(oktava) - 4) * 12;
  return 440 * 2 ** ((polutona - 9) / 12);
}

/** Pratnja jednog takta: [osminka, stupnjevi akorda, trajanje]; stupanj 'b' je bas. */
const PRATNJE: Record<string, [number, (number | 'b' | 'b5')[], number][]> = {
  'um-ca': [[0, ['b'], 1.5], [2, [0, 1, 2], 0.8], [4, ['b5'], 1.5], [6, [0, 1, 2], 0.8]],
  poskok: [[0, ['b'], 1.5], [2, [1, 2], 0.6], [3, [1, 2], 0.6], [4, ['b5'], 1.5], [6, [1, 2], 0.6], [7, [1, 2], 0.6]],
  prebiranje: [[0, ['b'], 6], [1, [0], 2], [2, [2], 2], [3, [3], 2], [4, [1], 2], [5, [3], 2], [6, [2], 2], [7, [0], 2]],
  // Bas u svakoj osminki gura naprijed; tako zvuče zadaci koji traže brzinu.
  juris: [
    ...[0, 1, 2, 3, 4, 5, 6].map((o): [number, ('b' | 'b5')[], number] => [o, ['b'], 0.8]),
    [7, ['b5'], 0.8], [2, [0, 1, 2], 0.6], [6, [0, 1, 2], 0.6],
  ],
  // Kao sat koji otkucava, za zadatke u kojima se čeka pravi trenutak.
  otkucaj: [[0, ['b'], 0.8], [2, ['b5'], 0.8], [4, ['b'], 0.8], [6, ['b5'], 0.8], [3, [1, 2], 0.5], [7, [1, 2], 0.5]],
  // Jedan te isti ton ispod svega.
  bordun: [[0, ['b', 'b5'], 8]],
  hod: [[0, ['b'], 1.8], [2, [0], 1.8], [4, ['b5'], 1.8], [6, [1], 1.8]],
};

/** Udaraljke jednog takta po osminkama; imaju ih samo zadaci. */
const UDARALJKE: Record<string, Partial<Record<Udaraljka, number[]>>> = {
  juris: { bubanj: [0, 3, 4], dobos: [2, 6], cinela: [0, 1, 2, 3, 4, 5, 6, 7] },
  otkucaj: { bubanj: [0, 4], dobos: [6], cinela: [0, 2, 4, 6] },
};

/** Slaže cijelu melodiju jednog kraja ili zadatka, s pratnjom, spremnu za ponavljanje. */
export function sloziMelodiju(ime: ImeMelodije): { note: Nota[]; trajanje: number; jacina: number } {
  const { tempo, jacina, njihaj, glazbalo, pratnja, akordi, note: zapis } = podaci[ime];
  const osminka = 60 / tempo / 2;
  // Kod gradske melodije svaka druga osminka malo kasni.
  const kada = (o: number) => (o + (Math.floor(o) % 2 === 1 ? njihaj : 0)) * osminka;
  const note: Nota[] = [];

  let mjesto = 0;
  for (const oznaka of zapis.split(' ')) {
    const [nota, duljina] = oznaka.split(':') as [string, string];
    const osminki = Number(duljina);
    if (nota !== '-') {
      note.push({
        pocetak: kada(mjesto),
        trajanje: osminki * osminka,
        frekvencija: frekvencija(nota),
        glazbalo: glazbalo as Glazbalo,
      });
    }
    mjesto += osminki;
  }

  akordi.forEach((akord, takt) => {
    const mol = akord.endsWith('m');
    const temelj = frekvencija(`${mol ? akord.slice(0, -1) : akord}3`);
    const stupnjevi = [0, mol ? 3 : 4, 7, 12];
    for (const [osminkaTakta, tonovi, duljina] of PRATNJE[pratnja]!) {
      for (const ton of tonovi) {
        const bas = ton === 'b' || ton === 'b5';
        const polutona = ton === 'b' ? -12 : ton === 'b5' ? -5 : stupnjevi[ton]!;
        note.push({
          pocetak: kada(takt * OSMINKI_U_TAKTU + osminkaTakta),
          trajanje: duljina * osminka,
          frekvencija: temelj * 2 ** (polutona / 12),
          // Gajde same sebi drže ton, i ne puštaju ga.
          glazbalo: glazbalo === 'gajde' ? 'bordun' : bas || pratnja === 'hod' ? 'bas' : 'pratnja',
        });
      }
    }
    for (const [udaraljka, osminke] of Object.entries(UDARALJKE[pratnja] ?? {}) as [Udaraljka, number[]][]) {
      for (const o of osminke) {
        // Visinu udaraljke određuje glazbalo, a ne nota.
        note.push({ pocetak: kada(takt * OSMINKI_U_TAKTU + o), trajanje: 0.1, frekvencija: 110, glazbalo: udaraljka });
      }
    }
  });

  note.sort((a, b) => a.pocetak - b.pocetak);
  return { note, trajanje: akordi.length * OSMINKI_U_TAKTU * osminka, jacina };
}

/** Ukupna duljina zapisanih nota, u osminkama; mora odgovarati broju akorda. */
export function duljinaZapisa(ime: ImeMelodije): { note: number; akordi: number } {
  const { note, akordi } = podaci[ime];
  return {
    note: note.split(' ').reduce((zbroj, oznaka) => zbroj + Number(oznaka.split(':')[1]), 0),
    akordi: akordi.length * OSMINKI_U_TAKTU,
  };
}

export const KRAJEVI = Object.keys(krajevi) as Kraj[];
export const ZADACI = Object.keys(zadaci) as Zadatak[];
