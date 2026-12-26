import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

/*
 * Preuzima sve komentare igrača s interneta u komentari.txt. Datoteka se svaki put napiše iznova,
 * a original ostaje u bazi. Treba prijava u Cloudflare: "npx.cmd wrangler login" u mapi backend.
 */

export interface Redak {
  nadimak: string;
  komentar: string;
  vrijeme_unosa: string;
}

const BACKEND = resolve(import.meta.dirname, '../backend');
const DATOTEKA = resolve(import.meta.dirname, 'komentari.txt');
const UPIT = 'SELECT nadimak, komentar, vrijeme_unosa FROM komentari ORDER BY id DESC';

export function oblikuj(redci: Redak[]): string {
  const zapisi = redci.map(({ nadimak, komentar, vrijeme_unosa }) => {
    const kada = new Date(vrijeme_unosa).toLocaleString('hr-HR', { timeZone: 'Europe/Zagreb', dateStyle: 'short', timeStyle: 'short' });
    return `${nadimak}, ${kada}\n${komentar}\n`;
  });
  return [`Komentari igrača: ${redci.length}\n`, ...(zapisi.length ? zapisi : ['Još nema komentara.\n'])].join('\n');
}

async function preuzmi(): Promise<number> {
  const { stdout } = await promisify(execFile)(
    process.execPath,
    ['node_modules/wrangler/bin/wrangler.js', 'd1', 'execute', 'zadnji-let-ljestvica', '--remote', '--json',
      '--config', 'cloudflare/wrangler.jsonc', '--command', UPIT],
    { cwd: BACKEND, env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024, timeout: 60_000 },
  );
  const [odgovor] = JSON.parse(stdout) as [{ results: Redak[] }];
  writeFileSync(DATOTEKA, oblikuj(odgovor.results));
  return odgovor.results.length;
}

if (import.meta.main) {
  try {
    console.log(`Komentari igrača: ${await preuzmi()}, spremljeni u feedback/komentari.txt`);
  } catch {
    console.error('Komentari se nisu mogli preuzeti. Provjeri internet i prijavu u Cloudflare (feedback/PROCITAJ.md).');
    process.exitCode = 1;
  }
}
