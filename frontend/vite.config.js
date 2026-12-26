import { execFile, spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';

/**
 * Popisuje PNG datoteke iz public/slike. Igra za svako ime s popisa učita sliku,
 * a sve ostalo nacrta kodom. Dovoljno je ubaciti npr. mate.png u tu mapu.
 */
function popisSlika() {
  const mapa = resolve(import.meta.dirname, 'public/slike');
  const ime = 'virtual:slike';
  const id = '\0' + ime;

  return {
    name: 'popis-slika',
    resolveId(trazeno) {
      return trazeno === ime ? id : undefined;
    },
    load(trazeno) {
      if (trazeno !== id) return undefined;
      const slike = existsSync(mapa)
        ? readdirSync(mapa)
            .filter((d) => d.endsWith('.png'))
            .map((d) => d.slice(0, -4))
        : [];
      return `export default ${JSON.stringify(slike)};`;
    },
    configureServer(server) {
      const osvjezi = (putanja) => {
        if (!resolve(putanja).startsWith(mapa)) return;
        const modul = server.moduleGraph.getModuleById(id);
        if (modul) server.moduleGraph.invalidateModule(modul);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.add(mapa);
      server.watcher.on('add', osvjezi);
      server.watcher.on('unlink', osvjezi);
    },
  };
}

/**
 * Gotova verzija mora raditi i kad se index.html otvori izravno s diska. Preglednik tada
 * ne učitava module ni datoteke s oznakom crossorigin, pa se kod uključi kao obična skripta.
 */
function otvoriSDiska() {
  return {
    name: 'otvori-s-diska',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin(?= href)/g, ''),
    },
  };
}

const naOvomRacunalu = (adresa) => URL.canParse(adresa ?? '') && new URL(adresa).hostname === 'localhost';

/**
 * Uz igru pokreće i ljestvicu iz susjedne mape backend, da ne treba drugi terminal.
 * Igra radi i ako to ne uspije; ljestvica se tada u igri prikaže kao nedostupna.
 */
function pokreniLjestvicu() {
  const mapa = resolve(import.meta.dirname, '../backend');

  const pokusaj = async (config, javi) => {
    // Testovi učitavaju iste postavke, a ljestvica im ne treba.
    if (process.env.VITEST || globalThis.ljestvica) return;
    const adresa = config.env.VITE_LJESTVICA;
    if (!naOvomRacunalu(adresa)) return;

    const vecRadi = await fetch(new URL('/api/zdravlje', adresa), { signal: AbortSignal.timeout(1000) }).then(
      (odgovor) => odgovor.ok,
      () => false,
    );
    if (vecRadi) return javi(`već radi na ${adresa}`);
    if (!existsSync(resolve(mapa, 'node_modules')) || !existsSync(resolve(mapa, '.env'))) {
      return javi('nije pripremljena. U mapi backend pokreni npm install i napravi .env (vidi README).');
    }

    // PORT iz okoline odnosi se na igru, a ljestvica svoj čita iz backend/.env.
    const { PORT: _, ...env } = process.env;
    const proces = spawn(process.execPath, ['src/server.ts'], {
      cwd: mapa,
      env,
      // Kanal "ipc" pukne kad se igra ugasi, i po tome ljestvica zna da se i ona treba ugasiti.
      stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
    });
    globalThis.ljestvica = proces;
    proces.on('error', (greska) => javi(greska.message));
    proces.on('exit', () => (globalThis.ljestvica = undefined));
  };

  const pokreni = ({ config }) => {
    const javi = (tekst) => config.logger.info(`  Ljestvica: ${tekst}`);
    pokusaj(config, javi).catch((greska) => javi(greska.message));
  };

  return {
    name: 'pokreni-ljestvicu',
    configureServer: pokreni,
    configurePreviewServer: pokreni,
  };
}

/** Uz igru u mapu feedback preuzme i komentare igrača. Bez prijave u Cloudflare samo javi da nije uspjelo. */
function preuzmiKomentare() {
  const mapa = resolve(import.meta.dirname, '../feedback');
  return {
    name: 'preuzmi-komentare',
    configureServer({ config }) {
      // Ponovno pokretanje zbog promjene postavki nije novi početak igranja.
      if (process.env.VITEST || globalThis.komentariPreuzeti) return;
      if (!existsSync(resolve(mapa, '../backend/node_modules/wrangler'))) return;
      // Dok baza na internetu ne postoji, nema se odakle preuzimati.
      if (!readFileSync(resolve(mapa, '../backend/cloudflare/wrangler.jsonc'), 'utf8').includes('"database_id"')) return;
      globalThis.komentariPreuzeti = true;
      execFile(process.execPath, [resolve(mapa, 'preuzmi.mts')], (_greska, izlaz, greske) => {
        config.logger.info(`  ${(izlaz || greske).trim()}`);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const adresa = loadEnv(mode, import.meta.dirname).VITE_LJESTVICA;
  const posluzitelj = {
    // Backend pušta samo jednu adresu, pa se port ne smije sam promijeniti.
    port: 5174,
    strictPort: true,
    // Mobitel ljestvicu zove preko ove adrese, jer backend sluša samo ovo računalo.
    proxy: naOvomRacunalu(adresa) ? { '/api': adresa } : undefined,
    // O tome tko smije do ljestvice odlučuje samo backend.
    cors: false,
  };
  return {
    base: './',
    plugins: [popisSlika(), pokreniLjestvicu(), preuzmiKomentare(), otvoriSDiska()],
    server: posluzitelj,
    preview: posluzitelj,
    build: { chunkSizeWarningLimit: 2000, rolldownOptions: { output: { format: 'iife' } } },
    test: { include: ['testovi/**/*.test.ts'] },
  };
});
