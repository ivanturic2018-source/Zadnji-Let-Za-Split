import { crtajTekst } from './font';

/** Uvijek isti niz "slučajnih" brojeva, da pozadina izgleda jednako pri svakom pokretanju. */
export function sijac(sjeme: number): () => number {
  let a = sjeme;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Crtanje cijelim pikselima, bez zaglađivanja rubova. */
export class Platno {
  constructor(private readonly ctx: CanvasRenderingContext2D) {}

  /** Platno pomaknuto za (x, y); služi za crtanje pojedinih kadrova. */
  pomaknuto(x: number, y: number, crtaj: (p: Platno) => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    crtaj(this);
    this.ctx.restore();
  }

  /** Kao pomaknuto, ali zrcalno: lik koji gleda udesno na slici gleda ulijevo. */
  zrcaljeno(x: number, y: number, sirina: number, crtaj: (p: Platno) => void): void {
    this.ctx.save();
    this.ctx.translate(x + sirina, y);
    this.ctx.scale(-1, 1);
    crtaj(this);
    this.ctx.restore();
  }

  /** Crta samo unutar zadanog okvira, npr. ono što se vidi na ekranu mobitela. */
  isjeceno(x: number, y: number, w: number, h: number, crtaj: (p: Platno) => void): void {
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(x, y, w, h);
    this.ctx.clip();
    crtaj(this);
    this.ctx.restore();
  }

  /** Isti crtež u većim pikselima, npr. lik na slici koja visi na zidu. */
  uvecano(x: number, y: number, puta: number, crtaj: (p: Platno) => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.scale(puta, puta);
    crtaj(this);
    this.ctx.restore();
  }

  r(x: number, y: number, w: number, h: number, boja: string): this {
    this.ctx.fillStyle = boja;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return this;
  }

  /** Vrati prozirnost, npr. za otvor kroz koji se vidi putnik. */
  izbrisi(x: number, y: number, w: number, h: number): this {
    this.ctx.clearRect(x, y, w, h);
    return this;
  }

  /** Pravokutnik s obrubom od jednog piksela. */
  okvir(x: number, y: number, w: number, h: number, ispuna: string, obrub: string): this {
    return this.r(x, y, w, h, obrub).r(x + 1, y + 1, w - 2, h - 2, ispuna);
  }

  krug(cx: number, cy: number, polumjer: number, boja: string): this {
    // Malo veći kvadrat polumjera, inače krug na vrhovima dobije šiljke od jednog piksela.
    const kvadrat = polumjer * polumjer + polumjer * 0.8;
    const doseg = Math.floor(polumjer);
    for (let y = -doseg; y <= doseg; y++) {
      const pola = Math.floor(Math.sqrt(kvadrat - y * y));
      this.r(cx - pola, cy + y, pola * 2 + 1, 1, boja);
    }
    return this;
  }

  /** Trapez: gornji rub od x1 širine w1, donji od x2 širine w2. */
  trapez(x1: number, w1: number, x2: number, w2: number, y: number, h: number, boja: string): this {
    for (let i = 0; i < h; i++) {
      const t = h === 1 ? 0 : i / (h - 1);
      const lijevo = Math.round(x1 + (x2 - x1) * t);
      const desno = Math.round(x1 + w1 + (x2 + w2 - x1 - w1) * t);
      this.r(lijevo, y + i, desno - lijevo, 1, boja);
    }
    return this;
  }

  linija(x1: number, y1: number, x2: number, y2: number, boja: string): this {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    for (let i = 0; i <= n; i++) {
      this.r(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, 1, 1, boja);
    }
    return this;
  }

  /** Ispunjen mnogokut; boja se bira za svaki piksel posebno. */
  poligon(tocke: readonly (readonly [number, number])[], boja: (x: number, y: number) => string): this {
    const visine = tocke.map(([, y]) => y);
    for (let y = Math.floor(Math.min(...visine)); y <= Math.max(...visine); y++) {
      const sjecista: number[] = [];
      tocke.forEach(([x1, y1], i) => {
        const [x2, y2] = tocke[(i + 1) % tocke.length]!;
        const crta = y + 0.5;
        if (y1 > crta !== y2 > crta) sjecista.push(x1 + ((crta - y1) * (x2 - x1)) / (y2 - y1));
      });
      sjecista.sort((a, b) => a - b);
      for (let i = 0; i + 1 < sjecista.length; i += 2) {
        for (let x = Math.round(sjecista[i]!); x < Math.round(sjecista[i + 1]!); x++) this.r(x, y, 1, 1, boja(x, y));
      }
    }
    return this;
  }

  /** Okomiti prijelaz boja s točkastim rubovima umjesto glatkog prijelaza. */
  prijelaz(x: number, y: number, w: number, h: number, boje: readonly string[]): this {
    for (let j = 0; j < h; j++) {
      const mjesto = (j / Math.max(1, h - 1)) * (boje.length - 1);
      const i = Math.min(Math.floor(mjesto), boje.length - 2);
      const dio = (mjesto - i - 0.5) * 2.4 + 0.5;
      for (let k = 0; k < w; k++) {
        const prag = (BAYER[(j % 4) * 4 + (k % 4)]! + 0.5) / 16;
        this.r(x + k, y + j, 1, 1, boje[dio > prag ? i + 1 : i]!);
      }
    }
    return this;
  }

  /** Crta sličicu zapisanu slovima; točka je prozirno, svako slovo je jedna boja. */
  mapa(redovi: readonly string[], boje: Record<string, string>, x = 0, y = 0): this {
    const sirina = redovi[0]?.length ?? 0;
    redovi.forEach((red, j) => {
      if (red.length !== sirina) {
        throw new Error(`Red ${j} ima ${red.length} znakova umjesto ${sirina}: "${red}"`);
      }
      for (let i = 0; i < red.length; i++) {
        const znak = red[i]!;
        if (znak === '.') continue;
        const boja = boje[znak];
        if (!boja) throw new Error(`Nepoznata boja "${znak}" u redu "${red}"`);
        this.r(x + i, y + j, 1, 1, boja);
      }
    });
    return this;
  }

  tekst(tekst: string, x: number, y: number, boja: string): this {
    crtajTekst(this.ctx, tekst, x, y, boja);
    return this;
  }
}
