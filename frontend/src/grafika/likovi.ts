import type Phaser from 'phaser';
import { OSNOVNE } from './palete';
import type { Platno } from './platno';

const O = OSNOVNE.obrub;

const BOJE_MATE = {
  o: OSNOVNE.obrub,
  h: '#5e3423',
  H: '#8a5232',
  s: '#f6bf8f',
  S: '#e0986a',
  w: '#fffaf0',
  W: '#cdd2ea',
  b: '#3f9a72',
  B: '#2b6f5b',
  k: '#a82a2f',
  K: '#dc5642',
  j: '#3f6cb8',
  J: '#2f4d8c',
  r: '#ffc247',
  // Rukav i šaka, da rukavice i dresovi mogu imati svoju boju.
  e: '#fffaf0',
  E: '#cdd2ea',
  m: '#f6bf8f',
  M: '#e0986a',
};

/** Po čemu se jedna odjeća razlikuje od obične. */
export interface Kroj {
  /** Zamjenske boje; znamenke su dodatne boje za uzorak. */
  boje?: Partial<typeof BOJE_MATE> & Record<string, string>;
  /** Mijenja slovo boje na točki; y je red od tjemena, noge počinju od 18. */
  uzorak?: (x: number, y: number, znak: string) => string;
  /** Ono što strši preko tijela; `y` je pomak glave. */
  dodaci?: (p: Platno, y: number) => void;
}

/** Glava, trup i ruksak. Kulen je zasebna slika jer se putem smanjuje. */
const MATE_TRUP = [
  '................',
  '......ooooo.....',
  '.....ohhhhho....',
  '.....ohHHhhho...',
  '....oHhhhhhho...',
  '....ohhsssssso..',
  '....ohsssososo..',
  '....ohsssososo..',
  '....osssssssso..',
  '.....osssSSso...',
  '.obboossssoo....',
  'obbbbowwwwwwo...',
  'obBbbowwwwwwwo..',
  'obbbbowwwwwWWo..',
  'obBBbowwwwwWWo..',
  'obbbbowwwwwWo...',
  '.oooojjjjjjo....',
  '.....ojjjjjjo...',
];

const NOGE = {
  stoji: [
    '.....ojjojjo....',
    '.....ojjojjo....',
    '.....ojjojjo....',
    '.....ojjojjo....',
    '.....orrorrro...',
    '.....oooooooo...',
  ],
  korakA: [
    '.....oJjjjjo....',
    '....oJJoojjo....',
    '...oJJo..ojjo...',
    '...oJJo..ojjo...',
    '..orro...orrro..',
    '..oooo...ooooo..',
  ],
  prolazA: [
    '.....oJjjjo.....',
    '.....oJjjjo.....',
    '....oJJojjo.....',
    '....orrojjo.....',
    '.....ooorrro....',
    '.......ooooo....',
  ],
  korakB: [
    '.....ojjJJJo....',
    '....ojjooJJo....',
    '...ojjo..oJJo...',
    '...ojjo..oJJo...',
    '..orro...orrro..',
    '..oooo...ooooo..',
  ],
  prolazB: [
    '.....ojjJJo.....',
    '.....ojjJJo.....',
    '....ojjoJJo.....',
    '....orroJJo.....',
    '.....ooorrro....',
    '.......ooooo....',
  ],
  trkA: [
    '....oJJjjjjo....',
    '..ooJJo.ojjjo...',
    '.orJJo...oojjo..',
    '.oroo.....ojjo..',
    '..o.......orrro.',
    '...........ooo..',
  ],
  letA: [
    '.....oJjjjo.....',
    '....oJJojjjo....',
    '...oJJo.ojjo....',
    '...orro.orrro...',
    '....oo...ooo....',
    '................',
  ],
  trkB: [
    '....ojjJJJJo....',
    '..oojjo.oJJJo...',
    '.orjjo...ooJJo..',
    '.oroo.....oJJo..',
    '..o.......orrro.',
    '...........ooo..',
  ],
  letB: [
    '.....ojjJJo.....',
    '....ojjoJJJo....',
    '...ojjo.oJJo....',
    '...orro.orrro...',
    '....oo...ooo....',
    '................',
  ],
};

interface KadarMate {
  noge: keyof typeof NOGE;
  /** Pomak ruke naprijed (+) ili natrag (-). */
  ruka: number;
  /** Koliko se trup podigne. */
  gore?: number;
  trk?: boolean;
  trepce?: boolean;
  /** Ruka je visoko u zraku. */
  slavi?: boolean;
}

const KADROVI_MATE: KadarMate[] = [
  // 0-1 stajanje
  { noge: 'stoji', ruka: 0 },
  { noge: 'stoji', ruka: 0, trepce: true },
  // 2-5 hodanje
  { noge: 'korakA', ruka: 2 },
  { noge: 'prolazA', ruka: 0, gore: 1 },
  { noge: 'korakB', ruka: -2 },
  { noge: 'prolazB', ruka: 0, gore: 1 },
  // 6-9 trčanje
  { noge: 'trkA', ruka: 3, trk: true },
  { noge: 'letA', ruka: 1, gore: 1, trk: true },
  { noge: 'trkB', ruka: -3, trk: true },
  { noge: 'letB', ruka: -1, gore: 1, trk: true },
  // 10-11 slavlje
  { noge: 'stoji', ruka: 0, slavi: true },
  { noge: 'letB', ruka: 0, gore: 1, slavi: true },
];

export const KADAR_SLAVI = 10;

/** Zadnja dva kadra: Mate sjedi zatvorenih, odnosno otvorenih očiju. */
export const KADAR_SPAVA = KADROVI_MATE.length;
export const KADAR_SJEDI = KADAR_SPAVA + 1;
export const BROJ_KADROVA_MATE = KADAR_SJEDI + 1;

/** Koliko kulen, dok ga ima, može potonuti u ruksak. */
const DUBINA_RUKSAKA = 7;

/** Koliko su ruksak i kulen spušteni u pojedinom kadru. */
function pomakTrupa(kadar: number): number {
  return kadar >= KADAR_SPAVA ? 5 : -(KADROVI_MATE[kadar]?.gore ?? 0);
}

/** Kulen u ruksaku prati Matin položaj i kadar, a s postotkom tone sve dublje. */
export function uskladiKulen(
  kulen: Phaser.GameObjects.Image,
  mate: Phaser.GameObjects.Sprite,
  postotak: number,
): void {
  const tone = Math.round(DUBINA_RUKSAKA * (1 - postotak / 100));
  const vrh = mate.y - mate.height + 2 + tone + pomakTrupa(Number(mate.frame.name));
  kulen
    .setVisible(postotak > 0)
    .setOrigin(0)
    .setFlipX(mate.flipX)
    .setCrop(0, 0, 4, 9 - tone)
    .setPosition(mate.x + (mate.flipX ? 4 : -8), vrh);
}

/** Kulen koji viri iz ruksaka, s malom medaljom; stoji iza Mate i s postotkom tone u ruksak. */
export function nacrtajKulenURuksaku(p: Platno): void {
  p.mapa(
    ['..o.', '.oko', 'oPPo', 'oZzo', 'ozzo', 'oKko', '.oko', '.oko', '.oko'],
    { ...BOJE_MATE, P: '#2f63c4', z: '#ffb92e', Z: '#ffe27a' },
  );
}

export function nacrtajMatu(p: Platno, broj: number, { boje, uzorak, dodaci }: Kroj = {}): void {
  const c = { ...BOJE_MATE, ...boje };
  const skroji = (redovi: string[], od: number) =>
    uzorak ? redovi.map((red, y) => [...red].map((znak, x) => ('.o'.includes(znak) ? znak : uzorak(x, y + od, znak))).join('')) : redovi;
  if (broj >= KADAR_SPAVA) {
    p.r(9, 19, 7, 5, O).r(10, 20, 4, 3, c.j).r(13, 19, 3, 4, O).r(14, 19, 1, 3, c.r);
    p.mapa(skroji(MATE_TRUP, 0), c, 0, 5).r(5, 23, 8, 1, O);
    if (broj === KADAR_SPAVA) p.r(9, 11, 3, 2, c.s).r(8, 12, 2, 1, c.o).r(11, 12, 2, 1, c.o);
    dodaci?.(p, 5);
    return;
  }
  const kadar = KADROVI_MATE[broj]!;
  const gore = -(kadar.gore ?? 0);

  p.mapa(skroji(NOGE[kadar.noge], 18), c, 0, 18);
  if (gore) p.r(5, 17, 7, 1, c.j);
  p.mapa(skroji(MATE_TRUP, 0), c, 0, gore);
  if (kadar.trepce) p.r(9, 6, 3, 1, c.s).r(9, 7, 1, 1, c.o).r(11, 7, 1, 1, c.o);
  dodaci?.(p, gore);

  // Ruka: rukav do lakta, zatim podlaktica u smjeru zamaha.
  const y = 12 + gore;
  const x = 7;
  if (kadar.slavi) {
    p.r(12, 3 + gore, 3, 10, O).r(13, 4 + gore, 1, 3, c.m).r(13, 7 + gore, 1, 5, c.e).r(11, 11 + gore, 2, 2, c.e);
    return;
  }
  p.r(x, y, 1, 2, c.E).r(x + 1, y, 2, 2, c.e).r(x + 3, y, 1, 2, c.E);
  if (kadar.trk) {
    const smjer = Math.sign(kadar.ruka);
    p.r(x + 1 + smjer, y + 2, 2, 1, c.m).r(x + 1 + kadar.ruka, y + 1, 2, 2, c.M);
  } else {
    const pola = Math.trunc(kadar.ruka / 2);
    p.r(x + 1 + pola, y + 2, 2, 1, c.m).r(x + 1 + kadar.ruka, y + 3, 2, 2, c.M);
  }
}

const BOJE_JOZE = {
  o: OSNOVNE.obrub,
  r: '#e8392f',
  p: '#2f8f8a',
  P: '#1f5f72',
  g: '#ffb63d',
  G: '#e08a2b',
  b: '#b9502f',
  B: '#8a3630',
  y: '#ffd662',
};

const JOZO = [
  '..........rrr...',
  '..oo......rrrr..',
  '.oppo....oggggo.',
  'oppppo...oggoggo',
  'oPppppo..oggggyy',
  'oPpopppo.oggggyy',
  'oPo.opppogggrro.',
  'oo..oPppbggGrro.',
  '....obbbbbgGgo..',
  '....obbBBbbggo..',
  '.....obBBBbbo...',
  '......obbbbo....',
  '.......oooo.....',
  '.......y..y.....',
  '.......y..y.....',
  '......yyyyy.....',
];

/** Jozo za razgovor. Ne govori, ali gleda. */
export function nacrtajPortretJoze(p: Platno): void {
  const c = BOJE_JOZE;
  p.r(0, 0, 32, 32, '#6fb9cf').r(0, 24, 32, 8, '#5a9ab8');
  // Vrat i perje
  p.trapez(11, 12, 5, 24, 17, 15, O).trapez(12, 10, 6, 22, 18, 14, c.g);
  for (let i = 0; i < 6; i++) p.r(8 + i * 3, 25 + (i % 2) * 2, 2, 4, c.G);
  // Krijesta i glava
  p.krug(12, 5, 4, O).krug(17, 4, 4, O).krug(22, 6, 3, O).krug(12, 5, 3, c.r).krug(17, 4, 3, c.r).krug(22, 6, 2, c.r);
  p.krug(17, 14, 9, O).krug(17, 14, 8, c.g).r(10, 17, 5, 4, c.G);
  // Pogled bez milosti
  p.r(18, 10, 6, 6, '#ffffff').r(21, 12, 3, 3, O).r(17, 9, 8, 2, O).r(17, 11, 7, 1, c.G);
  // Kljun i podbradak
  p.trapez(24, 1, 24, 8, 13, 3, O).r(24, 16, 8, 2, c.y).r(24, 15, 6, 1, c.y).r(24, 18, 7, 1, O).r(24, 19, 4, 1, O);
  p.krug(23, 22, 3, O).krug(23, 22, 2, c.r);
}

/** Jozo: 0 gleda, 1 trepne, 2 spusti pogled (procjenjuje), 3 maše krilima. */
export function nacrtajJozu(p: Platno, broj: number): void {
  p.mapa(JOZO, BOJE_JOZE);
  if (broj === 3) {
    p.r(3, 3, 6, 2, O).r(4, 4, 6, 5, O).r(4, 4, 4, 1, BOJE_JOZE.b).r(5, 5, 4, 3, BOJE_JOZE.b).r(5, 6, 3, 1, BOJE_JOZE.B);
  }
  if (broj === 1) p.r(12, 3, 1, 1, BOJE_JOZE.G);
  if (broj === 2) p.r(11, 2, 3, 1, BOJE_JOZE.G).r(11, 3, 3, 1, BOJE_JOZE.o);
}

const BOJE_KOKOSI = {
  o: OSNOVNE.obrub,
  w: '#fff4e6',
  W: '#f0c9b8',
  r: '#e8392f',
  y: '#ffb63d',
};

const KOKOS_STOJI = [
  '........rr..',
  '.......owwo.',
  'oo.....owoyy',
  'owo...owwwo.',
  'owwoooowwwo.',
  'owwwwwwwwwo.',
  '.owwWWWwwo..',
  '..owWWWwo...',
  '...ooooo....',
  '....y.y.....',
  '....yy.yy...',
];

const KOKOS_KLJUCA = [
  '............',
  '............',
  'oo..........',
  'owo.........',
  'owwoooooo...',
  'owwwwwwwwo..',
  '.owwWWWwwwo.',
  '..owWWWwwwor',
  '...oooooowor',
  '....y.y.ooyy',
  '....yy.yy...',
];

/** Kokoš: 0 stoji, 1 kljuca, 2 trči. */
export function nacrtajKokos(p: Platno, broj: number): void {
  p.mapa(broj === 1 ? KOKOS_KLJUCA : KOKOS_STOJI, BOJE_KOKOSI);
  if (broj === 2) {
    const c = BOJE_KOKOSI;
    p.r(3, 4, 3, 1, c.w).r(2, 3, 3, 1, c.w).r(1, 2, 3, 1, c.o);
  }
}

/** Kulen: oznaka odabira u izbornicima. */
export function nacrtajKulen(p: Platno): void {
  p.mapa(
    [
      '.oooooooo...',
      'oKKKKkkkkoo.',
      'okKkkkKkkkoh',
      'okkkkkkkkkoh',
      '.okkkkkkoo..',
      '..oooooo....',
    ],
    { ...BOJE_MATE, h: '#f3dba8' },
  );
}
