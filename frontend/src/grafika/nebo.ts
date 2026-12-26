import type { DobaDana } from '../sustavi/vrijeme';
import { NEBA } from './palete';
import { sijac, type Platno } from './platno';

/** Obzor: ispod ove crte nebo pokrivaju ostali slojevi. */
const OBZOR = 112;

export function nacrtajNebo(p: Platno, doba: DobaDana): void {
  const boje = NEBA[doba];
  p.prijelaz(0, 0, 320, OBZOR, boje).r(0, OBZOR, 320, 180 - OBZOR, boje.at(-1)!);

  if (doba === 'zalazak') p.krug(201, 78, 19, '#ffe08a').krug(201, 78, 16, '#fff6c9');
  if (doba === 'zora') p.krug(201, 98, 17, '#ffdca0').krug(201, 98, 14, '#fff6d8');
  if (doba === 'dan') p.krug(262, 34, 15, '#ffe98a').krug(262, 34, 12, '#fffbe0');
  if (doba === 'noc') {
    const rnd = sijac(21);
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(rnd() * 320);
      const y = Math.floor(rnd() * rnd() * 100);
      p.r(x, y, 1, 1, rnd() < 0.3 ? '#fff6c9' : '#b9b4ee');
      if (i % 14 === 0) p.r(x - 1, y, 3, 1, '#fff6c9').r(x, y - 1, 1, 3, '#fff6c9');
    }
    p.krug(262, 38, 12, '#fff1c4').krug(258, 35, 2, '#e8d29a').krug(265, 42, 3, '#e8d29a').krug(267, 33, 1, '#e8d29a');
  }
}
