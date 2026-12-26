import type { RequestHandler } from 'express';

/** Preglednik smije čitati ljestvicu samo sa stranice igre; sve druge stranice odbije sam. */
export function dopustiSamo(frontend: string): RequestHandler {
  return (zahtjev, odgovor, dalje) => {
    odgovor.vary('Origin');
    const dopusteno = zahtjev.get('Origin') === frontend;
    if (dopusteno) odgovor.set('Access-Control-Allow-Origin', frontend);
    if (zahtjev.method !== 'OPTIONS') {
      dalje();
      return;
    }
    // Prethodni upit kojim preglednik pita smije li poslati JSON.
    if (dopusteno) {
      odgovor.set({
        'Access-Control-Allow-Methods': 'GET, POST',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
      });
    }
    odgovor.sendStatus(204);
  };
}
