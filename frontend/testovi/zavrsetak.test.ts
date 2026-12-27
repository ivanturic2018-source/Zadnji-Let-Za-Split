import { describe, expect, it } from 'vitest';
import likovi from '../src/podaci/likovi.json';
import trk from '../src/podaci/trk.json';
import karta from '../src/podaci/karta.json';
import podaci from '../src/podaci/zavrseci.json';
import { MJESTA, podaciMjesta } from '../src/sustavi/mjesto';
import { kasno, kulenKadar, mamaPamti, odaberiZavrsetak, suputnici, zavrseci } from '../src/sustavi/zavrsetak';

const mjesta = karta.ruta.map((m) => m.mjesto);
const sPozivom = mjesta.slice(0, -1);
const ishod = (minute: number, kulen: number, suvenira = 0, poziva = 12) => ({
  minute,
  kulen,
  suveniri: mjesta.slice(0, suvenira),
  mamaPozivi: sPozivom.slice(0, poziva),
  miniIgre: Object.fromEntries(mjesta.map((m) => [m, 'prolaz' as const])),
});

describe('odabir završetka', () => {
  it.each([
    ['legenda', 1880, 80, 13, 12],
    ['legenda', 1510, 100, 13, 12],
    // Za Legendu mora biti ispunjeno baš sve
    ['prvak', 1880, 79, 13, 12],
    ['prvak', 1880, 100, 12, 12],
    ['prvak', 1880, 100, 13, 11],
    ['prvak', 1880, 60, 0, 0],
    ['sin', 1880, 59, 13, 12],
    ['sin', 1880, 20, 0, 0],
    ['medalja', 1880, 19, 13, 12],
    ['medalja', 1880, 0, 0, 0],
    // Minutu nakon roka više nije važno koliko je sve ostalo dobro
    ['badnjak', 1881, 100, 13, 12],
    ['badnjak', 1881, 20, 0, 0],
    ['smjena', 1881, 19, 13, 12],
    ['smjena', 5000, 0, 0, 0],
  ])('%s: %i minuta, %i %% kulena, %i suvenira, %i javljanja', (id, minute, kulen, suvenira, poziva) => {
    expect(odaberiZavrsetak(ishod(minute, kulen, suvenira, poziva)).id).toBe(id);
  });

  it('za svaki mogući ishod postoji završetak', () => {
    for (const minute of [1510, 1880, 1881, 10000]) {
      for (let kulen = 0; kulen <= 100; kulen++) {
        expect(odaberiZavrsetak(ishod(minute, kulen))).toBeDefined();
      }
    }
  });

  it('svih šest ima ime, trag za vitrinu i scenu', () => {
    expect(zavrseci.map((z) => z.id)).toEqual(['legenda', 'prvak', 'sin', 'medalja', 'badnjak', 'smjena']);
    for (const { naziv, trag, kartica, dijelovi } of zavrseci) {
      expect([naziv, trag, kartica].every(Boolean)).toBe(true);
      expect(dijelovi.flatMap(({ redci }) => redci).length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('kraj priče', () => {
  const recenice = (x: unknown): { tko: string | null; tekst: string }[] =>
    typeof x !== 'object' || x === null ? [] : 'tko' in x && 'tekst' in x ? [x as { tko: string | null; tekst: string }] : Object.values(x).flatMap(recenice);

  it('govore i na pozornici stoje samo likovi koji postoje', () => {
    const imena = Object.keys(likovi);
    for (const { tko } of recenice([podaci, trk])) if (tko !== null) expect(imena).toContain(tko);
    for (const { pozornica } of [...zavrseci, podaci.obrat.uAvionu, podaci.obrat.uZoru]) for (const { lik } of pozornica.glumci) expect(imena).toContain(lik);
  });

  it('oba obrata sazna svatko: Stipe u avionu ili u zoru, a mama u avionu ili na izlazu 99', () => {
    const tekst = (x: unknown) => recenice(x).map((r) => r.tekst).join(' ');
    const { uAvionu, uZoru } = podaci.obrat;
    for (const s of [uAvionu, uZoru]) expect(tekst(s)).toMatch(/Di si, mali! Mahao sam ti nad cijelim otokom![\s\S]*Vozni red je vozni red, samo je sad gore\./);
    for (const m of [uAvionu, kasno]) expect(tekst(m)).toMatch(/Jesi jeo\?[\s\S]*jedno mjesto iza/);
  });

  it('na trku su likovi iz svih dvanaest ranijih mjesta, redom, a gospodin Sorry je na vratima', () => {
    const naTrku = trk.susreti.flatMap((s) => s.likovi);
    for (const mjesto of MJESTA.slice(0, -1)) expect(podaciMjesta(mjesto).likovi.some(({ lik }) => naTrku.includes(lik)), mjesto).toBe(true);
    expect(trk.susreti.at(-1)).toMatchObject({ likovi: ['sorry'], tekstKasno: expect.any(String) });
    expect(trk.susreti.map((s) => s.x)).toEqual(trk.susreti.map((s) => s.x).sort((a, b) => a - b));
  });

  it('u Legendi na Rivu dođu svi s puta, svaki jednom', () => {
    const svi = suputnici();
    expect(new Set(svi).size).toBe(svi.length);
    for (const lik of ['siobhan', 'prolaznik', 'nessie', 'kraljica', 'winston']) expect(svi.includes(lik)).toBe(lik !== 'nessie');
  });

  it('kulen na stolu izgleda onako kako ga završetak opisuje', () => {
    expect([100, 60, 59, 20, 19, 1, 0].map(kulenKadar)).toEqual([0, 0, 1, 1, 2, 2, 3]);
  });
});

describe('mamina dodatna rečenica', () => {
  it('stiže tek nakon tri propuštena poziva', () => {
    expect(mamaPamti(ishod(1300, 50, 0, 12))).toEqual([]);
    expect(mamaPamti(ishod(1300, 50, 0, 10))).toEqual([]);
    expect(mamaPamti(ishod(1300, 50, 0, 9))).toHaveLength(1);
  });

  it('spominje koliko ih je bilo', () => {
    expect(mamaPamti(ishod(1300, 50, 0, 3))[0]).toMatchObject({ tko: 'mama', tekst: expect.stringMatching(/ 12 puta, a 9 puta se nisi javio\./) });
  });

  it('ne predbacuje pozive iz levela kojih u staroj spremljenoj igri nije ni bilo', () => {
    const { miniIgre, ...stara } = ishod(1300, 50);
    const { 'edinburgh-podzemlje': _, birmingham: __, liverpool: ___, ...bezNovih } = miniIgre;
    const mamaPozivi = stara.mamaPozivi.filter((m) => m in bezNovih).slice(0, 7);
    expect(mamaPamti({ mamaPozivi, miniIgre: bezNovih })).toEqual([]);
    expect(mamaPamti({ mamaPozivi: mamaPozivi.slice(0, 6), miniIgre: bezNovih })[0]!.tekst).toMatch(/ 9 puta, a 3 puta se nisi javio\./);
  });
});
