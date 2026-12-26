/** "koso" nema svoj gumb: uz njega križ sa strelicama između dva smjera drži oba. */
export type Gumb = 'lijevo' | 'desno' | 'gore' | 'dolje' | 'radnja' | 'trk' | 'pauza' | 'koso';

const drzani = new Set<Gumb>();
const slusaci = new Set<(gumb: Gumb) => void>();
let crtaj: (gumbi: readonly Gumb[]) => void = () => {};
let vidljivi: readonly Gumb[] = [];
let naDodir = false;

/** Igra se prstima, pa se umjesto tipki prikazuju gumbi na ekranu. */
export const igraSeDodirom = (): boolean => naDodir;

export function ukljuciDodir(): void {
  naDodir = true;
}

export const jeDrzan = (gumb: Gumb): boolean => drzani.has(gumb);

export function pritisni(gumb: Gumb): void {
  drzani.add(gumb);
  // Kopija, jer pritisak može otvoriti popis koji i sam sluša gumbe.
  for (const slusac of [...slusaci]) slusac(gumb);
}

export function pusti(gumb: Gumb): void {
  drzani.delete(gumb);
}

/** Vraća funkciju kojom se slušanje prekida. */
export function naGumb(slusac: (gumb: Gumb) => void): () => void {
  slusaci.add(slusac);
  return () => slusaci.delete(slusac);
}

/** Svaka scena pokaže samo gumbe koji joj trebaju. */
export function pokaziGumbe(gumbi: readonly Gumb[]): void {
  vidljivi = gumbi;
  // Gumb koji nestane ispod prsta više se ne drži.
  for (const gumb of drzani) if (!gumbi.includes(gumb)) drzani.delete(gumb);
  crtaj(gumbi);
}

/** Što se trenutno prikazuje, da se nakon popisa ili pauze vrati isto. */
export const prikazaniGumbi = (): readonly Gumb[] => vidljivi;

/** Sučelje koje crta gumbe javi se jednom, pri pokretanju igre. */
export function crtajGumbe(crtanje: (gumbi: readonly Gumb[]) => void): void {
  crtaj = crtanje;
  crtaj(vidljivi);
}
