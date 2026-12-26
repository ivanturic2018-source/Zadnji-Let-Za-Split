import pravila from '../pravila.json' with { type: 'json' };

/** Slova bilo koje abecede, pa prolaze i č, ć, ž, š, đ. */
const DOPUSTENO = /^[\p{L}0-9 _-]+$/u;

export function provjeriNadimak(zapis: unknown): { nadimak: string } | { greska: string } {
  if (typeof zapis !== 'string') return { greska: 'Nedostaje nadimak.' };
  // Isto slovo može biti zapisano na dva načina (č ili c + kvačica); sprema se jedan.
  const nadimak = zapis.normalize('NFC').trim();
  const { od, do: najvise } = pravila.nadimak;
  const duljina = [...nadimak].length;
  if (duljina < od || duljina > najvise) {
    return { greska: `Nadimak mora imati od ${od} do ${najvise} znakova.` };
  }
  if (!DOPUSTENO.test(nadimak)) {
    return { greska: 'Nadimak smije imati samo slova, brojke, razmak, crticu i podvlaku.' };
  }
  return { nadimak };
}
