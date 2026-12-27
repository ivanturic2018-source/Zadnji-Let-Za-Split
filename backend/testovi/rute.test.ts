import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { napraviAplikaciju } from '../src/aplikacija.ts';
import pravila from '../src/pravila.json' with { type: 'json' };
import { otvoriBazu, type Baza } from '../src/baza/baza.ts';

const IGRA = 'http://localhost:5174';
const primjer = { nadimak: 'Mate', minute: 1670, kulen: 78, suveniri: 7, mamaPozivi: 5, odlicneMiniIgre: 4 };

let baza: Baza;
let server: Server;
let adresa: string;
let sada: number;

async function pokreni(novaBaza: Baza): Promise<void> {
  baza = novaBaza;
  sada = 1_000_000;
  const aplikacija = napraviAplikaciju({ baza, frontend: IGRA, sada: () => sada });
  server = await new Promise((gotovo) => {
    const s = aplikacija.listen(0, '127.0.0.1', () => gotovo(s));
  });
  adresa = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
}

beforeEach(() => pokreni(otvoriBazu(':memory:')));
afterEach(async () => {
  server.closeAllConnections();
  await new Promise((gotovo) => server.close(gotovo));
  baza.zatvori();
});

function posalji(tijelo: unknown, zaglavlja: Record<string, string> = {}): Promise<Response> {
  return fetch(`${adresa}/rezultati`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...zaglavlja },
    body: typeof tijelo === 'string' ? tijelo : JSON.stringify(tijelo),
  });
}
const ljestvica = async () => (await (await fetch(`${adresa}/rezultati`)).json()) as Record<string, unknown>[];

describe('GET /api/zdravlje', () => {
  it('javi da radi', async () => {
    const odgovor = await fetch(`${adresa}/zdravlje`);
    expect(odgovor.status).toBe(200);
    expect(await odgovor.json()).toEqual({ ok: true });
  });
});

describe('POST /api/rezultati', () => {
  it('spremi rezultat i vrati bodove i mjesto', async () => {
    const odgovor = await posalji(primjer);
    expect(odgovor.status).toBe(201);
    expect(await odgovor.json()).toEqual({ bodovi: 1875, mjesto: 1 });
    expect(await ljestvica()).toEqual([{ mjesto: 1, ...primjer, bodovi: 1875, uneseno: expect.stringMatching(/^\d{4}-/) }]);
  });

  it('uz rezultat zapamti i kako je igrač prošao put', async () => {
    const put = { dublin: { nacin: 'A', ocjena: 'odlicno', suvenir: true, mama: true }, aerodrom: { suvenir: false, mama: false } };
    const rezultat = { ...primjer, suveniri: 1, mamaPozivi: 1, odlicneMiniIgre: 1, put };
    expect((await posalji(rezultat)).status).toBe(201);
    expect(await ljestvica()).toEqual([expect.objectContaining({ put })]);
  });

  it('bodove računa sam, ma što klijent poslao', async () => {
    const odgovor = await posalji({ ...primjer, bodovi: 999999, mjesto: 1 });
    expect(await odgovor.json()).toMatchObject({ bodovi: 1875 });
  });

  it('neispravne podatke odbije s 400 i ne spremi ih', async () => {
    const odgovor = await posalji({ ...primjer, kulen: 101 });
    expect(odgovor.status).toBe(400);
    expect(await odgovor.json()).toEqual({ greska: 'Polje "kulen" mora biti cijeli broj od 0 do 100.' });
    expect(await ljestvica()).toEqual([]);
  });

  it('odbije ono što nije JSON', async () => {
    for (const odgovor of [
      await posalji('{"nadimak":'),
      await posalji('"Mate"'),
      // Takav upit preglednik šalje s bilo koje stranice, bez pitanja.
      await posalji(JSON.stringify(primjer), { 'Content-Type': 'text/plain' }),
    ]) {
      expect(odgovor.status).toBe(400);
      expect(await odgovor.json()).toEqual({ greska: expect.stringContaining('JSON') });
    }
    expect(await ljestvica()).toEqual([]);
  });

  it('granica je točno 2 kB, a najduži mogući rezultat stane u nju', async () => {
    const duljine = async (bajtova: number) => {
      const prazno = JSON.stringify({ ...primjer, visak: '' });
      return (await posalji({ ...primjer, visak: 'x'.repeat(bajtova - prazno.length) })).status;
    };
    expect([await duljine(2048), await duljine(2049)]).toEqual([201, 413]);
    const put = Object.fromEntries(pravila.mjesta.map((m) => [m, { nacin: 'A', ocjena: 'odlicno', suvenir: true, mama: m !== 'aerodrom' }]));
    const sve = { nadimak: '𐐀'.repeat(15), minute: 10000, kulen: 100, suveniri: 13, mamaPozivi: 12, odlicneMiniIgre: 13, put };
    expect((await posalji(sve)).status).toBe(201);
  });

  it('SQL u nadimku ne prođe provjeru, a ni u bazi ne može napraviti štetu', async () => {
    const nadimak = "x'); DROP TABLE rezultati; --";
    expect((await posalji({ ...primjer, nadimak })).status).toBe(400);
    baza.spremi({ ...primjer, nadimak }, 1);
    expect(await ljestvica()).toEqual([expect.objectContaining({ nadimak })]);
  });
});

describe('POST /api/komentari', () => {
  const komentiraj = (tijelo: unknown) =>
    fetch(`${adresa}/komentari`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tijelo) });

  it('spremi ispravan komentar, a popis komentara ne postoji', async () => {
    const spremi = vi.spyOn(baza, 'komentiraj');
    expect((await komentiraj({ nadimak: 'Mate', komentar: 'Kulen 10/10!', visak: 1 })).status).toBe(201);
    expect(spremi).toHaveBeenCalledExactlyOnceWith({ nadimak: 'Mate', komentar: 'Kulen 10/10!' });
    expect((await komentiraj({ nadimak: '<b>', komentar: 'Kulen' })).status).toBe(400);
    expect((await fetch(`${adresa}/komentari`)).status).toBe(404);
  });

  it('dijeli ograničenje s rezultatima', async () => {
    for (let i = 0; i < 5; i++) await posalji(primjer);
    for (let i = 0; i < 5; i++) expect((await komentiraj({ nadimak: 'Mate', komentar: 'Opet' })).status).toBe(201);
    expect((await komentiraj({ nadimak: 'Mate', komentar: 'Opet' })).status).toBe(429);
  });
});

describe('GET /api/rezultati', () => {
  it('kod istih bodova prvi je onaj s manje minuta, a zatim raniji unos', async () => {
    // Kulen 58 i 40 minuta ranije vrijedi jednako kao kulen 66 točno na vrijeme.
    const osnova = { ...primjer, suveniri: 0, mamaPozivi: 0, odlicneMiniIgre: 0 };
    const mjesta = [];
    for (const [nadimak, minute, kulen] of [
      ['Spori', 1880, 66],
      ['Brzi', 1840, 58],
      ['Brzi drugi', 1840, 58],
      ['Najbolji', 1840, 100],
    ] as const) {
      mjesta.push(await (await posalji({ ...osnova, nadimak, minute, kulen })).json());
    }
    expect(mjesta).toEqual([
      { bodovi: 660, mjesto: 1 },
      { bodovi: 660, mjesto: 1 },
      { bodovi: 660, mjesto: 2 },
      { bodovi: 1080, mjesto: 1 },
    ]);
    expect((await ljestvica()).map((r) => r.nadimak)).toEqual(['Najbolji', 'Brzi', 'Brzi drugi', 'Spori']);
  });

  it('na zahtjev vrati i cijeli popis, ali nikad više od sto', async () => {
    for (let i = 1; i <= 105; i++) baza.spremi({ ...primjer, nadimak: `Igrač ${i}` }, i);
    const koliko = async (upit: string) => ((await (await fetch(`${adresa}/rezultati?koliko=${upit}`)).json()) as unknown[]).length;
    expect(await koliko('25')).toBe(25);
    expect(await koliko('9999')).toBe(100);
    for (const krivo of ['', '-5', '1e9', 'sve', '5;DROP']) expect(await koliko(encodeURIComponent(krivo))).toBe(10);
  });

  it('vrati samo deset najboljih, a mjesto javi i onima ispod', async () => {
    for (let i = 1; i <= 12; i++) baza.spremi({ ...primjer, nadimak: `Igrač ${i}` }, i * 100);
    const popis = await ljestvica();
    expect(popis).toHaveLength(10);
    expect(popis.map((r) => r.mjesto)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(popis[0]).toMatchObject({ nadimak: 'Igrač 12', bodovi: 1200 });
    const zadnji = { ...primjer, minute: 5000, kulen: 0, suveniri: 0, mamaPozivi: 0, odlicneMiniIgre: 0 };
    expect(await (await posalji(zadnji)).json()).toEqual({ bodovi: 0, mjesto: 13 });
  });
});

describe('ograničenje slanja', () => {
  it('dopusti 10 slanja u minuti, i neispravna se broje, a čitanje ostaje slobodno', async () => {
    for (let i = 0; i < 10; i++) {
      sada += 1000;
      expect((await posalji(i % 2 ? primjer : {})).status).toBe(i % 2 ? 201 : 400);
    }
    const odgovor = await posalji(primjer);
    expect(odgovor.status).toBe(429);
    expect(odgovor.headers.get('Retry-After')).toBe('51');
    expect(await odgovor.json()).toEqual({ greska: 'Previše slanja. Pokušaj ponovno za 51 s.' });
    expect(await ljestvica()).toHaveLength(5);

    sada += 50_999;
    expect((await posalji(primjer)).status).toBe(429);
    sada += 1;
    expect((await posalji(primjer)).status).toBe(201);
  });

  it('ne može se zaobići lažnom adresom u zaglavlju', async () => {
    const statusi = [];
    for (let i = 0; i < 11; i++) statusi.push((await posalji(primjer, { 'X-Forwarded-For': `10.0.0.${i}` })).status);
    expect(statusi.at(-1)).toBe(429);
  });
});

describe('CORS', () => {
  const pitaj = (izvor: string) =>
    fetch(`${adresa}/rezultati`, {
      method: 'OPTIONS',
      headers: { Origin: izvor, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
    });

  it('igri dopusti čitanje i slanje', async () => {
    const odgovor = await pitaj(IGRA);
    expect(odgovor.headers.get('Access-Control-Allow-Origin')).toBe(IGRA);
    expect(odgovor.headers.get('Access-Control-Allow-Methods')).toContain('POST');
    expect(odgovor.headers.get('Access-Control-Allow-Headers')).toBe('Content-Type');
    // I odgovor s greškom igra mora moći pročitati.
    expect((await posalji({}, { Origin: IGRA })).headers.get('Access-Control-Allow-Origin')).toBe(IGRA);
  });

  it.each(['http://localhost:5173', 'https://localhost:5174', 'http://localhost:5174.zlo.hr', 'null'])(
    'drugoj stranici ne dopusti: %s',
    async (izvor) => {
      expect((await pitaj(izvor)).headers.get('Access-Control-Allow-Origin')).toBeNull();
      const odgovor = await fetch(`${adresa}/rezultati`, { headers: { Origin: izvor } });
      expect(odgovor.headers.get('Access-Control-Allow-Origin')).toBeNull();
    },
  );
});

describe('ostalo', () => {
  it('nepoznata adresa vrati 404 kao JSON', async () => {
    const odgovor = await fetch(`${adresa}/nema`);
    expect(odgovor.status).toBe(404);
    expect(await odgovor.json()).toHaveProperty('greska');
  });

  it('kvar baze ne otkrije pojedinosti', async () => {
    const dnevnik = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(baza, 'najbolji').mockImplementation(() => {
      throw new Error('tajna putanja C:/ljestvica.db');
    });
    const odgovor = await fetch(`${adresa}/rezultati`);
    expect(odgovor.status).toBe(500);
    expect(await odgovor.text()).not.toContain('tajna');
    expect(dnevnik).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });
});

describe('datoteka baze', () => {
  it('bazu prve igre ne otvori, a u njoj ništa ne promijeni', () => {
    const mapa = mkdtempSync(join(tmpdir(), 'ljestvica-'));
    try {
      const putanja = join(mapa, 'bus.db');
      const prvaIgra = new DatabaseSync(putanja);
      // Iste tablice kao ovdje, samo bez oznake.
      const migracije = resolve(import.meta.dirname, '../cloudflare/migracije');
      for (const ime of readdirSync(migracije)) prvaIgra.exec(readFileSync(resolve(migracije, ime), 'utf8'));
      prvaIgra.exec("INSERT INTO komentari (nadimak, komentar) VALUES ('Stari', 'Bus!')");
      prvaIgra.close();
      const prije = readFileSync(putanja);
      expect(() => otvoriBazu(putanja)).toThrow('ne pripada ovoj igri');
      expect(readFileSync(putanja).equals(prije)).toBe(true);
    } finally {
      rmSync(mapa, { recursive: true });
    }
  });

  it('ima stupce iz dokumenta, a rezultati ostaju i nakon ponovnog pokretanja', () => {
    const mapa = mkdtempSync(join(tmpdir(), 'ljestvica-'));
    try {
      const putanja = join(mapa, 'proba.db');
      const prva = otvoriBazu(putanja);
      prva.spremi(primjer, 1875);
      prva.zatvori();
      const druga = otvoriBazu(putanja);
      expect(druga.najbolji(10)).toEqual([
        { mjesto: 1, ...primjer, bodovi: 1875, uneseno: expect.any(String) },
      ]);
      druga.zatvori();

      const izravno = new DatabaseSync(putanja);
      const redak = izravno.prepare('SELECT * FROM rezultati').get()!;
      izravno.close();
      expect(Object.keys(redak)).toEqual([
        'id', 'nadimak', 'minute', 'kulen', 'suveniri', 'mama_pozivi', 'odlicne_mini_igre', 'bodovi', 'vrijeme_unosa',
        'put',
      ]);
      expect(redak.vrijeme_unosa).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    } finally {
      rmSync(mapa, { recursive: true });
    }
  });
});
