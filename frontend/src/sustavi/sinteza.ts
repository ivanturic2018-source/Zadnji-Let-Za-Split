import type { Glazbalo, Nota, Udaraljka } from './melodija';

export type Zvuk = 'korak' | 'razgovor' | 'novac' | 'kulen' | 'mobitel' | 'uspjeh' | 'neuspjeh' | 'pijetao' | 'pogodak' | 'promasaj' | 'zig' | 'avion' | 'razglas' | 'sirena' | 'skljoc' | 'gajde' | 'grgljanje' | 'vjetar' | 'zvizdaljka' | 'udarac' | 'najava' | 'navijanje' | 'vlak' | 'truba' | 'kotrljanje' | 'svatovi' | 'zvono' | 'vatromet' | 'ispuh' | 'kap' | 'brodsko-zvono' | 'gitara' | 'brodska-sirena' | 'svecano';

interface Ton {
  od: number;
  /** Visina do koje ton klizi. */
  do?: number;
  kada: number;
  trajanje: number;
  glasnoca: number;
  val?: OscillatorType;
  /** Prigušuje sve iznad ove visine, da kvadratni val ne reže uho. */
  prigusi?: number;
  /** Trajanje početka tona; dulje zvuči mekše. */
  napad?: number;
  /** Ton drži glasnoću do kraja, umjesto da zamire kao trznuta žica. */
  drzi?: boolean;
}

/** Jedan ton s početkom i zamiranjem. */
function ton(zvuk: BaseAudioContext, cilj: AudioNode, t: Ton): void {
  const { od, do: kraj = od, kada, trajanje, glasnoca, val = 'square', prigusi, napad = 0.005, drzi } = t;
  const izvor = zvuk.createOscillator();
  izvor.type = val;
  izvor.frequency.setValueAtTime(od, kada);
  if (kraj !== od) izvor.frequency.exponentialRampToValueAtTime(kraj, kada + trajanje);

  const pojacalo = zvuk.createGain();
  pojacalo.gain.setValueAtTime(0, kada);
  pojacalo.gain.linearRampToValueAtTime(glasnoca, kada + napad);
  if (drzi) pojacalo.gain.setValueAtTime(glasnoca, kada + Math.max(napad, trajanje * 0.75));
  pojacalo.gain.exponentialRampToValueAtTime(0.0008, kada + Math.max(trajanje, napad + 0.02));

  if (prigusi) {
    const sito = zvuk.createBiquadFilter();
    sito.type = 'lowpass';
    sito.frequency.value = prigusi;
    izvor.connect(sito).connect(pojacalo);
  } else {
    izvor.connect(pojacalo);
  }
  pojacalo.connect(cilj);
  izvor.start(kada);
  izvor.stop(kada + trajanje + 0.05);
}

let sum: AudioBuffer | undefined;

/** Kratak šum: korak, zalogaj. */
function sustaj(zvuk: BaseAudioContext, cilj: AudioNode, kada: number, trajanje: number, visina: number, glasnoca: number): void {
  if (sum?.sampleRate !== zvuk.sampleRate) {
    sum = zvuk.createBuffer(1, zvuk.sampleRate / 2, zvuk.sampleRate);
    const uzorci = sum.getChannelData(0);
    for (let i = 0; i < uzorci.length; i++) uzorci[i] = Math.random() * 2 - 1;
  }
  const izvor = zvuk.createBufferSource();
  izvor.buffer = sum;
  const sito = zvuk.createBiquadFilter();
  sito.type = 'bandpass';
  sito.frequency.value = visina;
  const pojacalo = zvuk.createGain();
  pojacalo.gain.setValueAtTime(glasnoca, kada);
  pojacalo.gain.exponentialRampToValueAtTime(0.0008, kada + trajanje);
  izvor.connect(sito).connect(pojacalo).connect(cilj);
  izvor.start(kada, Math.random() * 0.2, trajanje);
}

/** @param visina Množi visinu tona, npr. da svaki lik govori svojim glasom. */
export function odsvirajZvuk(zvuk: BaseAudioContext, cilj: AudioNode, ime: Zvuk, kada: number, visina = 1): void {
  const t = (podaci: Omit<Ton, 'kada'> & { nakon?: number }) => {
    const { nakon = 0, ...ostalo } = podaci;
    ton(zvuk, cilj, { ...ostalo, kada: kada + nakon });
  };
  switch (ime) {
    case 'korak':
      sustaj(zvuk, cilj, kada, 0.06, 420 * visina, 1.15);
      break;
    case 'razgovor':
      t({ od: 260 * visina, do: 230 * visina, trajanje: 0.045, glasnoca: 0.25, prigusi: 1800 });
      break;
    case 'novac':
      t({ od: 1760, trajanje: 0.1, glasnoca: 0.19, val: 'triangle' });
      t({ od: 2217, trajanje: 0.12, glasnoca: 0.19, val: 'triangle', nakon: 0.07 });
      t({ od: 1865, trajanje: 0.3, glasnoca: 0.16, val: 'triangle', nakon: 0.15 });
      break;
    case 'kulen':
      // Tri zalogaja pa tužan silazak
      for (const i of [0, 1, 2]) sustaj(zvuk, cilj, kada + i * 0.11, 0.08, 1100 - i * 150, 1.4);
      t({ od: 392, do: 185, trajanje: 0.4, glasnoca: 0.3, val: 'triangle', nakon: 0.36 });
      break;
    case 'mobitel':
      for (const zvono of [0, 0.75]) {
        for (let i = 0; i < 10; i++) {
          t({ od: i % 2 ? 1175 : 988, trajanje: 0.05, glasnoca: 0.19, prigusi: 3200, nakon: zvono + i * 0.05 });
        }
      }
      break;
    case 'uspjeh':
      [523.3, 659.3, 784, 1046.5].forEach((od, i) =>
        t({ od, trajanje: i === 3 ? 0.4 : 0.12, glasnoca: 0.16, prigusi: 3000, nakon: i * 0.09 }),
      );
      break;
    case 'neuspjeh':
      [349.2, 329.6, 311.1].forEach((od, i) =>
        t({ od, do: i === 2 ? od * 0.8 : od, trajanje: i === 2 ? 0.55 : 0.18, glasnoca: 0.21, prigusi: 1500, nakon: i * 0.2 }),
      );
      break;
    case 'pogodak':
      t({ od: 784, trajanje: 0.06, glasnoca: 0.13, val: 'triangle' });
      t({ od: 1175, trajanje: 0.11, glasnoca: 0.13, val: 'triangle', nakon: 0.05 });
      break;
    case 'promasaj':
      t({ od: 210, do: 120, trajanje: 0.16, glasnoca: 0.22, prigusi: 900 });
      break;
    case 'zig':
      t({ od: 130, do: 60, trajanje: 0.09, glasnoca: 0.4, val: 'sine' });
      sustaj(zvuk, cilj, kada, 0.05, 700, 0.9);
      break;
    case 'avion':
      // Tutnjava koja naraste i ode
      t({ od: 62, do: 104, trajanje: 1.9, glasnoca: 0.3, val: 'sawtooth', prigusi: 260, napad: 0.5, drzi: true });
      for (let i = 0; i < 6; i++) sustaj(zvuk, cilj, kada + i * 0.3, 0.45, 260 + i * 60, 0.5);
      break;
    case 'razglas':
      // Klopotanje trake, pa ding-dong
      for (let i = 0; i < 8; i++) sustaj(zvuk, cilj, kada + i * 0.13, 0.05, 500 + (i % 2) * 200, 0.5);
      t({ od: 784, trajanje: 0.5, glasnoca: 0.14, val: 'triangle', nakon: 0.35 });
      t({ od: 622, trajanje: 0.8, glasnoca: 0.14, val: 'triangle', nakon: 0.75 });
      break;
    case 'sirena':
      for (const od of [98, 123.5]) t({ od, trajanje: 1.7, glasnoca: 0.24, val: 'sawtooth', prigusi: 420, napad: 0.15, drzi: true });
      break;
    case 'skljoc':
      sustaj(zvuk, cilj, kada, 0.03, 3200, 0.8);
      sustaj(zvuk, cilj, kada + 0.07, 0.04, 2200, 0.7);
      break;
    case 'gajde':
      // Bordun ispod svega i kratka fraza iznad njega
      for (const od of [110, 220.6, 331]) t({ od, trajanje: 2.2, glasnoca: 0.07, val: 'sawtooth', prigusi: 1100, napad: 0.25, drzi: true });
      [440, 495, 554.4, 660, 554.4, 495, 440].forEach((od, i) => t({ od, trajanje: 0.25, glasnoca: 0.08, val: 'sawtooth', prigusi: 2200, napad: 0.02, drzi: true, nakon: 0.3 + i * 0.26 }));
      break;
    case 'ispuh':
      // Mijeh gubi zrak: ton potone, zakašlje i na kraju samo šišti
      for (const od of [110, 220.6]) t({ od, do: od * 0.45, trajanje: 1.7, glasnoca: 0.08, val: 'sawtooth', prigusi: 900, napad: 0.05, drzi: true });
      t({ od: 494, do: 118, trajanje: 1.5, glasnoca: 0.08, val: 'sawtooth', prigusi: 1900, napad: 0.02, drzi: true });
      for (const [i, od] of [165, 140, 104].entries()) t({ od, do: od * 0.7, trajanje: 0.16, glasnoca: 0.09, val: 'sawtooth', prigusi: 1200, nakon: 1.65 + i * 0.24 });
      for (let i = 0; i < 6; i++) sustaj(zvuk, cilj, kada + 1 + i * 0.24, 0.3, 1900 - i * 160, 0.18);
      break;
    case 'grgljanje':
      for (let i = 0; i < 9; i++) t({ od: 90 + (i % 3) * 34, do: 210 + (i % 4) * 40, trajanje: 0.14, glasnoca: 0.3, val: 'sine', nakon: i * 0.13 + (i % 2) * 0.03 });
      break;
    case 'vjetar':
      for (let i = 0; i < 7; i++) sustaj(zvuk, cilj, kada + i * 0.17, 0.4, 420 + Math.sin(i * 0.9) * 260, 0.5);
      break;
    case 'zvizdaljka':
      for (let i = 0; i < 9; i++) t({ od: i % 2 ? 2350 : 2120, trajanje: 0.045, glasnoca: 0.1, val: 'triangle', drzi: true, nakon: i * 0.04 });
      break;
    case 'udarac':
      t({ od: 170, do: 55, trajanje: 0.12, glasnoca: 0.45, val: 'sine' });
      sustaj(zvuk, cilj, kada, 0.04, 1300, 0.7);
      break;
    case 'najava':
      // Ding-dong, a zatim glas koji ne zna stati
      t({ od: 784, trajanje: 0.4, glasnoca: 0.13, val: 'triangle' });
      t({ od: 622, trajanje: 0.5, glasnoca: 0.13, val: 'triangle', nakon: 0.3 });
      for (let i = 0; i < 26; i++) t({ od: 300 + ((i * 53) % 90), do: 280 + ((i * 31) % 80), trajanje: 0.07, glasnoca: 0.12, prigusi: 1300, nakon: 0.85 + i * 0.09 });
      break;
    case 'navijanje':
      for (let i = 0; i < 12; i++) sustaj(zvuk, cilj, kada + i * 0.16, 0.4, 700 + Math.sin(i * 0.8) * 260, 0.42);
      for (let i = 0; i < 4; i++) t({ od: 330 + i * 24, do: 440 + i * 30, trajanje: 1.1, glasnoca: 0.05, val: 'sawtooth', prigusi: 900, napad: 0.3, drzi: true, nakon: 0.2 + i * 0.07 });
      break;
    case 'vlak':
      for (let i = 0; i < 16; i++) sustaj(zvuk, cilj, kada + i * 0.15, 0.1, 300 + (i % 4 < 2 ? 0 : 160), 0.75);
      for (const od of [466, 587]) t({ od, trajanje: 0.7, glasnoca: 0.08, val: 'triangle', napad: 0.05, drzi: true, nakon: 0.1 });
      break;
    case 'truba':
      // Mali auto, velika volja: dva kratka i jedan ponosan
      for (const [nakon, trajanje] of [[0, 0.09], [0.13, 0.09], [0.26, 0.24]] as const) for (const od of [415 * visina, 523 * visina]) t({ od, do: od * 0.97, trajanje, glasnoca: 0.1, val: 'sawtooth', prigusi: 1500, napad: 0.012, drzi: true, nakon });
      break;
    case 'svatovi':
      // Dvadeset truba, i nijedna nije naštimana prema drugoj
      for (let i = 0; i < 20; i++) t({ od: 300 + ((i * 97) % 260), trajanje: 0.16 + (i % 3) * 0.08, glasnoca: 0.05, val: 'sawtooth', prigusi: 1400, napad: 0.02, drzi: true, nakon: ((i * 0.61) % 1) * 1.7 });
      break;
    case 'zvono':
      // Aerodromski gong u tri tona, svaki malo viši od strpljenja
      for (const [i, od] of [659.3, 830.6, 987.8].entries()) t({ od, trajanje: 0.7, glasnoca: 0.13, val: 'sine', nakon: i * 0.2 });
      break;
    case 'kap':
      // Tri kapi, a svaka s jekom
      for (const [i, od] of [1320, 1180, 1480].entries()) for (const jeka of [0, 1, 2]) t({ od, do: od * 1.5, trajanje: 0.07, glasnoca: 0.15 / (1 + jeka * 1.6), val: 'sine', nakon: i * 0.42 + jeka * 0.13 });
      break;
    case 'brodsko-zvono':
      for (const nakon of [0, 0.32, 1, 1.32]) for (const [od, glasnoca] of [[1046.5, 0.11], [2637, 0.05], [3951, 0.025]] as const) t({ od, trajanje: 0.9, glasnoca, val: 'sine', nakon });
      break;
    case 'gitara':
      // Tri akorda na kvinti, a iza njih dvorana koja ih je čekala
      for (const [i, od] of [110, 130.8, 146.8].entries()) for (const puta of [1, 1.5, 2.01]) t({ od: od * puta, trajanje: i === 2 ? 1.1 : 0.26, glasnoca: 0.075, val: 'sawtooth', prigusi: 1900, napad: 0.01, drzi: true, nakon: i * 0.3 });
      for (let i = 0; i < 9; i++) sustaj(zvuk, cilj, kada + 0.7 + i * 0.16, 0.4, 760 + Math.sin(i * 0.8) * 240, 0.3);
      break;
    case 'brodska-sirena':
      // Dva duga, duboka tona; drugi traje dulje jer brod nikamo ne žuri
      for (const [nakon, trajanje] of [[0, 0.9], [1.15, 2.1]] as const) for (const [od, glasnoca] of [[73.4, 0.26], [110, 0.17], [147.6, 0.09]] as const) t({ od, trajanje, glasnoca, val: 'sawtooth', prigusi: 520, napad: 0.12, drzi: true, nakon });
      break;
    case 'svecano':
      // Četiri akorda kao u crkvi, a zadnji ostane visjeti
      for (const [i, akord] of [[261.6, 329.6, 392], [349.2, 440, 523.3], [392, 493.9, 587.3], [523.3, 659.3, 784]].entries()) for (const od of [akord[0]! / 2, ...akord]) t({ od, trajanje: i === 3 ? 1.6 : 0.6, glasnoca: 0.075, val: 'triangle', napad: 0.05, drzi: true, nakon: i * 0.55 });
      break;
    case 'vatromet':
      for (const i of [0, 1, 2]) {
        t({ od: 300 + i * 90, do: 1100 + i * 120, trajanje: 0.35, glasnoca: 0.05, val: 'sine', nakon: i * 0.45 });
        sustaj(zvuk, cilj, kada + 0.36 + i * 0.45, 0.5, 520 - i * 90, 0.9);
      }
      break;
    case 'kotrljanje':
      for (let i = 0, kad = 0; i < 22; i++) {
        t({ od: 150 + (i % 3) * 25, do: 90, trajanje: 0.06, glasnoca: 0.24, val: 'triangle', nakon: kad });
        sustaj(zvuk, cilj, kada + kad, 0.05, 480 + (i % 2) * 180, 0.5);
        kad += 0.19 * 0.94 ** i;
      }
      break;
    case 'pijetao':
      // Ku-ku-ri-kuuu
      for (const [nakon, od, doVisine, trajanje] of [
        [0, 520, 660, 0.12],
        [0.15, 640, 720, 0.12],
        [0.3, 860, 980, 0.2],
        [0.52, 1020, 620, 0.65],
      ] as const) {
        t({ od, do: doVisine, trajanje, glasnoca: 0.16, val: 'sawtooth', prigusi: 2600, napad: 0.02, drzi: true, nakon });
      }
      break;
  }
}

/** Kako zvuči pojedino glazbalo; trznuta zamiru, a puhačka drže ton. */
const GLAZBALA: Record<Exclude<Glazbalo, Udaraljka>, Pick<Ton, 'val' | 'prigusi' | 'napad' | 'drzi' | 'glasnoca'> & { zamire?: number }> = {
  gajde: { val: 'sawtooth', prigusi: 2600, glasnoca: 0.055, napad: 0.015, drzi: true },
  bordun: { val: 'sawtooth', prigusi: 620, glasnoca: 0.05, napad: 0.12, drzi: true },
  mandolina: { val: 'square', prigusi: 2600, glasnoca: 0.08, zamire: 0.32 },
  cembalo: { val: 'sawtooth', prigusi: 4200, glasnoca: 0.09, zamire: 0.42 },
  gitara: { val: 'sawtooth', prigusi: 2100, glasnoca: 0.075, napad: 0.008, drzi: true },
  harfa: { val: 'triangle', prigusi: 3600, glasnoca: 0.17, zamire: 1.1 },
  zvoncici: { val: 'sine', glasnoca: 0.13, zamire: 1.4 },
  klarinet: { val: 'square', prigusi: 1500, glasnoca: 0.09, napad: 0.03, drzi: true },
  frula: { val: 'sine', glasnoca: 0.16, napad: 0.07, drzi: true },
  bas: { val: 'triangle', glasnoca: 0.2, zamire: 0.5 },
  pratnja: { val: 'triangle', glasnoca: 0.06, zamire: 0.35 },
};
/** Mandolina dugi ton drži brzim ponavljanjem trzaja. */
const TREMOLO: Partial<Record<Glazbalo, number>> = { mandolina: 0.1 };

/** Bubanj je ton koji brzo potone, a doboš i činela su kratak šum. */
function udari(zvuk: BaseAudioContext, cilj: AudioNode, sto: Udaraljka, kada: number): void {
  if (sto === 'bubanj') ton(zvuk, cilj, { od: 150, do: 46, kada, trajanje: 0.13, glasnoca: 0.34, val: 'sine' });
  else if (sto === 'dobos') sustaj(zvuk, cilj, kada, 0.09, 1900, 0.34);
  else sustaj(zvuk, cilj, kada, 0.03, 7500, 0.12);
}

export function odsvirajNotu(zvuk: BaseAudioContext, cilj: AudioNode, nota: Nota, kada: number): void {
  const { glazbalo } = nota;
  if (glazbalo === 'bubanj' || glazbalo === 'dobos' || glazbalo === 'cinela') {
    udari(zvuk, cilj, glazbalo, kada);
    return;
  }
  const { zamire, ...boja } = GLAZBALA[glazbalo];
  // Gajde se ne mogu utišati između nota, pa ih odvaja kratak ukras.
  if (glazbalo === 'gajde') ton(zvuk, cilj, { ...boja, od: nota.frekvencija * 1.5, kada, trajanje: 0.035 });
  const razmak = TREMOLO[glazbalo];
  const trzaja = razmak && nota.trajanje > 0.3 ? Math.floor(nota.trajanje / razmak) : 1;
  for (let i = 0; i < trzaja; i++) {
    ton(zvuk, cilj, {
      ...boja,
      od: nota.frekvencija,
      kada: kada + i * (razmak ?? 0),
      trajanje: zamire ? Math.min(zamire, nota.trajanje + 0.1) : nota.trajanje,
      glasnoca: boja.glasnoca * (i ? 0.6 : 1),
    });
  }
}

