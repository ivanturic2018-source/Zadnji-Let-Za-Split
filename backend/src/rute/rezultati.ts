import express, { Router, type RequestHandler } from 'express';
import type { Baza } from '../baza/baza.ts';
import { izracunajBodove } from '../bodovi.ts';
import { koliko } from '../provjere/koliko.ts';
import { provjeriRezultat } from '../provjere/rezultat.ts';

/** Slanje rezultata i popis najboljih, bez "?koliko=" njih deset. */
export function ruteRezultata(baza: Baza, ogranicenje: RequestHandler): Router {
  const rute = Router();

  rute.get('/', (zahtjev, odgovor) => {
    odgovor.json(baza.najbolji(koliko(zahtjev.query.koliko)));
  });

  // Ograničenje je prvo, pa se previše zahtjeva odbije prije čitanja sadržaja.
  rute.post('/', ogranicenje, express.json({ limit: '2kb' }), (zahtjev, odgovor) => {
    const provjera = provjeriRezultat(zahtjev.body);
    if ('greska' in provjera) {
      odgovor.status(400).json(provjera);
      return;
    }
    const bodovi = izracunajBodove(provjera.rezultat);
    const mjesto = baza.spremi(provjera.rezultat, bodovi);
    odgovor.status(201).json({ bodovi, mjesto });
  });

  return rute;
}
