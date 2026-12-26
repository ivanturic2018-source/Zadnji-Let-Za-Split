import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ljestvica, { type D1, type Okolina } from '../cloudflare/ljestvica.ts';
import pravila from '../src/pravila.json' with { type: 'json' };

const IGRA = 'https://igra.example';
const primjer = { nadimak: 'Mate', minute: 1670, kulen: 78, suveniri: 1, mamaPozivi: 1, odlicneMiniIgre: 1 };
const put = { dublin: { nacin: 'A', ocjena: 'odlicno', suvenir: true, mama: true } };
const postavke = readFileSync(resolve(import.meta.dirname, '../cloudflare/wrangler.jsonc'), 'utf8');

/** Cloudflareova baza je SQLite, pa je u testu zamjenjuje onaj iz Node.js-a. */
function laznaBaza(): D1 {
  const baza = new DatabaseSync(':memory:');
  const mapa = resolve(import.meta.dirname, '../cloudflare/migracije');
  for (const ime of readdirSync(mapa).sort()) baza.exec(readFileSync(resolve(mapa, ime), 'utf8'));
  return {
    prepare: (upit) => ({
      bind: (...vrijednosti) => ({
        first: async <T>() => (baza.prepare(upit).get(...(vrijednosti as string[])) ?? null) as T | null,
        all: async <T>() => ({ results: baza.prepare(upit).all(...(vrijednosti as string[])) as T[] }),
      }),
    }),
  };
}

let okolina: Okolina;
let slanja: Map<string, number>;
beforeEach(() => {
  slanja = new Map();
  okolina = {
    BAZA: laznaBaza(),
    FRONTEND_ADRESE: `${IGRA},http://localhost:5174`,
    OGRANICENJE: {
      limit: async ({ key }) => {
        slanja.set(key, (slanja.get(key) ?? 0) + 1);
        return { success: slanja.get(key)! <= 10 };
      },
    },
  };
});

const zovi = (putanja: string, zahtjev?: RequestInit) =>
  ljestvica.fetch(new Request(`https://ljestvica.example/api${putanja}`, zahtjev), okolina);
const posalji = (tijelo: unknown, zaglavlja: Record<string, string> = {}) =>
  zovi('/rezultati', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4', ...zaglavlja },
    body: typeof tijelo === 'string' ? tijelo : JSON.stringify(tijelo),
  });

describe('postavke za Cloudflare', () => {
  it('svoj Worker, svoja baza i svoje ograničenje, a ništa od prve igre', () => {
    expect(postavke).toContain('"name": "zadnji-let-ljestvica"');
    expect(postavke).toContain('"database_name": "zadnji-let-ljestvica"');
    expect(postavke).toContain('"namespace_id": "1002"');
    expect(postavke).toContain('"FRONTEND_ADRESE": "https://ivanturic2018-source.github.io,http://localhost:5174"');
    expect(postavke).not.toMatch(/zadnji-bus|"1001"/);
  });
});

describe('ljestvica na internetu', () => {
  it('sprema i vraća rezultat s putem, jednako kao backend na računalu', async () => {
    expect(await (await zovi('/zdravlje')).json()).toEqual({ ok: true });
    const odgovor = await posalji({ ...primjer, put, bodovi: 999999 });
    expect(odgovor.status).toBe(201);
    expect(await odgovor.json()).toEqual({ bodovi: 780 + 420 + 50 + 25 + 50, mjesto: 1 });
    expect(await (await posalji({ ...primjer, nadimak: 'Bolji', kulen: 100 })).json()).toMatchObject({ mjesto: 1 });
    const popis = (await (await zovi('/rezultati?koliko=100')).json()) as object[];
    expect(popis).toMatchObject([{ mjesto: 1, nadimak: 'Bolji' }, { mjesto: 2, nadimak: 'Mate', put, uneseno: expect.any(String) }]);
    expect(popis[0]).not.toHaveProperty('put');
  });

  it('odbija neispravno, preveliko i ono što nije JSON', async () => {
    for (const [tijelo, zaglavlja, status] of [
      [{ ...primjer, kulen: 101 }, {}, 400],
      [{ ...primjer, nadimak: "x'); DROP TABLE rezultati; --" }, {}, 400],
      ['{"nadimak":', {}, 400],
      [primjer, { 'Content-Type': 'text/plain' }, 400],
      [{ ...primjer, visak: 'x'.repeat(3000) }, {}, 413],
    ] as const) {
      const odgovor = await posalji(tijelo, zaglavlja);
      expect(odgovor.status).toBe(status);
      expect(await odgovor.json()).toEqual({ greska: expect.any(String) });
    }
    expect((await zovi('/nema')).status).toBe(404);
    expect(await (await zovi('/rezultati')).json()).toEqual([]);
  });

  it('primi komentar, ali ga nikome ne pokaže', async () => {
    const komentar = (tijelo: unknown) =>
      zovi('/komentari', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tijelo) });
    const odgovor = await komentar({ nadimak: 'Mate', komentar: "Super'); DROP TABLE komentari; --" });
    expect(odgovor.status).toBe(201);
    expect(await odgovor.json()).toEqual({ ok: true });
    expect((await komentar({ nadimak: 'Mate', komentar: ' ' })).status).toBe(400);
    const spremljeno = await okolina.BAZA.prepare('SELECT nadimak, komentar FROM komentari').bind().all();
    expect(spremljeno.results).toEqual([{ nadimak: 'Mate', komentar: "Super'); DROP TABLE komentari; --" }]);
    expect((await zovi('/komentari')).status).toBe(404);
    // Zajedno s rezultatima najviše deset u minuti.
    for (let i = 0; i < 8; i++) await komentar({});
    expect((await komentar({ nadimak: 'Mate', komentar: 'Još' })).status).toBe(429);
  });

  it('broji slanja po adresi igrača, i neispravna', async () => {
    for (let i = 0; i < 10; i++) expect((await posalji(i % 2 ? primjer : {})).status).toBe(i % 2 ? 201 : 400);
    expect((await posalji(primjer)).status).toBe(429);
    expect((await posalji(primjer, { 'CF-Connecting-IP': '5.6.7.8' })).status).toBe(201);
    // Na Cloudflareu brojke stoje u postavkama, pa se moraju slagati s pravilima.
    expect(postavke).toContain(`"limit": ${pravila.slanje.najvise}, "period": ${pravila.slanje.uSekundi}`);
  });

  it('CORS pušta samo adrese igre, i kod grešaka', async () => {
    const izvor = async (Origin: string, method = 'GET') =>
      (await zovi('/rezultati', { method, headers: { Origin } })).headers.get('Access-Control-Allow-Origin');
    for (const dobar of [IGRA, 'http://localhost:5174']) {
      expect(await izvor(dobar)).toBe(dobar);
      expect(await izvor(dobar, 'OPTIONS')).toBe(dobar);
    }
    for (const tudi of ['https://igra.example.zlo.hr', 'http://localhost:5173', 'null', '']) {
      expect(await izvor(tudi)).toBeNull();
      expect(await izvor(tudi, 'OPTIONS')).toBeNull();
    }
    expect((await posalji({}, { Origin: IGRA })).headers.get('Access-Control-Allow-Origin')).toBe(IGRA);
  });

  it('kvar baze ne otkrije pojedinosti', async () => {
    const dnevnik = vi.spyOn(console, 'error').mockImplementation(() => {});
    okolina.BAZA.prepare = () => {
      throw new Error('tajna');
    };
    const odgovor = await zovi('/rezultati');
    expect(odgovor.status).toBe(500);
    expect(await odgovor.text()).not.toContain('tajna');
    expect(dnevnik).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });
});
