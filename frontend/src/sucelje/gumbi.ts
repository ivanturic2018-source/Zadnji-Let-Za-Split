import type Phaser from 'phaser';
import { Platno } from '../grafika/platno';
import { OKRETANJE, TRAKA, nacrtajGumb, nacrtajOkretanje, velicinaGumba } from '../grafika/sucelje';
import tekstovi from '../podaci/izbornik.json';
import { crtajGumbe, igraSeDodirom, pritisni, pusti, ukljuciDodir, type Gumb } from '../sustavi/dodir';
import { SIRINA } from '../sustavi/ekran';
import { utisaj } from '../sustavi/zvuk';
import './gumbi.css';
import { jePrekoCijelogZaslona, mozePuniZaslon } from './puniZaslon';

/** Gumbi iste skupine stoje zajedno, a prst smije kliznuti s jednoga na drugi. */
const SKUPINE: Record<string, Gumb[]> = {
  hod: ['lijevo', 'desno'],
  radnje: ['trk', 'radnja'],
  visina: ['gore', 'dolje'],
  vrh: ['pauza'],
};
/** Događaji koje Phaser hvata na cijelom prozoru; s gumba ne smiju doći do njega. */
const NE_PREMA_IGRI = [
  'pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup',
  'touchstart', 'touchmove', 'touchend', 'touchcancel', 'click',
];

function novoPlatno(sirina: number, visina: number): { slika: HTMLCanvasElement; platno: Platno } {
  const slika = document.createElement('canvas');
  slika.width = sirina;
  slika.height = visina;
  return { slika, platno: new Platno(slika.getContext('2d')!) };
}

/** Dodaje gumbe i poruku za okretanje; vide se samo kad se igra prstima. */
export function pripremiDodir(igra: Phaser.Game): void {
  const okreni = napraviPoruku();
  const poravnaj = napraviGumbe(igra);
  const uspravno = window.matchMedia('(orientation: portrait)');

  /** Uspravan mobitel zaustavlja igru, da mini igra ne prođe bez igrača. */
  const provjeriPolozaj = () => {
    const stani = igraSeDodirom() && uspravno.matches;
    okreni.hidden = !stani;
    utisaj(stani);
    if (!igra.isRunning) return;
    if (stani) igra.loop.sleep();
    else igra.loop.wake();
  };
  const ukljuci = () => {
    ukljuciDodir();
    document.body.classList.add('dodir');
    poravnaj();
    provjeriPolozaj();
  };

  if (window.matchMedia('(pointer: coarse)').matches) ukljuci();
  // Prijenosnik s ekranom na dodir: gumbi se pojave tek kad ih netko zatreba.
  const naPrviDodir = (dogadaj: PointerEvent) => {
    if (dogadaj.pointerType !== 'touch') return;
    window.removeEventListener('pointerdown', naPrviDodir, { capture: true });
    if (!igraSeDodirom()) ukljuci();
  };
  window.addEventListener('pointerdown', naPrviDodir, { capture: true });
  uspravno.addEventListener('change', provjeriPolozaj);
  window.addEventListener('resize', () => requestAnimationFrame(poravnaj));
  igra.events.once('ready', () => {
    poravnaj();
    provjeriPolozaj();
  });
}

/** Vraća funkciju koja gumb za pauzu poravna s trakom na vrhu slike. */
function napraviGumbe(igra: Phaser.Game): () => void {
  const okvir = document.createElement('div');
  okvir.id = 'gumbi';
  const crtezi = new Map<Gumb, { gumb: HTMLButtonElement; platno: Platno }>();

  for (const [ime, gumbi] of Object.entries(SKUPINE)) {
    const skupina = document.createElement('div');
    skupina.className = `skupina ${ime}`;
    for (const vrsta of gumbi) {
      const { slika, platno } = novoPlatno(velicinaGumba(vrsta), velicinaGumba(vrsta));
      const gumb = document.createElement('button');
      gumb.type = 'button';
      gumb.tabIndex = -1;
      gumb.dataset.gumb = vrsta;
      gumb.setAttribute('aria-label', tekstovi.mobitel.gumbi[vrsta]);
      gumb.append(slika);
      skupina.append(gumb);
      crtezi.set(vrsta, { gumb, platno });
      nacrtajGumb(platno, vrsta, false);
    }
    okvir.append(skupina);
  }
  document.body.append(okvir);

  // Koji prst drži koji gumb; prstiju može biti više odjednom.
  const prsti = new Map<number, Gumb>();
  const premjesti = (prst: number, novi?: Gumb) => {
    const stari = prsti.get(prst);
    if (stari === novi) return;
    prsti.delete(prst);
    if (stari && ![...prsti.values()].includes(stari)) {
      pusti(stari);
      nacrtajGumb(crtezi.get(stari)!.platno, stari, false);
    }
    if (!novi) return;
    prsti.set(prst, novi);
    nacrtajGumb(crtezi.get(novi)!.platno, novi, true);
    pritisni(novi);
  };
  const ispodPrsta = ({ clientX, clientY }: PointerEvent) =>
    (document.elementFromPoint(clientX, clientY)?.closest('#gumbi button') as HTMLElement | null)?.dataset.gumb as
      | Gumb
      | undefined;

  okvir.addEventListener('pointerdown', (dogadaj) => premjesti(dogadaj.pointerId, ispodPrsta(dogadaj)));
  okvir.addEventListener('pointermove', (dogadaj) => {
    const stari = prsti.get(dogadaj.pointerId);
    const novi = ispodPrsta(dogadaj);
    // Prst koji sklizne pokraj gumba i dalje ga drži, a na susjedni prelazi.
    const istaSkupina = Object.values(SKUPINE).some((g) => stari && novi && g.includes(stari) && g.includes(novi));
    if (istaSkupina) premjesti(dogadaj.pointerId, novi);
  });
  // Na prozoru, jer gumb može nestati dok je prst još na njemu.
  for (const kraj of ['pointerup', 'pointercancel'] as const) {
    window.addEventListener(kraj, (dogadaj) => premjesti(dogadaj.pointerId), { capture: true });
  }
  for (const vrsta of NE_PREMA_IGRI) okvir.addEventListener(vrsta, (dogadaj) => dogadaj.stopPropagation());
  okvir.addEventListener('touchstart', (dogadaj) => dogadaj.preventDefault(), { passive: false });
  okvir.addEventListener('contextmenu', (dogadaj) => dogadaj.preventDefault());

  crtajGumbe((vidljivi) => {
    for (const [vrsta, { gumb }] of crtezi) gumb.hidden = !vidljivi.includes(vrsta);
    // Kad se hoda po cijelom polju, ispod gumba se mora vidjeti Mate.
    // Kod izbora palac lijeve ruke bira, a desne potvrđuje. Ljestvica se samo lista, i nema pauzu.
    const bira = vidljivi.includes('radnja') || !vidljivi.includes('pauza');
    okvir.classList.toggle('biranje', !vidljivi.includes('lijevo') && (vidljivi.includes('gore') || vidljivi.includes('dolje')) && bira);
    // Kad trebaju i sva četiri smjera i E, gore i dolje prijeđu na lijevu stranu.
    okvir.classList.toggle('krizni', vidljivi.includes('lijevo') && (vidljivi.includes('gore') || vidljivi.includes('dolje')) && vidljivi.includes('radnja'));
    okvir.classList.toggle('prozirni', vidljivi.includes('lijevo') && vidljivi.includes('gore'));
  });

  return () => {
    const { top, width } = igra.canvas?.getBoundingClientRect() ?? { top: 0, width: SIRINA };
    okvir.style.setProperty('--ispod-trake', `${Math.round(top + (TRAKA.visina * width) / SIRINA + 6)}px`);
  };
}

function napraviPoruku(): HTMLElement {
  const [naslov, tekst] = tekstovi.mobitel.okreni as [string, string];
  const { dodir, pocetniZaslon } = tekstovi.mobitel.puniZaslon;
  const savjet = jePrekoCijelogZaslona() ? [] : mozePuniZaslon() ? dodir : pocetniZaslon;
  const poruka = document.createElement('div');
  poruka.id = 'okreni';
  poruka.hidden = true;
  poruka.setAttribute('role', 'img');
  poruka.setAttribute('aria-label', `${naslov}. ${tekst} ${savjet.join(' ')}`.trim());
  const { slika, platno } = novoPlatno(OKRETANJE.sirina, OKRETANJE.visina + savjet.length * OKRETANJE.red);
  nacrtajOkretanje(platno, [naslov, tekst], savjet);
  poruka.append(slika);
  document.body.append(poruka);
  return poruka;
}
