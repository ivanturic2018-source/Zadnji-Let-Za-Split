import karta from '../podaci/karta.json';
import { OSNOVNE } from './palete';
import { sijac, type Platno } from './platno';

const O = OSNOVNE.obrub;
/** Sjeverozapadni kut karte i koliko piksela ima jedan stupanj zemljopisne širine. */
const KUT = { lon: -10.6, lat: 58, x: 163, y: 17 };
const MJERILO = 21;
/** Stupanj dužine je na ovoj širini kraći od stupnja širine. */
const SUZENJE = 0.588;

const KRAJEVI: Record<string, [osnovna: string, svijetla: string]> = {
  irska: ['#2f9e62', '#57bd7a'],
  skotska: ['#75619f', '#927fbb'],
  podzemlje: ['#75619f', '#927fbb'],
  engleska: ['#a3c266', '#bfd98a'],
  liverpool: ['#a3c266', '#bfd98a'],
  wales: ['#5b8a7c', '#7ba698'],
  london: ['#d0605a', '#e58a7c'],
  aerodrom: ['#d0605a', '#e58a7c'],
};

export function naKarti(lon: number, lat: number): { x: number; y: number } {
  return {
    x: Math.round(KUT.x + (lon - KUT.lon) * SUZENJE * MJERILO),
    y: Math.round(KUT.y + (KUT.lat - lat) * MJERILO),
  };
}

type Tocka = [number, number];
const uTocke = (niz: number[][]): Tocka[] =>
  niz.map(([lon, lat]) => {
    const { x, y } = naKarti(lon!, lat!);
    return [x, y];
  });

/** Karta Irske i Velike Britanije, s bojama krajeva kroz koje Mate prolazi. */
export function nacrtajKartu(p: Platno): void {
  const rnd = sijac(41);
  p.r(0, 0, 320, 180, '#3f7fc4');
  for (let i = 0; i < 110; i++) p.r(rnd() * 320, rnd() * 180, 3 + rnd() * 5, 1, rnd() < 0.5 ? '#5a98d8' : '#3570b0');

  // Svaki piksel dobije boju kraja čija je točka najbliža.
  const tocke = [...karta.ruta, ...karta.bojeKrajeva].map((m) => ({ ...naKarti(m.lon, m.lat), kraj: m.kraj }));
  for (const obala of [uTocke(karta.irska), uTocke(karta.britanija)]) {
    // Plića voda uz obalu
    obala.forEach(([x, y], i) => {
      const [x2, y2] = obala[(i + 1) % obala.length]!;
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]] as const) p.linija(x + dx, y + dy, x2 + dx, y2 + dy, '#6fb0e0');
    });
    p.poligon(obala, (x, y) => {
      let kraj = '';
      let najmanje = Infinity;
      for (const t of tocke) {
        const d = (t.x - x) ** 2 + (t.y - y) ** 2;
        if (d < najmanje) [najmanje, kraj] = [d, t.kraj];
      }
      const [osnovna, svijetla] = KRAJEVI[kraj]!;
      return rnd() < 0.12 ? svijetla : osnovna;
    });
    obala.forEach(([x, y], i) => {
      const [x2, y2] = obala[(i + 1) % obala.length]!;
      p.linija(x, y, x2, y2, O);
    });
  }
  for (const [lon, lat, w, h, kraj] of karta.otoci as [number, number, number, number, string][]) {
    const { x, y } = naKarti(lon, lat);
    p.okvir(x - Math.floor(w / 2) - 1, y - Math.floor(h / 2) - 1, w + 2, h + 2, KRAJEVI[kraj]![0], O);
  }
  // Snijeg na škotskim vrhovima
  for (const [lon, lat] of [[-4.9, 57.0], [-3.7, 57.05], [-4.6, 56.5], [-5.2, 57.6]] as const) {
    const { x, y } = naKarti(lon, lat);
    p.r(x, y - 2, 1, 1, O).r(x - 1, y - 1, 3, 1, '#ffffff').r(x - 2, y, 5, 1, '#d9e4fa').r(x - 3, y + 1, 7, 1, '#54457c');
  }
}
