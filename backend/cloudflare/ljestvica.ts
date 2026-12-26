import { ISPRED, POPIS, UNOS, UNOS_KOMENTARA, zaPopis, zaUnos, type RedakBaze } from '../src/baza/upiti.ts';
import { izracunajBodove } from '../src/bodovi.ts';
import { PORUKE } from '../src/poruke.ts';
import { provjeriKomentar } from '../src/provjere/komentar.ts';
import { koliko } from '../src/provjere/koliko.ts';
import { provjeriRezultat } from '../src/provjere/rezultat.ts';

/** Dio Cloudflareove baze D1 koji ljestvica koristi. */
export interface D1 {
  prepare(upit: string): {
    bind(...vrijednosti: unknown[]): {
      first<T>(): Promise<T | null>;
      all<T>(): Promise<{ results: T[] }>;
    };
  };
}

export interface Okolina {
  BAZA: D1;
  OGRANICENJE: { limit(tko: { key: string }): Promise<{ success: boolean }> };
  /** Adrese stranica koje smiju do ljestvice, odvojene zarezom. */
  FRONTEND_ADRESE: string;
}

/** Isto kao na računalu: 2 kB. */
const NAJVISE_ZNAKOVA = 2048;

/** Greška koju klijent smije vidjeti. */
class Odbijeno extends Error {
  readonly status: number;
  constructor(status: number, poruka: string) {
    super(poruka);
    this.status = status;
  }
}

async function procitajJson(zahtjev: Request): Promise<unknown> {
  if (!zahtjev.headers.get('Content-Type')?.startsWith('application/json')) throw new Odbijeno(400, PORUKE.nijeJson);
  if (Number(zahtjev.headers.get('Content-Length')) > NAJVISE_ZNAKOVA) throw new Odbijeno(413, PORUKE.preveliko);
  const sadrzaj = await zahtjev.text();
  if (new TextEncoder().encode(sadrzaj).length > NAJVISE_ZNAKOVA) throw new Odbijeno(413, PORUKE.preveliko);
  try {
    return JSON.parse(sadrzaj) as unknown;
  } catch {
    throw new Odbijeno(400, PORUKE.nijeJson);
  }
}

/** Rezultati i komentari dijele isto ograničenje. */
async function procitajSlanje(zahtjev: Request, { OGRANICENJE }: Okolina): Promise<unknown> {
  // Ovo zaglavlje postavlja Cloudflare, pa ga igrač ne može lažirati. Adresa se nigdje ne zapisuje.
  const { success } = await OGRANICENJE.limit({ key: zahtjev.headers.get('CF-Connecting-IP') ?? 'nepoznato' });
  if (!success) throw new Odbijeno(429, PORUKE.previse);

  return procitajJson(zahtjev);
}

async function spremi(zahtjev: Request, okolina: Okolina): Promise<Response> {
  const { BAZA } = okolina;
  const provjera = provjeriRezultat(await procitajSlanje(zahtjev, okolina));
  if ('greska' in provjera) throw new Odbijeno(400, provjera.greska);
  const { rezultat } = provjera;
  const bodovi = izracunajBodove(rezultat);
  const unos = await BAZA.prepare(UNOS).bind(...zaUnos(rezultat, bodovi)).first<{ id: number }>();
  const ispred = await BAZA.prepare(ISPRED).bind(bodovi, rezultat.minute, unos!.id).first<{ broj: number }>();
  return Response.json({ bodovi, mjesto: ispred!.broj + 1 }, { status: 201 });
}

/** Komentari se samo primaju; čitaju se iz baze, da ih ne vidi svatko. */
async function spremiKomentar(zahtjev: Request, okolina: Okolina): Promise<Response> {
  const provjera = provjeriKomentar(await procitajSlanje(zahtjev, okolina));
  if ('greska' in provjera) throw new Odbijeno(400, provjera.greska);
  const { nadimak, komentar } = provjera.unos;
  await okolina.BAZA.prepare(UNOS_KOMENTARA).bind(nadimak, komentar).first();
  return Response.json({ ok: true }, { status: 201 });
}

async function odgovori(zahtjev: Request, okolina: Okolina): Promise<Response> {
  const { pathname, searchParams } = new URL(zahtjev.url);
  if (pathname === '/api/zdravlje' && zahtjev.method === 'GET') return Response.json({ ok: true });
  if (pathname === '/api/rezultati' && zahtjev.method === 'POST') return spremi(zahtjev, okolina);
  if (pathname === '/api/komentari' && zahtjev.method === 'POST') return spremiKomentar(zahtjev, okolina);
  if (pathname === '/api/rezultati' && zahtjev.method === 'GET') {
    const broj = koliko(searchParams.get('koliko') ?? undefined);
    const { results } = await okolina.BAZA.prepare(POPIS).bind(broj).all<RedakBaze>();
    return Response.json(zaPopis(results));
  }
  throw new Odbijeno(404, PORUKE.nemaAdrese);
}

/** Ljestvica na Cloudflareu: iste adrese, provjere i bodovi kao backend na računalu. */
export default {
  async fetch(zahtjev: Request, okolina: Okolina): Promise<Response> {
    const izvor = zahtjev.headers.get('Origin') ?? '';
    const zaglavlja: Record<string, string> = { Vary: 'Origin' };
    if (izvor && okolina.FRONTEND_ADRESE.split(',').includes(izvor)) {
      zaglavlja['Access-Control-Allow-Origin'] = izvor;
      if (zahtjev.method === 'OPTIONS') {
        zaglavlja['Access-Control-Allow-Methods'] = 'GET, POST';
        zaglavlja['Access-Control-Allow-Headers'] = 'Content-Type';
        zaglavlja['Access-Control-Max-Age'] = '600';
      }
    }
    if (zahtjev.method === 'OPTIONS') return new Response(null, { status: 204, headers: zaglavlja });

    let odgovor: Response;
    try {
      odgovor = await odgovori(zahtjev, okolina);
    } catch (greska) {
      if (greska instanceof Odbijeno) {
        odgovor = Response.json({ greska: greska.message }, { status: greska.status });
      } else {
        // Pojedinosti ostaju u dnevniku, igrač ih ne vidi.
        console.error(greska);
        odgovor = Response.json({ greska: PORUKE.kvar }, { status: 500 });
      }
    }
    for (const [ime, vrijednost] of Object.entries(zaglavlja)) odgovor.headers.set(ime, vrijednost);
    return odgovor;
  },
};
