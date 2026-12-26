import { napraviAplikaciju } from './aplikacija.ts';
import { otvoriBazu } from './baza/baza.ts';
import { ucitajPostavke } from './postavke.ts';

/** Ako nešto nije u redu s postavkama ili bazom, javi samo poruku, bez ispisa cijele greške. */
function iliKraj<T>(napravi: () => T): T {
  try {
    return napravi();
  } catch (greska) {
    console.error((greska as Error).message);
    process.exit(1);
  }
}

const { port, frontend, baza: putanja } = iliKraj(ucitajPostavke);
const baza = iliKraj(() => otvoriBazu(putanja));

// Sluša samo ovo računalo; nitko drugi u mreži ne vidi ljestvicu.
const server = napraviAplikaciju({ baza, frontend }).listen(port, 'localhost', (greska?: Error) => {
  if (greska) {
    const zauzet = (greska as NodeJS.ErrnoException).code === 'EADDRINUSE';
    console.error(zauzet ? `Port ${port} je zauzet. Promijeni PORT u .env datoteci.` : greska.message);
    process.exit(1);
  }
  console.log(`Ljestvica radi na http://localhost:${port}\nIgra smije pristupiti s ${frontend}`);
});

let gasiSe = false;
function ugasi(): void {
  if (gasiSe) return;
  gasiSe = true;
  server.close(() => baza.zatvori());
  server.closeAllConnections();
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, ugasi);
// Kad je ljestvicu pokrenula igra, gasi se zajedno s njom.
process.once('disconnect', ugasi);
