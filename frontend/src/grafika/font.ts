import Phaser from 'phaser';

/**
 * Vlastiti font igre. Slova su crtana u rezoluciji igre pa ostaju oštra na svakom
 * uvećanju, a kvačice i crtice su dio dizajna: č ć ž š đ.
 *
 * Svako slovo ima 7 redova iznad crte (veliko slovo) i po potrebi 2 ispod nje.
 */
export const FONT = 'font-igra';
export const VISINA_REDA = 12;

/** Mjesto za kvačicu iznad velikog slova. */
const IZNAD = 3;
const RAZMAK_SLOVA = 1;
const SIRINA_RAZMAKA = 3;

const SLOVA: Record<string, string> = {
  A: '.##./#..#/#..#/####/#..#/#..#/#..#',
  B: '###./#..#/#..#/###./#..#/#..#/###.',
  C: '.##./#..#/#.../#.../#.../#..#/.##.',
  D: '###./#..#/#..#/#..#/#..#/#..#/###.',
  E: '####/#.../#.../###./#.../#.../####',
  F: '####/#.../#.../###./#.../#.../#...',
  G: '.##./#..#/#.../#.##/#..#/#..#/.###',
  H: '#..#/#..#/#..#/####/#..#/#..#/#..#',
  I: '#/#/#/#/#/#/#',
  J: '...#/...#/...#/...#/...#/#..#/.##.',
  K: '#..#/#..#/#.#./##../#.#./#..#/#..#',
  L: '#.../#.../#.../#.../#.../#.../####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
  N: '#..#/##.#/##.#/#.##/#.##/#..#/#..#',
  O: '.##./#..#/#..#/#..#/#..#/#..#/.##.',
  P: '###./#..#/#..#/###./#.../#.../#...',
  Q: '.##./#..#/#..#/#..#/#..#/#.#./.#.#',
  R: '###./#..#/#..#/###./#.#./#..#/#..#',
  S: '.###/#.../#.../.##./...#/...#/###.',
  T: '#####/..#../..#../..#../..#../..#../..#..',
  U: '#..#/#..#/#..#/#..#/#..#/#..#/.##.',
  V: '#...#/#...#/#...#/#...#/.#.#./.#.#./..#..',
  W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
  X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '#...#/#...#/.#.#./..#../..#../..#../..#..',
  Z: '####/...#/..#./.#../.#../#.../####',
  Đ: '.###./.#..#/.#..#/###.#/.#..#/.#..#/.###.',
  a: '..../..../.##./...#/.###/#..#/.###',
  b: '#.../#.../###./#..#/#..#/#..#/###.',
  c: '.../.../.##/#../#../#../.##',
  d: '...#/...#/.###/#..#/#..#/#..#/.###',
  e: '..../..../.##./#..#/####/#.../.###',
  f: '.##/.#./###/.#./.#./.#./.#.',
  g: '..../..../.###/#..#/#..#/#..#/.###/...#/.##.',
  h: '#.../#.../###./#..#/#..#/#..#/#..#',
  i: '#/./#/#/#/#/#',
  j: '.#/../.#/.#/.#/.#/.#/.#/#.',
  k: '#.../#.../#..#/#.#./##../#.#./#..#',
  l: '#./#./#./#./#./#./.#',
  m: '...../...../####./#.#.#/#.#.#/#.#.#/#.#.#',
  n: '..../..../###./#..#/#..#/#..#/#..#',
  o: '..../..../.##./#..#/#..#/#..#/.##.',
  p: '..../..../###./#..#/#..#/#..#/###./#.../#...',
  q: '..../..../.###/#..#/#..#/#..#/.###/...#/...#',
  r: '.../.../#.#/##./#../#../#..',
  s: '..../..../.###/#.../.##./...#/###.',
  t: '.#./.#./###/.#./.#./.#./..#',
  u: '..../..../#..#/#..#/#..#/#..#/.###',
  v: '...../...../#...#/#...#/.#.#./.#.#./..#..',
  w: '...../...../#...#/#.#.#/#.#.#/#.#.#/.#.#.',
  x: '...../...../#...#/.#.#./..#../.#.#./#...#',
  y: '..../..../#..#/#..#/#..#/#..#/.###/...#/.##.',
  z: '..../..../####/..#./.#../#.../####',
  đ: '...#./..###/.###./#..#./#..#./#..#./.###.',
  0: '.##./#..#/#..#/#..#/#..#/#..#/.##.',
  1: '.#/##/.#/.#/.#/.#/.#',
  2: '.##./#..#/...#/..#./.#../#.../####',
  3: '###./...#/...#/.##./...#/...#/###.',
  4: '..#./.##./#.#./#.#./####/..#./..#.',
  5: '####/#.../###./...#/...#/#..#/.##.',
  6: '.##./#.../#.../###./#..#/#..#/.##.',
  7: '####/...#/...#/..#./..#./.#../.#..',
  8: '.##./#..#/#..#/.##./#..#/#..#/.##.',
  9: '.##./#..#/#..#/.###/...#/...#/.##.',
  '.': './././././#/#',
  ',': '../../../../../.#/.#/#.',
  ':': './././#/././#',
  ';': '../../../.#/../../.#/#.',
  '!': '#/#/#/#/#/./#',
  '?': '.##./#..#/...#/..#./.#../..../.#..',
  '-': '.../.../.../###/.../.../...',
  _: '..../..../..../..../..../..../..../####',
  '+': '.../.../.#./###/.#./.../...',
  '%': '##..#/##.#./...#./..#../.#.../.#.##/#..##',
  '€': '..###/.#.../####./.#.../####./.#.../..###',
  '£': '..##./.#..#/.#.../###../.#.../.#.../#####',
  '/': '..#/..#/.#./.#./.#./#../#..',
  '(': '.#/#./#./#./#./#./.#',
  ')': '#./.#/.#/.#/.#/.#/#.',
  '"': '#.#/#.#/.../.../.../.../...',
  "'": '#/#/./././././.',
};

/** Sastavljena slova: osnovno slovo i znak iznad njega. */
const KVACICA = ['#.#', '.#.'];
const CRTICA = ['.#', '#.'];
const S_ZNAKOM: Record<string, [string, string[]]> = {
  č: ['c', KVACICA],
  ć: ['c', CRTICA],
  ž: ['z', KVACICA],
  š: ['s', KVACICA],
  Č: ['C', KVACICA],
  Ć: ['C', CRTICA],
  Ž: ['Z', KVACICA],
  Š: ['S', KVACICA],
};

interface Znak {
  sirina: number;
  tocke: [number, number][];
}

function procitaj(redovi: string[], dy: number, dx = 0): [number, number][] {
  return redovi.flatMap((red, y) =>
    [...red].flatMap((t, x): [number, number][] => (t === '#' ? [[x + dx, y + dy]] : [])),
  );
}

const ZNAKOVI = new Map<string, Znak>();
for (const [slovo, zapis] of Object.entries(SLOVA)) {
  const redovi = zapis.split('/');
  ZNAKOVI.set(slovo, {
    sirina: Math.max(...redovi.map((r) => r.length)),
    tocke: procitaj(redovi, IZNAD),
  });
}
for (const [slovo, [osnova, znak]] of Object.entries(S_ZNAKOM)) {
  const temelj = ZNAKOVI.get(osnova)!;
  const veliko = osnova === osnova.toUpperCase();
  const dx = Math.floor((temelj.sirina - znak[0]!.length + 1) / 2);
  ZNAKOVI.set(slovo, {
    sirina: temelj.sirina,
    tocke: [...temelj.tocke, ...procitaj(znak, veliko ? 0 : 2, dx)],
  });
}
ZNAKOVI.set(' ', { sirina: SIRINA_RAZMAKA - RAZMAK_SLOVA, tocke: [] });

/** Crta tekst izravno na platno (natpisi na tablama, busu i slično). */
export function crtajTekst(
  ctx: CanvasRenderingContext2D,
  tekst: string,
  x: number,
  y: number,
  boja: string,
): void {
  ctx.fillStyle = boja;
  let pomak = x;
  for (const slovo of tekst) {
    const znak = ZNAKOVI.get(slovo) ?? ZNAKOVI.get('?')!;
    for (const [tx, ty] of znak.tocke) ctx.fillRect(pomak + tx, y + ty, 1, 1);
    pomak += znak.sirina + RAZMAK_SLOVA;
  }
}

/** Slova kojih u fontu nema, npr. u tuem nadimku, zamijeni upitnikom. */
export function uFontu(tekst: string): string {
  return [...tekst].map((slovo) => (ZNAKOVI.has(slovo) ? slovo : '?')).join('');
}

/** Koliko piksela zauzima tekst nacrtan s crtajTekst. */
export function sirinaTeksta(tekst: string): number {
  return [...tekst].reduce((zbroj, slovo) => zbroj + (ZNAKOVI.get(slovo)?.sirina ?? 4) + RAZMAK_SLOVA, -RAZMAK_SLOVA);
}

/** Pretvara slova u Phaserov BitmapText font. */
export function napraviFont(scena: Phaser.Scene): void {
  if (scena.cache.bitmapFont.exists(FONT)) return;

  const celija = 8;
  const stupaca = 16;
  const popis = [...ZNAKOVI];
  const platno = scena.textures.createCanvas(
    FONT,
    celija * stupaca,
    VISINA_REDA * Math.ceil(popis.length / stupaca),
  )!;

  const znakovi = popis.map(([slovo, znak], i) => {
    const x = (i % stupaca) * celija;
    const y = Math.floor(i / stupaca) * VISINA_REDA;
    crtajTekst(platno.context, slovo, x, y, '#ffffff');
    const sirina = Math.max(1, znak.sirina);
    return (
      `<char id="${slovo.charCodeAt(0)}" x="${x}" y="${y}" width="${sirina}" height="${VISINA_REDA}" ` +
      `xoffset="0" yoffset="0" xadvance="${znak.sirina + RAZMAK_SLOVA}"/>`
    );
  });
  platno.refresh();

  const xml = new DOMParser().parseFromString(
    `<font><info face="${FONT}" size="${VISINA_REDA}"/><common lineHeight="${VISINA_REDA}"/>` +
      `<chars>${znakovi.join('')}</chars></font>`,
    'text/xml',
  );
  scena.cache.bitmapFont.add(FONT, {
    data: Phaser.GameObjects.BitmapText.ParseXMLBitmapFont(xml, platno.get()),
    texture: FONT,
    frame: null,
  });
}

/** Tekst u fontu igre. */
export function napisi(
  scena: Phaser.Scene,
  x: number,
  y: number,
  tekst: string,
  boja: string,
): Phaser.GameObjects.BitmapText {
  return scena.add
    .bitmapText(x, y, FONT, tekst, VISINA_REDA)
    .setTint(Phaser.Display.Color.HexStringToColor(boja).color);
}
