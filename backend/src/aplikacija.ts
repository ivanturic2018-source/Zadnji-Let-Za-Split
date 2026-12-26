import express, { type ErrorRequestHandler, type Express } from 'express';
import type { Baza } from './baza/baza.ts';
import pravila from './pravila.json' with { type: 'json' };
import { dopustiSamo } from './provjere/cors.ts';
import { ogranici } from './provjere/ogranicenje.ts';
import { PORUKE } from './poruke.ts';
import { ruteKomentara } from './rute/komentari.ts';
import { ruteRezultata } from './rute/rezultati.ts';
import { rutaZdravlja } from './rute/zdravlje.ts';

interface Dijelovi {
  baza: Baza;
  frontend: string;
  /** Trenutno vrijeme u milisekundama, za ograničenje slanja. */
  sada?: () => number;
}

/** Greške čitanja sadržaja imaju svoj status; za sve ostalo klijent ne dozna pojedinosti. */
const naGresku: ErrorRequestHandler = (greska: { status?: number; type?: string }, _zahtjev, odgovor, dalje) => {
  if (odgovor.headersSent) {
    dalje(greska);
  } else if (greska.type === 'entity.too.large') {
    odgovor.status(413).json({ greska: PORUKE.preveliko });
  } else if (greska.status !== undefined && greska.status >= 400 && greska.status < 500) {
    odgovor.status(400).json({ greska: PORUKE.nijeJson });
  } else {
    console.error(greska);
    odgovor.status(500).json({ greska: PORUKE.kvar });
  }
};

export function napraviAplikaciju({ baza, frontend, sada }: Dijelovi): Express {
  const aplikacija = express();
  aplikacija.disable('x-powered-by');
  aplikacija.use(dopustiSamo(frontend));
  aplikacija.use('/api/zdravlje', rutaZdravlja());
  // Rezultati i komentari dijele isto ograničenje.
  const ogranicenje = ogranici({ ...pravila.slanje, ...(sada && { sada }) });
  aplikacija.use('/api/rezultati', ruteRezultata(baza, ogranicenje));
  aplikacija.use('/api/komentari', ruteKomentara(baza, ogranicenje));
  aplikacija.use((_zahtjev, odgovor) => {
    odgovor.status(404).json({ greska: PORUKE.nemaAdrese });
  });
  aplikacija.use(naGresku);
  return aplikacija;
}
