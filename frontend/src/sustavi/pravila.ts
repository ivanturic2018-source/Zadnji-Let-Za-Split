import pravila from '../podaci/pravila.json';

/** Ono što radnja promijeni; izostavljeno znači da se ne mijenja. */
export interface Ucinak {
  minute?: number;
  novac?: number;
  energija?: number;
  kulen?: number;
}

export type Nacin = 'A' | 'B' | 'C';
export type Radnja = keyof typeof pravila.radnje;
export type Ocjena = keyof typeof pravila.miniIgre;

export interface Stanje {
  /** Minute od 23. prosinca u 9:40. */
  minute: number;
  novac: number;
  energija: number;
  kulen: number;
  /** Jozo je Matu već jednom probudio, idući put prespava. */
  jozoBudio: boolean;
  /** Kako je riješen glavni problem pojedinog mjesta. */
  odluke: Record<string, Nacin>;
  /** Što je u kojem mjestu već učinjeno, npr. "dublin/aoife" ili "dublin/posao". */
  obavljeno: string[];
  /** Mjesta u kojima se Mate javio mami. */
  mamaPozivi: string[];
  /** Mjesta u kojima je pronađen suvenir. */
  suveniri: string[];
  /** Ocjena mini igre po mjestu. */
  miniIgre: Record<string, Ocjena>;
}

export function novoStanje(): Stanje {
  return {
    ...pravila.pocetak,
    jozoBudio: false,
    odluke: {},
    obavljeno: [],
    mamaPozivi: [],
    suveniri: [],
    miniIgre: {},
  };
}

export function ucinak(radnja: Radnja): Ucinak {
  return pravila.radnje[radnja];
}

/** Od dva rezultata iste mini igre vrijedi bolji. */
export function boljaOcjena(a: Ocjena, b: Ocjena): Ocjena {
  const poredak: Ocjena[] = ['odlicno', 'prolaz', 'lose'];
  return poredak.indexOf(a) <= poredak.indexOf(b) ? a : b;
}

export function ucinakOcjene(ocjena: Ocjena): Ucinak {
  return pravila.miniIgre[ocjena];
}

export function ucinakVoznje(minute: number): Ucinak {
  return { minute, ...pravila.drijemezUVoznji };
}

/** Ocjena igre u kojoj se broje udarci: što manje, to bolje. */
export function ocjenaPoUdarcima(udaraca: number, prag: { odlicno: number; prolaz: number }): Ocjena {
  if (udaraca <= prag.odlicno) return 'odlicno';
  return udaraca <= prag.prolaz ? 'prolaz' : 'lose';
}

/** Ocjena igre u kojoj se broji uspješno: što više, to bolje. */
export function ocjenaPoBroju(broj: number, prag: { odlicno: number; prolaz: number }): Ocjena {
  if (broj >= prag.odlicno) return 'odlicno';
  return broj >= prag.prolaz ? 'prolaz' : 'lose';
}

/** Ocjena utrke s vremenom: "odlično" je ispod praga, "prolaz" do praga uključivo. */
export function ocjenaPoVremenu(sekundi: number, prag: { odlicno: number; prolaz: number }): Ocjena {
  if (sekundi < prag.odlicno) return 'odlicno';
  return sekundi <= prag.prolaz ? 'prolaz' : 'lose';
}

/** Ocjena igre u kojoj se broje pogoci: "odlično" je iznad praga, "prolaz" od praga naviše. */
export function ocjenaPoPostotku(posto: number, prag: { odlicno: number; prolaz: number }): Ocjena {
  if (posto > prag.odlicno) return 'odlicno';
  return posto >= prag.prolaz ? 'prolaz' : 'lose';
}

export function zbroji(...ucinci: Ucinak[]): Ucinak {
  const zbroj = { minute: 0, novac: 0, energija: 0, kulen: 0 };
  for (const u of ucinci) {
    zbroj.minute += u.minute ?? 0;
    zbroj.novac += u.novac ?? 0;
    zbroj.energija += u.energija ?? 0;
    zbroj.kulen += u.kulen ?? 0;
  }
  return zbroj;
}

const izmedu = (broj: number, od: number, doBroja: number) => Math.min(doBroja, Math.max(od, broj));

export function primijeni(stanje: Stanje, u: Ucinak): Stanje {
  return {
    ...stanje,
    minute: stanje.minute + (u.minute ?? 0),
    novac: Math.max(0, stanje.novac + (u.novac ?? 0)),
    energija: izmedu(stanje.energija + (u.energija ?? 0), 0, 100),
    kulen: izmedu(stanje.kulen + (u.kulen ?? 0), 0, 100),
  };
}

/** Što nedostaje da bi se radnja mogla platiti novcem ili kulenom. */
export function nedostaje(stanje: Stanje, u: Ucinak): 'novac' | 'kulen' | null {
  if (stanje.novac + (u.novac ?? 0) < 0) return 'novac';
  if (stanje.kulen + (u.kulen ?? 0) < 0) return 'kulen';
  return null;
}

export function iscrpljen(stanje: Stanje): boolean {
  return stanje.energija <= 0;
}

/** Mate zaspe od umora. Prvi put ga Jozo odmah probudi, pa ne gubi vrijeme. */
export function prespavaj(stanje: Stanje): Stanje {
  return {
    ...stanje,
    minute: stanje.minute + (stanje.jozoBudio ? pravila.san.minute : 0),
    energija: pravila.san.energija,
    jozoBudio: true,
  };
}
