import { Router } from 'express';

/** Igra ovime provjeri je li ljestvica dostupna. */
export function rutaZdravlja(): Router {
  return Router().get('/', (_zahtjev, odgovor) => {
    odgovor.json({ ok: true });
  });
}
