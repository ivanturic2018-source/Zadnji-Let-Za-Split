/** iPhone nema puni zaslon za stranice; tamo pomaže samo igra dodana na početni zaslon. */
export const mozePuniZaslon = (): boolean => document.fullscreenEnabled === true;

/** Igra je već preko cijelog zaslona, ili je pokrenuta s početnog zaslona, bez trake preglednika. */
export const jePrekoCijelogZaslona = (): boolean =>
  document.fullscreenElement !== null || window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;

/**
 * Na mobitelu i tabletu prvi dodir otvara igru preko cijelog zaslona i polaže je vodoravno.
 * Preglednik to dopušta samo na dodir. Ako igrač izađe, npr. zbog poziva, vraća je sljedeći dodir.
 */
export function pripremiPuniZaslon(): void {
  if (!mozePuniZaslon() || !window.matchMedia('(pointer: coarse)').matches) return;

  const otvori = async ({ target }: TouchEvent) => {
    // Dodir polja za nadimak otvara tipkovnicu, pa se tada ništa ne mijenja.
    if (jePrekoCijelogZaslona() || target instanceof HTMLInputElement) return;
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      // TypeScript ne poznaje "lock", jer ga nemaju svi preglednici.
      await (screen.orientation as ScreenOrientation & { lock?: (smjer: string) => Promise<void> }).lock?.('landscape');
    } catch {
      // Preglednik je odbio; igra radi i ovako.
    }
  };
  // Hvata se prije gumba, jer oni svoje događaje ne puštaju dalje.
  window.addEventListener('touchend', otvori, { capture: true });
}
