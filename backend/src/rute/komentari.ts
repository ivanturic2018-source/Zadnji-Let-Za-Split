import express, { Router, type RequestHandler } from 'express';
import type { Baza } from '../baza/baza.ts';
import { provjeriKomentar } from '../provjere/komentar.ts';

/** Komentari se samo primaju; čitaju se iz baze, da ih ne vidi svatko. */
export function ruteKomentara(baza: Baza, ogranicenje: RequestHandler): Router {
  return Router().post('/', ogranicenje, express.json({ limit: '2kb' }), (zahtjev, odgovor) => {
    const provjera = provjeriKomentar(zahtjev.body);
    if ('greska' in provjera) {
      odgovor.status(400).json(provjera);
      return;
    }
    baza.komentiraj(provjera.unos);
    odgovor.status(201).json({ ok: true });
  });
}
