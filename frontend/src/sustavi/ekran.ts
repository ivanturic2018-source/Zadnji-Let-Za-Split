/** Unutarnja rezolucija igre. */
export const SIRINA = 320;
export const VISINA = 180;

/** Igrač je u sustavu isključio animacije. */
export function manjePokreta(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
